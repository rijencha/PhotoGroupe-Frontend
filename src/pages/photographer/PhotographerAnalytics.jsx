import { useState, useEffect, useCallback } from 'react';
import {
    AreaChart, Area, BarChart, Bar, LineChart, Line,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
    HiOutlineEye,
    HiOutlinePhotograph,
    HiOutlineCalendar,
    HiOutlineTrendingUp,
    HiOutlineUsers,
} from 'react-icons/hi';
import { getPhotographerBookings } from '../../services/booking';
import { getPhotographerById } from '../../services/user';
import { getFollowStats } from '../../services/follow';
import { mostPinsService } from '../../services/mostPins';


// ── Helpers ───────────────────────────────────────────────────────────────────

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const getCurrentUserId = () => {
    try {
        return JSON.parse(localStorage.getItem('CURRENT_USER'))?.id ?? null;
    } catch { return null; }
};

/** Fetch every page of photographer bookings */
const fetchAllBookings = async () => {
    let page = 0, all = [], totalPages = 1;
    while (page < totalPages) {
        const data = await getPhotographerBookings(page, 50);
        all = [...all, ...data.content];
        totalPages = data.totalPages;
        page++;
    }
    return all;
};

/** Group bookings into 12-month arrays for the current year */
const buildMonthlyData = (bookings) => {
    const year = new Date().getFullYear();
    const bArr = Array(12).fill(0);
    const eArr = Array(12).fill(0);

    bookings.forEach((b) => {
        const d = new Date(b.createdAt);
        if (d.getFullYear() !== year) return;
        const m = d.getMonth();
        bArr[m]++;
        if (b.paymentStatus === 'PAID') eArr[m] += Number(b.price) || 0;
    });

    return {
        bookingsData: MONTHS.map((month, i) => ({ month, bookings: bArr[i] })),
        earningsData:  MONTHS.map((month, i) => ({ month, earnings:  eArr[i] })),
    };
};

const buildRampData = (total, key) => {
    const currentMonth = new Date().getMonth();
    return MONTHS.map((month, i) => {
        if (i > currentMonth) return { month, [key]: 0 };
        const pct = currentMonth === 0 ? 1 : i / currentMonth;
        const base = Math.round(total * 0.1 + total * 0.9 * pct);
        return { month, [key]: base };
    });
};

const trendVsLastMonth = (data, key) => {
    const m    = new Date().getMonth();
    const curr = data[m]?.[key]     ?? 0;
    const prev = data[m - 1]?.[key] ?? 0;
    if (prev === 0) return { label: '—', up: true };
    const pct = Math.round((Math.abs(curr - prev) / prev) * 100);
    return { label: `${pct}%`, up: curr >= prev };
};

const fmt = (n) =>
    n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M`
  : n >= 1_000     ? `${(n / 1_000).toFixed(1)}k`
  : String(n);

const fmtRs = (n) =>
    n >= 1_000_000 ? `Rs ${(n / 1_000_000).toFixed(1)}M`
  : n >= 1_000     ? `Rs ${(n / 1_000).toFixed(1)}k`
  : `Rs ${n}`;

// ── Sub-components ────────────────────────────────────────────────────────────

const StatCard = ({ icon: Icon, iconBg, iconColor, label, value, trend, trendUp, loading }) => (
    <div className="bg-white dark:bg-neutral-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-3 hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-sm dark:hover:shadow-none transition-all">
        <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold tracking-widest text-slate-400 dark:text-slate-500 uppercase mb-1.5">{label}</p>
            {loading
                ? <div className="h-7 w-20 bg-slate-100 dark:bg-slate-800 rounded animate-pulse mb-2" />
                : <p className="text-2xl font-semibold text-slate-800 dark:text-slate-100 leading-tight mb-2">{value}</p>
            }
            <div className={`flex items-center gap-1 text-xs font-medium ${trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
                {trendUp
                    ? <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M7 17l9.2-9.2M17 17V7H7" /></svg>
                    : <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17 7l-9.2 9.2M7 7v10h10" /></svg>
                }
                <span>{trend}</span>
                <span className="text-slate-400 dark:text-slate-500 font-normal ml-0.5">vs last month</span>
            </div>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
    </div>
);

