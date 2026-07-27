import { useEffect, useState, useMemo, useCallback } from "react";
import {
    PieChart,
    Pie,
    Cell,
    Tooltip as RTooltip,
    ResponsiveContainer,
    Legend,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
} from "recharts";
import {
    CalendarClock,
    PlayCircle,
    CheckCircle2,
    XCircle,
    FileEdit,
    Rocket,
    Tag,
    Users,
    TrendingUp,
    RefreshCw,
    Loader2,
} from "lucide-react";
import { adminGetWorkshops } from "../../../services/adminWorkshopService";
import WorkshopList from "../../../components/admin/bookandworkshop/WorkshopList";
import WorkshopDetail from "../../../components/admin/bookandworkshop/WorkshopDetail";

// ─── Status → visual identity, with sane fallbacks for unknown statuses ────

const STATUS_META = {
    UPCOMING:  { color: "#0ea5e9", bg: "bg-sky-50",     text: "text-sky-600",     icon: CalendarClock },
    ONGOING:   { color: "#8b5cf6", bg: "bg-violet-50",  text: "text-violet-600",  icon: PlayCircle },
    PUBLISHED: { color: "#10b981", bg: "bg-emerald-50", text: "text-emerald-600", icon: Rocket },
    COMPLETED: { color: "#10b981", bg: "bg-emerald-50", text: "text-emerald-600", icon: CheckCircle2 },
    CANCELLED: { color: "#f43f5e", bg: "bg-rose-50",    text: "text-rose-600",    icon: XCircle },
    DRAFT:     { color: "#94a3b8", bg: "bg-slate-100",  text: "text-slate-500",   icon: FileEdit },
};

const FALLBACK_PALETTE = ["#f59e0b", "#06b6d4", "#ec4899", "#84cc16", "#6366f1"];

function metaFor(status, indexIfUnknown) {
    if (STATUS_META[status]) return STATUS_META[status];
    const color = FALLBACK_PALETTE[indexIfUnknown % FALLBACK_PALETTE.length];
    return { color, bg: "bg-slate-100", text: "text-slate-500", icon: Tag };
}

function titleCase(s) {
    if (!s) return s;
    return s.charAt(0) + s.slice(1).toLowerCase();
}

// ─── Small presentational pieces ───────────────────────────────────────────

const HeroStat = ({ label, value, sub }) => (
    <div className="flex flex-col">
        <span className="text-[11px] font-medium uppercase tracking-widest text-white/70">{label}</span>
        <span className="text-2xl font-bold text-white leading-tight mt-1">{value}</span>
        {sub && <span className="text-[11.5px] text-white/60 mt-0.5">{sub}</span>}
    </div>
);

