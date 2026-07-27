import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  Banknote,
  Users,
  Loader2,
  AlertCircle,
  Ban,
  BadgeCheck,
  Share2,
  Bookmark,
  MoreHorizontal,
  Flag,
} from "lucide-react";
import { getEventDetail, cancelEvent } from "../../services/event";
import { getCurrentUser } from "../../services/auth";
import { useToast } from "../../hooks/useToast";
import Bidding from "../../components/user/events/Bidding";
import ConfirmDialog from "../../ui/ConfirmDialog ";
import ReportModal from "../../components/admin/report/ReportModel";
import { createPortal } from "react-dom";

/* ---------- shared visual language (matches EventCard) ---------- */

const STATUS_CONFIG = {
  OPEN: { label: "Open for bids", dot: "bg-emerald-400", text: "text-emerald-200", bg: "bg-emerald-900", border: "border-emerald-200" },
  CLOSED: { label: "Closed", dot: "bg-slate-300", text: "text-slate-200", bg: "bg-slate-900", border: "border-slate-200" },
  CANCELLED: { label: "Cancelled", dot: "bg-red-400", text: "text-red-200", bg: "bg-red-900", border: "border-red-200" },
};

const TYPE_GRADIENTS = {
  WEDDING: "from-rose-400 via-pink-400 to-fuchsia-500",
  BIRTHDAY: "from-amber-400 via-orange-400 to-rose-400",
  CORPORATE: "from-sky-400 via-blue-500 to-indigo-500",
  GRADUATION: "from-violet-400 via-purple-500 to-indigo-500",
  ENGAGEMENT: "from-pink-400 via-rose-400 to-amber-300",
  CONCERT: "from-indigo-500 via-violet-500 to-purple-600",
  SPORTS: "from-emerald-400 via-teal-500 to-cyan-500",
  OTHER: "from-slate-400 via-slate-500 to-slate-600",
};

const getGradient = (type = "") => TYPE_GRADIENTS[type.toUpperCase()] ?? "from-sky-400 via-violet-400 to-fuchsia-500";

const fmt = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) : "—";

const fmtTime = (iso) =>
  iso ? new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : null;

const fmtBudget = (min, max) => {
  if (!min && !max) return null;
  const f = (n) => `NPR ${n.toLocaleString("en-IN")}`;
  if (!max) return `${f(min)}+`;
  if (!min) return `Up to ${f(max)}`;
  return `${f(min)} – ${f(max)}`;
};

const timeAgo = (iso) => {
  if (!iso) return null;
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3_600_000);
  if (h < 1) return "Just now";
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return fmt(iso);
};

const initials = (name = "") =>
  name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "?";

/* ---------- small building blocks ---------- */

const SpecRow = ({ icon: Icon, label, value, sub, accent }) => {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
      <div className={`mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${accent ?? "bg-slate-100 dark:bg-slate-800"}`}>
        <Icon className={`h-3.5 w-3.5 ${accent ? "text-white" : "text-slate-500 dark:text-slate-400"}`} strokeWidth={2.25} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">{label}</p>
        <p className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-100">{value}</p>
        {sub && <p className="text-[11px] text-slate-400 dark:text-slate-500">{sub}</p>}
      </div>
    </div>
  );
};

/* ---------- page ---------- */

