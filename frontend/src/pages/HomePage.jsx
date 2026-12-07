import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getStats, listAttempts, listQuizSets, startAttempt } from '../api/quiz.js';
import { Badge, Button, Card, ErrorState, ProgressBar, Segmented, Skeleton, Toggle } from '../components/ui/index.jsx';
import {
  IconArrowRight,
  IconBook,
  IconChart,
  IconChevronRight,
  IconClock,
  IconLayers,
  IconTarget,
  IconTrophy,
  IconZap,
} from '../components/ui/icons.jsx';
import WeakPracticeButton from '../components/WeakPracticeButton.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { parseQuestionRange } from '../utils/questionRange.js';
import { formatRelative, isPastDeadline, MODE_LABELS, percent, scoreTone } from '../utils/format.js';

const COUNT_CHOICES = [10, 20, 30, 50];
const TIME_CHOICES = [
  { value: 'none', label: 'Không giới hạn' },
  { value: 30, label: '30 phút' },
  { value: 60, label: '60 phút' },
  { value: 90, label: '90 phút' },
  { value: 120, label: '120 phút' },
];

/** Màu nhấn xoay vòng cho từng bộ đề. */
const ACCENTS = [
  { bar: 'from-brand-500 to-violet-500', icon: 'bg-brand-50 text-brand-600' },
  { bar: 'from-sky-500 to-cyan-400', icon: 'bg-sky-50 text-sky-600' },
  { bar: 'from-emerald-500 to-teal-400', icon: 'bg-emerald-50 text-emerald-600' },
];

const MODES = [
  {
    value: 'PRACTICE',
    label: 'Luyện tập',
    hint: 'Biết đúng sai và đọc giải thích ngay sau mỗi câu',
    Icon: IconZap,
  },
  {
    value: 'EXAM',
    label: 'Thi thử',
    hint: 'Chỉ chấm điểm khi nộp bài, được đổi đáp án',
    Icon: IconTarget,
  },
];

/** Độ chính xác trên toàn bộ đáp án đã được chấm (không giới hạn 50 lượt như lịch sử). */
function overallAccuracy(stats) {
  const answered = stats.reduce((s, x) => s + x.answered, 0);
  const correct = stats.reduce((s, x) => s + x.correct, 0);
  return answered ? percent(correct, answered) : null;
}

function statsBySet(attempts) {
  const map = {};
  for (const a of attempts) {
    if (!a.submittedAt) continue;
    const pct = percent(a.correctCount, a.totalQuestions);
    const s = (map[a.quizSetId] ??= { count: 0, best: 0, last: null });
    s.count += 1;
    s.best = Math.max(s.best, pct);
    s.last ??= pct; // danh sách đã sắp mới nhất trước
  }
  return map;
}

