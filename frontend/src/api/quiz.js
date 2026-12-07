/**
 * "API" chạy hoàn toàn trong trình duyệt: đề thi lấy từ dữ liệu đóng gói (quizData.js),
 * lượt làm bài lưu ở localStorage (store.js). Giữ nguyên chữ ký và dạng dữ liệu trả về của
 * bản có backend Spring Boot trước đây, nên các trang không cần biết dữ liệu đến từ đâu.
 *
 * Quy tắc giữ lại từ backend:
 *   - Đáp án/giải thích chỉ điền khi câu đã "revealed": đã nộp, hoặc PRACTICE và câu đã trả lời.
 *     (Dữ liệu nằm trong bundle nên đây là trải nghiệm học, không phải chống gian lận.)
 *   - "Đã được chấm công khai" = câu PRACTICE đã trả lời hoặc câu của bài EXAM đã nộp.
 *     Thống kê và "câu hay sai" chỉ tính loại này.
 *   - Câu hay sai = câu có lần trả lời gần nhất (đã được chấm) bị sai.
 */
import { badRequest, conflict, notFound } from './errors.js';
import { loadQuizData } from './quizData.js';
import { readStore, updateStore } from './store.js';

export { ApiError } from './errors.js';

const HISTORY_LIMIT = 50;
/** Cho phép đáp án ghi trễ vài giây so với hạn nộp. */
const DEADLINE_GRACE_MS = 5000;
const MODES = ['PRACTICE', 'EXAM'];

/* ---------- tiện ích ---------- */

const nowIso = () => new Date().toISOString();

