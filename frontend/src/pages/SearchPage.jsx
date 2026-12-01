import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listQuizSets, searchQuestions } from '../api/quiz.js';
import { Badge, Button, Card, EmptyState, ErrorState, Kbd, Skeleton, Toggle } from '../components/ui/index.jsx';
import { IconBulb, IconCheck, IconSearch } from '../components/ui/icons.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';

const EXAMPLES = ['tool_use', 'subagent', 'CLAUDE.md', 'prompt caching', '#15'];

/** Tô vàng các từ khoá trong đoạn văn (không phân biệt hoa thường). */
function Highlight({ text, terms }) {
  if (!terms.length || !text) return text;
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const parts = text.split(new RegExp(`(${escaped.join('|')})`, 'gi'));
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="rounded bg-amber-200/80 px-0.5 text-inherit">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

function ResultCard({ item, terms, hideAnswers }) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [showExplain, setShowExplain] = useState(false);
  const revealed = !hideAnswers || showAnswer;
  const hasExplanation = Boolean(item.explanation) || item.options.some((o) => o.explanation);

  return (
    <Card className="space-y-4">
      <header className="flex flex-wrap items-center gap-2">
        <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-sm font-bold text-white tabular-nums">
          Câu {item.questionNo}
        </span>
        <Badge tone="brand">{item.quizSetTitle}</Badge>
        {item.section && <Badge>{item.section}</Badge>}
      </header>

      <p className="leading-relaxed whitespace-pre-line text-slate-900">
        <Highlight text={item.content} terms={terms} />
      </p>

      <ul className="space-y-2">
        {item.options.map((o) => {
          const correct = revealed && o.correct;
          return (
            <li
              key={o.id}
              className={`flex items-start gap-3 rounded-xl border p-3 text-sm ${
                correct ? 'border-emerald-300 bg-emerald-50/70' : 'border-slate-200 bg-white'
              }`}
            >
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${
                  correct ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {correct ? <IconCheck className="h-4 w-4" strokeWidth={3} /> : o.label}
              </span>
              <span className="flex-1 space-y-1.5 pt-0.5">
                <span className="block leading-relaxed text-slate-800">
                  <Highlight text={o.content} terms={terms} />
                </span>
                {correct && <span className="block text-xs font-bold text-emerald-700">Đáp án đúng</span>}
                {revealed && showExplain && o.explanation && (
                  <span
                    className={`block rounded-lg px-3 py-2 leading-relaxed ${
                      o.correct ? 'bg-emerald-100/60 text-emerald-900' : 'bg-slate-100/80 text-slate-600'
                    }`}
                  >
                    {o.explanation}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>

      {revealed && showExplain && item.explanation && (
        <div className="flex gap-3 rounded-2xl border border-brand-100 bg-linear-to-br from-brand-50 to-violet-50 p-4">
          <IconBulb className="h-5 w-5 shrink-0 text-brand-600" />
          <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700">{item.explanation}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {!revealed && (
          <Button size="sm" onClick={() => setShowAnswer(true)}>
            Hiện đáp án
          </Button>
        )}
        {revealed && hasExplanation && (
          <Button size="sm" variant="secondary" onClick={() => setShowExplain((v) => !v)}>
            <IconBulb className="h-4 w-4" /> {showExplain ? 'Ẩn giải thích' : 'Xem giải thích'}
          </Button>
        )}
      </div>
    </Card>
  );
}

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const [input, setInput] = useState(params.get('q') ?? '');
  const [hideAnswers, setHideAnswers] = useState(false);
  const quizSetId = params.get('set') ?? '';
  const query = useDebouncedValue(input.trim());
  const inputRef = useRef(null);

  const sets = useAsync(listQuizSets, []);
  const search = useAsync(() => searchQuestions({ query, quizSetId }), [query, quizSetId]);

  // Giữ từ khoá trên URL để chia sẻ / quay lại được; replace để nút Back không đi qua từng phím gõ
  useEffect(() => {
    setParams(
      (p) => {
        const next = new URLSearchParams(p);
        if (query) next.set('q', query);
        else next.delete('q');
        return next;
      },
      { replace: true },
    );
  }, [query, setParams]);

  // Phím "/" để nhảy vào ô tìm kiếm
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [role="dialog"]')) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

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

  const terms = /^#?\d+$|^câu\s*\d+$/i.test(query) ? [] : query.split(/\s+/).filter((t) => t.length >= 2);
  const data = search.data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Tra cứu đáp án</h1>
        <p className="text-sm text-slate-500">
          Tìm theo nội dung câu hỏi hoặc phương án, hoặc theo số câu (ví dụ <code className="font-mono">#15</code>).
          Không phân biệt hoa thường. Nhấn <Kbd>/</Kbd> để nhảy vào ô tìm kiếm.
        </p>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Từ khoá</span>
            <IconSearch className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              type="search"
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập từ khoá, ví dụ: tool_use, subagent..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-11 text-sm text-slate-800 shadow-sm focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10 focus:outline-none"
            />
          </label>
          <select
            value={quizSetId}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Lọc theo bộ đề"
            className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10 focus:outline-none sm:w-72"
          >
            <option value="">Tất cả bộ đề</option>
            {sets.data?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
        <Toggle
          checked={hideAnswers}
          onChange={setHideAnswers}
          label="Che đáp án"
          hint="Tự trả lời trong đầu trước, rồi bấm “Hiện đáp án” để kiểm tra"
        />
      </Card>

      {search.error ? (
        <ErrorState error={search.error} onRetry={search.reload} />
      ) : !query || (query.length < 2 && !/^\d+$/.test(query)) ? (
        <EmptyState
          icon={<IconSearch className="h-7 w-7" />}
          title="Nhập từ khoá để tìm"
          description="Gõ ít nhất 2 ký tự. Thử một trong các từ khoá sau:"
          action={
            <div className="mt-1 flex flex-wrap justify-center gap-2">
              {EXAMPLES.map((ex) => (
                <Button key={ex} size="sm" variant="secondary" onClick={() => setInput(ex)}>
                  {ex}
                </Button>
              ))}
            </div>
          }
        />
      ) : !data || search.loading ? (
        <div className="space-y-4">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      ) : data.total === 0 ? (
        <EmptyState
          icon={<IconSearch className="h-7 w-7" />}
          title="Không tìm thấy câu nào"
          description="Thử từ khoá ngắn hơn, bỏ bớt từ, hoặc chọn “Tất cả bộ đề”."
        />
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-slate-500" aria-live="polite">
            Tìm thấy <strong className="text-slate-900">{data.total}</strong> câu
            {data.total > data.results.length && ` · hiện ${data.results.length} câu khớp nhất, hãy thêm từ khoá để thu hẹp`}
          </p>
          {data.results.map((item) => (
            // key gồm cả từ khoá để trạng thái "hiện đáp án / giải thích" làm mới khi tìm lại
            <ResultCard key={`${query}|${item.questionId}`} item={item} terms={terms} hideAnswers={hideAnswers} />
          ))}
        </div>
      )}
    </div>
  );
}
