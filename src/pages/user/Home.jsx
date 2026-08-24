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
import Spinner from '../../ui/Spinner';
import AdBanner from '../../components/admin/banner/AdBanner';
import { motion, AnimatePresence } from 'framer-motion';
import { useHomeRefresh } from '../../context/HomeRefreshContext';
import { useToast } from '../../hooks/useToast';
import { useMessageNotifications } from '../../hooks/useMessageNotifications';
import { ToastContainer } from '../../ui/Toast';


const PAGE_SIZE = 40;

const Home = () => {
    const { currentUser } = useContext(AuthContext);
    const location = useLocation();
    const { refreshKey } = useHomeRefresh();
    const [refreshing, setRefreshing] = useState(false);
    const shownIdsRef = useRef(new Set());
    const shownOrderRef = useRef([]); // FIFO for eviction, cap tracked ids
    const MAX_TRACKED_IDS = 200;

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
    const [fallbackPins,    setFallbackPins]    = useState([]);
    const navigate = useNavigate();

    const sentinelRef = useRef(null);
    const observerRef = useRef(null);
    const loadingRef = useRef(false);
    const pageRef = useRef(0);
    const { toasts, dismiss, ...toast } = useToast();
    useMessageNotifications(currentUser, toast);

    useEffect(() => { pageRef.current = page; }, [page]);

    const userInterests = currentUser?.interests
    ? (Array.isArray(currentUser.interests)
        ? currentUser.interests.join(',')
        : currentUser.interests)
    : '';

    // ── Onboarding guard ──────────────────────────────────────────────────────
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

    useEffect(() => {
        if (!currentUser || refreshKey === 0) return; // skip initial mount
        const MIN_SPIN_MS = 700;

        (async () => {
            setRefreshing(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            loadingRef.current = false;

            const start = Date.now();
            await fetchPins(0, selectedCategory, true);
            const elapsed = Date.now() - start;
            const remaining = MIN_SPIN_MS - elapsed;

            if (remaining > 0) {
                await new Promise(resolve => setTimeout(resolve, remaining));
            }

            setRefreshing(false);
        })();
    }, [refreshKey]);

    const fetchPins = async (pageNum, category, isReset = false) => {
        const categoryName = category?.id ? category.name : null;
        if (loadingRef.current) return;
        loadingRef.current = true;
        setLoading(true);
        try {
            const excludeIds = isReset ? [] : Array.from(shownIdsRef.current);
            const { content, last } = await getAllPins(pageNum, PAGE_SIZE, categoryName, excludeIds);

            if (isReset) {
                shownIdsRef.current = new Set();
                shownOrderRef.current = [];
            }
            content.forEach(p => {
                if (!shownIdsRef.current.has(p.id)) {
                    shownIdsRef.current.add(p.id);
                    shownOrderRef.current.push(p.id);
                }
            });
            while (shownOrderRef.current.length > MAX_TRACKED_IDS) {
                const evict = shownOrderRef.current.shift();
                shownIdsRef.current.delete(evict);
            }

            setPins(prev => {
                if (isReset) {
                    setNewFromIndex(null);
                    return content;
                }
                const existingIds = new Set(prev.map(p => p.id));
                const unique = content.filter(p => !existingIds.has(p.id));
                setNewFromIndex(prev.length);
                return [...prev, ...unique];
            });

            setHasMore(content.length > 0);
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

    // ── Infinite scroll ────────────────────────────────────────────────────────
    useEffect(() => {
        if (activeSection !== 'pins') return;

        observerRef.current = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && !loadingRef.current && hasMore) {
                    const next = pageRef.current + 1;
                    setPage(next);
                    fetchPins(next, selectedCategory);
                }
            },
            { threshold: 0, rootMargin: '800px 0px' }
        );

        if (sentinelRef.current) observerRef.current.observe(sentinelRef.current);
        return () => observerRef.current?.disconnect();
    }, [hasMore, activeSection, selectedCategory]);

    // ── Fallback pins pool (used only when a category has zero pins) ──────────
    useEffect(() => {
        if (!currentUser) return;
        getAllPins(0, 40, null).then(({ content }) => {
            setFallbackPins(Array.isArray(content) ? content : []);
        });
    }, [currentUser]);

    const handleCategorySelect = (cat) => {
        if (cat.id === selectedCategory?.id) return;
        setSelectedCategory(cat ?? null);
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
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="relative z-20 w-full min-h-screen flex flex-col items-center justify-center md:flex-row md:items-center md:justify-between p-4 lg:p-16"
                >
                    <div className="w-full md:w-1/2 flex justify-center md:justify-start pr-0 md:pr-6 lg:pr-12 mb-8 md:mb-0 overflow-hidden">
                        <AnimatePresence mode="wait">
                            <motion.h1
                                key={activeTab}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.35, ease: 'easeOut' }}
                                className="text-white text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight text-center md:text-left drop-shadow-lg max-w-lg"
                            >
                                {activeTab === 'login'
                                    ? 'Log in to get your ideas'
                                    : 'Sign up to get your ideas'}
                            </motion.h1>
                        </AnimatePresence>
                    </div>
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
                        className="w-full md:w-1/2 flex justify-center md:justify-end pl-0 md:pl-6 lg:pl-12"
                    >
                        <div className="w-full max-w-md px-4">
                            <AuthForm activeTab={activeTab} onTabChange={setActiveTab} />
                        </div>
                    </motion.div>
                </motion.div>
            </div>
        );
    }

    // ── Logged in ─────────────────────────────────────────────────────────────
    const filteredFallbackPins = fallbackPins.filter(p => !shownIdsRef.current.has(p.id));
    const showCategoryEmptyFallback =
        !initLoading && !loading && selectedCategory?.id && pins.length === 0;

    // Truly empty feed with no category selected
    const showGeneralEmptyState =
        !initLoading && !loading && !hasMore && !selectedCategory?.id && pins.length === 0;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-black">
            <ToastContainer toasts={toasts} onDismiss={dismiss} />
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
                    {refreshing && (
                        <div className="w-full flex flex-col items-center justify-center gap-2 pb-2">
                            <Spinner size={30} />
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">
                                Loading...
                            </p>
                        </div>
                    )}
                    {/* <AdBanner slot="HOME" className="mb-7" /> */}
                    {initLoading && <PinGridSkeleton />}
                    {error && <p className="text-center text-red-500 py-8">{error}</p>}

                    {!initLoading && !error && (
                        <>
                            {/* Only render the category's own grid when it actually has pins */}
                            {pins.length > 0 && (
                                <PinGrid
                                    pins={pins}
                                    newFromIndex={newFromIndex}
                                    hideEmptyState={!!selectedCategory?.id}
                                    currentUserId={currentUser.id}
                                />
                            )}

                            {/* Infinite scroll sentinel — spinner while loading more, only while category still has pins */}
                            {pins.length > 0 && (
                                <div ref={sentinelRef} className="mt-4 flex justify-center py-6">
                                    {loading && !initLoading && <Spinner size={40} />}
                                </div>
                            )}

                            {/* Category has ZERO pins — show fallback grid instead, no "you've seen all" mixing */}
                            {showCategoryEmptyFallback && (
                                <div className="mt-4">
                                    {filteredFallbackPins.length > 0 && (
                                        <>
                                            <div className="flex flex-col items-center justify-center text-center mb-6">
                                                <HiOutlinePhotograph className="h-10 w-10 text-sky-400" />
                                                <p className="text-lg font-semibold text-slate-700">
                                                    No pins in this category yet
                                                </p>
                                                <p className="text-md text-slate-400">
                                                    Showing other pins instead
                                                </p>
                                            </div>
                                            <PinGrid
                                                pins={filteredFallbackPins}
                                                newFromIndex={null}
                                                hideEmptyState={true}
                                                currentUserId={currentUser.id}
                                            />
                                        </>
                                    )}
                                    {filteredFallbackPins.length === 0 && (
                                        <div className="flex flex-col items-center justify-center text-center py-16">
                                            <HiOutlinePhotograph className="h-10 w-10 text-sky-400" />
                                            <p className="text-lg font-semibold text-slate-700">
                                                No pins in this category yet
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* No category selected, truly nothing to show */}
                            {showGeneralEmptyState && (
                                <div className="flex flex-col items-center justify-center text-center py-16">
                                    <HiOutlinePhotograph className="h-10 w-10 text-sky-400" />
                                    <p className="text-lg font-semibold text-slate-700">No pins to show yet</p>
                                    <p className="text-md text-slate-400">Check back later or explore a category</p>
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