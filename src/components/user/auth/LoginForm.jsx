import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineMail, HiLockClosed } from 'react-icons/hi';
import { doLogin } from '../../../services/auth';

const LoginForm = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const user = await doLogin(email, password);
            if (user.role === 'admin') {
                navigate('/admin/dashboard');
            } else {
                navigate('/');
            }
            window.location.reload();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="email-login" className="sr-only">Email</label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <HiOutlineMail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input id="email-login" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                        className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500" placeholder="you@example.com" />
                </div>
            </div>
            <div>
                <label htmlFor="password-login" className="sr-only">Password</label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <HiLockClosed className="h-5 w-5 text-gray-400" />
                    </div>
                    <input id="password-login" type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500" placeholder="••••••••" />
                </div>
            </div>
            {error && <p className="text-sm text-red-600 text-center">{error}</p>}
            <div>
                <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-full shadow-sm text-md font-medium text-white bg-sky-500 hover:bg-sky-600">
                    Log In
                </button>
            </div>
        </form>
    );
};

export default LoginForm;