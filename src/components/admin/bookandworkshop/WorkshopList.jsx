import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import {
    Calendar,
    MapPin,
    Clock,
    Users2,
    MoreHorizontal,
    Ban,
    Trash2,
    CheckCircle2,
    Loader2,
    ImageOff,
} from "lucide-react";
import {
    adminGetWorkshops,
    adminUpdateWorkshopStatus,
    adminDeleteWorkshop,
} from "../../../services/adminWorkshopService";

const STATUS_BADGE = {
    UPCOMING: "bg-sky-600 text-white",
    ONGOING: "bg-violet-600 text-white",
    PUBLISHED: "bg-emerald-600 text-white",
    COMPLETED: "bg-emerald-700 text-white",
    CANCELLED: "bg-rose-600 text-white",
    DRAFT: "bg-slate-600 text-white",
};
const DEFAULT_BADGE = "bg-slate-500 text-white";

export default function WorkshopList({ selectedWorkshopId, onSelectWorkshop, refreshKey = 0 }) {
    const [page, setPage] = useState(0);
    const [size] = useState(8);
    const [workshops, setWorkshops] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [totalElements, setTotalElements] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [menuOpenId, setMenuOpenId] = useState(null);
    const [busyId, setBusyId] = useState(null);
    const menuRef = useRef(null);

    const load = useCallback(async (p = 0) => {
        setLoading(true);
        setError(null);
        try {
            const data = await adminGetWorkshops(p, size, "workshopDate");
            const list = Array.isArray(data) ? data : data?.content ?? [];
            setWorkshops(list);
            setTotalPages(data?.totalPages ?? 1);
            setTotalElements(data?.totalElements ?? list.length);
            setPage(p);
        } catch (err) {
            setError(err?.message || "Could not load workshops.");
        } finally {
            setLoading(false);
        }
    }, [size]);

    useEffect(() => {
        load(0);
    }, [refreshKey, load]);

    useEffect(() => {
        const handler = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpenId(null);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const handleStatusChange = async (e, workshopId, status) => {
        e.stopPropagation();
        setMenuOpenId(null);
        setBusyId(workshopId);
        try {
            await adminUpdateWorkshopStatus(workshopId, status);
            await load(page);
        } catch (err) {
            setError(err?.message || "Could not update workshop status.");
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (e, workshopId) => {
        e.stopPropagation();
        setMenuOpenId(null);
        if (!window.confirm("Delete this workshop? This can't be undone.")) return;
        setBusyId(workshopId);
        try {
            await adminDeleteWorkshop(workshopId);
            await load(page);
        } catch (err) {
            setError(err?.message || "Could not delete workshop.");
        } finally {
            setBusyId(null);
        }
    };

    return (
        <section className="bg-slate-50 rounded-2xl p-1">
            <div className="sticky top-0 z-10 mb-5 flex items-center justify-between bg-white p-3">
                <div>
                    <h2 className="text-lg font-bold text-slate-800">
                        All <span className="text-sky-500">Workshops</span>
                    </h2>
                    <p className="text-xs text-slate-500">
                        {loading ? "Loading…" : `${totalElements} total workshops`}
                    </p>
                </div>
            </div>

            {error && (
                <div className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="grid gap-5 sm:grid-cols-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div
                            key={i}
                            className="rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse"
                        >
                            <div className="h-40 bg-slate-200" />
                            <div className="p-4 flex flex-col gap-3">
                                <div className="h-4 bg-slate-200 rounded w-3/4" />
                                <div className="h-3 bg-slate-200 rounded w-1/3" />
                                <div className="h-3 bg-slate-200 rounded w-full" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : workshops.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-16 text-center">
                    <ImageOff className="w-8 h-8 text-slate-300" />
                    <p className="text-sm text-slate-400">No workshops found.</p>
                </div>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2">
                    {workshops.map((ws, index) => {
                        const isSelected = selectedWorkshopId === ws.id;
                        const formattedDate = ws.workshopDate
                            ? new Date(ws.workshopDate).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                              })
                            : "—";
                        const isAlmostFull = ws.seatsAvailable != null && ws.seatsAvailable <= 3;
                        const booked = (ws.totalSeats ?? 0) - (ws.seatsAvailable ?? 0);
                        const fillPct = ws.totalSeats ? Math.min(100, Math.round((booked / ws.totalSeats) * 100)) : 0;
                        const initials = (ws.photographer?.name || "?")
                            .split(" ")
                            .map((w) => w[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase();

                        return (
                            <motion.div
                                key={ws.id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.03 }}
                                whileHover={{ y: -3 }}
                                onClick={() => onSelectWorkshop?.(ws.id)}
                                className={`group relative cursor-pointer rounded-2xl border bg-white overflow-hidden transition-all duration-300 ${
                                    isSelected
                                        ? "border-sky-400 ring-2 ring-sky-100 shadow-lg"
                                        : "border-slate-200 hover:border-sky-300 hover:shadow-xl hover:shadow-slate-200/60"
                                }`}
                            >
                                {isSelected && (
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-sky-500 z-10" />
                                )}

                                <div className="relative h-40 overflow-hidden">
                                    <img
                                        src={ws.coverImage}
                                        alt={ws.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                                    <span className="absolute top-3 left-3 bg-black/80 backdrop-blur text-sky-300 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
                                        NPR {Number(ws.price ?? 0).toLocaleString()}
                                    </span>

                                    {ws.status && (
                                        <span
                                            className={`absolute top-3 right-11 text-[10px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full shadow-sm ${
                                                STATUS_BADGE[ws.status] || DEFAULT_BADGE
                                            }`}
                                        >
                                            {ws.status}
                                        </span>
                                    )}

                                    <span
                                        className={`absolute bottom-3 left-3 text-xs font-medium px-2.5 py-1 rounded-full max-w-[calc(100%-1.5rem)] truncate shadow-sm ${
                                            isAlmostFull ? "bg-red-600 text-white" : "bg-emerald-600 text-white"
                                        }`}
                                    >
                                        {isAlmostFull
                                            ? `Only ${ws.seatsAvailable} seats left`
                                            : `${ws.seatsAvailable ?? "—"} seats available`}
                                    </span>

                                    <div className="absolute top-2 right-2" ref={menuOpenId === ws.id ? menuRef : null}>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setMenuOpenId((cur) => (cur === ws.id ? null : ws.id));
                                            }}
                                            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-black/50 transition-colors"
                                        >
                                            {busyId === ws.id ? (
                                                <Loader2 className="w-4 h-4 text-slate-100 animate-spin" />
                                            ) : (
                                                <MoreHorizontal className="w-6 h-6 text-slate-100" />
                                            )}
                                        </button>

                                        {menuOpenId === ws.id && (
                                            <div className="absolute right-0 top-9 z-20 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1">
                                                <button
                                                    onClick={(e) => handleStatusChange(e, ws.id, "UPCOMING")}
                                                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-sky-600 hover:bg-slate-50 text-left"
                                                >
                                                    <CheckCircle2 className="w-4 h-4" />
                                                    Set upcoming
                                                </button>
                                                <button
                                                    onClick={(e) => handleStatusChange(e, ws.id, "CANCELLED")}
                                                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-amber-600 hover:bg-slate-50 text-left"
                                                >
                                                    <Ban className="w-4 h-4" />
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={(e) => handleDelete(e, ws.id)}
                                                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-rose-600 hover:bg-slate-50 text-left"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="p-4">
                                    <h3 className="font-semibold text-slate-800 text-[15px] mb-2.5 leading-snug group-hover:text-sky-600 transition-colors truncate">
                                        {ws.title}
                                    </h3>

                                    <div className="flex flex-col gap-1.5 text-xs text-slate-500 mb-3.5">
                                        <span className="flex items-center gap-1.5">
                                            <Calendar className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                                            {formattedDate}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <MapPin className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                                            <span className="truncate">{ws.location}</span>
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Clock className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                                            {ws.duration}
                                        </span>
                                    </div>

                                    {/* Seat fill progress */}
                                    <div className="mb-3.5">
                                        <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all duration-500 ${
                                                    isAlmostFull ? "bg-red-500" : "bg-emerald-500"
                                                }`}
                                                style={{ width: `${fillPct}%` }}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <div className="w-7 h-7 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center text-[11px] font-semibold overflow-hidden flex-shrink-0 ring-2 ring-white">
                                                {ws.photographer?.avatar ? (
                                                    <img
                                                        src={ws.photographer.avatar}
                                                        className="w-full h-full object-cover"
                                                        alt={ws.photographer?.name}
                                                    />
                                                ) : (
                                                    initials
                                                )}
                                            </div>
                                            <span className="text-xs text-slate-600 font-medium truncate">
                                                {ws.photographer?.name}
                                            </span>
                                        </div>
                                        <span className="flex items-center gap-1 text-xs font-medium text-slate-400 flex-shrink-0">
                                            <Users2 className="w-3.5 h-3.5" />
                                            {booked} booked
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {totalPages > 1 && (
                <div className="sticky bottom-0 mt-6 flex items-center justify-center gap-2 bg-slate-50/95 backdrop-blur py-3">
                    <button
                        disabled={page === 0 || loading}
                        onClick={() => load(page - 1)}
                        className="px-4 py-1.5 text-sm rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    >
                        ← Prev
                    </button>
                    <span className="text-sm text-slate-500">
                        Page {page + 1} of {totalPages}
                    </span>
                    <button
                        disabled={page + 1 >= totalPages || loading}
                        onClick={() => load(page + 1)}
                        className="px-4 py-1.5 text-sm rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    >
                        Next →
                    </button>
                </div>
            )}
        </section>
    );
}