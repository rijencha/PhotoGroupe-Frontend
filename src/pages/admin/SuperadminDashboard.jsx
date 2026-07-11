import React, { useState, useEffect, useMemo } from 'react';
import {
    HiOutlineCash,
    HiOutlineCalendar,
    HiOutlineCamera,
    HiOutlineShieldCheck,
    HiOutlineDownload,
    HiOutlineFlag,
    HiOutlineChartPie,
    HiOutlineTrendingUp,
    HiOutlineExternalLink,
    HiOutlineClock,
} from 'react-icons/hi';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar,
} from 'recharts';
import adminService from '../../services/adminService';
import { getBookingsGroupedByEventType, getRevenueSummary,
    getRevenueList } from '../../services/admin';

// ─── Formatting helpers ─────────────────────────────────────────────────────
const money = (n) => `Rs ${(n ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const moneyShort = (n) => {
    if (n >= 100000) return `Rs ${(n / 100000).toFixed(1)}L`; // lakhs
    if (n >= 1000) return `Rs ${(n / 1000).toFixed(0)}k`;
    return `Rs ${n}`;
};
const breakdownLabel = (type) => type ? type.charAt(0) + type.slice(1).toLowerCase() : 'Other';

// ─── Range → months mapping ─────────────────────────────────────────────────
const RANGE_OPTIONS = [
    { key: '12M', label: '12M', months: 12 },
    { key: '6M',  label: '6M',  months: 6  },
    { key: '30D', label: '30D', months: 1  },
];

const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// ─── Real revenue series builder — always returns the FULL range, zero-filled ──
function buildRevenueSeriesFromList(list, rangeKey) {
    const now = new Date();
    let cutoff;
    let bucketBy; // 'day' | 'month'

    if (rangeKey === '30D') {
        cutoff = new Date(now);
        cutoff.setDate(cutoff.getDate() - 30);
        bucketBy = 'day';
    } else {
        const monthsBack = rangeKey === '6M' ? 6 : 12;
        cutoff = new Date(now.getFullYear(), now.getMonth() - (monthsBack - 1), 1);
        bucketBy = 'month';
    }

    const buckets = new Map();

    // ── Pre-fill every period in the range with zero, so the chart always
    //    shows the FULL 12M/6M/30D span, even where there's no data yet ──
    if (bucketBy === 'day') {
        for (let d = new Date(cutoff); d <= now; d.setDate(d.getDate() + 1)) {
            const sortKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            const label = `${d.getMonth() + 1}/${d.getDate()}`;
            buckets.set(sortKey, { sortKey, m: label, revenue: 0, commission: 0 });
        }
    } else {
        const monthsBack = rangeKey === '6M' ? 6 : 12;
        const rangeStartYear = new Date(now.getFullYear(), now.getMonth() - (monthsBack - 1), 1).getFullYear();
        const spansMultipleYears = rangeStartYear !== now.getFullYear();

        for (let i = monthsBack - 1; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const sortKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const label = spansMultipleYears
                ? `${MONTH_LABELS[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`
                : MONTH_LABELS[d.getMonth()];
            buckets.set(sortKey, { sortKey, m: label, revenue: 0, commission: 0 });
        }
    }

    // ── Overlay real transaction data onto the pre-filled buckets ──
    if (list && list.length > 0) {
        list
            .filter((item) => item.createdAt && new Date(item.createdAt) >= cutoff)
            .forEach((item) => {
                const d = new Date(item.createdAt);

                const sortKey = bucketBy === 'day'
                    ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
                    : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

                const commission = item.adminCommission ?? 0;
                const photographerAmount = item.photographerAmount ?? 0;
                const revenue = commission + photographerAmount;

                const bucket = buckets.get(sortKey);
                if (bucket) {
                    bucket.revenue += revenue;
                    bucket.commission += commission;
                }
            });
    }

    // Sort chronologically ascending (oldest → newest) so the x-axis reads left-to-right correctly
    return Array.from(buckets.values()).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
}

// ─── Trend badge ─────────────────────────────────────────────────────────────
const TrendBadge = ({ value, up = true }) => (
    <span className={`inline-flex items-center gap-1 text-xs font-medium ${up ? 'text-emerald-600' : 'text-rose-500'}`}>
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            {up
                ? <path strokeLinecap="round" strokeLinejoin="round" d="M7 17l9.2-9.2M17 17V7H7" />
                : <path strokeLinecap="round" strokeLinejoin="round" d="M17 7l-9.2 9.2M7 7v10h10" />}
        </svg>
        {value}
    </span>
);

// ─── Stat Card (matches Dashboard.jsx StatCard exactly) ────────────────────
const StatCard = ({ icon: Icon, iconBg, iconColor, label, value, trend, trendUp, sub, loading }) => (
    <div className="bg-white border border-slate-100 rounded-2xl p-5 flex items-start justify-between gap-3 hover:border-slate-200 hover:shadow-sm transition-all">
        <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                {label}
            </p>
            {loading ? (
                <div className="h-8 w-24 bg-slate-100 animate-pulse rounded-md mb-2" />
            ) : (
                <p className="text-2xl font-semibold text-slate-800 leading-tight mb-2">
                    {value}
                </p>
            )}
            {loading ? (
                <div className="h-4 w-32 bg-slate-100 animate-pulse rounded-md" />
            ) : (
                <div className="flex items-center gap-1.5">
                    <TrendBadge value={trend} up={trendUp} />
                    <span className="text-slate-400 text-xs font-normal ml-0.5">{sub}</span>
                </div>
            )}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
    </div>
);

// ─── Range toggle ────────────────────────────────────────────────────────────
const RangeToggle = ({ value, onChange }) => (
    <div className="inline-flex items-center bg-slate-100 rounded-lg p-1">
        {RANGE_OPTIONS.map((opt) => (
            <button
                key={opt.key}
                onClick={() => onChange(opt.key)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    value === opt.key
                        ? 'bg-white text-slate-800 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                }`}
            >
                {opt.label}
            </button>
        ))}
    </div>
);

