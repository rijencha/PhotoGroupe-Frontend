import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
    HiOutlinePhotograph,
    HiOutlineSearch,
    HiOutlineBell,
    HiOutlineUserAdd,
    HiOutlineHeart,
    HiOutlineChat,
    HiOutlineUserGroup,
    HiOutlinePhotograph as HiOutlinePhoto,
    HiOutlineX,
    HiOutlineMenu,
    HiOutlineSparkles,
} from 'react-icons/hi';
import { useAuth } from '../../context/AuthContext';
import {
    getAllNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
} from '../../services/notifications';
import logo from '../../assets/Photogroupe Logo.png';
import { useHomeRefresh } from '../../context/HomeRefreshContext';

// ── Helpers ───────────────────────────────────────────────────────────────────

const timeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1)  return 'now';
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h`;
    const d = Math.floor(h / 24);
    if (d < 7)  return `${d}d`;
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

const TYPE_META = {
    FRIEND_REQUEST: { Icon: HiOutlineUserAdd,  grad: 'from-sky-400 to-blue-500' },
    FRIEND_ACCEPT:  { Icon: HiOutlineUserGroup, grad: 'from-emerald-400 to-teal-500' },
    LIKE:           { Icon: HiOutlineHeart,     grad: 'from-rose-400 to-pink-500' },
    COMMENT:        { Icon: HiOutlineChat,      grad: 'from-violet-400 to-purple-500' },
    POST:           { Icon: HiOutlinePhoto,     grad: 'from-amber-400 to-orange-500' },
    DEFAULT:        { Icon: HiOutlineBell,      grad: 'from-slate-400 to-slate-500' },
};

const getTypeMeta = (type) => TYPE_META[type] ?? TYPE_META.DEFAULT;

const parseMessage = (message, senderName) => {
    if (!senderName || !message) return <span>{message}</span>;
    const idx = message.indexOf(senderName);
    if (idx === -1) return <span>{message}</span>;
    const before = message.slice(0, idx);
    const after  = message.slice(idx + senderName.length);
    return (
        <>
            {before}
            <span className="font-semibold text-slate-900 dark:text-slate-100">{senderName}</span>
            {after}
        </>
    );
};

// ── Skeleton row ────────────────────────────────────────────────────────────

const NotifSkeleton = () => (
    <div className="flex items-start gap-3 px-5 py-4 animate-pulse">
        <div className="h-11 w-11 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
        <div className="flex-1 space-y-2 pt-1">
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-4/5" />
            <div className="h-3 bg-slate-100 dark:bg-slate-800/60 rounded-full w-2/5" />
        </div>
    </div>
);

// ── Notification row ──────────────────────────────────────────────────────────

const NotifItem = ({ notif, onSelect }) => {
    const { Icon, grad } = getTypeMeta(notif.type);

    const senderName    = notif.senderName ?? notif.sender?.fullName ?? notif.sender?.name ?? null;
    const senderPic     = notif.senderAvatar ?? notif.sender?.profilePicture ?? null;
    const senderInitial = senderName ? senderName[0].toUpperCase() : '?';

    return (
        <button
            onClick={() => onSelect(notif)}
            className={`
                group w-full flex items-start gap-3.5 px-5 py-3.5 text-left
                transition-colors duration-150
                ${notif.read
                    ? 'hover:bg-slate-50/80 dark:hover:bg-slate-900/60'
                    : 'bg-sky-50/50 hover:bg-sky-50 dark:bg-sky-500/10 dark:hover:bg-sky-500/15'}
            `}
        >
            {/* Avatar with gradient type badge */}
            <div className="relative shrink-0">
                <div className="h-11 w-11 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center ring-1 ring-slate-100 dark:text-slate-100 dark:ring-slate-700">
                    {senderPic ? (
                        <img
                            src={`${senderPic}${senderPic.includes('?') ? '&' : '?'}v=${notif.senderUpdatedAt ?? Date.now()}`}
                            alt={senderName ?? ''}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <span className="text-sm font-semibold text-slate-500 dark:text-slate-100">{senderInitial}</span>
                    )}
                </div>
                <span className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-gradient-to-br ${grad} flex items-center justify-center ring-[2.5px] ring-white dark:ring-black`}>
                    <Icon className="h-2.5 w-2.5 text-white" strokeWidth={2.5} />
                </span>
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0 pt-0.5">
                <p className="text-[13.5px] text-slate-600 dark:text-slate-300 leading-snug">
                    {parseMessage(notif.message, senderName)}
                </p>
                <span className="text-xs text-slate-400 dark:text-slate-500 mt-1 block">{timeAgo(notif.createdAt)} ago</span>
            </div>

            {/* Unread indicator */}
            {!notif.read && (
                <span className="shrink-0 mt-2 h-2 w-2 rounded-full bg-sky-500 dark:bg-sky-400" />
            )}
        </button>
    );
};

