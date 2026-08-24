// src/pages/NotificationsPage.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    HiOutlineBell,
    HiOutlineCheckCircle,
    HiOutlineUserAdd,
    HiOutlineHeart,
    HiOutlineChat,
    HiOutlineUserGroup,
    HiOutlinePhotograph,
    HiOutlineFilter,
    HiOutlineRefresh,
    HiCheck,
} from 'react-icons/hi';
import {
    getAllNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
} from '../../services/notifications';

// ── Helpers ───────────────────────────────────────────────────────────────────

const timeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1)  return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    if (d < 7)  return `${d}d ago`;
    return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
    });
};

const TYPE_META = {
    FRIEND_REQUEST: {
        Icon:  HiOutlineUserAdd,
        bg:    'bg-sky-100 dark:bg-sky-900/40',
        text:  'text-sky-600 dark:text-sky-400',
        badge: 'bg-sky-50 text-sky-600 border-sky-200 dark:bg-sky-900/30 dark:text-sky-400 dark:border-sky-800',
        label: 'Friend Request',
    },
    FRIEND_ACCEPT: {
        Icon:  HiOutlineUserGroup,
        bg:    'bg-green-100 dark:bg-green-900/40',
        text:  'text-green-600 dark:text-green-400',
        badge: 'bg-green-50 text-green-600 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800',
        label: 'New Friend',
    },
    LIKE: {
        Icon:  HiOutlineHeart,
        bg:    'bg-red-100 dark:bg-red-900/40',
        text:  'text-red-500 dark:text-red-400',
        badge: 'bg-red-50 text-red-500 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800',
        label: 'Like',
    },
    COMMENT: {
        Icon:  HiOutlineChat,
        bg:    'bg-violet-100 dark:bg-violet-900/40',
        text:  'text-violet-600 dark:text-violet-400',
        badge: 'bg-violet-50 text-violet-600 border-violet-200 dark:bg-violet-900/30 dark:text-violet-400 dark:border-violet-800',
        label: 'Comment',
    },
    POST: {
        Icon:  HiOutlinePhotograph,
        bg:    'bg-amber-100 dark:bg-amber-900/40',
        text:  'text-amber-600 dark:text-amber-400',
        badge: 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800',
        label: 'Post',
    },
    DEFAULT: {
        Icon:  HiOutlineBell,
        bg:    'bg-slate-100 dark:bg-slate-800',
        text:  'text-slate-500 dark:text-slate-400',
        badge: 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
        label: 'Other',
    },
};

const getTypeMeta = (type) => TYPE_META[type] ?? TYPE_META.DEFAULT;

const parseMessage = (message, senderName) => {
    if (!senderName || !message) return <span>{message}</span>;
    const idx = message.indexOf(senderName);
    if (idx === -1) return <span>{message}</span>;
    return (
        <>
            {message.slice(0, idx)}
            <span className="font-semibold text-slate-900 dark:text-slate-100">{senderName}</span>
            {message.slice(idx + senderName.length)}
        </>
    );
};

// Groups notifications by date label
const groupByDate = (notifications) => {
    const groups = {};
    notifications.forEach((n) => {
        const date = n.createdAt ? new Date(n.createdAt) : null;
        let label = 'Earlier';
        if (date) {
            const diff = Date.now() - date.getTime();
            const days = Math.floor(diff / 86400000);
            if (days === 0) label = 'Today';
            else if (days === 1) label = 'Yesterday';
            else if (days < 7) label = 'This week';
        }
        if (!groups[label]) groups[label] = [];
        groups[label].push(n);
    });

    // Preserve a sensible order
    const ORDER = ['Today', 'Yesterday', 'This week', 'Earlier'];
    return Object.entries(groups).sort(
        ([a], [b]) => ORDER.indexOf(a) - ORDER.indexOf(b)
    );
};

// ── Filter tabs ───────────────────────────────────────────────────────────────

const FILTERS = [
    { key: 'all',            label: 'All'            },
    { key: 'unread',         label: 'Unread'         },
    { key: 'FRIEND_REQUEST', label: 'Friend Requests' },
    { key: 'LIKE',           label: 'Likes'          },
    { key: 'COMMENT',        label: 'Comments'       },
];

// ── NotifCard ─────────────────────────────────────────────────────────────────

