import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { IconAlert, IconCheck, IconX } from '../components/ui/icons.jsx';

const ToastContext = createContext(null);
let nextId = 0;

const STYLES = {
  success: { bar: 'bg-emerald-500', icon: 'bg-emerald-50 text-emerald-600', Icon: IconCheck },
  error: { bar: 'bg-rose-500', icon: 'bg-rose-50 text-rose-600', Icon: IconAlert },
  info: { bar: 'bg-brand-500', icon: 'bg-brand-50 text-brand-600', Icon: IconCheck },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const show = useCallback(
    (message, type = 'info') => {
      const id = ++nextId;
      setToasts((list) => [...list.slice(-2), { id, message, type }]);
      setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  const value = useMemo(
    () => ({
      success: (m) => show(m, 'success'),
      error: (m) => show(m, 'error'),
      info: (m) => show(m, 'info'),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-4 top-20 z-[60] flex flex-col items-center gap-2 sm:inset-x-auto sm:top-auto sm:right-6 sm:bottom-6 sm:items-end"
        role="status"
        aria-live="polite"
      >
        {toasts.map((t) => {
          const { bar, icon, Icon } = STYLES[t.type];
          return (
            <div
              key={t.id}
              className="pointer-events-auto relative flex w-full max-w-sm animate-pop items-start gap-3 overflow-hidden rounded-2xl border border-slate-200/70 bg-white py-3 pr-2 pl-3 shadow-lift"
            >
              <span className={`absolute inset-y-0 left-0 w-1 ${bar}`} />
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${icon}`}>
                <Icon className="h-4 w-4" />
              </span>
              <p className="flex-1 pt-1.5 text-sm font-medium text-slate-700">{t.message}</p>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Đóng thông báo"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <IconX className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- hook đi kèm provider
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast phải nằm trong ToastProvider');
  return ctx;
}
