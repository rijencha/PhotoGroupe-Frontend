import React, { useEffect, useState, useCallback } from "react";
import {
    HiOutlineCalendar,
    HiOutlineClock,
    HiOutlineCheckCircle,
    HiOutlineBan,
    HiOutlineXCircle,
} from "react-icons/hi";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import BookingList from "../../../components/admin/bookandworkshop/BookingList";
import { getAllBookingsAdmin } from "../../../services/booking";

// ─── Stat Card — matches Dashboard.jsx styling ─────────────────────────────

const StatCard = ({ icon: Icon, iconBg, iconColor, label, value, loading }) => (
    <div className="bg-white border border-slate-100 rounded-2xl p-5 flex items-center justify-between gap-3 hover:border-slate-200 hover:shadow-sm transition-all">
        <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                {label}
            </p>
            {loading ? (
                <div className="h-8 w-16 bg-slate-100 animate-pulse rounded-md" />
            ) : (
                <p className="text-2xl font-semibold text-slate-800 leading-tight">
                    {value.toLocaleString()}
                </p>
            )}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
    </div>
);

const STATUSES = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "REJECTED"];

const PIE_COLORS = {
    Pending: "#f59e0b",
    Confirmed: "#0ea5e9",
    Completed: "#10b981",
    Cancelled: "#f43f5e",
    Rejected: "#94a3b8",
};

function capitalize(s) {
    if (!s) return s;
    return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

function CustomPieTooltip({ active, payload }) {
    if (!active || !payload?.length) return null;
    const p = payload[0];
    return (
        <div className="rounded-xl border border-slate-100 bg-white px-3.5 py-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-xs">
                <span className="inline-block h-2 w-2 rounded-full" style={{ background: p.payload.fill }} />
                <span className="text-slate-700 font-medium">{p.name}</span>
                <span className="font-mono text-slate-500">{p.value}</span>
            </div>
        </div>
    );
}

export default function BookingManagement() {
    const [totals, setTotals] = useState({ PENDING: 0, CONFIRMED: 0, COMPLETED: 0, CANCELLED: 0, REJECTED: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    const loadTotals = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const results = await Promise.all(
                STATUSES.map((status) => getAllBookingsAdmin({ status, page: 0, size: 1 }))
            );
            const next = {};
            STATUSES.forEach((status, i) => {
                next[status] = results[i]?.totalElements ?? 0;
            });
            setTotals(next);
        } catch (err) {
            setError(err.message || "Failed to load booking overview");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadTotals(); }, [loadTotals, refreshKey]);

    const totalAll = Object.values(totals).reduce((a, b) => a + b, 0);
    const handleBookingChanged = () => setRefreshKey((k) => k + 1);

    const pieData = [
        { name: "Pending", value: totals.PENDING, fill: PIE_COLORS.Pending },
        { name: "Confirmed", value: totals.CONFIRMED, fill: PIE_COLORS.Confirmed },
        { name: "Completed", value: totals.COMPLETED, fill: PIE_COLORS.Completed },
        { name: "Cancelled", value: totals.CANCELLED, fill: PIE_COLORS.Cancelled },
        { name: "Rejected", value: totals.REJECTED, fill: PIE_COLORS.Rejected },
    ].filter((d) => d.value > 0);

    return (
        <div className="space-y-6">

            <div>
                <h1 className="text-2xl font-semibold text-slate-700">Booking Management</h1>
            </div>

            {error && (
                <div className="flex items-center gap-3 px-4 py-3 bg-rose-50 border border-rose-100 rounded-xl text-sm text-rose-600">
                    <HiOutlineBan className="w-4 h-4 flex-shrink-0" />
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 items-start">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    <StatCard icon={HiOutlineCalendar} iconBg="bg-slate-100" iconColor="text-slate-500" label="Total" value={totalAll} loading={loading} />
                    <StatCard icon={HiOutlineClock} iconBg="bg-amber-50" iconColor="text-amber-600" label="Pending" value={totals.PENDING} loading={loading} />
                    <StatCard icon={HiOutlineCheckCircle} iconBg="bg-sky-50" iconColor="text-sky-600" label="Confirmed" value={totals.CONFIRMED} loading={loading} />
                    <StatCard icon={HiOutlineCheckCircle} iconBg="bg-emerald-50" iconColor="text-emerald-600" label="Completed" value={totals.COMPLETED} loading={loading} />
                    <StatCard icon={HiOutlineBan} iconBg="bg-rose-50" iconColor="text-rose-500" label="Cancelled" value={totals.CANCELLED} loading={loading} />
                    <StatCard icon={HiOutlineXCircle} iconBg="bg-slate-100" iconColor="text-slate-500" label="Rejected" value={totals.REJECTED} loading={loading} />
                </div>

                {/* Pie chart breakdown */}
                <div className="rounded-2xl border border-slate-100 bg-white p-4 flex flex-col">
                    <h3 className="text-[13px] font-semibold text-slate-700 mb-1">Booking breakdown</h3>
                    {loading ? (
                        <div className="flex flex-1 items-center justify-center py-10">
                            <div className="h-32 w-32 rounded-full bg-slate-100 animate-pulse" />
                        </div>
                    ) : pieData.length === 0 ? (
                        <div className="flex flex-1 items-center justify-center text-[12px] text-slate-400 py-8">
                            No bookings to chart yet
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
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
                                    formatter={(value) => <span className="text-[11.5px] text-slate-500">{value}</span>}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            <BookingList onBookingChanged={handleBookingChanged} />
        </div>
    );
}