// // src/components/layout/Header.jsx

// import React, { useState, useEffect, useRef } from 'react';
// import { NavLink, useNavigate } from 'react-router-dom';
// import {
//     HiOutlinePhotograph,
//     HiOutlineSearch,
//     HiOutlineBell,
//     HiOutlineCheckCircle,
//     HiOutlineMenu,
//     HiOutlineX,
// } from 'react-icons/hi';
// import { useAuth } from '../../context/AuthContext';

// const Header = () => {
//     const { currentUser, logout } = useAuth();

//     const [notifications,    setNotifications]    = useState([]);
//     const [isNotifOpen,      setIsNotifOpen]      = useState(false);
//     // const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
//     const [searchQuery,      setSearchQuery]      = useState('');

//     const navigate = useNavigate();
//     const notifRef = useRef(null);

//     // ✅ Match your UserSummary fields
//     const initials = currentUser?.fullName
//         ? currentUser.fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
//         : currentUser?.username?.slice(0, 2).toUpperCase() ?? '?';
//         console.log('currentUser:', currentUser);

//     // ── Close notification dropdown on outside click ───────────────────────────

//     useEffect(() => {
//         const handler = (e) => {
//             if (notifRef.current && !notifRef.current.contains(e.target)) {
//                 setIsNotifOpen(false);
//             }
//         };
//         document.addEventListener('mousedown', handler);
//         return () => document.removeEventListener('mousedown', handler);
//     }, []);

//     // ── Fetch notifications ───────────────────────────────────────────────────

//     useEffect(() => {
//         if (!currentUser) return;
//         // TODO: replace with real API call e.g.:
//         // fetchNotifications(currentUser.id).then(setNotifications);
//         setNotifications([]);
//     }, [currentUser]);

//     // ── Handlers ──────────────────────────────────────────────────────────────

//     const handleSearchSubmit = (e) => {
//         e.preventDefault();
//         if (searchQuery.trim()) {
//             navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
//             setSearchQuery('');
//         }
//     };

//     const handleLogout = async () => {
//         await logout();
//         navigate('/');
//     };

//     const unreadCount = notifications.filter(n => !n.read).length;

//     // ── Render ────────────────────────────────────────────────────────────────

//     return (
//         <header className="bg-white shadow-sm sticky top-0 z-50">
//             <div className="w-full mx-auto px-4 sm:px-6 lg:px-8">
//                 <div className="flex items-center gap-4 h-16">

//                     {/* Logo */}
//                     <NavLink to="/" className="flex items-center gap-2 text-2xl font-bold text-slate-800 shrink-0">
//                         <HiOutlinePhotograph className="h-8 w-8 text-sky-500" />
//                         <span className="hidden sm:block">PhotoGroupe</span>
//                     </NavLink>

//                     {/* Search */}
//                     <form onSubmit={handleSearchSubmit} className="flex-1 relative">
//                         <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                             <HiOutlineSearch className="h-5 w-5 text-gray-800" />
//                         </div>
//                         <input
//                             type="search"
//                             value={searchQuery}
//                             onChange={(e) => setSearchQuery(e.target.value)}
//                             placeholder="Search pins and users"
//                             className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl text-sm bg-slate-200 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 placeholder-gray-800"
//                         />
//                     </form>

//                     {/* ── Authenticated ── */}
//                     {currentUser ? (
//                         <div className="flex items-center gap-2 shrink-0">

//                             {/* PhotoGroupe Button */}
//                             <button
//                                 onClick={() => navigate('/top-photographers')}
//                                 className="inline-flex items-center gap-2 px-3 py-1.5 text-xs rounded-full border border-sky-500 bg-transparent hover:bg-sky-50 text-sky-600 sm:px-5 sm:py-2 sm:text-sm font-semibold transition-all duration-200"
//                             >
//                                 <HiOutlinePhotograph className="h-3 w-3 sm:h-4 sm:w-4" />
//                                 Book Now
//                             </button>

