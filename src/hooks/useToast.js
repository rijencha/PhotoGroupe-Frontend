import { useState, useCallback } from 'react';

let id = 0;

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((type, title, message, opts = {}) => {
    const toastId = ++id;
    const duration = opts.duration || 3500;
    setToasts(prev => [{ id: toastId, type, title, message, duration, avatar: opts.avatar, onClick: opts.onClick, heading: opts.heading }, ...prev]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== toastId)), duration);
  }, []);

  const dismiss = useCallback((toastId) => {
    setToasts(prev => prev.filter(t => t.id !== toastId));
  }, []);

  return {
    toasts,
    dismiss,
    success: (title, msg) => toast('success', title, msg),
    error:   (title, msg) => toast('error',   title, msg),
    warning: (title, msg) => toast('warning', title, msg),
    info:    (title, msg) => toast('info',    title, msg),
    message: ({ title, message, avatar, onClick, duration, heading }) =>
      toast('message', title, message, { avatar, onClick, duration: duration || 5000, heading: heading || 'New Message' }),
  };
}