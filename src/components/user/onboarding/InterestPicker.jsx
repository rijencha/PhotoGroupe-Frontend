import React from 'react';

// Dummy data for interests
const interests = [
    'Travel', 'Photography', 'Food', 'Art', 'Technology', 'Nature',
    'Fashion', 'Sports', 'Music', 'DIY', 'Architecture', 'Fitness'
];

const InterestPicker = ({ selectedInterests, onToggleInterest }) => {
    return (
        <div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {interests.map(interest => (
                    <button
                        key={interest}
                        onClick={() => onToggleInterest(interest)}
                        className={`p-4 rounded-lg font-semibold text-center transition-all duration-200 transform
                            ${selectedInterests.includes(interest)
                                ? 'bg-sky-500 text-white scale-105 shadow-lg'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                    >
                        {interest}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default InterestPicker;