//                             {/* Notifications */}
//                             <div className="relative" ref={notifRef}>
//                                 <button
//                                     onClick={() => setIsNotifOpen(v => !v)}
//                                     className="relative p-2 rounded-full text-slate-700 hover:text-sky-600 hover:bg-slate-100 transition-colors"
//                                     aria-label="Notifications"
//                                 >
//                                     <HiOutlineBell className="h-6 w-6" />
//                                     {unreadCount > 0 && (
//                                         <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
//                                     )}
//                                 </button>

//                                 {isNotifOpen && (
//                                     <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg z-50 ring-1 ring-black/5 overflow-hidden">
//                                         <div className="px-4 py-3 font-semibold text-slate-800 border-b border-slate-100">
//                                             Notifications
//                                         </div>
//                                         <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
//                                             {notifications.length === 0 ? (
//                                                 <p className="text-sm text-slate-500 text-center py-6">
//                                                     No new notifications.
//                                                 </p>
//                                             ) : notifications.map(notif => (
//                                                 <div key={notif.id} className="px-4 py-3 hover:bg-slate-50">
//                                                     <p className="text-sm text-slate-800">{notif.message}</p>
//                                                     {!notif.read && (
//                                                         <button
//                                                             onClick={() => {/* TODO: markAsRead(notif.id) */}}
//                                                             className="flex items-center gap-1 mt-1 text-sky-600 text-xs font-semibold hover:underline"
//                                                         >
//                                                             <HiOutlineCheckCircle className="h-4 w-4" /> Mark as read
//                                                         </button>
//                                                     )}
//                                                 </div>
//                                             ))}
//                                         </div>
//                                     </div>
//                                 )}
//                             </div>

//                             {/* Avatar → profile */}
//                             {currentUser && (
//                                 <NavLink to={`/profile/${currentUser.id}`}>
//                                     <div className="h-9 w-9 rounded-full overflow-hidden bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center ring-2 ring-white shadow-sm hover:ring-sky-400 transition">
//                                         {currentUser.profilePicture ? (
//                                             <img
//                                                 src={currentUser.profilePicture}
//                                                 alt="Profile"
//                                                 className="h-full w-full object-cover"
//                                             />
//                                         ) : (
//                                             <span className="text-sm font-bold text-white">{initials}</span>
//                                         )}
//                                     </div>
//                                 </NavLink>
//                             )}


//                             {/* Mobile menu toggle */}
//                             {/* <button
//                                 onClick={() => setIsMobileMenuOpen(v => !v)}
//                                 className="md:hidden p-2 rounded-full text-slate-700 hover:bg-slate-100 transition-colors"
//                                 aria-label="Open menu"
//                             >
//                                 {isMobileMenuOpen
//                                     ? <HiOutlineX className="h-6 w-6" />
//                                     : <HiOutlineMenu className="h-6 w-6" />}
//                             </button> */}
//                         </div>

//                     ) : (
//                         /* ── Guest ── */
//                         <div className="flex items-center gap-2 shrink-0">
//                             <nav className="hidden md:flex items-center gap-1 mr-2">
//                                 <NavLink
//                                     to="/"
//                                     end
//                                     className={({ isActive }) =>
//                                         `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
//                                             isActive ? 'text-sky-600' : 'text-slate-600 hover:text-slate-900'
//                                         }`
//                                     }
//                                 >
//                                     Home
//                                 </NavLink>
//                                 <NavLink
//                                     to="/explore"
//                                     className={({ isActive }) =>
//                                         `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
//                                             isActive ? 'text-sky-600' : 'text-slate-600 hover:text-slate-900'
//                                         }`
//                                     }
//                                 >
//                                     Explore
//                                 </NavLink>
//                             </nav>

//                             <NavLink
//                                 to="/"
//                                 className="text-slate-700 hover:text-sky-600 px-4 py-2 rounded-md text-sm font-medium"
//                             >
//                                 Log In
//                             </NavLink>
//                             <NavLink
//                                 to="/"
//                                 state={{ signup: true }}
//                                 className="bg-sky-500 text-white px-4 py-2 rounded-full hover:bg-sky-600 text-sm font-medium shadow-sm"
//                             >
//                                 Sign Up
//                             </NavLink>
//                         </div>
//                     )}
//                 </div>
//             </div>
//         </header>
//     );
// };

