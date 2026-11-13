import { Badge } from './ui/index.jsx';
import { IconBulb, IconCheck, IconX } from './ui/icons.jsx';

function optionState(question, option) {
  const selected = question.selectedOptionId === option.id;
  if (!question.revealed) return selected ? 'selected' : 'idle';
  if (option.correct) return 'correct';
  if (selected) return 'wrong';
  return 'dim';
}

const OPTION_STYLES = {
  idle: 'border-slate-200 bg-white hover:-translate-y-px hover:border-brand-300 hover:bg-brand-50/40 hover:shadow-sm',
  selected: 'border-brand-500 bg-brand-50 ring-4 ring-brand-500/10',
  correct: 'border-emerald-400 bg-emerald-50/70',
  wrong: 'border-rose-400 bg-rose-50/70',
  dim: 'border-slate-200 bg-white opacity-70',
};

const LABEL_STYLES = {
  idle: 'bg-slate-100 text-slate-600 group-hover:bg-brand-100 group-hover:text-brand-700',
  selected: 'bg-brand-600 text-white',
  correct: 'bg-emerald-500 text-white',
  wrong: 'bg-rose-500 text-white',
  dim: 'bg-slate-100 text-slate-400',
};

function ResultBanner({ question }) {
  if (!question.revealed) return null;
  if (!question.selectedOptionId) {
    return (
      <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 ring-1 ring-amber-200">
        Bạn đã bỏ trống câu này
      </div>
    );
  }
  return question.correct ? (
    <div className="flex animate-pop items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
      <IconCheck className="h-4 w-4" strokeWidth={3} /> Chính xác!
    </div>
  ) : (
    <div className="flex animate-pop items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
      <IconX className="h-4 w-4" strokeWidth={3} /> Chưa đúng, đáp án đúng được tô xanh
    </div>
  );
}

/**
 * Hiển thị một câu hỏi.
 * - onSelect: có thì cho chọn đáp án (khi làm bài); không có thì chỉ xem lại.
 * - headerAction: nút phụ ở góc phải tiêu đề (ví dụ đánh dấu xem lại).
 */
export default function QuestionCard({ question, total, onSelect, disabled = false, compact = false, headerAction }) {
  const selectable = Boolean(onSelect) && !question.revealed && !disabled;

  return (
    <article className="space-y-5">
      <header className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <span className="inline-flex items-baseline gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-sm font-bold text-white tabular-nums">
            Câu {question.position}
            {total ? <span className="text-xs font-medium text-white/60">/{total}</span> : null}
          </span>
          {question.section && <Badge>{question.section}</Badge>}
          <span className="text-xs text-slate-400">#{question.questionNo} trong đề</span>
        </div>
        {headerAction}
      </header>

      <p
        className={`leading-relaxed whitespace-pre-line text-slate-900 ${compact ? 'text-base' : 'text-[17px] sm:text-lg'}`}
      >
        {question.content}
      </p>

      <ResultBanner question={question} />

      <ul className="space-y-2.5" role={selectable ? 'radiogroup' : undefined}>
        {question.options.map((option) => {
          const state = optionState(question, option);
          return (
            <li key={option.id}>
              <button
                type="button"
                disabled={!selectable}
                onClick={() => onSelect(option)}
                role={selectable ? 'radio' : undefined}
                aria-checked={selectable ? question.selectedOptionId === option.id : undefined}
                className={`group flex w-full items-start gap-3.5 rounded-2xl border-2 p-3.5 text-left transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-default sm:p-4 ${OPTION_STYLES[state]}`}
              >
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-sm font-bold transition ${LABEL_STYLES[state]}`}
                >
                  {state === 'correct' ? (
                    <IconCheck className="h-4 w-4" strokeWidth={3} />
                  ) : state === 'wrong' ? (
                    <IconX className="h-4 w-4" strokeWidth={3} />
                  ) : (
                    option.label
                  )}
                </span>
                <span className="flex-1 space-y-2 pt-1">
                  <span className="block leading-relaxed text-slate-800">{option.content}</span>
                  {question.revealed && option.explanation && (
                    <span
                      className={`block rounded-lg px-3 py-2 text-sm leading-relaxed ${
                        option.correct ? 'bg-emerald-100/60 text-emerald-900' : 'bg-slate-100/80 text-slate-600'
                      }`}
                    >
                      {option.explanation}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {question.revealed && question.explanation && (
        <div className="flex animate-fade-in gap-3 rounded-2xl border border-brand-100 bg-linear-to-br from-brand-50 to-violet-50 p-4 sm:p-5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-brand-600 shadow-sm">
            <IconBulb className="h-5 w-5" />
          </span>
          <div className="text-sm leading-relaxed whitespace-pre-line text-slate-700">
            <p className="mb-1 font-bold text-brand-800">Giải thích</p>
            {question.explanation}
          </div>
        </div>
      )}
    </article>
  );
}
