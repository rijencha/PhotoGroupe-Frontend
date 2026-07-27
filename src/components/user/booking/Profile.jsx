import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createPortal } from "react-dom";
import {
  Star,
  MapPin,
  Calendar,
  CheckCircle,
  Shield,
  ImageIcon,
  ChevronLeft,
  MessageCircle,
  Pencil,
  Trash2,
  Share2,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "../../../ui/button";
import BookingForm from "../booking/BookingForm";
import Albums from "../pins/Albums"; // ← new
import { getPhotographerById } from "../../../services/user";
import { getTopPinsByUser, getPinsByAuthorId } from "../../../services/pinFeed";
import {
  getReviews,
  getRatingSummary,
  addReview,
  updateReview,
  deleteReview,
} from "../../../services/review";
import { useAuth } from "../../../context/AuthContext";
import SpecializationList from "../../photographer/specilization/SpecializationList";
import { HiOutlineSparkles, HiOutlineFlag } from "react-icons/hi";
import AdBanner from "../../admin/banner/AdBanner";
import ReportModal from "../../admin/report/ReportModel"; 
import { REPORT_CONTEXT_TYPES } from "../../../constants/reportConstants";
import AllShareModal from "../chat/AllShareModel";

// ── Pin cover grid (same logic as PhotographersSection) ──────────────────────
const PinGrid = ({ pins = [], height = 280 }) => {
  const count = Math.min(pins.length, 6);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl" style={{ height }}>
      {count === 0 && (
        <div className="w-full h-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
          <ImageIcon className="w-8 h-8 text-slate-300 dark:text-slate-600" />
        </div>
      )}
      {count === 1 && (
        <img src={pins[0].imageUrl} alt="" className="w-full h-full object-cover" />
      )}
      {count === 2 && (
        <div className="grid grid-cols-2 gap-0.5 h-full">
          {pins.slice(0, 2).map((p, i) => (
            <img key={i} src={p.imageUrl} alt="" className="w-full h-full object-cover" />
          ))}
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
          {pins.slice(0, 4).map((p, i) => (
            <img key={i} src={p.imageUrl} alt="" className="w-full h-full object-cover" />
          ))}
        </div>
      )}
      {count === 5 && (
        <div className="grid gap-0.5 h-full" style={{ gridTemplateColumns: "1fr 1fr 1fr", gridTemplateRows: "1fr 1fr" }}>
          <img src={pins[0].imageUrl} alt="" className="w-full h-full object-cover" style={{ gridColumn: "1 / 3" }} />
          {pins.slice(1, 5).map((p, i) => (
            <img key={i} src={p.imageUrl} alt="" className="w-full h-full object-cover" />
          ))}
        </div>
      )}
      {count >= 6 && (
        <div className="grid grid-cols-3 grid-rows-2 gap-0.5 h-full">
          {pins.slice(0, 6).map((p, i) => (
            <img key={i} src={p.imageUrl} alt="" className="w-full h-full object-cover" />
          ))}
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/20 pointer-events-none" />
    </div>
  );
};

// ── Star rating input ─────────────────────────────────────────────────────────
const StarInput = ({ value, onChange }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((n) => (
      <button key={n} type="button" onClick={() => onChange(n)}>
        <Star
          className={`w-5 h-5 transition-colors ${
            n <= value ? "fill-sky-400 text-sky-400" : "text-slate-300 dark:text-slate-600"
          }`}
        />
      </button>
    ))}
  </div>
);

// ── Review card ───────────────────────────────────────────────────────────────
const ReviewCard = ({ review, currentUserId, onEdit, onDelete }) => {
  const isOwn = review.reviewerId === currentUserId;
  return (
    <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 text-xs font-semibold flex items-center justify-center flex-shrink-0 overflow-hidden">
            {review.reviewerProfilePicture
              ? <img src={review.reviewerProfilePicture} className="w-full h-full object-cover" alt="" />
              : review.reviewerName?.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-none">{review.reviewerName}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              {new Date(review.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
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
          {isOwn && (
            <div className="flex gap-1 ml-2">
              <button onClick={() => onEdit(review)} className="text-slate-400 dark:text-slate-500 hover:text-sky-500 dark:hover:text-sky-400 transition-colors">
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => onDelete(review.id)} className="text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
      {review.comment && (
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{review.comment}</p>
      )}
    </div>
  );
};

// ── Main component ────────────────────────────────────────────────────────────
const Profile = () => {
  const { photographerId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [photographer, setPhotographer] = useState(null);
  const [coverPins, setCoverPins] = useState([]);
  const [allPins, setAllPins] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [ratingSummary, setRatingSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [portfolioTab, setPortfolioTab] = useState('pins'); // ← new: 'pins' | 'albums'

  // review form state
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [editingReview, setEditingReview] = useState(null); // { id, rating, comment }
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    if (!photographerId) return;
    Promise.all([
      getPhotographerById(photographerId),
      getTopPinsByUser(photographerId, 6),
      getPinsByAuthorId(photographerId, 0, 12),
      getReviews(photographerId),
      getRatingSummary(photographerId),
    ])
      .then(([pg, top, pins, rv, summary]) => {
        setPhotographer(pg);
        setCoverPins(top);
        setAllPins(pins);
        setReviews(rv);
        setRatingSummary(summary);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [photographerId]);

  const handleSubmitReview = async () => {
    if (reviewRating === 0 && !reviewComment.trim()) return;
    setReviewLoading(true);
    try {
      if (editingReview) {
        const updated = await updateReview(editingReview.id, { rating: reviewRating, comment: reviewComment });
        setReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        setEditingReview(null);
      } else {
        const created = await addReview(photographerId, { rating: reviewRating, comment: reviewComment });
        setReviews((prev) => [created, ...prev]);
      }
      setReviewRating(0);
      setReviewComment("");
    } catch (err) {
      console.error(err);
    } finally {
      setReviewLoading(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      // optional: trigger your Toast.jsx here, e.g. showToast("Link copied!")
    } catch (err) {
      console.error("Failed to copy link", err);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    await deleteReview(reviewId);
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setReviewRating(review.rating ?? 0);
    setReviewComment(review.comment ?? "");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
        <p className="text-slate-400 dark:text-slate-500 text-sm">Loading profile…</p>
      </div>
    );
  }

  if (!photographer) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950 gap-3">
        <p className="text-slate-500 dark:text-slate-400">Photographer not found.</p>
        <Button size="sm" onClick={() => navigate(-1)}>Go back</Button>
      </div>
    );
  }

  const initials = photographer.fullName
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

  // Only the photographer viewing their own profile gets owner controls in Albums
  const isOwnerOfProfile = currentUser?.id === photographer.id;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black">
      {/* ── Cover + avatar ── */}
      <div className="relative">
        <PinGrid pins={coverPins} height={290} />

        {/* back button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 z-10 flex items-center gap-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm px-3 py-1.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-900 transition shadow-sm"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        {!isOwnerOfProfile && (
        <div className="absolute top-4 right-4 z-10">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center justify-center w-9 h-9 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-900 transition shadow-sm"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <>
              {/* click-outside catcher */}
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />

              <div className="absolute right-0 mt-2 w-40 rounded-xl bg-white dark:bg-slate-900 shadow-lg border border-slate-100 dark:border-slate-800 py-1 z-20 overflow-hidden">
                <button
                  onClick={() => { setShowReportModal(true); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
                >
                  <HiOutlineFlag className="w-4 h-4" /> Report
                </button>
                <button
                  onClick={() => { setShowShareModal(true); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  <Share2 className="w-4 h-4" /> Share
                </button>
              </div>
            </>
          )}
        </div>
      )}
      </div>

      {/* ── Profile header ── */}
      <div className="max-w-4xl mx-auto px-4 md:px-6 -mt-12 relative z-10">
        {/* ── Profile header ── */}
        <div className="pt-10 pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* avatar inline with name */}
            <div className="w-38 h-38 rounded-xl border-2 border-white dark:border-slate-900 bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 font-semibold text-sm flex items-center justify-center overflow-hidden shadow-md flex-shrink-0">
              {photographer.profilePicture
                ? <img src={photographer.profilePicture} className="w-full h-full object-cover" alt={photographer.fullName} />
                : <span className="text-lg">{initials}</span>
              }
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{photographer.fullName}</h1>
                {photographer.verified && (
                  <span className="flex items-center gap-1 text-xs bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 border border-sky-100 dark:border-sky-900 rounded-full px-2 py-0.5 font-medium">
                    <CheckCircle className="w-3 h-3" /> Verified
                  </span>
                )}
                {!photographer.accountNonLocked && (
                  <span className="flex items-center gap-1 text-xs bg-red-50 dark:bg-red-950 text-red-500 dark:text-red-400 border border-red-100 dark:border-red-900 rounded-full px-2 py-0.5 font-medium">
                    <Shield className="w-3 h-3" /> Suspended
                  </span>
                )}
              </div>
              {photographer.location && (
                <p className="flex items-center gap-1 text-sm text-slate-400 dark:text-slate-500 mt-1">
                  <MapPin className="w-3.5 h-3.5" /> {photographer.location}
                </p>
              )}
              {photographer.bio && (
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-md">{photographer.bio}</p>
              )}
            </div>
          </div>

          <Button onClick={() => setBookingOpen(true)} className="flex-shrink-0">
            <Calendar className="w-4 h-4 mr-1.5" /> Book Now
          </Button>
        </div>

        {/* ── Stats row ── */}
        <div className="flex items-center gap-6 pb-6 border-b border-slate-100 dark:border-slate-800 flex-wrap text-sm text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-sky-400 text-sky-400" />
            <strong className="text-slate-700 dark:text-slate-200 font-semibold">
              {avg > 0 ? Number(avg).toFixed(1) : "—"}
            </strong>
            <span>({totalRatings} ratings)</span>
          </span>
          <span><strong className="text-slate-700 dark:text-slate-200 font-semibold">{photographer.reviewCount ?? 0}</strong> reviews</span>
          <span><strong className="text-slate-700 dark:text-slate-200 font-semibold">{photographer.pinCount ?? 0}</strong> pins</span>
          <span>Joined {photographer.joinedAt
            ? new Date(photographer.joinedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
            : "—"}
          </span>
        </div>
        <section className="py-8 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-700 dark:text-slate-200 mb-4">Specializations</h2>
          <SpecializationList
            profileUserId={photographer.id}
            isOwner={isOwnerOfProfile}
          />
        </section>
        <AdBanner slot="PHOTOGRAPHER_PROFILE" className="mt-6" />

        {/* ── Reviews ── */}
        <section className="py-8 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-sky-400" />
            Reviews
          </h2>

          {/* write / edit review */}
          <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 mb-5">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
              {editingReview ? "Edit your review" : "Leave a review"}
            </p>
            <StarInput value={reviewRating} onChange={setReviewRating} />
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your experience…"
              rows={3}
              className="mt-2 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-300 dark:focus:ring-sky-700 resize-none"
            />
            <div className="flex gap-2 mt-2 justify-end">
              {editingReview && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => { setEditingReview(null); setReviewRating(0); setReviewComment(""); }}
                >
                  Cancel
                </Button>
              )}
              <Button
                size="sm"
                disabled={reviewLoading || (reviewRating === 0 && !reviewComment.trim())}
                onClick={handleSubmitReview}
              >
                {reviewLoading ? "Saving…" : editingReview ? "Update" : "Submit"}
              </Button>
            </div>
          </div>

          {dedupedReviews.length === 0 ? (
              <p className="text-sm text-slate-400 dark:text-slate-500">No reviews yet. Be the first!</p>
            ) : (
              <div className="flex flex-col gap-3">
                {dedupedReviews.map((review) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    currentUserId={currentUser?.id}
                    onEdit={handleEditReview}
                    onDelete={handleDeleteReview}
                  />
                ))}
              </div>
            )}
        </section>

        {/* ── Portfolio: Pins / Albums tabs ── */}
        <section className="py-8 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-700 dark:text-slate-200">Portfolio</h2>

            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-full p-1">
              <button
                onClick={() => setPortfolioTab('pins')}
                className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition ${
                  portfolioTab === 'pins'
                    ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                Pins
              </button>
              <button
                onClick={() => setPortfolioTab('albums')}
                className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition ${
                  portfolioTab === 'albums'
                    ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                Albums
              </button>
            </div>
          </div>

          {portfolioTab === 'pins' ? (
            allPins.length > 0 ? (
              <div className="columns-2 sm:columns-3 md:columns-4 gap-2 space-y-2">
                {allPins.map((pin) => (
                  <div
                    key={pin.id}
                    className="break-inside-avoid rounded-lg overflow-hidden cursor-pointer group"
                    onClick={() => navigate(`/pin/${pin.id}`)}
                  >
                    <img
                      src={pin.imageUrl}
                      alt={pin.title}
                      className="w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 dark:text-slate-500 py-6 text-center">No pins yet.</p>
            )
          ) : (
            <Albums
              profileUserId={photographer.id}
              currentUserId={currentUser?.id}
              userPins={isOwnerOfProfile ? allPins : []}
            />
          )}
        </section>
      </div>

      {showReportModal && (
        <ReportModal
          reportedUserId={photographer.id}
          contextType={REPORT_CONTEXT_TYPES.PROFILE}
          contextId={null}
          onClose={() => setShowReportModal(false)}
        />
      )}

      {showShareModal && (
        <AllShareModal
          item={photographer}
          type="profile"
          currentUserId={currentUser?.id}
          onClose={() => setShowShareModal(false)}
          onSent={() => {}}
          previewImages={coverPins.map(p => p.imageUrl)}
        />
      )}
      

      {/* ── Booking modal ── */}
      {bookingOpen && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60"
          onClick={(e) => e.target === e.currentTarget && setBookingOpen(false)}
        >
          <div className="relative flex w-full max-w-2xl flex-col rounded-2xl bg-white dark:bg-black shadow-2xl" style={{ maxHeight: "92vh" }}>
            <div className="mx-auto mt-3 h-1 w-10 flex-shrink-0 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="flex flex-shrink-0 items-center justify-between border-b border-slate-100 dark:border-slate-800 shadow-sm px-6 py-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-slate-400 dark:text-slate-500">New Booking</p>
                <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Book a Session</h2>
              </div>
              <button
                onClick={() => setBookingOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 transition hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-100"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="1" y1="1" x2="13" y2="13" />
                  <line x1="13" y1="1" x2="1" y2="13" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain scrollbar-hide">
              <BookingForm photographer={photographer} />
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Profile;