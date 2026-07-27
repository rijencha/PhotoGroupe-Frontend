import React from "react";
import { createPortal } from "react-dom";
import { X, User as UserIcon, ImageOff } from "lucide-react";

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d)) return String(value);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function ReportDetailsModal({ report, onClose }) {
  if (!report) return null;
  const content = report.reportedContent;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black shadow-xl max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-gray-800">
          <h3 className="text-[15px] font-semibold text-slate-700 dark:text-gray-100">Report details</h3>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-white/10">
            <X size={16} className="text-slate-400 dark:text-gray-500" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-5">
          {/* Reported user */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-gray-500 mb-2">Reported user</p>
            <div className="flex items-center gap-3">
              {report.reportedUserProfilePic ? (
                <img src={report.reportedUserProfilePic} alt="" className="h-11 w-11 rounded-full object-cover border border-slate-100 dark:border-gray-800" />
              ) : (
                <div className="h-11 w-11 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center">
                  <UserIcon size={18} className="text-slate-400 dark:text-gray-500" />
                </div>
              )}
              <div>
                <p className="text-[13.5px] font-medium text-slate-700 dark:text-gray-200">
                  {report.reportedUsername ?? `User #${report.reportedUserId}`}
                </p>
                <p className="text-[12.5px] text-slate-400 dark:text-gray-500">
                  {report.reportedUserEmail ?? "No email on file"}
                </p>
              </div>
            </div>
          </div>

          {/* Report reason + message */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-gray-500 mb-2">Reason</p>
            <p className="text-[13.5px] text-slate-700 dark:text-gray-200">{report.reason}</p>
            {report.message && (
              <p className="mt-1.5 text-[13px] text-slate-500 dark:text-gray-400 whitespace-pre-wrap">{report.message}</p>
            )}
            <p className="mt-1.5 text-[11.5px] text-slate-400 dark:text-gray-600">Filed by {report.reporterUsername ?? `User #${report.reporterId}`} on {formatDate(report.createdAt)}</p>
          </div>

          {/* Reported content preview */}
          {report.contextType && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-gray-500 mb-2">
                Reported content · {report.contextType}
              </p>
              {!content ? (
                <p className="text-[12.5px] text-slate-400 dark:text-gray-500 italic">No preview available.</p>
              ) : !content.exists ? (
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-white/5 px-3 py-2.5 text-[12.5px] text-slate-400 dark:text-gray-500">
                  <ImageOff size={14} /> {content.title || "Content no longer available"}
                </div>
              ) : (
                <div className="rounded-xl border border-slate-100 dark:border-gray-800 overflow-hidden">
                  {content.imageUrl && (
                    <img src={content.imageUrl} alt="" className="w-full max-h-56 object-cover" />
                  )}
                  <div className="px-3.5 py-3 space-y-1">
                    {content.title && (
                      <p className="text-[13.5px] font-medium text-slate-700 dark:text-gray-200">{content.title}</p>
                    )}
                    {content.text && (
                      <p className="text-[13px] text-slate-600 dark:text-gray-300 whitespace-pre-wrap">{content.text}</p>
                    )}
                    {content.extraInfo && (
                      <p className="text-[11.5px] text-slate-400 dark:text-gray-500">{content.extraInfo}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}