// export default Header;

// src/components/layout/Header.jsx

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    HiOutlinePhotograph,
    HiOutlineSearch,
    HiOutlineBell,
    HiOutlineCheckCircle,
    HiOutlineUserAdd,
    HiOutlineHeart,
    HiOutlineChat,
    HiOutlineUserGroup,
    HiOutlinePhotograph as HiOutlinePhoto,
    HiOutlineX,
    HiOutlineMenu,
} from 'react-icons/hi';
import { useAuth } from '../../context/AuthContext';
import {
    getAllNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
} from '../../services/notifications';
import logo from '../../assets/Photogroupe Logo.png'; // ← your logo image';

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
    return new Date(dateStr).toLocaleDateString();
};

// Map notification type → icon + colour
const TYPE_META = {
    FRIEND_REQUEST: { Icon: HiOutlineUserAdd,   bg: 'bg-sky-100',    text: 'text-sky-600'    },
    FRIEND_ACCEPT:  { Icon: HiOutlineUserGroup,  bg: 'bg-green-100',  text: 'text-green-600'  },
    LIKE:           { Icon: HiOutlineHeart,      bg: 'bg-red-100',    text: 'text-red-500'    },
    COMMENT:        { Icon: HiOutlineChat,       bg: 'bg-violet-100', text: 'text-violet-600' },
    POST:           { Icon: HiOutlinePhoto,      bg: 'bg-amber-100',  text: 'text-amber-600'  },
    DEFAULT:        { Icon: HiOutlineBell,       bg: 'bg-slate-100',  text: 'text-slate-500'  },
};

const getTypeMeta = (type) => TYPE_META[type] ?? TYPE_META.DEFAULT;

// Parses "John Doe liked your photo" → bold "John Doe", rest normal
// Assumes senderName is at the start of the message string.
const parseMessage = (message, senderName) => {
    if (!senderName || !message) return <span>{message}</span>;
    const idx = message.indexOf(senderName);
    if (idx === -1) return <span>{message}</span>;
    const before = message.slice(0, idx);
    const after  = message.slice(idx + senderName.length);
    return (
        <>
            {before}
            <span className="font-semibold text-slate-900">{senderName}</span>
            {after}
        </>
    );
};

// ── Sub-component: single notification row ────────────────────────────────────

const NotifItem = ({ notif, onMarkRead }) => {
    const { Icon, bg, text } = getTypeMeta(notif.type);

    const senderName    = notif.senderName ?? notif.sender?.fullName ?? notif.sender?.name ?? null;
    const senderPic     = notif.senderProfilePicture ?? notif.sender?.profilePicture ?? null;
    const senderInitial = senderName ? senderName[0].toUpperCase() : '?';

    return (
        <div
            className={`
                group relative flex items-start gap-3 px-4 py-3.5
                transition-colors duration-150 cursor-default
                ${notif.read ? 'hover:bg-slate-50' : 'bg-sky-50/60 hover:bg-sky-50'}
            `}
        >
            {/* Unread dot */}
            {!notif.read && (
                <span className="absolute left-1.5 top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-sky-500" />
            )}

            {/* Avatar with type badge */}
            <div className="relative shrink-0">
                <div className="h-10 w-10 rounded-full overflow-hidden bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center ring-2 ring-white shadow-sm">
                    {senderPic ? (
                        <img src={senderPic} alt={senderName ?? ''} className="h-full w-full object-cover" />
                    ) : (
                        <span className="text-sm font-bold text-white">{senderInitial}</span>
                    )}
                </div>
                {/* Type icon badge */}
                <span className={`absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full flex items-center justify-center ring-2 ring-white ${bg}`}>
                    <Icon className={`h-3 w-3 ${text}`} />
                </span>
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-600 leading-snug">
                    {parseMessage(notif.message, senderName)}
                </p>
                <span className="text-xs text-slate-400 mt-0.5 block">{timeAgo(notif.createdAt)}</span>
            </div>

            {/* Mark as read button — visible on hover */}
            {!notif.read && (
                <button
                    onClick={() => onMarkRead(notif.id)}
                    title="Mark as read"
                    className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-sky-100 text-sky-500"
                >
                    <HiOutlineCheckCircle className="h-4 w-4" />
                </button>
            )}
        </div>
    );
};

