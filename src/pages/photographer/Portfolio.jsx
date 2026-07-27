import React, { useState, useEffect, useMemo } from 'react';
import {
    HiOutlinePhotograph,
    HiOutlineCollection,
    HiOutlineStar,
    HiOutlineUpload,
    HiOutlineEye,
    HiOutlineHeart,
    HiOutlinePlus,
    HiOutlineX,
    HiOutlineCheck,
    HiOutlineChevronLeft,
    HiOutlineSparkles,
} from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, MapPin, CheckCircle, Shield, Star, ImageIcon, Pencil, MessageCircle } from "lucide-react";
import { getCurrentUser } from '../../services/auth';
import { getPhotographerById, updateProfilePicture, updateUser } from '../../services/user';
import { deletePin, downloadPin, getPinsByAuthorId, getTopPinsByUser } from '../../services/pinFeed';
import { getRatingSummary, getReviews } from '../../services/review';
import Albums from '../../components/user/pins/Albums';
import PinGrid from '../../components/user/pins/PinGrid';
import CreatePin from '../../components/user/pins/CreatePin';
import { createPortal } from 'react-dom';
import SpecializationList from '../../components/photographer/specilization/SpecializationList';

// ─── Shimmer base ─────────────────────────────────────────────────────────────
const Shimmer = ({ className = '' }) => (
    <div className={`bg-slate-100 dark:bg-slate-800 animate-pulse rounded-lg ${className}`} />
);

// ─── Skeleton: Category Card ───────────────────────────────────────────────────
const CategoryCardSkeleton = () => (
    <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="flex gap-0.5 h-40 w-full overflow-hidden">
            <Shimmer className="flex-1 rounded-none" />
            <div className="flex flex-col gap-0.5 w-[46%]">
                <Shimmer className="flex-1 rounded-none" />
                <Shimmer className="flex-1 rounded-none" />
            </div>
        </div>
        <div className="p-3.5 space-y-2">
            <div className="flex items-center justify-between">
                <Shimmer className="h-4 w-20" />
                <Shimmer className="h-4 w-14 rounded-full" />
            </div>
            <div className="flex gap-4">
                <Shimmer className="h-3 w-16" />
                <Shimmer className="h-3 w-14" />
            </div>
        </div>
    </div>
);

// ─── Skeleton: Photo Card (used briefly while switching categories) ───────────
const PhotoCardSkeleton = () => (
    <Shimmer className="aspect-square rounded-2xl w-full" />
);

