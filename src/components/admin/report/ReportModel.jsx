// components/shared/ReportModal.jsx
import React, { useState } from 'react';
import { useReport } from '../../../hooks/useReport';
import Spinner from '../../../ui/Spinner'; 

const ReportModal = ({ reportedUserId, contextType, contextId, onClose }) => {
  const { submitReport, submitting, error, success, reasons } = useReport();
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async () => {
    const ok = await submitReport(reportedUserId, { reason, message, contextType, contextId });
    if (ok) {
      setTimeout(onClose, 1800);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-lg w-full max-w-sm p-5">

        {submitting ? (
          <div className="flex flex-col items-center justify-center text-center py-8">
            <Spinner size={40} />
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-4">Submitting your report...</p>
          </div>
        ) : success ? (
          <div className="flex flex-col items-center justify-center text-center py-6">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mb-2">
              Report submitted. Thanks for letting us know.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Our team reviews every report against our{' '}
              <a
                href="/community-guidelines"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-500 hover:underline"
              >
                Community Guidelines
              </a>.
            </p>
          </div>
        ) : (
          <>
            <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-3">Report</h3>

            <div className="mb-3 dark:border-slate-700 overflow-hidden">
              {reasons.map((r) => (
                <label
                  key={r.value}
                  className={`flex items-center gap-2 px-3 py-2 text-sm cursor-pointer border-b last:border-b-0 border-slate-100 dark:border-slate-800 transition ${
                    reason === r.value
                      ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <input
                    type="radio"
                    name="reportReason"
                    value={r.value}
                    checked={reason === r.value}
                    onChange={(e) => setReason(e.target.value)}
                    className="accent-sky-500"
                  />
                  {r.label}
                </label>
              ))}
            </div>

            {reason === 'OTHER' && (
              <textarea
                placeholder="Describe the issue"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="w-full border border-slate-300 dark:border-slate-700 dark:bg-black dark:text-slate-200 rounded-md p-2 mb-2 text-sm"
              />
            )}

            {error && <p className="text-red-500 text-xs mb-2">{error}</p>}

            <p className="text-xs text-slate-400 dark:text-slate-500 mb-3">
              Reports are reviewed against our{' '}
              <a
                href="/community-guidelines"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-500 hover:underline"
              >
                Community Guidelines
              </a>.
            </p>

            <div className="flex justify-end gap-2 mt-3">
              <button
                onClick={onClose}
                className="px-3 py-1.5 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!reason}
                className="px-3 py-1.5 text-sm bg-sky-500 hover:bg-sky-600 text-white rounded-md disabled:opacity-50"
              >
                Submit
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ReportModal;