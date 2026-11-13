import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { answerQuestion, getAttempt, submitAttempt } from '../api/quiz.js';
import AttemptMissing from '../components/AttemptMissing.jsx';
import Countdown from '../components/Countdown.jsx';
import ElapsedTime from '../components/ElapsedTime.jsx';
import QuestionCard from '../components/QuestionCard.jsx';
import QuestionNavigator, { NavigatorLegend } from '../components/QuestionNavigator.jsx';
import ReportButton from '../components/ReportButton.jsx';
import { Badge, Button, Card, Kbd, Modal, ProgressBar, Skeleton } from '../components/ui/index.jsx';
import {
  IconArrowLeft,
  IconArrowRight,
  IconBookmark,
  IconFlag,
  IconGrid,
  IconTarget,
  IconZap,
} from '../components/ui/icons.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useFlags } from '../hooks/useFlags.js';
import { MODE_LABELS } from '../utils/format.js';

function firstUnansweredIndex(questions) {
  const i = questions.findIndex((q) => !q.selectedOptionId);
  return i === -1 ? 0 : i;
}

/** Danh sách số câu dạng chip, bấm để nhảy tới câu đó. */
function QuestionChips({ items, tone, onJump }) {
  const tones = {
    amber: 'bg-amber-50 text-amber-800 ring-amber-200 hover:bg-amber-100',
    slate: 'bg-slate-50 text-slate-700 ring-slate-200 hover:bg-slate-100',
  };
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map(({ q, i }) => (
        <button
          key={q.questionId}
          type="button"
          onClick={() => onJump(i)}
          className={`h-8 min-w-8 rounded-lg px-2 text-xs font-bold tabular-nums ring-1 ring-inset ${tones[tone]}`}
        >
          {q.position}
        </button>
      ))}
    </div>
  );
}

