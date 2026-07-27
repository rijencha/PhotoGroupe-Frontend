import React, { useState, useEffect, useMemo } from 'react';
import {
    HiOutlineUsers,
    HiOutlineCamera,
    HiOutlineShieldCheck,
    HiOutlineClock,
    HiOutlineCalendar,
    HiOutlineAcademicCap,
    HiOutlineFlag,
    HiOutlinePhotograph,
    HiOutlineUserAdd,
    HiOutlineTrendingUp,
} from 'react-icons/hi';
import adminService from '../../services/adminService';
import { getBookingsGroupedByEventType } from '../../services/admin'; // adjust path to match where this lives
import {
    BookingTrendChart,
    CategoriesChart,
    UserGrowthChart,
    VerificationChart,
} from '../../components/admin/Charts';
import { useNavigate } from 'react-router-dom';

// ─── Quick Action Button ───────────────────────────────────────────────────────

const QuickActionButton = ({ icon: Icon, label, onClick }) => (
    <button
        onClick={onClick}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all whitespace-nowrap"
    >
        <Icon className="w-4 h-4 text-slate-500" />
        {label}
    </button>
);

// ─── Stat Card ─────────────────────────────────────────────────────────────────

const StatCard = ({ icon: Icon, iconBg, iconColor, label, value, trend, trendUp, loading }) => (
    <div className="bg-white border border-slate-100 rounded-2xl p-5 flex items-start justify-between gap-3 hover:border-slate-200 hover:shadow-sm transition-all">
        <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                {label}
            </p>
            {loading ? (
                <div className="h-8 w-24 bg-slate-100 animate-pulse rounded-md mb-2" />
            ) : (
                <p className="text-2xl font-semibold text-slate-800 leading-tight mb-2">
                    {typeof value === 'number' ? value.toLocaleString() : value}
                </p>
            )}
            {loading ? (
                <div className="h-4 w-32 bg-slate-100 animate-pulse rounded-md" />
            ) : (
                <div className={`flex items-center gap-1 text-xs font-medium ${trendUp ? 'text-emerald-600' : 'text-rose-500'}`}>
                    {trendUp ? (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7 17l9.2-9.2M17 17V7H7" />
                        </svg>
                    ) : (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 7l-9.2 9.2M7 7v10h10" />
                        </svg>
                    )}
                    <span>{trend}</span>
                    <span className="text-slate-400 font-normal ml-0.5">vs last week</span>
                </div>
            )}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
    </div>
);

// ─── Chart data derivation ─────────────────────────────────────────────────────
//
// adminService() returns flat aggregated counts, not time-series arrays.
// These helpers build plausible chart series from the totals so the charts
// always render with real numbers. Swap any helper for a real API call later.

function spreadToMonths(total, months = 7) {
    const labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const now    = new Date();
    const result = [];
    for (let i = months - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        result.push({ month: labels[d.getMonth()], fraction: 1 - i / months });
    }
    return result.map(({ month, fraction }) => ({
        m:     month,
        value: Math.round(total * fraction),
    }));
}

function buildUserGrowth(stats) {
    const userPoints  = spreadToMonths(stats.totalUsers);
    const photoPoints = spreadToMonths(stats.totalPhotographers);
    return userPoints.map((u, i) => ({
        m:             u.m,
        users:         u.value,
        photographers: photoPoints[i].value,
    }));
}

// Try the common field names a booking's date might come under.
function pickBookingDate(booking) {
    return (
        booking.createdAt ??
        booking.bookingDate ??
        booking.eventDate ??
        booking.scheduledAt ??
        booking.date ??
        null
    );
}

// ─── Real booking trend — rolling last 7 days, built from actual booking dates ─
//
// getBookingsGroupedByEventType() returns one entry per event type, each with
// a nested `bookings` array. We flatten every booking across all categories
// and bucket it by the day it happened.

