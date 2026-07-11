import { MapPin, Calendar, Clock, Banknote, Users, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const STATUS_CONFIG = {
  OPEN:      { label: "Open", dot: "bg-emerald-400", text: "text-emerald-600 dark:text-emerald-400" },
  CLOSED:    { label: "Closed", dot: "bg-slate-300 dark:bg-slate-600", text: "text-slate-400 dark:text-slate-500" },
  CANCELLED: { label: "Cancelled", dot: "bg-red-400", text: "text-red-500 dark:text-red-400" },
};

const TYPE_GRADIENTS = {
  WEDDING:     "from-rose-400 to-pink-500",
  BIRTHDAY:    "from-amber-400 to-orange-500",
  CORPORATE:   "from-sky-400 to-blue-500",
  GRADUATION:  "from-violet-400 to-purple-500",
  ENGAGEMENT:  "from-pink-400 to-rose-500",
  CONCERT:     "from-indigo-400 to-violet-500",
  SPORTS:      "from-emerald-400 to-teal-500",
  OTHER:       "from-slate-400 to-slate-500",
};

const getGradient = (type = "") => {
  const key = type.toUpperCase();
  return TYPE_GRADIENTS[key] ?? "from-sky-400 to-violet-500";
};

const Avatar = ({ name = "", avatar }) => {
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name}
        className="w-15 h-15 rounded-sm object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
      />
    );
  }
  return (
    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex-shrink-0">
      {initials || "?"}
    </div>
  );
};

const fmt = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) : "—";

const timeAgo = (iso) => {
  if (!iso) return null;
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3_600_000);
  if (h < 1) return "Just now";
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
};

const fmtBudget = (min, max) => {
  if (!min && !max) return null;
  const f = (n) => `NPR ${(n / 1000).toFixed(0)}k`;
  if (!max) return `${f(min)}+`;
  return `${f(min)} – ${f(max)}`;
};

const EventCard = ({ event, index = 0, onClick }) => {
  const displayType = event.customEventType ?? event.eventType ?? "Event";
  const budget = fmtBudget(event.budgetMin, event.budgetMax);
  const status = STATUS_CONFIG[event.status] ?? STATUS_CONFIG.CLOSED;
  const gradient = getGradient(event.eventType ?? "");
  const clientName = event.clientName ?? event.client?.fullName ?? "Client";
  const bidCount = event.bidCount ?? 0;
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, ease: "easeOut" }}
      onClick={() => onClick?.(event)}
      className="group relative rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black overflow-hidden
                 transition-all duration-300 hover:border-transparent hover:shadow-xl dark:hover:shadow-none
                 hover:shadow-slate-200/80 cursor-pointer flex flex-col"
    >
      {/* Gradient header band — kept vivid in both themes intentionally */}
      <div className={`relative h-24 bg-gradient-to-br ${gradient} flex-shrink-0`}>
        <div className="absolute -right-4 -top-4 w-20 h-20 rounded-full bg-white/10" />
        <div className="absolute -right-2 bottom-2 w-10 h-10 rounded-full bg-white/10" />

        {/* Status pill */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-white/90 dark:bg-black/80 backdrop-blur-sm
                        rounded-full px-2.5 py-1 shadow-sm">
          <span className={`w-1.5 h-1.5 rounded-full ${status.dot} animate-pulse`} />
          <span className={`text-[10px] font-semibold ${status.text}`}>{status.label}</span>
        </div>

        {/* Type badge */}
        <div className="absolute bottom-3 left-3">
          <span className="bg-white/20 backdrop-blur-sm text-white text-[10px] font-semibold
                           uppercase tracking-widest rounded-full px-2.5 py-1 border border-white/30">
            {displayType}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-3 p-4 flex-1">

        {/* Client row */}
        <div className="flex items-center gap-2">
          <Avatar 
            name={clientName}
            avatar={event.clientAvatar}
           />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">{clientName}</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">Posted {timeAgo(event.createdAt)}</p>
          </div>
        </div>

        {/* Title */}
        <p className="font-bold text-slate-800 dark:text-slate-100 text-[15px] leading-snug line-clamp-2">
          {event.title}
        </p>

        {/* Description */}
        {event.description && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed -mt-1">
            {event.description}
          </p>
        )}

        {/* Meta grid */}
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          {event.location && (
            <span className="flex items-center gap-1.5 col-span-2">
              <MapPin className="w-3 h-3 text-slate-400 dark:text-slate-500 flex-shrink-0" />
              <span className="truncate">{event.location}</span>
            </span>
          )}
          {event.eventDate && (
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3 h-3 text-slate-400 dark:text-slate-500 flex-shrink-0" />
              {fmt(event.eventDate)}
            </span>
          )}
          {event.deadlineAt && (
            <span className="flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500 flex-shrink-0" />
              Bid by {fmt(event.deadlineAt)}
            </span>
          )}
        </div>

        {/* Budget chip */}
        {budget && (
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800
                          rounded-lg px-3 py-1.5 w-fit">
            <Banknote className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">{budget}</span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 dark:border-slate-800 mt-auto">
        <span className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <Users className="w-3.5 h-3.5" />
          {bidCount > 0 ? `${bidCount} bid${bidCount !== 1 ? "s" : ""} received` : "No bids yet"}
        </span>
        <button
          onClick={() => navigate(`/events/${event.id}`)}
          className="flex items-center gap-1 text-[11px] font-semibold text-sky-500 dark:text-sky-400 hover:text-sky-600 dark:hover:text-sky-300 transition-colors"
        >
          View Details
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform hover:translate-x-0.5 hover:-translate-y-0.5" />
        </button>
      </div>

      {/* Hover ring */}
      <div className="absolute inset-0 rounded-2xl ring-2 ring-transparent
                      group-hover:ring-sky-300 dark:group-hover:ring-sky-600 transition-all duration-300 pointer-events-none" />
    </motion.div>
  );
};

export default EventCard;