// ── Main Header ───────────────────────────────────────────────────────────────

const Header = () => {
    const { currentUser, logout } = useAuth();

    const [notifications, setNotifications] = useState([]);
    const [notifLoading,  setNotifLoading]  = useState(false);
    const [isNotifOpen,   setIsNotifOpen]   = useState(false);
    const [searchQuery,   setSearchQuery]   = useState('');
    // Add this state back (was commented out)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const navigate = useNavigate();
    const notifRef = useRef(null);

    const initials = currentUser?.fullName
        ? currentUser.fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
        : currentUser?.username?.slice(0, 2).toUpperCase() ?? '?';

    const unreadCount = notifications.filter(n => !n.read).length;

    // ── Outside click ─────────────────────────────────────────────────────────

    useEffect(() => {
        const handler = (e) => {
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setIsNotifOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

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

    const handleMarkAsRead = async (notifId) => {
        try {
            await markNotificationAsRead(notifId);
            setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, read: true } : n));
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

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <header className="bg-white shadow-sm sticky top-0 z-50">
            <div className="w-full mx-auto px-4 py-0 sm:px-6 lg:px-8">
                <div className="flex items-center gap-4 h-16">

                    {/* Logo */}
                    <NavLink to="/" className="flex items-center gap-2 text-2xl font-bold text-slate-800 shrink-0">
                        {/* <HiOutlinePhotograph className="h-8 w-8 text-sky-500" /> */}
                        <img
                            src={logo}   // or your imported image
                            alt="PhotoGroupe"
                            className="h-8 w-8 object-contain"
                        />

                        <span className="hidden sm:block">PhotoGroupe</span>
                    </NavLink>

                    {/* Search */}
                    <form onSubmit={handleSearchSubmit} className="flex-1 relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <HiOutlineSearch className="h-5 w-5 text-gray-800" />
                        </div>
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search pins and users"
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl text-sm bg-slate-200 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 placeholder-gray-800"
                        />
                    </form>

                    {/* ── Authenticated ── */}
                    {currentUser ? (
                        <div className="flex items-center gap-2 shrink-0">

                            {/* Book Now */}
                            <button
                                onClick={() => navigate('/top-photographers')}
                                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs rounded-full border border-sky-500 bg-transparent hover:bg-sky-50 text-sky-600 sm:px-5 sm:py-2 sm:text-sm font-semibold transition-all duration-200"
                            >
                                <HiOutlinePhotograph className="h-3 w-3 sm:h-4 sm:w-4" />
                                Book Now
                            </button>

                            {/* Notifications */}
                            <div className="relative" ref={notifRef}>
                                <button
                                    onClick={handleToggleNotif}
                                    className="relative p-2 rounded-full text-slate-700 hover:text-sky-600 hover:bg-slate-100 transition-colors"
                                    aria-label="Notifications"
                                >
                                    <HiOutlineBell className="h-6 w-6" />
                                    {unreadCount > 0 && (
                                        <span className="absolute top-1 right-1 min-w-[16px] h-4 px-0.5 flex items-center justify-center rounded-full bg-red-500 ring-2 ring-white text-[9px] font-bold text-white leading-none">
                                            {unreadCount > 99 ? '99+' : unreadCount}
                                        </span>
                                    )}
                                </button>

                                {isNotifOpen && (
                                    <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-xl z-50 ring-1 ring-black/5 overflow-hidden flex flex-col">

                                        {/* Panel header */}
                                        <div className="px-5 pt-4 pb-3 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <h3 className="text-base font-bold text-slate-800">Notifications</h3>
                                                {unreadCount > 0 && (
                                                    <span className="text-xs font-semibold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                                                        {unreadCount} new
                                                    </span>
                                                )}
                                            </div>
                                            {unreadCount > 0 && (
                                                <button
                                                    onClick={handleMarkAllRead}
                                                    className="text-xs text-sky-600 font-semibold hover:text-sky-700 hover:underline transition-colors"
                                                >
                                                    Mark all read
                                                </button>
                                            )}
                                        </div>

                                        {/* Divider */}
                                        <div className="h-px bg-slate-100 mx-4" />

                                        {/* Body */}
                                        <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100/80">
                                            {notifLoading ? (
                                                <div className="flex flex-col items-center justify-center py-12 gap-3">
                                                    <div className="h-8 w-8 rounded-full border-2 border-sky-500 border-t-transparent animate-spin" />
                                                    <p className="text-sm text-slate-400">Loading notifications…</p>
                                                </div>
                                            ) : notifications.length === 0 ? (
                                                <div className="flex flex-col items-center justify-center py-12 gap-3">
                                                    <div className="h-14 w-14 rounded-full bg-slate-100 flex items-center justify-center">
                                                        <HiOutlineBell className="h-7 w-7 text-slate-400" />
                                                    </div>
                                                    <div className="text-center">
                                                        <p className="text-sm font-medium text-slate-700">All caught up!</p>
                                                        <p className="text-xs text-slate-400 mt-0.5">No new notifications right now.</p>
                                                    </div>
                                                </div>
                                            ) : (
                                                notifications.map(notif => (
                                                    <NotifItem
                                                        key={notif.id}
                                                        notif={notif}
                                                        onMarkRead={handleMarkAsRead}
                                                    />
                                                ))
                                            )}
                                        </div>

                                        {/* Panel footer */}
                                        {notifications.length > 0 && (
                                            <>
                                                <div className="h-px bg-slate-100 mx-4" />
                                                <div onClick={() => { navigate('/notifications'); setIsNotifOpen(false); }} className="px-5 py-3 flex justify-center">
                                                    <button className="text-xs font-semibold text-sky-600 hover:text-sky-700 hover:underline transition-colors">
                                                        View all notifications
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Avatar → profile */}
                            <NavLink to={`/profile/${currentUser.id}`}>
                                <div className="h-9 w-9 rounded-full overflow-hidden bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center ring-2 ring-white shadow-sm hover:ring-sky-400 transition">
                                    {currentUser.profilePicture ? (
                                        <img src={currentUser.profilePicture} alt="Profile" className="h-full w-full object-cover" />
                                    ) : (
                                        <span className="text-sm font-bold text-white">{initials}</span>
                                    )}
                                </div>
                            </NavLink>
                            {/* Mobile menu toggle — visible only below md */}
                            <button
                                onClick={() => setIsMobileMenuOpen(v => !v)}
                                className="md:hidden p-2 rounded-full text-slate-700 hover:bg-slate-100 transition-colors"
                                aria-label="Open menu"
                            >
                                {isMobileMenuOpen
                                    ? <HiOutlineX    className="h-6 w-6" />
                                    : <HiOutlineMenu className="h-6 w-6" />}
                            </button>
                        </div>

                    ) : (
                        /* ── Guest ── */
                        <div className="flex items-center gap-2 shrink-0">
                            <nav className="hidden md:flex items-center gap-1 mr-2">
                                <NavLink
                                    to="/"
                                    end
                                    className={({ isActive }) =>
                                        `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                            isActive ? 'text-sky-600' : 'text-slate-600 hover:text-slate-900'
                                        }`
                                    }
                                >
                                    Home
                                </NavLink>
                                <NavLink
                                    to="/explore"
                                    className={({ isActive }) =>
                                        `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                            isActive ? 'text-sky-600' : 'text-slate-600 hover:text-slate-900'
                                        }`
                                    }
                                >
                                    Explore
                                </NavLink>
                            </nav>
                            <NavLink to="/" className="text-slate-700 hover:text-sky-600 px-4 py-2 rounded-md text-sm font-medium">
                                Log In
                            </NavLink>
                            <NavLink
                                to="/"
                                state={{ signup: true }}
                                className="bg-sky-500 text-white px-4 py-2 rounded-full hover:bg-sky-600 text-sm font-medium shadow-sm"
                            >
                                Sign Up
                            </NavLink>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;