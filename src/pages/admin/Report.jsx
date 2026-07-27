import React, { useEffect, useState, useCallback } from "react";
import { Loader2, AlertTriangle, Clock, Ban, CheckCircle2 } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { getAllReports } from "../../services/reportService";
import PendingReports from "../../components/admin/report/PendingReports";
import ReportList from "../../components/admin/report/ReportList";

function StatCard({ icon: Icon, iconBg, iconColor, label, value }) {
  return (
    <div className="bg-white dark:bg-black border border-slate-100 dark:border-gray-800 rounded-2xl p-5 flex items-center justify-between gap-3">
      <div>
        <p className="text-[11px] font-semibold tracking-widest text-slate-400 dark:text-gray-500 uppercase mb-1.5">{label}</p>
        <p className="text-2xl font-semibold text-slate-800 dark:text-gray-100 font-mono">{value}</p>
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
        <Icon className={`w-5 h-5 ${iconColor}`} strokeWidth={2} />
      </div>
    </div>
  );
}

function capitalize(s) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

const PIE_COLORS = {
  Pending: "#f59e0b",
  Suspended: "#f43f5e",
  Dismissed: "#94a3b8",
};

function CustomPieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="rounded-xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black px-3.5 py-2.5 shadow-sm">
      <div className="flex items-center gap-2 text-xs">
        <span className="inline-block h-2 w-2 rounded-full" style={{ background: p.payload.fill }} />
        <span className="text-slate-700 dark:text-gray-200 font-medium">{p.name}</span>
        <span className="font-mono text-slate-500 dark:text-gray-400">{p.value}</span>
      </div>
    </div>
  );
}

export default function Report() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllReports();
      setReports(Array.isArray(data) ? data : (data?.content ?? []));
    } catch (err) {
      setError(err.message || "Failed to load report overview");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const totals = reports.reduce(
    (acc, r) => {
      const status = capitalize(r.status);
      acc.total += 1;
      if (status === "Pending") acc.pending += 1;
      else if (status === "Suspended") acc.suspended += 1;
      else if (status === "Dismissed") acc.dismissed += 1;
      return acc;
    },
    { total: 0, pending: 0, suspended: 0, dismissed: 0 }
  );

  const pieData = [
    { name: "Pending", value: totals.pending, fill: PIE_COLORS.Pending },
    { name: "Suspended", value: totals.suspended, fill: PIE_COLORS.Suspended },
    { name: "Dismissed", value: totals.dismissed, fill: PIE_COLORS.Dismissed },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-[13px] text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      <div>
          <h1 className="text-2xl font-bold text-slate-800">Report</h1>
              <p className="mt-1 text-sm text-slate-500">
                    View Users Reports to Manage Content
              </p>
       </div>

      {/* Stat cards — full width */}
      {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 size={22} className="animate-spin text-slate-400 dark:text-gray-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={AlertTriangle} iconBg="bg-slate-100 dark:bg-white/5" iconColor="text-slate-500 dark:text-gray-400" label="Total reports" value={totals.total} />
          <StatCard icon={Clock} iconBg="bg-amber-50 dark:bg-amber-950/40" iconColor="text-amber-600 dark:text-amber-400" label="Pending" value={totals.pending} />
          <StatCard icon={Ban} iconBg="bg-rose-50 dark:bg-rose-950/40" iconColor="text-rose-600 dark:text-rose-400" label="Suspended" value={totals.suspended} />
          <StatCard icon={CheckCircle2} iconBg="bg-emerald-50 dark:bg-emerald-950/40" iconColor="text-emerald-600 dark:text-emerald-400" label="Dismissed" value={totals.dismissed} />
        </div>
      )}

      {/* Pending queue + chart, aligned side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 items-start">
        <PendingReports />

        <div className="lg:sticky lg:top-6 rounded-2xl border border-slate-100 dark:border-gray-800 bg-white dark:bg-black p-4 flex flex-col">
          <h3 className="text-[13px] font-semibold text-slate-700 dark:text-gray-100 mb-1">Report breakdown</h3>
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 size={18} className="animate-spin text-slate-400 dark:text-gray-500" />
            </div>
          ) : pieData.length === 0 ? (
            <div className="flex flex-1 items-center justify-center text-[12px] text-slate-400 dark:text-gray-500 py-8">
              No reports to chart yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={2}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
                <Legend
                  verticalAlign="bottom"
                  height={24}
                  iconSize={8}
                  formatter={(value) => <span className="text-[11.5px] text-slate-500 dark:text-gray-400">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* All reports — always visible */}
      <ReportList />
    </div>
  );
}