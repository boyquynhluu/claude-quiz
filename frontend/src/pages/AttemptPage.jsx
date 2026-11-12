import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { answerQuestion, getAttempt, submitAttempt } from '../api/quiz.js';
import QuestionCard from '../components/QuestionCard.jsx';
import QuestionNavigator, { NavigatorLegend } from '../components/QuestionNavigator.jsx';
import { Badge, Button, Card, ErrorState, Kbd, ProgressBar, Skeleton } from '../components/ui/index.jsx';
import { IconArrowLeft, IconArrowRight, IconFlag, IconGrid, IconTarget, IconZap } from '../components/ui/icons.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { MODE_LABELS } from '../utils/format.js';

function firstUnansweredIndex(questions) {
  const i = questions.findIndex((q) => !q.selectedOptionId);
  return i === -1 ? 0 : i;
}

function AttemptRunner({ attempt, setAttempt }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { summary, questions } = attempt;
  const [index, setIndex] = useState(() => firstUnansweredIndex(questions));
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showGrid, setShowGrid] = useState(false);

  const question = questions[index];
  const total = questions.length;
  const answered = questions.filter((q) => q.selectedOptionId).length;
  const correct = questions.filter((q) => q.revealed && q.correct).length;
  const wrong = questions.filter((q) => q.revealed && !q.correct).length;
  const isPractice = summary.mode === 'PRACTICE';
  const isLast = index === total - 1;
  const canGoNext = !isLast;

  const go = (i) => {
    setIndex(Math.max(0, Math.min(total - 1, i)));
    setShowGrid(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const select = async (option) => {
    if (saving || question.revealed) return;
    if (!isPractice && question.selectedOptionId === option.id) return;
    setSaving(true);
    try {
      const updated = await answerQuestion(summary.id, question.questionId, option.id);
      setAttempt({
        summary: { ...summary, answeredCount: summary.answeredCount + (question.selectedOptionId ? 0 : 1) },
        questions: questions.map((q) => (q.questionId === updated.questionId ? updated : q)),
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const submit = async () => {
    const left = total - answered;
    const message = left > 0 ? `Còn ${left} câu chưa trả lời. Vẫn nộp bài?` : 'Nộp bài và xem kết quả?';
    if (!window.confirm(message)) return;
    setSubmitting(true);
    try {
      await submitAttempt(summary.id);
      navigate(`/attempts/${summary.id}/result`, { replace: true });
    } catch (err) {
      toast.error(err.message);
      setSubmitting(false);
    }
  };

  // Phím tắt: 1-4 hoặc A-D để chọn, ← → để chuyển câu
  useEffect(() => {
    const onKey = (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowRight') go(index + 1);
      else if (e.key === 'ArrowLeft') go(index - 1);
      else {
        const k = e.key.toUpperCase();
        const pos = /^[1-6]$/.test(k) ? Number(k) - 1 : /^[A-F]$/.test(k) ? k.charCodeAt(0) - 65 : -1;
        const option = question.options[pos];
        if (option) select(option);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const ModeIcon = isPractice ? IconZap : IconTarget;

  return (
    <div className="pb-24 lg:pb-0">
      {/* Thanh tiến độ dính dưới header */}
      <div className="sticky top-16 z-20 -mx-4 mb-6 border-b border-slate-200/70 bg-surface/90 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:bg-white/90 sm:px-5 sm:shadow-card">
        <div className="flex items-center gap-3">
          <span
            className={`hidden h-10 w-10 shrink-0 place-items-center rounded-xl sm:grid ${isPractice ? 'bg-amber-50 text-amber-600' : 'bg-brand-50 text-brand-600'}`}
          >
            <ModeIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base">{summary.quizSetTitle}</h1>
              <Badge tone={isPractice ? 'amber' : 'brand'} className="shrink-0">
                {MODE_LABELS[summary.mode]}
              </Badge>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <ProgressBar value={answered} max={total} className="flex-1" />
              <span className="shrink-0 text-xs font-semibold text-slate-500 tabular-nums">
                {answered}/{total}
              </span>
            </div>
          </div>
          <Button variant="success" onClick={submit} loading={submitting} className="hidden sm:inline-flex">
            <IconFlag className="h-4 w-4" />
            Nộp bài
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-4">
          <Card key={question.questionId} className="animate-fade-in">
            <QuestionCard question={question} total={total} onSelect={select} disabled={saving} />
          </Card>

          <div className="hidden items-center justify-between gap-2 lg:flex">
            <Button variant="secondary" disabled={index === 0} onClick={() => go(index - 1)}>
              <IconArrowLeft className="h-4 w-4" /> Câu trước
            </Button>
            <span className="flex items-center gap-1.5 text-xs text-slate-400">
              <Kbd>1</Kbd>–<Kbd>4</Kbd> chọn đáp án · <Kbd>←</Kbd>
              <Kbd>→</Kbd> chuyển câu
            </span>
            {canGoNext ? (
              <Button onClick={() => go(index + 1)}>
                Câu tiếp <IconArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button variant="success" onClick={submit} loading={submitting}>
                <IconFlag className="h-4 w-4" /> Nộp bài
              </Button>
            )}
          </div>
        </div>

        {showGrid && (
          <button
            type="button"
            aria-label="Đóng danh sách câu"
            onClick={() => setShowGrid(false)}
            className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-[1px] lg:hidden"
          />
        )}
        <aside
          className={`${
            showGrid ? 'fixed inset-x-0 bottom-[68px] z-40 max-h-[65vh] animate-fade-in overflow-y-auto px-3 pb-2' : 'hidden'
          } lg:sticky lg:top-44 lg:z-auto lg:block lg:max-h-none lg:self-start lg:overflow-visible lg:p-0`}
        >
          <Card className="space-y-4 shadow-lift lg:shadow-card">
            {isPractice && (
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-slate-50 py-2">
                  <p className="text-lg font-extrabold text-slate-900 tabular-nums">{answered}</p>
                  <p className="text-[11px] font-medium text-slate-500">Đã làm</p>
                </div>
                <div className="rounded-xl bg-emerald-50 py-2">
                  <p className="text-lg font-extrabold text-emerald-600 tabular-nums">{correct}</p>
                  <p className="text-[11px] font-medium text-emerald-700/70">Đúng</p>
                </div>
                <div className="rounded-xl bg-rose-50 py-2">
                  <p className="text-lg font-extrabold text-rose-600 tabular-nums">{wrong}</p>
                  <p className="text-[11px] font-medium text-rose-700/70">Sai</p>
                </div>
              </div>
            )}
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-slate-800">Danh sách câu</h2>
              <QuestionNavigator questions={questions} currentIndex={index} onJump={go} />
              <NavigatorLegend practice={isPractice} />
            </div>
            <Button variant="success" onClick={submit} loading={submitting} className="hidden w-full lg:inline-flex">
              <IconFlag className="h-4 w-4" /> Nộp bài
            </Button>
          </Card>
        </aside>
      </div>

      {/* Thanh điều hướng cố định cho điện thoại / tablet */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-8px_24px_-12px_rgb(15_23_42/0.15)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center gap-2">
          <Button variant="secondary" disabled={index === 0} onClick={() => go(index - 1)} aria-label="Câu trước">
            <IconArrowLeft className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            onClick={() => setShowGrid((v) => !v)}
            aria-expanded={showGrid}
            className="flex-1 tabular-nums"
          >
            <IconGrid className="h-4 w-4" /> Câu {index + 1}/{total}
          </Button>
          {canGoNext ? (
            <Button onClick={() => go(index + 1)} aria-label="Câu tiếp">
              <IconArrowRight className="h-5 w-5" />
            </Button>
          ) : (
            <Button variant="success" onClick={submit} loading={submitting}>
              <IconFlag className="h-4 w-4" /> Nộp
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function AttemptSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-20" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Skeleton className="h-96" />
        <Skeleton className="hidden h-64 lg:block" />
      </div>
    </div>
  );
}

export default function AttemptPage() {
  const { id } = useParams();
  const { data, loading, error, reload, setData } = useAsync(() => getAttempt(id), [id]);

  if (loading && !data) return <AttemptSkeleton />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (data.summary.submittedAt) return <Navigate to={`/attempts/${id}/result`} replace />;
  return <AttemptRunner key={data.summary.id} attempt={data} setAttempt={setData} />;
}
