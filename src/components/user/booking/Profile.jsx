import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  MapPin,
  Calendar,
  Camera,
  Award,
  Clock,
  Globe2,
  MessageSquarePlus,
  ThumbsUp,
} from "lucide-react";
import { Button } from "../../../ui/Button";
import { BsInstagram, BsTwitter } from "react-icons/bs";
import { createPortal } from "react-dom";
import BookingForm from "./BookingForm";

// ─── Data ─────────────────────────────────────────────────────────────────────

const photographers = [
  { id: 1, name: "Alex Rivers", specialty: "Landscape & Nature", location: "Colorado, USA", rating: 4.9, reviews: 128, price: "$150/hr", avatar: "AR" },
  { id: 2, name: "Sarah Chen", specialty: "Portrait & Fashion", location: "New York, USA", rating: 4.8, reviews: 256, price: "$200/hr", avatar: "SC" },
  { id: 3, name: "Kenji Tanaka", specialty: "Street & Urban", location: "Tokyo, Japan", rating: 4.9, reviews: 189, price: "$180/hr", avatar: "KT" },
  { id: 4, name: "Diana Wells", specialty: "Wildlife & Nature", location: "London, UK", rating: 4.7, reviews: 97, price: "$175/hr", avatar: "DW" },
  { id: 5, name: "Marco Rossi", specialty: "Wedding & Events", location: "Rome, Italy", rating: 4.9, reviews: 312, price: "$220/hr", avatar: "MR" },
];

const profileData = {
  1: {
    bio: "Alex Rivers has spent over a decade chasing golden hour across the American West. His work blends raw wilderness with intimate human-scale compositions, published in National Geographic, Outside Magazine, and dozens of commercial campaigns.",
    experience: "12 years",
    completedBookings: 340,
    responseTime: "< 1 hour",
    languages: ["English", "Spanish"],
    equipment: ["Sony A7R V", "DJI Mavic 3", "Fujifilm GFX 100S"],
    tags: ["Golden Hour", "National Parks", "Aerial", "Long Exposure"],
    social: { instagram: "@alexrivers", twitter: "@alexriversphoto", website: "alexrivers.com" },
    gallery: ["#b7c9a8", "#7a9e7e", "#4a7c59", "#2d5a3d", "#d4e6c3", "#8fb89a"],
    reviewsList: [
      { id: 1, name: "Jamie L.", initials: "JL", rating: 5, date: "Apr 2026", text: "Alex transformed our mountain trip into a visual story. Every shot felt intentional and breathtaking.", helpful: 12 },
      { id: 2, name: "Morgan T.", initials: "MT", rating: 5, date: "Mar 2026", text: "Incredibly patient and professional. He waited two hours for the perfect light. Worth every penny.", helpful: 8 },
      { id: 3, name: "Casey R.", initials: "CR", rating: 4, date: "Feb 2026", text: "Great eye for composition. Communication could be a bit faster but the final photos were stunning.", helpful: 5 },
    ],
  },
  2: {
    bio: "Sarah Chen is a New York-based portrait and fashion photographer whose editorial work has graced the covers of Vogue, Harper's Bazaar, and Elle.",
    experience: "9 years", completedBookings: 520, responseTime: "< 30 min",
    languages: ["English", "Mandarin", "French"],
    equipment: ["Hasselblad X2D", "Canon EOS R5", "Profoto B10"],
    tags: ["Editorial", "Runway", "Beauty", "Studio"],
    social: { instagram: "@sarahchenphoto", twitter: "@sarahchen", website: "sarahchen.studio" },
    gallery: ["#f0e6d3", "#c9a87c", "#8c6d4f", "#4a3728", "#e8d5c0", "#b8956a"],
    reviewsList: [
      { id: 1, name: "Priya M.", initials: "PM", rating: 5, date: "Apr 2026", text: "Sarah made me feel like a supermodel. The studio setup was impeccable.", helpful: 21 },
      { id: 2, name: "Alex K.", initials: "AK", rating: 5, date: "Jan 2026", text: "Best fashion shoot I've had. She knows exactly how to direct to get the most natural poses.", helpful: 15 },
    ],
  },
};

const buildProfile = (id) => {
  const base = photographers.find((p) => p.id === id);
  const extended = profileData[id];
  return base && extended ? { ...base, ...extended } : null;
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const GalleryGrid = ({ palette }) => (
  <div className="grid grid-cols-3 gap-2">
    {palette.map((color, i) => (
      <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4 + i * 0.07 }} className="aspect-square rounded-lg" style={{ backgroundColor: color }} />
    ))}
  </div>
);