const NotifCard = ({ notif, onMarkRead }) => {
    const { Icon, bg, text } = getTypeMeta(notif.type);
    const senderName    = notif.senderName ?? notif.sender?.fullName ?? notif.sender?.name ?? null;
    const senderPic     = notif.senderAvatar ?? notif.sender?.profilePicture ?? null;
    const senderInitial = senderName ? senderName[0].toUpperCase() : '?';

    return (
        <div
            className={`
                group relative flex items-start gap-4 p-5 rounded-md border transition-all duration-200
                ${notif.read
                    ? 'bg-white border-slate-100 hover:border-slate-200 hover:shadow-sm dark:bg-slate-900 dark:border-slate-800 dark:hover:border-slate-700'
                    : 'bg-gradient-to-r from-sky-50/80 to-white border-sky-100 shadow-sm hover:shadow-md dark:from-sky-950/40 dark:to-slate-900 dark:border-sky-900'
                }
            `}
        >
            {/* Unread accent bar */}
            {!notif.read && (
                <span className="absolute left-0 top-0 bottom-0 w-1 rounded-r-full bg-sky-500 dark:bg-sky-400" />
            )}

            {/* Avatar + badge */}
            <div className="relative shrink-0">
                <div className="h-12 w-12 rounded-md overflow-hidden bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center ring-2 ring-white dark:ring-slate-900 shadow">
                    {senderPic ? (
                        <img src={senderPic} alt={senderName ?? ''} className="h-full w-full object-cover" />
                    ) : (
                        <span className="text-base font-bold text-white">{senderInitial}</span>
                    )}
                </div>
                <span className={`absolute -bottom-1 -right-1 h-6 w-6 rounded-full flex items-center justify-center ring-2 ring-white dark:ring-slate-900 ${bg}`}>
                    <Icon className={`h-3.5 w-3.5 ${text}`} />
                </span>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {parseMessage(notif.message, senderName)}
                </p>

                <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <span className="text-xs text-slate-400 dark:text-slate-500">{timeAgo(notif.createdAt)}</span>

                    {/* Type pill */}
                    {notif.type && notif.type !== 'DEFAULT' && (
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${getTypeMeta(notif.type).badge}`}>
                            {getTypeMeta(notif.type).label}
                        </span>
                    )}
                </div>
            </div>

            {/* Mark as read */}
            {!notif.read ? (
                <button
                    onClick={() => onMarkRead(notif.id)}
                    title="Mark as read"
                    className="shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-sky-600 hover:bg-sky-100 border border-sky-200 hover:border-sky-300 dark:text-sky-400 dark:hover:bg-sky-900/40 dark:border-sky-800 dark:hover:border-sky-700"
                >
                    <HiOutlineCheckCircle className="h-3.5 w-3.5" />
                    Mark read
                </button>
            ) : (
                <span className="shrink-0 h-6 w-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <HiCheck className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                </span>
            )}
        </div>
    );
};

// ── Skeleton loader ───────────────────────────────────────────────────────────

const SkeletonCard = () => (
    <div className="flex items-start gap-4 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse">
        <div className="h-12 w-12 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
        <div className="flex-1 space-y-2 pt-1">
            <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full w-3/4" />
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-1/2" />
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-1/4" />
        </div>
    </div>
);

// ── Empty state ───────────────────────────────────────────────────────────────

const EmptyState = ({ filter }) => (
    <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <div className="h-20 w-20 rounded-full bg-gradient-to-br from-sky-100 to-slate-100 dark:from-sky-950/50 dark:to-slate-800 flex items-center justify-center shadow-inner">
            <HiOutlineBell className="h-9 w-9 text-sky-400 dark:text-sky-500" />
        </div>
        <div>
            <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">
                {filter === 'unread' ? 'All caught up!' : 'Nothing here yet'}
            </p>
            <p className="text-sm text-slate-400 dark:text-slate-500 mt-1 max-w-xs">
                {filter === 'unread'
                    ? "You've read all your notifications. Check back later."
                    : "When something happens, you'll see it here."}
            </p>
        </div>
    </div>
);

// ── Page ──────────────────────────────────────────────────────────────────────

const NotificationsPage = () => {
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);
    const [loading,       setLoading]       = useState(true);
    const [refreshing,    setRefreshing]    = useState(false);
    const [activeFilter,  setActiveFilter]  = useState('all');

    const unreadCount = notifications.filter(n => !n.read).length;

    // ── Fetch ─────────────────────────────────────────────────────────────────

    const fetchNotifications = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        else setRefreshing(true);
        try {
            const data = await getAllNotifications();
            setNotifications(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Failed to fetch notifications:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

    // ── Handlers ──────────────────────────────────────────────────────────────

    const handleMarkAsRead = async (notifId) => {
        try {
            await markNotificationAsRead(notifId);
            setNotifications(prev =>
                prev.map(n => n.id === notifId ? { ...n, read: true } : n)
            );
        } catch (err) {
            console.error('Failed to mark as read:', err);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await markAllNotificationsAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        } catch (err) {
            console.error('Failed to mark all as read:', err);
        }
    };

    // ── Filtering ─────────────────────────────────────────────────────────────

    const filtered = notifications.filter(n => {
        if (activeFilter === 'all')    return true;
        if (activeFilter === 'unread') return !n.read;
        return n.type === activeFilter;
    });

    const grouped = groupByDate(filtered);

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-black">
            <div className="max-w-3xl mx-auto px-4 sm:px-6">

                {/* ── Page header ── */}
                <div className="flex items-start justify-between mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Notifications</h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            {unreadCount > 0
                                ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}`
                                : 'All notifications'
                            }
                        </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 mt-1">
                        {/* Refresh */}
                        <button
                            onClick={() => fetchNotifications(true)}
                            disabled={refreshing}
                            className="p-2 rounded-full text-slate-500 hover:text-sky-600 hover:bg-white border border-slate-200 hover:border-sky-200 transition-all disabled:opacity-40 dark:text-slate-400 dark:hover:text-sky-400 dark:hover:bg-slate-900 dark:border-slate-800 dark:hover:border-sky-800"
                            title="Refresh"
                        >
                            <HiOutlineRefresh className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                        </button>

                        {/* Mark all read */}
                        {unreadCount > 0 && (
                            <button
                                onClick={handleMarkAllRead}
                                className="flex items-center gap-2 px-4 py-2 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold shadow-sm hover:shadow-md transition-all duration-200 dark:bg-sky-600 dark:hover:bg-sky-500"
                            >
                                <HiOutlineCheckCircle className="h-4 w-4" />
                                Mark all read
                            </button>
                        )}
                    </div>
                </div>

                {/* ── Stats strip ── */}
                {!loading && notifications.length > 0 && (
                    <div className="grid grid-cols-3 gap-3 mb-7">
                        {[
                            { label: 'Total',  value: notifications.length,                         color: 'text-slate-700 dark:text-slate-200' },
                            { label: 'Unread', value: unreadCount,                                  color: 'text-sky-600 dark:text-sky-400'   },
                            { label: 'Read',   value: notifications.length - unreadCount,           color: 'text-green-600 dark:text-green-400' },
                        ].map(({ label, value, color }) => (
                            <div key={label} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 px-5 py-4 shadow-sm text-center">
                                <p className={`text-2xl font-bold ${color}`}>{value}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">{label}</p>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── Filter tabs ── */}
                <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1 scrollbar-none">
                    <HiOutlineFilter className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" />
                    {FILTERS.map(({ key, label }) => {
                        const count = key === 'all'
                            ? notifications.length
                            : key === 'unread'
                                ? notifications.filter(n => !n.read).length
                                : notifications.filter(n => n.type === key).length;

                        return (
                            <button
                                key={key}
                                onClick={() => setActiveFilter(key)}
                                className={`
                                    flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium
                                    whitespace-nowrap border transition-all duration-200 shrink-0
                                    ${activeFilter === key
                                        ? 'bg-sky-500 text-white border-sky-500 shadow-sm dark:bg-sky-600 dark:border-sky-600'
                                        : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300 hover:text-sky-600 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800 dark:hover:border-sky-800 dark:hover:text-sky-400'
                                    }
                                `}
                            >
                                {label}
                                {count > 0 && (
                                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                                        activeFilter === key
                                            ? 'bg-white/25 text-white'
                                            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                                    }`}>
                                        {count}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* ── Content ── */}
                {loading ? (
                    <div className="space-y-3">
                        {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <EmptyState filter={activeFilter} />
                ) : (
                    <div className="space-y-8">
                        {grouped.map(([label, items]) => (
                            <section key={label}>
                                {/* Date group header */}
                                <div className="flex items-center gap-3 mb-3">
                                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                        {label}
                                    </span>
                                    <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                                    <span className="text-xs text-slate-400 dark:text-slate-500">{items.length}</span>
                                </div>

                                <div className="space-y-2.5">
                                    {items.map(notif => (
                                        <NotifCard
                                            key={notif.id}
                                            notif={notif}
                                            onMarkRead={handleMarkAsRead}
                                        />
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationsPage;