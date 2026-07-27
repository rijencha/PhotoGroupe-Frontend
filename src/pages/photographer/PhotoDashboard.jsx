import React, { useState, useEffect } from 'react';
import {
    HiOutlineCalendar,
    HiOutlineCamera,
    HiOutlineCurrencyDollar,
    HiOutlineStar,
    HiOutlineUsers,
    HiOutlineCollection,
    HiOutlineEye,
    HiOutlineBookmark,
    HiOutlineThumbUp,
    HiOutlinePhotograph,
    HiOutlineChatAlt,
    HiOutlineShare,
} from 'react-icons/hi';
import { getPhotographerBookings } from '../../services/booking';
import { getReviews, getRatingSummary } from '../../services/review';
import { getFollowStats } from '../../services/follow';
import { getCurrentUser } from '../../services/auth';
import { getPinsByAuthorId, getTopPinsByUser } from '../../services/pinFeed';
import { getAllOwnAlbums } from '../../services/albumService';

// ─── Stat Card (same design as admin) ─────────────────────────────────────────

const StatCard = ({ icon: Icon, iconBg, iconColor, label, value, loading }) => (
    <div className="bg-white dark:bg-neutral-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-3 hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-sm transition-all">
        <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold tracking-widest text-slate-400 dark:text-slate-500 uppercase mb-1.5">
                {label}
            </p>
            {loading ? (
                <div className="h-8 w-24 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
            ) : (
                <p className="text-2xl font-semibold text-slate-800 dark:text-slate-100 leading-tight">
                    {value}
                </p>
            )}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
    </div>
);

const Shimmer = ({ className = '' }) => (
    <div className={`bg-slate-100 dark:bg-slate-800 animate-pulse rounded-lg ${className}`} />
);

const PortfolioStatCardSkeleton = () => (
    <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0 space-y-2">
            <Shimmer className="h-3 w-20 rounded-md" />
            <Shimmer className="h-8 w-24 rounded-md" />
            <Shimmer className="h-3 w-32 rounded-md" />
        </div>
        <Shimmer className="w-10 h-10 rounded-xl flex-shrink-0" />
    </div>
);

const ActionStatCardSkeleton = () => (
    <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0 space-y-2">
            <Shimmer className="h-3 w-20 rounded-md" />
            <Shimmer className="h-8 w-16 rounded-md" />
            <Shimmer className="h-3 w-28 rounded-md" />
        </div>
        <Shimmer className="w-10 h-10 rounded-xl flex-shrink-0" />
    </div>
);

