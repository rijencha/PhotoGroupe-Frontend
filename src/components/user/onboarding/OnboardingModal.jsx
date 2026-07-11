import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InterestPicker from './InterestPicker';
import { updateUserInterests } from '../../../services/user';
import { useAuth } from '../../../context/AuthContext';



const OnboardingModal = ({ onComplete }) => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [selectedInterests, setSelectedInterests] = useState([]);
    const [error, setError] = useState('');

    const toggleInterest = (interest) => {
        setSelectedInterests(prev =>
            prev.includes(interest)
                ? prev.filter(item => item !== interest)
                : [...prev, interest]   
        );
    };

    // const handleComplete = async () => {
    //     setError('');
    //     try {
    //         const currentUser = JSON.parse(localStorage.getItem('CURRENT_USER'));
    //         if (!currentUser || !currentUser.id) {
    //             throw new Error("No user found. Please log in again.");
    //         }

    //         // Save the interests to the server
    //         const updatedUser = await updateUserInterests(currentUser.id, selectedInterests);

    //         // Update user info in local storage
    //         localStorage.setItem('CURRENT_USER', JSON.stringify(updatedUser));

    //         // Navigate to the home page
    //         navigate('/');

    //     } catch (err) {
    //         setError(err.message);
    //     }
    // };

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

            <div className="mt-8 text-center">
                <button
                    onClick={handleComplete}
                    className="bg-sky-500 text-white px-10 py-3 rounded-full hover:bg-sky-600 font-semibold shadow-md text-lg transition-colors disabled:bg-slate-400"
                    disabled={selectedInterests.length === 0}
                >
                    Done
                </button>
                 {selectedInterests.length === 0 && (
                    <p className="text-xs text-slate-500 mt-2">Please select at least one interest to continue.</p>
                )}
            </div>
            <span className="mx-4 text-gray-400">or</span>
                <button
                        type="button"
                        onClick={() => navigate('/dashboard')}
                        className="w-full text-center text-sm text-gray-400 hover:text-gray-600"
                    >
                        Skip for now
                </button>
        </div>
    );
};

export default OnboardingModal;