function StartForm({ quizSet }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [mode, setMode] = useState('PRACTICE');
  const [count, setCount] = useState(Math.min(20, quizSet.questionCount));
  const [section, setSection] = useState('');
  const [rangeText, setRangeText] = useState('');
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(false);
  const [timeLimit, setTimeLimit] = useState('none');
  const [submitting, setSubmitting] = useState(false);

  const range = parseQuestionRange(rangeText, quizSet.maxQuestionNo);
  // Số câu có thể lấy: theo khoảng đã chọn (nếu có), nếu không thì cả bộ đề
  const available = range.nos ? range.nos.length : quizSet.questionCount;
  const countOptions = [
    ...COUNT_CHOICES.filter((n) => n < available).map((n) => ({ value: n, label: `${n} câu` })),
    { value: 'all', label: 'Tất cả', count: available },
  ];
  const effectiveCount = count !== 'all' && count < available ? count : 'all';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (range.error) {
      toast.error(range.error);
      return;
    }
    setSubmitting(true);
    try {
      const attempt = await startAttempt({
        quizSetId: quizSet.id,
        mode,
        questionCount: effectiveCount === 'all' ? null : effectiveCount,
        questionNos: range.nos,
        section: section || null,
        shuffleQuestions,
        shuffleOptions,
        timeLimitMinutes: mode === 'EXAM' && timeLimit !== 'none' ? timeLimit : null,
      });
      navigate(`/attempts/${attempt.summary.id}`);
    } catch (err) {
      toast.error(err.message);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-5 animate-fade-in space-y-5 border-t border-slate-100 pt-5">
      <fieldset>
        <legend className="mb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">Chế độ</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {MODES.map(({ value, label, hint, Icon }) => {
            const active = mode === value;
            return (
              <label
                key={value}
                className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-3.5 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-500/20 ${
                  active ? 'border-brand-500 bg-brand-50/60' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name={`mode-${quizSet.id}`}
                  value={value}
                  checked={active}
                  onChange={() => setMode(value)}
                  className="sr-only"
                />
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${active ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500'}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-sm">
                  <span className="block font-bold text-slate-900">{label}</span>
                  <span className="text-slate-500">{hint}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <label className="block">
        <span className="mb-2 block text-xs font-bold tracking-wide text-slate-500 uppercase">Chọn câu</span>
        <input
          type="text"
          inputMode="text"
          value={rangeText}
          onChange={(e) => setRangeText(e.target.value)}
          placeholder={`Ví dụ: 1-20 hoặc 1-20, 35, 50-60 · để trống = cả ${quizSet.questionCount} câu`}
          aria-invalid={Boolean(range.error)}
          aria-describedby={`range-hint-${quizSet.id}`}
          className={`h-10 w-full rounded-xl border bg-white px-3 text-sm text-slate-800 shadow-sm focus:ring-4 focus:outline-none ${
            range.error
              ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10'
              : 'border-slate-200 focus:border-brand-400 focus:ring-brand-500/10'
          }`}
        />
        <span id={`range-hint-${quizSet.id}`} className={`mt-1.5 block text-xs ${range.error ? 'text-rose-600' : 'text-slate-500'}`}>
          {range.error ?? (range.nos ? `Đã chọn ${range.nos.length} câu` : `Lấy từ cả ${quizSet.questionCount} câu của bộ đề`)}
        </span>
      </label>

      <div>
        <p className="mb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">Số câu</p>
        <Segmented name="Số câu" options={countOptions} value={effectiveCount} onChange={setCount} />
      </div>

      {mode === 'EXAM' && (
        <div className="animate-fade-in">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-500 uppercase">
            <IconClock className="h-3.5 w-3.5" /> Thời gian làm bài
          </p>
          <Segmented name="Thời gian làm bài" options={TIME_CHOICES} value={timeLimit} onChange={setTimeLimit} />
          {timeLimit !== 'none' && (
            <p className="mt-2 text-xs text-slate-500">Hết giờ bài sẽ tự nộp; đáp án chọn sau khi hết giờ không được tính.</p>
          )}
        </div>
      )}

      {quizSet.sections.length > 1 && (
        <label className="block">
          <span className="mb-2 block text-xs font-bold tracking-wide text-slate-500 uppercase">Phần</span>
          <select
            value={section}
            onChange={(e) => setSection(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10 focus:outline-none"
          >
            <option value="">Tất cả các phần</option>
            {quizSet.sections.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle checked={shuffleQuestions} onChange={setShuffleQuestions} label="Xáo trộn câu hỏi" />
        <Toggle
          checked={shuffleOptions}
          onChange={setShuffleOptions}
          label="Xáo trộn phương án"
          hint={quizSet.hasExplanations ? 'Giải thích có thể nhắc chữ cái gốc A/B/C/D' : undefined}
        />
      </div>

      <Button type="submit" size="lg" loading={submitting} className="w-full sm:w-auto">
        Bắt đầu làm bài
        <IconArrowRight className="h-5 w-5" />
      </Button>
    </form>
  );
}

function QuizSetCard({ quizSet, index, stats, weakCount }) {
  const [open, setOpen] = useState(false);
  const accent = ACCENTS[index % ACCENTS.length];

  return (
    <Card padded={false} className="relative overflow-hidden">
      <div className={`h-1.5 bg-linear-to-r ${accent.bar}`} />
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${accent.icon}`}>
            <IconBook className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg leading-snug font-bold text-slate-900 sm:text-xl">{quizSet.title}</h2>
            <p className="mt-1 text-sm text-slate-500">{quizSet.description}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge tone="brand">{quizSet.questionCount} câu</Badge>
              {quizSet.hasExplanations ? <Badge tone="green">Có giải thích</Badge> : <Badge>Chỉ có đáp án</Badge>}
              {quizSet.sections.length > 1 && (
                <Badge>
                  <IconLayers className="h-3 w-3" /> {quizSet.sections.length} phần
                </Badge>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <Button
              variant={open ? 'secondary' : 'primary'}
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              className="w-full sm:w-auto"
            >
              {open ? 'Thu gọn' : 'Làm bài'}
            </Button>
            <WeakPracticeButton quizSetId={quizSet.id} weakCount={weakCount} className="w-full sm:w-auto" />
          </div>
        </div>

        {stats && (
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl bg-slate-50 px-4 py-3 text-sm">
            <span className="text-slate-500">
              Đã làm <b className="text-slate-800">{stats.count}</b> lần
            </span>
            <span className="text-slate-500">
              Gần nhất <b className="text-slate-800">{stats.last}%</b>
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <IconTrophy className="h-4 w-4 text-amber-500" />
              Tốt nhất <b className="text-slate-800">{stats.best}%</b>
            </span>
            <ProgressBar value={stats.best} max={100} tone={scoreTone(stats.best)} className="min-w-24 flex-1" />
          </div>
        )}

        {open && <StartForm quizSet={quizSet} />}
      </div>
    </Card>
  );
}

/** Nhắc bài đang làm dở gần nhất để vào lại nhanh. */
function ResumeBanner({ attempts }) {
  const pending = attempts?.find((a) => !a.submittedAt);
  if (!pending) return null;
  return (
    <Card padded={false} className="animate-fade-in overflow-hidden border-amber-200 bg-linear-to-r from-amber-50 to-white">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
        <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-600 sm:grid">
          <IconZap className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-sm font-bold text-slate-900">
            {isPastDeadline(pending.deadline) ? 'Bài thi đã hết giờ, mở để nộp và xem kết quả' : 'Bạn đang làm dở một bài'}
          </p>
          <p className="truncate text-sm text-slate-600">
            {pending.quizSetTitle} · {MODE_LABELS[pending.mode]} · bắt đầu {formatRelative(pending.startedAt)}
          </p>
          <div className="flex items-center gap-3">
            <ProgressBar value={pending.answeredCount} max={pending.totalQuestions} tone="amber" className="h-1.5 max-w-xs flex-1" />
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {pending.answeredCount}/{pending.totalQuestions} câu
            </span>
          </div>
        </div>
        <Link to={`/attempts/${pending.id}`} className="shrink-0">
          <Button className="w-full sm:w-auto">
            Tiếp tục làm bài <IconArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}

function Hero({ quizSets, attempts, stats }) {
  const total = quizSets?.reduce((s, q) => s + q.questionCount, 0);
  const accuracy = stats ? overallAccuracy(stats) : null;
  const items = [
    { icon: <IconBook className="h-5 w-5" />, label: 'Câu hỏi', value: total ?? '–' },
    { icon: <IconChart className="h-5 w-5" />, label: 'Lượt đã làm', value: attempts?.length ?? '–' },
    {
      icon: <IconTarget className="h-5 w-5" />,
      label: 'Độ chính xác',
      value: accuracy != null ? `${accuracy}%` : '–',
    },
  ];
  return (
    <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-brand-600 via-brand-700 to-violet-700 p-6 text-white shadow-lift sm:p-8">
      <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-violet-400/20 blur-3xl" />
      <div className="relative">
        <p className="text-sm font-semibold text-brand-200">Claude Certified Architect</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Ôn tập trắc nghiệm</h1>
        <p className="mt-2 max-w-xl text-sm text-brand-100 sm:text-base">
          Chọn bộ đề, luyện từng câu kèm giải thích hoặc thi thử rồi xem lại các câu sai.
        </p>
        <div className="mt-6 grid grid-cols-3 gap-2 sm:max-w-lg sm:gap-3">
          {items.map((it) => (
            <div key={it.label} className="rounded-2xl bg-white/10 p-3 ring-1 ring-white/15 backdrop-blur-sm sm:p-4">
              <span className="text-brand-200">{it.icon}</span>
              <p className="mt-2 text-xl font-extrabold tabular-nums sm:text-2xl">{it.value}</p>
              <p className="text-xs text-brand-200">{it.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RecentAttempts({ attempts }) {
  if (!attempts?.length) return null;
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Gần đây</h2>
        <Link to="/history" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
          Xem tất cả <IconChevronRight className="h-4 w-4" />
        </Link>
      </div>
      <Card padded={false} className="divide-y divide-slate-100 overflow-hidden">
        {attempts.slice(0, 5).map((a) => {
          const pct = percent(a.correctCount, a.totalQuestions);
          return (
            <Link
              key={a.id}
              to={a.submittedAt ? `/attempts/${a.id}/result` : `/attempts/${a.id}`}
              className="group flex items-center gap-4 px-4 py-3.5 transition hover:bg-slate-50 sm:px-5"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-slate-800">{a.quizSetTitle}</span>
                <span className="text-xs text-slate-500">
                  {MODE_LABELS[a.mode]} · {a.totalQuestions} câu · {formatRelative(a.startedAt)}
                </span>
              </span>
              {a.submittedAt ? (
                <span className="flex w-28 shrink-0 flex-col items-end gap-1.5">
                  <span className="text-sm font-bold text-slate-900 tabular-nums">{pct}%</span>
                  <ProgressBar value={pct} max={100} tone={scoreTone(pct)} className="h-1.5 w-full" />
                </span>
              ) : (
                <Badge tone="amber">
                  Đang làm {a.answeredCount}/{a.totalQuestions}
                </Badge>
              )}
              <IconChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500" />
            </Link>
          );
        })}
      </Card>
    </section>
  );
}

export default function HomePage() {
  const sets = useAsync(listQuizSets, []);
  const attempts = useAsync(() => listAttempts(), []);
  const stats = useAsync(getStats, []);
  const bySet = attempts.data ? statsBySet(attempts.data) : {};
  const weakBySet = Object.fromEntries((stats.data ?? []).map((s) => [s.quizSetId, s.weakCount]));

  return (
    <div className="space-y-8">
      <Hero quizSets={sets.data} attempts={attempts.data} stats={stats.data} />

      <ResumeBanner attempts={attempts.data} />

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Bộ đề</h2>
        {sets.loading && !sets.data && (
          <div className="space-y-4">
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
        )}
        {sets.error && <ErrorState error={sets.error} onRetry={sets.reload} />}
        {sets.data?.map((s, i) => (
          <QuizSetCard key={s.id} quizSet={s} index={i} stats={bySet[s.id]} weakCount={weakBySet[s.id]} />
        ))}
      </section>

      <RecentAttempts attempts={attempts.data} />
    </div>
  );
}
