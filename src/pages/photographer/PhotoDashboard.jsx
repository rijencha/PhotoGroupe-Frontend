import React, { useState, useEffect } from 'react';
import {
    HiOutlineCalendar,
    HiOutlineCamera,
    HiOutlineCurrencyDollar,
    HiOutlineStar,
    HiOutlineUsers,
    HiOutlineCollection,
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
import { HiOutlineArrowUpRight } from 'react-icons/hi2';
import { getRevenue } from '../../services/withdrawalService';

/**
 * Visual language: "contact sheet" — a photographer's dashboard should feel like
 * reviewing a light table, not a generic SaaS panel. A characterful serif for
 * headings, a mono-styled readout treatment for stat labels, and a sprocket-hole
 * motif on the film-strip (Top Pins) section — built on the familiar
 * slate/sky/emerald/amber palette so it stays consistent with the rest of the app.
 *
 * Fonts: uses the project's own --font-display (Fraunces) and --font-ui (DM Sans)
 * CSS variables already declared in index.css — no extra font import needed here.
 */

// ─── Aperture mark — the page's recurring signature glyph ─────────────────────

const ApertureMark = ({ className = 'w-3.5 h-3.5', tone = 'text-sky-600 dark:text-sky-400' }) => (
    <svg viewBox="0 0 24 24" fill="none" className={`${className} ${tone} flex-shrink-0`}>
        <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.4" />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
            <line
                key={deg}
                x1="12" y1="12"
                x2={12 + 9.25 * Math.cos((deg * Math.PI) / 180)}
                y2={12 + 9.25 * Math.sin((deg * Math.PI) / 180)}
                stroke="currentColor"
                strokeWidth="1.1"
                opacity="0.55"
            />
        ))}
        <circle cx="12" cy="12" r="2.6" fill="currentColor" />
    </svg>
);

// ─── Section heading — mono eyebrow + serif title, framed by a hairline ───────

const SectionHeading = ({ eyebrow, title, trailing }) => (
    <div className="flex items-end justify-between gap-3 mb-4">
        <div>
            <p className="font-[var(--font-ui)] tracking-wide flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-sky-600 dark:text-sky-400 mb-1">
                <ApertureMark /> {eyebrow}
            </p>
            <h2 className="font-[var(--font-display)] text-[22px] leading-tight font-medium text-slate-700 dark:text-slate-100">
                {title}
            </h2>
        </div>
        {trailing}
    </div>
);

// ─── Stat chip — instrument-dial styling, exposure-readout numerals ───────────

const TONE = {
    violet:  { ring: 'ring-violet-200 dark:ring-violet-500/30',   icon: 'text-violet-600 dark:text-violet-400' },
    sky:     { ring: 'ring-sky-200 dark:ring-sky-500/30',         icon: 'text-sky-600 dark:text-sky-400' },
    emerald: { ring: 'ring-emerald-200 dark:ring-emerald-500/30', icon: 'text-emerald-600 dark:text-emerald-400' },
    pink:    { ring: 'ring-pink-200 dark:ring-pink-500/30',       icon: 'text-pink-600 dark:text-pink-400' },
    yellow:  { ring: 'ring-yellow-200 dark:ring-yellow-500/30',   icon: 'text-yellow-600 dark:text-yellow-400' },
    rose:    { ring: 'ring-rose-200 dark:ring-rose-500/30',       icon: 'text-rose-500 dark:text-rose-400' },
    amber:   { ring: 'ring-amber-200 dark:ring-amber-500/30',     icon: 'text-amber-600 dark:text-amber-400' },
};

