import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Link as LinkIcon, ArrowRight, Sparkles } from 'lucide-react';
import { upgradeToPhotographer } from '../../../services/user';

const BIO_MAX = 300;

export default function PhotographerForm() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        bio: '',
        portfolioLink: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.portfolioLink.trim()) {
            setError('Portfolio link is required.');
            return;
        }

        setLoading(true);
        try {
            await upgradeToPhotographer(formData);
            navigate('/profile');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animated-gradient-bg min-h-screen flex items-center justify-center rounded-md px-4 py-12">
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
            `}</style>

            <div className="w-full max-w-4xl grid md:grid-cols-2 gap-10 items-center">

                {/* Left: Header */}
                <div className="text-center flex flex-col items-center">
                    {/* Illustration */}
                    <svg
                        width="380"
                        height="340"
                        viewBox="0 0 180 140"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="mb-2"
                    >
                        <circle cx="90" cy="70" r="60" className="fill-slate-100 dark:fill-slate-900" />
                        <circle cx="90" cy="70" r="42" className="fill-slate-200 dark:fill-slate-800" />
                        <rect x="50" y="55" width="80" height="55" rx="10" className="fill-slate-900 dark:fill-slate-100" />
                        <rect x="50" y="55" width="80" height="14" rx="7" className="fill-slate-800 dark:fill-slate-300" />
                        <circle cx="90" cy="86" r="20" className="fill-slate-700 dark:fill-slate-400" />
                        <circle cx="90" cy="86" r="13" className="fill-slate-600 dark:fill-slate-500" />
                        <circle cx="90" cy="86" r="6" className="fill-slate-400 dark:fill-slate-700" />
                        <rect x="112" y="62" width="10" height="6" rx="2" fill="#38BDF8" />
                        <path d="M40 40 L48 48 M140 40 L132 48" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="3" strokeLinecap="round" />
                        <circle cx="30" cy="100" r="4" className="fill-slate-300 dark:fill-slate-700" />
                        <circle cx="150" cy="95" r="5" className="fill-slate-200 dark:fill-slate-800" />
                        <circle cx="145" cy="30" r="3" className="fill-slate-300 dark:fill-slate-700" />
                    </svg>

                    <h1 className="text-3xl font-semibold tracking-tight text-white drop-shadow-sm">
                        Become a Photographer
                    </h1>
                    <p className="text-white/80 mt-2 text-sm max-w-sm mx-auto leading-relaxed">
                        Turn your portfolio into bookings. Set up your profile now —
                        you can fine-tune specializations later.
                    </p>
                </div>

                {/* Right: Card */}
                <div className="bg-white dark:bg-black rounded-3xl shadow-xl shadow-black/10 dark:shadow-none border border-white/20 dark:border-slate-800 p-8">
                    {error && (
                        <div className="mb-5 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900 rounded-xl px-4 py-3 flex items-start gap-2">
                            <span className="mt-0.5">⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Bio */}
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="text-sm font-medium text-slate-800 dark:text-slate-200">
                                    Your story
                                </label>
                                <span className="text-xs text-slate-400 dark:text-slate-500">
                                    {formData.bio.length}/{BIO_MAX}
                                </span>
                            </div>
                            <textarea
                                rows={4}
                                maxLength={BIO_MAX}
                                className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-black rounded-2xl px-4 py-3 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400 dark:focus:ring-sky-600 focus:border-transparent transition resize-none"
                                placeholder="I'm a portrait photographer based in Kathmandu, chasing golden-hour light and candid moments..."
                                value={formData.bio}
                                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                            />
                        </div>

                        {/* Portfolio link */}
                        <div>
                            <label className="text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5 block">
                                Portfolio link
                            </label>
                            <div className="relative">
                                <LinkIcon
                                    size={16}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                                />
                                <input
                                    type="url"
                                    required
                                    className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-black rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400 dark:focus:ring-sky-600 focus:border-transparent transition"
                                    placeholder="https://yourportfolio.com"
                                    value={formData.portfolioLink}
                                    onChange={(e) => setFormData({ ...formData, portfolioLink: e.target.value })}
                                />
                            </div>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5">
                                Instagram, Behance, or a personal site all work great.
                            </p>
                        </div>

                        {/* Callout */}
                        <div className="flex items-start gap-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl px-4 py-3">
                            <Sparkles size={16} className="text-slate-500 dark:text-slate-400 mt-0.5 shrink-0" />
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                Your profile enters review after submission. Once approved,
                                you can add specializations, packages, and start receiving bookings.
                            </p>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full group bg-sky-500 dark:bg-sky-600 text-white rounded-2xl py-3.5 text-sm font-medium hover:bg-sky-600 dark:hover:bg-sky-500 active:scale-[0.99] transition-all disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                'Submitting...'
                            ) : (
                                <>
                                    Upgrade to Photographer
                                    <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}