const PortfolioStatCard = ({ icon: Icon, iconBg, iconColor, label, value, trend, trendUp, sub }) => (
    <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-3 hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-sm transition-all">
        <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold tracking-widest text-slate-400 dark:text-slate-500 uppercase mb-1.5">{label}</p>
            <p className="text-2xl font-semibold text-slate-800 dark:text-slate-100 leading-tight mb-2">{value}</p>
            {trend ? (
                <div className={`flex items-center gap-1 text-xs font-medium ${trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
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
                    <span className="text-slate-400 dark:text-slate-500 font-normal ml-0.5">vs last week</span>
                </div>
            ) : (
                <p className="text-xs text-slate-400 dark:text-slate-500">{sub}</p>
            )}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
    </div>
);

const ActionStatCard = ({ icon: Icon, iconBg, iconColor, label, value, desc, onClick }) => (
    <button
        onClick={onClick}
        className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-3 hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-sm transition-all text-left w-full group"
    >
        <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold tracking-widest text-slate-400 dark:text-slate-500 uppercase mb-1.5">{label}</p>
            <p className="text-2xl font-semibold text-slate-800 dark:text-slate-100 leading-tight mb-2">
                {typeof value === 'number' ? value.toLocaleString() : value}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">{desc}</p>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg} group-hover:scale-105 transition-transform`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
    </button>
);

// ─── Quick Action Button ───────────────────────────────────────────────────────

const QuickActionButton = ({ icon: Icon, label, onClick }) => (
    <button
        onClick={onClick}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 transition-all whitespace-nowrap"
    >
        <Icon className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        {label}
    </button>
);

// ─── Helpers ───────────────────────────────────────────────────────────────────

const BADGE_STYLES = {
    CONFIRMED: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    PENDING:   'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400',
    COMPLETED: 'bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400',
    CANCELLED: 'bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400',
    REJECTED:  'bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400',
    NO_SHOW:   'bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400',
};

const formatStatus = (status = '') =>
    status.charAt(0) + status.slice(1).toLowerCase().replace('_', ' ');

const formatScheduleDate = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
};

const formatScheduleTime = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

const formatMoney = (val) => `Rs. ${Number(val ?? 0).toLocaleString()}`;

// ─── Dashboard ─────────────────────────────────────────────────────────────────

const PhotographerDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [bookings, setBookings] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [ratingSummary, setRatingSummary] = useState(null);
    const [followStats, setFollowStats] = useState(null);
    const [topPins, setTopPins] = useState([]);
    const [allPins, setAllPins] = useState([]);
    const [albums, setAlbums] = useState([]);
    const totalPhotos = allPins.length;
    const totalAlbums = albums.length;

    const totalLikes    = allPins.reduce((sum, p) => sum + (p.likeCount ?? 0), 0);
    const totalComments = allPins.reduce((sum, p) => sum + (p.commentCount ?? 0), 0);
    const totalShares   = allPins.reduce((sum, p) => sum + (p.shareCount ?? 0), 0);
    const totalSaved    = allPins.reduce((sum, p) => sum + (p.saveCount ?? 0), 0);

    const mostViewedPhoto = allPins.length
        ? allPins.reduce((max, p) => (p.viewCount ?? 0) > (max.viewCount ?? 0) ? p : max, allPins[0])
        : null;

    const mostSavedPhoto = allPins.length
        ? allPins.reduce((max, p) => (p.saveCount ?? 0) > (max.saveCount ?? 0) ? p : max, allPins[0])
        : null;

    useEffect(() => {
        const me = getCurrentUser();
        if (!me?.id) {
            setLoading(false);
            return;
        }

        let cancelled = false;

        Promise.all([
            getPhotographerBookings(0, 100).catch(() => null),
            getReviews(me.id).catch(() => []),
            getFollowStats(me.id).catch(() => null),
            getTopPinsByUser(me.id, 6).catch(() => []),
            getPinsByAuthorId(me.id, 0, 500).catch(() => []),   // ← all own pins, for aggregate stats
            getAllOwnAlbums(me.id, 0, 100).catch(() => null),   // ← album count
        ]).then(([bookingsRes, reviewsRes, followRes, topPinsRes, allPinsRes, albumsRes]) => {
            if (cancelled) return;
            const list = Array.isArray(bookingsRes) ? bookingsRes : (bookingsRes?.content ?? []);
            setBookings(list);
            setReviews(Array.isArray(reviewsRes) ? reviewsRes : (reviewsRes?.content ?? []));
            setFollowStats(followRes);
            setTopPins(Array.isArray(topPinsRes) ? topPinsRes : []);
            setAllPins(Array.isArray(allPinsRes) ? allPinsRes : (allPinsRes?.content ?? []));
            setAlbums(Array.isArray(albumsRes) ? albumsRes : (albumsRes?.content ?? []));
        }).finally(() => {
            if (!cancelled) setLoading(false);
        });

        return () => { cancelled = true; };
    }, []);

    // ── Derived stats from real data ──────────────────────────────────────
    const now = new Date();

    const upcomingShoots = bookings.filter(
        b => b.status === 'CONFIRMED' && b.eventDate && new Date(b.eventDate) >= now
    );

    const totalEarnings = bookings
        .filter(b => b.status === 'COMPLETED')
        .reduce((sum, b) => sum + Number(b.price ?? 0), 0);

    const recentBookings = bookings
        .slice()
        .sort((a, b) => new Date(b.createdAt ?? b.eventDate ?? 0) - new Date(a.createdAt ?? a.eventDate ?? 0))
        .slice(0, 5);

    const upcomingSchedule = upcomingShoots
        .slice()
        .sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate))
        .slice(0, 4);

    const dedupedReviews = Object.values(
    reviews.reduce((acc, review) => {
        const existing = acc[review.reviewerId];
        if (!existing || new Date(review.updatedAt) > new Date(existing.updatedAt)) {
            acc[review.reviewerId] = review;
        }
        return acc;
    }, {})
);

// Most recently updated reviews first, for the "Recent Reviews" panel.
const recentReviews = dedupedReviews
    .slice()
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 3);

const totalReviews = dedupedReviews.length;
const avgRating = totalReviews > 0
    ? dedupedReviews.reduce((sum, r) => sum + (r.rating ?? 0), 0) / totalReviews
    : null;