const StatChip = ({ icon: Icon, tone = 'sky', label, value, sub, loading }) => {
    const t = TONE[tone];
    return (
        <div className="relative bg-white dark:bg-neutral-900 border border-[#EAE4D9] dark:border-[#2C2823] rounded-xl px-4 py-4 flex items-start gap-3 hover:border-slate-200 dark:hover:border-slate-700 hover:-translate-y-0.5 transition-all duration-200">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 bg-white dark:bg-[#14120F] ring-1 ${t.ring}`}>
                <Icon className={`w-4 h-4 ${t.icon}`} />
            </div>
            <div className="min-w-0 flex-1">
                <p className="font-[var(--font-ui)] tracking-wide text-[9.5px] uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500 mb-1 truncate">
                    {label}
                </p>
                {loading ? (
                    <div className="h-6 w-16 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
                ) : (
                    <p className="font-[var(--font-display)] text-[21px] leading-none font-medium text-slate-800 dark:text-slate-100">
                        {value}
                    </p>
                )}
                {sub && !loading && (
                    <p className="font-[var(--font-ui)] tracking-wide text-[9.5px] text-slate-400 dark:text-slate-500 mt-1 truncate">{sub}</p>
                )}
            </div>
        </div>
    );
};

// ─── Avatar ─────────────────────────────────────────────────────────────────

const Avatar = ({ src, name, size = 'h-8 w-8', textSize = 'text-[11px]' }) => {
    const initials = name
        ? name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
        : '?';
    return (
        <div className={`${size} rounded-full overflow-hidden bg-sky-100 dark:bg-sky-950/50 text-sky-700 dark:text-sky-400 flex items-center justify-center font-semibold font-[var(--font-ui)] tracking-wide ${textSize} flex-shrink-0`}>
            {src
                ? <img src={src} alt={name ?? ''} className="w-full h-full object-cover" />
                : <span>{initials}</span>
            }
        </div>
    );
};

// ─── Quick Action — camera-control button ─────────────────────────────────────

const QuickActionButton = ({ icon: Icon, label, onClick }) => (
    <button
        onClick={onClick}
        className="flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 transition-all whitespace-nowrap"
    >
        <Icon className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        {label}
    </button>
);

// ─── Panel wrapper — consistent card shell used across the activity grid ──────

const Panel = ({ children, className = '' }) => (
    <div className={`bg-white dark:bg-neutral-900 border border-[#EAE4D9] dark:border-[#2C2823] rounded-2xl p-5 ${className}`}>
        {children}
    </div>
);

const PanelTitle = ({ children, meta }) => (
    <div className="flex items-center justify-between mb-3.5 pb-3 border-b border-[#F0EBE1] dark:border-[#26221C]">
        <p className="font-[var(--font-ui)] tracking-wide text-[10.5px] uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
            {children}
        </p>
        {meta && <span className="font-[var(--font-ui)] tracking-wide text-[10px] text-slate-400 dark:text-slate-500">{meta}</span>}
    </div>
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

const LiveClockIcon = ({ now, className = 'w-6 h-6' }) => {
    const seconds = now.getSeconds();
    const minutes = now.getMinutes();
    const secDeg  = seconds * 6;                     // 360/60
    const minDeg  = minutes * 6 + seconds * 0.1;      // slight creep for realism

    return (
        <svg viewBox="0 0 24 24" fill="none" className={`${className} text-sky-500 dark:text-sky-400 flex-shrink-0`}>
            <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.4" opacity="0.35" />
            {/* tick marks */}
            {[0, 90, 180, 270].map((deg) => (
                <line
                    key={deg}
                    x1="12" y1="2.6"
                    x2="12" y2="3.6"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    transform={`rotate(${deg} 12 12)`}
                    opacity="0.5"
                />
            ))}
            {/* minute hand */}
            <line
                x1="12" y1="12" x2="12" y2="6.5"
                stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"
                transform={`rotate(${minDeg} 12 12)`}
                style={{ transition: 'transform 0.2s ease-out' }}
            />
            {/* second hand — thin, sweeps every tick */}
            <line
                x1="12" y1="12" x2="12" y2="4.5"
                stroke="currentColor" strokeWidth="0.8" strokeLinecap="round"
                opacity="0.7"
                transform={`rotate(${secDeg} 12 12)`}
                style={{ transition: 'transform 0.2s ease-out' }}
            />
            <circle cx="12" cy="12" r="1" fill="currentColor" />
        </svg>
    );
};

// ─── Dashboard ─────────────────────────────────────────────────────────────────

const PhotographerDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [bookings, setBookings] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [followStats, setFollowStats] = useState(null);
    const [revenue, setRevenue] = useState(null);
    const [topPins, setTopPins] = useState([]);
    const [allPins, setAllPins] = useState([]);
    const [albums, setAlbums] = useState([]);
    const [now, setNow] = useState(new Date()); 
    const totalPhotos = allPins.length;
    const totalAlbums = albums.length;

    const totalLikes    = allPins.reduce((sum, p) => sum + (p.likeCount ?? 0), 0);
    const totalComments = allPins.reduce((sum, p) => sum + (p.commentCount ?? 0), 0);
    const totalShares   = allPins.reduce((sum, p) => sum + (p.shareCount ?? 0), 0);
    const totalSaved    = allPins.reduce((sum, p) => sum + (p.saveCount ?? 0), 0);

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
            getPinsByAuthorId(me.id, 0, 500).catch(() => []),
            getAllOwnAlbums(me.id, 0, 100).catch(() => null),
            getRevenue().catch(() => null),   // ← add this
        ]).then(([bookingsRes, reviewsRes, followRes, topPinsRes, allPinsRes, albumsRes, revenueRes]) => {
            if (cancelled) return;
            const list = Array.isArray(bookingsRes) ? bookingsRes : (bookingsRes?.content ?? []);
            setBookings(list);
            setReviews(Array.isArray(reviewsRes) ? reviewsRes : (reviewsRes?.content ?? []));
            setFollowStats(followRes);
            setTopPins(Array.isArray(topPinsRes) ? topPinsRes : []);
            setAllPins(Array.isArray(allPinsRes) ? allPinsRes : (allPinsRes?.content ?? []));
            setAlbums(Array.isArray(albumsRes) ? albumsRes : (albumsRes?.content ?? []));
            setRevenue(revenueRes);   // ← add this
        }).finally(() => {
            if (!cancelled) setLoading(false);
        });

        return () => { cancelled = true; };
    }, []);


    const upcomingShoots = bookings.filter(
        b => b.status === 'CONFIRMED' && b.eventDate && new Date(b.eventDate) >= now
    );

    const totalEarnings = revenue?.totalRevenue ?? 0;

    const recentBookings = bookings
        .slice()
        .sort((a, b) => new Date(b.createdAt ?? b.eventDate ?? 0) - new Date(a.createdAt ?? a.eventDate ?? 0))
        .slice(0, 5);

    const upcomingSchedule = upcomingShoots
        .slice()
        .sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate))
        .slice(0, 4);

    const numberWord = (n) => {
        const words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
        return n <= 10 ? words[n] : n.toString();
    };

    const activeClientsCount = new Set(
        bookings
            .filter(b => ['CONFIRMED', 'COMPLETED', 'PENDING'].includes(b.status))
            .map(b => b.clientId ?? b.clientName ?? b.userId)
            .filter(Boolean)
    ).size;

    const shootsOnCallSheet = upcomingSchedule.length;

    const portfolioPhrase =
        totalPhotos === 0
            ? 'a portfolio just getting started'
            : totalPhotos < 10
            ? 'a portfolio still gaining light'
            : totalPhotos < 50
            ? 'a portfolio finding its stride'
            : 'a portfolio in full bloom';

    const heroSummary = loading
        ? 'Loading your studio\u2019s latest activity…'
        : `${numberWord(activeClientsCount)} active client${activeClientsCount !== 1 ? 's' : ''}, ${shootsOnCallSheet} shoot${shootsOnCallSheet !== 1 ? 's' : ''} on the call sheet, and ${portfolioPhrase}.`; 

    const dedupedReviews = Object.values(
        reviews.reduce((acc, review) => {
            const existing = acc[review.reviewerId];
            if (!existing || new Date(review.updatedAt) > new Date(existing.updatedAt)) {
                acc[review.reviewerId] = review;
            }
            return acc;
        }, {})
    );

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

    const businessStats = [
        { icon: HiOutlineCalendar,       tone: 'violet',  label: 'Bookings',        value: bookings.length },
        { icon: HiOutlineCamera,         tone: 'sky',     label: 'Upcoming Shoots', value: upcomingShoots.length },
        { icon: HiOutlineCurrencyDollar, tone: 'emerald', label: 'Earnings',        value: formatMoney(totalEarnings) },
        { icon: HiOutlineUsers,          tone: 'pink',    label: 'Followers',       value: followersCount != null ? followersCount.toLocaleString() : '—' },
        { icon: HiOutlineStar,           tone: 'yellow',  label: 'Avg. Rating',     value: avgRating != null ? avgRating.toFixed(1) : '—', sub: `${totalReviews} review${totalReviews !== 1 ? 's' : ''}` },
    ];

    const portfolioStats = [
        { icon: HiOutlineThumbUp,    tone: 'rose',    label: 'Likes',    value: totalLikes },
        { icon: HiOutlineChatAlt,    tone: 'sky',     label: 'Comments', value: totalComments },
        { icon: HiOutlineShare,      tone: 'violet',  label: 'Shares',   value: totalShares },
        { icon: HiOutlineBookmark,   tone: 'amber',   label: 'Saved',    value: totalSaved },
        { icon: HiOutlinePhotograph, tone: 'sky',     label: 'Photos',   value: totalPhotos, sub: `${totalAlbums} album${totalAlbums !== 1 ? 's' : ''}` },
        { icon: HiOutlineCollection, tone: 'violet',  label: 'Albums',   value: totalAlbums, sub: `${totalPhotos} photo${totalPhotos !== 1 ? 's' : ''}` },
        { icon: HiOutlineBookmark,   tone: 'emerald', label: 'Top Saved', value: mostSavedPhoto ? `${mostSavedPhoto.saveCount ?? 0}` : '—', sub: mostSavedPhoto?.title ?? 'No photos yet' },
    ];

    const today = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const formatLiveTime = (date) =>
    date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' });
    

    return (
        <div className="space-y-8 dark:bg-black -m-0 p-0 min-h-full">
            {/* Masthead */}
            <div className="flex items-end justify-between gap-4 flex-wrap border-b border-[#EAE4D9] dark:border-[#2C2823] pb-5">
                <div>
                    <p className="font-[var(--font-ui)] tracking-wide flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400 mb-2">
                        <ApertureMark className="w-4 h-4" /> Studio Overview
                    </p>
                    <h1 className="font-[var(--font-display)] text-[34px] leading-none font-medium text-slate-700 dark:text-slate-100">
                        Your work, at a glance
                    </h1>
                    <p className="font-[var(--font-ui)] tracking-wide text-[13px] text-slate-500 dark:text-slate-400 mt-2">
                        {heroSummary}
                    </p>
                </div>
                <div className="flex flex-col items-end gap-1 pb-1">
                    <p className="font-[var(--font-display)] text-4xl font-medium text-slate-700 dark:text-slate-100 tabular-nums leading-none tracking-tight">
                        {formatLiveTime(now)}
                    </p>
                    <p className="font-[var(--font-ui)] tracking-wide text-sm text-slate-400 dark:text-slate-500 leading-none">
                        {today}
                    </p>
                </div>
            </div>

            {/* Business snapshot */}
            <div>
                <SectionHeading eyebrow="Exposure · Business" title="Business Snapshot" />
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
                    {businessStats.map((s, i) => (
                        <StatChip key={i} {...s} loading={loading} />
                    ))}
                </div>
            </div>

            {/* Portfolio performance */}
            <div>
                <SectionHeading eyebrow="Exposure · Portfolio" title="Portfolio Performance" />
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                    {portfolioStats.map((s, i) => (
                        <StatChip key={i} {...s} loading={loading} />
                    ))}
                </div>
            </div>

            {/* Activity */}
            <div>
                <SectionHeading eyebrow="Darkroom" title="Activity" />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                    {/* Recent Bookings */}
                    <Panel>
                        <PanelTitle>Recent Bookings</PanelTitle>
                        {loading ? (
                            [...Array(4)].map((_, i) => (
                                <div key={i} className="flex justify-between items-center gap-3 py-2.5 border-b border-[#F0EBE1] dark:border-[#26221C] last:border-0">
                                    <div className="flex items-center gap-2.5">
                                        <div className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-800 animate-pulse" />
                                        <div className="h-3.5 w-28 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
                                    </div>
                                    <div className="h-5 w-16 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-full" />
                                </div>
                            ))
                        ) : recentBookings.length === 0 ? (
                            <p className="font-[var(--font-ui)] tracking-wide text-[11px] text-slate-400 dark:text-slate-500 py-6 text-center">No bookings yet.</p>
                        ) : (
                            recentBookings.map((b) => {
                                const clientName = b.clientName ?? b.userName ?? 'Client';
                                return (
                                    <div key={b.id} className="flex justify-between items-center gap-3 py-2.5 border-b border-[#F0EBE1] dark:border-[#26221C] last:border-0 text-sm">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <Avatar src={b.clientAvatar ?? b.clientProfilePicture} name={clientName} />
                                            <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                                                {clientName}
                                            </span>
                                        </div>
                                        <span className={`flex-shrink-0 font-[var(--font-ui)] tracking-wide text-[10px] uppercase tracking-wide font-medium px-2.5 py-1 rounded-full ${BADGE_STYLES[b.status] ?? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                                            {formatStatus(b.status)}
                                        </span>
                                    </div>
                                );
                            })
                        )}
                    </Panel>

                    {/* Recent Reviews */}
                    <Panel>
                        <PanelTitle meta={!loading && totalReviews > 0 ? `${totalReviews} total` : undefined}>
                            Recent Reviews
                        </PanelTitle>
                        {loading ? (
                            [...Array(3)].map((_, i) => (
                                <div key={i} className="flex items-start gap-2.5 py-3 border-b border-[#F0EBE1] dark:border-[#26221C] last:border-0">
                                    <div className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-800 animate-pulse flex-shrink-0" />
                                    <div className="flex-1 space-y-1.5">
                                        <div className="h-3.5 w-24 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
                                        <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
                                    </div>
                                </div>
                            ))
                        ) : recentReviews.length === 0 ? (
                            <p className="font-[var(--font-ui)] tracking-wide text-[11px] text-slate-400 dark:text-slate-500 py-6 text-center">No reviews yet.</p>
                        ) : (
                            recentReviews.map((r) => {
                                const reviewerName = r.reviewerUsername ?? r.userName ?? 'Client';
                                return (
                                    <div key={r.id} className="flex items-start gap-2.5 py-3 border-b border-[#F0EBE1] dark:border-[#26221C] last:border-0">
                                        <Avatar src={r.reviewerAvatar ?? r.reviewerProfilePicture} name={reviewerName} />
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
                                                {reviewerName}
                                            </p>
                                            <p className="font-[var(--font-ui)] tracking-wide text-[11px] text-amber-400 dark:text-amber-300 my-0.5">
                                                {'★'.repeat(r.rating ?? 0)}{'☆'.repeat(5 - (r.rating ?? 0))}
                                            </p>
                                            <p className="text-xs text-slate-400 dark:text-slate-500 truncate italic">"{r.comment}"</p>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </Panel>

                    {/* Top Pins — contact sheet / film strip */}
                    <Panel className="lg:col-span-2 !p-0 overflow-hidden">
                        <div className="flex items-center justify-between px-5 pt-4 pb-3">
                            <p className="font-[var(--font-ui)] tracking-wide text-[10.5px] uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                                Top Pins — Contact Sheet
                            </p>
                            <HiOutlineArrowUpRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                        </div>

                        {/* sprocket holes */}
                        <div className="flex gap-2.5 px-5 pb-2">
                            {[...Array(18)].map((_, i) => (
                                <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#EAE4D9] dark:bg-[#2C2823]" />
                            ))}
                        </div>

                        <div className="px-5 pb-2">
                            {loading ? (
                                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                                    {[...Array(6)].map((_, i) => (
                                        <div key={i} className="aspect-square bg-slate-100 dark:bg-slate-800 animate-pulse rounded-lg" />
                                    ))}
                                </div>
                            ) : topPins.length === 0 ? (
                                <p className="font-[var(--font-ui)] tracking-wide text-[11px] text-slate-400 dark:text-slate-500 py-6 text-center">No pins yet.</p>
                            ) : (
                                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                                    {topPins.map((pin) => (
                                        <div key={pin.id} className="relative aspect-square rounded-lg overflow-hidden group ring-1 ring-[#EAE4D9] dark:ring-[#2C2823]">
                                            <img
                                                src={pin.imageUrl ?? pin.image ?? pin.url}
                                                alt={pin.title ?? 'Pin'}
                                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                            {pin.likeCount != null && (
                                                <span className="font-[var(--font-ui)] tracking-wide absolute bottom-1.5 left-1.5 text-[9px] font-medium text-white bg-black/55 px-1.5 py-0.5 rounded-full leading-none">
                                                    ♥ {pin.likeCount.toLocaleString()}
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* sprocket holes */}
                        <div className="flex gap-2.5 px-5 pt-2 pb-4">
                            {[...Array(18)].map((_, i) => (
                                <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#EAE4D9] dark:bg-[#2C2823]" />
                            ))}
                        </div>
                    </Panel>

                    {/* Upcoming Schedule — call sheet */}
                    <Panel>
                        <PanelTitle>Upcoming Schedule</PanelTitle>
                        {loading ? (
                            [...Array(3)].map((_, i) => (
                                <div key={i} className="flex gap-3 py-3 border-b border-[#F0EBE1] dark:border-[#26221C] last:border-0">
                                    <div className="h-3 w-10 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
                                    <div className="flex-1 space-y-1.5">
                                        <div className="h-3.5 w-3/4 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
                                        <div className="h-3 w-1/2 bg-slate-100 dark:bg-slate-800 animate-pulse rounded" />
                                    </div>
                                </div>
                            ))
                        ) : upcomingSchedule.length === 0 ? (
                            <p className="font-[var(--font-ui)] tracking-wide text-[11px] text-slate-400 dark:text-slate-500 py-6 text-center">Nothing scheduled.</p>
                        ) : (
                            <div className="relative">
                                <div className="absolute left-[54px] top-1 bottom-1 w-px bg-[#EAE4D9] dark:bg-[#2C2823]" />
                                {upcomingSchedule.map((b) => (
                                    <div key={b.id} className="relative flex gap-4 py-3 border-b border-[#F0EBE1] dark:border-[#26221C] last:border-0">
                                        <span className="font-[var(--font-ui)] tracking-wide text-[10.5px] font-bold text-slate-400 dark:text-slate-500 uppercase min-w-[44px] pt-0.5">
                                            {formatScheduleDate(b.eventDate)}
                                        </span>
                                        <span className="relative z-10 w-1.5 h-1.5 mt-1.5 rounded-full bg-sky-500 dark:bg-sky-400 flex-shrink-0" />
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                                                {b.eventTitle ?? b.eventType ?? 'Photography Session'}
                                            </p>
                                            <p className="font-[var(--font-ui)] tracking-wide text-[10.5px] text-slate-400 dark:text-slate-500 truncate">
                                                {formatScheduleTime(b.eventDate)}{b.location ? ` · ${b.location}` : ''}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Panel>

                    {/* Quick Actions */}
                    <Panel>
                        <PanelTitle>Quick Actions</PanelTitle>
                        <div className="flex flex-wrap gap-2 mt-1">
                            <QuickActionButton icon={HiOutlineCamera} label="Upload Photo" onClick={() => {}} />
                            <QuickActionButton icon={HiOutlineStar}   label="Add Package"  onClick={() => {}} />
                        </div>
                    </Panel>

                </div>
            </div>
        </div>
    );
};

export default PhotographerDashboard;