// ─── Custom chart tooltip ───────────────────────────────────────────────────
const RevenueTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 shadow-lg text-xs">
            <p className="font-semibold text-slate-700 mb-1.5">{label}</p>
            {payload.map((p) => (
                <div key={p.dataKey} className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-1.5 text-slate-500">
                        <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
                        {p.dataKey === 'revenue' ? 'Revenue' : 'Commission'}
                    </span>
                    <span className="font-semibold text-slate-700">{money(p.value)}</span>
                </div>
            ))}
        </div>
    );
};

// ─── Commission Revenue chart ───────────────────────────────────────────────
const CommissionRevenueChart = ({ data, range, onRangeChange, loading }) => (
    <div className="bg-white border border-slate-100 rounded-2xl p-5">
        <div className="flex items-start justify-between mb-1">
            <div>
                <h3 className="text-sm font-semibold text-slate-800">Commission Revenue</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                    Monthly booking &amp; workshop revenue — excludes ads (boost/banner)
                </p>
            </div>
            <RangeToggle value={range} onChange={onRangeChange} />
        </div>

        <div className="h-64 mt-4">
            {loading ? (
                <div className="w-full h-full bg-slate-50 animate-pulse rounded-xl" />
            ) : (
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                        <defs>
                            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#0f172a" stopOpacity={0.08} />
                                <stop offset="100%" stopColor="#0f172a" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="commissionFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#10b981" stopOpacity={0.25} />
                                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis
                            dataKey="m"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 11, fill: '#94a3b8' }}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 11, fill: '#94a3b8' }}
                            tickFormatter={moneyShort}
                            width={48}
                        />
                        <Tooltip content={<RevenueTooltip />} />
                        <Area
                            type="monotone"
                            dataKey="revenue"
                            stroke="#0f172a"
                            strokeWidth={2}
                            fill="url(#revenueFill)"
                        />
                        <Area
                            type="monotone"
                            dataKey="commission"
                            stroke="#10b981"
                            strokeWidth={2}
                            fill="url(#commissionFill)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            )}
        </div>
    </div>
);

// ─── Active Reports panel ────────────────────────────────────────────────────
const REPORT_STATUS_STYLE = {
    OPEN:          'bg-rose-50 text-rose-600',
    INVESTIGATING: 'bg-sky-50 text-sky-600',
    RESOLVED:      'bg-emerald-50 text-emerald-600',
};

