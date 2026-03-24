import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllCategories } from '../../services/categories';

const CategoryCard = ({ title, image }) => {
    return (
        // Changed to use ?category= instead of ?q=
        <Link to={`/search?category=${encodeURIComponent(title)}`} className="relative rounded-2xl overflow-hidden group h-48">
            <img src={image} alt={title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center p-4">
                <h3 className="font-bold text-white text-center text-xl">{title}</h3>
            </div>
        </Link>
    );
};

const Explore = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const fetchedCategories = await getAllCategories();
                setCategories(fetchedCategories);
            } catch (error) {
                console.error("Failed to fetch categories:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    return (
        <div>
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-slate-800">Browse the best of PhotoGroupe by category</h2>
            </div>
            
            {loading ? <p>Loading categories...</p> : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {categories.map(cat => (
                         <CategoryCard key={cat.id} title={cat.title} image={cat.imageUrl} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Explore;