// ── Main Header ───────────────────────────────────────────────────────────────

const Header = () => {
    const { currentUser, logout } = useAuth();

    const [notifications, setNotifications] = useState([]);
    const [notifLoading,  setNotifLoading]  = useState(false);
    const [isNotifOpen,   setIsNotifOpen]   = useState(false);
    const [filter,        setFilter]        = useState('all'); // 'all' | 'unread'
    const [searchQuery,   setSearchQuery]   = useState('');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const navigate = useNavigate();
    const notifRef = useRef(null);

    const initials = currentUser?.fullName
        ? currentUser.fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
        : currentUser?.username?.slice(0, 2).toUpperCase() ?? '?';

    const unreadCount = notifications.filter(n => !n.read).length;

    // ── Body scroll lock while drawer open ──────────────────────────────────
    useEffect(() => {
        document.body.style.overflow = isNotifOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [isNotifOpen]);

    // ── Escape to close ──────────────────────────────────────────────────────
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') setIsNotifOpen(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, []);

    const { pathname } = useLocation();
    const { triggerHomeRefresh } = useHomeRefresh();

    const handleLogoClick = (e) => {
        if (pathname === '/') {
            e.preventDefault();
            triggerHomeRefresh();
        }
    };

    // ── Fetch ─────────────────────────────────────────────────────────────────

    const fetchNotifications = useCallback(async () => {
        if (!currentUser) return;
        setNotifLoading(true);
        try {
            const data = await getAllNotifications();
            setNotifications(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Failed to load notifications:', err);
        } finally {
            setNotifLoading(false);
        }
    }, [currentUser]);

    useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

    // ── Handlers ──────────────────────────────────────────────────────────────

    const handleToggleNotif = () => {
        if (!isNotifOpen) fetchNotifications();
        setIsNotifOpen(v => !v);
    };

    const handleSelectNotification = async (notif) => {
        try {
            if (!notif.read) {
                setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
                await markNotificationAsRead(notif.id);
            }
        } catch (err) {
            console.error('Failed to mark as read:', err);
        } finally {
            setIsNotifOpen(false);
            if (notif.link) navigate(notif.link);
        }
    };

    const handleMarkAllRead = async () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        try {
            await markAllNotificationsAsRead();
        } catch (err) {
            console.error('Failed to mark all as read:', err);
        }
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
        }
    };

    // ── Grouped + filtered notifications ────────────────────────────────────

    const groupedNotifications = useMemo(() => {
        const filtered = filter === 'unread'
            ? notifications.filter(n => !n.read)
            : notifications;

        const groups = {};
        filtered.forEach(n => {
            const bucket = getDayBucket(n.createdAt);
            if (!groups[bucket]) groups[bucket] = [];
            groups[bucket].push(n);
        });

        return BUCKET_ORDER
            .filter(bucket => groups[bucket]?.length)
            .map(bucket => ({ bucket, items: groups[bucket] }));
    }, [notifications, filter]);

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <header className="bg-white dark:bg-black shadow-sm sticky top-0 z-50">
            <div className="w-full mx-auto px-4 py-0 sm:px-6 lg:px-8">
                <div className="flex items-center gap-4 h-16">

                    {/* Logo */}
                    <NavLink to="/" onClick={handleLogoClick} className="flex items-center gap-2 text-2xl font-bold text-slate-800 shrink-0 dark:text-slate-100">
                        <img src={logo} alt="PhotoGroupe" className="h-8 w-8 object-contain" />
                        <span className="hidden sm:block">PhotoGroupe</span>
                    </NavLink>

                    {/* Search */}
                    <form onSubmit={handleSearchSubmit} className="flex-1 relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <HiOutlineSearch className="h-5 w-5 text-gray-800 dark:text-slate-400" />
                        </div>
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search pins and users"
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-700 rounded-xl text-sm bg-slate-200 dark:bg-black focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 placeholder-gray-800 dark:placeholder-slate-400 dark:text-slate-100"
                        />
                    </form>

                    {/* ── Authenticated ── */}
                    {currentUser ? (
                        <div className="flex items-center gap-2 shrink-0">

                            <button
                                onClick={() => navigate('/top-photographers')}
                                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs rounded-full border border-sky-500 bg-transparent hover:bg-sky-50 text-sky-600 sm:px-5 sm:py-2 sm:text-sm font-semibold transition-all duration-200 dark:hover:bg-slate-800 dark:text-sky-400 dark:border-sky-400"
                            >
                                <HiOutlinePhotograph className="h-3 w-3 sm:h-4 sm:w-4" />
                                Book Now
                            </button>

                            {/* Notifications trigger */}
                            <div className="relative" ref={notifRef}>
                                <button
                                    onClick={handleToggleNotif}
                                    className="relative p-2 rounded-full text-slate-700 hover:text-sky-600 hover:bg-slate-100 dark:text-white hover:dark:bg-slate-700/50  transition-colors"
                                    aria-label="Notifications"
                                >
                                    <HiOutlineBell className="h-6 w-6" />
                                    {unreadCount > 0 && (
                                        <span className="absolute top-1 right-1 min-w-[16px] h-4 px-0.5 flex items-center justify-center rounded-full bg-rose-500 ring-2 ring-white text-[9px] font-bold text-white leading-none">
                                            {unreadCount > 99 ? '99+' : unreadCount}
                                        </span>
                                    )}
                                </button>
                            </div>

                            {/* Avatar → profile */}
                            <NavLink to={`/profile/${currentUser.id}`}>
                                <div className="h-9 w-9 rounded-full overflow-hidden bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center ring-2 ring-white dark:ring-slate-800 shadow-sm hover:ring-sky-400 transition">
                                    {currentUser.profilePicture ? (
                                        <img
                                            src={`${currentUser.profilePicture}${currentUser.profilePicture.includes('?') ? '&' : '?'}v=${currentUser.updatedAt ?? Date.now()}`}
                                            alt="Profile"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-sm font-bold text-white">{initials}</span>
                                    )}
                                </div>
                            </NavLink>

                            <button
                                onClick={() => setIsMobileMenuOpen(v => !v)}
                                className="md:hidden p-2 rounded-full text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                aria-label="Open menu"
                            >
                                {isMobileMenuOpen
                                    ? <HiOutlineX    className="h-6 w-6" />
                                    : <HiOutlineMenu className="h-6 w-6" />}
                            </button>
                        </div>

                    ) : (
                        <div className="flex items-center gap-2 shrink-0">
                            <nav className="hidden md:flex items-center gap-1 mr-2">
                                {/* <NavLink to="/" end className={({ isActive }) =>
                                    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive ? 'text-sky-600 dark:text-sky-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'}`
                                }>
                                    Home
                                </NavLink> */}
                                <NavLink 
                                    to="/about" 
                                    end 
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={({ isActive }) =>
                                        `px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive ? 'text-sky-600 dark:text-sky-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'}`
                                    }
                                >
                                    About us
                                </NavLink>
                                <NavLink to="/explore" className={({ isActive }) =>
                                    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive ? 'text-sky-600 dark:text-sky-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'}`
                                }>
                                    Explore
                                </NavLink>
                            </nav>
                            <NavLink to="/auth" className="text-slate-700 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 px-4 py-2 rounded-md text-sm font-medium">
                                Log In
                            </NavLink>
                            <NavLink to="/auth" state={{ signup: true }} className="bg-sky-500 text-white px-4 py-2 rounded-full hover:bg-sky-600 text-sm font-medium shadow-sm">
                                Sign Up
                            </NavLink>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Notification drawer (portal-style, outside header flow) ── */}

            {/* Backdrop */}
            <div
                onClick={() => setIsNotifOpen(false)}
                className={`fixed inset-0 z-[60] bg-slate-900/20 backdrop-[2px] transition-opacity duration-300 ${
                    isNotifOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                }`}
            />

            {/* Drawer */}
            <div
                className={`fixed top-0 right-0 z-[70] h-[100dvh] w-full max-w-[420px] bg-white
                    flex flex-col shadow-[-8px_0_40px_-12px_rgba(0,0,0,0.15)]
                    transform transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] dark:bg-black
                    ${isNotifOpen ? 'translate-x-0' : 'translate-x-full'}`}
                role="dialog"
                aria-label="Notifications"
            >
                {/* Header */}
                <div className="shrink-0 px-6 pt-6 pb-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-3xl font-['Montserrat'] text-slate-600 dark:text-slate-100">
                            Notifications
                        </h3>
                        <button
                            onClick={() => setIsNotifOpen(false)}
                            className="p-2 -mr-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                            aria-label="Close"
                        >
                            <HiOutlineX className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Filter tabs + mark all read */}
                    <div className="flex items-center justify-between mt-4">
                        <div className="inline-flex items-center bg-slate-100 dark:bg-slate-900 rounded-full p-1">
                            {['all', 'unread'].map(f => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                                        filter === f
                                            ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm'
                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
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

                {/* Body */}
                <div className="flex-1 overflow-y-auto">
                    {notifLoading ? (
                        <div>
                            {Array.from({ length: 6 }).map((_, i) => <NotifSkeleton key={i} />)}
                        </div>
                    ) : groupedNotifications.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center gap-4 px-8 -mt-8">
                            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-sky-50 to-slate-100 dark:from-sky-500/10 dark:to-slate-800/50 flex items-center justify-center">
                                <HiOutlineSparkles className="h-7 w-7 text-sky-400 dark:text-sky-500" />
                            </div>
                            <div className="text-center">
                                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                    {filter === 'unread' ? "You're all caught up" : 'Nothing here yet'}
                                </p>
                                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-[220px]">
                                    {filter === 'unread'
                                        ? 'No unread notifications right now.'
                                        : 'New activity on your bookings and pins will show up here.'}
                                </p>
                            </div>
                        </div>
                    ) : (
                        groupedNotifications.map(({ bucket, items }) => (
                            <div key={bucket}>
                                <div className="sticky top-0 z-10 bg-white px-6 pt-4 pb-2 border-b border-slate-50 dark:bg-black dark:border-slate-800">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                                        {bucket}
                                    </span>
                                </div>
                                <div>
                                    {items.map(notif => (
                                        <NotifItem key={notif.id} notif={notif} onSelect={handleSelectNotification} />
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                {groupedNotifications.length > 0 && (
                    <div className="shrink-0 p-4 border-t border-slate-100 dark:border-black">
                        <button
                            onClick={() => { navigate('/notifications'); setIsNotifOpen(false); }}
                            className="w-full py-2.5 rounded-xl text-sm font-semibold text-sky-600 bg-slate-50 hover:bg-slate-100 transition-colors dark:text-sky-400 dark:bg-black dark:hover:bg-slate-700"
                        >
                            View all notifications
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;