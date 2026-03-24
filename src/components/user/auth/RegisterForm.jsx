import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineMail, HiLockClosed, HiOutlineUser, HiEye, HiEyeOff } from 'react-icons/hi';
import { doRegister } from '../../../services/auth';

const RegisterForm = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        // Simple validation can be added back here if needed
        try {
            const newUser = await doRegister(name, email, password);
            localStorage.setItem('AUTH_TOKEN', 'dummy_token');
            localStorage.setItem('CURRENT_USER', JSON.stringify(newUser));
            navigate('/onboarding');
            window.location.reload();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="name-reg" className="sr-only">Full Name</label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <HiOutlineUser className="h-5 w-5 text-gray-400" />
                    </div>
                    <input id="name-reg" type="text" required value={name} onChange={(e) => setName(e.target.value)}
                        className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500" placeholder="John Doe" />
                </div>
            </div>
            <div>
                <label htmlFor="email-reg" className="sr-only">Email</label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <HiOutlineMail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input id="email-reg" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                        className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500" placeholder="you@example.com" />
                </div>
            </div>
            <div>
                <label htmlFor="password-reg" className="sr-only">Password</label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <HiLockClosed className="h-5 w-5 text-gray-400" />
                    </div>
                    <input id="password-reg" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)}
                        className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500" placeholder="Choose a strong password" />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-gray-400 hover:text-gray-500">
                            {showPassword ? <HiEyeOff className="h-5 w-5" /> : <HiEye className="h-5 w-5" />}
                        </button>
                    </div>
                </div>
            </div>
            {error && <p className="text-sm text-red-600 text-center">{error}</p>}
            <div>
                <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-full shadow-sm text-md font-medium text-white bg-sky-500 hover:bg-sky-600">
                    Sign Up
                </button>
            </div>
        </form>
    );
};

export default RegisterForm;