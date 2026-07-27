import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Calendar, MapPin, CreditCard, X, Wallet,
  Clock, CheckCircle2, Award, Inbox, ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { Button } from "../../ui/button";
import { cancelBooking, getMyBookings, releaseBookingPayment } from "../../services/booking";
import { initiateEsewaPayment, submitEsewaForm } from "../../services/esewaService";
import PaymentSelection from "../../ui/PaymentSelection";
import { useToast } from "../../hooks/useToast";
import { ToastContainer } from "../../ui/Toast";
import { useNavigate } from "react-router-dom";


const STATUS_STYLES = {
  PENDING:   "bg-amber-900 text-slate-200",
  COMPLETED: "bg-emerald-900 text-emerald-200",
  REJECTED:  "bg-red-800 text-slate-200",
  CANCELLED: "bg-slate-500 text-slate-200",
  CONFIRMED: "bg-sky-900 text-slate-200",
  NO_SHOW:   "bg-orange-900 text-slate-200",
};

const STATUS_ACCENT = {
  PENDING:   "border-l-amber-900",
  COMPLETED: "border-l-emerald-900",
  REJECTED:  "border-l-red-900",
  CANCELLED: "border-l-slate-900",
  CONFIRMED: "border-l-sky-900",
  NO_SHOW:   "border-l-orange-900",
};

