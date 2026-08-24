import { Calendar, MapPin, Clock, Users, Pencil, Trash2, ChevronRight } from "lucide-react";

const STATUS_STYLES = {
  UPCOMING: "bg-sky-600/95 text-sky-50",
  ONGOING: "bg-yellow-600/95 text-yellow-50",
  COMPLETED: "bg-emerald-600/95 text-emerald-50",
  CANCELLED: "bg-red-600/95 text-red-50",
};

const PhotographerWorkshopCard = ({ workshop, onViewParticipants, onEdit, onDelete, onToggleStatus }) => {
  const {
    title, workshopDate, location, duration, price,
    seatsAvailable, totalSeats, coverImage, status,
  } = workshop;

  const registered = Math.max((totalSeats ?? 0) - (seatsAvailable ?? 0), 0);
  const isEnded = new Date(workshopDate) < new Date();

  const formattedDate = new Date(workshopDate).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });

  return (
    <div className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-black overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm dark:hover:shadow-none transition-all">
      {/* Image */}
      <div className="relative h-40 overflow-hidden">
        <img src={coverImage} alt={title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

        <span
          className={`absolute top-3 left-3 text-[10px] font-semibold px-2.5 py-1 rounded-full shadow-sm backdrop-blur ${
            STATUS_STYLES[status] || "bg-slate-200/95 text-slate-700 dark:bg-slate-800/95 dark:text-slate-200"
          }`}
        >
          {status === "CANCELLED" ? "CANCELLED" : isEnded ? "ENDED" : status || "UPCOMING"}
        </span>

        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(); }}
            className="p-1.5 rounded-lg bg-white/90 dark:bg-slate-900/90 hover:bg-white dark:hover:bg-slate-800 transition-colors shadow-sm"
            title="Edit workshop"
          >
            <Pencil className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="p-1.5 rounded-lg bg-white/90 dark:bg-slate-900/90 hover:bg-white dark:hover:bg-slate-800 transition-colors shadow-sm"
            title="Delete workshop"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-500" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-[15px] mb-2 leading-snug truncate">
          {title}
        </h3>

        <div className="flex flex-col gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-3">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-sky-400 dark:text-sky-500" /> {formattedDate}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-sky-400 dark:text-sky-500" /> {location}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-sky-400 dark:text-sky-500" /> {duration}
          </span>
        </div>

        <div className="flex items-center justify-between mb-3">
          <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Users className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            <span className="font-medium text-slate-700 dark:text-slate-200">{registered}</span> / {totalSeats} registered
          </span>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            NPR {price?.toLocaleString()}
          </span>
        </div>

        <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mb-4 overflow-hidden">
          <div
            className="h-full bg-sky-400 dark:bg-sky-500 rounded-full transition-all"
            style={{ width: `${totalSeats ? Math.round((registered / totalSeats) * 100) : 0}%` }}
          />
        </div>

        <button
          onClick={onViewParticipants}
          className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          View participants
          <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500" />
        </button>
      </div>
    </div>
  );
};

export default PhotographerWorkshopCard;