const StatusCard = ({ status, count, total, meta }) => {
    const Icon = meta.icon;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return (
        <div className="bg-white border border-slate-100 rounded-2xl p-5 hover:border-slate-200 hover:shadow-sm transition-all">
            <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${meta.bg}`}>
                    <Icon className={`w-4.5 h-4.5 ${meta.text}`} size={18} />
                </div>
                <span className="text-[11px] font-semibold text-slate-400">{pct}%</span>
            </div>
            <p className="text-2xl font-semibold text-slate-800">{count}</p>
            <p className="text-[12px] font-medium text-slate-400 mt-0.5">{titleCase(status)}</p>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: meta.color }}
                />
            </div>
        </div>
    );
};

function CustomPieTooltip({ active, payload }) {
    if (!active || !payload?.length) return null;
    const p = payload[0];
    return (
        <div className="rounded-xl border border-slate-100 bg-white px-3.5 py-2.5 shadow-md">
            <div className="flex items-center gap-2 text-xs">
                <span className="inline-block h-2 w-2 rounded-full" style={{ background: p.payload.fill }} />
                <span className="text-slate-700 font-medium">{p.name}</span>
                <span className="font-mono text-slate-500">{p.value}</span>
            </div>
        </div>
    );
}

// ─── Main page ──────────────────────────────────────────────────────────────

export default function WorkshopManagement() {
    const [workshops, setWorkshops] = useState([]);
    const [totalElements, setTotalElements] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedWorkshopId, setSelectedWorkshopId] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    // Pulls a wide page for overview stats. Point this at a dedicated
    // stats/count endpoint instead once workshop volume grows past ~500.
    const loadOverview = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await adminGetWorkshops(0, 500, "workshopDate");
            const list = Array.isArray(data) ? data : data?.content ?? [];
            setWorkshops(list);
            setTotalElements(data?.totalElements ?? list.length);
        } catch (err) {
            setError(err?.message || "Could not load overview data.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadOverview();
    }, [loadOverview, refreshKey]);

    // Fully dynamic — discovers whatever statuses exist in the actual data,
    // instead of assuming a fixed enum (UPCOMING, COMPLETED, CANCELLED, etc.)
    const statusCounts = useMemo(() => {
        const counts = {};
        for (const ws of workshops) {
            const status = ws.status || "UNKNOWN";
            counts[status] = (counts[status] || 0) + 1;
        }
        return counts;
    }, [workshops]);

    const statusEntries = useMemo(
        () => Object.entries(statusCounts).sort((a, b) => b[1] - a[1]),
        [statusCounts]
    );

    const pieData = useMemo(
        () =>
            statusEntries.map(([status, count], i) => ({
                name: titleCase(status),
                value: count,
                fill: metaFor(status, i).color,
            })),
        [statusEntries]
    );

    const barData = useMemo(
        () =>
            statusEntries.map(([status, count], i) => ({
                status: titleCase(status),
                count,
                fill: metaFor(status, i).color,
            })),
        [statusEntries]
    );

    const totals = useMemo(() => {
        const totalSeats = workshops.reduce((sum, w) => sum + (w.totalSeats ?? 0), 0);
        const seatsBooked = workshops.reduce(
            (sum, w) => sum + ((w.totalSeats ?? 0) - (w.seatsAvailable ?? 0)),
            0
        );
        const revenue = workshops.reduce(
            (sum, w) => sum + ((w.totalSeats ?? 0) - (w.seatsAvailable ?? 0)) * (w.price ?? 0),
            0
        );
        const fillRate = totalSeats > 0 ? Math.round((seatsBooked / totalSeats) * 100) : 0;
        return { totalSeats, seatsBooked, revenue, fillRate };
    }, [workshops]);

    const handleSelectWorkshop = (id) => {
        setSelectedWorkshopId((prev) => (prev === id ? null : id));
    };

    const handleChanged = () => {
        setRefreshKey((k) => k + 1);
    };

    return (
        <div className="w-full px-6 py-6 flex flex-col gap-6">

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-800">Workshop management</h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Live overview of all workshops and their bookings.
                    </p>
                </div>
                <button
                    onClick={handleChanged}
                    disabled={loading}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                    {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                    Refresh
                </button>
            </div>

            {error && (
                <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 border border-rose-100">
                    {error}
                </div>
            )}

            {/* ── Hero summary band ─────────────────────────────────────── */}
            <div className="rounded-2xl bg-gradient-to-br from-sky-600 via-sky-600 to-violet-600 px-6 py-6 shadow-sm">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                    <HeroStat label="Total workshops" value={loading ? "—" : totalElements} />
                    <HeroStat
                        label="Seats booked"
                        value={loading ? "—" : `${totals.seatsBooked}/${totals.totalSeats}`}
                        sub={loading ? undefined : `${totals.fillRate}% fill rate`}
                    />
                    <HeroStat
                        label="Est. revenue"
                        value={loading ? "—" : `NPR ${totals.revenue.toLocaleString()}`}
                        sub="from booked seats"
                    />
                    <HeroStat
                        label="Distinct statuses"
                        value={loading ? "—" : statusEntries.length}
                    />
                </div>
            </div>

            {/* ── Dynamic per-status stat cards ─────────────────────────── */}
            {loading ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-[126px] rounded-2xl border border-slate-100 bg-slate-50 animate-pulse" />
                    ))}
                </div>
            ) : statusEntries.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-10 text-center text-sm text-slate-400">
                    No workshops yet — stats will appear here once some exist.
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
                    {statusEntries.map(([status, count], i) => (
                        <StatusCard
                            key={status}
                            status={status}
                            count={count}
                            total={totalElements}
                            meta={metaFor(status, i)}
                        />
                    ))}
                </div>
            )}

            {/* ── Charts ─────────────────────────────────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4">
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 text-sm font-semibold text-slate-800">Workshops by status</h2>
                    <div className="h-64 w-full">
                        {loading ? (
                            <div className="flex h-full items-center justify-center text-sm text-slate-400">
                                Loading chart…
                            </div>
                        ) : barData.length === 0 ? (
                            <div className="flex h-full items-center justify-center text-sm text-slate-400">
                                No data to show yet.
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={barData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="status" tick={{ fontSize: 12, fill: "#64748b" }} />
                                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                                    <RTooltip
                                        contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }}
                                    />
                                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                                        {barData.map((entry, i) => (
                                            <Cell key={i} fill={entry.fill} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm flex flex-col">
                    <h2 className="mb-1 text-sm font-semibold text-slate-800">Status share</h2>
                    {loading ? (
                        <div className="flex flex-1 items-center justify-center py-10">
                            <div className="h-32 w-32 rounded-full bg-slate-100 animate-pulse" />
                        </div>
                    ) : pieData.length === 0 ? (
                        <div className="flex flex-1 items-center justify-center text-sm text-slate-400 py-10">
                            No data yet
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={240}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={50}
                                    outerRadius={80}
                                    paddingAngle={2}
                                >
                                    {pieData.map((entry, i) => (
                                        <Cell key={i} fill={entry.fill} />
                                    ))}
                                </Pie>
                                <RTooltip content={<CustomPieTooltip />} />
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

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
                <div className="max-h-[calc(100vh-8rem)] overflow-y-auto scrollbar-hide pr-1 -mr-1 scroll-smooth">
                    <WorkshopList
                        selectedWorkshopId={selectedWorkshopId}
                        onSelectWorkshop={handleSelectWorkshop}
                        refreshKey={refreshKey}
                    />
                </div>
                <div className="lg:sticky lg:top-6 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto scrollbar-hide">
                    <WorkshopDetail workshopId={selectedWorkshopId} onChanged={handleChanged} />
                </div>
            </div>
        </div>
    );
}