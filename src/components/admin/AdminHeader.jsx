// src/components/admin/AdminHeader.jsx

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineUserCircle, HiOutlineLogout, HiSun, HiMoon } from 'react-icons/hi';
import { doLogout } from '../../services/auth';
import { useTheme } from '../../context/ThemeContext';
import NotificationBell from './NotificationBell'; // adjust path if you saved it elsewhere

const AdminHeader = () => {
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const navigate = useNavigate();
    const profileRef = useRef(null);
    const { theme, setTheme } = useTheme();

    useEffect(() => {
        const user = localStorage.getItem('CURRENT_USER');
        if (user) {
            const parsedUser = JSON.parse(user);
            if (parsedUser.role !== 'ADMIN' && parsedUser.role !== 'SUPER_ADMIN') {
                navigate('/');
            } else {
                setCurrentUser(parsedUser);
            }
        } else {
            navigate('/');
        }
    }, [navigate]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [profileRef]);

    const handleLogout = () => {
        doLogout();
        setIsProfileOpen(false);
        navigate('/');
        window.location.reload();
    };

    const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

    return (
        <header className="bg-slate-800 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 pb-2 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div>
                        <h1 className="text-xl font-bold text-white">
                            Admin Dashboard
                        </h1>
                        <p className="text-xs text-slate-300">
                            Welcome back, {currentUser?.name || 'Admin'}! Here's a snapshot of your platform.
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <NotificationBell />

                        {currentUser && (
                            <div className="relative" ref={profileRef}>
                                <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-2 text-white hover:text-sky-600">
                                    <HiOutlineUserCircle className="h-8 w-8" />
                                    <span className="font-medium">{currentUser.name}</span>
                                </button>
                                {isProfileOpen && (
                                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5">
                                        <button
                                            onClick={toggleTheme}
                                            className="flex items-center gap-3 w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                        >
                                            {theme === 'dark' ? (
                                                <HiSun className="h-5 w-5" />
                                            ) : (
                                                <HiMoon className="h-5 w-5" />
                                            )}
                                            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
                                        </button>
                                        <div className="my-1 border-t border-slate-100" />
                                        <button onClick={handleLogout} className="flex items-center gap-3 w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">
                                            <HiOutlineLogout className="h-5 w-5" />
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default AdminHeader;