import React, { useEffect, useState, useCallback } from "react";
import { Loader2, Ban, X, Clock, Eye, User as UserIcon } from "lucide-react";
import { getPendingReports, suspendFromReport, dismissReport } from "../../../services/reportService";
import ReportDetailsModal from "./ReportDetailModel";

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d)) return String(value);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function PendingReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getPendingReports();
      setReports(Array.isArray(data) ? data : (data?.content ?? []));
    } catch (err) {
      setError(err.message || "Failed to load pending reports");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSuspend = async (report) => {
    if (actingId) return;
    setActingId(report.id);
    try {
      await suspendFromReport(report.id);
      setReports(prev => prev.filter(r => r.id !== report.id));
    } catch (err) {
      setError(err.message || "Failed to suspend user");
    } finally {
      setActingId(null);
    }
  };

  const handleDismiss = async (report) => {
    if (actingId) return;
    setActingId(report.id);
    try {
      await dismissReport(report.id);
      setReports(prev => prev.filter(r => r.id !== report.id));
    } catch (err) {
      setError(err.message || "Failed to dismiss report");
    } finally {
      setActingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 rounded-2xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black">
        <Loader2 size={22} className="animate-spin text-slate-400 dark:text-gray-500" />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black">
      {error && (
        <div className="mx-5 mt-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-[13px] text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between px-5 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <Clock size={15} className="text-amber-500" />
          <h2 className="text-[15px] font-semibold text-slate-700 dark:text-gray-100">Pending Reports</h2>
        </div>
        <span className="rounded-full bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
          {reports.length} in queue
        </span>
      </div>

      {reports.length === 0 ? (
        <div className="px-5 pb-8 pt-2 text-center text-[13px] text-slate-400 dark:text-gray-500">
          No pending reports 🎉
        </div>
      ) : (
        <div className="px-5 pb-5">
          {reports.map((r, idx) => {
            const isActing = actingId === r.id;
            const isLast = idx === reports.length - 1;
            return (
              <div key={r.id} className="relative flex gap-3.5">
                {/* Queue timeline rail */}
                <div className="flex flex-col items-center">
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-amber-50 dark:bg-amber-950/40 text-[11.5px] font-semibold text-amber-600 dark:text-amber-400">
                    {idx + 1}
                  </div>
                  {!isLast && <div className="w-px flex-1 bg-slate-100 dark:bg-gray-800 my-1" />}
                </div>

                {/* Card */}
                <div className={`flex-1 rounded-xl border border-slate-100 dark:border-gray-800 px-4 py-3.5 ${isLast ? "mb-0" : "mb-3"}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                        {r.reportedUserProfilePic ? (
                            <img src={r.reportedUserProfilePic} alt="" className="h-7 w-7 rounded-full object-cover flex-shrink-0" />
                        ) : (
                            <div className="h-7 w-7 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center flex-shrink-0">
                            <UserIcon size={13} className="text-slate-400 dark:text-gray-500" />
                            </div>
                        )}
                        <span className="text-[13.5px] font-medium text-slate-700 dark:text-gray-200 truncate">
                            {r.reportedUsername ?? r.reportedUserName ?? `User #${r.reportedUserId}`}
                        </span>
                        {r.contextType && (
                            <span className="flex-shrink-0 rounded-full bg-slate-100 dark:bg-white/5 px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-slate-500 dark:text-gray-400">
                            {r.contextType}
                            </span>
                        )}
                        {r.reportedUserTotalReports > 1 && (
                            <span
                            title={`Reported ${r.reportedUserTotalReports} times total`}
                            className="flex-shrink-0 rounded-full bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 text-[10.5px] font-semibold text-rose-600 dark:text-rose-400"
                            >
                            {r.reportedUserTotalReports} reports
                            </span>
                        )}
                        </div>
                    <span className="text-[11.5px] text-slate-400 dark:text-gray-500 flex-shrink-0">{formatDate(r.createdAt)}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[13px] text-slate-700 dark:text-gray-200">{r.reason}</p>
                      <button
                        onClick={() => setSelectedReport(r)}
                        className="mt-1 flex items-center gap-1.5 text-[12px] text-slate-400 dark:text-gray-500 hover:text-slate-600 dark:hover:text-gray-300 transition-colors"
                      >
                        <Eye size={12} />
                        <span className="max-w-xs truncate">{r.message ?? "View reported content"}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleSuspend(r)}
                        disabled={isActing}
                        className="flex items-center gap-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1.5 text-[12px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition-colors disabled:opacity-50"
                      >
                        {isActing ? <Loader2 size={12} className="animate-spin" /> : <Ban size={12} />} Suspend
                      </button>
                      <button
                        onClick={() => handleDismiss(r)}
                        disabled={isActing}
                        className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-white/5 px-2.5 py-1.5 text-[12px] font-medium text-slate-600 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
                      >
                        {isActing ? <Loader2 size={12} className="animate-spin" /> : <X size={12} />} Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ReportDetailsModal report={selectedReport} onClose={() => setSelectedReport(null)} />
    </div>
  );
}