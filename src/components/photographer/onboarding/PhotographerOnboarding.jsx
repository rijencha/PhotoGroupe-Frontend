import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdOutlineCamera, MdWorkOutline, MdOutlineAutoAwesome, MdOutlineDescription } from 'react-icons/md';

const SPECIALIZATIONS = [
    'Portrait', 'Landscape', 'Wedding', 'Street',
    'Wildlife', 'Fashion', 'Architecture', 'Sports', 'Food', 'Travel',
];

const PhotographerOnboarding = () => {
    const [portfolio, setPortfolio] = useState('');
    const [experience, setExperience] = useState('');
    const [specialization, setSpecialization] = useState([]);
    const [bio, setBio] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const toggleSpecialization = (item) => {
        setSpecialization((prev) =>
            prev.includes(item) ? prev.filter((s) => s !== item) : [...prev, item]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (specialization.length === 0) {
            setError('Please select at least one specialization.');
            return;
        }

        try {
            // Save onboarding data — replace with your actual API call
            const currentUser = JSON.parse(localStorage.getItem('CURRENT_USER') || '{}');
            const updatedUser = { ...currentUser, portfolio, experience, specialization, bio };
            localStorage.setItem('CURRENT_USER', JSON.stringify(updatedUser));
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
            <div className="bg-white rounded-2xl shadow-md w-full max-w-lg p-8">

                <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-sky-100 rounded-full mb-3">
                        <MdOutlineCamera className="h-8 w-8 text-sky-500" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800">Set Up Your Profile</h1>
                    <p className="text-sm text-gray-500 mt-1">Help clients find you by completing your photographer profile.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Portfolio URL */}
                    <div>
                        <label htmlFor="portfolio" className="block text-sm font-medium text-gray-700 mb-1">
                            Portfolio URL
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <MdOutlineCamera className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                id="portfolio" type="url"
                                value={portfolio} onChange={(e) => setPortfolio(e.target.value)}
                                className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                                placeholder="https://yourportfolio.com"
                            />
                        </div>
                    </div>

                    {/* Experience */}
                    <div>
                        <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-1">
                            Years of Experience
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <MdWorkOutline className="h-5 w-5 text-gray-400" />
                            </div>
                            <select
                                id="experience" required
                                value={experience} onChange={(e) => setExperience(e.target.value)}
                                className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500 bg-white"
                            >
                                <option value="" disabled>Select experience level</option>
                                <option value="0-1">Less than 1 year</option>
                                <option value="1-3">1 – 3 years</option>
                                <option value="3-5">3 – 5 years</option>
                                <option value="5-10">5 – 10 years</option>
                                <option value="10+">10+ years</option>
                            </select>
                        </div>
                    </div>

                    {/* Specialization */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Specialization <span className="text-gray-400 font-normal">(select all that apply)</span>
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {SPECIALIZATIONS.map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => toggleSpecialization(item)}
                                    className={`px-3 py-1 rounded-full text-sm border transition-all
                                        ${specialization.includes(item)
                                            ? 'bg-sky-500 border-sky-500 text-white'
                                            : 'bg-white border-gray-300 text-gray-600 hover:border-sky-400 hover:text-sky-500'
                                        }`}
                                >
                                    {item}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Bio */}
                    <div>
                        <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                            Bio
                        </label>
                        <div className="relative">
                            <div className="absolute top-2.5 left-3 pointer-events-none">
                                <MdOutlineDescription className="h-5 w-5 text-gray-400" />
                            </div>
                            <textarea
                                id="bio" rows={4} required
                                value={bio} onChange={(e) => setBio(e.target.value)}
                                className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500 resize-none"
                                placeholder="Tell clients a little about yourself, your style, and what makes your work unique..."
                            />
                        </div>
                        <p className="text-xs text-gray-400 mt-1 text-right">{bio.length} / 500</p>
                    </div>

                    {error && <p className="text-sm text-red-600 text-center">{error}</p>}

                    <button
                        type="submit"
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-full shadow-sm text-md font-medium text-white bg-sky-500 hover:bg-sky-600"
                    >
                        Complete Setup
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/dashboard')}
                        className="w-full text-center text-sm text-gray-400 hover:text-gray-600"
                    >
                        Skip for now
                    </button>
                </form>
            </div>
        </div>
    );
};

export default PhotographerOnboarding;