import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Calendar, MapPin, Clock, Users, Star, CheckCheck, Check, MoreHorizontal, EyeOff, Flag, Share2 } from "lucide-react";
import { getMyWorkshopRegistration, getWorkshopById } from "../../../services/workshopService";
import {
  getRatingSummary,
  addReview,
  updateReview,
  getReviews,
} from "../../../services/review";
import { initiateWorkshopPayment, submitEsewaForm } from "../../../services/esewaService";
import { excludeWorkshop } from "../../../services/restrictService";
import { useAuth } from "../../../context/AuthContext";
import WorkshopRegistration from "./WorkshopRegistration";
import { ToastContainer } from "../../../ui/Toast";
import { REPORT_CONTEXT_TYPES } from "../../../constants/reportConstants";
import ReportModal from "../../admin/report/ReportModel";
import AllShareModal from "../../user/chat/AllShareModel";

const WorkshopDetail = () => {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [workshop, setWorkshop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showRegistration, setShowRegistration] = useState(false);

  // ── Rating state ──
  const [ratingSummary, setRatingSummary] = useState(null);
  const [hoverRating, setHoverRating] = useState(0);
  const [userRating, setUserRating] = useState(0);
  const [existingReviewId, setExistingReviewId] = useState(null); // track review id for PATCH
  const [submittingRating, setSubmittingRating] = useState(false);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [ratingError, setRatingError] = useState(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const [registration, setRegistration] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [resumingPayment, setResumingPayment] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  // ── Not interested / report menu state ──
  const [menuOpen, setMenuOpen] = useState(false);
  const [excluding, setExcluding] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const menuRef = useRef(null);

  // ── Fetch workshop ──
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getWorkshopById(id)
      .then((data) => {
        if (!cancelled) setWorkshop(data);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error(err);
        setError(err.message || "Failed to load workshop");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  // ── Fetch rating summary + current user's existing review ──
  useEffect(() => {
    if (!workshop?.photographer?.id) return;
    let cancelled = false;

    Promise.all([
      getRatingSummary(workshop.photographer.id),
      getReviews(workshop.photographer.id), // returns Review[]
    ])
      .then(([summary, reviewList]) => {
        if (cancelled) return;
        setRatingSummary(summary);

        // Find this user's own review in the list
        const mine = reviewList.find(
          (r) => r.reviewerId === currentUser?.id
        );
        if (mine) {
          setUserRating(mine.rating ?? 0);
          setExistingReviewId(mine.id); // store id for updateReview
          setRatingSubmitted(true);
        }
      })
      .catch(console.error);

    return () => {
      cancelled = true;
    };
  }, [workshop?.photographer?.id, currentUser?.id]);

  // ── Submit / update rating ──
  const handleSubmitRating = async (star) => {
    if (!workshop?.photographer?.id || submittingRating) return;
    if (ratingSubmitted && star === userRating) return; // no change
    setSubmittingRating(true);
    setRatingError(null);

    try {
      if (existingReviewId) {
        // Update existing review using its id (same as Profile.jsx)
        await updateReview(existingReviewId, { rating: star, comment: "" });
      } else {
        // Create new review and capture the returned id
        const created = await addReview(workshop.photographer.id, {
          rating: star,
          comment: "",
        });
        setExistingReviewId(created.id); // save for future updates
      }

      setUserRating(star);
      setRatingSubmitted(true);

      const updated = await getRatingSummary(workshop.photographer.id);
      setRatingSummary(updated);
    } catch (err) {
      console.error(err);
      setRatingError("Could not submit rating. Try again.");
    } finally {
      setSubmittingRating(false);
    }
  };

  useEffect(() => {
    if (!workshop?.id || !currentUser) return;
    let cancelled = false;

    getMyWorkshopRegistration(workshop.id)
      .then((data) => {
        if (!cancelled) setRegistration(data);
      })
      .catch(console.error);

    return () => {
      cancelled = true;
    };
  }, [workshop?.id, currentUser]);

  useEffect(() => {
    if (searchParams.get("payment") === "success") {
      showToast({
        type: "success",
        title: "Payment successful",
        message: "Your seat has been confirmed for this workshop.",
      });
      // re-fetch registration status so the button updates immediately
      if (workshop?.id) {
        getMyWorkshopRegistration(workshop.id).then(setRegistration).catch(console.error);
      }
      searchParams.delete("payment");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, workshop?.id]);

  // ── Close not-interested/report menu on outside click ──
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleResumePayment = async () => {
    if (resumingPayment) return;
    setResumingPayment(true);
    try {
      const esewaFormData = await initiateWorkshopPayment(workshop.id);
      submitEsewaForm(esewaFormData);
      // browser navigates away to eSewa here
    } catch (err) {
      console.error(err);
      showToast({
        type: "error",
        title: "Couldn't resume payment",
        message: err.message || "Please try again.",
      });
      setResumingPayment(false);
    }
  };

  const handleNotInterested = async () => {
    setMenuOpen(false);
    if (excluding) return;
    setExcluding(true);
    try {
      await excludeWorkshop(id);
      showToast({
        type: "success",
        title: "Workshop hidden",
        message: "You won't see this in your feed anymore. Taking you back…",
      });
      setTimeout(() => navigate("/workshops"), 1200);
    } catch (err) {
      console.error(err);
      showToast({
        type: "error",
        title: "Couldn't hide this workshop",
        message: err.message || "Please try again.",
      });
      setExcluding(false);
    }
  };

  const handleReport = () => {
    setMenuOpen(false);
    setReportOpen(true); // was: console.log("report workshop", id)
  };
  // ── Loading ──
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black">
        <div className="container mx-auto px-4 md:px-6 py-8 max-w-4xl animate-pulse">
          <div className="h-5 w-32 bg-slate-200 dark:bg-slate-800 rounded mb-6" />
          <div className="w-full h-72 md:h-96 rounded-xl bg-slate-200 dark:bg-slate-800 mb-8" />
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 flex flex-col gap-6">
              <div className="h-32 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl" />
              <div className="h-40 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl" />
            </div>
            <div className="h-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  // ── Error ──
  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 dark:text-red-400 mb-4">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="text-sky-500 dark:text-sky-400 text-sm hover:underline"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  // ── Not found ──
  if (!workshop) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 dark:text-slate-400 mb-4">Workshop not found.</p>
          <button
            onClick={() => navigate(-1)}
            className="text-sky-500 dark:text-sky-400 text-sm hover:underline"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  const {
    title,
    workshopDate,
    location,
    price,
    duration,
    seatsAvailable,
    totalSeats,
    coverImage,
    photographer,
    description,
  } = workshop;

  const formattedDate = new Date(workshopDate).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const initials = photographer.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isAlmostFull = seatsAvailable <= 3;

  const avg = ratingSummary?.averageRating ?? 0;
  const totalRatings = ratingSummary?.totalReviews ?? 0;

  const showToast = (toast) => {
  const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, ...toast }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const dismissToast = (id) =>
    setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">

        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-sky-500 dark:hover:text-sky-400 text-sm mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to workshops
        </button>

        {/* Hero image */}
        <div className="relative w-full h-72 md:h-96 rounded-xl overflow-hidden mb-8">
          <img src={coverImage} alt={title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5">
            <h1 className="text-2xl md:text-3xl font-semibold text-white leading-snug">
              {title}
            </h1>
          </div>

          {/* Not interested / report menu */}
          <div className="absolute top-4 right-4" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              disabled={excluding}
              className="w-9 h-9 rounded-full bg-white/90 dark:bg-black/70 hover:bg-white dark:hover:bg-black flex items-center justify-center transition-colors disabled:opacity-50"
            >
              <MoreHorizontal className="w-5 h-5 text-slate-700 dark:text-slate-200" />
            </button>

           {menuOpen && (
            <div className="absolute right-0 top-11 z-20 w-48 bg-white dark:bg-black border border-slate-200 dark:border-slate-700 rounded-xl shadow-md py-1">
              <button
                onClick={handleNotInterested}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 text-left"
              >
                <EyeOff className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                Not interested
              </button>
              <button
                onClick={() => { setMenuOpen(false); setShowShareModal(true); }}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 text-left"
              >
                <Share2 className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                Share
              </button>
              <button
                onClick={handleReport}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-slate-50 dark:hover:bg-slate-900 text-left"
              >
                <Flag className="w-4 h-4 text-rose-400" />
                Report
              </button>
            </div>
          )}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">

          {/* Left — main content */}
          <div className="md:col-span-2 flex flex-col gap-6">
            {/* Photographer */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wide mb-4">
                Hosted by
              </h2>

              <div className="flex items-center justify-between">
                {/* Left — avatar + name */}
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-md bg-sky-100 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 flex items-center justify-center font-semibold text-sm overflow-hidden shrink-0">
                    {photographer.avatar ? (
                      <img
                        src={photographer.avatar}
                        className="w-full h-full object-cover"
                        alt={photographer.name}
                      />
                    ) : (
                      initials
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {photographer.name}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Workshop instructor</p>
                    <span className="flex items-center gap-1 mt-1.5">
                      <Star className="w-3.5 h-3.5 fill-sky-400 text-sky-400" />
                      <strong className="text-sm text-slate-700 dark:text-slate-200 font-semibold">
                        {avg > 0 ? Number(avg).toFixed(1) : "—"}
                      </strong>
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        ({totalRatings} ratings)
                      </span>
                    </span>
                  </div>
                </div>

                {/* Right — star rating input */}
                <div className="flex flex-col items-end gap-1">
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                    {ratingSubmitted ? "Your rating" : "Rate this photographer"}
                  </p>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        disabled={submittingRating}
                        onClick={() => handleSubmitRating(star)}
                        onMouseEnter={() =>
                          !submittingRating && setHoverRating(star)
                        }
                        onMouseLeave={() => setHoverRating(0)}
                        className="disabled:cursor-not-allowed"
                      >
                        <Star
                          className={`w-4 h-4 transition-colors ${
                            star <= (hoverRating || userRating)
                              ? "fill-sky-400 text-sky-400"
                              : "text-slate-300 dark:text-slate-600"
                          }`}
                        />
                      </button>
                    ))}
                    {submittingRating && (
                      <span className="text-xs text-slate-400 dark:text-slate-500 ml-1">Saving…</span>
                    )}
                  </div>
                  {ratingSubmitted && !submittingRating && (
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">Click to update</p>
                  )}
                  {ratingError && (
                    <p className="text-xs text-red-500 dark:text-red-400 mt-1">{ratingError}</p>
                  )}
                </div>
              </div>
            </div>

             {/* About */}
            {description && (
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
                <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wide mb-3">
                  About this workshop
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{description}</p>
              </div>
            )}

            {/* Details */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200 uppercase tracking-wide mb-4">
                Details
              </h2>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Calendar, label: "Date", value: formattedDate },
                  { icon: MapPin, label: "Location", value: location },
                  { icon: Clock, label: "Duration", value: duration },
                  {
                    icon: Users,
                    label: "Seats available",
                    value: `${seatsAvailable} seats`,
                  },
                  {
                    icon: Users,
                    label: "Total Seats",
                    value: `${totalSeats} seats`,
                  },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-sky-500 dark:text-sky-400" />
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                        {label}
                      </p>
                      <p className="text-sm text-slate-700 dark:text-slate-200 font-medium mt-0.5">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right — booking card */}
          <div className="md:col-span-1">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 sticky top-24 flex flex-col gap-0">

              {/* Price */}
              <div className="flex items-baseline gap-1.5 mb-1">
                <span className="text-3xl font-semibold text-slate-800 dark:text-slate-100">
                  NPR {price.toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">per person</p>

              {/* Divider */}
              <div className="border-t border-slate-100 dark:border-slate-800 mb-4" />

              {/* Quick meta */}
              <div className="flex flex-col gap-2.5 mb-4">
                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <Calendar className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                  {formattedDate}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <Clock className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                  {duration}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <MapPin className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                  {location}
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-slate-100 dark:border-slate-800 mb-4" />

              {/* Seats */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 dark:text-slate-500">Seats</span>
                <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${
                  isAlmostFull
                    ? "bg-red-700 text-red-100"
                    : "bg-emerald-800 text-emerald-100"
                }`}>
                  {isAlmostFull ? `⚠ ${seatsAvailable} left` : `${seatsAvailable} available`}
                </span>
              </div>

              {/* Seat progress bar */}
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mb-5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    isAlmostFull ? "bg-red-400" : "bg-emerald-400"
                  }`}
                  style={{ width: `${Math.round(((totalSeats - seatsAvailable) / totalSeats) * 100)}%` }}
                />
              </div>

              {/* CTA */}
              {registration?.status === "CONFIRMED" ? (
                  <button
                    disabled
                    className="w-full text-emerald-700 dark:text-emerald-400 text-sm font-medium transition-all flex items-center justify-center gap-2 cursor-not-allowed"
                  >
                    <Check className="w-4 h-4" />
                    Already booked
                  </button>
                ) : registration?.status === "PENDING_PAYMENT" ? (
                  <button
                    onClick={handleResumePayment}
                    disabled={resumingPayment}
                    className="w-full bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white text-sm font-medium rounded-xl py-3 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {resumingPayment ? (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Calendar className="w-4 h-4" />
                        Resume payment
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={() => setShowRegistration(true)}
                    className="w-full bg-sky-500 hover:bg-sky-600 active:scale-[0.98] text-white text-sm font-medium rounded-xl py-3 transition-all flex items-center justify-center gap-2"
                  >
                    <Calendar className="w-4 h-4" />
                    Reserve a seat
                  </button>
                )}
              <button
                onClick={() => navigate(-1)}
                className="w-full mt-2 text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 transition-all"
              >
                Go back
              </button>

            </div>
          </div>
        </div>
      </div>
      {showRegistration && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center overflow-y-auto py-8 px-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl shadow-xl">
            <WorkshopRegistration onClose={() => setShowRegistration(false)} />
          </div>
        </div>
      )}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      {reportOpen && (
        <ReportModal
          reportedUserId={photographer.id}
          contextType={REPORT_CONTEXT_TYPES.WORKSHOP}
          contextId={id}
          onClose={() => setReportOpen(false)}
        />
      )}

      {showShareModal && (
        <AllShareModal
          item={workshop}
          type="workshop"
          currentUserId={currentUser?.id}
          onClose={() => setShowShareModal(false)}
          onSent={() => {}}  
          previewImages={[coverImage]}
        />
      )}
    </div>
  );
};

export default WorkshopDetail;