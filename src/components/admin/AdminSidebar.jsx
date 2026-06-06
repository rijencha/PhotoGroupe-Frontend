import React from 'react';
import { NavLink } from 'react-router-dom';
import { HiOutlineChartPie, HiOutlinePhotograph, HiOutlineTag, HiOutlineUsers } from 'react-icons/hi';
import logo from '../../assets/PhotoGroupe Logo.png';

const AdminSidebar = () => {
    const navLinks = [
        { href: '/admin/superDashboard', label: 'Super Admin Overview', icon: HiOutlineChartPie },
        { href: '/admin/dashboard', label: 'Overview', icon: HiOutlineChartPie },
        { href: '/admin/pins', label: 'Manage Pins', icon: HiOutlinePhotograph },
        { href: '/admin/categories', label: 'Manage Categories', icon: HiOutlineTag },
        { href: '/admin/users', label: 'Manage Users', icon: HiOutlineUsers },
        { href: '/admin/photographers', label: 'Manage Photographers', icon: HiOutlineUsers },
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
                    {navLinks.map((link) => (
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