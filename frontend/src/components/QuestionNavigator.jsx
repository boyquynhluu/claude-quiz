function cellClass(q, active) {
  let base = 'bg-white text-slate-500 ring-1 ring-inset ring-slate-200 hover:ring-brand-300 hover:text-brand-700';
  if (q.revealed) base = q.correct ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white';
  else if (q.selectedOptionId) base = 'bg-brand-600 text-white';
  return `${base} ${active ? 'outline-2 outline-offset-2 outline-slate-900 scale-105' : ''}`;
}

export default function QuestionNavigator({ questions, currentIndex, onJump, flags }) {
  return (
    <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10 lg:grid-cols-6">
      {questions.map((q, i) => {
        const flagged = flags?.has(q.questionId);
        return (
          <button
            key={q.questionId}
            type="button"
            onClick={() => onJump(i)}
            className={`relative aspect-square rounded-lg text-xs font-bold tabular-nums transition ${cellClass(q, i === currentIndex)}`}
            aria-label={`Câu ${q.position}${flagged ? ', đã đánh dấu' : ''}`}
            aria-current={i === currentIndex ? 'step' : undefined}
          >
            {q.position}
            {flagged && (
              <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-white bg-amber-400" />
            )}
          </button>
        );
      })}
    </div>
  );
}

export function NavigatorLegend({ practice, hasFlags }) {
  const items = [
    ['bg-white ring-1 ring-inset ring-slate-300', 'Chưa làm'],
    ...(practice
      ? [
          ['bg-emerald-500', 'Đúng'],
          ['bg-rose-500', 'Sai'],
        ]
      : [['bg-brand-600', 'Đã chọn']]),
    ...(hasFlags ? [['bg-amber-400 rounded-full', 'Đánh dấu']] : []),
  ];
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500">
      {items.map(([cls, label]) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          <span className={`h-3 w-3 rounded ${cls}`} />
          {label}
        </span>
      ))}
    </div>
  );
}
