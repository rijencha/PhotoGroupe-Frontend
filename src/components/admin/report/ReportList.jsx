import React, { useEffect, useState, useCallback } from "react";
import { Loader2, Ban, X, ExternalLink, Eye } from "lucide-react";
import { getAllReports, suspendFromReport, dismissReport } from "../../../services/reportService";
import ReportDetailsModal from "./ReportDetailModel";
import Pagination from "../../../ui/Pagination";


function sortReports(list) {
  return [...list].sort((a, b) => {
    const aPending = capitalize(a.status) === "Pending";
    const bPending = capitalize(b.status) === "Pending";
    if (aPending !== bPending) return aPending ? -1 : 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
}

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d)) return String(value);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function capitalize(s) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

const STATUS_STYLE = {
  Pending:   "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40",
  Suspended: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40",
  Dismissed: "text-slate-500 dark:text-gray-400 bg-slate-100 dark:bg-white/5",
};

export default function ReportList() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);

  // NEW — pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllReports();
      const list = Array.isArray(data) ? data : (data?.content ?? []);
      setReports(sortReports(list));
      setCurrentPage(1); // NEW — reset to first page on fresh load
    } catch (err) {
      setError(err.message || "Failed to load reports");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSuspend = async (report) => {
    if (actingId) return;
    setActingId(report.id);
    try {
      const updated = await suspendFromReport(report.id);
      setReports(prev => sortReports(prev.map(r => (r.id === report.id ? { ...r, ...updated, status: updated.status ?? "SUSPENDED" } : r))));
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
      const updated = await dismissReport(report.id);
      setReports(prev => sortReports(prev.map(r => (r.id === report.id ? { ...r, ...updated, status: updated.status ?? "DISMISSED" } : r))));
    } catch (err) {
      setError(err.message || "Failed to dismiss report");
    } finally {
      setActingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={22} className="animate-spin text-slate-400 dark:text-gray-500" />
      </div>
    );
  }

  // NEW — pagination math
  const totalPages = Math.max(1, Math.ceil(reports.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pageReports = reports.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black">
      {error && (
        <div className="mx-5 mt-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-[13px] text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}
      <div className="px-5 pb-3 pt-4">
        <h2 className="text-[15px] font-semibold text-slate-700 dark:text-gray-100">All Reports</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-white/5">
              {["Date", "Reported to", "Reason", "Content", "Status", "Actions"].map((h) => (
                <th key={h} className="px-5 py-2.5 text-left text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-gray-500">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageReports.map((r) => {
              const status = capitalize(r.status);
              const isPending = status === "Pending";
              const isActing = actingId === r.id;
              return (
                <tr key={r.id} className="border-t border-slate-100 dark:border-gray-800 hover:bg-slate-50/60 dark:hover:bg-white/[0.03] transition-colors">
                  <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-400 dark:text-gray-500">{formatDate(r.createdAt)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-700 dark:text-gray-200">
                    <div className="flex items-center gap-2">
                      <span>{r.reportedUsername ?? r.reportedUserName ?? `User #${r.reportedUserId}`}</span>
                      {r.reportedUserTotalReports > 1 && (
                        <span
                          title={`Reported ${r.reportedUserTotalReports} times total`}
                          className="rounded-full bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 text-[10.5px] font-semibold text-rose-600 dark:text-rose-400"
                        >
                          {r.reportedUserTotalReports} reports
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-700 dark:text-gray-200">{r.reason}</td>
                  <td className="px-5 py-3 text-[13px] text-slate-400 dark:text-gray-500">
                    <button
                      onClick={() => setSelectedReport(r)}
                      className="flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-white/5 px-2.5 py-1 text-[11.5px] font-medium text-slate-600 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
                    >
                      <Eye size={12} />
                      {r.contextType ?? "Profile"}
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${STATUS_STYLE[status] ?? ""}`}>{status}</span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3">
                    {isPending ? (
                      <div className="flex items-center gap-2">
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
                    ) : (
                      <span className="text-[12px] text-slate-300 dark:text-gray-600">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {reports.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-[13px] text-slate-400 dark:text-gray-500">No reports yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {reports.length > 0 && (
        <div className="px-5">
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            showPageSize
            pageSize={pageSize}
            onPageSizeChange={handlePageSizeChange}
          />
        </div>
      )}

      <ReportDetailsModal report={selectedReport} onClose={() => setSelectedReport(null)} />
    </div>
  );
}