const ReportRow = ({ report }) => (
    <div className="flex items-start justify-between gap-3 py-3 border-b border-slate-50 last:border-b-0">
        <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-[11px] font-semibold text-slate-500 shrink-0">
                {report.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
            </div>
            <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                    <p className="text-xs font-semibold text-slate-700 truncate">{report.name}</p>
                    <span className="text-[10px] text-slate-300 font-mono shrink-0">{report.refId}</span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5 truncate">{report.reason}</p>
            </div>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${REPORT_STATUS_STYLE[report.status]}`}>
                {report.status.charAt(0) + report.status.slice(1).toLowerCase()}
            </span>
            <span className="flex items-center gap-1 text-[10px] text-slate-300">
                <HiOutlineClock className="w-3 h-3" /> {report.timeAgo}
            </span>
        </div>
    </div>
);

const ActiveReportsPanel = ({ reports, totalCount, loading }) => (
    <div className="bg-white border border-slate-100 rounded-2xl p-5 h-full flex flex-col">
        <div className="flex items-center gap-2 mb-1">
            <HiOutlineFlag className="w-4 h-4 text-rose-500" />
            <h3 className="text-sm font-semibold text-slate-800">Active Reports</h3>
        </div>
        <p className="text-xs text-slate-400 mb-2">
            Flagged by users or automated systems
        </p>

        <div className="flex-1 overflow-y-auto -mx-1 px-1">
            {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-2.5 py-3 border-b border-slate-50 last:border-b-0">
                        <div className="w-7 h-7 rounded-full bg-slate-100 animate-pulse shrink-0" />
                        <div className="flex-1 space-y-1.5">
                            <div className="h-3 w-2/3 bg-slate-100 animate-pulse rounded" />
                            <div className="h-2.5 w-1/2 bg-slate-100 animate-pulse rounded" />
                        </div>
                    </div>
                ))
            ) : reports.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No active reports.</p>
            ) : (
                reports.map((r) => <ReportRow key={r.id} report={r} />)
            )}
        </div>

        <button className="mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-700 transition-colors py-2">
            View all {totalCount} reports <HiOutlineExternalLink className="w-3.5 h-3.5" />
        </button>
    </div>
);

// ─── Booking Categories donut ────────────────────────────────────────────────
const DONUT_COLORS = ['#0ea5e9', '#8b5cf6', '#0f172a', '#94a3b8', '#f59e0b', '#10b981'];

const BookingCategoriesChart = ({ data, loading }) => {
    const total = useMemo(() => data.reduce((s, d) => s + d.value, 0), [data]);

    return (
        <div className="bg-white border border-slate-100 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-1">
                <HiOutlineChartPie className="w-4 h-4 text-violet-500" />
                <h3 className="text-sm font-semibold text-slate-800">Booking Categories</h3>
            </div>
            <p className="text-xs text-slate-400 mb-4">Volume distribution by niche</p>

            {loading ? (
                <div className="h-40 flex items-center justify-center">
                    <div className="w-32 h-32 rounded-full border-8 border-slate-100 animate-pulse" />
                </div>
            ) : data.length === 0 ? (
                <div className="h-40 flex items-center justify-center">
                    <p className="text-xs text-slate-400">No completed bookings yet.</p>
                </div>
            ) : (
                <>
                    <div className="h-40 relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={48}
                                    outerRadius={68}
                                    paddingAngle={3}
                                    stroke="none"
                                >
                                    {data.map((entry, i) => (
                                        <Cell key={entry.name} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value, name, props) => [
                                        `${value}% (${props.payload.count ?? ''} bookings)`,
                                        name,
                                    ]}
                                    contentStyle={{ fontSize: 12, borderRadius: 10 }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-lg font-semibold text-slate-800">{total}%</span>
                            <span className="text-[10px] text-slate-400">tracked</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-4">
                        {data.map((entry, i) => (
                            <div key={entry.name} className="flex items-center gap-1.5 text-xs">
                                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                                <span className="text-slate-500 truncate">{entry.name}</span>
                                <span className="ml-auto font-semibold text-slate-700">{entry.value}%</span>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

// ─── Platform Growth bar chart ──────────────────────────────────────────────
const GrowthTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 shadow-lg text-xs">
            <p className="font-semibold text-slate-700 mb-1.5">{label}</p>
            {payload.map((p) => (
                <div key={p.dataKey} className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-1.5 text-slate-500">
                        <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
                        {p.dataKey === 'users' ? 'Users' : 'Photographers'}
                    </span>
                    <span className="font-semibold text-slate-700">{p.value.toLocaleString()}</span>
                </div>
            ))}
        </div>
    );
};

const PlatformGrowthChart = ({ data, loading }) => (
    <div className="bg-white border border-slate-100 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-1">
            <HiOutlineTrendingUp className="w-4 h-4 text-sky-500" />
            <h3 className="text-sm font-semibold text-slate-800">Platform Growth</h3>
        </div>
        <p className="text-xs text-slate-400 mb-4">New registered users over last 6 months</p>

        <div className="h-48">
            {loading ? (
                <div className="w-full h-full bg-slate-50 animate-pulse rounded-xl" />
            ) : (
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barGap={4}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} width={40} />
                        <Tooltip content={<GrowthTooltip />} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
                        <Bar dataKey="users" fill="#0ea5e9" radius={[4, 4, 0, 0]} maxBarSize={18} />
                        <Bar dataKey="photographers" fill="#8b5cf6" radius={[4, 4, 0, 0]} maxBarSize={18} />
                    </BarChart>
                </ResponsiveContainer>
            )}
        </div>
    </div>
);

// ─── Mock / fallback data builders (only used for Platform Growth, which has no real endpoint yet) ─────────
function buildMockMonthlySeries(baseValue, months) {
    const now = new Date();
    const points = [];
    for (let i = months - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const progress = 1 - i / months;
        const wave = Math.sin(progress * Math.PI) * 0.35 + 0.65;
        const revenue = Math.round(baseValue * (wave / months) * 1.15);
        points.push({ m: MONTH_LABELS[d.getMonth()], revenue });
    }
    return points;
}

function buildGrowth(stats) {
    return buildMockMonthlySeries(stats.totalUsers * 40, 6).map((p, i) => ({
        m: p.m,
        users: Math.round((stats.totalUsers || 0) * ((i + 1) / 6) * 0.18),
        photographers: Math.round((stats.totalPhotographers || 0) * ((i + 1) / 6) * 0.18),
    }));
}

function buildReports(stats) {
    return [
        { id: 1, name: 'Alex Mercer',  refId: 'RSP-9623', reason: 'No show (Photographer)', status: 'OPEN',          timeAgo: '2h ago' },
        { id: 2, name: 'Sarah Jenkins',refId: 'RSP-9636', reason: 'Inappropriate messages',  status: 'INVESTIGATING', timeAgo: '5h ago' },
        { id: 3, name: 'Michael Chen', refId: 'RSP-9612', reason: 'Payment dispute',         status: 'RESOLVED',      timeAgo: '1d ago' },
        { id: 4, name: 'Emma Watson',  refId: 'RSP-9658', reason: 'Photos not delivered',    status: 'OPEN',          timeAgo: '1d ago' },
    ];
}

// ─── CSV export ──────────────────────────────────────────────────────────────
function exportRevenueCSV(revenueSeries) {
    const rows = [['Month', 'Revenue', 'Commission'], ...revenueSeries.map(r => [r.m, r.revenue, r.commission])];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'commission-revenue.csv';
    a.click();
    URL.revokeObjectURL(url);
}

// ─── Main Dashboard ──────────────────────────────────────────────────────────
const SuperadminDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [categories, setCategories] = useState([]);
    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [revenueList, setRevenueList] = useState([]);
    const [revenueLoading, setRevenueLoading] = useState(true);
    const [range, setRange] = useState('12M');
    const [stats, setStats] = useState({
        netCommission: 0,
        totalBookings: 0,
        activePhotographers: 0,
        pendingVerification: 0,
        totalUsers: 0,
        totalPhotographers: 0,
        commissionRate: 0.12,
        photographerPayout: 0,
        revenueBreakdown: [],
        periodStart: null,
        periodEnd: null,
    });

    useEffect(() => {
        let cancelled = false;
        adminService()
            .then((data) => {
                if (cancelled) return;
                setStats((prev) => ({ ...prev, ...data }));
            })
            .catch((err) => {
                if (cancelled) return;
                console.error('Superadmin dashboard fetch error:', err);
                setError('Failed to load dashboard data. Please try again.');
            })
            .finally(() => !cancelled && setLoading(false));
        return () => { cancelled = true; };
    }, []);

    useEffect(() => {
        let cancelled = false;
        setCategoriesLoading(true);

        getBookingsGroupedByEventType('COMPLETED') // pass null/undefined for all statuses
        .then((data) => {
            if (cancelled) return;

            const total = data.reduce((sum, d) => sum + (d.bookingCount ?? 0), 0);

            // Sort all event types by count, descending
            const sorted = [...data].sort((a, b) => (b.bookingCount ?? 0) - (a.bookingCount ?? 0));

            // Take top 5
            const top5 = sorted.slice(0, 5);
            const rest = sorted.slice(5);

            const chartData = top5.map((d) => ({
                name: d.eventTypeName,
                value: total === 0 ? 0 : Math.round((d.bookingCount / total) * 1000) / 10,
                count: d.bookingCount,
            }));

            // Group anything beyond top 5 into "Other"
            if (rest.length > 0) {
                const otherCount = rest.reduce((sum, d) => sum + (d.bookingCount ?? 0), 0);
                if (otherCount > 0) {
                    chartData.push({
                        name: 'Other',
                        value: total === 0 ? 0 : Math.round((otherCount / total) * 1000) / 10,
                        count: otherCount,
                    });
                }
            }

            setCategories(chartData);
        })
        .catch((err) => {
            if (cancelled) return;
            console.error('Event type breakdown fetch error:', err);
            setCategories([]);
        })
        .finally(() => !cancelled && setCategoriesLoading(false));

        return () => { cancelled = true; };
    }, []);

    useEffect(() => {
        let cancelled = false;
        getRevenueSummary()
            .then((data) => {
                if (cancelled) return;

                const breakdown = data.breakdown ?? [];
                const bookingRow = breakdown.find(b => b.sourceType === 'BOOKING');
                const workshopRow = breakdown.find(b => b.sourceType === 'WORKSHOP');

                const bookingAndWorkshopCount = (bookingRow?.count ?? 0) + (workshopRow?.count ?? 0);
                const bookingAndWorkshopRevenue = (bookingRow?.totalRevenue ?? 0) + (workshopRow?.totalRevenue ?? 0);
                const bookingAndWorkshopCommission = (bookingRow?.adminCommission ?? 0) + (workshopRow?.adminCommission ?? 0);

                setStats((prev) => ({
                    ...prev,
                    netCommission: data.totalAdminCommission ?? prev.netCommission,
                    grossRevenue: data.totalRevenue ?? prev.grossRevenue,
                    totalBookings: bookingAndWorkshopCount,
                    bookingWorkshopRevenue: bookingAndWorkshopRevenue,
                    bookingWorkshopCommission: bookingAndWorkshopCommission,
                    photographerPayout: data.totalPhotographerPayout ?? 0,
                    revenueBreakdown: breakdown,
                    periodStart: data.periodStart ?? prev.periodStart,
                    periodEnd: data.periodEnd ?? prev.periodEnd,
                }));
            })
            .catch((err) => {
                console.error('Revenue summary fetch error:', err);
            });
        return () => { cancelled = true; };
    }, []);

    useEffect(() => {
        let cancelled = false;
        setRevenueLoading(true);
        getRevenueList()
            .then((data) => {
                if (cancelled) return;
                setRevenueList(Array.isArray(data) ? data : (data.items ?? []));
            })
            .catch((err) => {
                if (cancelled) return;
                console.error('Revenue list fetch error:', err);
                setRevenueList([]);
            })
            .finally(() => !cancelled && setRevenueLoading(false));
        return () => { cancelled = true; };
    }, []);

    const months = RANGE_OPTIONS.find(o => o.key === range)?.months ?? 12;

    // Only booking + workshop transactions — excludes BOOST/BANNER (100% platform ad revenue)
    const bookingWorkshopList = useMemo(
        () => revenueList.filter((item) => item.sourceType === 'BOOKING' || item.sourceType === 'WORKSHOP'),
        [revenueList]
    );

    // Always the full, zero-filled 12M/6M/30D range overlaid with real data
    const revenueSeries = useMemo(
        () => buildRevenueSeriesFromList(bookingWorkshopList, range),
        [bookingWorkshopList, range]
    );

    const growth = useMemo(() => buildGrowth(stats), [stats]);
    const reports = useMemo(() => buildReports(stats), [stats]);

    const sourceBreakdown = useMemo(() => {
        const list = stats.revenueBreakdown ?? [];
        const total = list.reduce((s, b) => s + (b.totalRevenue ?? 0), 0);
        return list
            .map((b) => ({
                name: breakdownLabel(b.sourceType),
                value: total === 0 ? 0 : Math.round((b.totalRevenue / total) * 1000) / 10,
                count: b.count,
                revenue: b.totalRevenue,
            }))
            .sort((a, b) => b.value - a.value);
    }, [stats.revenueBreakdown]);

    const displayDateRange = useMemo(() => {
        const now = new Date();
        let start;

        if (range === '30D') {
            start = new Date(now);
            start.setDate(start.getDate() - 30);
        } else {
            const monthsBack = range === '6M' ? 6 : 12;
            start = new Date(now.getFullYear(), now.getMonth() - (monthsBack - 1), 1);
        }

        const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        return `${fmt(start)} – ${fmt(now)}`;
    }, [range]);

    const statCards = [
        { icon: HiOutlineCash,         iconBg: 'bg-emerald-50', iconColor: 'text-emerald-600', label: 'Platform Revenue',       value: money(stats.netCommission),                         trend: '+18.2%',      trendUp: true,  sub: 'vs last year' },
        { icon: HiOutlineCalendar,     iconBg: 'bg-sky-50',     iconColor: 'text-sky-600',     label: 'Total Bookings',       value: (stats.totalBookings ?? 0).toLocaleString(),        trend: '+12.5%',      trendUp: true,  sub: 'vs last year' },
        { icon: HiOutlineCamera,       iconBg: 'bg-violet-50',  iconColor: 'text-violet-600',  label: 'Active Photographers', value: (stats.activePhotographers ?? 0).toLocaleString(),  trend: '+8.3%',       trendUp: true,  sub: 'this month'   },
        { icon: HiOutlineShieldCheck,  iconBg: 'bg-amber-50',   iconColor: 'text-amber-600',   label: 'Pending Verifications',value: (stats.pendingVerification ?? 0).toLocaleString(),  trend: 'Needs review',trendUp: false, sub: 'within 48h'   },
        { icon: HiOutlineTrendingUp,   iconBg: 'bg-indigo-50',  iconColor: 'text-indigo-600',  label: 'Total Revenue',        value: money(stats.grossRevenue),                          trend: `${stats.totalBookings ?? 0} transactions`, trendUp: true, sub: 'all-time gross' },
        { icon: HiOutlineCash,         iconBg: 'bg-teal-50',    iconColor: 'text-teal-600',    label: 'Photographer Payout',  value: money(stats.photographerPayout),                    trend: stats.grossRevenue ? `${Math.round((stats.photographerPayout / stats.grossRevenue) * 100)}% of revenue` : '—', trendUp: true, sub: 'paid to photographers' },
        { icon: HiOutlineCash,         iconBg: 'bg-rose-50',    iconColor: 'text-rose-600',    label: 'Booking+Workshop Commission', value: money(stats.bookingWorkshopCommission),      trend: money(stats.bookingWorkshopRevenue), trendUp: true, sub: 'of combined revenue' },
    ];

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-700">Platform Overview</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Financial and operational performance for {displayDateRange}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <RangeToggle value={range} onChange={setRange} />
                    <button
                        onClick={() => exportRevenueCSV(revenueSeries)}
                        className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors"
                    >
                        <HiOutlineDownload className="w-3.5 h-3.5" />
                        Export CSV
                    </button>
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-3 px-4 py-3 bg-rose-50 border border-rose-100 rounded-xl text-sm text-rose-600">
                    <HiOutlineFlag className="w-4 h-4 flex-shrink-0" />
                    {error}
                </div>
            )}

            {/* Stat cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((c, i) => (
                    <StatCard key={i} {...c} loading={loading} />
                ))}
            </div>

            {/* Revenue + Reports */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2">
                    <CommissionRevenueChart
                        data={revenueSeries}
                        range={range}
                        onRangeChange={setRange}
                        loading={loading || revenueLoading}
                    />
                </div>
                <ActiveReportsPanel reports={reports} totalCount={24} loading={loading} />
            </div>

            {/* Categories + Growth */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <BookingCategoriesChart data={categories} loading={loading || categoriesLoading} />
                <div className="lg:col-span-2">
                    <PlatformGrowthChart data={growth} loading={loading} />
                </div>
            </div>

        </div>
    );
};

export default SuperadminDashboard;