import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InterestPicker from './InterestPicker';
import { updateUserInterests } from '../../../services/user';
import { useAuth } from '../../../context/AuthContext';



const OnboardingModal = ({ onComplete }) => {
    const navigate = useNavigate();
    const { currentUser, login } = useAuth();
    const [selectedInterests, setSelectedInterests] = useState([]);
    const [error, setError] = useState('');

    const toggleInterest = (interest) => {
        setSelectedInterests(prev =>
            prev.includes(interest)
                ? prev.filter(item => item !== interest)
                : [...prev, interest]   
        );
    };

    const handleComplete = async () => {
        setError('');
        try {
            const currentUser = JSON.parse(localStorage.getItem('CURRENT_USER'));
            if (!currentUser?.id) throw new Error("No user found. Please log in again.");

            await updateUserInterests(currentUser.id, selectedInterests);

            const updated = { ...currentUser, interests: selectedInterests.join(',') };
            localStorage.setItem('CURRENT_USER', JSON.stringify(updated));
            localStorage.setItem('onboarding_done_' + currentUser.id, 'true');
            localStorage.setItem(
                'USER_INTERESTS',
                JSON.stringify(selectedInterests)
            );

            login(updated);

            navigate('/');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-800 text-center mb-2">
                Personalize Your Feed
            </h2>
            <p className="text-slate-600 text-center mb-8">
                Select a few topics you're interested in to get started.
            </p>

            <InterestPicker 
                selectedInterests={selectedInterests} 
                onToggleInterest={toggleInterest} 
            />

            {error && <p className="text-sm text-red-600 text-center mt-4">{error}</p>}

            <div className="mt-8 flex flex-col items-center gap-3">
                <button
                    onClick={handleComplete}
                    className="bg-sky-500 text-white px-10 py-3 rounded-full hover:bg-sky-600 font-semibold shadow-md text-lg transition-colors disabled:bg-slate-400"
                    disabled={selectedInterests.length === 0}
                >
                    Done
                </button>
                <span className="text-gray-400 text-sm">or</span>
                <button
                    type="button"
                    onClick={() => {
                        const storedUser = currentUser ?? JSON.parse(localStorage.getItem('CURRENT_USER') || 'null');
                        if (storedUser?.id) {
                            localStorage.setItem('onboarding_done_' + storedUser.id, 'true');
                        }
                        navigate(storedUser?.role === 'PHOTOGRAPHER' ? '/dashboard' : '/');
                    }}
                    className="text-sm text-gray-400 hover:text-gray-600"
                >
                    Skip for now
                </button>
                {selectedInterests.length === 0 && (
                    <p className="text-xs text-slate-500 mt-2">Please select at least one interest to continue.</p>
                )}
            </div>
        </div>
    );
};

export default OnboardingModal;