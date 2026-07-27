// src/components/admin/NotificationBell.jsx

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    HiOutlineBell,
    HiOutlineFlag,
    HiOutlineUserAdd,
    HiOutlineShieldExclamation,
    HiOutlineX,
    HiOutlineSparkles,
} from 'react-icons/hi';
import {
    getAllNotifications,
    getUnreadNotificationCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
} from '../../services/notifications';

// ── Helpers ───────────────────────────────────────────────────────────────

const timeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'now';
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h`;
    const d = Math.floor(h / 24);
    if (d < 7) return `${d}d`;
    return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const getDayBucket = (dateStr) => {
    if (!dateStr) return 'Earlier';
    const date = new Date(dateStr);
    const now = new Date();
    const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86400000);
    if (diffDays <= 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return 'This week';
    return 'Earlier';
};

const BUCKET_ORDER = ['Today', 'Yesterday', 'This week', 'Earlier'];

// Admin-facing notification types — adjust/add as you introduce more backend types
const TYPE_META = {
    NEW_REPORT: { Icon: HiOutlineFlag, grad: 'from-rose-400 to-red-500' },
    NEW_USER_REGISTRATION: { Icon: HiOutlineUserAdd, grad: 'from-sky-400 to-blue-500' },
    ACCOUNT_SUSPENDED: { Icon: HiOutlineShieldExclamation, grad: 'from-amber-400 to-orange-500' },
    DEFAULT: { Icon: HiOutlineBell, grad: 'from-slate-400 to-slate-500' },
};

const getTypeMeta = (type) => TYPE_META[type] ?? TYPE_META.DEFAULT;

// ── Skeleton row ────────────────────────────────────────────────────────────

const NotifSkeleton = () => (
    <div className="flex items-start gap-3 px-5 py-4 animate-pulse">
        <div className="h-11 w-11 rounded-full bg-slate-200 shrink-0" />
        <div className="flex-1 space-y-2 pt-1">
            <div className="h-3 bg-slate-200 rounded-full w-4/5" />
            <div className="h-3 bg-slate-100 rounded-full w-2/5" />
        </div>
    </div>
);

// ── Notification row ──────────────────────────────────────────────────────

const NotifItem = ({ notif, onSelect }) => {
    const { Icon, grad } = getTypeMeta(notif.type);

    return (
        <button
            onClick={() => onSelect(notif)}
            className={`
                group w-full flex items-start gap-3.5 px-5 py-3.5 text-left
                transition-colors duration-150
                ${notif.read ? 'hover:bg-slate-50/80' : 'bg-sky-50/50 hover:bg-sky-50'}
            `}
        >
            <div className="relative shrink-0">
                <div className="h-11 w-11 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center ring-1 ring-slate-100">
                    <Icon className="h-5 w-5 text-slate-400" />
                </div>
                <span className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-gradient-to-br ${grad} flex items-center justify-center ring-[2.5px] ring-white`}>
                    <Icon className="h-2.5 w-2.5 text-white" strokeWidth={2.5} />
                </span>
            </div>

            <div className="flex-1 min-w-0 pt-0.5">
                <p className="text-[13.5px] text-slate-600 leading-snug">{notif.message}</p>
                <span className="text-xs text-slate-400 mt-1 block">{timeAgo(notif.createdAt)} ago</span>
            </div>

            {!notif.read && (
                <span className="shrink-0 mt-2 h-2 w-2 rounded-full bg-sky-500" />
            )}
        </button>
    );
};

// ── Main component ────────────────────────────────────────────────────────

