// src/pages/Home.jsx

import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import PinGrid from '../../components/user/pins/PinGrid';
import AuthForm from '../../components/user/auth/AuthTabs';
import CategoryBar from '../../components/user/pins/CategoryBar';
import pinsBackground from '../../assets/pinsbackground.png';
import PhotographersSection from '../../components/user/booking/PhotographersSection';
import { PinGridSkeleton } from '../../ui/pinSkeleton';
import { getAllPins } from '../../services/pinFeed';
import { HiOutlinePhoto } from 'react-icons/hi2';
import { HiOutlinePhotograph } from 'react-icons/hi';

const PAGE_SIZE = 20;

const Home = () => {
    const { currentUser } = useContext(AuthContext);
    const location = useLocation();

    const [activeTab, setActiveTab] = useState(
        location.state?.signup ? 'signup' : 'login'
    );

    // ── Feed state ────────────────────────────────────────────────────────────
    const [activeSection,   setActiveSection]   = useState('pins');
    const [selectedCategory, setSelectedCategory] = useState(null);   
    const [pins,            setPins]            = useState([]);
    const [newFromIndex,    setNewFromIndex]    = useState(null);
    const [page,            setPage]            = useState(0);
    const [hasMore,         setHasMore]         = useState(true);
    const [loading,         setLoading]         = useState(false);
    const [initLoading,     setInitLoading]     = useState(true);
    const [error,           setError]           = useState('');
    const [fallbackPins, setFallbackPins] = useState([]);
    const navigate = useNavigate();

    const sentinelRef = useRef(null);
    const observerRef = useRef(null);
    const loadingRef = useRef(false);
    const userInterests = currentUser?.interests 
    ? (Array.isArray(currentUser.interests) 
        ? currentUser.interests.join(',') 
        : currentUser.interests)
    : '';

    // ── Fetch pins ────────────────────────────────────────────────────────────
    // Pass categoryId to your API if it supports filtering, e.g.:
    // getAllPins(pageNum, PAGE_SIZE, categoryId)
    // If not yet supported, filter client-side below.
    // ── Onboarding guard ──────────────────────────────────────────────────────────
    useEffect(() => {
        if (!currentUser) return;
        const interests = currentUser.interests;
        const hasInterests = Array.isArray(interests)
            ? interests.length > 0
            : typeof interests === 'string' && interests.trim() !== '';
        const doneOnboarding = localStorage.getItem('onboarding_done_' + currentUser.id);
        if (!hasInterests && !doneOnboarding) {
            navigate('/onboarding');
        }
    }, [currentUser]);

    const fetchPins = async (pageNum, category, isReset = false) => {
        const categoryName = category?.id ? category.name : null; // ← only pass name if real category
        if (loadingRef.current) return;
        loadingRef.current = true;
        setLoading(true);
        try {
            const fetched = await getAllPins(pageNum, PAGE_SIZE, categoryName);
            const list = Array.isArray(fetched) ? fetched : [];
            setPins(prev => {
                if (isReset) {
                    setNewFromIndex(null);
                    return list;
                }
                const existingIds = new Set(prev.map(p => p.id));
                const unique = list.filter(p => !existingIds.has(p.id));
                setNewFromIndex(prev.length);
                return [...prev, ...unique];
            });
            setHasMore(list.length === PAGE_SIZE);
        } catch (err) {
            setError('Could not fetch pins. Please try again later.');
        } finally {
            loadingRef.current = false;
            setLoading(false);
            setInitLoading(false);
        }
    };

    // Reset + refetch when category changes or user logs in
    useEffect(() => {
        if (!currentUser) return;
        setPins([]);
        setPage(0);
        setHasMore(true);
        setInitLoading(true);
        setError('');
        loadingRef.current = false;
        fetchPins(0, selectedCategory, true);
    }, [currentUser?.id, selectedCategory, userInterests]); 

    // ── Infinite scroll 
    // ───────────────────────────────────────────────────────

    useEffect(() => {
        if (activeSection !== 'pins') return;

        observerRef.current = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && !loadingRef.current && hasMore) {
                    const next = page + 1;
                    setPage(next);
                    fetchPins(next, selectedCategory);
                }
            },
            { threshold: 0, rootMargin: '800px 0px' } // fire well before sentinel enters view
        );

        if (sentinelRef.current) observerRef.current.observe(sentinelRef.current);
        return () => observerRef.current?.disconnect();
    }, [hasMore, loading, page, activeSection, selectedCategory]);

    // Auto-fallback to all pins when selected category has no pins
    // useEffect(() => {
    //     if (!hasMore && pins.length === 0 && selectedCategory?.id) {
    //         setSelectedCategory(null); // ← triggers reset back to full feed
    //     }
    // }, [hasMore, pins.length, selectedCategory]);

    useEffect(() => {
        if (!currentUser) return;
        getAllPins(0, 20, null).then(data => {
            setFallbackPins(Array.isArray(data) ? data : []);
        });
    }, [currentUser]);

    const handleCategorySelect = (cat) => {
        if (cat.id === selectedCategory?.id) return; // ← compare by id
        setSelectedCategory(cat ?? null);                     // ← store full object
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ── Not logged in ─────────────────────────────────────────────────────────

    if (!currentUser) {
        return (
            <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
                <div
                    className="absolute inset-0 z-0"
                    style={{
                        backgroundImage: `url(${pinsBackground})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        filter: 'blur(10px)',
                        transform: 'scale(1.05)',
                    }}
                />
                <div className="absolute inset-0 z-10 bg-black/30" />
                <div className="relative z-20 w-full min-h-screen flex flex-col items-center justify-center md:flex-row md:items-center md:justify-between p-4 lg:p-16">
                    <div className="w-full md:w-1/2 flex justify-center md:justify-start pr-0 md:pr-6 lg:pr-12 mb-8 md:mb-0">
                        <h1 className="text-white text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight text-center md:text-left drop-shadow-lg max-w-lg">
                            {activeTab === 'login'
                                ? 'Log in to get your ideas'
                                : 'Sign up to get your ideas'}
                        </h1>
                    </div>
                    <div className="w-full md:w-1/2 flex justify-center md:justify-end pl-0 md:pl-6 lg:pl-12">
                        <div className="w-full max-w-md px-4">
                            <AuthForm activeTab={activeTab} onTabChange={setActiveTab} />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // ── Logged in ─────────────────────────────────────────────────────────────

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-black">

            {/* ── Category bar — sticky below header ── */}
            {activeSection === 'pins' && (
                <div className="sticky top-16 z-40 shadow-sm">
                    <CategoryBar
                        selected={selectedCategory}
                        onSelect={handleCategorySelect}
                    />
                </div>
            )}

            {/* ── Pins Feed ── */}
            {activeSection === 'pins' && (
                <div className="px-4 pt-3">
                    {initLoading && <PinGridSkeleton />}
                    {error && <p className="text-center text-red-500 py-8">{error}</p>}

                    {!initLoading && !error && (
                        <>
                            {/* Feed heading */}
                            {/* <div className="mb-8 text-center">
                                <h2 className="text-4xl font-extrabold text-slate-800 md:text-5xl">
                                    Explore <span className="text-sky-500">Pins</span>
                                </h2>
                            </div> */}

                            <PinGrid pins={pins} newFromIndex={newFromIndex} hideEmptyState={!!selectedCategory?.id} 
                            currentUserId={currentUser.id} />

                            {/* Infinite scroll sentinel */}
                            <div ref={sentinelRef} className="mt-4">
                                {loading && !initLoading && (
                                    <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6 gap-3">
                                    {[220, 160, 280, 190, 240, 170].map((h, i) => (
                                        <div
                                        key={i}
                                        className="mb-4 break-inside-avoid rounded-xl bg-slate-100 animate-pulse"
                                        style={{ height: h }}
                                        />
                                    ))}
                                    </div>
                                )}
                            </div>

                            {/* Empty state for filtered category */}
                            {!hasMore && pins.length === 0 && selectedCategory?.id && (
                                <div className="flex flex-col items-center justify-center text-center">
                                    {/* <div className="flex items-center gap-3"> */}

                                        <HiOutlinePhotograph className="h-10 w-10 text-sky-400" />

                                        <p className="text-lg font-semibold text-slate-700">
                                            No pins in this category yet
                                        </p>

                                    {/* </div> */}
                                    <p className="text-md text-slate-400">
                                            Showing others pins instead
                                        </p>
                                    {/* Grid below (separate section) */}
                                    <div className="mt-6 w-full">
                                        <PinGrid pins={fallbackPins} newFromIndex={null} hideEmptyState={true} currentUserId={currentUser.id} />
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}

            {/* ── Photographers ── */}
            {activeSection === 'photographers' && (
                <div className="bg-white">
                    <PhotographersSection />
                </div>
            )}
        </div>
    );
};

export default Home;