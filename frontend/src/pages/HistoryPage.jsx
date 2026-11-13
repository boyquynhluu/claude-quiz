import { useState } from 'react';
import { Link } from 'react-router-dom';
import { listAttempts, listQuizSets } from '../api/quiz.js';
import RecoveryCodeButton from '../components/RecoveryCodeButton.jsx';
import { Badge, Button, Card, EmptyState, ErrorState, ProgressBar, Skeleton, StatTile } from '../components/ui/index.jsx';
import { IconChart, IconChevronRight, IconHistory, IconTarget, IconTrophy } from '../components/ui/icons.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { getClientId } from '../utils/clientId.js';
import { formatDateTime, formatRelative, isPastDeadline, MODE_LABELS, percent, scoreTone } from '../utils/format.js';

function ScoreCell({ attempt }) {
  if (!attempt.submittedAt && isPastDeadline(attempt.deadline)) {
    return <Badge tone="red">Hết giờ · chưa nộp</Badge>;
  }
  if (!attempt.submittedAt) {
    return (
      <Badge tone="amber">
        Đang làm {attempt.answeredCount}/{attempt.totalQuestions}
      </Badge>
    );
  }
  const pct = percent(attempt.correctCount, attempt.totalQuestions);
  return (
    <span className="flex w-36 items-center gap-2.5">
      <ProgressBar value={pct} max={100} tone={scoreTone(pct)} className="h-1.5 flex-1" />
      <span className="w-20 text-right text-sm font-bold text-slate-900 tabular-nums">
        {pct}% <span className="text-xs font-medium text-slate-400">{attempt.correctCount}/{attempt.totalQuestions}</span>
      </span>
    </span>
  );
}

function linkOf(a) {
  return a.submittedAt ? `/attempts/${a.id}/result` : `/attempts/${a.id}`;
}

export default function HistoryPage() {
  const [quizSetId, setQuizSetId] = useState('');
  const sets = useAsync(listQuizSets, []);
  const { data, loading, error, reload } = useAsync(() => listAttempts(quizSetId || undefined), [quizSetId]);

  const done = data?.filter((a) => a.submittedAt) ?? [];
  const scores = done.map((a) => percent(a.correctCount, a.totalQuestions));
  const avg = scores.length ? Math.round(scores.reduce((s, x) => s + x, 0) / scores.length) : null;
  const best = scores.length ? Math.max(...scores) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Lịch sử làm bài</h1>
          <p className="text-sm text-slate-500">
            50 lượt gần nhất của bạn · lưu theo trình duyệt này (mã{' '}
            <code className="rounded bg-slate-100 px-1 font-mono text-xs text-slate-600">{getClientId().slice(0, 8)}</code>)
          </p>
          <div className="mt-2">
            <RecoveryCodeButton />
          </div>
        </div>
        <select
          value={quizSetId}
          onChange={(e) => setQuizSetId(e.target.value)}
          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10 focus:outline-none sm:w-72"
          aria-label="Lọc theo bộ đề"
        >
          <option value="">Tất cả bộ đề</option>
          {sets.data?.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
      </div>

      {data && data.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <StatTile icon={<IconChart className="h-5 w-5" />} label="Đã nộp" value={done.length} />
          <StatTile icon={<IconTarget className="h-5 w-5" />} tone="amber" label="Trung bình" value={avg != null ? `${avg}%` : '–'} />
          <StatTile icon={<IconTrophy className="h-5 w-5" />} tone="green" label="Cao nhất" value={best != null ? `${best}%` : '–'} />
        </div>
      )}

      {loading && !data && <Skeleton className="h-72" />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && data.length === 0 && (
        <EmptyState
          icon={<IconHistory className="h-7 w-7" />}
          title="Chưa có lượt làm bài nào"
          description="Chọn một bộ đề và bắt đầu luyện tập, kết quả sẽ được lưu ở đây."
          action={
            <Link to="/">
              <Button className="mt-1">Bắt đầu ngay</Button>
            </Link>
          }
        />
      )}

      {data && data.length > 0 && (
        <Card padded={false} className={`overflow-hidden transition-opacity ${loading ? 'opacity-60' : ''}`}>
          {/* Desktop: bảng */}
          <table className="hidden w-full text-left text-sm md:table">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-bold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Thời gian</th>
                <th className="px-5 py-3">Bộ đề</th>
                <th className="px-5 py-3">Chế độ</th>
                <th className="px-5 py-3">Kết quả</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((a) => (
                <tr key={a.id} className="group transition hover:bg-slate-50/80">
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span className="block font-medium text-slate-700">{formatRelative(a.startedAt)}</span>
                    <span className="text-xs text-slate-400">{formatDateTime(a.startedAt)}</span>
                  </td>
                  <td className="max-w-xs px-5 py-3.5 font-semibold text-slate-800">
                    <span className="line-clamp-2">{a.quizSetTitle}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge tone={a.mode === 'PRACTICE' ? 'amber' : 'brand'}>{MODE_LABELS[a.mode]}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <ScoreCell attempt={a} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link
                      to={linkOf(a)}
                      className="inline-flex items-center gap-1 font-semibold whitespace-nowrap text-brand-600 hover:text-brand-700"
                    >
                      {a.submittedAt ? 'Xem lại' : isPastDeadline(a.deadline) ? 'Nộp bài' : 'Làm tiếp'}
                      <IconChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Điện thoại: danh sách thẻ */}
          <ul className="divide-y divide-slate-100 md:hidden">
            {data.map((a) => (
              <li key={a.id}>
                <Link to={linkOf(a)} className="flex items-center gap-3 px-4 py-3.5 active:bg-slate-50">
                  <span className="min-w-0 flex-1 space-y-1.5">
                    <span className="block truncate text-sm font-semibold text-slate-800">{a.quizSetTitle}</span>
                    <span className="flex items-center gap-2 text-xs text-slate-500">
                      <Badge tone={a.mode === 'PRACTICE' ? 'amber' : 'brand'}>{MODE_LABELS[a.mode]}</Badge>
                      {formatRelative(a.startedAt)}
                    </span>
                    <ScoreCell attempt={a} />
                  </span>
                  <IconChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