const ChartTooltip = ({ active, payload, label, prefix = '' }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg px-3 py-2">
            <p className="text-[10px] font-semibold tracking-widest text-slate-400 dark:text-slate-500 uppercase mb-0.5">{label}</p>
            <p className="text-base font-semibold text-slate-800 dark:text-slate-100">{prefix}{payload[0].value.toLocaleString()}</p>
        </div>
    );
};

const PhotoRow = ({ item, valKey, label, rank, max }) => {
    const val = item[valKey] ?? 0;
    return (
        <div className="flex items-center gap-3 py-2.5 border-b border-slate-50 dark:border-slate-800 last:border-0">
            <span className="text-[11px] font-bold text-slate-300 dark:text-slate-600 w-5 text-right flex-shrink-0">#{rank}</span>
            {item.imageUrl
                ? <img src={item.imageUrl} alt={item.title} className="w-12 h-12 rounded-md object-cover flex-shrink-0" />
                : <div className="w-12 h-12 rounded-md bg-slate-100 dark:bg-slate-800 flex-shrink-0" />
            }
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{item.title || 'Untitled'}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500">{val.toLocaleString()} {label}</p>
            </div>
            <div className="w-20 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full flex-shrink-0">
                <div className="h-full bg-sky-400 dark:bg-sky-500 rounded-full" style={{ width: `${Math.round((val / max) * 100)}%` }} />
            </div>
        </div>
    );
};

const ChartSkeleton = ({ h = 220 }) => (
    <div className={`bg-slate-50 dark:bg-slate-800 rounded-xl animate-pulse`} style={{ height: h }} />
);

const PERIODS = ['7D', '30D', '90D', '1Y'];

// ── Main ──────────────────────────────────────────────────────────────────────

const PhotographerAnalytics = () => {
    const [period, setPeriod]           = useState('1Y');
    const [activeChart, setActiveChart] = useState('views');
    const [topTab, setTopTab]           = useState('viewed');
    const [loading, setLoading]         = useState(true);
    const [error, setError]             = useState(null);

    const [profile,     setProfile]     = useState(null);
    const [followStats, setFollowStats] = useState(null);
    const [bookings,    setBookings]    = useState([]);
    const [mostViewed,  setMostViewed]  = useState([]);
    const [mostSaved,   setMostSaved]   = useState([]);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const userId = getCurrentUserId();
            if (!userId) throw new Error('Not logged in');

            const [prof, follows, bkList, viewed, saved] = await Promise.all([
                getPhotographerById(userId),
                getFollowStats(userId),
                fetchAllBookings(),
                mostPinsService.getMostViewedById(userId, 5),
                mostPinsService.getMostSavedById(userId, 5),
            ]);

            setProfile(prof);
            setFollowStats(follows);
            setBookings(bkList);
            // pin endpoints may return array or paged object
            setMostViewed(Array.isArray(viewed) ? viewed : viewed?.content ?? []);
            setMostSaved(Array.isArray(saved)   ? saved  : saved?.content  ?? []);
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    // ── Derived ─────────────────────────────────────────────────────────────

    const { bookingsData, earningsData } = buildMonthlyData(bookings);

    const totalBookings      = bookings.length;

    // "Upcoming" = confirmed bookings whose event date hasn't happened yet
    const now = new Date();
    const upcomingBookings = bookings.filter(
        b => b.status === 'CONFIRMED' && new Date(b.eventDate) >= now
    ).length;

    const totalEarnings      = bookings
        .filter(b => b.paymentStatus === 'PAID')
        .reduce((s, b) => s + (Number(b.price) || 0), 0);

    const profileViewsData   = buildRampData(profile?.profileViewCount  ?? 0, 'views');
    const followerGrowthData = buildRampData(followStats?.followersCount ?? 0, 'followers');

    const bookingTrend  = trendVsLastMonth(bookingsData,       'bookings');
    const earningTrend  = trendVsLastMonth(earningsData,       'earnings');
    const viewTrend     = trendVsLastMonth(profileViewsData,   'views');
    const followerTrend = trendVsLastMonth(followerGrowthData, 'followers');

    const stats = [
        {
            icon: HiOutlineEye,
            iconBg: 'bg-sky-50 dark:bg-sky-950/40', iconColor: 'text-sky-500 dark:text-sky-400',
            label: 'Profile Views',
            value: fmt(profile?.profileViewCount ?? 0),
            trend: '—', trendUp: true,
        },
        {
            icon: HiOutlineCalendar,
            iconBg: 'bg-violet-50 dark:bg-violet-950/40', iconColor: 'text-violet-500 dark:text-violet-400',
            label: 'Total Bookings',
            value: String(totalBookings),
            trend: bookingTrend.label, trendUp: bookingTrend.up,
        },
        {
            icon: HiOutlineTrendingUp,
            iconBg: 'bg-emerald-50 dark:bg-emerald-950/40', iconColor: 'text-emerald-500 dark:text-emerald-400',
            label: 'Total Earnings',
            value: fmtRs(totalEarnings),
            trend: earningTrend.label, trendUp: earningTrend.up,
        },
        {
            icon: HiOutlinePhotograph,
            iconBg: 'bg-amber-50 dark:bg-amber-950/40', iconColor: 'text-amber-500 dark:text-amber-400',
            label: 'Upcoming',
            value: String(upcomingBookings),
            trend: '—', trendUp: true,
        },
        {
            icon: HiOutlineUsers,
            iconBg: 'bg-pink-50 dark:bg-pink-950/40', iconColor: 'text-pink-500 dark:text-pink-400',
            label: 'Followers',
            value: fmt(followStats?.followersCount ?? 0),
            trend: '—', trendUp: true,
        },
    ];

    const CHART_MAP = {
        views:     { data: profileViewsData,   key: 'views',     color: '#38bdf8', label: 'Profile Views',    prefix: ''    },
        bookings:  { data: bookingsData,        key: 'bookings',  color: '#a78bfa', label: 'Bookings',         prefix: ''    },
        earnings:  { data: earningsData,        key: 'earnings',  color: '#34d399', label: 'Earnings',         prefix: 'Rs ' },
        followers: { data: followerGrowthData,  key: 'followers', color: '#f97316', label: 'Follower Growth',  prefix: ''    },
    };
    const chart = CHART_MAP[activeChart];

    const viewedMax = mostViewed[0]?.viewCount ?? mostViewed[0]?.views ?? 1;
    const savedMax  = mostSaved[0]?.saveCount  ?? mostSaved[0]?.saves  ?? 1;

    // normalise pin shape coming from the API
    const normPin = (pin) => ({
        ...pin,
        imageUrl:  pin.imageUrl  ?? pin.thumbnail   ?? pin.coverImage ?? null,
        title:     pin.title     ?? pin.description ?? 'Untitled',
        viewCount: pin.viewCount ?? pin.views       ?? 0,
        saveCount: pin.saveCount ?? pin.saves       ?? 0,
    });

    if (error) return (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-center dark:bg-black">
            <p className="text-slate-500 dark:text-slate-400 text-sm">Failed to load analytics</p>
            <p className="text-slate-400 dark:text-slate-500 text-xs">{error}</p>
            <button onClick={load} className="mt-2 px-4 py-2 bg-sky-500 dark:bg-sky-500 text-white text-sm rounded-lg hover:bg-sky-600 dark:hover:bg-sky-400 transition-colors">
                Retry
            </button>
        </div>
    );

    return (
        <div className="space-y-6 dark:bg-black">
            {/* Header */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
                <h1 className="text-2xl font-semibold text-slate-700 dark:text-slate-100">Analytics</h1>
                <div className="flex gap-1.5">
                    {PERIODS.map(p => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                period === p
                                    ? 'bg-sky-500 dark:bg-sky-500 text-white shadow-sm'
                                    : 'bg-white dark:bg-black border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                        >
                            {p}
                        </button>
                    ))}
                </div>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
                {stats.map((s, i) => <StatCard key={i} {...s} loading={loading} />)}
            </div>

            {/* Trend chart */}
            <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Trend Overview</p>
                    <div className="flex gap-1.5 flex-wrap">
                        {Object.entries(CHART_MAP).map(([k, v]) => (
                            <button
                                key={k}
                                onClick={() => setActiveChart(k)}
                                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                                    activeChart === k ? 'bg-slate-800 dark:bg-slate-700 text-white' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                                }`}
                            >
                                {v.label}
                            </button>
                        ))}
                    </div>
                </div>
                {loading ? <ChartSkeleton h={220} /> : (
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={chart.data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                            <defs>
                                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%"   stopColor={chart.color} stopOpacity={0.15} />
                                    <stop offset="100%" stopColor={chart.color} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeOpacity={0.15} vertical={false} />
                            <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<ChartTooltip prefix={chart.prefix} />} />
                            <Area type="monotone" dataKey={chart.key} stroke={chart.color} strokeWidth={2}
                                fill="url(#areaGrad)" dot={false} activeDot={{ r: 4, fill: chart.color, strokeWidth: 0 }} />
                        </AreaChart>
                    </ResponsiveContainer>
                )}
            </div>

            {/* Bottom row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                {/* Bookings per month */}
                <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5">
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4 pb-2.5 border-b border-slate-50 dark:border-slate-800">Bookings per Month</p>
                    {loading ? <ChartSkeleton h={180} /> : (
                        <ResponsiveContainer width="100%" height={180}>
                            <BarChart data={bookingsData} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeOpacity={0.15} vertical={false} />
                                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                                <Tooltip content={<ChartTooltip />} />
                                <Bar dataKey="bookings" fill="#a78bfa" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Earnings Breakdown */}
                <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5">
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4 pb-2.5 border-b border-slate-50 dark:border-slate-800">Earnings Breakdown</p>
                    {loading ? <ChartSkeleton h={180} /> : (
                        <ResponsiveContainer width="100%" height={180}>
                            <PieChart>
                                <Pie
                                    data={[
                                            {
                                                name: 'Paid',
                                                value: bookings
                                                    .filter(b => b.paymentStatus === 'PAID' && (b.status === 'CONFIRMED' || b.status === 'COMPLETED'))
                                                    .reduce((s, b) => s + (Number(b.price) || 0), 0),
                                            },
                                            {
                                                name: 'Unpaid',
                                                value: bookings
                                                    .filter(b => b.paymentStatus !== 'PAID' && (b.status === 'CONFIRMED' || b.status === 'COMPLETED'))
                                                    .reduce((s, b) => s + (Number(b.price) || 0), 0),
                                            },
                                        ].filter(d => d.value > 0)}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={45}
                                    outerRadius={70}
                                    paddingAngle={2}
                                >
                                    <Cell fill="#34d399" />  {/* Paid - green */}
                                    <Cell fill="#f97316" />  {/* Pending - orange */}
                                </Pie>
                                <Tooltip formatter={(val) => [`Rs ${val.toLocaleString()}`, 'Amount']} />
                                <Legend iconType="circle" iconSize={8}
                                    formatter={(val) => <span className="text-xs text-slate-500 dark:text-slate-400">{val}</span>} />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Top content */}
                <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5 lg:col-span-2">
                    <div className="flex items-center justify-between flex-wrap gap-2 mb-3 pb-2.5 border-b border-slate-50 dark:border-slate-800">
                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Top Content</p>
                        <div className="flex gap-1.5">
                            {['viewed', 'saved'].map(t => (
                                <button
                                    key={t}
                                    onClick={() => setTopTab(t)}
                                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                                        topTab === t ? 'bg-slate-800 dark:bg-slate-700 text-white' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                                    }`}
                                >
                                    Most {t === 'viewed' ? 'Viewed' : 'Saved'}
                                </button>
                            ))}
                        </div>
                    </div>

                    {loading ? (
                        <div className="space-y-3">
                            {Array(5).fill(0).map((_, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-md animate-pulse flex-shrink-0" />
                                    <div className="flex-1 space-y-1.5">
                                        <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded animate-pulse w-3/4" />
                                        <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded animate-pulse w-1/3" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                            {(topTab === 'viewed' ? mostViewed : mostSaved)
                                .map(normPin)
                                .map((item, i) => (
                                    <PhotoRow
                                        key={item.id ?? i}
                                        item={item}
                                        valKey={topTab === 'viewed' ? 'viewCount' : 'saveCount'}
                                        label={topTab === 'viewed' ? 'views' : 'saves'}
                                        rank={i + 1}
                                        max={topTab === 'viewed' ? viewedMax : savedMax}
                                    />
                                ))
                            }
                            {(topTab === 'viewed' ? mostViewed : mostSaved).length === 0 && (
                                <p className="text-sm text-slate-400 dark:text-slate-500 py-4 col-span-2">No data yet.</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PhotographerAnalytics;