const BookingBadge = ({ status }) => {
  if (!status) return null;
  return (
    <span className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${STATUS_STYLES[status] ?? "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"}`}>
      {status.replace("_", " ")}
    </span>
  );
};

const TABS = ["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "REJECTED"];

const formatDate = (dateStr) => {
  if (!dateStr) return "Date TBD";
  return new Date(dateStr).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
};

const formatMoney = (val) => `Rs. ${Number(val ?? 0).toLocaleString()}`;

// ── Stat card ─────────────────────────────────────────────────────────────

const StatCard = ({ icon: Icon, label, value, iconBg, iconColor }) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-black p-4 flex items-center gap-3">
    <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
      <Icon className={`w-5 h-5 ${iconColor}`} />
    </div>
    <div className="min-w-0">
      <p className="text-2xl font-bold text-slate-800 dark:text-white leading-none">{value}</p>
      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 truncate">{label}</p>
    </div>
  </div>
);

// ── Skeleton ──────────────────────────────────────────────────────────────

const BookingCardSkeleton = () => (
  <div className="flex items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-black p-4 animate-pulse">
    <div className="w-14 h-14 flex-shrink-0 rounded-full bg-slate-100 dark:bg-slate-900" />
    <div className="flex-1 min-w-0 space-y-2">
      <div className="h-3.5 w-1/3 rounded bg-slate-100 dark:bg-slate-900" />
      <div className="h-3 w-1/2 rounded bg-slate-100 dark:bg-slate-900" />
      <div className="h-3 w-1/4 rounded bg-slate-100 dark:bg-slate-900" />
    </div>
    <div className="h-8 w-20 rounded-lg bg-slate-100 dark:bg-slate-900" />
  </div>
);

// ── Main component ────────────────────────────────────────────────────────

const MyBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ALL");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [payTarget, setPayTarget] = useState(null);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState(null);
  const [releaseTarget, setReleaseTarget] = useState(null);
  const [releasing, setReleasing] = useState(false);
  const { toasts, dismiss, success, error } = useToast();

  const fetchBookings = (showLoader = false) => {
    if (showLoader) setLoading(true);
    return getMyBookings()
      .then(data => {
        const list = Array.isArray(data) ? data : (data?.content ?? []);

        setBookings(prevBookings => {
          list.forEach(newB => {
            const prevB = prevBookings.find(b => b.id === newB.id);
            const justCompletedAwaitingRelease =
              prevB
              && prevB.status !== "COMPLETED"
              && newB.status === "COMPLETED"
              && newB.escrowStatus === "HELD";

            if (justCompletedAwaitingRelease) {
              notifyReadyForRelease(newB);
            }
          });
          return list;
        });
      })
      .catch(console.error)
      .finally(() => { if (showLoader) setLoading(false); });
  };

  useEffect(() => {
    fetchBookings(true);
  }, []);

  useEffect(() => {
    const handleFocus = () => fetchBookings(false);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") fetchBookings(false);
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await cancelBooking(cancelTarget.id);
      setBookings(prev => prev.map(b => b.id === cancelTarget.id ? { ...b, status: "CANCELLED" } : b));
      success("Booking cancelled successfully")
      setCancelTarget(null);
    } catch (err) {
      console.error(err);
      error("Failed to cancel booking.");
    } finally {
      setCancelling(false);
    }
  };

  const handleRelease = async () => {
    if (!releaseTarget) return;
    setReleasing(true);
    try {
      await releaseBookingPayment(releaseTarget.id);
      setBookings(prev => prev.map(b =>
        b.id === releaseTarget.id
          ? { ...b, escrowStatus: "RELEASE" }
          : b
      ));
      setReleaseTarget(null);
      success("Payment is release successfully")
    } catch (err) {
      console.error(err);
      error("Failed to Release Payment")
    } finally {
      setReleasing(false);
    }
  };

  const notifyReadyForRelease = (booking) => {
      success(`${booking.photographerName ?? "Your photographer"} marked "${booking.eventType}" complete — release payment when ready.`);
  };

  const closePayModal = () => {
    if (paying) return;
    setPayTarget(null);
    setPayError(null);
  };

  const handlePayWithEsewa = async () => {
    if (!payTarget) return;
    setPaying(true);
    setPayError(null);
    try {
      const formParams = await initiateEsewaPayment(payTarget.id);
      submitEsewaForm(formParams); // navigates to eSewa — no need to reset `paying`
    } catch (err) {
      console.error(err);
      setPayError("Couldn't start eSewa payment. Please try again.");
      error("Failed to redirect to esewa")
      setPaying(false);
    }
  };

  const counts = bookings.reduce((acc, b) => {
    acc[b.status] = (acc[b.status] ?? 0) + 1;
    return acc;
  }, {});

  const confirmedUnpaid = bookings.filter(b => b.status === "CONFIRMED");
  const dueTotal = confirmedUnpaid.reduce((sum, b) => sum + Number(b.price ?? b.budget ?? 0), 0);

  const priorityOf = (b) => {
    if (b.status === "CONFIRMED" && b.paymentStatus !== "PAID") return 0;
    if (b.status === "COMPLETED" && b.escrowStatus === "HELD") return 1;
    return 2;
  };

  const filtered = (activeTab === "ALL" ? bookings : bookings.filter(b => b.status === activeTab))
    .slice()
    .sort((a, b) => {
      const diff = priorityOf(a) - priorityOf(b);
      if (diff !== 0) return diff;
      return new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0);
    });

  return (
    <div className="w-full px-4 md:px-6">
      {/* Header + payment reminder banner — kept as-is, it's a fixed gradient brand banner, not a themed surface */}
      <div className="relative mb-6 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-gradient-to-r from-emerald-500 to-sky-500 px-10 py-8">
        <button
            onClick={() => navigate(-1)}
            className="absolute top-4 left-4 z-20 inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium text-white border cursor-pointer border-sky/20 backdrop-blur-md transition-all duration-200 hover:border-white/40 hover:bg-sky/100"
            style={{ background: 'rgba(255,255,255,0.12)' }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
        <h1 className="text-2xl font-bold text-white mb-1 pt-8">My Bookings</h1>
        <p className="text-sm text-emerald-50">Track requests you've sent to photographers and manage payments.</p>

        {confirmedUnpaid.length > 0 && (
          <div className="mt-4 flex flex-col gap-3 border-t border-white/20 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-white dark:bg-slate-950 shadow-sm ring-1 ring-emerald-100 dark:ring-emerald-900">
                <Wallet className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-emerald-100">
                  {confirmedUnpaid.length} confirmed booking{confirmedUnpaid.length > 1 ? "s" : ""} ready for payment
                </p>
                <p className="mt-0.5 text-xs text-emerald-100">
                  Total due: <span className="font-semibold">{formatMoney(dueTotal)}</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => setActiveTab("CONFIRMED")}
              className="flex items-center justify-center gap-1.5 rounded-md bg-emerald-800 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 active:scale-[0.98]"
            >
              Review &amp; pay
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatCard icon={Inbox} label="Total bookings" value={bookings.length}
          iconBg="bg-slate-100 dark:bg-slate-900" iconColor="text-slate-500 dark:text-slate-400" />
        <StatCard icon={Clock} label="Pending" value={counts.PENDING ?? 0}
          iconBg="bg-amber-50 dark:bg-amber-950/40" iconColor="text-amber-500 dark:text-amber-400" />
        <StatCard icon={CheckCircle2} label="Confirmed" value={counts.CONFIRMED ?? 0}
          iconBg="bg-emerald-50 dark:bg-emerald-950/40" iconColor="text-emerald-500 dark:text-emerald-400" />
        <StatCard icon={Award} label="Completed" value={counts.COMPLETED ?? 0}
          iconBg="bg-sky-50 dark:bg-sky-950/40" iconColor="text-sky-500 dark:text-sky-400" />
      </div>


      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 mb-6 w-fit max-w-full overflow-x-auto">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-shrink-0 px-3.5 py-1.5 text-sm font-medium transition-all whitespace-nowrap
              ${activeTab === tab 
                 ? "text-sky-600 dark:text-sky-400 border-b-2 border-sky-500"
                 : "text-slate-500 dark:text-slate-400 border-b-2 border-transparent hover:text-slate-700 dark:hover:text-slate-200"}`}
          >
            {tab === "ALL" ? "All" : tab.replace("_", " ")}
            {tab !== "ALL" && counts[tab] ? (
              <span className="ml-1.5 text-xs text-slate-400 dark:text-slate-500">{counts[tab]}</span>
            ) : null}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="flex flex-col gap-4">
          {[...Array(3)].map((_, i) => <BookingCardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-900 mb-3">
            <Inbox className="w-5 h-5 text-slate-400 dark:text-slate-500" />
          </div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {activeTab === "ALL" ? "No bookings yet" : `No ${activeTab.replace("_", " ").toLowerCase()} bookings`}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs">
            {activeTab === "ALL"
              ? "When you book a photographer, your requests will show up here."
              : "Switch tabs to see bookings with a different status."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((booking, index) => (
            <motion.div
              key={booking.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.04 }}
              className={`flex items-center gap-4 rounded-sm border border-slate-200 dark:border-slate-800 border-l-4 ${STATUS_ACCENT[booking.status] ?? "border-l-slate-200 dark:border-l-slate-800"} bg-white dark:bg-black p-4 hover:shadow-sm dark:hover:shadow-black/40 transition-shadow`}
            >
              {/* Avatar */}
              <div className="w-12 h-12 sm:w-14 sm:h-14 flex-shrink-0 rounded-md bg-sky-100 dark:bg-sky-950/50 text-sky-700 dark:text-sky-400 flex items-center justify-center font-semibold text-sm overflow-hidden">
                {booking.photographerAvatar
                  ? <img src={booking.photographerAvatar} className="w-full h-full object-cover" alt={booking.photographerName} />
                  : <span>{booking.photographerName?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() ?? "?"}</span>
                }
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <p className="font-semibold text-slate-800 dark:text-white text-sm">{booking.photographerName ?? "Photographer"}</p>
                  <BookingBadge status={booking.status} />
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-1 truncate">{booking.eventType ?? "Photography Session"}</p>
                <div className="flex items-center gap-3 text-xs text-slate-400 dark:text-slate-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(booking.eventDate)}
                  </span>
                  {booking.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {booking.location}
                    </span>
                  )}
                </div>
              </div>

              {/* Price + Action */}
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                {(booking.price ?? booking.budget) != null && (
                  <span className="text-sm font-semibold text-slate-800 dark:text-white">
                    {formatMoney(booking.price ?? booking.budget)}
                  </span>
                )}

                {booking.status === "PENDING" && (
                  <Button size="sm" variant="destructive" onClick={() => setCancelTarget(booking)}>
                    <X className="w-3.5 h-3.5" />
                    Cancel
                  </Button>
                )}

                {booking.status === "CONFIRMED" && booking.paymentStatus !== "PAID" && !booking.hasPendingPayment && (
                  <Button size="sm" onClick={() => setPayTarget(booking)}>
                    <CreditCard className="w-3.5 h-3.5" />
                    Pay now
                  </Button>
                )}

                {booking.status === "CONFIRMED" && booking.hasPendingPayment && (
                  <span className="text-xs text-amber-600 dark:text-amber-400 font-medium px-2 py-1 bg-amber-50 dark:bg-amber-950/30 rounded-lg">
                    Payment in progress
                  </span>
                )}

                {booking.status === "COMPLETED" && booking.escrowStatus === "HELD" && (
                  <Button size="sm" variant="outline" onClick={() => setReleaseTarget(booking)}>
                    <Wallet className="w-3.5 h-3.5" />
                    Release payment
                  </Button>
                )}

                {booking.status === "COMPLETED" && booking.escrowStatus === "RELEASE" && (
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium px-2 py-1 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg">
                    Payment released
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Cancel modal */}
      {cancelTarget && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 dark:bg-black/75 px-4"
          onClick={e => e.target === e.currentTarget && setCancelTarget(null)}
        >
          <div className="bg-white dark:bg-black rounded-2xl shadow-2xl dark:shadow-black/50 p-6 w-full max-w-sm">
            <h3 className="text-base font-semibold text-slate-800 dark:text-white mb-1">Cancel booking</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
              Are you sure you want to cancel your request to {cancelTarget.photographerName ?? "this photographer"}? This cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition"
              >
                Keep it
              </button>
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="px-4 py-2 text-sm rounded-lg bg-red-500 dark:bg-red-600 text-white hover:bg-red-600 dark:hover:bg-red-500 transition disabled:opacity-60"
              >
                {cancelling ? "Cancelling…" : "Yes, cancel"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Payment modal */}
      {payTarget && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 dark:bg-black/75 px-4 py-8"
          onClick={e => e.target === e.currentTarget && closePayModal()}
        >
          <div className="bg-white dark:bg-black rounded-2xl shadow-2xl dark:shadow-black/50 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <PaymentSelection
              pkg={{
                name: payTarget.eventType ?? "Photography Session",
                packageType: payTarget.packageType,
                price: payTarget.price ?? payTarget.budget,
                counterPrice: payTarget.counterPrice,
                deliveryDays: payTarget.deliveryDays,
              }}
              booking={{
                eventTitle: payTarget.eventType ?? "Photography Session",
                eventDate: formatDate(payTarget.eventDate),
                photographerName: payTarget.photographerName,
              }}
              onPayWithEsewa={handlePayWithEsewa}
              onClose={closePayModal}
              loading={paying}
              error={payError}
            />
          </div>
        </div>,
        document.body
      )}
      {releaseTarget && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 dark:bg-black/75 px-4"
          onClick={e => e.target === e.currentTarget && setReleaseTarget(null)}
        >
          <div className="bg-white dark:bg-black rounded-2xl shadow-2xl dark:shadow-black/50 p-6 w-full max-w-sm">
            <h3 className="text-base font-semibold text-slate-800 dark:text-white mb-1">Release payment?</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">
              You're about to release payment for <span className="font-medium text-slate-700 dark:text-slate-200">"{releaseTarget.eventTitle}"</span>.
            </p>
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl px-4 py-3 mb-5">
              <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                Once released, <span className="font-semibold">NPR {Number(releaseTarget.price ?? 0).toLocaleString()}</span> will
                be paid out to the photographer. This cannot be undone.
              </p>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setReleaseTarget(null)}
                className="px-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleRelease}
                disabled={releasing}
                className="px-4 py-2 text-sm rounded-lg bg-emerald-500 dark:bg-emerald-600 text-white hover:bg-emerald-600 dark:hover:bg-emerald-500 transition disabled:opacity-60"
              >
                {releasing ? "Releasing…" : "Yes, release"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </div>
  );
};

export default MyBookings;