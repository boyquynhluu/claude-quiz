/**
 * Bộ đề đóng gói sẵn trong app (sinh bởi tools/import_docs.py). Tải lười bằng dynamic import
 * để trang đầu không phải chờ ~600 KB dữ liệu.
 *
 * Id cố định: question.id = setId * 100000 + questionNo, option.id = questionId * 10 + thứ tự.
 */
let loading = null;

function buildIndex(raw) {
  const sets = [];
  const setsById = new Map();
  const questionsById = new Map();
  for (const s of raw.sets) {
    const questions = s.questions.map((q) => {
      const id = s.id * 100000 + q.no;
      const question = {
        id,
        quizSetId: s.id,
        questionNo: q.no,
        section: q.section,
        content: q.content,
        explanation: q.explanation,
        options: q.options.map((o, i) => ({ id: id * 10 + i, ...o })),
      };
      questionsById.set(id, question);
      return question;
    });
    questions.sort((a, b) => a.questionNo - b.questionNo);
    const set = { id: s.id, code: s.code, title: s.title, description: s.description, questions };
    sets.push(set);
    setsById.set(s.id, set);
  }
  sets.sort((a, b) => a.id - b.id);
  return { sets, setsById, questionsById };
}

export function loadQuizData() {
  loading ??= import('../data/quiz-data.json').then((m) => buildIndex(m.default)).catch((err) => {
    loading = null; // cho phép thử lại (ví dụ mất mạng khi tải chunk)
    throw err;
  });
  return loading;
}
