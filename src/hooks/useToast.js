import { useState, useCallback } from 'react';

let id = 0;

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((type, title, message) => {
    const toastId = ++id;
    setToasts(prev => [{ id: toastId, type, title, message }, ...prev]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== toastId)), 3500);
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
  };
}