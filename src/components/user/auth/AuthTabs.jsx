import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { doLogin, doRegister } from '../../../services/auth';
import {
    HiOutlineMail, HiLockClosed, HiOutlineUser,
    HiEye, HiEyeOff, HiOutlinePhotograph, HiAtSymbol
} from 'react-icons/hi';
import { MdOutlineCamera, MdOutlinePerson } from 'react-icons/md';

const AuthForm = ({ activeTab, onTabChange }) => {
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const location = useLocation();

    // Sync isLoginView with activeTab from parent (Home)
    const isLoginView = activeTab ? activeTab === 'login' : !location.state?.signup;

    // Shared fields
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // Register-only fields
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [role, setRole] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const user = await doLogin(email, password);
            if (user.role === 'admin') {
                window.location.href = '/admin/dashboard';
            } else {
                window.location.href = '/';
            }
        } catch (err) {
            setError(err.message);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');

        if (!role) {
            setError('Please select a role to continue.');
            return;
        }

        try {
            const newUser = await doRegister(name, email, username, password, role);
            localStorage.setItem('AUTH_TOKEN', 'dummy_token');
            localStorage.setItem('CURRENT_USER', JSON.stringify({ ...newUser, role }));

            if (role === 'photographer') {
                navigate('/onboarding/photographer');
            } else {
                navigate('/onboarding');
            }
            window.location.reload();
        } catch (err) {
            setError(err.message);
        }
    };

    const toggleView = () => {
        setError('');
        setName('');
        setEmail('');
        setUsername('');
        setPassword('');
        setRole('');
        setShowPassword(false);

        // Notify parent so heading updates too
        if (onTabChange) {
            onTabChange(isLoginView ? 'signup' : 'login');
        }
    };

    return (
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">

            {/* Logo & Title */}
            <div className="flex flex-col items-center mb-6">
                <div className="flex items-center gap-2 text-3xl font-bold text-slate-800 mb-4">
                    <HiOutlinePhotograph className="h-9 w-9 text-sky-500" />
                    <span>PhotoGroupe</span>
                </div>
                <h2 className="text-center text-2xl font-bold text-slate-700">
                    {isLoginView ? 'Log in to your account' : 'Create a new account'}
                </h2>
            </div>

            <form onSubmit={isLoginView ? handleLogin : handleRegister} className="space-y-4">

                {/* ── Register-only fields ── */}
                {!isLoginView && (
                    <>
                        {/* Full Name */}
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-slate-700">Full Name</label>
                            <div className="mt-1 relative">
                                <HiOutlineUser className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    id="name" type="text" required
                                    value={name} onChange={(e) => setName(e.target.value)}
                                    className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                                    placeholder="John Doe"
                                />
                            </div>
                        </div>

                        {/* Username */}
                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-slate-700">Username</label>
                            <div className="mt-1 relative">
                                <HiAtSymbol className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    id="username" type="text" required
                                    value={username} onChange={(e) => setUsername(e.target.value)}
                                    className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                                    placeholder="johndoe"
                                />
                            </div>
                        </div>
                    </>
                )}

                {/* ── Email (shared) ── */}
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email Address</label>
                    <div className="mt-1 relative">
                        <HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                            id="email" type="email" required
                            value={email} onChange={(e) => setEmail(e.target.value)}
                            className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                            placeholder="you@example.com"
                        />
                    </div>
                </div>

                {/* ── Password (shared) ── */}
                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-slate-700">Password</label>
                    <div className="mt-1 relative">
                        <HiLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                            id="password" type={showPassword ? 'text' : 'password'} required
                            value={password} onChange={(e) => setPassword(e.target.value)}
                            className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                            placeholder="••••••••"
                        />
                        {!isLoginView && (
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-500"
                            >
                                {showPassword ? <HiEyeOff className="h-5 w-5" /> : <HiEye className="h-5 w-5" />}
                            </button>
                        )}
                    </div>
                </div>

                {/* ── Role Selection (register only) ── */}
                {!isLoginView && (
                    <div>
                        <p className="block text-sm font-medium text-slate-700 mb-2">I am a...</p>
                        <div className="grid grid-cols-2 gap-3">

                            <button
                                type="button"
                                onClick={() => setRole('user')}
                                className={`flex flex-col items-center gap-1 py-3 px-2 rounded-lg border-2 transition-all
                                    ${role === 'user'
                                        ? 'border-sky-500 bg-sky-50 text-sky-600'
                                        : 'border-gray-200 bg-white text-gray-500 hover:border-sky-300 hover:bg-sky-50'
                                    }`}
                            >
                                <MdOutlinePerson className="h-7 w-7" />
                                <span className="text-sm font-medium">User</span>
                                <span className="text-xs text-gray-400">Browse & explore</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setRole('photographer')}
                                className={`flex flex-col items-center gap-1 py-3 px-2 rounded-lg border-2 transition-all
                                    ${role === 'photographer'
                                        ? 'border-sky-500 bg-sky-50 text-sky-600'
                                        : 'border-gray-200 bg-white text-gray-500 hover:border-sky-300 hover:bg-sky-50'
                                    }`}
                            >
                                <MdOutlineCamera className="h-7 w-7" />
                                <span className="text-sm font-medium">Photographer</span>
                                <span className="text-xs text-gray-400">Share your work</span>
                            </button>

                        </div>
                    </div>
                )}

                {error && <p className="text-sm text-red-600 text-center">{error}</p>}

                <div>
                    <button
                        type="submit"
                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-full shadow-sm text-lg font-medium text-white bg-sky-500 hover:bg-sky-600"
                    >
                        {isLoginView
                            ? 'Log In'
                            : role === 'photographer'
                                ? 'Sign Up & Set Up Profile'
                                : 'Sign Up'
                        }
                    </button>
                </div>
            </form>

            <div className="mt-6 text-center">
                <p className="text-sm text-slate-700">
                    {isLoginView ? "Don't have an account?" : 'Already have an account?'}{' '}
                    <button onClick={toggleView} className="font-medium text-sky-600 hover:text-sky-500">
                        {isLoginView ? 'Sign Up' : 'Log In'}
                    </button>
                </p>
            </div>
        </div>
    );
};

export default AuthForm;