function shuffle(list) {
  const a = [...list];
  const rnd = new Uint32Array(1);
  for (let i = a.length - 1; i > 0; i--) {
    crypto.getRandomValues(rnd);
    const j = rnd[0] % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function toId(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function deadlineOf(attempt) {
  if (attempt.timeLimitSeconds == null) return null;
  return new Date(Date.parse(attempt.startedAt) + attempt.timeLimitSeconds * 1000).toISOString();
}

const isGraded = (attempt, row) =>
  row.selectedOptionId != null && (attempt.submittedAt != null || attempt.mode === 'PRACTICE');

function findAttempt(store, id) {
  const attempt = store.attempts.find((a) => a.id === toId(id));
  if (!attempt) throw notFound('Không tìm thấy lượt làm bài');
  return attempt;
}

function getSet(data, id) {
  const set = data.setsById.get(toId(id));
  if (!set) throw notFound('Không tìm thấy đề trắc nghiệm');
  return set;
}

/** Mọi lần trả lời đã được chấm, theo thứ tự cũ → mới (lượt tạo trước, rồi theo vị trí câu). */
function gradedRows(store) {
  const rows = [];
  for (const attempt of [...store.attempts].sort((a, b) => a.id - b.id)) {
    for (const row of [...attempt.questions].sort((a, b) => a.position - b.position)) {
      if (isGraded(attempt, row)) rows.push(row);
    }
  }
  return rows;
}

/** questionId → kết quả lần trả lời gần nhất đã được chấm. */
function latestResults(store) {
  const latest = new Map();
  for (const row of gradedRows(store)) latest.set(row.questionId, row.correct === true);
  return latest;
}

/* ---------- chuyển sang dạng hiển thị (giống DTO của backend cũ) ---------- */

function toView(row, question, revealed) {
  const byId = new Map(question.options.map((o) => [o.id, o]));
  const options = row.optionOrder.map((optionId, i) => {
    const o = byId.get(optionId);
    return {
      id: o.id,
      label: String.fromCharCode(65 + i), // nhãn A/B/C theo vị trí hiển thị
      content: o.content,
      correct: revealed ? o.correct : null,
      explanation: revealed ? o.explanation : null,
    };
  });
  return {
    position: row.position,
    questionId: question.id,
    questionNo: question.questionNo,
    section: question.section,
    content: question.content,
    options,
    selectedOptionId: row.selectedOptionId,
    revealed,
    correct: revealed ? row.correct === true : null,
    explanation: revealed ? question.explanation : null,
  };
}

function toSummary(attempt, set) {
  return {
    id: attempt.id,
    quizSetId: attempt.quizSetId,
    quizSetTitle: set?.title ?? 'Đề không còn tồn tại',
    mode: attempt.mode,
    totalQuestions: attempt.totalQuestions,
    answeredCount: attempt.questions.filter((r) => r.selectedOptionId != null).length,
    correctCount: attempt.correctCount,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
    deadline: deadlineOf(attempt),
  };
}

function toDetail(attempt, data) {
  const questions = [...attempt.questions]
    .sort((a, b) => a.position - b.position)
    .filter((row) => data.questionsById.has(row.questionId)) // phòng khi bộ đề đổi sau khi sao lưu
    .map((row) => {
      const revealed = attempt.submittedAt != null || (attempt.mode === 'PRACTICE' && row.selectedOptionId != null);
      return toView(row, data.questionsById.get(row.questionId), revealed);
    });
  return { summary: toSummary(attempt, data.setsById.get(attempt.quizSetId)), questions };
}

/* ---------- API ---------- */

export async function listQuizSets() {
  const data = await loadQuizData();
  return data.sets.map((s) => ({
    id: s.id,
    code: s.code,
    title: s.title,
    description: s.description,
    questionCount: s.questions.length,
    maxQuestionNo: s.questions.at(-1)?.questionNo ?? 0,
    hasExplanations: s.questions.some((q) => q.explanation || q.options.some((o) => o.explanation)),
    // các phần theo thứ tự xuất hiện (questions đã sắp theo số câu)
    sections: [...new Set(s.questions.map((q) => q.section).filter(Boolean))],
  }));
}

function validateStart(body) {
  const fieldErrors = {};
  if (toId(body.quizSetId) == null) fieldErrors.quizSetId = 'Chưa chọn đề';
  if (!MODES.includes(body.mode)) fieldErrors.mode = 'Chưa chọn chế độ';
  const count = body.questionCount;
  if (count != null && (!Number.isInteger(count) || count < 1 || count > 1000)) {
    fieldErrors.questionCount = 'Số câu phải từ 1 đến 1000';
  }
  const nos = body.questionNos;
  if (
    nos != null &&
    (!Array.isArray(nos) || nos.length === 0 || nos.length > 1000 || !nos.every((n) => Number.isInteger(n) && n > 0))
  ) {
    fieldErrors.questionNos = 'Danh sách câu không hợp lệ';
  }
  const minutes = body.timeLimitMinutes;
  if (minutes != null && (!Number.isInteger(minutes) || minutes < 1 || minutes > 300)) {
    fieldErrors.timeLimitMinutes = 'Thời gian phải từ 1 đến 300 phút';
  }
  const keys = Object.keys(fieldErrors);
  if (keys.length) {
    const err = badRequest(fieldErrors[keys[0]]);
    err.fieldErrors = fieldErrors;
    throw err;
  }
  if (body.weakOnly && body.retryOfAttemptId != null) {
    throw badRequest('Chỉ chọn một nguồn câu hỏi: làm lại câu sai hoặc ôn câu hay sai');
  }
  if (minutes != null && body.mode !== 'EXAM') {
    throw badRequest('Giới hạn thời gian chỉ dùng cho chế độ thi thử');
  }
}

function pickQuestionIds(store, set, body) {
  const section = body.section?.trim() ? body.section : null;
  const nos = body.questionNos != null ? new Set(body.questionNos) : null;
  const inSection = (q) => (section == null || q.section === section) && (nos == null || nos.has(q.questionNo));

  if (body.weakOnly) {
    const latest = latestResults(store);
    return set.questions.filter((q) => inSection(q) && latest.get(q.id) === false).map((q) => q.id);
  }
  if (body.retryOfAttemptId == null) {
    return set.questions.filter(inSection).map((q) => q.id);
  }
  const source = findAttempt(store, body.retryOfAttemptId);
  if (source.quizSetId !== set.id) throw badRequest('Lượt làm bài gốc không thuộc đề này');
  if (source.submittedAt == null) throw badRequest('Cần nộp bài trước khi làm lại các câu sai');
  return [...source.questions]
    .sort((a, b) => a.position - b.position)
    .filter((r) => r.correct !== true)
    .map((r) => r.questionId);
}

export async function startAttempt(body = {}) {
  validateStart(body);
  const data = await loadQuizData();
  const set = getSet(data, body.quizSetId);

  return updateStore((store) => {
    let ids = pickQuestionIds(store, set, body);
    if (ids.length === 0) {
      throw badRequest(
        body.retryOfAttemptId != null
          ? 'Lượt làm bài này không có câu sai nào để làm lại'
          : body.weakOnly
            ? 'Bạn chưa có câu nào hay sai trong phần này'
            : body.questionNos != null
              ? 'Không có câu nào trong các số câu đã chọn'
              : 'Không có câu hỏi phù hợp',
      );
    }
    if (body.shuffleQuestions) ids = shuffle(ids);
    if (body.questionCount != null && body.questionCount < ids.length) ids = ids.slice(0, body.questionCount);

    const attempt = {
      id: store.nextAttemptId++,
      quizSetId: set.id,
      mode: body.mode,
      totalQuestions: ids.length,
      timeLimitSeconds: body.timeLimitMinutes != null ? body.timeLimitMinutes * 60 : null,
      startedAt: nowIso(),
      submittedAt: null,
      correctCount: null,
      questions: ids.map((questionId, i) => {
        const optionIds = data.questionsById.get(questionId).options.map((o) => o.id);
        return {
          questionId,
          position: i + 1,
          optionOrder: body.shuffleOptions ? shuffle(optionIds) : optionIds,
          selectedOptionId: null,
          correct: null,
        };
      }),
    };
    store.attempts.push(attempt);
    return toDetail(attempt, data);
  });
}

export async function getAttempt(id) {
  const data = await loadQuizData();
  const attempt = findAttempt(readStore(), id);
  // Bộ đề đã gỡ khỏi app (ví dụ CCAR-F, id 1): coi như không tìm thấy thay vì hiện bài rỗng
  if (!data.setsById.has(attempt.quizSetId)) throw notFound('Bộ đề của lượt làm bài này không còn trong ứng dụng');
  return toDetail(attempt, data);
}

export async function listAttempts(quizSetId) {
  const data = await loadQuizData();
  const filterId = quizSetId == null || quizSetId === '' ? null : toId(quizSetId);
  return readStore()
    .attempts.filter((a) => data.setsById.has(a.quizSetId)) // ẩn lượt của bộ đề đã gỡ (vẫn giữ trong dữ liệu)
    .filter((a) => filterId == null || a.quizSetId === filterId)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt) || b.id - a.id)
    .slice(0, HISTORY_LIMIT)
    .map((a) => toSummary(a, data.setsById.get(a.quizSetId)));
}

/** Lưu đáp án của một câu. Chế độ luyện tập trả về luôn kết quả và giải thích. */
export async function answerQuestion(attemptId, questionId, optionId) {
  const data = await loadQuizData();
  return updateStore((store) => {
    const attempt = findAttempt(store, attemptId);
    if (attempt.submittedAt != null) throw conflict('Bài đã nộp, không thể sửa đáp án');
    const deadline = deadlineOf(attempt);
    if (deadline && Date.now() > Date.parse(deadline) + DEADLINE_GRACE_MS) {
      throw conflict('Đã hết giờ làm bài, đáp án không được ghi nhận. Hãy nộp bài');
    }
    const row = attempt.questions.find((r) => r.questionId === toId(questionId));
    if (!row) throw badRequest('Câu hỏi không thuộc lượt làm bài này');
    if (attempt.mode === 'PRACTICE' && row.selectedOptionId != null) {
      throw conflict('Ở chế độ luyện tập, mỗi câu chỉ được trả lời một lần');
    }
    const question = data.questionsById.get(row.questionId);
    if (!question) throw notFound('Câu hỏi không còn trong bộ đề');
    const chosen = question.options.find((o) => o.id === toId(optionId));
    if (!chosen) throw badRequest('Đáp án không thuộc câu hỏi này');

    row.selectedOptionId = chosen.id;
    row.correct = chosen.correct === true;
    return toView(row, question, attempt.mode === 'PRACTICE');
  });
}

export async function submitAttempt(attemptId) {
  const data = await loadQuizData();
  return updateStore((store) => {
    const attempt = findAttempt(store, attemptId);
    if (attempt.submittedAt != null) throw conflict('Bài này đã được nộp');
    attempt.correctCount = attempt.questions.filter((r) => r.correct === true).length;
    attempt.submittedAt = nowIso();
    return toDetail(attempt, data);
  });
}

/* ---------- Tra cứu đáp án ---------- */

const SEARCH_LIMIT = 30;

/** Chữ thường, bỏ dấu (é → e, đ → d), gộp khoảng trắng: để "Tool Use" khớp "tool  use". */
export function normalizeText(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Chỉ mục tìm kiếm, dựng một lần cho mỗi lần tải dữ liệu đề. */
const searchIndexes = new WeakMap();
function searchIndex(data) {
  let index = searchIndexes.get(data);
  if (!index) {
    index = [...data.questionsById.values()].map((q) => ({
      question: q,
      content: normalizeText(q.content),
      options: normalizeText(q.options.map((o) => o.content).join(' ')),
    }));
    searchIndexes.set(data, index);
  }
  return index;
}

/**
 * Tìm câu hỏi theo từ khoá (mọi từ phải xuất hiện trong câu hỏi hoặc các phương án), hoặc theo số câu
 * ("#15", "câu 15"). Trả về đáp án đúng và giải thích: đây là chế độ tra cứu, người dùng chủ động xem đáp án.
 */
export async function searchQuestions({ query, quizSetId } = {}) {
  const data = await loadQuizData();
  const q = normalizeText(query);
  const setFilter = quizSetId == null || quizSetId === '' ? null : toId(quizSetId);
  if (q.length < 2 && !/^#?\d+$/.test(q)) return { total: 0, results: [] };

  const numberMatch = q.match(/^(?:#|cau\s*)(\d+)$/);
  const tokens = q.split(' ').filter(Boolean);
  const phrase = tokens.length > 1 ? q : null;

  const scored = [];
  for (const item of searchIndex(data)) {
    const { question } = item;
    if (setFilter != null && question.quizSetId !== setFilter) continue;
    let score;
    if (numberMatch) {
      if (question.questionNo !== Number(numberMatch[1])) continue;
      score = 100;
    } else {
      const inContent = tokens.filter((t) => item.content.includes(t)).length;
      const inOptions = tokens.filter((t) => !item.content.includes(t) && item.options.includes(t)).length;
      if (inContent + inOptions < tokens.length) continue;
      score = inContent * 3 + inOptions;
      if (phrase && item.content.includes(phrase)) score += 10;
      else if (phrase && item.options.includes(phrase)) score += 5;
    }
    scored.push({ question, score });
  }
  scored.sort((a, b) => b.score - a.score || a.question.id - b.question.id);

  const results = scored.slice(0, SEARCH_LIMIT).map(({ question }) => toAnswerView(data, question));
  return { total: scored.length, results };
}

/** Câu hỏi kèm đáp án và giải thích, cho các trang người dùng chủ động xem đáp án (Tra cứu, Học thuộc). */
function toAnswerView(data, question) {
  return {
    questionId: question.id,
    quizSetId: question.quizSetId,
    quizSetTitle: data.setsById.get(question.quizSetId)?.title,
    questionNo: question.questionNo,
    section: question.section,
    content: question.content,
    explanation: question.explanation,
    options: question.options.map((o, i) => ({
      id: o.id,
      label: String.fromCharCode(65 + i),
      content: o.content,
      correct: o.correct,
      explanation: o.explanation,
    })),
  };
}

/**
 * Toàn bộ câu của một bộ đề (mặc định: bộ đầu tiên) theo số câu, kèm đáp án: trang Học thuộc.
 * Bộ đề không tồn tại → 404.
 */
export async function listStudyQuestions(quizSetId) {
  const data = await loadQuizData();
  const set = quizSetId == null || quizSetId === '' ? data.sets[0] : data.setsById.get(toId(quizSetId));
  if (!set) throw notFound('Không tìm thấy đề trắc nghiệm');
  return { quizSetId: set.id, questions: set.questions.map((q) => toAnswerView(data, q)) };
}

/** Thống kê theo bộ đề và theo phần; chỉ tính câu đã được chấm công khai. */
export async function getStats() {
  const data = await loadQuizData();
  const store = readStore();
  const rows = gradedRows(store);
  const latest = latestResults(store);

  return data.sets.map((set) => {
    const sectionKeys = [...new Set(set.questions.map((q) => q.section ?? null))];
    const sections = sectionKeys.map((section) => {
      const questions = set.questions.filter((q) => (q.section ?? null) === section);
      const ids = new Set(questions.map((q) => q.id));
      const mine = rows.filter((r) => ids.has(r.questionId));
      return {
        section,
        total: questions.length,
        covered: new Set(mine.map((r) => r.questionId)).size,
        answered: mine.length,
        correct: mine.filter((r) => r.correct === true).length,
      };
    });
    const sum = (k) => sections.reduce((s, x) => s + x[k], 0);
    return {
      quizSetId: set.id,
      title: set.title,
      total: sum('total'),
      covered: sum('covered'),
      answered: sum('answered'),
      correct: sum('correct'),
      weakCount: set.questions.filter((q) => latest.get(q.id) === false).length,
      sections,
    };
  });
}
