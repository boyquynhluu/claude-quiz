import { useEffect, useState } from 'react';
import { IconClock } from './ui/icons.jsx';

function format(totalSeconds) {
  if (totalSeconds >= 86400) return `${Math.floor(totalSeconds / 86400)} ngày+`;
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** Đồng hồ đếm thời gian đã làm bài, cập nhật mỗi giây. */
export default function ElapsedTime({ since, className = '' }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const seconds = Math.max(0, Math.floor((now - new Date(since).getTime()) / 1000));
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold text-slate-500 tabular-nums ${className}`}
      title="Thời gian đã làm"
    >
      <IconClock className="h-3.5 w-3.5" />
      {format(seconds)}
    </span>
  );
}
