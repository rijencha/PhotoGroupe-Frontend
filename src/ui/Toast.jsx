import { createPortal } from 'react-dom';
import { Check, X, AlertTriangle, Info, MessageCircle } from 'lucide-react';

const icons = { success: Check, error: X, warning: AlertTriangle, info: Info, message: MessageCircle };

const barColor  = { success: '#1D9E75', error: '#E24B4A', warning: '#EF9F27', info: '#378ADD', message: '#0EA5E9' };
const iconStyle = {
  success: 'bg-emerald-50 text-emerald-700',
  error:   'bg-red-50 text-red-700',
  warning: 'bg-amber-50 text-amber-700',
  info:    'bg-blue-50 text-blue-700',
  message: 'bg-sky-50 text-sky-600',
};

const Toast = ({ toast, onDismiss }) => {
  const Icon = icons[toast.type];
  const clickable = typeof toast.onClick === 'function';

  const handleClick = () => {
    if (clickable) toast.onClick();
    onDismiss(toast.id);
  };

  return (
    <div
      onClick={handleClick}
      className={`relative flex items-start gap-3 bg-white border border-slate-200 rounded-xl p-3.5 pr-4 shadow-sm overflow-hidden w-[360px] animate-in slide-in-from-bottom-2 duration-200 ${clickable ? 'cursor-pointer hover:bg-slate-50' : ''}`}
    >
      <div className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-xl" style={{ background: barColor[toast.type] }} />

      {toast.avatar ? (
        <img src={toast.avatar} alt="" className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
      ) : (
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${iconStyle[toast.type]}`}>
          <Icon className="w-4 h-4" />
        </div>
      )}

      <div className="flex-1 min-w-0 pt-0.5">
        {toast.heading && (
          <p className="text-[10px] font-semibold uppercase tracking-wide text-sky-500 mb-0.5">
            {toast.heading}
          </p>
        )}
        <p className="text-sm font-medium text-slate-800 leading-snug">{toast.title}</p>
        {toast.message && <p className="text-xs text-slate-500 mt-0.5 leading-relaxed truncate">{toast.message}</p>}
      </div>

      <button onClick={(e) => { e.stopPropagation(); onDismiss(toast.id); }} className="text-slate-400 hover:text-slate-600 mt-0.5">
        <X className="w-4 h-4" />
      </button>

      <div
        className="absolute bottom-0 left-0 h-[2px] rounded-bl-xl"
        style={{ background: barColor[toast.type], animation: `shrink ${(toast.duration || 3500) / 1000}s linear forwards` }}
      />
    </div>
  );
};

export const ToastContainer = ({ toasts, onDismiss }) => {
  const messageToasts = toasts.filter(t => t.type === 'message');
  const otherToasts   = toasts.filter(t => t.type !== 'message');

  return createPortal(
    <>
      {/* Top-center — success/error/warning/info */}
      <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 items-center">
        {otherToasts.map(t => <Toast key={t.id} toast={t} onDismiss={onDismiss} />)}
      </div>

      {/* Top-right — message notifications */}
      <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-2 items-end">
        {messageToasts.map(t => <Toast key={t.id} toast={t} onDismiss={onDismiss} />)}
      </div>
    </>,
    document.body
  );
};