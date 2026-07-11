import { motion } from "framer-motion";
import { Star, MapPin, Calendar, ArrowLeft, Rocket } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../ui/Button";
import BookingForm from "../../components/user/booking/BookingForm";
import { useEffect, useState } from "react";
import { getAllPhotographers } from "../../services/user";
import { getTopPinsByUser } from "../../services/pinFeed";
import { cancelBooking, getMyBookings } from "../../services/booking";
import { createPortal } from "react-dom";
import { useAuth } from "../../context/AuthContext";

const STATUS_STYLES = {
  PENDING:   "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
  CONFIRMED: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400",
  REJECTED:  "bg-red-100 text-red-600 dark:bg-red-950/40 dark:text-red-400",
  CANCELLED: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
  COMPLETED: "bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400",
  NO_SHOW:   "bg-orange-100 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400",
};
const BookingBadge = ({ status }) => {
  if (!status) return null;
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STATUS_STYLES[status] ?? "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"}`}>
      {status.replace("_", " ")}
    </span>
  );
};

const boostDateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});
const formatBoostEndDate = (value) => (value ? boostDateFormatter.format(new Date(value)) : null);

const PhotographerList = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [bookingTarget, setBookingTarget] = useState(null);
  const [photographers, setPhotographers] = useState([]);
  const [photographerPins, setPhotographerPins] = useState({}); // { [id]: pin[] }
  const [loading, setLoading] = useState(true);
  const [bookingStatusMap, setBookingStatusMap] = useState({});
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    getAllPhotographers()
      .then(async (list) => {
        // Backend now returns photographers already ranked — use as-is
        setPhotographers(list);
        const [entries, myBookings] = await Promise.all([
          Promise.allSettled(list.map(p => getTopPinsByUser(p.id, 6))),
          getMyBookings().catch(() => ({ content: [] })),
        ]);
        const pinsMap = {};
        list.forEach((p, i) => {
          pinsMap[p.id] = entries[i].status === 'fulfilled' ? entries[i].value : [];
        });
        setPhotographerPins(pinsMap);

        const statusMap = {};
        const bookingList = Array.isArray(myBookings) ? myBookings : (myBookings.content ?? []);
        bookingList.forEach(b => {
          if (!statusMap[b.photographerId]) {
            statusMap[b.photographerId] = { status: b.status, bookingId: b.id };
          }
        });
        setBookingStatusMap(statusMap);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);
const handleCancel = async () => {
  if (!cancelTarget) return;
  setCancelling(true);
  try {
    await cancelBooking(cancelTarget.bookingId);
    setBookingStatusMap(prev => ({
      ...prev,
      [cancelTarget.photographerId]: { status: "CANCELLED", bookingId: cancelTarget.bookingId }
    }));
    setCancelTarget(null);
  } catch (err) {
    console.error(err);
  } finally {
    setCancelling(false);
  }
};

  // Fills any pin count (1–6) to always render 6 cells
  const buildGrid = (pins = []) => pins.slice(0, 6);

// replace the entire pin grid div with this:

  return (
    <section id="photographers" className="bg-slate-50 dark:bg-black min-h-screen">
      <div className="container mx-auto px-4 md:px-6">
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-sky-400 dark:hover:text-sky-400"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <h2 className="text-4xl font-extrabold text-slate-800 dark:text-slate-100 md:text-5xl">
                All <span className="text-sky-500 dark:text-sky-400">Photographers</span>
              </h2>

              {/* spacer to balance the back button */}
              <div className="w-16" />
            </div>

            <p className="text-center text-lg text-slate-500 dark:text-slate-400">
              Book talented photographers for your next project or event
            </p>
          </motion.div>

        {loading ? (
          <div className="py-20 text-center text-slate-400 dark:text-slate-500">Loading photographers…</div>
        ) : photographers.length === 0 ? (
          <div className="py-20 text-center text-slate-400 dark:text-slate-500">No photographers found.</div>
        ) : (
          <>
            <p className="text-sm text-slate-400 dark:text-slate-500 mb-4">
              {photographers.length} photographer{photographers.length !== 1 ? 's' : ''} found
            </p>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {photographers.map((photographer, index) => {
                const gridCells = buildGrid(photographerPins[photographer.id]);
                const pins = photographerPins[photographer.id] ?? [];
                const count = Math.min(pins.length, 6);
                const isSelf = currentUser?.id === photographer.id;
                const boostEndLabel = photographer.promoted && isSelf ? formatBoostEndDate(photographer.boostEndAt) : null;

                return (
                  <motion.div
                    key={photographer.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                    className="group rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black overflow-hidden transition-all duration-300 hover:border-sky-400 dark:hover:border-sky-600 hover:shadow-md dark:hover:shadow-none"
                  >
                    {/* Pin grid — adaptive layout */}
                    <div className="relative w-full overflow-hidden" style={{ height: '112px' }}>
                      {/* Featured badge — visible to everyone regardless of viewer */}
                      {photographer.promoted && (
                        <span className="absolute top-2 left-2 z-10 inline-flex items-center gap-1 rounded-full bg-sky-500/90 dark:bg-sky-600/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white shadow-sm">
                          <Rocket className="w-3 h-3" />
                          Featured
                        </span>
                      )}

                      {count === 0 && (
                        <div className="w-full h-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
                          <svg className="w-5 h-5 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                         </div>
                      )}

                      {count === 1 && (
                        <img src={pins[0].imageUrl} alt="" className="w-full h-full object-cover" />
                      )}

                      {count === 2 && (
                        <div className="grid grid-cols-2 gap-0.5 h-full">
                          {pins.slice(0, 2).map((pin, i) => (
                            <img key={i} src={pin.imageUrl} alt="" className="w-full h-full object-cover" />
                          ))}
                        </div>
                      )}

                      {count === 3 && (
                        <div className="grid gap-0.5 h-full" style={{ gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr' }}>
                          <img src={pins[0].imageUrl} alt="" className="w-full h-full object-cover" style={{ gridRow: '1 / 3' }} />
                          <img src={pins[1].imageUrl} alt="" className="w-full h-full object-cover" />
                          <img src={pins[2].imageUrl} alt="" className="w-full h-full object-cover" />
                        </div>
                      )}

                      {count === 4 && (
                        <div className="grid grid-cols-2 grid-rows-2 gap-0.5 h-full">
                          {pins.slice(0, 4).map((pin, i) => (
                            <img key={i} src={pin.imageUrl} alt="" className="w-full h-full object-cover" />
                          ))}
                        </div>
                      )}

                      {count === 5 && (
                        <div className="grid gap-0.5 h-full" style={{ gridTemplateColumns: '1fr 1fr 1fr', gridTemplateRows: '1fr 1fr' }}>
                          <img src={pins[0].imageUrl} alt="" className="w-full h-full object-cover" style={{ gridColumn: '1 / 3' }} />
                          <img src={pins[1].imageUrl} alt="" className="w-full h-full object-cover" />
                          <img src={pins[2].imageUrl} alt="" className="w-full h-full object-cover" />
                          <img src={pins[3].imageUrl} alt="" className="w-full h-full object-cover" />
                          <img src={pins[4].imageUrl} alt="" className="w-full h-full object-cover" />
                        </div>
                      )}

                      {count >= 6 && (
                        <div className="grid grid-cols-3 grid-rows-2 gap-0.5 h-full">
                          {pins.slice(0, 6).map((pin, i) => (
                            <img key={i} src={pin.imageUrl} alt="" className="w-full h-full object-cover" />
                          ))}
                        </div>
                      )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent pointer-events-none" />

                    </div>
                    {/* Body */}
                    <div className="px-3 pb-3">
                      <div onClick={() => navigate(`/Lists/${photographer.id}`)} className="cursor-pointer">
                        <div className="relative -mt-6 mb-2.5">
                          <div className="w-20 h-20 rounded-md border-1 border-white dark:border-black bg-sky-100 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 flex items-center justify-center font-semibold text-sm overflow-hidden">
                            {photographer.avatarUrl
                              ? <img src={photographer.avatarUrl} className="w-full h-full object-cover" alt={photographer.name} />
                              : photographer.avatar
                            }
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-800 dark:text-slate-100 text-[15px] mb-0">
                            {photographer.fullName}
                          </p>
                          <BookingBadge status={bookingStatusMap[photographer.id]?.status} />
                      </div>
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">{photographer.specialty}</p>

                      {/* Boost expiry — visible only to the photographer themselves */}
                      {boostEndLabel && (
                        <p className="flex items-center gap-1 text-[11px] font-medium text-sky-600 dark:text-sky-400 mb-2">
                          <Rocket className="w-3 h-3" />
                          Featured until {boostEndLabel}
                        </p>
                      )}

                      <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-2 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-sky-400 text-sky-400" />
                          <strong className="text-slate-700 dark:text-slate-200">
                            {photographer.averageRating > 0 ? photographer.averageRating : '—'}
                          </strong>
                          </span>
                          <span>{photographer.reviewCount ?? 0} reviews</span>
                          <span>·</span>
                          <span>{photographer.pinCount ?? 0} pins</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                          <MapPin className="w-3.5 h-3.5" />
                          {photographer.location ?? 'Unknown'}
                        </span>
                        {bookingStatusMap[photographer.id]?.status === "PENDING" ? (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCancelTarget({
                                bookingId: bookingStatusMap[photographer.id]?.bookingId,
                                photographerId: photographer.id
                              });
                            }}
                          >
                            Cancel Booking
                          </Button>
                        ) : (
                          <Button size="sm" onClick={() => setBookingTarget(photographer)}>
                            <Calendar className="w-3.5 h-3.5" />
                            Book now
                          </Button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Booking Modal — unchanged */}
      {cancelTarget && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60"
          onClick={e => e.target === e.currentTarget && setCancelTarget(null)}
        >
          <div className="bg-white dark:bg-black border border-transparent dark:border-slate-700 rounded-2xl shadow-2xl p-6 w-full max-w-sm mx-4">
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">Cancel Booking</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">Are you sure you want to cancel this booking? This cannot be undone.</p>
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

      {bookingTarget && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60"
          onClick={e => e.target === e.currentTarget && setBookingTarget(null)}
        >
          <div className="relative flex w-full max-w-2xl flex-col rounded-2xl bg-white dark:bg-black border border-transparent dark:border-slate-700 shadow-2xl" style={{ maxHeight: "92vh" }}>
            <div className="mx-auto mt-3 h-1 w-10 flex-shrink-0 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="flex flex-shrink-0 items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-slate-400 dark:text-slate-500">New Booking</p>
                <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Book a Session</h2>
              </div>
              <button
                onClick={() => setBookingTarget(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 transition hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-100"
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
        document.body
      )}
    </section>
  );
};

export default PhotographerList;