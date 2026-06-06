import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getAllCategories, searchCategories } from '../../services/category';

const CategoryCard = ({ title, image }) => {
    return (
        <Link
            to={`/category?category=${encodeURIComponent(title)}&image=${encodeURIComponent(image)}`}
            className="relative rounded-2xl overflow-hidden group h-28 w-full block" 
        >
            <img
                src={image}
                alt={title}
                className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center p-4">
                <h3 className="font-bold text-white text-center text-xl">{title}</h3>
            </div>
        </Link>
    );
};

const Explore = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [keyword, setKeyword] = useState('');
    const debounceRef = useRef(null);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const data = await getAllCategories();
            setCategories(data);
        } catch (error) {
            console.error("Failed to fetch categories:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSearch = async (kw) => {
        setLoading(true);
        try {
            const data = await searchCategories(kw);
            setCategories(data);
        } catch (error) {
            console.error("Failed to search categories:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchAll(); }, []);

    const handleSearch = (e) => {
        const value = e.target.value;
        setKeyword(value);
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            value.trim() === '' ? fetchAll() : fetchSearch(value.trim());
        }, 400);
    };

    return (
        <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-6">
                <div className="mb-8 text-center">
                    <h2 className="text-4xl font-extrabold text-slate-800 md:text-5xl">
                        Explore <span className="text-sky-500">Pins</span>
                    </h2>
                </div>
                <p className="text-2xl font-semibold text-slate-800 mb-4">
                    Browse the best of PhotoGroupe by category
                </p>
                <div className="flex justify-center">
                    <div className="relative w-full max-w-md">
                        <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                            </svg>
                        </span>
                        <input
                            type="text"
                            value={keyword}
                            onChange={handleSearch}
                            placeholder="Search categories..."
                            className="w-full pl-10 pr-4 py-2 rounded-full border border-slate-200 bg-white shadow-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300 transition"
                        />
                    </div>
                </div>
            </div>

            {loading ? (
                <p className="text-center text-slate-500 mt-8">Loading categories...</p>
            ) : categories.length === 0 ? (
                <p className="text-center text-slate-400 mt-8">No categories found for "{keyword}"</p>
            ) : (
                <div className="flex flex-wrap justify-center gap-4">
                    {categories.map(cat => (
                        <div className="w-[200px] sm:w-[180px] md:w-[190px] lg:w-[170px]">
                            <CategoryCard
                                title={cat.name}
                                image={cat.coverImage}
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Explore;