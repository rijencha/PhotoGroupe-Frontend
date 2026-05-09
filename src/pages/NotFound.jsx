// src/pages/user/NotFound.jsx

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlinePhotograph } from 'react-icons/hi';

const NotFound = () => {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
            <HiOutlinePhotograph className="h-20 w-20 text-sky-200 mb-4" />
            <h1 className="text-7xl font-extrabold text-sky-500 mb-2">404</h1>
            <h2 className="text-2xl font-bold text-slate-700 mb-2">Page Not Found</h2>
            <p className="text-gray-400 mb-8 max-w-sm">
                Looks like this shot didn't develop. The page you're looking for doesn't exist or has been moved.
            </p>
            <div className="flex gap-3">
                <button
                    onClick={() => navigate(-1)}
                    className="px-5 py-2 rounded-full border border-sky-500 text-sky-500 hover:bg-sky-50 text-sm font-medium transition"
                >
                    Go Back
                </button>
                <button
                    onClick={() => navigate('/')}
                    className="px-5 py-2 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium transition"
                >
                    Back to Home
                </button>
            </div>
        </div>
    );
};

export default NotFound;