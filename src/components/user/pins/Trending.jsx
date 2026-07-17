import React, { useState, useEffect } from 'react';
import { HiOutlineFire } from 'react-icons/hi2';
import { getTopPins } from '../../../services/pinFeed';
import PinGrid from './PinGrid';
import AdBanner from '../../admin/banner/AdBanner';


// ─── Skeleton ─────────────────────────────────────────────────────────────────

const SkeletonGrid = () => (
  <div className="columns-2 sm:columns-3 md:columns-4 gap-3 w-full animate-pulse">
    {[...Array(12)].map((_, i) => (
      <div
        key={i}
        className="mb-4 break-inside-avoid bg-slate-200 dark:bg-gray-800 rounded-lg"
        style={{ height: `${180 + (i % 4) * 40}px` }}
      />
    ))}
  </div>
);

// ─── Trending ─────────────────────────────────────────────────────────────────

const Trending = () => {
  const [pins,    setPins]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    let cancelled = false;

    const fetchTrending = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getTopPins(40);
        if (!cancelled) setPins(Array.isArray(data) ? data : (data.content ?? []));
      } catch (err) {
        console.error('Failed to fetch trending pins:', err);
        if (!cancelled) setError('Could not load trending pins right now.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchTrending();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="w-full px-4 py-4 space-y-6 dark:bg-black min-h-screen">

      {/* ── Header ── */}
      <div className="mb-8 text-center">
        <p className="mb-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.35em] text-sky-500 dark:text-sky-400">
          Featured Section
        </p>

        <div className="flex items-center justify-center gap-4">
          <span className="hidden sm:block h-px w-12 bg-gradient-to-r from-transparent via-sky-600 to-transparent" />
          
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-black italic tracking-tight text-slate-900 dark:text-white">
            Trending
          </h1>

          <span className="hidden sm:block h-px w-12 bg-gradient-to-r from-transparent via-sky-600 to-transparent" />
        </div>

        <p className="mt-3 text-sm sm:text-base text-slate-500 dark:text-slate-400 tracking-wide">
          The most popular pins right now
        </p>
      </div>
    <div className="w-full pb-3 space-y-6">
          
    </div>
      {/* ── Content ── */}
      {loading ? (
        <SkeletonGrid />
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-24 gap-2 text-center">
          <p className="text-sm text-slate-500 dark:text-gray-400">{error}</p>
        </div>
      ) : (
        <PinGrid pins={pins} columns="portfolio"/>
      )}
    </div>
  );
};

export default Trending;