import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { IconAlert } from './icons.jsx';

const BUTTON_VARIANTS = {
  primary:
    'bg-brand-600 text-white shadow-sm shadow-brand-600/20 hover:bg-brand-700 active:bg-brand-800 disabled:bg-brand-300 disabled:shadow-none',
  secondary:
    'bg-white text-slate-700 ring-1 ring-slate-200 shadow-sm hover:bg-slate-50 hover:ring-slate-300 disabled:text-slate-400',
  success:
    'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700 active:bg-emerald-800 disabled:bg-emerald-300',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:text-slate-300',
};

const BUTTON_SIZES = {
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  children,
  disabled,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex shrink-0 items-center justify-center rounded-xl font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed ${BUTTON_SIZES[size]} ${BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    >
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}

export function Card({ className = '', padded = true, children, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/70 bg-white shadow-card ${padded ? 'p-5 sm:p-6' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Spinner({ className = 'h-6 w-6' }) {
  return (
    <svg className={`animate-spin text-current ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

/** Khung xương giữ chỗ khi tải, để trang không nhảy layout. */
export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-slate-200/70 ${className}`} />;
}

export function Loading({ label = 'Đang tải...' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-slate-500" role="status">
      <Spinner className="h-5 w-5 text-brand-500" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <Card className="flex flex-col items-center gap-3 py-10 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-500">
        <IconAlert className="h-6 w-6" />
      </span>
      <p className="font-semibold text-slate-800">Không tải được dữ liệu</p>
      <p className="max-w-sm text-sm text-slate-500">{error?.message ?? 'Có lỗi xảy ra'}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-1" onClick={onRetry}>
          Thử lại
        </Button>
      )}
    </Card>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <Card className="flex flex-col items-center gap-3 py-12 text-center">
      {icon && <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-500">{icon}</span>}
      <p className="text-lg font-semibold text-slate-800">{title}</p>
      {description && <p className="max-w-sm text-sm text-slate-500">{description}</p>}
      {action}
    </Card>
  );
}

const BAR_TONES = {
  brand: 'from-brand-500 to-violet-500',
  green: 'from-emerald-500 to-teal-500',
  red: 'from-rose-500 to-orange-500',
  amber: 'from-amber-400 to-orange-400',
};

export function ProgressBar({ value, max, tone = 'brand', className = '' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      className={`h-2 overflow-hidden rounded-full bg-slate-200/70 ${className}`}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full bg-linear-to-r ${BAR_TONES[tone]} transition-[width] duration-500 ease-out`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function Badge({ tone = 'slate', className = '', children }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-600 ring-slate-200',
    brand: 'bg-brand-50 text-brand-700 ring-brand-200',
    green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    red: 'bg-rose-50 text-rose-700 ring-rose-200',
    amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/** Nhóm nút chọn một giá trị (thay cho radio/select khi ít lựa chọn). */
export function Segmented({ options, value, onChange, name, className = '' }) {
  return (
    <div role="radiogroup" aria-label={name} className={`flex flex-wrap gap-1.5 ${className}`}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`h-9 rounded-xl px-3.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
              active
                ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/25'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {o.label}
            {o.count != null && <span className={`ml-1.5 ${active ? 'text-white/75' : 'text-slate-400'}`}>{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Công tắc bật/tắt dạng switch. */
export function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl p-2 -m-2 hover:bg-slate-50">
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-brand-600 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-500" />
        <span className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
      <span className="text-sm">
        <span className="block font-medium text-slate-800">{label}</span>
        {hint && <span className="block text-slate-500">{hint}</span>}
      </span>
    </label>
  );
}

/** Vòng tròn điểm số. */
export function ScoreRing({ value, size = 128, stroke = 12, tone = 'brand', children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const colors = { brand: '#6366f1', green: '#10b981', red: '#f43f5e', amber: '#f59e0b' };
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={colors[tone]}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(100, Math.max(0, value)) / 100)}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

export function StatTile({ icon, label, value, tone = 'brand', sub }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-600',
    green: 'bg-emerald-50 text-emerald-600',
    red: 'bg-rose-50 text-rose-600',
    amber: 'bg-amber-50 text-amber-600',
    slate: 'bg-slate-100 text-slate-600',
  };
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-2xl border border-slate-200/70 bg-white p-3.5 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl sm:h-10 sm:w-10 ${tones[tone]}`}>{icon}</span>
      <span className="min-w-0">
        <span className="block truncate text-xs font-medium text-slate-500">{label}</span>
        <span className="block truncate text-lg font-bold text-slate-900 tabular-nums">{value}</span>
        {sub && <span className="block text-xs text-slate-400">{sub}</span>}
      </span>
    </div>
  );
}

/**
 * Hộp thoại: đóng bằng Esc hoặc bấm nền, khoá cuộn trang, trả focus về chỗ cũ khi đóng.
 * Trên điện thoại hiện dạng bottom sheet. Phần tử có `data-autofocus` nhận focus khi mở.
 */
export function Modal({ open, onClose, title, description, icon, children, footer }) {
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const target = panelRef.current?.querySelector('[data-autofocus]') ?? panelRef.current;
    target?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 animate-fade-in bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative max-h-[90vh] w-full animate-pop overflow-y-auto rounded-t-3xl bg-white p-6 shadow-lift outline-none sm:max-w-md sm:rounded-3xl"
      >
        <div className="flex items-start gap-4">
          {icon && <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl">{icon}</span>}
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-lg font-extrabold text-slate-900">
              {title}
            </h2>
            {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
          </div>
        </div>
        {children && <div className="mt-5">{children}</div>}
        {footer && <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function Kbd({ children }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-slate-300 bg-white px-1 font-sans text-[11px] font-semibold text-slate-500 shadow-[0_1px_0_rgb(203_213_225)]">
      {children}
    </kbd>
  );
}
