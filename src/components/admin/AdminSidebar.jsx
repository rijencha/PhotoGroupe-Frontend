import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
    HiOutlineBadgeCheck, HiOutlineBan, HiOutlineChartPie, HiOutlineCollection,
    HiOutlineDocumentReport, HiOutlinePhotograph, HiOutlineSpeakerphone,
    HiOutlineTag, HiOutlineUserAdd, HiOutlineUsers, HiOutlineChevronDown,
    HiOutlineTemplate, HiOutlineTrendingUp,
} from 'react-icons/hi';
import logo from '../../assets/PhotoGroupe Logo.png';
import { HiOutlineBanknotes, HiOutlineCurrencyDollar } from 'react-icons/hi2';

const AdminSidebar = () => {
    const location = useLocation();
    const [adsOpen, setAdsOpen] = useState(location.pathname.startsWith('/admin/ads'));

    const navLinksBeforeAds = [
        { href: '/admin/superDashboard', label: 'Super Admin Overview', icon: HiOutlineChartPie },
        { href: '/admin/create-admin', label: 'Create Admin', icon: HiOutlineUserAdd },
        { href: '/admin/dashboard', label: 'Overview', icon: HiOutlineChartPie },
        { href: '/admin/pins', label: 'Manage Pins', icon: HiOutlinePhotograph },
        { href: '/admin/categories', label: 'Manage Categories', icon: HiOutlineTag },
        { href: '/admin/users', label: 'Manage Users', icon: HiOutlineUsers },
        { href: '/admin/photographers', label: 'Manage Photographers', icon: HiOutlineBadgeCheck },
        { href: '/admin/banned-users', label: 'Banned Users', icon: HiOutlineBan },
    ];

    const navLinksAfterAds = [
        { href: '/admin/reports', label: 'Reports', icon: HiOutlineDocumentReport },
        { href: '/admin/Withdrawals', label: 'Withdrawals', icon: HiOutlineCurrencyDollar },
    ];

    const adsSubLinks = [
        { href: '/admin/ads/banners', label: 'Banners', icon: HiOutlineTemplate },
        { href: '/admin/ads/boosts', label: 'Boosts', icon: HiOutlineTrendingUp },
    ];

    return (
        <aside className="w-64 bg-slate-800 text-white flex flex-col">
            <div className="flex items-center justify-center h-16 border-b border-slate-500 py-9">
                <NavLink to="/" className="flex items-center gap-2 text-xl font-bold">
                    <img src={logo} alt="PhotoGroupe" className="h-10 w-10 object-contain" />
                    <span>PhotoGroupe</span>
                </NavLink>
            </div>
            <nav className="flex-1 px-4 py-4">
                <ul className="space-y-2">
                    {navLinksBeforeAds.map((link) => (
                        <li key={link.label}>
                            <NavLink
                                to={link.href}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                        isActive
                                            ? "bg-sky-500 text-white"
                                            : "text-slate-300 hover:bg-slate-700 hover:text-white"
                                    }`
                                }
                            >
                                <link.icon className="h-5 w-5" />
                                {link.label}
                            </NavLink>
                        </li>
                    ))}

                    {/* Manage Ads — link to overview + collapsible dropdown */}
                    <li>
                        <div
                            className={`flex items-center rounded-md transition-colors ${
                                location.pathname.startsWith('/admin/ads')
                                    ? "bg-slate-700"
                                    : "hover:bg-slate-700"
                            }`}
                        >
                            <NavLink
                                to="/admin/ads"
                                onClick={() => setAdsOpen(true)}
                                className={({ isActive }) =>
                                    `flex-1 flex items-center gap-3 px-3 py-2 text-sm font-medium transition-colors ${
                                        isActive
                                            ? "text-white"
                                            : "text-slate-300 hover:text-white"
                                    }`
                                }
                            >
                                <HiOutlineSpeakerphone className="h-5 w-5" />
                                Manage Ads
                            </NavLink>
                            <button
                                onClick={() => setAdsOpen((prev) => !prev)}
                                className="px-2.5 py-2 text-slate-300 hover:text-white transition-colors"
                                aria-label="Toggle ads submenu"
                            >
                                <HiOutlineChevronDown
                                    className={`h-4 w-4 transition-transform duration-200 ${adsOpen ? 'rotate-180' : ''}`}
                                />
                            </button>
                        </div>

                        {adsOpen && (
                            <ul className="mt-1 ml-4 space-y-1 border-l border-slate-600 pl-3">
                                {adsSubLinks.map((sub) => (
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
                                ))}
                            </ul>
                        )}
                    </li>

                    {navLinksAfterAds.map((link) => (
                        <li key={link.label}>
                            <NavLink
                                to={link.href}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                        isActive
                                            ? "bg-sky-500 text-white"
                                            : "text-slate-300 hover:bg-slate-700 hover:text-white"
                                    }`
                                }
                            >
                                <link.icon className="h-5 w-5" />
                                {link.label}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
    );
};

export default AdminSidebar;