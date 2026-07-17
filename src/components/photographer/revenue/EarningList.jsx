import React, { useEffect, useMemo, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";
import {
  ArrowUpRight, Clock, Wallet, TrendingUp, Check,
  Download, Loader2, Receipt, Landmark, Smartphone,
} from "lucide-react";
import ReceiptModal from "./ReceiptModal";
import {
  getBalance,
  getMyWithdrawals,
  getWithdrawalReceipt,
  downloadWithdrawalReceipt,
} from "../../../services/withdrawalService"; // adjust path to match your project
import { getPhotographerBookings } from "../../../services/booking"; // adjust path
import { getMyWorkshops } from "../../../services/workshopService"; // adjust path

// ── Helpers ────────────────────────────────────────────────────────────────

function formatNPR(n) {
  return "Rs " + Number(n ?? 0).toLocaleString("en-IN");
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

function maskEsewa(id) {
  if (!id || id.length <= 4) return id;
  return id.slice(0, 2) + "••••••" + id.slice(-2);
}

// Adapts a backend WithdrawalResponse -> a row this table can render.
function mapWithdrawalToRow(w) {
  const account = w.account ?? {};
  const isBank = (account.type ?? "").toUpperCase() === "BANK";
  return {
    id: w.id,
    date: formatDate(w.requestedAt),
    method: isBank ? "Bank" : "eSewa",
    label: [account.label, account.maskedDetail].filter(Boolean).join(" ") || "—",
    holderName: account.holderName ?? "—",
    amount: w.amount,
    status: capitalize(w.status),
    ref: w.reference ?? "—",
  };
}

function buildTransactionsCsv(rows) {
  const header = ["ID", "Date", "Method", "Sent To", "Account Holder", "Amount", "Reference", "Status"];
  const lines = rows.map((t) =>
    [
      t.id,
      t.date,
      t.method,
      `"${(t.label ?? "").replace(/"/g, '""')}"`,
      `"${(t.holderName ?? "").replace(/"/g, '""')}"`,
      t.amount,
      t.ref,
      t.status,
    ].join(",")
  );
  return [header.join(","), ...lines].join("\n");
}

// Last 6 calendar months, oldest first, as "Mon 'YY" labels + a sortable key
function lastSixMonths() {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleDateString("en-US", { month: "short" }),
    });
  }
  return months;
}

// ASSUMPTION: bookings have { eventDate, price, status }.
// Only bookings considered "earned" (COMPLETED) count toward the trend.
// Adjust the status check if your enum uses different values (e.g. "PAID").
function bookingMonthKey(b) {
  const d = new Date(b.eventDate);
  if (isNaN(d)) return null;
  return `${d.getFullYear()}-${d.getMonth()}`;
}

// ASSUMPTION: workshops have { workshopDate, price, participantsCount }.
// Revenue = price * participantsCount if participantsCount is present,
// otherwise falls back to price alone (per-workshop revenue).
function workshopRevenue(w) {
  const price = Number(w.price ?? 0);
  const count = Number(w.participantsCount ?? w.registrationsCount ?? w.participants ?? 0);
  return count > 0 ? price * count : price;
}
function workshopMonthKey(w) {
  const d = new Date(w.workshopDate ?? w.eventDate);
  if (isNaN(d)) return null;
  return `${d.getFullYear()}-${d.getMonth()}`;
}

const TX_STATUS_STYLE = {
  Completed:  "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40",
  Processing: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40",
  Pending:    "text-slate-500 dark:text-gray-400 bg-slate-100 dark:bg-white/5",
  Failed:     "text-rose-500 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40",
};

// ── Sub-components ────────────────────────────────────────────────────────

function StatCard({ icon: Icon, iconBg, iconColor, label, value, sub, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className="bg-white dark:bg-black border border-slate-100 dark:border-gray-800 rounded-2xl p-5 flex items-start justify-between gap-3 hover:border-slate-200 dark:hover:border-gray-700 hover:shadow-sm transition-all"
    >
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-semibold tracking-widest text-slate-400 dark:text-gray-500 uppercase mb-1.5">{label}</p>
        <p className="text-2xl font-semibold text-slate-800 dark:text-gray-100 leading-tight mb-1 font-mono">{value}</p>
        {sub && <p className="text-xs text-slate-400 dark:text-gray-500">{sub}</p>}
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
        <Icon className={`w-5 h-5 ${iconColor}`} strokeWidth={2} />
      </div>
    </motion.div>
  );
}

