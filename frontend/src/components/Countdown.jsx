import { useEffect, useRef, useState } from 'react';
import { IconClock } from './ui/icons.jsx';

function format(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** Đồng hồ đếm ngược tới hạn nộp. Gọi onExpire đúng một lần khi hết giờ (kể cả khi mở trang lúc đã quá hạn). */
export default function Countdown({ deadline, onExpire, className = '' }) {
  const [now, setNow] = useState(() => Date.now());
  const firedRef = useRef(false);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  useEffect(() => {
    const end = new Date(deadline).getTime();
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (!firedRef.current && t >= end) {
        firedRef.current = true;
        onExpireRef.current?.();
      }
    };
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [deadline]);

  const left = Math.max(0, Math.ceil((new Date(deadline).getTime() - now) / 1000));
  const tone =
    left <= 60
      ? 'bg-rose-50 text-rose-600 ring-rose-200 animate-pulse'
      : left <= 300
        ? 'bg-amber-50 text-amber-700 ring-amber-200'
        : 'bg-slate-50 text-slate-600 ring-slate-200';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-bold tabular-nums ring-1 ring-inset ${tone} ${className}`}
      title="Thời gian còn lại"
      role="timer"
      aria-live={left <= 60 ? 'polite' : 'off'}
    >
      <IconClock className="h-3.5 w-3.5" />
      {left > 0 ? format(left) : 'Hết giờ'}
    </span>
  );
}
