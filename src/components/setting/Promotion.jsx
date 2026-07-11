import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import BannerCreate from './ads/BannerCreate';
import Boost from './ads/Boost';


function Promotion() {
    const { currentUser } = useAuth();
    const isPhotographer = currentUser?.role === 'PHOTOGRAPHER';
    const [tab, setTab] = useState('banner');

    return (
        <div className="w-full space-y-8">
            {/* Animated gradient hero */}
            <div className="animated-gradient-bg rounded-3xl px-6 py-10 flex flex-col items-center text-center overflow-hidden relative">
                <style>{`
                    .animated-gradient-bg {
                        background: linear-gradient(-45deg, #60a5fa, #06b6d4, #0d9488, #38bdf8);
                        background-size: 400% 400%;
                        animation: gradientShift 12s ease infinite;
                    }
                    .dark .animated-gradient-bg {
                        background: linear-gradient(-45deg, #0f172a, #1e293b, #334155, #0f172a);
                        background-size: 400% 400%;
                        animation: gradientShift 12s ease infinite;
                    }
                    @keyframes gradientShift {
                        0% { background-position: 0% 50%; }
                        50% { background-position: 100% 50%; }
                        100% { background-position: 0% 50%; }
                    }
                    @keyframes floatUp {
                        0%, 100% { transform: translateY(0px); }
                        50% { transform: translateY(-8px); }
                    }
                    .float-slow { animation: floatUp 4s ease-in-out infinite; }
                    .float-fast { animation: floatUp 3s ease-in-out infinite; animation-delay: 0.5s; }
                `}</style>

                <svg
                    width="200"
                    height="130"
                    viewBox="0 0 200 130"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="mb-4"
                >
                    <g className="float-slow">
                        <rect x="70" y="50" width="45" height="30" rx="4" fill="#0F172A" />
                        <path d="M115 45 L150 30 L150 100 L115 85 Z" fill="#1E293B" />
                        <rect x="78" y="80" width="10" height="20" rx="2" fill="#0F172A" />
                    </g>
                    <path d="M158 50 Q168 65 158 80" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" fill="none" className="float-fast" />
                    <path d="M168 42 Q184 65 168 88" stroke="#7DD3FC" strokeWidth="3" strokeLinecap="round" fill="none" className="float-fast" />
                    <g className="float-fast">
                        <circle cx="40" cy="35" r="4" fill="#FBBF24" />
                        <circle cx="30" cy="90" r="3" fill="#FDE68A" />
                    </g>
                    <g className="float-slow">
                        <circle cx="180" cy="20" r="3" fill="#FDE68A" />
                        <circle cx="60" cy="105" r="4" fill="#38BDF8" />
                    </g>
                    <path d="M20 100 L35 75 L48 88 L65 55" stroke="white" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>

                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white drop-shadow-sm">
                    Grow Your Reach
                </h1>
                <p className="text-white/80 mt-2 text-sm max-w-md leading-relaxed">
                    {isPhotographer
                        ? 'Advertise your work with a featured banner, or boost your profile to rank higher in search — pick what fits your goal.'
                        : 'Advertise your work with a featured banner across PhotoGroupe.'}
                </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-6 border-b border-slate-200 dark:border-slate-800">
                <button
                    onClick={() => setTab('banner')}
                    className={`relative pb-3 text-sm font-medium transition-colors ${
                        tab === 'banner'
                            ? 'text-sky-500'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                >
                    Create Banner
                    {tab === 'banner' && (
                        <span className="absolute left-0 -bottom-px h-0.5 w-full bg-sky-500 rounded-full" />
                    )}
                </button>

                {isPhotographer && (
                    <button
                        onClick={() => setTab('boost')}
                        className={`relative pb-3 text-sm font-medium transition-colors ${
                            tab === 'boost'
                                ? 'text-sky-500'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                    >
                        Boost Profile
                        {tab === 'boost' && (
                            <span className="absolute left-0 -bottom-px h-0.5 w-full bg-sky-500 rounded-full" />
                        )}
                    </button>
                )}
            </div>
            

            {tab === 'banner' || !isPhotographer ? <BannerCreate /> : <Boost />}
        </div>
    );
}

export default Promotion;