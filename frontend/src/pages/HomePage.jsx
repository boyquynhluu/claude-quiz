import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listAttempts, listQuizSets, startAttempt } from '../api/quiz.js';
import { Badge, Button, Card, ErrorState, ProgressBar, Segmented, Skeleton, Toggle } from '../components/ui/index.jsx';
import {
  IconArrowRight,
  IconBook,
  IconChart,
  IconChevronRight,
  IconLayers,
  IconTarget,
  IconTrophy,
  IconZap,
} from '../components/ui/icons.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { formatRelative, MODE_LABELS, percent, scoreTone } from '../utils/format.js';

const COUNT_CHOICES = [10, 20, 30, 50];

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

function summarize(attempts) {
  const done = attempts.filter((a) => a.submittedAt);
  const answered = done.reduce((s, a) => s + a.totalQuestions, 0);
  const correct = done.reduce((s, a) => s + a.correctCount, 0);
  return { attempts: attempts.length, accuracy: answered ? percent(correct, answered) : null };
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
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const countOptions = [
    ...COUNT_CHOICES.filter((n) => n < quizSet.questionCount).map((n) => ({ value: n, label: `${n} câu` })),
    { value: 'all', label: 'Tất cả', count: quizSet.questionCount },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const attempt = await startAttempt({
        quizSetId: quizSet.id,
        mode,
        questionCount: count === 'all' ? null : count,
        section: section || null,
        shuffleQuestions,
        shuffleOptions,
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

      <div>
        <p className="mb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">Số câu</p>
        <Segmented name="Số câu" options={countOptions} value={count} onChange={setCount} />
      </div>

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

function QuizSetCard({ quizSet, index, stats }) {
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
          <Button
            variant={open ? 'secondary' : 'primary'}
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="w-full sm:w-auto"
          >
            {open ? 'Thu gọn' : 'Làm bài'}
          </Button>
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

function Hero({ quizSets, attempts }) {
  const total = quizSets?.reduce((s, q) => s + q.questionCount, 0);
  const sum = attempts ? summarize(attempts) : null;
  const items = [
    { icon: <IconBook className="h-5 w-5" />, label: 'Câu hỏi', value: total ?? '–' },
    { icon: <IconChart className="h-5 w-5" />, label: 'Lượt đã làm', value: sum?.attempts ?? '–' },
    {
      icon: <IconTarget className="h-5 w-5" />,
      label: 'Độ chính xác',
      value: sum?.accuracy != null ? `${sum.accuracy}%` : '–',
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
  const bySet = attempts.data ? statsBySet(attempts.data) : {};

  return (
    <div className="space-y-8">
      <Hero quizSets={sets.data} attempts={attempts.data} />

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
          <QuizSetCard key={s.id} quizSet={s} index={i} stats={bySet[s.id]} />
        ))}
      </section>

      <RecentAttempts attempts={attempts.data} />
    </div>
  );
}
