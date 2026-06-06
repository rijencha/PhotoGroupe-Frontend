import React, { useEffect, useState } from 'react';
import { HiOutlineTrash, HiOutlineCheck } from 'react-icons/hi';

const ConfirmDialog = ({ isOpen, onConfirm, onCancel, title, description }) => {
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    if (isOpen) setStatus('idle');
  }, [isOpen]);

  if (!isOpen && status !== 'success') return null;

  const handleConfirm = async () => {
    setStatus('loading');
    await onConfirm();
    setStatus('success');

    // auto close after a short delay
    setTimeout(() => {
        onCancel?.();      // closes modal in parent
        setStatus('idle'); // reset for next open
      }, 900);
    };

  if (status === 'success') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="bg-white rounded-[20px] border border-slate-100 w-full max-w-[360px] overflow-hidden">
          <div className="px-7 py-10 flex flex-col items-center text-center">
            <div
              className="w-14 h-14 rounded-full bg-green-200 flex items-center justify-center mb-5"
              style={{ animation: 'popIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both' }}
            >
              <HiOutlineCheck className="w-6 h-6 text-green-700" />
            </div>
            <p className="text-base font-medium text-slate-800 mb-1">Item deleted</p>
            <p className="text-sm text-slate-500 leading-relaxed">
              The item has been permanently removed.
            </p>
        </div>
      </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-[20px] border border-slate-100 w-full max-w-[360px] overflow-hidden">

        {/* Body */}
        <div className="px-7 pt-7 text-center">
          <div className="w-12 h-12 mx-auto rounded-[14px] bg-red flex items-center justify-center">
            <HiOutlineTrash className="w-[22px] h-[22px] text-red-900" />
          </div>
          <p className="text-base font-medium text-slate-800 mb-1.5">
            {title ?? 'Delete this item?'}
          </p>
          <p className="text-sm text-slate-500 leading-relaxed pb-7">
            {description ?? 'This action cannot be undone. The item and all associated data will be permanently removed.'}
          </p>
        </div>

        {/* Footer — full-width split buttons */}
        <div className="border-t border-slate-400 flex">
          <button
            onClick={onCancel}
            disabled={status === 'loading'}
            className="flex-1 h-[52px] text-sm text-slate-800 hover:bg-slate-50 border-r border-slate-400 disabled:opacity-50 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={status === 'loading'}
            className="flex-1 h-[52px] text-sm font-medium text-red-800 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <HiOutlineTrash className="w-4 h-4" />
            {status === 'loading' ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;