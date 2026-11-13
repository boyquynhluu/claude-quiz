import { Link } from 'react-router-dom';
import { getStats } from '../api/quiz.js';
import WeakPracticeButton from '../components/WeakPracticeButton.jsx';
import { Button, Card, EmptyState, ErrorState, ProgressBar, ScoreRing, Skeleton } from '../components/ui/index.jsx';
import { IconChart, IconLayers, IconRetry, IconTarget } from '../components/ui/icons.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { percent, scoreTone } from '../utils/format.js';

function accuracyText(correct, answered) {
  return answered ? `${percent(correct, answered)}%` : '–';
}

function SectionRow({ section }) {
  const accuracy = percent(section.correct, section.answered);
  return (
    <li className="grid gap-3 py-3.5 sm:grid-cols-[minmax(0,1fr)_180px_110px] sm:items-center sm:gap-5">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-slate-800">{section.section ?? 'Toàn bộ đề'}</p>
        <p className="text-xs text-slate-500 tabular-nums">
          {section.answered ? `${section.correct}/${section.answered} lượt trả lời đúng` : 'Chưa làm câu nào'}
        </p>
      </div>
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] font-medium text-slate-500">
          <span>Đã làm</span>
          <span className="tabular-nums">
            {section.covered}/{section.total} câu
          </span>
        </div>
        <ProgressBar value={section.covered} max={section.total} className="h-1.5" />
      </div>
      <div className="flex items-center gap-2 sm:justify-end">
        <span className="text-[11px] font-medium text-slate-500 sm:hidden">Độ chính xác</span>
        {section.answered ? (
          <span
            className={`rounded-lg px-2 py-0.5 text-sm font-bold tabular-nums ${
              {
                green: 'bg-emerald-50 text-emerald-700',
                brand: 'bg-brand-50 text-brand-700',
                amber: 'bg-amber-50 text-amber-700',
                red: 'bg-rose-50 text-rose-700',
              }[scoreTone(accuracy)]
            }`}
          >
            {accuracy}%
          </span>
        ) : (
          <span className="text-sm text-slate-400">–</span>
        )}
      </div>
    </li>
  );
}

function QuizSetStatsCard({ stats }) {
  const accuracy = percent(stats.correct, stats.answered);
  const weakest = stats.sections
    .filter((s) => s.answered >= 3)
    .sort((a, b) => a.correct / a.answered - b.correct / b.answered)[0];

  return (
    <Card className="space-y-5">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <ScoreRing value={stats.answered ? accuracy : 0} tone={stats.answered ? scoreTone(accuracy) : 'brand'} size={104} stroke={10}>
          <span>
            <span className="block text-xl font-extrabold text-slate-900 tabular-nums">
              {accuracyText(stats.correct, stats.answered)}
            </span>
            <span className="text-[11px] font-medium text-slate-500">chính xác</span>
          </span>
        </ScoreRing>
        <div className="min-w-0 flex-1 space-y-2">
          <h2 className="text-lg leading-snug font-bold text-slate-900">{stats.title}</h2>
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-500">
              <span>Độ phủ đề</span>
              <span className="tabular-nums">
                {stats.covered}/{stats.total} câu đã làm ({percent(stats.covered, stats.total)}%)
              </span>
            </div>
            <ProgressBar value={stats.covered} max={stats.total} />
          </div>
          <p className="text-xs text-slate-500">
            {stats.answered} lượt trả lời · {stats.weakCount} câu hay sai
            {weakest && (
              <>
                {' '}
                · yếu nhất: <b className="text-slate-700">{weakest.section ?? 'Toàn bộ đề'}</b>
              </>
            )}
          </p>
        </div>
        <WeakPracticeButton quizSetId={stats.quizSetId} weakCount={stats.weakCount} className="w-full sm:w-auto" />
      </div>

      <div>
        <p className="mb-1 flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-500 uppercase">
          <IconLayers className="h-3.5 w-3.5" /> Theo phần
        </p>
        <ul className="divide-y divide-slate-100">
          {stats.sections.map((s) => (
            <SectionRow key={s.section ?? 'all'} section={s} />
          ))}
        </ul>
      </div>
    </Card>
  );
}

export default function StatsPage() {
  const { data, loading, error, reload } = useAsync(getStats, []);
  const hasData = data?.some((s) => s.answered > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Thống kê</h1>
        <p className="text-sm text-slate-500">
          Tính trên các câu đã được chấm của bạn: câu luyện tập đã trả lời và bài thi đã nộp.
        </p>
      </div>

      {loading && !data && (
        <div className="space-y-4">
          <Skeleton className="h-72" />
          <Skeleton className="h-48" />
        </div>
      )}
      {error && <ErrorState error={error} onRetry={reload} />}

      {data && !hasData && (
        <EmptyState
          icon={<IconChart className="h-7 w-7" />}
          title="Chưa có số liệu"
          description="Làm một bài luyện tập hoặc nộp một bài thi thử, thống kê theo từng phần sẽ hiện ở đây."
          action={
            <Link to="/">
              <Button className="mt-1">Bắt đầu làm bài</Button>
            </Link>
          }
        />
      )}

      {data && hasData && (
        <>
          <div className="flex items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-sm text-slate-600">
            <IconTarget className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
            <p>
              <b className="text-slate-800">Câu hay sai</b> là câu có lần trả lời gần nhất bị sai. Làm đúng lại thì câu
              đó tự rời khỏi danh sách. Bấm <IconRetry className="inline h-3.5 w-3.5" /> “Ôn câu hay sai” để luyện riêng
              những câu này.
            </p>
          </div>
          {data.map((s) => (
            <QuizSetStatsCard key={s.quizSetId} stats={s} />
          ))}
        </>
      )}
    </div>
  );
}
