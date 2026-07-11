// src/components/user/pins/CategoryBar.jsx
// Behance-style horizontal category bar: small image chip + label

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';
import { HiSparkles } from 'react-icons/hi2';
import { getAllCategories } from '../../../services/category';

const ALL_CATEGORY = { id: null, name: 'For You', coverImage: null };

// ── Pill ──────────────────────────────────────────────────────────────────────

const CategoryPill = ({ cat, isActive, onClick }) => {
    const isAll = cat.id === null;

    return (
        <button
            onClick={onClick}
            className={`
                group relative overflow-hidden
                h-10 min-w-[120px] px-4 rounded-md shrink-0
                flex items-center justify-center
                transition-all duration-200
                border
                ${isActive
                    ? 'border-sky-400 ring-2 ring-sky-300/40 scale-[1.02] shadow-md'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                }
            `}
        >
            {/* Background image */}
            {!isAll && cat.coverImage && (
                <img
                    src={cat.coverImage}
                    alt={cat.name}
                    className="
                        absolute inset-0
                        w-full h-full
                        object-cover
                    "
                    loading="lazy"
                />
            )}

            {/* Fallback bg */}
            {(isAll || !cat.coverImage) && (
                <div
                    className={`
                        absolute inset-0
                        ${isActive
                            ? 'bg-sky-500'
                            : 'bg-slate-300'
                        }
                    `}
                />
            )}

            {/* Dark overlay */}
            <div
                className={`
                    absolute inset-0
                    transition-all duration-200
                    ${isActive
                        ? 'bg-black/35'
                        : 'bg-black/45 group-hover:bg-black/35'
                    }
                `}
            />

            {/* Content */}
            <div className="relative z-10 flex items-center gap-2">
                {isAll && (
                    <HiSparkles className="h-4 w-4 text-white" />
                )}

                <span
                    className="
                        text-white
                        text-sm
                        font-semibold
                        tracking-tight
                        drop-shadow-sm
                    "
                >
                    {cat.name}
                </span>
            </div>
        </button>
    );
};

// ── Skeleton ──────────────────────────────────────────────────────────────────

const BarSkeleton = () => (
    <div className="flex items-center gap-2 px-4 py-2.5 w-full overflow-hidden bg-white dark:bg-black dark:border-b dark:border-slate-700">
        {Array.from({ length: 10 }).map((_, i) => (
            <div
                key={i}
                className="h-9 rounded-full bg-slate-100 dark:bg-slate-800 animate-pulse shrink-0"
                style={{ width: `${72 + (i % 5) * 16}px` }}
            />
        ))}
    </div>
);

// ── CategoryBar ───────────────────────────────────────────────────────────────

const CategoryBar = ({ selected, onSelect }) => {
    const [categories, setCategories] = useState([]);
    const [loading,    setLoading]    = useState(true);
    const [canLeft,    setCanLeft]    = useState(false);
    const [canRight,   setCanRight]   = useState(false);

    const scrollRef = useRef(null);

    // ── Fetch ─────────────────────────────────────────────────────────────────

    useEffect(() => {
        getAllCategories()
            .then(data => {
                // Normalise: API may return { id, name, coverImage } or { id, title, imageUrl }
                const normalised = data.map(cat => ({
                    id:         cat.id,
                    name:       cat.name       ?? cat.title   ?? 'Untitled',
                    coverImage: cat.coverImage ?? cat.imageUrl ?? null,
                }));
                setCategories([ALL_CATEGORY, ...normalised]);
            })
            .catch(err => console.error('Failed to load categories:', err))
            .finally(() => setLoading(false));
    }, []);

    // ── Arrow visibility ──────────────────────────────────────────────────────

    const updateArrows = useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;
        setCanLeft(el.scrollLeft > 8);
        setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
    }, []);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        updateArrows();
        el.addEventListener('scroll', updateArrows, { passive: true });
        window.addEventListener('resize', updateArrows);
        return () => {
            el.removeEventListener('scroll', updateArrows);
            window.removeEventListener('resize', updateArrows);
        };
    }, [categories, updateArrows]);

    const scroll = (dir) => {
        scrollRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
    };

    // ── Render ────────────────────────────────────────────────────────────────

    if (loading) return <BarSkeleton />;

    return (
        <div className="relative w-full bg-white border-b border-slate-100 dark:bg-black dark:border-slate-700">
            <div className="relative flex items-center w-full">

                {/* ── Left arrow + fade ── */}
                {canLeft && (
                    <>
                        <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-white to-transparent dark:from-black dark:to-transparent z-10 pointer-events-none" />
                        <button
                            onClick={() => scroll(-1)}
                            aria-label="Scroll left"
                            className="
                                absolute left-2 z-20
                                h-8 w-8 rounded-full
                                bg-white border border-slate-200
                                flex items-center justify-center
                                text-slate-500 hover:text-slate-900
                                shadow-sm hover:shadow
                                transition-all duration-150 dark:border-slate-700 dark:bg-black dark:hover:bg-slate-900 dark:hover:text-slate-100
                            "
                        >
                            <HiChevronLeft className="h-4 w-4 dark:text-white" />
                        </button>
                    </>
                )}

                {/* ── Scrollable pills ── */}
                <div
                    ref={scrollRef}
                    className="flex items-center gap-2 overflow-x-auto w-full px-4 py-2.5"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {categories.map((cat) => (
                        <CategoryPill
                            key={cat.id ?? 'all'}
                            cat={cat}
                            isActive={selected?.id === cat.id}
                            onClick={() => onSelect(cat)}
                        />
                    ))}

                    {/* Spacer so last pill isn't clipped by right arrow */}
                    {canRight && <span className="shrink-0 w-6" />}
                </div>

                {/* ── Right arrow + fade ── */}
                {canRight && (
                    <>
                        <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-white to-transparent dark:from-black dark:to-transparent z-10 pointer-events-none" />
                        <button
                            onClick={() => scroll(1)}
                            aria-label="Scroll right"
                            className="
                                absolute right-2 z-20
                                h-8 w-8 rounded-full
                                bg-white border border-slate-200
                                flex items-center justify-center
                                text-slate-500 hover:text-slate-900
                                shadow-sm hover:shadow
                                transition-all duration-150
                                dark:border-slate-700 dark:bg-black dark:hover:bg-slate-900 dark:hover:text-slate-100
                            "
                        >
                            <HiChevronRight className="h-4 w-4 dark:text-white" />
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default CategoryBar;