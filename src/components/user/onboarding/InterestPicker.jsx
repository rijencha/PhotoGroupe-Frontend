import React, { useEffect, useState } from 'react';
import { getAllCategories } from '../../../services/category';

// Dummy data for interests
// const interests = [
//     'Travel', 'Photography', 'Food', 'Art', 'Technology', 'Nature',
//     'Fashion', 'Sports', 'Music', 'DIY', 'Architecture', 'Fitness'
// ];

const InterestPicker = ({ selectedInterests, onToggleInterest }) => {
    const [categories, setCategories] = useState([]);

     useEffect(() => {
        getAllCategories(0, 50).then(setCategories).catch(console.error);
    }, []);

    return (
        <div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {categories.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => onToggleInterest(cat.name)}
                        className={`p-4 rounded-lg font-semibold text-center transition-all duration-200 transform
                            ${selectedInterests.includes(cat.name)
                                ? 'bg-sky-500 text-white scale-105 shadow-lg'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                    >
                        {cat.name}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default InterestPicker;