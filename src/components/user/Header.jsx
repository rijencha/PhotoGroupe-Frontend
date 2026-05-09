import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    HiOutlinePhotograph,
    HiOutlineHome,
    HiOutlineSearch,
    HiOutlineMenu,
    HiOutlineX,
    HiOutlineUserCircle,
    HiOutlineCog,
    HiOutlineLogout,
    HiOutlineBell,
    HiOutlineCheckCircle,
    HiOutlineChatAlt2
} from 'react-icons/hi';
import { doLogout } from '../../services/auth';
import { getUserById, getUsersByIds, acceptFriendRequest, declineOrCancelFriendRequest, updateUser } from '../../services/users';
import { getConversationsForUser } from '../../services/chat';

const Header = ({ onAuthClick }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [isMessagesOpen, setIsMessagesOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [conversations, setConversations] = useState([]);
    const [unreadMessageCount, setUnreadMessageCount] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();
    const profileRef = useRef(null);
    const notificationsRef = useRef(null);
    const messagesRef = useRef(null);
    const [isLoginView, setIsLoginView] = useState(true);

    const fetchCurrentUser = async () => {
        const userStored = localStorage.getItem('CURRENT_USER');
        if (userStored) {
            try {
                const parsedUser = JSON.parse(userStored);
                const fullUserData = await getUserById(parsedUser.id);
                setCurrentUser(fullUserData);

                // --- Existing Notification Logic ---
                const friendRequestNotifications = fullUserData.friendRequestsReceived?.length > 0
                    ? await Promise.all(
                        fullUserData.friendRequestsReceived.map(async id => {
                            const requester = await getUserById(id);
                            return { id: `fr-${id}`, type: 'FRIEND_REQUEST_RECEIVED', user: requester };
                        })
                    ) : [];
                const acceptedRequestNotifications = (fullUserData.notifications || []).filter(n => n.type === 'FRIEND_REQUEST_ACCEPTED');
                const allNotifications = [...friendRequestNotifications, ...acceptedRequestNotifications].sort((a, b) => new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now()));
                setNotifications(allNotifications);

                // --- New Conversation & Unread Logic ---
                const userConversations = await getConversationsForUser(fullUserData.id);
                const otherUserIds = userConversations.flatMap(c => c.participants.filter(pId => pId !== fullUserData.id));

                if (otherUserIds.length > 0) {
                    const otherUsersData = await getUsersByIds(otherUserIds);
                    const usersMap = new Map(otherUsersData.map(u => [u.id, u]));

                    let unreadCount = 0;

                    const finalConversations = userConversations.map(convo => {
                        const otherUserId = convo.participants.find(pId => pId !== fullUserData.id);
                        const lastMessage = convo.messages?.length > 0 ? convo.messages[convo.messages.length - 1] : null;
                        const userLastRead = convo.lastRead?.[fullUserData.id];
                        
                        const isUnread = lastMessage && lastMessage.senderId !== fullUserData.id && (!userLastRead || new Date(lastMessage.timestamp) > new Date(userLastRead));
                        
                        if (isUnread) unreadCount++;

                        return {
                            ...convo,
                            otherUser: usersMap.get(otherUserId),
                            lastMessage,
                            isUnread
                        };
                    }).filter(c => c.otherUser);

                    finalConversations.sort((a, b) => {
                        if (!a.lastMessage) return 1;
                        if (!b.lastMessage) return -1;
                        return new Date(b.lastMessage.timestamp) - new Date(a.lastMessage.timestamp);
                    });
                    
                    setConversations(finalConversations);
                    setUnreadMessageCount(unreadCount);
                }
            } catch (error) {
                console.error("Failed to fetch user data:", error);
                doLogout(); 
                navigate('/');
            }
        }
    };

    useEffect(() => {
        fetchCurrentUser();
        const intervalId = setInterval(fetchCurrentUser, 1000); // Poll for real-time updates
        return () => clearInterval(intervalId);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) setIsProfileOpen(false);
            if (notificationsRef.current && !notificationsRef.current.contains(event.target)) setIsNotificationsOpen(false);
            if (messagesRef.current && !messagesRef.current.contains(event.target)) setIsMessagesOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        doLogout();
        setIsProfileOpen(false);
        navigate('/');
        window.location.reload();
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
        }
    };

    const handleAccept = async (requesterId) => {
        await acceptFriendRequest(currentUser.id, requesterId);
        fetchCurrentUser();
    };

    const handleDecline = async (requesterId) => {
        await declineOrCancelFriendRequest(currentUser.id, requesterId);
        fetchCurrentUser();
    };

    const handleMarkAsRead = async (notificationId) => {
        const updatedNotifications = currentUser.notifications.map(n =>
            n.id === notificationId ? { ...n, read: true } : n
        );
        const unreadNotifications = updatedNotifications.filter(n => !n.read);
        await updateUser(currentUser.id, { notifications: unreadNotifications });
        fetchCurrentUser();
    };

    const navLinks = [
        { href: '/', label: 'Home', icon: HiOutlineHome },
        { href: '/explore', label: 'Explore', icon: HiOutlineSearch },
    ];

    return (
        <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    {/* Left Section: Logo */}
                    <div className="flex-shrink-0">
                        <NavLink to="/" className="flex items-center gap-2 text-2xl font-bold text-slate-800">
                            <HiOutlinePhotograph className="h-8 w-8 text-sky-500" />
                            <span>PhotoGroupe</span>
                        </NavLink>
                    </div>

                    {/* Search Bar */}
                    <div className="flex-1 flex justify-center px-2 lg:ml-6 lg:justify-start">
                        <div className="max-w-lg w-full">
                            <form onSubmit={handleSearchSubmit} className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <HiOutlineSearch className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="search"
                                    name="search"
                                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-full leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
                                    placeholder="Search pins and users"
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </form>
                        </div>
                    </div>

                    {/* Center & Right Section */}
                    <div className="flex items-center gap-2 md:gap-4">
                        <div className="hidden md:flex items-baseline space-x-4">
                            {navLinks.map((link) => (
                                <NavLink
                                    key={link.label}
                                    to={link.href}
                                    className={({ isActive }) =>
                                        `px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive ? "text-sky-600 font-semibold" : "text-slate-700 hover:text-sky-600"}`
                                    }
                                >
                                    {link.label}
                                </NavLink>
                            ))}
                            {currentUser && (
                                <NavLink
                                    to="/friends"
                                    className={({ isActive }) =>
                                        `px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive ? "text-sky-600 font-semibold" : "text-slate-700 hover:text-sky-600"}`
                                    }
                                >
                                    Friends
                                </NavLink>
                            )}
                        </div>

                        {currentUser ? (
                            <div className="flex items-center gap-2 md:gap-4">
                                {/* Messages Dropdown */}
                                <div className="relative" ref={messagesRef}>
                                    <button onClick={() => setIsMessagesOpen(!isMessagesOpen)} className="relative text-slate-700 hover:text-sky-600 p-2 rounded-full hover:bg-slate-100 transition-colors">
                                        <HiOutlineChatAlt2 className="h-6 w-6" />
                                        {unreadMessageCount > 0 && (
                                            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white ring-2 ring-white">
                                                {unreadMessageCount}
                                            </span>
                                        )}
                                    </button>
                                    {isMessagesOpen && (
                                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg z-50 ring-1 ring-black ring-opacity-5">
                                            <div className="p-4 font-bold border-b">Messages</div>
                                            <div className="py-1 max-h-80 overflow-y-auto">
                                                {conversations.length > 0 ? conversations.map(convo => (
                                                    <NavLink
                                                        key={convo.id}
                                                        to={`/messages/${convo.otherUser.id}`}
                                                        onClick={() => setIsMessagesOpen(false)}
                                                        className={`flex items-center gap-3 px-4 py-3 hover:bg-slate-50 border-b border-slate-100 last:border-b-0 ${convo.isUnread ? 'bg-sky-50' : ''}`}
                                                    >
                                                        <HiOutlineUserCircle className="h-10 w-10 text-slate-400 flex-shrink-0" />
                                                        <div className="flex-grow overflow-hidden">
                                                            <p className={`font-semibold text-sm truncate ${convo.isUnread ? 'text-sky-700' : 'text-slate-800'}`}>{convo.otherUser.name}</p>
                                                            {convo.lastMessage ? (
                                                                <p className={`text-xs truncate ${convo.isUnread ? 'font-semibold text-slate-700' : 'text-slate-500'}`}>{convo.lastMessage.text}</p>
                                                            ) : (<p className="text-xs text-slate-500 italic">No messages yet.</p>)}
                                                        </div>
                                                    </NavLink>
                                                )) : (
                                                    <p className="text-sm text-slate-500 text-center p-4">No conversations yet.</p>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                
                                {/* Notifications */}
                                <div className="relative" ref={notificationsRef}>
                                    <button onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} className="text-slate-700 hover:text-sky-600 p-2 rounded-full hover:bg-slate-100 transition-colors">
                                        <HiOutlineBell className="h-6 w-6" />
                                        {notifications.filter(n => !(n.read === true)).length > 0 && <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>}
                                    </button>
                                    {isNotificationsOpen && (
                                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg z-50 ring-1 ring-black ring-opacity-5">
                                            <div className="p-4 font-bold border-b">Notifications</div>
                                            <div className="py-1 max-h-80 overflow-y-auto">
                                                {notifications.length > 0 ? notifications.map(notif => {
                                                    if (notif.type === 'FRIEND_REQUEST_RECEIVED') {
                                                        return (
                                                            <div key={notif.id} className="px-4 py-3 border-b border-slate-100 last:border-b-0">
                                                                <p className="text-sm text-slate-800"><span className="font-semibold">{notif.user.name}</span> wants to be your friend.</p>
                                                                <div className="flex gap-2 mt-2">
                                                                    <button onClick={() => handleAccept(notif.user.id)} className="flex-1 bg-sky-500 text-white px-3 py-1 text-xs rounded-md hover:bg-sky-600 font-semibold">Accept</button>
                                                                    <button onClick={() => handleDecline(notif.user.id)} className="flex-1 bg-slate-200 text-slate-700 px-3 py-1 text-xs rounded-md hover:bg-slate-300 font-semibold">Decline</button>
                                                                </div>
                                                            </div>
                                                        );
                                                    }
                                                    if (notif.type === 'FRIEND_REQUEST_ACCEPTED' && !notif.read) {
                                                        return (
                                                            <div key={notif.id} className="px-4 py-3 border-b border-slate-100 last:border-b-0 hover:bg-slate-50">
                                                                <p className="text-sm text-slate-800">{notif.message}</p>
                                                                <div className="flex justify-end mt-1">
                                                                    <button onClick={() => handleMarkAsRead(notif.id)} className="flex items-center gap-1 text-sky-600 px-2 py-1 text-xs rounded-md hover:bg-sky-100 font-semibold">
                                                                        <HiOutlineCheckCircle /> Mark as read
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        );
                                                    }
                                                    return null;
                                                }) : <p className="text-sm text-slate-500 text-center p-4">No new notifications.</p>}
                                                
                                                {notifications.length > 0 && notifications.every(n => n.read === true) && <p className="text-sm text-slate-500 text-center p-4">No new notifications.</p>}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Profile Dropdown */}
                                <div className="relative" ref={profileRef}>
                                    <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-2 text-slate-700 hover:text-sky-600">
                                        <HiOutlineUserCircle className="h-8 w-8" />
                                        <span className="font-medium hidden sm:block">{currentUser.name.split(' ')[0]}</span>
                                    </button>
                                    {isProfileOpen && (
                                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5">
                                            <NavLink to={`/profile/${currentUser.id}`} onClick={() => setIsProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
                                                <HiOutlineUserCircle className="h-5 w-5" /> My Profile
                                            </NavLink>
                                            {/* <NavLink to="/settings" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
                                                <HiOutlineCog className="h-5 w-5" /> Settings
                                            </NavLink> */}
                                            <button onClick={handleLogout} className="flex items-center gap-3 w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
                                                <HiOutlineLogout className="h-5 w-5" /> Logout
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="hidden md:flex items-center space-x-2">
                                <NavLink to="/" className="text-slate-700 hover:text-sky-600 px-4 py-2 rounded-md text-sm font-medium">Log In</NavLink>
                                <NavLink to="/" state={{ signup: true }} className="bg-sky-500 text-white px-4 py-2 rounded-full hover:bg-sky-600 text-sm font-medium shadow-sm">Sign Up</NavLink>
                            </div>
                        )}

                        {/* Mobile Menu Button */}
                        <div className="flex items-center md:hidden">
                            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="inline-flex items-center justify-center p-2 rounded-md text-slate-700 hover:bg-sky-100">
                                <span className="sr-only">Open main menu</span>
                                {isMenuOpen ? <HiOutlineX className="block h-6 w-6" /> : <HiOutlineMenu className="block h-6 w-6" />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden" id="mobile-menu">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {navLinks.map((link) => (
                            <NavLink
                                key={link.label}
                                to={link.href}
                                onClick={() => setIsMenuOpen(false)}
                                className={({isActive}) => `flex items-center gap-3 px-3 py-2 rounded-md text-base font-medium ${isActive ? "bg-sky-100 text-sky-700" : "text-slate-700 hover:bg-slate-50"}`}
                            >
                                <link.icon className="h-5 w-5" />
                                {link.label}
                            </NavLink>
                        ))}
                        {currentUser && (
                            <NavLink
                                to="/friends"
                                onClick={() => setIsMenuOpen(false)}
                                className={({isActive}) => `flex items-center gap-3 px-3 py-2 rounded-md text-base font-medium ${isActive ? "bg-sky-100 text-sky-700" : "text-slate-700 hover:bg-slate-50"}`}
                            >
                                <HiOutlineUserCircle className="h-5 w-5" />
                                Friends
                            </NavLink>
                        )}
                    </div>
                    <div className="pt-4 pb-3 border-t border-slate-200">
                        {currentUser ? (
                            <div className="px-2 space-y-2">
                                <div className="flex items-center px-3 mb-2">
                                    <HiOutlineUserCircle className="h-10 w-10 text-slate-600" />
                                    <div className="ml-3">
                                        <p className="text-base font-medium text-slate-800">{currentUser.name}</p>
                                        <p className="text-sm font-medium text-slate-500">{currentUser.email}</p>
                                    </div>
                                </div>
                                <NavLink to={`/profile/${currentUser.id}`} onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 mt-2 px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50">
                                    <HiOutlineUserCircle className="h-5 w-5" /> My Profile
                                </NavLink>
                                <NavLink to="/settings" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50">
                                    <HiOutlineCog className="h-5 w-5" /> Settings
                                </NavLink>
                                <button onClick={() => { handleLogout(); setIsMenuOpen(false); }} className="flex items-center gap-3 w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50">
                                    <HiOutlineLogout className="h-5 w-5" /> Logout
                                </button>
                            </div>
                        ) : (
                            <div className="px-2 space-y-2">
                                <NavLink to="/" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md text-base text-center font-medium text-slate-700 hover:bg-slate-50">Log In</NavLink>
                                <NavLink to="/" onClick={() => setIsMenuOpen(false)} state={{ signup: true }} className="block bg-sky-500 text-white text-center px-5 py-2 rounded-full hover:bg-sky-600 font-medium shadow-sm">Sign Up</NavLink>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
};

export default Header;