const StatBadge = ({ icon: Icon, label, value }) => (
  <div className="flex flex-col items-center gap-1 rounded-xl bg-slate-50 p-4 text-center">
    <Icon className="h-5 w-5 text-sky-500" />
    <span className="text-xl font-extrabold text-slate-800">{value}</span>
    <span className="text-xs text-slate-500">{label}</span>
  </div>
);

// ─── Star Picker ──────────────────────────────────────────────────────────────

const StarPicker = ({ value, onChange }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((s) => (
      <button key={s} type="button" onClick={() => onChange(s)}
        className={`transition-transform hover:scale-110 ${s <= value ? "text-sky-400" : "text-slate-200"}`}>
        <Star className={`h-7 w-7 ${s <= value ? "fill-sky-400" : ""}`} />
      </button>
    ))}
  </div>
);

// ─── Review Card ──────────────────────────────────────────────────────────────

const ReviewCard = ({ review, onHelpful }) => (
  <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
    className="rounded-xl border border-slate-100 bg-slate-50 p-4">
    <div className="flex items-start justify-between gap-3 mb-2">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-sky-100 flex items-center justify-center text-xs font-bold text-sky-700 flex-shrink-0">
          {review.initials}
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">{review.name}</p>
          <p className="text-xs text-slate-400">{review.date}</p>
        </div>
      </div>
      <div className="flex gap-0.5 flex-shrink-0">
        {[1,2,3,4,5].map(s => (
          <Star key={s} className={`h-4 w-4 ${s <= review.rating ? 'fill-sky-400 text-sky-400' : 'text-slate-200'}`} />
        ))}
      </div>
    </div>
    <p className="text-sm text-slate-600 leading-relaxed mb-3">{review.text}</p>
    <button onClick={() => onHelpful(review.id)}
      className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 transition-colors">
      <ThumbsUp className="h-3.5 w-3.5" />
      Helpful ({review.helpful})
    </button>
  </motion.div>
);

// ─── Rating Summary Bar ───────────────────────────────────────────────────────

const RatingSummary = ({ reviews }) => {
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 0;
  const counts = [5, 4, 3, 2, 1].map(s => ({ star: s, count: reviews.filter(r => r.rating === s).length }));
  return (
    <div className="flex gap-6 items-center mb-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
      <div className="text-center flex-shrink-0">
        <div className="text-4xl font-extrabold text-slate-800">{avg}</div>
        <div className="flex gap-0.5 justify-center my-1">
          {[1,2,3,4,5].map(s => (
            <Star key={s} className={`h-4 w-4 ${s <= Math.round(avg) ? 'fill-sky-400 text-sky-400' : 'text-slate-200'}`} />
          ))}
        </div>
        <div className="text-xs text-slate-400">{reviews.length} reviews</div>
      </div>
      <div className="flex-1 space-y-1.5">
        {counts.map(({ star, count }) => (
          <div key={star} className="flex items-center gap-2">
            <span className="text-xs text-slate-500 w-3">{star}</span>
            <Star className="h-3 w-3 fill-sky-400 text-sky-400 flex-shrink-0" />
            <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-sky-400 rounded-full transition-all"
                style={{ width: reviews.length ? `${(count / reviews.length) * 100}%` : '0%' }} />
            </div>
            <span className="text-xs text-slate-400 w-4">{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Add Review Form ──────────────────────────────────────────────────────────

const AddReviewForm = ({ onSubmit, onCancel }) => {
  const [form, setForm] = useState({ name: '', rating: 0, text: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Please enter your name';
    if (!form.rating) e.rating = 'Please select a rating';
    if (!form.text.trim() || form.text.trim().length < 10) e.text = 'Please write at least 10 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      id: Date.now(),
      name: form.name.trim(),
      initials: form.name.trim().split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
      rating: form.rating,
      text: form.text.trim(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      helpful: 0,
    });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border-2 border-sky-100 bg-white p-5 shadow-sm">
      <h3 className="text-base font-bold text-slate-800 mb-4">Write a Review</h3>
      <form onSubmit={handleSubmit} className="space-y-4">

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Your name</label>
          <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
            placeholder="Jane Doe"
            className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-400 ${errors.name ? 'border-red-400' : 'border-slate-200'}`} />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Your rating</label>
          <StarPicker value={form.rating} onChange={r => setForm({ ...form, rating: r })} />
          {errors.rating && <p className="text-xs text-red-500 mt-1">{errors.rating}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Your review</label>
          <textarea value={form.text} onChange={e => setForm({ ...form, text: e.target.value })}
            placeholder="Share your experience working with this photographer..."
            rows={4}
            className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-400 resize-none ${errors.text ? 'border-red-400' : 'border-slate-200'}`} />
          <div className="flex justify-between mt-0.5">
            {errors.text ? <p className="text-xs text-red-500">{errors.text}</p> : <span />}
            <p className="text-xs text-slate-400">{form.text.length} chars</p>
          </div>
        </div>

        <div className="flex gap-2 pt-1">
          <button type="submit"
            className="flex-1 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold rounded-lg transition">
            Submit Review
          </button>
          <button type="button" onClick={onCancel}
            className="px-4 py-2.5 border border-slate-200 text-slate-500 text-sm rounded-lg hover:bg-slate-50 transition">
            Cancel
          </button>
        </div>
      </form>
    </motion.div>
  );
};

// ─── Reviews Section ──────────────────────────────────────────────────────────

const ReviewsSection = ({ initialReviews }) => {
  const [reviews, setReviews] = useState(initialReviews || []);
  const [showForm, setShowForm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [sortBy, setSortBy] = useState('recent');

  const handleSubmit = (review) => {
    setReviews(prev => [review, ...prev]);
    setShowForm(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleHelpful = (id) => {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, helpful: r.helpful + 1 } : r));
  };

  const sorted = [...reviews].sort((a, b) => {
    if (sortBy === 'rating-high') return b.rating - a.rating;
    if (sortBy === 'rating-low') return a.rating - b.rating;
    if (sortBy === 'helpful') return b.helpful - a.helpful;
    return b.id - a.id; // recent
  });

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-slate-800">
          Reviews <span className="text-slate-400 font-normal text-base">({reviews.length})</span>
        </h2>
        {!showForm && (
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 text-sm font-medium text-sky-500 hover:text-sky-600 border border-sky-200 hover:border-sky-400 px-3 py-1.5 rounded-lg transition">
            <MessageSquarePlus className="h-4 w-4" />
            Write a review
          </button>
        )}
      </div>

      {/* Success toast */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mb-4 flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-2.5 rounded-lg">
            ✓ Your review has been posted. Thank you!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rating summary */}
      {reviews.length > 0 && <RatingSummary reviews={reviews} />}

      {/* Add review form */}
      <AnimatePresence>
        {showForm && (
          <div className="mb-5">
            <AddReviewForm onSubmit={handleSubmit} onCancel={() => setShowForm(false)} />
          </div>
        )}
      </AnimatePresence>

      {/* Sort */}
      {reviews.length > 1 && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs text-slate-400">Sort by:</span>
          {[
            { val: 'recent', label: 'Recent' },
            { val: 'rating-high', label: 'Highest rated' },
            { val: 'helpful', label: 'Most helpful' },
          ].map(opt => (
            <button key={opt.val} onClick={() => setSortBy(opt.val)}
              className={`text-xs px-2.5 py-1 rounded-full border transition ${sortBy === opt.val ? 'bg-sky-50 border-sky-300 text-sky-600' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}>
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {/* Review list */}
      {reviews.length === 0 ? (
        <div className="text-center py-10 text-slate-400">
          <Star className="h-10 w-10 mx-auto mb-2 text-slate-200" />
          <p className="text-sm">No reviews yet. Be the first to review!</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {sorted.map(review => (
              <ReviewCard key={review.id} review={review} onHelpful={handleHelpful} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
};

// ─── Main Profile Component ────────────────────────────────────────────────────

const Profile = ({ photographerId = 1 }) => {
  const profile = buildProfile(photographerId);
  const [bookingTarget, setBookingTarget] = useState(null);
  if (!profile) return <p className="p-8 text-slate-500">Photographer not found.</p>;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto max-w-4xl px-4 pb-20 md:px-6">

        {/* Avatar + Identity */}
        <div className="mt-14 md:mt-10 mb-6 flex flex-col items-center gap-3 text-center">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-sky-500 text-3xl font-extrabold text-white shadow-lg">
            {profile.avatar}
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <h1 className="text-3xl font-extrabold text-slate-800">{profile.name}</h1>
            <p className="mt-1 text-base font-medium text-sky-500">{profile.specialty}</p>
            <div className="mt-2 flex items-center justify-center gap-1.5 text-sm text-slate-500">
              <MapPin className="h-4 w-4 text-slate-400" /> {profile.location}
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
            className="flex items-center gap-1.5">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`h-5 w-5 ${i < Math.round(profile.rating) ? "fill-sky-400 text-sky-400" : "text-slate-200"}`} />
            ))}
            <span className="ml-1 font-bold text-slate-700">{profile.rating}</span>
            <span className="text-slate-400">({profile.reviews} reviews)</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="flex items-center gap-3">
            <span className="text-2xl font-extrabold text-slate-800">{profile.price}</span>
            <Button onClick={() => setBookingTarget(profile)}><Calendar className="h-4 w-4" /> Book Now</Button>
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="mb-8 grid grid-cols-3 gap-3">
          <StatBadge icon={Award} label="Experience" value={profile.experience} />
          <StatBadge icon={Camera} label="Bookings" value={`${profile.completedBookings}+`} />
          <StatBadge icon={Clock} label="Response" value={profile.responseTime} />
        </motion.div>

        {/* Bio */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-lg font-bold text-slate-800">About</h2>
          <p className="leading-relaxed text-slate-600">{profile.bio}</p>
        </motion.div>

        {/* Gallery */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-800">Portfolio Palette</h2>
          <GalleryGrid palette={profile.gallery} />
        </motion.div>

        {/* Tags */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-800">Specialties</h2>
          <div className="flex flex-wrap gap-2">
            {profile.tags.map(tag => (
              <span key={tag} className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-sm font-medium text-sky-600">{tag}</span>
            ))}
          </div>
        </motion.div>

        {/* Equipment */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
          className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-800">Equipment</h2>
          <ul className="space-y-2">
            {profile.equipment.map(item => (
              <li key={item} className="flex items-center gap-2 text-sm text-slate-600">
                <Camera className="h-4 w-4 shrink-0 text-sky-400" /> {item}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Languages */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-800">Languages</h2>
          <div className="flex flex-wrap gap-2">
            {profile.languages.map(lang => (
              <span key={lang} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">{lang}</span>
            ))}
          </div>
        </motion.div>

        {/* Social */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}
          className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-800">Find Me Online</h2>
          <div className="flex flex-col gap-3">
            <a href={`https://instagram.com/${profile.social.instagram.replace("@", "")}`}
              className="flex items-center gap-3 text-sm text-slate-600 hover:text-sky-500 transition-colors">
              <BsInstagram className="h-5 w-5 text-sky-400" /> {profile.social.instagram}
            </a>
            <a href={`https://twitter.com/${profile.social.twitter.replace("@", "")}`}
              className="flex items-center gap-3 text-sm text-slate-600 hover:text-sky-500 transition-colors">
              <BsTwitter className="h-5 w-5 text-sky-400" /> {profile.social.twitter}
            </a>
            <a href={`https://${profile.social.website}`}
              className="flex items-center gap-3 text-sm text-slate-600 hover:text-sky-500 transition-colors">
              <Globe2 className="h-5 w-5 text-sky-400" /> {profile.social.website}
            </a>
          </div>
        </motion.div>

        {/* ── Reviews Section ── */}
        <ReviewsSection initialReviews={profile.reviewsList} />

      </div>
      {bookingTarget && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60"
          onClick={e => e.target === e.currentTarget && setBookingTarget(null)}
        >
          <div className="relative flex w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl"
            style={{ maxHeight: "92vh" }}
          >
            <div className="mx-auto mt-3 h-1 w-10 flex-shrink-0 rounded-full bg-slate-200" />
            <div className="flex flex-shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-slate-400">New Booking</p>
                <h2 className="text-lg font-semibold text-slate-800">Book a Session</h2>
              </div>
              <button onClick={() => setBookingTarget(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="1" y1="1" x2="13" y2="13" />
                  <line x1="13" y1="1" x2="1" y2="13" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain scrollbar-hide">
              <BookingForm photographer={bookingTarget} />
            </div>
          </div>
        </div>,
        document.body  // 👈 renders directly on body, outside all stacking contexts
      )}
    </div>
  );
};

export default Profile;