const EditProfileModal = ({ photographer, onClose, onSave, onPictureUpdated }) => {
    const [bio, setBio] = useState(photographer?.bio ?? "");
    const [location, setLocation] = useState(photographer?.location ?? "");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    const [picFile, setPicFile] = useState(null);
    const [picPreview, setPicPreview] = useState(photographer?.profilePicture ?? null);
    const [uploadingPic, setUploadingPic] = useState(false);

    const handlePicChosen = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setError('Please choose an image file.');
            return;
        }
        setPicFile(file);
        setPicPreview(URL.createObjectURL(file));
        setError(null);
    };

    const handleSave = async () => {
        setSaving(true);
        setError(null);
        try {
            if (picFile) {
                setUploadingPic(true);
                const updatedPic = await updateProfilePicture(picFile);
                if (updatedPic?.profilePicture) {
                    onPictureUpdated(updatedPic);
                }
                setUploadingPic(false);
            }
            await onSave({ bio, location });
        } catch (err) {
            setError(err.message || 'Could not update profile.');
        } finally {
            setSaving(false);
            setUploadingPic(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div className="bg-white dark:bg-neutral-900 rounded-2xl w-full max-w-md mx-4 p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Edit profile</h2>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                        <HiOutlineX className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                    </button>
                </div>

                {/* ── Profile picture ── */}
                <div className="flex items-center gap-4 mb-5">
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-sky-100 dark:bg-sky-950/40 flex-shrink-0">
                        {picPreview
                            ? <img src={picPreview} className="w-full h-full object-cover" alt="" />
                            : <div className="w-full h-full flex items-center justify-center text-sky-600 dark:text-sky-400 font-semibold">?</div>
                        }
                    </div>
                    <label className="text-sm font-medium text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 cursor-pointer">
                        Change photo
                        <input type="file" accept="image/*" onChange={handlePicChosen} className="hidden" />
                    </label>
                </div>

                <div className="space-y-3">
                    <div>
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Location</label>
                        <input
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="mt-1 w-full text-sm border border-slate-200 dark:border-slate-700 dark:bg-black rounded-xl px-3 py-2 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-slate-400 dark:focus:border-slate-500"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Bio</label>
                        <textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            rows={3}
                            className="mt-1 w-full text-sm border border-slate-200 dark:border-slate-700 dark:bg-black rounded-xl px-3 py-2 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-slate-400 dark:focus:border-slate-500 resize-none"
                        />
                    </div>
                    {error && <p className="text-xs text-red-500 dark:text-red-400">{error}</p>}
                </div>
                <div className="flex gap-2 mt-5">
                    <button
                        onClick={onClose}
                        disabled={saving}
                        className="flex-1 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-60"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex-1 py-2.5 text-sm font-medium text-white bg-slate-800 dark:bg-sky-500 rounded-xl hover:bg-slate-700 dark:hover:bg-sky-400 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                        <HiOutlineCheck className="w-4 h-4" />
                        {uploadingPic ? 'Uploading photo…' : saving ? 'Saving…' : 'Save'}
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Build real category groupings from the photographer's own pins ──────────
function buildCategories(pins) {
    const map = {};
    for (const pin of pins) {
        const key = pin.categoryName || 'Uncategorized';
        if (!map[key]) {
            map[key] = { name: key, categoryId: pin.categoryId ?? null, pins: [], totalViews: 0, totalLikes: 0 };
        }
        map[key].pins.push(pin);
        map[key].totalViews += pin.viewCount ?? 0;
        map[key].totalLikes += pin.likeCount ?? 0;
    }
    return Object.values(map).map((cat) => ({
        ...cat,
        topPhotos: [...cat.pins]
            .sort((a, b) =>
                ((b.likeCount ?? 0) + (b.commentCount ?? 0) + (b.shareCount ?? 0) + (b.saveCount ?? 0)) -
                ((a.likeCount ?? 0) + (a.commentCount ?? 0) + (a.shareCount ?? 0) + (a.saveCount ?? 0))
            )
            .slice(0, 3),
        count: cat.pins.length,
    }));
}

// ─── Category Cover (real thumbnails from top 3 pins in the category) ────────
const CategoryCover = ({ topPhotos }) => {
    const [p1, p2, p3] = topPhotos;
    const Thumb = ({ photo, iconSize = 'w-6 h-6' }) =>
        photo ? (
            <img src={photo.imageUrl} alt="" className="w-full h-full object-cover" />
        ) : (
            <div className="w-full h-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <HiOutlinePhotograph className={`${iconSize} text-slate-300 dark:text-slate-600`} />
            </div>
        );

    return (
        <div className="flex gap-0.5 h-40 w-full overflow-hidden">
            <div className="flex-1 relative min-w-0">
                <Thumb photo={p1} />
                <div className="absolute top-2 left-2 flex items-center gap-1 px-1.5 py-0.5 bg-black/40 backdrop-blur-sm rounded-full text-[9px] font-bold text-white">
                    <HiOutlineStar className="w-2.5 h-2.5 text-amber-300" />
                    Top
                </div>
            </div>
            <div className="flex flex-col gap-0.5 w-[46%]">
                <div className="flex-1"><Thumb photo={p2} iconSize="w-4 h-4" /></div>
                <div className="flex-1"><Thumb photo={p3} iconSize="w-4 h-4" /></div>
            </div>
        </div>
    );
};

// ─── Category Card ─────────────────────────────────────────────────────────────
const CategoryCard = ({ category, onClick }) => (
    <button
        onClick={() => onClick(category)}
        className="group relative bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-sm dark:hover:shadow-none transition-all text-left w-full"
    >
        <CategoryCover topPhotos={category.topPhotos} />
        <div className="absolute inset-0 top-0 h-40 bg-slate-900/0 group-hover:bg-slate-900/10 transition-colors pointer-events-none" />
        <div className="p-3.5">
            <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{category.name}</p>
                <span className="text-[10px] font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full">
                    {category.count} photos
                </span>
            </div>
            <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                    <HiOutlineEye className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                    <span className="font-medium text-slate-600 dark:text-slate-300">{category.totalViews.toLocaleString()}</span>
                    <span>views</span>
                </span>
                <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                    <HiOutlineHeart className="w-3.5 h-3.5 text-rose-400 dark:text-rose-500" />
                    <span className="font-medium text-slate-600 dark:text-slate-300">{category.totalLikes.toLocaleString()}</span>
                    <span>likes</span>
                </span>
            </div>
        </div>
    </button>
);

// ─── Rating summary ────────────────────────────────────────────────────────────
const RatingSummaryCard = ({ avg, totalRatings, reviews }) => {
    const distribution = [5, 4, 3, 2, 1].map((star) => {
        const count = reviews.filter((r) => Math.round(r.rating ?? 0) === star).length;
        const pct = totalRatings > 0 ? Math.round((count / totalRatings) * 100) : 0;
        return { star, count, pct };
    });

    return (
        <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-black px-10 py-5">
            <div className="flex items-center gap-5">
                <div className="flex flex-col items-center flex-shrink-0">
                    <span className="text-5xl font-extrabold text-slate-800 dark:text-slate-100 leading-none tracking-tight">
                        {avg > 0 ? Number(avg).toFixed(1) : "—"}
                    </span>
                    <div className="flex gap-0.5 mt-2">
                        {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                                key={n}
                                className={`w-4 h-4 ${n <= Math.round(avg) ? "fill-sky-400 text-sky-400" : "text-slate-200 dark:text-slate-700"}`}
                            />
                        ))}
                    </div>
                    <span className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 whitespace-nowrap">
                        {totalRatings.toLocaleString()} rating{totalRatings !== 1 ? "s" : ""}
                    </span>
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                    {distribution.map(({ star, count, pct }) => (
                        <div key={star} className="flex items-center gap-2">
                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 w-2 flex-shrink-0">{star}</span>
                            <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                <div
                                    className="h-full rounded-full bg-sky-400 dark:bg-sky-500 transition-all duration-500"
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                            <span className="text-xs text-slate-400 dark:text-slate-500 w-6 text-right flex-shrink-0">{count}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// ─── Review Card ────────────────────────────────────────────────────────────────
const ReviewCard = ({ review }) => (
    <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-black p-6">
        <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 text-xs font-semibold flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {review.reviewerProfilePicture
                        ? <img src={review.reviewerProfilePicture} className="w-full h-full object-cover" alt="" />
                        : review.reviewerUsername?.slice(0, 2).toUpperCase()}
                </div>
                <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-none">{review.reviewerUsername}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        {new Date(review.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                </div>
            </div>
            {review.rating !== null && (
                <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                            key={n}
                            className={`w-3.5 h-3.5 ${n <= review.rating ? "fill-sky-400 text-sky-400" : "text-slate-200 dark:text-slate-700"}`}
                        />
                    ))}
                </div>
            )}
        </div>
        {review.comment && (
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{review.comment}</p>
        )}
    </div>
);

// ─── Cover mosaic (hero banner behind the avatar) ─────────────────────────────
const CoverMosaic = ({ pins = [], height = 280 }) => {
  const count = Math.min(pins.length, 6);
  return (
    <div className="relative w-full overflow-hidden rounded-2xl" style={{ height }}>
      {count === 0 && (
        <div className="w-full h-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
          <ImageIcon className="w-8 h-8 text-slate-300 dark:text-slate-600" />
        </div>
      )}
      {count === 1 && <img src={pins[0].imageUrl} alt="" className="w-full h-full object-cover" />}
      {count === 2 && (
        <div className="grid grid-cols-2 gap-0.5 h-full">
          {pins.slice(0, 2).map((p, i) => <img key={i} src={p.imageUrl} alt="" className="w-full h-full object-cover" />)}
        </div>
      )}
      {count === 3 && (
        <div className="grid gap-0.5 h-full" style={{ gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr" }}>
          <img src={pins[0].imageUrl} alt="" className="w-full h-full object-cover" style={{ gridRow: "1 / 3" }} />
          <img src={pins[1].imageUrl} alt="" className="w-full h-full object-cover" />
          <img src={pins[2].imageUrl} alt="" className="w-full h-full object-cover" />
        </div>
      )}
      {count === 4 && (
        <div className="grid grid-cols-2 grid-rows-2 gap-0.5 h-full">
          {pins.slice(0, 4).map((p, i) => <img key={i} src={p.imageUrl} alt="" className="w-full h-full object-cover" />)}
        </div>
      )}
      {count === 5 && (
        <div className="grid gap-0.5 h-full" style={{ gridTemplateColumns: "1fr 1fr 1fr", gridTemplateRows: "1fr 1fr" }}>
          <img src={pins[0].imageUrl} alt="" className="w-full h-full object-cover" style={{ gridColumn: "1 / 3" }} />
          {pins.slice(1, 5).map((p, i) => <img key={i} src={p.imageUrl} alt="" className="w-full h-full object-cover" />)}
        </div>
      )}
      {count >= 6 && (
        <div className="grid grid-cols-3 grid-rows-2 gap-0.5 h-full">
          {pins.slice(0, 6).map((p, i) => <img key={i} src={p.imageUrl} alt="" className="w-full h-full object-cover" />)}
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/20 pointer-events-none" />
    </div>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────
const Portfolio = () => {
    const [showUpload, setShowUpload]                     = useState(false);
    const [uploadInitialCategoryId, setUploadInitialCategoryId] = useState(null);
    const [activeSection, setActiveSection]               = useState('photos');
    const [selectedCategory, setSelectedCategory]         = useState(null);
    const [loadingContent, setLoadingContent]             = useState(true);
    const navigate = useNavigate();
    const [photographer, setPhotographer]     = useState(null);
    const [coverPins, setCoverPins]           = useState([]);
    const [userPins, setUserPins]             = useState([]);
    const [ratingSummary, setRatingSummary]   = useState(null);
    const [profileLoading, setProfileLoading] = useState(true);
    const [editOpen, setEditOpen]             = useState(false);
    const [reviews, setReviews]               = useState([]);

    useEffect(() => {
        const t3 = setTimeout(() => setLoadingContent(false), 1900);
        return () => { clearTimeout(t3); };
    }, []);

    useEffect(() => {
        const me = getCurrentUser();
        if (!me?.id) { setProfileLoading(false); return; }
        Promise.all([
            getPhotographerById(me.id),
            getTopPinsByUser(me.id, 6),
            getRatingSummary(me.id),
            getReviews(me.id),
            getPinsByAuthorId(me.id, 0, 100),
        ]).then(([pg, topPins, summary, rv, ownPins]) => {
            setPhotographer(pg);
            setCoverPins(topPins);
            setRatingSummary(summary);
            setReviews(rv);
            setUserPins(ownPins);
        }).catch(console.error).finally(() => setProfileLoading(false));
    }, []);

    const initials = photographer?.fullName
        ?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
    const dedupedReviews = Object.values(
        reviews.reduce((acc, review) => {
            const existing = acc[review.reviewerId];
            if (!existing || new Date(review.updatedAt) > new Date(existing.updatedAt)) {
                acc[review.reviewerId] = review;
            }
            return acc;
        }, {})
    );

    const totalRatings = dedupedReviews.length;
    const avg = totalRatings > 0
        ? dedupedReviews.reduce((sum, r) => sum + (r.rating ?? 0), 0) / totalRatings
        : 0;

    const triggerContentLoad = (ms = 800) => {
        setLoadingContent(true);
        setTimeout(() => setLoadingContent(false), ms);
    };

    const handleSectionSwitch = (key) => {
        setActiveSection(key);
        setSelectedCategory(null);
        triggerContentLoad(800);
    };

    const handleCategorySelect = (cat) => {
        setSelectedCategory(cat.name);
        triggerContentLoad(400);
    };

    const handleBackToCategories = () => {
        setSelectedCategory(null);
        triggerContentLoad(300);
    };

    const categories = useMemo(() => buildCategories(userPins), [userPins]);

    const displayCategories = categories.filter((c) => c.name !== 'Uncategorized');
    const uncategorizedPins = useMemo(
        () => userPins.filter((p) => !p.categoryName),
        [userPins]
    );

    const selectedCategoryObj = categories.find((c) => c.name === selectedCategory);
    const filteredPins = selectedCategory
        ? userPins.filter((p) => (p.categoryName || 'Uncategorized') === selectedCategory)
        : [];

    const handlePinUploaded = (pin) => {
        setUserPins((prev) => [pin, ...prev]);
        setShowUpload(false);
    };

    const handleDeletePin = async (pin) => {
        try {
            await deletePin(pin.id);
            setUserPins((prev) => prev.filter((p) => p.id !== pin.id));
        } catch (err) {
            console.error('Delete pin error:', err);
        }
    };

    const handleDownloadPin = async (pin) => {
        if (!pin?.imageUrl) return;
        try {
            downloadPin(pin.id).catch((err) => console.error('Failed to record download', err));
            const response = await fetch(pin.imageUrl);
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${pin.title || 'pin'}.jpg`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Pin download failed, falling back to opening the image:', err);
            window.open(pin.imageUrl, '_blank');
        }
    };

    return (
        <div className="space-y-6 dark:bg-black">
            {showUpload && createPortal(
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-sm p-4 overflow-y-auto">
                    <div className="w-full max-w-3xl my-8">
                        <CreatePin
                            initialCategoryId={uploadInitialCategoryId}
                            onPinCreated={handlePinUploaded}
                            onClose={() => setShowUpload(false)}
                        />
                    </div>
                </div>,
                document.body
            )}
            {editOpen && createPortal(
                <EditProfileModal
                    photographer={photographer}
                    onClose={() => setEditOpen(false)}
                    onSave={async (updates) => {
                        const updated = await updateUser(photographer.id, updates);
                        setPhotographer((prev) => ({ ...prev, ...updated }));
                        setEditOpen(false);
                    }}
                    onPictureUpdated={(updated) => {
                        setPhotographer((prev) => ({ ...prev, ...updated }));
                    }}
                />,
                document.body
            )}

            {/* ── Cover + avatar ── */}
            <div className="relative -mx-4 md:-mx-6 px-2 md:px-2">
                <CoverMosaic pins={coverPins} height={320} />
                <button
                    onClick={() => navigate(-1)}
                    className="absolute top-4 left-4 z-10 flex items-center gap-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm px-3 py-1.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-900 transition shadow-sm"
                >
                    <ChevronLeft className="w-4 h-4" /> Back
                </button>
            </div>

            <div className="-mt-12 relative z-10 pt-4 px-8 sm:px-8 md:px-12">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                    <div className="flex items-center gap-4">
                        <div className="w-24 h-24 rounded-xl border-2 border-white dark:border-slate-900 bg-sky-100 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 font-semibold flex items-center justify-center overflow-hidden shadow-md flex-shrink-0">
                            {photographer?.profilePicture
                                ? <img src={photographer.profilePicture} className="w-full h-full object-cover" alt={photographer.fullName} />
                                : <span className="text-lg">{profileLoading ? "" : initials}</span>
                            }
                        </div>
                        <div className="mt-6">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h1 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">
                                    {profileLoading ? "Loading…" : photographer?.fullName ?? "My portfolio"}
                                </h1>
                                {photographer?.verified && (
                                    <span className="flex items-center gap-1 text-xs bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 border border-sky-100 dark:border-sky-900 rounded-full px-2 py-0.5 font-medium">
                                        <CheckCircle className="w-3 h-3" /> Verified
                                    </span>
                                )}
                                {photographer && !photographer.accountNonLocked && (
                                    <span className="flex items-center gap-1 text-xs bg-red-50 dark:bg-red-950 text-red-500 dark:text-red-400 border border-red-100 dark:border-red-900 rounded-full px-2 py-0.5 font-medium">
                                        <Shield className="w-3 h-3" /> Suspended
                                    </span>
                                )}
                            </div>
                            {photographer?.location && (
                                <p className="flex items-center gap-1 text-sm text-slate-400 dark:text-slate-500 mt-1">
                                    <MapPin className="w-3.5 h-3.5" /> {photographer.location}
                                </p>
                            )}
                            {photographer?.bio && (
                                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-md">{photographer.bio}</p>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                            onClick={() => setEditOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                            <Pencil className="w-4 h-4" /> Edit profile
                        </button>
                        <button
                            onClick={() => {
                                setUploadInitialCategoryId(null);
                                setShowUpload(true);
                            }}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-sky-500 dark:bg-sky-500 rounded-xl hover:bg-sky-700 dark:hover:bg-sky-400 transition-colors"
                        >
                            <HiOutlineUpload className="w-4 h-4" /> Upload Photos
                        </button>
                    </div>
                </div>

                 {!profileLoading && photographer && (
                    <div className="pb-6">
                        <div className="flex items-center gap-2 mb-2">
                            <HiOutlineSparkles className="h-4 w-4 text-sky-500 dark:text-sky-400" />
                            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Specializations</h3>
                        </div>
                        <SpecializationList
                            profileUserId={photographer.id}
                            isOwner={true}
                        />
                    </div>
                )}

                {/* Stats row */}
                <div className="flex items-center gap-6 pb-6 border-b border-slate-100 dark:border-slate-800 flex-wrap text-sm text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                        <Star className="w-4 h-4 fill-sky-400 text-sky-400" />
                        <strong className="text-slate-700 dark:text-slate-200 font-semibold">{avg > 0 ? Number(avg).toFixed(1) : "—"}</strong>
                        <span>({totalRatings} ratings)</span>
                    </span>
                    <span>Joined {photographer?.joinedAt
                        ? new Date(photographer.joinedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
                        : "—"}
                    </span>
                </div>
            </div>

            {/* Section toggle */}
            <div className="grid grid-cols-3 items-center">
                <div className="flex items-center gap-3">
                    {activeSection === 'photos' && selectedCategory && (
                        <button
                            onClick={handleBackToCategories}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                            <HiOutlineChevronLeft className="w-4 h-4" /> Categories
                        </button>
                    )}
                </div>

                <div className="flex justify-center">
                    <div className="flex items-center gap-6 border-b border-slate-100 dark:border-slate-800">
                        {[
                            { key: 'photos',  label: 'Photos',  icon: HiOutlinePhotograph },
                            { key: 'albums',  label: 'Albums',  icon: HiOutlineCollection },
                            { key: 'reviews', label: 'Reviews', icon: MessageCircle       },
                        ].map(({ key, label, icon: Icon }) => (
                            <button
                                key={key}
                                onClick={() => handleSectionSwitch(key)}
                                className={`flex items-center gap-1.5 pb-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
                                    activeSection === key
                                        ? 'border-sky-500 dark:border-sky-400 text-sky-600 dark:text-sky-400'
                                        : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:border-slate-200 dark:hover:border-slate-700'
                                }`}
                            >
                                <Icon className="w-4 h-4" /> {label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex justify-end">
                    {activeSection === 'photos' && selectedCategory && (
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">{selectedCategory}</span>
                            <button
                                onClick={() => {
                                    setUploadInitialCategoryId(selectedCategoryObj?.categoryId ?? null);
                                    setShowUpload(true);
                                }}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                            >
                                <HiOutlinePlus className="w-4 h-4" /> Add photo
                            </button>
                        </div>
                    )}

                    {activeSection === 'reviews' && !profileLoading && (
                        <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                            {dedupedReviews.length} review{dedupedReviews.length !== 1 ? 's' : ''}
                        </span>
                    )}
                </div>
            </div>

            {/* ── Photos section — real categories built from your own pins ── */}
            {activeSection === 'photos' && (
                <>
                    {!selectedCategory && (
                        <>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                                {loadingContent
                                    ? Array.from({ length: 5 }).map((_, i) => <CategoryCardSkeleton key={i} />)
                                    : displayCategories.map((cat) => (
                                        <CategoryCard key={cat.name} category={cat} onClick={handleCategorySelect} />
                                    ))
                                }
                            </div>

                            {!loadingContent && uncategorizedPins.length > 0 && (
                                <div className="mt-8">
                                    <div className="flex items-center gap-2 mb-3">
                                        <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                            Uncategorized
                                        </p>
                                        <span className="text-[10px] font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full">
                                            {uncategorizedPins.length}
                                        </span>
                                    </div>
                                    <PinGrid
                                        pins={uncategorizedPins}
                                        hideEmptyState
                                        showOwnerActions
                                        onDelete={handleDeletePin}
                                        onDownload={handleDownloadPin}
                                        columns="portfolio"
                                    />
                                </div>
                            )}
                        </>
                    )}

                    {selectedCategory && (
                        loadingContent ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                                {Array.from({ length: 6 }).map((_, i) => <PhotoCardSkeleton key={i} />)}
                            </div>
                        ) : filteredPins.length === 0 ? (
                            <p className="text-center py-16 text-sm text-slate-400 dark:text-slate-500">No photos in this category.</p>
                        ) : (
                            <>
                                <PinGrid
                                    pins={filteredPins}
                                    hideEmptyState
                                    showOwnerActions
                                    onDelete={handleDeletePin}
                                    onDownload={handleDownloadPin}
                                    // columns="portfolio"
                                />
                                <button
                                    onClick={() => {
                                        setUploadInitialCategoryId(selectedCategoryObj?.categoryId ?? null);
                                        setShowUpload(true);
                                    }}
                                    className="mt-3 w-full py-4 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
                                >
                                    <HiOutlinePlus className="w-5 h-5" />
                                    <span className="text-sm font-medium">Add photo to {selectedCategory}</span>
                                </button>
                            </>
                        )
                    )}
                </>
            )}

            {/* ── Albums section — the real Albums component ── */}
            {activeSection === 'albums' && (
                <Albums
                    profileUserId={photographer?.id}
                    currentUserId={photographer?.id}
                    userPins={userPins}
                />
            )}

            {/* ── Reviews section ── */}
            {activeSection === 'reviews' && (
                profileLoading ? (
                    <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-16">Loading reviews…</p>
                ) : (
                    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start pb-5">
                        <RatingSummaryCard avg={avg} totalRatings={totalRatings} reviews={dedupedReviews} />

                        {dedupedReviews.length === 0 ? (
                            <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-10">No reviews yet.</p>
                        ) : (
                            <div
                                className="flex flex-col gap-3 max-h-[560px] overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden"
                                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                            >
                                {dedupedReviews.map((review) => (
                                    <ReviewCard key={review.id} review={review} />
                                ))}
                            </div>
                        )}
                    </div>
                )
            )}
        </div>
    );
};

export default Portfolio;