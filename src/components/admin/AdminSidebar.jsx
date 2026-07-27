import React, { useState, useContext } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
    HiOutlineBadgeCheck, HiOutlineBan, HiOutlineChartPie, HiOutlineCollection,
    HiOutlineDocumentReport, HiOutlinePhotograph, HiOutlineSpeakerphone,
    HiOutlineTag, HiOutlineUserAdd, HiOutlineUsers, HiOutlineChevronDown,
    HiOutlineTemplate, HiOutlineTrendingUp, HiOutlineCalendar,
    HiOutlineClipboardList, HiOutlineAcademicCap,
} from 'react-icons/hi';
import logo from '../../assets/PhotoGroupe Logo.png';
import { HiOutlineBanknotes, HiOutlineCurrencyDollar } from 'react-icons/hi2';
import { AuthContext } from '../../context/AuthContext'; // adjust path to match your project
import { ROLES } from '../../constants/roles'; // adjust path to match your project

const AdminSidebar = () => {
    const location = useLocation();
    const { currentUser } = useContext(AuthContext);
    const isSuperAdmin = currentUser?.role === ROLES.SUPER_ADMIN;

    const [collapsed, setCollapsed] = useState(false);
    const [adsOpen, setAdsOpen] = useState(location.pathname.startsWith('/admin/ads'));
    const [usersOpen, setUsersOpen] = useState(location.pathname.startsWith('/admin/users') || location.pathname.startsWith('/admin/events'));
    const [photographersOpen, setPhotographersOpen] = useState(false);

    // Regular admin links — visible to ADMIN and SUPER_ADMIN alike
    const navLinksBeforeAds = [
        { href: '/admin/dashboard', label: 'Overview', icon: HiOutlineChartPie },
        { href: '/admin/pins', label: 'Manage Pins', icon: HiOutlinePhotograph },
        { href: '/admin/categories', label: 'Manage Categories', icon: HiOutlineTag },
    ];

    // Superadmin-only links shown at the top
    const superadminLinks = [
        { href: '/admin/superDashboard', label: 'Super Admin Overview', icon: HiOutlineChartPie },
        { href: '/admin/create-admin', label: 'Create Admin', icon: HiOutlineUserAdd },
    ];

    // Reports + Banned Users (superadmin-only) + Withdrawals
    const navLinksAfterAds = [
        { href: '/admin/reports', label: 'Reports', icon: HiOutlineDocumentReport },
        { href: '/admin/banned-users', label: 'Banned Users', icon: HiOutlineBan, superadminOnly: true },
        { href: '/admin/Withdrawals', label: 'Withdrawals', icon: HiOutlineCurrencyDollar },
    ];

    const adsSubLinks = [
        { href: '/admin/ads/banners', label: 'Banners', icon: HiOutlineTemplate },
        { href: '/admin/ads/boosts', label: 'Boosts', icon: HiOutlineTrendingUp },
    ];

    const usersSubLinks = [
        { href: '/admin/users/events', label: 'Event Management', icon: HiOutlineCalendar },
    ];

    const photographersSubLinks = [
        { href: '/admin/photographers/bookings', label: 'Booking List', icon: HiOutlineClipboardList },
        { href: '/admin/photographers/workshops', label: 'Workshop List', icon: HiOutlineAcademicCap },
    ];

    const toggleSidebar = () => setCollapsed((prev) => !prev);

    const renderLink = (link) => (
        <li key={link.label}>
            <NavLink
                to={link.href}
                title={collapsed ? link.label : undefined}
                className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        collapsed ? "justify-center" : ""
                    } ${
                        isActive
                            ? "bg-sky-500 text-white"
                            : "text-slate-300 hover:bg-slate-700 hover:text-white"
                    }`
                }
            >
                <link.icon className="h-5 w-5 flex-shrink-0" />
                {!collapsed && link.label}
            </NavLink>
        </li>
    );

    const renderSubLink = (sub) => (
        <li key={sub.label}>
            <NavLink
                to={sub.href}
                className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive
                            ? "bg-sky-500 text-white"
                            : "text-slate-400 hover:bg-slate-700 hover:text-white"
                    }`
                }
            >
                <sub.icon className="h-4 w-4" />
                {sub.label}
            </NavLink>
        </li>
    );

    // Reusable collapsible parent+dropdown block, mirrors the Manage Ads pattern
    const renderDropdown = ({ baseHref, label, icon: Icon, isOpen, setOpen, subLinks }) => (
        <li>
            <div
                className={`flex items-center rounded-md transition-colors ${
                    location.pathname.startsWith(baseHref) ? "bg-slate-700" : "hover:bg-slate-700"
                }`}
            >
                <NavLink
                    to={baseHref}
                    title={collapsed ? label : undefined}
                    onClick={() => !collapsed && setOpen(true)}
                    className={({ isActive }) =>
                        `flex-1 flex items-center gap-3 px-3 py-2 text-sm font-medium transition-colors ${
                            collapsed ? "justify-center" : ""
                        } ${
                            isActive ? "text-white" : "text-slate-300 hover:text-white"
                        }`
                    }
                >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    {!collapsed && label}
                </NavLink>
                {!collapsed && (
                    <button
                        onClick={() => setOpen((prev) => !prev)}
                        className="px-2.5 py-2 text-slate-300 hover:text-white transition-colors"
                        aria-label={`Toggle ${label} submenu`}
                    >
                        <HiOutlineChevronDown
                            className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                        />
                    </button>
                )}
            </div>

            {!collapsed && isOpen && (
                <ul className="mt-1 ml-4 space-y-1 border-l border-slate-600 pl-3">
                    {subLinks.map(renderSubLink)}
                </ul>
            )}
        </li>
    );

    return (
        <aside
            className={`${collapsed ? 'w-20' : 'w-64'} h-screen bg-slate-800 text-white flex flex-col flex-shrink-0 transition-all duration-200`}
        >
            <button
                onClick={toggleSidebar}
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="flex items-center justify-center gap-2 h-16 border-b border-slate-500 py-9 flex-shrink-0 hover:bg-slate-700/50 transition-colors cursor-pointer"
            >
                <img src={logo} alt="PhotoGroupe" className="h-10 w-10 object-contain flex-shrink-0" />
                {!collapsed && <span className="text-xl font-bold">PhotoGroupe</span>}
            </button>
            <nav className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scrollbar-hide px-4 py-4">
                <ul className="space-y-2">
                    {/* Superadmin-only links go first, only rendered for SUPER_ADMIN */}
                    {isSuperAdmin && superadminLinks.map(renderLink)}

                    {navLinksBeforeAds.map(renderLink)}

                    {/* Manage Users — link to overview + Event List dropdown */}
                    {renderDropdown({
                        baseHref: '/admin/users',
                        label: 'Manage Users',
                        icon: HiOutlineUsers,
                        isOpen: usersOpen,
                        setOpen: setUsersOpen,
                        subLinks: usersSubLinks,
                    })}

                    {/* Manage Photographers — link to overview + Booking/Workshop List dropdown */}
                    {renderDropdown({
                        baseHref: '/admin/photographers',
                        label: 'Manage Photographers',
                        icon: HiOutlineBadgeCheck,
                        isOpen: photographersOpen,
                        setOpen: setPhotographersOpen,
                        subLinks: photographersSubLinks,
                    })}

                    {/* Manage Ads — link to overview + collapsible dropdown */}
                    {renderDropdown({
                        baseHref: '/admin/ads',
                        label: 'Manage Ads',
                        icon: HiOutlineSpeakerphone,
                        isOpen: adsOpen,
                        setOpen: setAdsOpen,
                        subLinks: adsSubLinks,
                    })}

                    {navLinksAfterAds
                        .filter(link => !link.superadminOnly || isSuperAdmin)
                        .map(renderLink)}
                </ul>
            </nav>
        </aside>
    );
};

export default AdminSidebar;