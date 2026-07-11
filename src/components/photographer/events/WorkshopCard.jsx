import { useNavigate } from "react-router-dom";
import { Calendar, MapPin, Clock, ChevronRight } from "lucide-react";

const WorkshopCard = ({ workshop }) => {
  const navigate = useNavigate();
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

  const initials = photographer.name
    .split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  const formattedDate = new Date(workshopDate).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });

  const isAlmostFull = seatsAvailable <= 3;

  return (
    <div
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

        <span className="absolute top-3 right-3 bg-white dark:bg-black text-sky-700 dark:text-sky-400 text-xs font-semibold px-2.5 py-1 rounded-full">
          NPR {price.toLocaleString()}
        </span>

        {/* Kept intentionally the same in both themes — these badges sit on a photo, not the page background */}
        <span className={`absolute top-3 left-3 text-xs font-medium px-2.5 py-1 rounded-full ${
          isAlmostFull
            ? "bg-red-700 text-red-200"
            : "bg-emerald-800 text-emerald-100"
        }`}>
          {isAlmostFull ? `Only ${seatsAvailable} seats left` : `${seatsAvailable} seats available`}
        </span>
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
    </div>
  );
};

export default WorkshopCard;