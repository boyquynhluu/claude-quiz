import { NavLink, Outlet } from 'react-router-dom';
import { getHealth } from '../api/quiz.js';
import { useAsync } from '../hooks/useAsync.js';
import { IconBook, IconChart, IconCheck, IconExternal, IconHistory, IconHome } from './ui/icons.jsx';

/** Tài liệu học bên ngoài, mở tab mới để không mất bài đang làm. */
const LEARN_URL = 'https://aicertguides.com/learn';

const navClass = ({ isActive }) =>
  `inline-flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition ${
    isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
  }`;

export default function Layout() {
  const health = useAsync(getHealth, []);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <NavLink to="/" className="group flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-brand-500 to-violet-600 text-white shadow-md shadow-brand-500/30 transition group-hover:scale-105">
              <IconCheck className="h-5 w-5" strokeWidth={3} />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-slate-900">Claude Quiz</span>
              <span className="hidden text-[11px] font-medium text-slate-400 sm:block">Ôn thi Claude Certified Architect</span>
            </span>
          </NavLink>
          <nav className="flex gap-1" aria-label="Điều hướng chính">
            <NavLink to="/" end className={navClass} aria-label="Đề thi">
              <IconHome className="h-4 w-4" />
              <span className="hidden sm:inline">Đề thi</span>
            </NavLink>
            <NavLink to="/stats" className={navClass} aria-label="Thống kê">
              <IconChart className="h-4 w-4" />
              <span className="hidden sm:inline">Thống kê</span>
            </NavLink>
            <NavLink to="/history" className={navClass} aria-label="Lịch sử">
              <IconHistory className="h-4 w-4" />
              <span className="hidden sm:inline">Lịch sử</span>
            </NavLink>
            <span className="mx-1 my-2 w-px bg-slate-200" aria-hidden="true" />
            <a
              href={LEARN_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Tài liệu học (mở tab mới)"
              title="Tài liệu học Claude Certified Architect (mở tab mới)"
              className="inline-flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 ring-inset transition hover:bg-brand-50"
            >
              <IconBook className="h-4 w-4" />
              <span className="hidden sm:inline">Tài liệu học</span>
              <IconExternal className="hidden h-3.5 w-3.5 opacity-60 sm:block" />
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/70 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 text-xs text-slate-400">
          {health.loading && <span>Đang kiểm tra máy chủ...</span>}
          {health.error && (
            <span className="inline-flex items-center gap-1.5 text-rose-500">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Máy chủ: {health.error.message}
            </span>
          )}
          {health.data && (
            <span className="inline-flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Máy chủ hoạt động · {health.data.quizSets} bộ đề
            </span>
          )}
        </div>
      </footer>
    </div>
  );
}