const followersCount =
    followStats?.followersCount ?? followStats?.followers ?? followStats?.followerCount ?? null;

    const stats = [
        {
            icon: HiOutlineCalendar, iconBg: 'bg-violet-50 dark:bg-violet-500/10', iconColor: 'text-violet-600 dark:text-violet-400',
            label: 'Total Bookings', value: bookings.length,
        },
        {
            icon: HiOutlineCamera, iconBg: 'bg-sky-50 dark:bg-sky-500/10', iconColor: 'text-sky-600 dark:text-sky-400',
            label: 'Upcoming Shoots', value: upcomingShoots.length,
        },
        {
            icon: HiOutlineCurrencyDollar, iconBg: 'bg-emerald-50 dark:bg-emerald-500/10', iconColor: 'text-emerald-600 dark:text-emerald-400',
            label: 'Total Earnings', value: formatMoney(totalEarnings),
        },
        {
            icon: HiOutlineUsers, iconBg: 'bg-pink-50 dark:bg-pink-500/10', iconColor: 'text-pink-600 dark:text-pink-400',
            label: 'Followers', value: followersCount != null ? followersCount.toLocaleString() : '—',
        },
        {
            icon: HiOutlineStar, iconBg: 'bg-yellow-50 dark:bg-yellow-500/10', iconColor: 'text-yellow-600 dark:text-yellow-400',
            label: 'Average Rating', value: avgRating != null ? avgRating.toFixed(1) : '—',
        },
        { icon: HiOutlineThumbUp,  iconBg: 'bg-rose-50 dark:bg-rose-500/10',   iconColor: 'text-rose-500 dark:text-rose-400',   label: 'Total Likes',    value: totalLikes,    desc: 'Across all photos' },
        { icon: HiOutlineChatAlt,  iconBg: 'bg-sky-50 dark:bg-sky-500/10',    iconColor: 'text-sky-600 dark:text-sky-400',    label: 'Total Comments', value: totalComments, desc: 'Across all photos' },
        { icon: HiOutlineShare,    iconBg: 'bg-violet-50 dark:bg-violet-500/10', iconColor: 'text-violet-600 dark:text-violet-400', label: 'Total Shares',   value: totalShares,   desc: 'Across all photos' },
        { icon: HiOutlineBookmark, iconBg: 'bg-amber-50 dark:bg-amber-500/10',  iconColor: 'text-amber-600 dark:text-amber-400',  label: 'Total Saved',    value: totalSaved,    desc: 'Saved by users' },
        { icon: HiOutlinePhotograph, iconBg: 'bg-sky-50 dark:bg-sky-500/10',     iconColor: 'text-sky-600 dark:text-sky-400',     label: 'Total Photos', value: totalPhotos, sub: `${totalAlbums} album${totalAlbums !== 1 ? 's' : ''}` },
        { icon: HiOutlineCollection, iconBg: 'bg-violet-50 dark:bg-violet-500/10',  iconColor: 'text-violet-600 dark:text-violet-400',  label: 'Total Albums', value: totalAlbums, sub: `${totalPhotos} photo${totalPhotos !== 1 ? 's' : ''} total` },
        // {
        //     icon: HiOutlineEye, iconBg: 'bg-amber-50 dark:bg-amber-500/10', iconColor: 'text-amber-600 dark:text-amber-400', label: 'Most Viewed Individual Photo',
        //     value: mostViewedPhoto ? `${(mostViewedPhoto.viewCount ?? 0).toLocaleString()} views` : '—',
        //     sub: mostViewedPhoto?.title ?? 'No photos yet',
        // },
        {
            icon: HiOutlineBookmark, iconBg: 'bg-emerald-50 dark:bg-emerald-500/10', iconColor: 'text-emerald-600 dark:text-emerald-400', label: 'Most Saved',
            value: mostSavedPhoto ? `${mostSavedPhoto.saveCount ?? 0}` : '—',
            sub: mostSavedPhoto?.title ?? 'No photos yet',
        },
    ];
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold text-slate-700 dark:text-slate-100">Overview</h1>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
                {stats.map((stat, i) => (
                    <StatCard key={i} {...stat} loading={loading} />
                ))}
            </div>

            {/* Sections */}
            <div>
                <h2 className="text-2xl font-semibold text-slate-700 dark:text-slate-100 mb-4">Activity</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                    {/* Recent Bookings */}
                    <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5">
                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-3 pb-2.5 border-b border-slate-50 dark:border-slate-800">Recent Bookings</p>
                        {loading ? (
                            [...Array(4)].map((_, i) => (
                                <div key={i} className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800 last:border-0">
                                    <div className="h-3.5 w-28 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
                                    <div className="h-5 w-16 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-full" />
                                </div>
                            ))
                        ) : recentBookings.length === 0 ? (
                            <p className="text-xs text-slate-400 dark:text-slate-500 py-4 text-center">No bookings yet.</p>
                        ) : (
                            recentBookings.map((b) => (
                                <div key={b.id} className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800 last:border-0 text-sm">
                                    <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                                        {b.clientName ?? b.userName ?? 'Client'}
                                    </span>
                                    <span className={`flex-shrink-0 text-xs font-semibold px-2.5 py-0.5 rounded-full ${BADGE_STYLES[b.status] ?? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                                        {formatStatus(b.status)}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Recent Reviews */}
                    <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5">
                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-3 pb-2.5 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
                            <span>Recent Reviews</span>
                            {!loading && totalReviews > 0 && (
                                <span className="text-xs font-normal text-slate-400 dark:text-slate-500">{totalReviews} total</span>
                            )}
                        </p>
                        {loading ? (
                            [...Array(3)].map((_, i) => (
                                <div key={i} className="py-2.5 border-b border-slate-50 dark:border-slate-800 last:border-0 space-y-1.5">
                                    <div className="h-3.5 w-24 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
                                    <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
                                </div>
                            ))
                        ) : recentReviews.length === 0 ? (
                            <p className="text-xs text-slate-400 dark:text-slate-500 py-4 text-center">No reviews yet.</p>
                        ) : (
                            recentReviews.map((r) => (
                                <div key={r.id} className="py-2.5 border-b border-slate-50 dark:border-slate-800 last:border-0">
                                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                        {r.reviewerUsername ?? r.userName ?? 'Client'}
                                    </p>
                                    <p className="text-xs text-amber-400 dark:text-amber-300 my-0.5">
                                        {'★'.repeat(r.rating ?? 0)}{'☆'.repeat(5 - (r.rating ?? 0))}
                                    </p>
                                    <p className="text-xs text-slate-400 dark:text-slate-500 truncate">"{r.comment}"</p>
                                </div>
                            ))
                        )}
                    </div>                   

                    {/* Top Pins */}
                    <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5 lg:col-span-2">
                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-3 pb-2.5 border-b border-slate-50 dark:border-slate-800">
                            Mine Top Pins
                        </p>
                        {loading ? (
                            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="aspect-square bg-slate-100 dark:bg-slate-800 animate-pulse rounded-xl" />
                                ))}
                            </div>
                        ) : topPins.length === 0 ? (
                            <p className="text-xs text-slate-400 dark:text-slate-500 py-4 text-center">No pins yet.</p>
                        ) : (
                            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                                {topPins.map((pin) => (
                                    <div key={pin.id} className="relative aspect-square rounded-xl overflow-hidden group">
                                        <img
                                            src={pin.imageUrl ?? pin.image ?? pin.url}
                                            alt={pin.title ?? 'Pin'}
                                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                        {pin.likeCount != null && (
                                            <span className="absolute bottom-1.5 left-1.5 text-[10px] font-semibold text-white bg-black/45 px-1.5 py-0.5 rounded-full leading-none">
                                                ♥ {pin.likeCount.toLocaleString()}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                     {/* Upcoming Schedule */}
                    <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5">
                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-3 pb-2.5 border-b border-slate-50 dark:border-slate-800">Upcoming Schedule</p>
                        {loading ? (
                            [...Array(3)].map((_, i) => (
                                <div key={i} className="flex gap-3 py-2.5 border-b border-slate-50 dark:border-slate-800 last:border-0">
                                    <div className="h-3 w-10 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
                                    <div className="flex-1 space-y-1.5">
                                        <div className="h-3.5 w-3/4 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
                                        <div className="h-3 w-1/2 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
                                    </div>
                                </div>
                            ))
                        ) : upcomingSchedule.length === 0 ? (
                            <p className="text-xs text-slate-400 dark:text-slate-500 py-4 text-center">Nothing scheduled.</p>
                        ) : (
                            upcomingSchedule.map((b) => (
                                <div key={b.id} className="flex gap-3 py-2.5 border-b border-slate-50 dark:border-slate-800 last:border-0">
                                    <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase min-w-[52px] pt-0.5">
                                        {formatScheduleDate(b.eventDate)}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                                            {b.eventTitle ?? b.eventType ?? 'Photography Session'}
                                        </p>
                                        <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
                                            {formatScheduleTime(b.eventDate)}{b.location ? ` · ${b.location}` : ''}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-5">
                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-3 pb-2.5 border-b border-slate-50 dark:border-slate-800">Quick Actions</p>
                        <div className="flex flex-wrap gap-2 mt-1">
                            <QuickActionButton icon={HiOutlineCamera} label="Upload Photo" onClick={() => {}} />
                            <QuickActionButton icon={HiOutlineStar}   label="Add Package"  onClick={() => {}} />
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default PhotographerDashboard;