function SubmitDialog({ open, onClose, onConfirm, submitting, questions, flags, onJump }) {
  const indexed = questions.map((q, i) => ({ q, i }));
  const blank = indexed.filter(({ q }) => !q.selectedOptionId);
  const flagged = indexed.filter(({ q }) => flags.has(q.questionId));
  const answered = questions.length - blank.length;
  const allDone = blank.length === 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={allDone ? 'Nộp bài và xem kết quả?' : `Còn ${blank.length} câu chưa trả lời`}
      description={
        allDone
          ? 'Bạn đã trả lời tất cả các câu. Sau khi nộp sẽ không sửa đáp án được nữa.'
          : 'Câu bỏ trống được tính là sai. Sau khi nộp sẽ không sửa đáp án được nữa.'
      }
      icon={
        <span
          className={`grid h-11 w-11 place-items-center rounded-2xl ${allDone ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}
        >
          <IconFlag className="h-5 w-5" />
        </span>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} data-autofocus={allDone ? undefined : true}>
            Làm tiếp
          </Button>
          <Button variant="success" onClick={onConfirm} loading={submitting} data-autofocus={allDone ? true : undefined}>
            <IconFlag className="h-4 w-4" /> Nộp bài
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-slate-50 py-2.5">
            <p className="text-xl font-extrabold text-slate-900 tabular-nums">{answered}</p>
            <p className="text-[11px] font-medium text-slate-500">Đã trả lời</p>
          </div>
          <div className="rounded-xl bg-amber-50 py-2.5">
            <p className="text-xl font-extrabold text-amber-600 tabular-nums">{blank.length}</p>
            <p className="text-[11px] font-medium text-amber-700/70">Bỏ trống</p>
          </div>
          <div className="rounded-xl bg-brand-50 py-2.5">
            <p className="text-xl font-extrabold text-brand-600 tabular-nums">{flagged.length}</p>
            <p className="text-[11px] font-medium text-brand-700/70">Đánh dấu</p>
          </div>
        </div>
        {blank.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Câu chưa trả lời</p>
            <QuestionChips items={blank} tone="amber" onJump={onJump} />
          </div>
        )}
        {flagged.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Câu đã đánh dấu xem lại</p>
            <QuestionChips items={flagged} tone="slate" onJump={onJump} />
          </div>
        )}
      </div>
    </Modal>
  );
}

function AttemptRunner({ attempt, setAttempt }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { summary, questions } = attempt;
  const [index, setIndex] = useState(() => firstUnansweredIndex(questions));
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const { flags, toggle: toggleFlag } = useFlags(summary.id);

  const question = questions[index];
  const total = questions.length;
  const answered = questions.filter((q) => q.selectedOptionId).length;
  const correct = questions.filter((q) => q.revealed && q.correct).length;
  const wrong = questions.filter((q) => q.revealed && !q.correct).length;
  const isPractice = summary.mode === 'PRACTICE';
  const isLast = index === total - 1;
  const flagged = flags.has(question.questionId);
  // Luyện tập: vừa trả lời xong thì làm nổi bật nút sang câu
  const readyForNext = isPractice && question.revealed;

  const go = (i) => {
    setIndex(Math.max(0, Math.min(total - 1, i)));
    setShowGrid(false);
    setConfirmOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const select = async (option) => {
    if (saving || submitting || timeUp || question.revealed) return;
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
    setSubmitting(true);
    try {
      await submitAttempt(summary.id);
      navigate(`/attempts/${summary.id}/result`, { replace: true });
    } catch (err) {
      toast.error(err.message);
      setSubmitting(false);
      setConfirmOpen(false);
    }
  };

  /** Hết giờ (hoặc mở lại bài đã quá hạn): nộp ngay, kể cả khi đang mở hộp thoại. */
  const handleTimeUp = async () => {
    setTimeUp(true);
    setConfirmOpen(false);
    setSubmitting(true);
    try {
      await submitAttempt(summary.id);
      toast.info('Hết giờ! Bài đã được nộp tự động.');
    } catch (err) {
      // 409: bài đã được nộp ở tab khác; vẫn sang trang kết quả
      if (err.status !== 409) {
        toast.error(err.message);
        setSubmitting(false);
        return;
      }
    }
    navigate(`/attempts/${summary.id}/result`, { replace: true });
  };

  const openSubmit = () => {
    setShowGrid(false);
    setConfirmOpen(true);
  };

  // Phím tắt: 1-4 / A-D chọn, ← → chuyển câu, Enter sang câu tiếp, F đánh dấu
  useEffect(() => {
    const onKey = (e) => {
      if (confirmOpen || timeUp) return;
      // Bỏ qua khi đang gõ hoặc đang ở trong hộp thoại (ví dụ ô ghi chú báo lỗi)
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [role="dialog"]')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowRight') go(index + 1);
      else if (e.key === 'ArrowLeft') go(index - 1);
      else if (e.key === 'Enter' && question.selectedOptionId && e.target === document.body) {
        if (isLast) openSubmit();
        else go(index + 1);
      } else if (e.key === 'f' || e.key === 'F') toggleFlag(question.questionId);
      else {
        const k = e.key.toUpperCase();
        const pos = /^[1-6]$/.test(k) ? Number(k) - 1 : /^[A-E]$/.test(k) ? k.charCodeAt(0) - 65 : -1;
        const option = question.options[pos];
        if (option) select(option);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const ModeIcon = isPractice ? IconZap : IconTarget;

  const flagButton = (
    <button
      type="button"
      onClick={() => toggleFlag(question.questionId)}
      aria-pressed={flagged}
      title="Đánh dấu để xem lại (phím F)"
      className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold ring-1 ring-inset transition ${
        flagged
          ? 'bg-amber-50 text-amber-700 ring-amber-300'
          : 'bg-white text-slate-500 ring-slate-200 hover:bg-slate-50 hover:text-slate-800'
      }`}
    >
      <IconBookmark className="h-4 w-4" filled={flagged} />
      <span className="hidden sm:inline">{flagged ? 'Đã đánh dấu' : 'Đánh dấu'}</span>
    </button>
  );

  const headerActions = (
    <div className="flex shrink-0 gap-1.5">
      <ReportButton key={question.questionId} questionId={question.questionId} position={question.position} />
      {flagButton}
    </div>
  );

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
              {summary.deadline ? (
                <Countdown deadline={summary.deadline} onExpire={handleTimeUp} className="shrink-0" />
              ) : (
                <ElapsedTime since={summary.startedAt} className="shrink-0" />
              )}
            </div>
          </div>
          <Button variant="success" onClick={openSubmit} className="h-9 px-3 sm:h-10 sm:px-4">
            <IconFlag className="h-4 w-4" />
            <span>
              Nộp<span className="hidden sm:inline"> bài</span>
            </span>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-4">
          <Card key={question.questionId} className="animate-fade-in">
            <QuestionCard
              question={question}
              total={total}
              onSelect={select}
              disabled={saving}
              headerAction={headerActions}
            />
          </Card>

          <div className="hidden items-center justify-between gap-2 lg:flex">
            <Button variant="secondary" disabled={index === 0} onClick={() => go(index - 1)}>
              <IconArrowLeft className="h-4 w-4" /> Câu trước
            </Button>
            <span className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-400">
              <Kbd>1</Kbd>–<Kbd>4</Kbd> chọn · <Kbd>←</Kbd>
              <Kbd>→</Kbd> chuyển · <Kbd>Enter</Kbd> câu tiếp · <Kbd>F</Kbd> đánh dấu
            </span>
            {!isLast ? (
              <Button
                onClick={() => go(index + 1)}
                className={readyForNext ? 'animate-pop ring-4 ring-brand-500/20' : ''}
              >
                Câu tiếp <IconArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button variant="success" onClick={openSubmit}>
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
              <QuestionNavigator questions={questions} currentIndex={index} onJump={go} flags={flags} />
              <NavigatorLegend practice={isPractice} hasFlags={flags.size > 0} />
            </div>
            <Button variant="success" onClick={openSubmit} className="w-full">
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
          {!isLast ? (
            <Button
              onClick={() => go(index + 1)}
              aria-label="Câu tiếp"
              className={readyForNext ? 'animate-pop ring-4 ring-brand-500/20' : ''}
            >
              <IconArrowRight className="h-5 w-5" />
            </Button>
          ) : (
            <Button variant="success" onClick={openSubmit}>
              <IconFlag className="h-4 w-4" /> Nộp
            </Button>
          )}
        </div>
      </div>

      <SubmitDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={submit}
        submitting={submitting}
        questions={questions}
        flags={flags}
        onJump={go}
      />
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
  if (error) return <AttemptMissing error={error} onRetry={reload} />;
  if (data.summary.submittedAt) return <Navigate to={`/attempts/${id}/result`} replace />;
  return <AttemptRunner key={data.summary.id} attempt={data} setAttempt={setData} />;
}
