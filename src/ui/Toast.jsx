import { createPortal } from 'react-dom';
import { Check, X, AlertTriangle, Info } from 'lucide-react';

const icons = { success: Check, error: X, warning: AlertTriangle, info: Info };

const barColor  = { success: '#1D9E75', error: '#E24B4A', warning: '#EF9F27', info: '#378ADD' };
const iconStyle = {
  success: 'bg-emerald-50 text-emerald-700',
  error:   'bg-red-50 text-red-700',
  warning: 'bg-amber-50 text-amber-700',
  info:    'bg-blue-50 text-blue-700',
};

const Toast = ({ toast, onDismiss }) => {
  const Icon = icons[toast.type];
  return (
    <div className="relative flex items-start gap-3 bg-white border border-slate-200 rounded-xl p-3.5 pr-4 shadow-sm overflow-hidden w-[360px] animate-in slide-in-from-bottom-2 duration-200">
      <div className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-xl" style={{ background: barColor[toast.type] }} />
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${iconStyle[toast.type]}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0 pt-0.5">
        <p className="text-sm font-medium text-slate-800 leading-snug">{toast.title}</p>
        {toast.message && <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{toast.message}</p>}
      </div>
      <button onClick={() => onDismiss(toast.id)} className="text-slate-400 hover:text-slate-600 mt-0.5">
        <X className="w-4 h-4" />
      </button>
      <div
        className="absolute bottom-0 left-0 h-[2px] rounded-bl-xl"
        style={{ background: barColor[toast.type], animation: 'shrink 3.5s linear forwards' }}
      />
    </div>
  );
};

export const ToastContainer = ({ toasts, onDismiss }) =>
  createPortal(
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 items-center">
      {toasts.map(t => <Toast key={t.id} toast={t} onDismiss={onDismiss} />)}
    </div>,
    document.body
  );