const NotificationBell = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifLoading, setNotifLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [filter, setFilter] = useState('all'); // 'all' | 'unread'

    const navigate = useNavigate();
    const triggerRef = useRef(null);

    // ── Body scroll lock while drawer open ──────────────────────────────────
    useEffect(() => {
        document.body.style.overflow = isOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [isOpen]);

    // ── Escape to close ──────────────────────────────────────────────────────
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') setIsOpen(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, []);

    const fetchUnreadCount = useCallback(async () => {
        try {
            const count = await getUnreadNotificationCount();
            setUnreadCount(typeof count === 'number' ? count : count?.count ?? 0);
        } catch (err) {
            console.error(err);
        }
    }, []);

    const fetchNotifications = useCallback(async () => {
        setNotifLoading(true);
        try {
            const data = await getAllNotifications();
            setNotifications(Array.isArray(data) ? data : data?.content ?? []);
        } catch (err) {
            console.error(err);
        } finally {
            setNotifLoading(false);
        }
    }, []);

    // Poll unread count regardless of drawer state
    useEffect(() => {
        fetchUnreadCount();
        const interval = setInterval(fetchUnreadCount, 30000);
        return () => clearInterval(interval);
    }, [fetchUnreadCount]);

    const handleToggle = () => {
        if (!isOpen) fetchNotifications();
        setIsOpen((v) => !v);
    };

    const handleSelect = async (notification) => {
        try {
            if (!notification.read) {
                await markNotificationAsRead(notification.id);
                setNotifications((prev) =>
                    prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n))
                );
                setUnreadCount((prev) => Math.max(0, prev - 1));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsOpen(false);
            if (notification.link) navigate(notification.link);
        }
    };

    const handleMarkAllRead = async () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setUnreadCount(0);
        try {
            await markAllNotificationsAsRead();
        } catch (err) {
            console.error(err);
        }
    };

    const groupedNotifications = useMemo(() => {
        const filtered = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;
        const groups = {};
        filtered.forEach((n) => {
            const bucket = getDayBucket(n.createdAt);
            if (!groups[bucket]) groups[bucket] = [];
            groups[bucket].push(n);
        });
        return BUCKET_ORDER.filter((bucket) => groups[bucket]?.length).map((bucket) => ({
            bucket,
            items: groups[bucket],
        }));
    }, [notifications, filter]);

    return (
        <>
            <button
                ref={triggerRef}
                onClick={handleToggle}
                className="relative p-2 rounded-full text-white hover:text-sky-400 hover:bg-slate-700/50 transition-colors"
                aria-label="Notifications"
            >
                <HiOutlineBell className="h-6 w-6" />
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 min-w-[16px] h-4 px-0.5 flex items-center justify-center rounded-full bg-rose-500 ring-2 ring-slate-800 text-[9px] font-bold text-white leading-none">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Backdrop */}
            <div
                onClick={() => setIsOpen(false)}
                className={`fixed inset-0 z-[60] bg-slate-900/20 backdrop-[2px] transition-opacity duration-300 ${
                    isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                }`}
            />

            {/* Drawer */}
            <div
                className={`fixed top-0 right-0 z-[70] h-[100dvh] w-full max-w-[420px] bg-white
                    flex flex-col shadow-[-8px_0_40px_-12px_rgba(0,0,0,0.15)]
                    transform transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]
                    ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
                role="dialog"
                aria-label="Notifications"
            >
                <div className="shrink-0 px-6 pt-6 pb-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-3xl font-['Montserrat'] text-slate-600">Notifications</h3>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="p-2 -mr-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                            aria-label="Close"
                        >
                            <HiOutlineX className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                        <div className="inline-flex items-center bg-slate-100 rounded-full p-1">
                            {['all', 'unread'].map((f) => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                                        filter === f
                                            ? 'bg-white text-slate-800 shadow-sm'
                                            : 'text-slate-500 hover:text-slate-700'
                                    }`}
                                >
                                    {f === 'all' ? 'All' : `Unread${unreadCount ? ` · ${unreadCount}` : ''}`}
                                </button>
                            ))}
                        </div>

                        {unreadCount > 0 && (
                            <button
                                onClick={handleMarkAllRead}
                                className="text-xs font-semibold text-sky-600 hover:text-sky-700 transition-colors"
                            >
                                Mark all read
                            </button>
                        )}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {notifLoading ? (
                        <div>
                            {Array.from({ length: 6 }).map((_, i) => <NotifSkeleton key={i} />)}
                        </div>
                    ) : groupedNotifications.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center gap-4 px-8 -mt-8">
                            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-sky-50 to-slate-100 flex items-center justify-center">
                                <HiOutlineSparkles className="h-7 w-7 text-sky-400" />
                            </div>
                            <div className="text-center">
                                <p className="text-sm font-semibold text-slate-700">
                                    {filter === 'unread' ? "You're all caught up" : 'Nothing here yet'}
                                </p>
                                <p className="text-xs text-slate-400 mt-1 max-w-[220px]">
                                    {filter === 'unread'
                                        ? 'No unread notifications right now.'
                                        : 'New reports and user registrations will show up here.'}
                                </p>
                            </div>
                        </div>
                    ) : (
                        groupedNotifications.map(({ bucket, items }) => (
                            <div key={bucket}>
                                <div className="sticky top-0 z-10 bg-white px-6 pt-4 pb-2 border-b border-slate-50">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
                                        {bucket}
                                    </span>
                                </div>
                                <div>
                                    {items.map((notif) => (
                                        <NotifItem key={notif.id} notif={notif} onSelect={handleSelect} />
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </>
    );
};

export default NotificationBell;