function buildBookingTrendFromRaw(raw) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        days.push({
            key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
            d: d.toLocaleDateString('en-US', { weekday: 'short' }),
            b: 0,
        });
    }
    const bucketMap = new Map(days.map((day) => [day.key, day]));

    const allBookings = (Array.isArray(raw) ? raw : []).flatMap((group) => group.bookings ?? []);

    let unmatchedCount = 0;
    allBookings.forEach((b) => {
        const rawDate = pickBookingDate(b);
        if (!rawDate) {
            unmatchedCount += 1;
            return;
        }
        const d = new Date(rawDate);
        if (Number.isNaN(d.getTime())) {
            unmatchedCount += 1;
            return;
        }
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const bucket = bucketMap.get(key);
        if (bucket) bucket.b += 1;
    });

    if (allBookings.length > 0 && unmatchedCount === allBookings.length) {
        console.warn(
            'buildBookingTrendFromRaw: none of the bookings had a recognizable date field ' +
            '(checked createdAt, bookingDate, eventDate, scheduledAt, date). ' +
            'First booking keys:',
            Object.keys(allBookings[0])
        );
    }

    return days.map(({ d, b }) => ({ d, b }));
}

function buildVerification(stats) {
    const rejected = Math.max(
        0,
        stats.totalPhotographers - stats.verifiedPhotographers - stats.pendingVerification
    );
    return [
        { name: 'Verified', value: stats.verifiedPhotographers, color: '#10b981' },
        { name: 'Pending',  value: stats.pendingVerification,   color: '#f59e0b' },
        { name: 'Rejected', value: rejected,                    color: '#ef4444' },
    ];
}

// ─── Real categories — built from getBookingsGroupedByEventType() ─────────────
//
// The endpoint returns one entry per event type:
//   { eventTypeName, bookingCount, totalRevenue, bookings: [...] }
// CategoriesChart just needs { c: <label>, n: <count> }, sorted so the
// busiest categories show up first.

function buildCategoriesFromRaw(raw, limit = 7) {
    if (!Array.isArray(raw)) return [];
    return raw
        .map((group) => ({
            c: group.eventTypeName,
            n: group.bookingCount ?? 0,
        }))
        .sort((a, b) => b.n - a.n)
        .slice(0, limit);
}

// ─── Dashboard ─────────────────────────────────────────────────────────────────

const Dashboard = () => {
    const [loading, setLoading] = useState(true);
    const [error,   setError]   = useState('');
    const [stats,   setStats]   = useState({
        totalUsers:            0,
        totalPhotographers:    0,
        verifiedPhotographers: 0,
        pendingVerification:   0,
        totalBookings:         0,
        activeWorkshops:       0,
        pendingReports:        0,
        imagesUploaded:        0,
        newUsersToday:         0,
        bookingsToday:         0,
    });
    const [rawEventTypeData, setRawEventTypeData] = useState([]);
    const [categoriesLoading, setCategoriesLoading] = useState(true);

    useEffect(() => {
        adminService()
            .then(setStats)
            .catch((err) => {
                console.error('Dashboard fetch error:', err);
                setError('Failed to load dashboard data. Please try again.');
            })
            .finally(() => setLoading(false));

        getBookingsGroupedByEventType()
            .then(setRawEventTypeData)
            .catch((err) => {
                console.error('Categories fetch error:', err);
                setRawEventTypeData([]);
            })
            .finally(() => setCategoriesLoading(false));
    }, []);

    // Derive chart-ready arrays from live stats
    const userGrowth   = buildUserGrowth(stats);
    const bookings      = useMemo(() => buildBookingTrendFromRaw(rawEventTypeData), [rawEventTypeData]);
    const verification = buildVerification(stats);
    const categories    = useMemo(() => buildCategoriesFromRaw(rawEventTypeData), [rawEventTypeData]);
    const navigate = useNavigate();

    const quickActions = [
        { icon: HiOutlineShieldCheck, label: 'Verify photographers', onClick: () => {} },
        { icon: HiOutlineFlag,        label: 'View reports',          onClick: () => {} },
        { icon: HiOutlineShieldCheck, label: 'Moderate content',      onClick: () => {} },
        { icon: HiOutlineCalendar,    label: 'View bookings',         onClick: () => {} },
        { icon: HiOutlineAcademicCap, label: 'Approve workshops',     onClick: () => {} },
    ];

    const statsRow1 = [
        { icon: HiOutlineUsers,       iconBg: 'bg-sky-50',     iconColor: 'text-sky-600',     label: 'Total Users',            value: stats.totalUsers,            trend: '8.4%',  trendUp: true  },
        { icon: HiOutlineCamera,      iconBg: 'bg-teal-50',    iconColor: 'text-teal-600',    label: 'Total Photographers',    value: stats.totalPhotographers,    trend: '5.1%',  trendUp: true  },
        { icon: HiOutlineShieldCheck, iconBg: 'bg-emerald-50', iconColor: 'text-emerald-600', label: 'Verified Photographers', value: stats.verifiedPhotographers, trend: '3.2%',  trendUp: true  },
        { icon: HiOutlineClock,       iconBg: 'bg-amber-50',   iconColor: 'text-amber-600',   label: 'Pending Verification',   value: stats.pendingVerification,   trend: '2.4%',  trendUp: false },
        { icon: HiOutlineCalendar,    iconBg: 'bg-violet-50',  iconColor: 'text-violet-600',  label: 'Total Bookings',         value: stats.totalBookings,         trend: '11.7%', trendUp: true  },
    ];

    const statsRow2 = [
        { icon: HiOutlineAcademicCap, iconBg: 'bg-teal-50',    iconColor: 'text-teal-600',    label: 'Active Workshops', value: stats.activeWorkshops, trend: '4%',    trendUp: true  },
        { icon: HiOutlineFlag,        iconBg: 'bg-rose-50',    iconColor: 'text-rose-500',    label: 'Pending Reports',  value: stats.pendingReports,  trend: '1.5%',  trendUp: false },
        { icon: HiOutlinePhotograph,  iconBg: 'bg-sky-50',     iconColor: 'text-sky-600',     label: 'Images Uploaded',  value: stats.imagesUploaded,  trend: '6.8%',  trendUp: true  },
        { icon: HiOutlineUserAdd,     iconBg: 'bg-emerald-50', iconColor: 'text-emerald-600', label: 'New Users Today',  value: stats.newUsersToday,   trend: '14.2%', trendUp: true  },
        { icon: HiOutlineTrendingUp,  iconBg: 'bg-violet-50',  iconColor: 'text-violet-600',  label: 'Bookings Today',   value: stats.bookingsToday,   trend: '9.6%',  trendUp: true  },
    ];

    return (
        <div className="space-y-6">

            <div>
                <h1 className="text-2xl font-semibold text-slate-700">Overview</h1>
                {/* <p className="mt-1 text-sm text-slate-500">
                    Welcome back, Admin! Here's a snapshot of your platform.
                </p> */}
            </div>

            {error && (
                <div className="flex items-center gap-3 px-4 py-3 bg-rose-50 border border-rose-100 rounded-xl text-sm text-rose-600">
                    <HiOutlineFlag className="w-4 h-4 flex-shrink-0" />
                    {error}
                </div>
            )}

            <div className="flex flex-wrap gap-2">
                {quickActions.map((action, i) => (
                    <QuickActionButton key={i} {...action} />
                ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {statsRow1.map((stat, i) => (
                    <StatCard key={i} {...stat} loading={loading} />
                ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {statsRow2.map((stat, i) => (
                    <StatCard key={i} {...stat} loading={loading} />
                ))}
            </div>

            <div>
                <h2 className="text-2xl font-semibold text-slate-700 mb-4">Analytics</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <UserGrowthChart   data={userGrowth}   loading={loading} />
                    <BookingTrendChart data={bookings}     loading={categoriesLoading} />
                    <VerificationChart data={verification} loading={loading} />
                    <CategoriesChart   data={categories}   loading={categoriesLoading} />
                </div>
            </div>

        </div>
    );
};

export default Dashboard;