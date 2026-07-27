import React, { useEffect, useState, useCallback } from "react";
import { Loader2, Ban, ExternalLink } from "lucide-react";
import { getAllBookingsAdmin, adminForceCancelBooking } from "../../../services/booking";
import Pagination from "../../../ui/Pagination";

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d)) return String(value);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatCurrency(value) {
  if (value == null) return "—";
  return `NPR ${Number(value).toLocaleString()}`;
}

const STATUS_STYLE = {
  PENDING:   "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40",
  CONFIRMED: "text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40",
  COMPLETED: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40",
  CANCELLED: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40",
  REJECTED:  "text-slate-500 dark:text-gray-400 bg-slate-100 dark:bg-white/5",
};

const STATUS_OPTIONS = ["", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "REJECTED"];

function ForceCancelModal({ booking, onClose, onConfirm, submitting }) {
  const [reason, setReason] = useState("");
  const [penalizeParty, setPenalizeParty] = useState("NONE");
  const [penaltyDays, setPenaltyDays] = useState(10);

  if (!booking) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black shadow-xl">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-gray-800">
          <h3 className="text-[15px] font-semibold text-slate-700 dark:text-gray-100">Force cancel booking</h3>
          <p className="mt-1 text-[12.5px] text-slate-400 dark:text-gray-500">{booking.eventTitle}</p>
        </div>

        <div className="px-5 py-4 space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-slate-600 dark:text-gray-300 mb-1.5">Reason</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Why is this booking being cancelled?"
              className="w-full rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-black px-3 py-2 text-[13px] text-slate-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-rose-200 dark:focus:ring-rose-900"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-600 dark:text-gray-300 mb-1.5">Penalize</label>
            <select
              value={penalizeParty}
              onChange={(e) => setPenalizeParty(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-black px-2.5 text-[13px] text-slate-700 dark:text-gray-200"
            >
              <option value="NONE">No penalty</option>
              <option value="CLIENT">Client only</option>
              <option value="PHOTOGRAPHER">Photographer only</option>
              <option value="BOTH">Both parties</option>
            </select>
          </div>

          {penalizeParty !== "NONE" && (
            <div>
              <label className="block text-[12px] font-medium text-slate-600 dark:text-gray-300 mb-1.5">Restriction length (days)</label>
              <input
                type="number"
                min={1}
                value={penaltyDays}
                onChange={(e) => setPenaltyDays(Number(e.target.value))}
                className="w-full h-9 rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-black px-3 text-[13px] text-slate-700 dark:text-gray-200"
              />
              <p className="mt-1 text-[11.5px] text-slate-400 dark:text-gray-500">
                Selected part{penalizeParty === "BOTH" ? "ies" : "y"} won't be able to make or receive new bookings for this many days.
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-slate-100 dark:border-gray-800">
          <button
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg px-3.5 py-2 text-[13px] font-medium text-slate-600 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm({ reason, penalizeParty, penaltyDays })}
            disabled={submitting}
            className="flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-[13px] font-medium text-white hover:bg-rose-700 transition-colors disabled:opacity-50"
          >
            {submitting ? <Loader2 size={14} className="animate-spin" /> : <Ban size={14} />}
            Force cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BookingList({ onBookingChanged }) {
  const [bookings, setBookings] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1); // 1-indexed for the Pagination component
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllBookingsAdmin({
        status: statusFilter || undefined,
        page: currentPage - 1, // backend is 0-indexed
        size: pageSize,
      });
      setBookings(data?.content ?? []);
      setTotalPages(Math.max(1, data?.totalPages ?? 1));
    } catch (err) {
      setError(err.message || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, currentPage, pageSize]);

  useEffect(() => { load(); }, [load]);

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleConfirmCancel = async ({ reason, penalizeParty, penaltyDays }) => {
    if (!cancelTarget) return;
    setSubmitting(true);
    try {
      await adminForceCancelBooking(cancelTarget.id, { reason, penalizeParty, penaltyDays });
      setCancelTarget(null);
      await load();
      onBookingChanged?.();
    } catch (err) {
      setError(err.message || "Failed to force cancel booking");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black">
      {error && (
        <div className="mx-5 mt-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-[13px] text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between px-5 pb-3 pt-4">
        <h2 className="text-[15px] font-semibold text-slate-700 dark:text-gray-100">All Bookings</h2>
        <select
          value={statusFilter}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="h-8 rounded-lg border border-slate-200 dark:border-gray-800 bg-white dark:bg-black px-2.5 text-[12.5px] text-slate-600 dark:text-gray-300"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s === "" ? "All statuses" : s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={22} className="animate-spin text-slate-400 dark:text-gray-500" />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-white/5">
                {["Date", "Event", "Client", "Photographer", "Price", "Status", "Actions"].map((h) => (
                  <th key={h} className="px-5 py-2.5 text-left text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-gray-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => {
                const canForceCancel = b.status !== "COMPLETED" && b.status !== "CANCELLED";
                return (
                  <tr key={b.id} className="border-t border-slate-100 dark:border-gray-800 hover:bg-slate-50/60 dark:hover:bg-white/[0.03] transition-colors">
                    <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-400 dark:text-gray-500">{formatDate(b.eventDate)}</td>
                    <td className="px-5 py-3 text-[13px] text-slate-700 dark:text-gray-200 max-w-[220px] truncate">{b.eventTitle}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-700 dark:text-gray-200">
                      {b.clientUsername ?? b.clientName ?? `User #${b.clientId}`}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-700 dark:text-gray-200">
                      {b.photographerUsername ?? b.photographerName ?? `User #${b.photographerId}`}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-700 dark:text-gray-200">{formatCurrency(b.price)}</td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${STATUS_STYLE[b.status] ?? ""}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      {canForceCancel ? (
                        <button
                          onClick={() => setCancelTarget(b)}
                          className="flex items-center gap-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1.5 text-[12px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition-colors"
                        >
                          <Ban size={12} /> Force cancel
                        </button>
                      ) : (
                        <span className="text-[12px] text-slate-300 dark:text-gray-600">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-[13px] text-slate-400 dark:text-gray-500">
                    No bookings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {bookings.length > 0 && (
        <div className="px-5">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            showPageSize
            pageSize={pageSize}
            onPageSizeChange={handlePageSizeChange}
          />
        </div>
      )}

      <ForceCancelModal
        booking={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        submitting={submitting}
      />
    </div>
  );
}