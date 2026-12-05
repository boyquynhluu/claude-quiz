import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listQuizSets, listStudyQuestions, normalizeText } from '../api/quiz.js';
import { Badge, Card, EmptyState, ErrorState, Skeleton, Toggle } from '../components/ui/index.jsx';
import { IconBulb, IconCheck, IconList, IconSearch } from '../components/ui/icons.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';

/** Một câu: đề bài và đáp án đúng; khi "che đáp án" thì bấm vào ô đáp án để lật. */
function StudyCard({ item, hideAnswer, showWrong }) {
  const [revealed, setRevealed] = useState(false);
  const shown = !hideAnswer || revealed;
  const correct = item.options.find((o) => o.correct);
  const correctExplanation = correct?.explanation;

  return (
    <Card className="space-y-3">
      <header className="flex flex-wrap items-center gap-2">
        <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-sm font-bold text-white tabular-nums">
          Câu {item.questionNo}
        </span>
        {item.section && <Badge>{item.section}</Badge>}
      </header>

      <p className="leading-relaxed whitespace-pre-line text-slate-900">{item.content}</p>

      {shown ? (
        <div className="space-y-2">
          {showWrong ? (
            <ul className="space-y-2">
              {item.options.map((o) => (
                <li
                  key={o.id}
                  className={`flex items-start gap-3 rounded-xl border p-3 text-sm ${
                    o.correct ? 'border-emerald-300 bg-emerald-50/70' : 'border-slate-200 bg-white text-slate-500'
                  }`}
                >
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${
                      o.correct ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {o.correct ? <IconCheck className="h-4 w-4" strokeWidth={3} /> : o.label}
                  </span>
                  <span className={`flex-1 pt-0.5 leading-relaxed ${o.correct ? 'text-slate-900' : ''}`}>{o.content}</span>
                </li>
              ))}
            </ul>
          ) : (
            correct && (
              <div className="flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50/70 p-3 text-sm">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-emerald-500 text-xs font-bold text-white">
                  {correct.label}
                </span>
                <span className="flex-1 pt-0.5 leading-relaxed text-slate-900">{correct.content}</span>
              </div>
            )
          )}
          {(item.explanation || correctExplanation) && (
            <div className="flex gap-3 rounded-2xl border border-brand-100 bg-linear-to-br from-brand-50 to-violet-50 p-4">
              <IconBulb className="h-5 w-5 shrink-0 text-brand-600" />
              <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700">
                {item.explanation || correctExplanation}
              </p>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-sm font-semibold text-slate-500 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
        >
          Bấm để xem đáp án
        </button>
      )}
    </Card>
  );
}

export default function StudyPage() {
  const [params, setParams] = useSearchParams();
  const quizSetId = params.get('set') ?? '';
  const [input, setInput] = useState('');
  const [hideAnswer, setHideAnswer] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const filter = useDebouncedValue(input.trim());

  const sets = useAsync(listQuizSets, []);
  const study = useAsync(() => listStudyQuestions(quizSetId), [quizSetId]);

  const questions = useMemo(() => {
    const all = study.data?.questions ?? [];
    const q = normalizeText(filter);
    if (!q) return all;
    const number = q.match(/^(?:#|cau\s*)?(\d+)$/);
    if (number) return all.filter((item) => item.questionNo === Number(number[1]));
    const tokens = q.split(' ');
    return all.filter((item) => {
      const text = normalizeText(`${item.content} ${item.options.map((o) => o.content).join(' ')}`);
      return tokens.every((t) => text.includes(t));
    });
  }, [study.data, filter]);

  const setFilter = (value) =>
    setParams(
      (p) => {
        const next = new URLSearchParams(p);
        if (value) next.set('set', value);
        else next.delete('set');
        return next;
      },
      { replace: true },
    );

  const total = study.data?.questions.length ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Học thuộc đáp án</h1>
        <p className="text-sm text-slate-500">
          Toàn bộ câu hỏi kèm đáp án đúng, theo thứ tự số câu. Bật “Che đáp án” để tự nhớ trước khi lật.
        </p>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Lọc câu hỏi</span>
            <IconSearch className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Lọc theo từ khoá hoặc số câu (#15)"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-11 text-sm text-slate-800 shadow-sm focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10 focus:outline-none"
            />
          </label>
          {sets.data?.length > 1 && (
            <select
              value={quizSetId || String(study.data?.quizSetId ?? '')}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Chọn bộ đề"
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10 focus:outline-none sm:w-72"
            >
              {sets.data.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Toggle
            checked={hideAnswer}
            onChange={setHideAnswer}
            label="Che đáp án"
            hint="Đọc câu hỏi, tự nhớ đáp án rồi bấm để lật"
          />
          <Toggle
            checked={showWrong}
            onChange={setShowWrong}
            label="Hiện cả phương án sai"
            hint="Mặc định chỉ hiện đáp án đúng cho gọn"
          />
        </div>
      </Card>

      {study.error ? (
        <ErrorState error={study.error} onRetry={study.reload} />
      ) : !study.data || study.loading ? (
        <div className="space-y-4">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : questions.length === 0 ? (
        <EmptyState
          icon={<IconList className="h-7 w-7" />}
          title="Không có câu nào khớp"
          description="Thử từ khoá ngắn hơn hoặc xoá ô lọc."
        />
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-slate-500" aria-live="polite">
            {questions.length === total ? (
              <>
                <strong className="text-slate-900">{total}</strong> câu
              </>
            ) : (
              <>
                <strong className="text-slate-900">{questions.length}</strong> / {total} câu khớp bộ lọc
              </>
            )}
          </p>
          {questions.map((item) => (
            // key gồm trạng thái "che đáp án" để bật lại thì các câu đã lật được che lại
            <StudyCard key={`${hideAnswer}|${item.questionId}`} item={item} hideAnswer={hideAnswer} showWrong={showWrong} />
          ))}
        </div>
      )}
    </div>
  );
}
