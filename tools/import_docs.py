"""Đọc các file trắc nghiệm trong docs/ và sinh dữ liệu đề thi cho frontend.

Chạy:  python tools/import_docs.py
Kết quả: frontend/src/data/quiz-data.json (commit file này; docs/ không nằm trong repo)

Hỗ trợ:
  - Markdown kiểu CCAR-F: "## Qn. ...", phương án "**A.** ...", đáp án đúng "**C. [✔]**",
    giải thích "> ..." sau từng phương án (Part 1) hoặc sau cả câu (Part 2).
  - DOCX: tiêu đề "Question n" (Heading), phương án "A. ...", đáp án đúng kết thúc bằng "[Correct]".
"""
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
OUT = ROOT / "frontend/src/data/quiz-data.json"

# "id" cố định, KHÔNG đánh lại khi thêm/bớt bộ đề: id câu hỏi = id bộ * 100000 + số câu, và lịch sử
# làm bài trong localStorage của người dùng tham chiếu các id này. Id đã dùng: 1 (CCAR-F, đã gỡ), 2.
# Bộ đề mới dùng id lớn nhất đã từng dùng + 1.
SETS = [
    {
        "id": 2,
        "code": "cca-foundations-docx",
        "title": "Claude Certified Architect Foundations Questions",
        "description": "Bộ câu hỏi Foundations, chỉ có đáp án, không kèm giải thích.",
        "file": "Claude_Certified_Architect_Foundations_Questions.docx",
        # Sửa đáp án sai trong file gốc: số câu -> chữ cái phương án đúng (theo thứ tự trong file)
        "answer_fixes": {88: "C"},
    },
]

OPT_RE = re.compile(r"^\*\*([A-F])\.(\s*\[✔\])?\*\*\s*(.*)$")
Q_RE = re.compile(r"^## Q(\d+)\.\s*(.*)$")


def parse_md(path):
    questions, cur, section = [], None, None
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.rstrip()
        if line.startswith("# Part 1"):
            section = "Part 1 — Practice"
            continue
        if line.startswith("# Part 2"):
            section = "Part 2 — Scenario"
            continue
        if line.startswith("### Scenario:"):
            section = "Scenario: " + line.split(":", 1)[1].strip()
            continue
        m = Q_RE.match(line)
        if m:
            if cur:
                questions.append(cur)
            cur = {"no": int(m.group(1)), "section": section, "text": [m.group(2)],
                   "options": [], "explanation": []}
            continue
        if cur is None or line == "---" or not line:
            continue
        m = OPT_RE.match(line)
        if m:
            cur["options"].append({"label": m.group(1), "correct": bool(m.group(2)),
                                   "text": m.group(3).strip(), "explanation": []})
        elif line.startswith(">"):
            body = line[1:].strip()
            per_option = section and section.startswith("Part 1")
            if per_option and cur["options"]:
                cur["options"][-1]["explanation"].append(body)
            else:
                cur["explanation"].append(body)
        elif not cur["options"]:
            # Phần tiếp theo của đề; bỏ dấu ** của câu nhắc kiểu "**Which approach ...?**"
            cur["text"].append(re.sub(r"^\*\*(.*)\*\*$", r"\1", line))
        else:
            cur["options"][-1]["text"] += " " + line.strip()
    if cur:
        questions.append(cur)
    return questions


W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"


def para_text(p):
    parts = []
    for el in p.iter():
        if el.tag == W + "t":
            parts.append(el.text or "")
        elif el.tag in (W + "br", W + "cr"):
            parts.append("\n")
        elif el.tag == W + "tab":
            parts.append(" ")
    return "".join(parts).strip()


def parse_docx(path):
    root = ET.fromstring(zipfile.ZipFile(path).read("word/document.xml"))
    questions, cur = [], None
    for p in root.iter(W + "p"):
        style_el = p.find(f"{W}pPr/{W}pStyle")
        style = style_el.get(W + "val") if style_el is not None else ""
        text = para_text(p)
        if not text:
            continue
        m = re.match(r"Question\s+(\d+)$", text) if style.startswith("Heading") else None
        if m:
            if cur:
                questions.append(cur)
            cur = {"no": int(m.group(1)), "section": None, "text": [], "options": [], "explanation": []}
            continue
        if cur is None:
            continue
        m = re.match(r"^([A-F])\.\s+(.*)$", text, re.S)
        if m:
            body = m.group(2).strip()
            correct = body.endswith("[Correct]")
            body = body.removesuffix("[Correct]").strip()
            cur["options"].append({"label": m.group(1), "correct": correct, "text": body, "explanation": []})
        elif not cur["options"]:
            cur["text"].append(text)
    if cur:
        questions.append(cur)
    return questions


def apply_answer_fixes(code, questions, fixes):
    by_no = {q["no"]: q for q in questions}
    for no, label in fixes.items():
        q = by_no.get(no)
        if q is None or not any(o["label"] == label for o in q["options"]):
            sys.exit(f"{code}: answer_fixes không khớp Q{no} {label}")
        for o in q["options"]:
            o["correct"] = o["label"] == label


def validate(code, questions):
    errors = []
    for q in questions:
        n_correct = sum(o["correct"] for o in q["options"])
        if len(q["options"]) < 2 or n_correct != 1 or not "".join(q["text"]).strip():
            errors.append(f"{code} Q{q['no']}: {len(q['options'])} phương án, {n_correct} đáp án đúng")
    nos = [q["no"] for q in questions]
    if len(nos) != len(set(nos)):
        errors.append(f"{code}: số thứ tự câu bị trùng")
    return errors


def join_text(parts):
    text = "\n\n".join(p.strip() for p in parts if p.strip())
    if "\n" not in text:
        # Trong docx, tình huống và câu hỏi dính liền ("layers.What ..."): tách đoạn
        text = re.sub(r"([.?!\"”])([A-Z][a-z])", r"\1\n\n\2", text)
    return text


def main():
    sets = []
    all_errors = []
    for s in SETS:
        set_id = s["id"]
        path = DOCS / s["file"]
        qs = parse_md(path) if path.suffix == ".md" else parse_docx(path)
        apply_answer_fixes(s["code"], qs, s.get("answer_fixes", {}))
        all_errors += validate(s["code"], qs)
        print(f"{s['file']}: {len(qs)} câu")
        sets.append({
            "id": set_id,
            "code": s["code"],
            "title": s["title"],
            "description": s["description"],
            "questions": [{
                "no": q["no"],
                "section": q["section"],
                "content": join_text(q["text"]),
                "explanation": "\n\n".join(q["explanation"]) or None,
                "options": [{
                    "content": o["text"],
                    "correct": bool(o["correct"]),
                    "explanation": " ".join(o["explanation"]) or None,
                } for o in q["options"]],
            } for q in qs],
        })
    if all_errors:
        print("\n".join(all_errors), file=sys.stderr)
        sys.exit(1)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    # Gọn (không thụt lề) vì file được đóng gói vào bundle; sort_keys để diff ổn định giữa các lần sinh
    OUT.write_text(json.dumps({"sets": sets}, ensure_ascii=False, separators=(",", ":"), sort_keys=True) + "\n",
                   encoding="utf-8", newline="\n")
    print(f"Đã ghi {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