const EventDetail = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const me = getCurrentUser();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false); 
  const [reportTarget, setReportTarget] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false); 
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const menuBtnRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getEventDetail(eventId);
      setEvent(data);
    } catch (err) {
      setError(err?.message ?? "Couldn't load this event.");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleMenu = () => {
    if (!menuOpen && menuBtnRef.current) {
      const rect = menuBtnRef.current.getBoundingClientRect();
      setMenuPos({ top: rect.bottom + 8, left: rect.right - 160 }); // 160 = menu width (w-40)
    }
    setMenuOpen((o) => !o);
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const updated = await cancelEvent(eventId);
      setEvent((prev) => ({ ...prev, ...updated, status: "CANCELLED" }));
      toast.success("Event cancelled.");
    } catch (err) {
      toast.error(err?.message ?? "Couldn't cancel this event.");
    } finally {
      setCancelling(false);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied.");
    } catch {
      toast.error("Couldn't copy link.");
    }
  };

  /* ---------- loading / error states ---------- */

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-300 dark:text-slate-600" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="flex max-w-md flex-col items-center gap-3 px-4 py-24 text-center">
        <AlertCircle className="h-8 w-8 text-slate-300 dark:text-slate-600" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{error ?? "Event not found."}</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-2 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          Go back
        </button>
      </div>
    );
  }

  const displayType = event.customEventType ?? event.eventType ?? "Event";
  const budget = fmtBudget(event.budgetMin, event.budgetMax);
  const status = STATUS_CONFIG[event.status] ?? STATUS_CONFIG.CLOSED;
  const gradient = getGradient(event.eventType ?? "");
  const clientName = event.clientName ?? event.client?.fullName ?? "Client";
  const isOwner = me && event.clientId != null && String(me.id) === String(event.clientId ?? event.client?.id);
  const bidCount = event.bidCount ?? 0;

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-black">
      {/* Back nav */}
      <button
        onClick={() => navigate(-1)}
        className="mb-4 flex items-center gap-1.5 px-4 pt-5 text-sm font-medium text-slate-500 dark:text-slate-400 transition-colors hover:text-slate-900 dark:hover:text-slate-100 lg:px-8"
      >
        <ArrowLeft size={15} />
        Back
      </button>

      {/* No mx-auto / max-w wrapper here — content hugs the left edge */}
      <div className="px-4 pb-10 lg:px-8">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_1fr] xl:items-start">
          {/* ═══════════ LEFT: project case study ═══════════ */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ease: "easeOut" }}
            className="max-w-3xl overflow-hidden rounded-md border border-slate-200/70 dark:border-slate-700/70 bg-white dark:bg-slate-900 shadow-sm shadow-slate-200/50 dark:shadow-none"
          >
            {/* ── Behance-style cover ── */}
            <div className={`relative h-44 bg-gradient-to-br ${gradient} sm:h-56`}>
              {/* texture: soft diagonal sheen + dot grid, no stock imagery needed */}
              <div
                className="absolute inset-0 opacity-[0.15]"
                style={{
                  backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-white/10" />

              {/* top-right utility actions */}
              <div className="absolute right-4 top-4 flex items-center gap-2">
                {/* <button
                  onClick={() => setSaved((s) => !s)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 dark:bg-black/70 text-slate-600 dark:text-slate-200 shadow-sm backdrop-blur-sm transition-colors hover:bg-white dark:hover:bg-black"
                  aria-label="Save"
                >
                  <Bookmark size={14} className={saved ? "fill-slate-800 text-slate-800 dark:fill-slate-100 dark:text-slate-100" : ""} />
                </button> */}
                {!isOwner && (
                  <div className="relative">
                    <button
                      ref={menuBtnRef}
                      onClick={toggleMenu}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-slate-100 dark:text-slate-100 transition-colors hover:text-slate-300 hover:dark:text-slate-300 cursor-pointer"
                      aria-label="More options"
                    >
                      <MoreHorizontal size={24} />
                    </button>

                    {menuOpen && createPortal(
                      <>
                        <div className="fixed inset-0 z-[9998]" onClick={() => setMenuOpen(false)} />
                        <div
                          style={{ position: "fixed", top: menuPos.top, left: menuPos.left }}
                          className="w-40 rounded-xl bg-white dark:bg-slate-900 shadow-lg border border-slate-100 dark:border-slate-800 py-1 z-[9999] overflow-hidden"
                        >
                          <button
                            onClick={() => {
                              setReportTarget({ contextType: "EVENT", contextId: event.id });
                              setShowReportModal(true);
                              setMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
                          >
                            <Flag size={14} /> Report event
                          </button>
                          <button
                            onClick={() => {
                              setReportTarget({ contextType: "PROFILE", contextId: null });
                              setShowReportModal(true);
                              setMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
                          >
                            <Flag size={14} /> Report profile
                          </button>
                          <button
                            onClick={() => { handleShare(); setMenuOpen(false); }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                          >
                            <Share2 size={14} /> Share
                          </button>
                        </div>
                      </>,
                      document.body
                    )}
                  </div>
                )}
              </div>

              {/* type label, Behance "category" style */}
              <div className="absolute bottom-5 left-6">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/90 drop-shadow-sm">
                  {displayType} Shoot
                </span>
              </div>
            </div>

            {/* ── Instagram-style profile row ── */}
            <div className="px-6 pt-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  {event.clientAvatar ? (
                    <img
                      src={event.clientAvatar}
                      alt={clientName}
                      className="h-14 w-14 flex-shrink-0 rounded-md border-2 border-white dark:border-slate-800 object-cover shadow-md ring-1 ring-slate-100 dark:ring-slate-700"
                    />
                  ) : (
                    <div
                      className={`flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${gradient} text-base font-bold text-white shadow-md`}
                    >
                      {initials(clientName)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <p className="truncate text-[15px] font-semibold text-slate-900 dark:text-slate-100">{clientName}</p>
                      <BadgeCheck size={14} className="flex-shrink-0 text-sky-500 dark:text-sky-400" />
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      Posted {timeAgo(event.createdAt)} · Client
                    </p>
                  </div>
                </div>

                {/* status badge, Instagram "story ring" energy via dot+pulse */}
                <span
                  className={`flex flex-shrink-0 items-center gap-1.5 rounded-full border ${status.border} ${status.bg} px-3 py-1.5`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${status.dot} animate-pulse`} />
                  <span className={`text-[11px] font-semibold ${status.text}`}>{status.label}</span>
                </span>
              </div>
            </div>

            {/* ── Title + description, Behance project header ── */}
            <div className="px-6 pb-2 pt-5">
              <h1 className="text-[26px] font-bold leading-[1.15] tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
                {event.title}
              </h1>
              {event.description && (
                <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {event.description}
                </p>
              )}
            </div>

            <div className="mx-6 my-5 h-px bg-slate-100 dark:bg-slate-800" />

            {/* ── Spec sheet, Behance "project info" sidebar feel, full width here ── */}
            <div className="px-6 pb-2">
              <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                Shoot details
              </p>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                <SpecRow
                  icon={MapPin}
                  label="Location"
                  value={event.location}
                  accent="bg-slate-800 dark:bg-slate-700"
                />
                <SpecRow
                  icon={Calendar}
                  label="Event date"
                  value={fmt(event.eventDate)}
                  sub={fmtTime(event.eventDate)}
                  accent="bg-slate-800 dark:bg-slate-700"
                />
                <SpecRow
                  icon={Clock}
                  label="Bid deadline"
                  value={event.deadlineAt ? fmt(event.deadlineAt) : null}
                  accent="bg-slate-800 dark:bg-slate-700"
                />
                <SpecRow
                  icon={Banknote}
                  label="Budget"
                  value={budget}
                  accent="bg-emerald-500"
                />
                <SpecRow
                  icon={Users}
                  label="Interest"
                  value={`${bidCount} bid${bidCount !== 1 ? "s" : ""} so far`}
                  accent="bg-violet-500"
                />
              </div>
            </div>

            {/* Notes */}
            {event.notes && (
              <div className="px-6 pb-1 pt-3">
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 px-4 py-3.5">
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Additional notes
                  </p>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{event.notes}</p>
                </div>
              </div>
            )}

            {/* Owner action: cancel */}
            {isOwner && event.status === "OPEN" && (
              <div className="px-6 pb-6 pt-4">
                <div className="flex items-center justify-between gap-3 rounded-md border border-red-100 dark:border-red-900 bg-red-50/60 dark:bg-red-950/30 px-4 py-3.5">
                  <p className="text-xs leading-snug text-red-600 dark:text-red-400">
                    This request is live — photographers can see it and place bids.
                  </p>
                  <button
                    onClick={() => setShowCancelDialog(true)}
                    disabled={cancelling}
                    className="flex flex-shrink-0 items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 transition-colors hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-60"
                  >
                    {cancelling ? <Loader2 size={12} className="animate-spin" /> : <Ban size={12} />}
                    Cancel event
                  </button>
                </div>
              </div>
            )}
            {!event.notes && !(isOwner && event.status === "OPEN") && <div className="pb-6" />}
          </motion.div>
          {/* ═══════════ RIGHT: bidding panel (wide enough for a 2-col bid grid) ═══════════ */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ease: "easeOut", delay: 0.06 }}
            className="xl:sticky xl:top-6"
          >
            <div className="rounded-md border border-slate-200/70 dark:border-slate-700/70 bg-white dark:bg-slate-900 p-5 shadow-sm shadow-slate-200/50 dark:shadow-none">
              <Bidding eventId={event.id} ownerId={event.clientId ?? event.client?.id} />
            </div>
          </motion.div>
        </div>
      </div>
        {showReportModal && reportTarget && (
            <ReportModal
              reportedUserId={event.clientId ?? event.client?.id}
              contextType={reportTarget.contextType}
              contextId={reportTarget.contextId}
              onClose={() => { setShowReportModal(false); setReportTarget(null); }}
            />
          )}
        <ConfirmDialog
            isOpen={showCancelDialog}
            title="Cancel this event?"
            description="Photographers won't be able to bid anymore. This cannot be undone."
            onConfirm={handleCancel}
            onCancel={() => setShowCancelDialog(false)}
          />
    </div>
  );
};

export default EventDetail;