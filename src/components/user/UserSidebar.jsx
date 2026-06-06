import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
    HiOutlineHome,
    HiOutlineUsers,
    HiOutlineChatAlt2,
    HiOutlineUserCircle,
    HiOutlineCog,
    HiOutlineLogout,
    HiOutlineChevronDown,
    HiOutlineChevronRight,
    HiOutlineViewGrid,
    HiOutlineX,
    HiOutlineMenu,
    HiOutlineGlobeAlt,
} from 'react-icons/hi';
import {
    LayoutDashboard,
    CalendarDays,
    Image,
    Coins,
    BarChart2,
    ArrowLeftRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { doLogout } from '../../services/auth';
import { ROLES } from '../../constants/roles';
import { canAccessPhotographerFeatures } from '../../lib/utils/permissions';


// ── Nav data ──────────────────────────────────────────────────────────────────

const mainNav = [
    { label: 'Home',     icon: HiOutlineHome,     to: '/',         end: true },
    { label: 'Explore',  icon: HiOutlineGlobeAlt,   to: '/explore' },
    { label: 'Messages', icon: HiOutlineChatAlt2, to: '/messages' },
];

const dashboardItems = [
    { label: 'Dashboard',    icon: LayoutDashboard, to: '/dashboard',              end: true },
    { label: 'Bookings',    icon: CalendarDays,    to: '/dashboard/bookings',     badge: 3 },
    { label: 'Portfolio',   icon: Image,           to: '/dashboard/portfolio' },
    { label: 'Earnings',    icon: Coins,           to: '/dashboard/earnings' },
    { label: 'Analytics',   icon: BarChart2,       to: '/dashboard/analytics' },
    { label: 'Withdrawals', icon: ArrowLeftRight,  to: '/dashboard/withdrawals' },
];

const EASE = '380ms cubic-bezier(0.4,0,0.2,1)';

// ── Hamburger Icon ────────────────────────────────────────────────────────────

const HamburgerIcon = ({ isOpen }) => (
    isOpen
    ? <HiOutlineX className="h-6 w-6 shrink-0" />
    : <HiOutlineMenu className="h-6 w-6 shrink-0" />
);

// ── Tooltip ───────────────────────────────────────────────────────────────────

const Tooltip = ({ label, show, children }) => (
    <div className="relative group/tooltip flex w-full">
        {children}
        {show && (
            <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1 rounded-lg bg-slate-800 text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover/tooltip:opacity-100 transition-opacity duration-150 delay-100 z-50">
                {label}
                <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-800" />
            </div>
        )}
    </div>
);

// ── Sidebar Link ──────────────────────────────────────────────────────────────

const SidebarLink = ({ to, icon: Icon, label, badge, end, indent = false, showLabel = true }) => (
    <Tooltip label={label} show={!showLabel}>
        <NavLink
            to={to}
            end={end}
            className={({ isActive }) =>
                `relative flex items-center py-2.5 rounded-xl text-base font-medium transition-colors duration-150 w-full
                 ${isActive ? 'bg-sky-50 text-sky-600' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}
                 ${showLabel ? (indent ? 'pl-8 pr-3 gap-3' : 'px-3 gap-3') : 'justify-center px-0 gap-0'}`
            }
        >
            {({ isActive }) => (
                <>
                    <Icon className={`h-6 w-6 shrink-0 ${isActive ? 'text-sky-500' : ''}`} />

                    <span
                        className="overflow-hidden whitespace-nowrap leading-none"
                        style={{
                            maxWidth: showLabel ? '200px' : '0px',
                            opacity: showLabel ? 1 : 0,
                            transition: `max-width ${EASE}, opacity ${EASE}`,
                        }}
                    >
                        {label}
                    </span>

                    {badge > 0 && showLabel && (
                        <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                            {badge}
                        </span>
                    )}

                    {badge > 0 && !showLabel && (
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                    )}
                </>
            )}
        </NavLink>
    </Tooltip>
);

// ── Sidebar ───────────────────────────────────────────────────────────────────

const UserSidebar = ({ unreadMessageCount = 0, sidebarOpen = false, onToggle }) => {
    const { currentUser } = useAuth();
    const navigate        = useNavigate();
    const { pathname }    = useLocation();

    const isPhotographer = canAccessPhotographerFeatures(currentUser);
    const isDashboardRoute = pathname.startsWith('/dashboard');

    const [dashboardOpen, setDashboardOpen] = useState(isDashboardRoute);
    const showPendingBanner =
    currentUser?.role === ROLES.PHOTOGRAPHER &&
    !currentUser?.verified;

    const handleLogout = () => {
        doLogout();
        navigate('/');
        window.location.reload();
    };

    const handleDashboardClick = () => {
        if (sidebarOpen) {
            setDashboardOpen(prev => !prev);
        } else {
            navigate('/dashboard');
        }
    };

    // Shared base classes for icon-row buttons
    const rowBase = (isActive = false) =>
        `relative flex items-center py-2.5 rounded-xl text-base font-medium transition-colors duration-150 w-full
         ${isActive ? 'bg-sky-50 text-sky-600' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}
         ${sidebarOpen ? 'px-3 gap-3' : 'justify-center px-0 gap-0'}`;

    const labelStyle = {
        maxWidth:   sidebarOpen ? '200px' : '0px',
        opacity:    sidebarOpen ? 1 : 0,
        overflow:   'hidden',
        whiteSpace: 'nowrap',
        transition: `max-width ${EASE}, opacity ${EASE}`,
    };

    return (
        <div
            className="flex flex-col h-full overflow-x-hidden overflow-y-auto scrollbar-hide"
            style={{ padding: sidebarOpen ? '1rem 0.5rem' : '1rem 0.35rem', transition: `padding ${EASE}` }}
        >
            {/* ── Toggle button ── */}
            <div className="mb-4">
                <Tooltip label={sidebarOpen ? 'Collapse' : 'Expand'} show={!sidebarOpen}>
                    <button
                        onClick={onToggle}
                        aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
                        className={`${rowBase()} text-slate-500 hover:text-slate-900 active:scale-95 active:scale-95 focus:outline-none`}
                    >
                        <HamburgerIcon isOpen={sidebarOpen} />
                        <span style={labelStyle}>Menu</span>
                    </button>
                </Tooltip>
            </div>

            {/* ── Main nav ── */}
            <nav className="flex flex-col gap-1">
                {mainNav.map(item => (
                    <SidebarLink
                        key={item.to}
                        {...item}
                        badge={item.label === 'Messages' ? unreadMessageCount : 0}
                        showLabel={sidebarOpen}
                    />
                ))}

                {/* ── Followers link (logged-in users) ── */}
                {currentUser && (
                    <SidebarLink
                        to={`/profile/${currentUser.id}/followers`}
                        icon={HiOutlineUsers}
                        label="Followers"
                        showLabel={sidebarOpen}
                    />
                )}

                {/* ── Dashboard accordion (photographer only) ── */}
                {isPhotographer && (
                    <div className="mt-1">
                        <Tooltip label="Dashboard" show={!sidebarOpen}>
                            <button
                                onClick={handleDashboardClick}
                                className={rowBase(isDashboardRoute)}
                            >
                                <HiOutlineViewGrid className={`h-6 w-6 shrink-0 ${isDashboardRoute ? 'text-sky-500' : ''}`} />
                                <span style={labelStyle}>Dashboard</span>
                                {sidebarOpen && (
                                    dashboardOpen
                                        ? <HiOutlineChevronDown  className="h-4 w-4 shrink-0 ml-auto" />
                                        : <HiOutlineChevronRight className="h-4 w-4 shrink-0 ml-auto" />
                                )}
                            </button>
                        </Tooltip>

                        {dashboardOpen && sidebarOpen && (
                            <div className="mt-1 flex flex-col gap-0.5">
                                {dashboardItems.map(item => (
                                    <SidebarLink key={item.to} {...item} indent showLabel={sidebarOpen} />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </nav>
            {/* Pending Approval Banner */}
            {showPendingBanner && sidebarOpen && (
                <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-700 px-3 py-2 rounded-xl text-xs leading-relaxed">
                    Your photographer account is pending for admin approval.
                    You can still browse as a normal user.
                </div>
            )}

            {/* ── Account section ── */}
            <div className="mt-auto flex flex-col gap-1">
                <div className="border-t border-slate-200 my-3" />

                {/* Profile */}
                {currentUser && (
                    <Tooltip label={currentUser.name?.split(' ')[0] ?? 'Profile'} show={!sidebarOpen}>
                        <NavLink
                            to={`/profile/${currentUser.id}`}
                            className={({ isActive }) => rowBase(isActive)}
                        >
                            {({ isActive }) => (
                                <>
                                    <HiOutlineUserCircle className={`h-6 w-6 shrink-0 ${isActive ? 'text-sky-500' : ''}`} />
                                    <div
                                        className="flex flex-col leading-tight min-w-0"
                                        style={labelStyle}
                                    >
                                        <span className="truncate">{currentUser.name?.split(' ')[0] ?? 'Profile'}</span>
                                        <span className="text-[10px] text-slate-400 truncate">{currentUser.email}</span>
                                    </div>
                                </>
                            )}
                        </NavLink>
                    </Tooltip>
                )}

                {/* Settings */}
                <Tooltip label="Settings" show={!sidebarOpen}>
                    <NavLink
                        to="/settings"
                        className={({ isActive }) => rowBase(isActive)}
                    >
                        {({ isActive }) => (
                            <>
                                <HiOutlineCog className={`h-6 w-6 shrink-0 ${isActive ? 'text-sky-500' : ''}`} />
                                <span style={labelStyle}>Settings</span>
                            </>
                        )}
                    </NavLink>
                </Tooltip>

                {/* Logout */}
                <Tooltip label="Logout" show={!sidebarOpen}>
                    <button
                        onClick={handleLogout}
                        className={`relative flex items-center py-2.5 rounded-xl text-base font-medium transition-colors duration-150 w-full text-slate-600 hover:bg-red-50 hover:text-red-600
                            ${sidebarOpen ? 'px-3 gap-3 text-left' : 'justify-center px-0 gap-0'}`}
                    >
                        <HiOutlineLogout className="h-6 w-6 shrink-0" />
                        <span style={labelStyle}>Logout</span>
                    </button>
                </Tooltip>
            </div>
        </div>
    );
};

export default UserSidebar;