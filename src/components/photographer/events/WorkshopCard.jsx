import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, MapPin, Clock, ChevronRight, MoreHorizontal, EyeOff, Flag, Check, Hourglass, X } from "lucide-react";
import { excludeWorkshop } from "../../../services/restrictService";
import { getMyWorkshopRegistration } from "../../../services/workshopService";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../hooks/useToast";
import { ToastContainer } from "../../../ui/Toast";
import ReportModal from "../../admin/report/ReportModel";
import { REPORT_CONTEXT_TYPES } from "../../../constants/reportConstants";

// ── Registration status → badge styling ──────────────────────────────────
const REG_STATUS_META = {
  CONFIRMED:        { label: "Joined",  Icon: Check,     className: "bg-emerald-800 text-emerald-100" },
  PENDING_PAYMENT:  { label: "Pending", Icon: Hourglass, className: "bg-amber-700 text-amber-100" },
  PENDING:          { label: "Pending", Icon: Hourglass, className: "bg-amber-700 text-amber-100" },
  CANCELLED:        { label: "Cancelled", Icon: X,       className: "bg-slate-600 text-slate-100" },
};

const WorkshopCard = ({ workshop, onNotInterested }) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false); 
  const [reportOpen, setReportOpen] = useState(false); 
  const [registration, setRegistration] = useState(null);
  const menuRef = useRef(null);
  const { toasts, dismiss, success, error } = useToast();

  const {
    id,
    title,
    workshopDate,
    location,
    price,
    duration,
    seatsAvailable,
    coverImage,
    photographer,
  } = workshop;

  // ── Fetch this user's registration status for this workshop ──
  useEffect(() => {
    if (!currentUser || !id) return;
    let cancelled = false;
    getMyWorkshopRegistration(id)
      .then((data) => { if (!cancelled) setRegistration(data); })
      .catch(() => { if (!cancelled) setRegistration(null); });
    return () => { cancelled = true; };
  }, [id, currentUser?.id]);

  const regMeta = registration?.status ? REG_STATUS_META[registration.status] : null;

  const initials = photographer.name
    .split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  const formattedDate = new Date(workshopDate).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });

  const isAlmostFull = seatsAvailable <= 3;

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleNotInterested = async (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    try {
      await excludeWorkshop(id);
      success("Workshop hidden", "You won't see this in your feed anymore.");
      setHidden(true);
    } catch (err) {
      console.error(err);
      error("Couldn't hide this workshop", "Please try again.");
    }
  };

  const handleReport = (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    setReportOpen(true);
  };

  return (
    <>
      <AnimatePresence onExitComplete={() => onNotInterested?.(id)}>
        {!hidden && (
          <motion.div
            layout
            initial={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.25 } }}
            onClick={() => navigate(`/workshops/${id}`)}
            className="group cursor-pointer rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black overflow-hidden hover:border-sky-400 dark:hover:border-sky-600 hover:shadow-md dark:hover:shadow-none transition-all duration-300"
          >
            {/* Image */}
            <div className="relative h-44 overflow-hidden">
              <img
                src={coverImage}
                alt={title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

              {/* Price tag */}
              <span className="absolute top-3 left-3 bg-neutral-900 dark:bg-black text-sky-400 dark:text-sky-400 text-xs font-semibold px-2.5 py-1 rounded-full">
                NPR {price.toLocaleString()}
              </span>

              {/* Registration status badge — takes priority over the seats badge when present */}
              {regMeta ? (
                <span className={`absolute bottom-3 left-3 flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${regMeta.className}`}>
                  <regMeta.Icon className="w-3 h-3" />
                  {regMeta.label}
                </span>
              ) : (
                <span className={`absolute bottom-3 left-3 text-xs font-medium px-2.5 py-1 rounded-full max-w-[calc(100%-1.5rem)] truncate ${
                  isAlmostFull
                    ? "bg-red-700 text-red-200"
                    : "bg-emerald-800 text-emerald-100"
                }`}>
                  {isAlmostFull ? `Only ${seatsAvailable} seats left` : `${seatsAvailable} seats available`}
                </span>
              )}

              {/* 3-dot menu */}
              <div className="absolute top-2 right-2" ref={menuRef}>
                <button
                  onClick={(e) => { e.stopPropagation(); setMenuOpen(o => !o); }}
                  className="w-7 h-7 flex items-center justify-center transition-colors rounded-full hover:bg-black/50 hover:dark:bg-black/50"
                >
                  <MoreHorizontal className="w-7 h-7 text-slate-100 dark:text-slate-100 hover:text-slate-200 hover:text-slate-300 cursor-pointer" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-9 z-20 w-44 bg-white dark:bg-black border border-slate-200 dark:border-slate-700 rounded-xl shadow-md py-1">
                    <button
                      onClick={handleNotInterested}
                      className="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 text-left"
                    >
                      <EyeOff className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                      Not interested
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
            

            {/* Body */}
            <div className="p-4">
              <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-[15px] mb-3 leading-snug group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                {title}
              </h3>

              <div className="flex flex-col gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-4">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-sky-400 dark:text-sky-500" />
                  {formattedDate}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-sky-400 dark:text-sky-500" />
                  {location}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-sky-400 dark:text-sky-500" />
                  {duration}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-sky-100 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 flex items-center justify-center text-[11px] font-semibold overflow-hidden">
                    {photographer.avatar
                      ? <img src={photographer.avatar} className="w-full h-full object-cover" alt={photographer.name} />
                      : initials}
                  </div>
                  <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">{photographer.name}</span>
                </div>
                <span className="flex items-center gap-0.5 text-xs text-sky-500 dark:text-sky-400 font-medium group-hover:gap-1.5 transition-all">
                  View details <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ToastContainer toasts={toasts} onDismiss={dismiss} />
       {reportOpen && (
        <ReportModal
          reportedUserId={photographer.id}
          contextType={REPORT_CONTEXT_TYPES.WORKSHOP}
          contextId={id}
          onClose={() => setReportOpen(false)}
        />
      )}
    </>
  );
};

export default WorkshopCard;