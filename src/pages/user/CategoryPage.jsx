import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getPinsByCategory } from '../../services/pinFeed';
import Pin from '../../components/user/pins/Pin';

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const SkeletonCard = ({ height = 'h-48' }) => (
  <div className={`rounded-2xl bg-slate-100 animate-pulse ${height} w-full`} />
);

const SkeletonGrid = () => (
  <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-3 w-full">
    {[220, 160, 280, 180, 240, 160, 300, 180, 200, 260, 140, 220].map((h, i) => (
      <div key={i} className="break-inside-avoid mb-3">
        <div
          className="rounded-2xl bg-slate-100 animate-pulse w-full"
          style={{ height: h, animationDelay: `${i * 60}ms` }}
        />
      </div>
    ))}
  </div>
);

// ─── Pagination ───────────────────────────────────────────────────────────────

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const getPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i);
    if (page < 4) return [0, 1, 2, 3, 4, '…', totalPages - 1];
    if (page > totalPages - 5) return [0, '…', totalPages - 5, totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1];
    return [0, '…', page - 1, page, page + 1, '…', totalPages - 1];
  };

  return (
    <div className="flex items-center justify-center gap-1.5 mt-12 flex-wrap">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 0}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Prev
      </button>

      {getPages().map((p, i) =>
        p === '…' ? (
          <span key={`ellipsis-${i}`} className="w-9 text-center text-sm text-slate-300 select-none">…</span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`w-9 h-9 rounded-full text-sm font-medium transition-all duration-150 ${
              p === page
                ? 'bg-slate-900 text-white border border-slate-900'
                : 'bg-transparent text-slate-500 border border-slate-200 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            {p + 1}
          </button>
        )
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages - 1}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150"
      >
        Next
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
};

// ─── Empty State ──────────────────────────────────────────────────────────────

const EmptyState = ({ categoryName }) => (
  <div className="flex flex-col items-center justify-center py-24 gap-4">
    <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center dark:bg-black/40">
      <svg className="w-7 h-7 text-slate-300 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    </div>
    <div className="text-center">
      <p className="text-base font-medium text-slate-700">No pins yet</p>
      <p className="text-sm text-slate-400 mt-1">
        Nothing in <span className="font-medium text-slate-500">{categoryName}</span> yet
      </p>
    </div>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const CategoryPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const categoryName = searchParams.get('category') ?? '';
  const coverImage   = searchParams.get('image') ?? '';

  const [pins,          setPins]          = useState([]);
  const [page,          setPage]          = useState(0);
  const [totalPages,    setTotalPages]    = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState(null);
  const [imgLoaded,     setImgLoaded]     = useState(false);

  const fetchPins = useCallback(async (pageNum) => {
    setLoading(true);
    setError(null);
    try {
      const { pins: fetched, totalPages: tp, totalElements: te } =
        await getPinsByCategory(categoryName, pageNum);
      setPins(fetched);
      setTotalPages(tp);
      setTotalElements(te);
    } catch (err) {
      console.error(err);
      setError('Failed to load pins. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [categoryName]);

  useEffect(() => {
    if (!categoryName) { navigate('/explore'); return; }
    setPage(0);
    fetchPins(0);
  }, [categoryName]);

  const handlePageChange = (newPage) => {
    setPage(newPage);
    fetchPins(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-screen-xl mx-auto">

      {/* ── Hero Banner ── */}
      <div className="px-3 pt-4 sm:px-4 sm:pt-6">
        <div className="
        relative h-[300px] sm:h-[400px]
        rounded-[28px] overflow-hidden group
        transition-all duration-700 ease-out
        hover:shadow-2xl
        ">

          {/* Cover image */}
          {coverImage ? (
            <img
              src={coverImage}
              alt={categoryName}
              onLoad={() => setImgLoaded(true)}
              className={`w-full h-full
                object-cover object-[50%_30%]
                transition-all duration-1000 ease-out
                group-hover:scale-105
                ${imgLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-110'
              }`}
            //   style={{ transition: 'transform 700ms ease, opacity 600ms ease' }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300" />
          )}

          {/* Smooth dark overlay */}
            <div
                className="
                    absolute inset-0
                    transition-all duration-700 ease-out
                "
                style={{
                    background:
                        'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.55) 50%, rgba(0,0,0,0.2) 100%)',
                }}
            />

          {/* Back button */}
          <button
            onClick={() => navigate(-1)}
            className="absolute top-4 left-4 z-20 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-white border cursor-pointer border-white/20 backdrop-blur-md transition-all duration-200 hover:border-white/40 hover:bg-white/10"
            style={{ background: 'rgba(255,255,255,0.12)' }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>

          {/* Collection badge */}
          <div
            className="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white/85 border border-white/20 backdrop-blur-md"
            style={{ background: 'rgba(255,255,255,0.12)' }}
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            Collection
          </div>

          {/* Hero content */}
          <div className="absolute bottom-0 left-0 right-0 px-7 pb-8 z-10">
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-white/55 mb-2">
              Explore category
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-[1.05] capitalize mb-5"
              style={{ letterSpacing: '-0.02em' }}>
              {categoryName}
            </h1>
            <div className="flex items-center gap-4">
              {!loading && (
                <span className="text-sm text-white/65 flex items-center gap-1.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  {totalElements.toLocaleString()} pins
                </span>
              )}
              <button
                onClick={() => window.scrollTo({ top: 480, behavior: 'smooth' })}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-slate-900 text-sm font-semibold hover:bg-slate-50 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                Browse all
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <button
                onClick={() => navigate('/explore')}
                className="
                    inline-flex items-center gap-2
                    px-5 py-2.5 rounded-full
                    bg-white text-slate-900
                    text-sm font-semibold
                    transition-all duration-300 ease-out
                    hover:bg-slate-50
                    hover:scale-105
                    hover:-translate-y-0.9
                    active:scale-95
                    shadow-sm hover:shadow-md
                "
                >
                Explore

                <svg
                    className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                </svg>
                </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="px-3 sm:px-4 py-8">

        {/* Section header */}
        {!error && (
          <div className="flex items-baseline justify-between mb-4">
            <span className="text-sm font-semibold text-slate-700">All pins</span>
            {!loading && totalPages > 1 && (
              <span className="text-xs text-slate-400">
                Page {page + 1} of {totalPages}
              </span>
            )}
          </div>
        )}
        <div className="h-px bg-slate-100 mb-6" />

        {/* Error */}
        {error && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-red-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>
            <p className="text-sm text-slate-500">{error}</p>
          </div>
        )}

        {/* Skeleton */}
        {loading && <SkeletonGrid />}

        {/* Pins */}
        {!loading && !error && (
          <>
            {pins.length === 0 ? (
              <EmptyState categoryName={categoryName} />
            ) : (
              <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-3 w-full">
                {pins.map(pin => (
                  <div key={pin.id} className="break-inside-avoid mb-3">
                    <Pin pin={pin} />
                  </div>
                ))}
              </div>
            )}

            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;