// src/components/user/auth/AuthTabs.jsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doLogin, doRegister } from '../../../services/auth';
import { HiOutlineMail, HiLockClosed, HiOutlineUser, HiEye, HiEyeOff, HiOutlinePhotograph } from 'react-icons/hi';

const AuthForm = () => {
    const [isLoginView, setIsLoginView] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // State for all fields
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const user = await doLogin(email, password);
            // Use a full page redirect to ensure the application state is fully refreshed.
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
        try {
            const newUser = await doRegister(name, email, password);
            localStorage.setItem('AUTH_TOKEN', 'dummy_token');
            localStorage.setItem('CURRENT_USER', JSON.stringify(newUser));
            // For registration, we can still use navigate and reload for the onboarding step.
            navigate('/onboarding');
            window.location.reload();
        } catch (err) {
            setError(err.message);
        }
    };

    // Resets form fields when switching views
    const toggleView = () => {
        setError('');
        setName('');
        setEmail('');
        setPassword('');
        setIsLoginView(!isLoginView);
    };

    return (
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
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
                {!isLoginView && (
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-slate-700">Full Name</label>
                        <div className="mt-1 relative">
                            <HiOutlineUser className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input id="name" type="text" required value={name} onChange={(e) => setName(e.target.value)}
                                className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500" placeholder="John Doe" />
                        </div>
                    </div>
                )}
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email address</label>
                    <div className="mt-1 relative">
                        <HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                            className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500" placeholder="you@example.com" />
                    </div>
                </div>
                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-slate-700">Password</label>
                    <div className="mt-1 relative">
                        <HiLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input id="password" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)}
                            className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500" placeholder="••••••••" />
                        {!isLoginView && (
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-500">
                                {showPassword ? <HiEyeOff className="h-5 w-5" /> : <HiEye className="h-5 w-5" />}
                            </button>
                        )}
                    </div>
                </div>

                {error && <p className="text-sm text-red-600 text-center">{error}</p>}

                <div>
                    <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-full shadow-sm text-lg font-medium text-white bg-sky-500 hover:bg-sky-600">
                        {isLoginView ? 'Log In' : 'Sign Up'}
                    </button>
                </div>
            </form>

            <div className="mt-6 text-center">
                <p className="text-sm text-slate-700">
                    {isLoginView ? "Don't have an account?" : "Already have an account?"}{' '}
                    <button onClick={toggleView} className="font-medium text-sky-600 hover:text-sky-500">
                        {isLoginView ? 'Sign Up' : 'Log In'}
                    </button>
                </p>
            </div>
        </div>
    );
};

export default AuthForm;