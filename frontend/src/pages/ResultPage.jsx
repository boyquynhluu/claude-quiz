import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { getAttempt, startAttempt } from '../api/quiz.js';
import AttemptMissing from '../components/AttemptMissing.jsx';
import QuestionCard from '../components/QuestionCard.jsx';
import ReportButton from '../components/ReportButton.jsx';
import { Badge, Button, Card, EmptyState, ScoreRing, Segmented, Skeleton, StatTile } from '../components/ui/index.jsx';
import { IconCheck, IconClock, IconHome, IconRetry, IconTarget, IconX } from '../components/ui/icons.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { formatDateTime, formatDuration, MODE_LABELS, percent, scoreMessage, scoreTone } from '../utils/format.js';

const FILTERS = [
  { value: 'all', label: 'Tất cả', test: () => true },
  { value: 'wrong', label: 'Sai', test: (q) => q.selectedOptionId && !q.correct },
  { value: 'blank', label: 'Bỏ trống', test: (q) => !q.selectedOptionId },
  { value: 'correct', label: 'Đúng', test: (q) => q.correct },
];

function Result({ attempt }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { summary, questions } = attempt;
  const [filter, setFilter] = useState(() => (summary.correctCount < summary.totalQuestions ? 'wrong' : 'all'));
  const [retrying, setRetrying] = useState(false);

  const score = percent(summary.correctCount, summary.totalQuestions);
  const tone = scoreTone(score);
  const message = scoreMessage(score);
  const counts = Object.fromEntries(FILTERS.map((f) => [f.value, questions.filter(f.test).length]));
  const notCorrect = summary.totalQuestions - summary.correctCount;
  const shown = questions.filter(FILTERS.find((f) => f.value === filter).test);

  const retryWrong = async () => {
    setRetrying(true);
    try {
      const next = await startAttempt({
        quizSetId: summary.quizSetId,
        mode: 'PRACTICE',
        retryOfAttemptId: summary.id,
        shuffleQuestions: true,
        shuffleOptions: false,
      });
      navigate(`/attempts/${next.summary.id}`);
    } catch (err) {
      toast.error(err.message);
      setRetrying(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="animate-pop overflow-hidden">
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
          <ScoreRing value={score} tone={tone} size={140}>
            <span>
              <span className="block text-3xl font-extrabold text-slate-900 tabular-nums">{score}%</span>
              <span className="text-xs font-medium text-slate-500">
                {summary.correctCount}/{summary.totalQuestions} câu
              </span>
            </span>
          </ScoreRing>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <Badge tone={summary.mode === 'PRACTICE' ? 'amber' : 'brand'}>{MODE_LABELS[summary.mode]}</Badge>
              <span className="text-xs text-slate-400">Nộp lúc {formatDateTime(summary.submittedAt)}</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{message.title}</h1>
            <p className="text-slate-500">{message.text}</p>
            <p className="truncate text-sm font-medium text-slate-700">{summary.quizSetTitle}</p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto">
            {notCorrect > 0 && (
              <Button onClick={retryWrong} loading={retrying} size="lg">
                <IconRetry className="h-5 w-5" /> Làm lại {notCorrect} câu chưa đúng
              </Button>
            )}
            <Link to="/" className="w-full">
              <Button variant="secondary" size="lg" className="w-full">
                <IconHome className="h-5 w-5" /> Trang chủ
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={<IconCheck className="h-5 w-5" />} tone="green" label="Đúng" value={counts.correct} />
        <StatTile icon={<IconX className="h-5 w-5" />} tone="red" label="Sai" value={counts.wrong} />
        <StatTile icon={<IconTarget className="h-5 w-5" />} tone="amber" label="Bỏ trống" value={counts.blank} />
        <StatTile
          icon={<IconClock className="h-5 w-5" />}
          tone="slate"
          label="Thời gian"
          value={formatDuration(summary.startedAt, summary.submittedAt)}
        />
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">Xem lại bài làm</h2>
          <Segmented
            name="Lọc câu hỏi"
            options={FILTERS.map((f) => ({ value: f.value, label: f.label, count: counts[f.value] }))}
            value={filter}
            onChange={setFilter}
          />
        </div>

        {shown.length === 0 ? (
          <EmptyState
            icon={<IconCheck className="h-7 w-7" />}
            title="Không có câu nào"
            description="Chọn bộ lọc khác để xem các câu còn lại."
          />
        ) : (
          shown.map((q) => (
            <Card key={q.questionId}>
              <QuestionCard
                question={q}
                total={summary.totalQuestions}
                compact
                headerAction={<ReportButton questionId={q.questionId} position={q.position} />}
              />
            </Card>
          ))
        )}
      </section>
    </div>
  );
}

export default function ResultPage() {
  const { id } = useParams();
  const { data, loading, error, reload } = useAsync(() => getAttempt(id), [id]);

  if (loading)
    return (
      <div className="space-y-6">
        <Skeleton className="h-48" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((k) => (
            <Skeleton key={k} className="h-20" />
          ))}
        </div>
      </div>
    );
  if (error) return <AttemptMissing error={error} onRetry={reload} />;
  if (!data.summary.submittedAt) return <Navigate to={`/attempts/${id}`} replace />;
  return <Result attempt={data} />;
}
