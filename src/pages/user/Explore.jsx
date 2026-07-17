import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getAllCategories, searchCategories } from '../../services/category';
import Trending from '../../components/user/pins/Trending';
import AdBanner from '../../components/admin/banner/AdBanner';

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
      <div className="absolute inset-0 bg-black/30 dark:bg-black/50 flex items-center justify-center p-4">
        <h3 className="font-bold text-white text-center text-xl">{title}</h3>
      </div>
    </Link>
  );
};

const Explore = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [showAll, setShowAll] = useState(false);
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
      setShowAll(false);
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
      setShowAll(false);
    }
  };

  useEffect(() => {
    fetchAll();
    return () => clearTimeout(debounceRef.current);
  }, []);

  const handleSearch = (e) => {
    const value = e.target.value;
    setKeyword(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      value.trim() === '' ? fetchAll() : fetchSearch(value.trim());
    }, 400);
  };

  const visibleCategories = showAll ? categories : categories.slice(0, 10);
  const hasMore = categories.length > 10;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 dark:bg-black">
        <div className="text-center mb-6">
        <div className="mb-6 sm:mb-8 text-center">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-800 dark:text-gray-100 md:text-5xl">
            Explore <span className="text-sky-500 dark:text-sky-400">Pins</span>
            </h2>
        </div>

        <p className="text-base sm:text-xl md:text-2xl font-semibold text-slate-800 dark:text-gray-200 mb-4 px-2">
            Browse the best of PhotoGroupe by category
        </p>

        <div className="flex justify-center px-2">
            <div className="relative w-full max-w-md">
            <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 dark:text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                </svg>
            </span>
            <input
                type="text"
                value={keyword}
                onChange={handleSearch}
                placeholder="Search categories..."
                className="w-full pl-10 pr-4 py-3 rounded-full border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm dark:shadow-none text-slate-700 dark:text-gray-200 placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-gray-600 transition text-sm sm:text-base"
            />
            </div>
        </div>
        </div>

        {loading ? (
        <p className="text-center text-slate-500 dark:text-gray-400 mt-8">Loading categories...</p>
        ) : categories.length === 0 ? (
        <p className="text-center text-slate-400 dark:text-gray-500 mt-8">
            No categories found for "{keyword}"
        </p>
        ) : (
        <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                {visibleCategories.map(cat => (
                    <div key={cat.name} className="w-full">
                    <CategoryCard title={cat.name} image={cat.coverImage} />
                    </div>
                ))}
            </div>

            {hasMore && (
            <div className="flex justify-center mt-6">
                <button
                onClick={() => setShowAll(prev => !prev)}
                className="flex items-center justify-center w-11 h-11 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition"
                aria-label={showAll ? "Show less categories" : "Show all categories"}
                >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-5 w-5 transition-transform duration-300 ${showAll ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
                </button>
            </div>
            )}
        </>
        )}
        <div className="mt-12 sm:mt-20 dark:border-slate-800">
          <AdBanner slot="TRENDING_SLOT" />
        </div>

        <div className="mt-12 sm:mt-16 border-t border-slate-200 dark:border-slate-800">
        <Trending />
        </div>
    </div>
    );
};

export default Explore;