function ApertureDial({ percent = 12, size = 156 }) {
  const blades = 8, radius = size / 2, ringRadius = radius - 14;
  const circumference = 2 * Math.PI * ringRadius;
  const cutLength = (percent / 100) * circumference;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={radius} cy={radius} r={radius - 2} fill="none" stroke="currentColor" className="text-slate-200 dark:text-gray-800" strokeWidth="1" />
        <circle cx={radius} cy={radius} r={ringRadius} fill="none" stroke="currentColor" className="text-slate-100 dark:text-white/5" strokeWidth="20" />
        <motion.circle cx={radius} cy={radius} r={ringRadius} fill="none" stroke="#f43f5e"
          strokeWidth="20" strokeDasharray={`${cutLength} ${circumference}`}
          transform={`rotate(-90 ${radius} ${radius})`} strokeLinecap="butt"
          initial={{ strokeDasharray: `0 ${circumference}` }}
          animate={{ strokeDasharray: `${cutLength} ${circumference}` }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
        {Array.from({ length: blades }).map((_, i) => {
          const angle = (i / blades) * 2 * Math.PI;
          return <line key={i}
            x1={radius + Math.cos(angle) * (radius - 4)}  y1={radius + Math.sin(angle) * (radius - 4)}
            x2={radius + Math.cos(angle) * (radius - 10)} y2={radius + Math.sin(angle) * (radius - 10)}
            stroke="currentColor" className="text-white dark:text-black" strokeWidth="2"
          />;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-[22px] font-semibold text-slate-800 dark:text-gray-100">{percent}%</span>
        <span className="text-[10px] tracking-wide uppercase text-slate-400 dark:text-gray-500">platform fee</span>
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black px-3.5 py-2.5 shadow-sm">
      <div className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-gray-200">{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} className="flex justify-between gap-4 text-xs">
          <span className="capitalize text-slate-400 dark:text-gray-500">{p.dataKey}</span>
          <span className="font-mono text-slate-700 dark:text-gray-200">{formatNPR(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

function LegendDot({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />
      <span className="text-[11.5px] text-slate-400 dark:text-gray-500">{label}</span>
    </div>
  );
}

// ── Main tab component ────────────────────────────────────────────────────

export default function EarningList() {
  const [balance, setBalance] = useState({ availableBalance: 0, pendingWithdrawals: 0, minWithdrawal: 1000 });
  const [transactions, setTransactions] = useState([]);
  const [trend, setTrend] = useState([]); // [{ month, booking, workshop }]
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeReceipt, setActiveReceipt] = useState(null);
  const [receiptLoadingId, setReceiptLoadingId] = useState(null);
  const [downloadingIds, setDownloadingIds] = useState(() => new Set());
  const [exportState, setExportState] = useState("idle"); // idle | downloading | done

  // ── Load data ──────────────────────────────────────────────────────────
  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [balanceRes, withdrawalsRes, bookingsRes, workshopsRes] = await Promise.all([
        getBalance(),
        getMyWithdrawals({ page: 0, size: 50, sort: "requestedAt,desc" }),
        getPhotographerBookings(0, 200),           // ASSUMPTION: page size large enough to cover ~6 months of bookings
        getMyWorkshops(),
      ]);

      setBalance(balanceRes ?? {});

      const withdrawalContent = withdrawalsRes?.content ?? withdrawalsRes ?? [];
      setTransactions(withdrawalContent.map(mapWithdrawalToRow));

      // ── Build the 6-month trend from bookings + workshops ──────────────
      const months = lastSixMonths();
      const byKey = Object.fromEntries(months.map(m => [m.key, { month: m.label, booking: 0, workshop: 0 }]));

      const bookingContent = bookingsRes?.content ?? bookingsRes ?? [];
      bookingContent.forEach(b => {
        // ASSUMPTION: only count revenue-generating bookings. Adjust status
        // check to match your actual enum (e.g. "COMPLETED", "PAID").
        const status = (b.status ?? "").toUpperCase();
        if (status !== "COMPLETED" && status !== "CONFIRMED") return;
        const key = bookingMonthKey(b);
        if (key && byKey[key]) byKey[key].booking += Number(b.price ?? 0);
      });

      const workshopContent = workshopsRes?.content ?? workshopsRes ?? [];
      workshopContent.forEach(w => {
        const key = workshopMonthKey(w);
        if (key && byKey[key]) byKey[key].workshop += workshopRevenue(w);
      });

      setTrend(months.map(m => byKey[m.key]));
    } catch (err) {
      setError(err.message || "Failed to load earnings data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const totals = useMemo(() => {
    const completed = transactions.filter(t => t.status === "Completed");
    const inFlight = transactions.filter(t => t.status !== "Completed" && t.status !== "Failed");
    const thisMonth = transactions.filter(t => {
      const d = new Date(t.date);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    return {
      lifetimeNet: completed.reduce((s, t) => s + Number(t.amount || 0), 0),
      thisMonthTotal: thisMonth.reduce((s, t) => s + Number(t.amount || 0), 0),
      pendingTotal: inFlight.reduce((s, t) => s + Number(t.amount || 0), 0),
    };
  }, [transactions]);

  // ── Row receipt viewing ──────────────────────────────────────────────
  const openReceipt = async (t) => {
    setReceiptLoadingId(t.id);
    try {
      const detail = await getWithdrawalReceipt(t.id);
      const acc = detail.account ?? {};
      setActiveReceipt({
        id: detail.id ?? t.id,
        date: formatDate(detail.requestedAt) ?? t.date,
        method: (acc.type ?? "").toUpperCase() === "BANK" ? "Bank" : "eSewa",
        holderName: acc.holderName ?? t.holderName ?? "—",
        detail: [acc.label, acc.maskedDetail].filter(Boolean).join(" ") || t.label,
        amount: detail.amount ?? t.amount,
        status: capitalize(detail.status) ?? t.status,
        ref: detail.reference ?? t.ref,
      });
    } catch (err) {
      setActiveReceipt({ ...t, detail: t.label, holderName: t.holderName ?? "—" });
    } finally {
      setReceiptLoadingId(null);
    }
  };

  // ── Row download ──────────────────────────────────────────────────────
  const setRowDownloading = (id, on) => {
    setDownloadingIds((prev) => {
      const next = new Set(prev);
      on ? next.add(id) : next.delete(id);
      return next;
    });
  };

  const handleRowDownload = async (t) => {
    if (downloadingIds.has(t.id)) return;
    setRowDownloading(t.id, true);
    try {
      await downloadWithdrawalReceipt(t.id);
    } catch (err) {
      setError(err.message || "Could not download receipt");
    } finally {
      setRowDownloading(t.id, false);
    }
  };

  // ── Export all ─────────────────────────────────────────────────────
  const handleExportAll = async () => {
    if (exportState === "downloading") return;
    setExportState("downloading");
    try {
      const csv = buildTransactionsCsv(transactions);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `photogroupe-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setExportState("done");
    } finally {
      setTimeout(() => setExportState("idle"), 1800);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 size={24} className="animate-spin text-slate-400 dark:text-gray-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-[13px] text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {/* Hero — real balance overview */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black px-7 py-6 hover:shadow-sm transition-all"
      >
        <div className="min-w-[280px] flex-1">
          <div className="mb-2.5 flex items-center gap-2">
            <Wallet size={15} className="text-amber-500" />
            <span className="text-[12.5px] tracking-wide text-slate-400 dark:text-gray-500">Available for payout</span>
          </div>
          <div className="font-mono text-[40px] font-semibold leading-none text-slate-800 dark:text-gray-100">
            {formatNPR(balance.availableBalance)}
          </div>
          <div className="mt-[18px] flex flex-wrap gap-6">
            <div>
              <div className="text-[11px] uppercase tracking-wide text-slate-400 dark:text-gray-500">Pending withdrawals</div>
              <div className="mt-1 font-mono text-sm text-amber-600 dark:text-amber-400">{formatNPR(balance.pendingWithdrawals)}</div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wide text-slate-400 dark:text-gray-500">Minimum withdrawal</div>
              <div className="mt-1 font-mono text-sm text-slate-700 dark:text-gray-200">{formatNPR(balance.minWithdrawal)}</div>
            </div>
          </div>
        </div>
        <ApertureDial percent={12} />
      </motion.div>

      {/* Stats — derived from real withdrawal history */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={TrendingUp}  iconBg="bg-amber-50 dark:bg-amber-950/40"  iconColor="text-amber-600 dark:text-amber-400"  label="This month"      value={formatNPR(totals.thisMonthTotal)} sub="Sum of withdrawals this month" delay={0.05} />
        <StatCard icon={Clock}       iconBg="bg-slate-100 dark:bg-white/5" iconColor="text-slate-500 dark:text-gray-400"  label="Pending release" value={formatNPR(totals.pendingTotal)}    sub="In progress or awaiting review" delay={0.1} />
        <StatCard icon={ArrowUpRight} iconBg="bg-emerald-50 dark:bg-emerald-950/40" iconColor="text-emerald-600 dark:text-emerald-400" label="Lifetime withdrawn" value={formatNPR(totals.lifetimeNet)} sub="All completed withdrawals" delay={0.15} />
      </div>

      {/* Chart — real booking + workshop revenue trend */}
      <div className="rounded-2xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black px-5 pb-2 pt-5 hover:shadow-sm transition-all">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-slate-700 dark:text-gray-100">Earnings over time</h2>
          <div className="flex gap-3.5">
            <LegendDot color="#f59e0b" label="Booking" />
            <LegendDot color="#10b981" label="Workshop" />
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={trend} margin={{ top: 16, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="bookingFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#f59e0b" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="workshopFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#10b981" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="currentColor" className="text-slate-100 dark:text-gray-800" vertical={false} />
            <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `${v / 1000}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="booking"  stroke="#f59e0b" strokeWidth={2} fill="url(#bookingFill)" />
            <Area type="monotone" dataKey="workshop" stroke="#10b981" strokeWidth={2} fill="url(#workshopFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Transactions — real withdrawal history */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black hover:shadow-sm transition-all">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-4">
          <h2 className="text-[15px] font-semibold text-slate-700 dark:text-gray-100">Transactions</h2>
          <button
            onClick={handleExportAll}
            disabled={exportState === "downloading" || transactions.length === 0}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[13px] font-medium transition-colors
              ${exportState === "done"
                ? "border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                : "border-slate-200 dark:border-gray-800 bg-white dark:bg-black text-slate-700 dark:text-gray-200 hover:bg-slate-50 dark:hover:bg-white/5"}
              disabled:cursor-not-allowed disabled:opacity-70`}
          >
            {exportState === "downloading" ? (
              <><Loader2 size={14} className="animate-spin" /> Exporting…</>
            ) : exportState === "done" ? (
              <><Check size={14} /> Exported</>
            ) : (
              <><Download size={14} /> Export CSV</>
            )}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-white/5">
                {["Date", "Sent to", "Amount", "Reference", "Status", ""].map((h, i) => (
                  <th key={h || "actions"} className={`px-5 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-gray-500 ${i === 2 ? "text-right" : "text-left"}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transactions.map((t, idx) => {
                const isRowDownloading = downloadingIds.has(t.id);
                const isRowLoadingReceipt = receiptLoadingId === t.id;
                return (
                  <motion.tr key={t.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ duration: 0.2, delay: idx * 0.03 }}
                    className="border-t border-slate-100 dark:border-gray-800 hover:bg-slate-50/60 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                    onClick={() => openReceipt(t)}
                  >
                    <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-400 dark:text-gray-500">{t.date}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-[13px] text-slate-700 dark:text-gray-200">
                      <div className="flex items-center gap-2">
                        {t.method === "Bank" ? <Landmark size={13} className="text-slate-400 dark:text-gray-500 shrink-0" /> : <Smartphone size={13} className="text-slate-400 dark:text-gray-500 shrink-0" />}
                        <div className="flex flex-col leading-tight">
                          <span>{t.label}</span>
                          <span className="text-[11px] text-slate-400 dark:text-gray-500">{t.holderName}</span>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right font-mono text-[13px] font-semibold text-slate-800 dark:text-gray-100">{formatNPR(t.amount)}</td>
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-slate-400 dark:text-gray-500">{t.ref}</td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${TX_STATUS_STYLE[t.status] ?? ""}`}>{t.status}</span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleRowDownload(t); }}
                        disabled={isRowDownloading}
                        title="Download receipt"
                        className="p-1.5 rounded-lg text-slate-400 dark:text-gray-500 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/30 transition-colors disabled:opacity-50"
                      >
                        {isRowDownloading || isRowLoadingReceipt ? <Loader2 size={14} className="animate-spin" /> : <Receipt size={14} />}
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
              {transactions.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-7 text-center text-[13px] text-slate-400 dark:text-gray-500">No transactions yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {activeReceipt && (
        <ReceiptModal receipt={activeReceipt} type="withdrawal" onClose={() => setActiveReceipt(null)} />
      )}
    </div>
  );
}