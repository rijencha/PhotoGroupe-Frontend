import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { MapPin, Users2, CalendarDays, Ban, Loader2 } from "lucide-react";
import { adminCancelEvent, getAllEvents } from "../../../services/event";

const STATUS_STRIP = {
    OPEN: "bg-emerald-400 dark:bg-emerald-500",
    BOOKED: "bg-sky-400 dark:bg-sky-500",
    CANCELLED: "bg-rose-400 dark:bg-rose-500",
    COMPLETED: "bg-slate-300 dark:bg-slate-600",
    PENDING: "bg-amber-400 dark:bg-amber-500",
};

const STATUS_BADGE = {
    OPEN: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400 dark:ring-emerald-800",
    BOOKED: "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-950/40 dark:text-sky-400 dark:ring-sky-800",
    CANCELLED: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/40 dark:text-rose-400 dark:ring-rose-800",
    COMPLETED: "bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700",
    PENDING: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400 dark:ring-amber-800",
};

const StatusBadge = ({ status }) => (
    <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ${
            STATUS_BADGE[status] || STATUS_BADGE.COMPLETED
        }`}
    >
        {status}
    </span>
);

const formatMoney = (min, max) => {
    const fmt = (n) => `Rs ${Number(n).toLocaleString()}`;
    if (min == null && max == null) return "—";
    if (min === max) return fmt(min);
    return `${fmt(min)} – ${fmt(max)}`;
};

const formatDate = (iso) =>
    iso
        ? new Date(iso).toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
          })
        : "—";

function ClientAvatar({ name, avatarUrl, size = 24 }) {
    const initials = (name || "?")
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    if (avatarUrl) {
        return (
            <img
                src={avatarUrl}
                alt={name}
                style={{ width: size, height: size }}
                className="rounded-md object-cover flex-shrink-0 ring-1 ring-slate-200 dark:ring-slate-700"
            />
        );
    }

    return (
        <div
            style={{ width: size, height: size, fontSize: size * 0.4 }}
            className="rounded-full bg-sky-100 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 font-semibold flex items-center justify-center flex-shrink-0 ring-1 ring-sky-200 dark:ring-sky-800"
        >
            {initials}
        </div>
    );
}

export default function EventList({ selectedEventId, onSelectEvent, refreshKey = 0 }) {
    const [page, setPage] = useState(0);
    const [size] = useState(8);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [busyId, setBusyId] = useState(null);

    const load = useCallback(
        async (p = 0) => {
            setLoading(true);
            setError(null);
            try {
                const result = await getAllEvents({ page: p, size, sort: "id,desc" });
                setData(result);
                setPage(p);
            } catch (err) {
                setError(err?.message || "Could not load events.");
            } finally {
                setLoading(false);
            }
        },
        [size]
    );

    useEffect(() => {
        load(0);
    }, [refreshKey, load]);

    const handleCancel = async (e, eventId) => {
        e.stopPropagation();
        setBusyId(eventId);
        try {
            await adminCancelEvent(eventId);
            await load(page);
        } catch (err) {
            setError(err?.message || "Could not cancel event.");
        } finally {
            setBusyId(null);
        }
    };

    const events = data?.content ?? [];
    const totalPages = data?.totalPages ?? 1;

    return (
        <section className="bg-slate-50 dark:bg-black rounded-xl">
            <div className="sticky top-0 z-10 mb-5 flex items-center justify-between bg-slate-50/95 backdrop-blur px-1 pt-1 pb-2">
                <div>
                    <h2 className="text-lg font-bold text-slate-800">
                        All <span className="text-sky-500">Events</span>
                    </h2>
                    <p className="text-xs text-slate-500">
                        {data ? `${data.totalElements} total event requests` : "Loading…"}
                    </p>
                </div>
            </div>

            {error && (
                <div className="mb-4 rounded-lg bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-sm text-rose-700 dark:text-rose-400">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="grid gap-4 sm:grid-cols-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div
                            key={i}
                            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black overflow-hidden animate-pulse"
                        >
                            <div className="h-1.5 bg-slate-200 dark:bg-slate-800" />
                            <div className="p-4 flex flex-col gap-3">
                                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : events.length === 0 ? (
                <div className="py-16 text-center text-sm text-slate-400 dark:text-slate-500">
                    No events found.
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                    {events.map((ev, index) => {
                        const isSelected = selectedEventId === ev.id;
                        return (
                            <motion.button
                                key={ev.id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.03 }}
                                onClick={() => onSelectEvent?.(ev.id)}
                                className={`group flex flex-col rounded-xl border bg-white dark:bg-black text-left overflow-hidden transition-colors ${
                                    isSelected
                                        ? "border-sky-300 dark:border-sky-700 ring-1 ring-sky-200 dark:ring-sky-800"
                                        : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                                }`}
                            >
                                <div className={`h-1.5 ${STATUS_STRIP[ev.status] || STATUS_STRIP.COMPLETED}`} />

                                <div className="flex flex-1 flex-col gap-2.5 p-4">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                                                {ev.title}
                                            </p>
                                            <p className="text-xs text-slate-400 dark:text-slate-500">
                                                {ev.displayEventType || ev.eventType || ev.customEventType}
                                            </p>
                                        </div>
                                        <StatusBadge status={ev.status} />
                                    </div>

                                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                        <ClientAvatar name={ev.clientName} avatarUrl={ev.clientAvatar} size={60} />
                                        <span className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">{ev.clientName}</span>
                                    </div>

                                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                        <MapPin size={12} className="shrink-0" />
                                        <span className="truncate">{ev.location}</span>
                                    </div>

                                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                        <CalendarDays size={12} className="shrink-0" />
                                        <span>Event {formatDate(ev.eventDate)}</span>
                                    </div>

                                    <div className="mt-auto flex items-center justify-between pt-1.5">
                                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                            {formatMoney(ev.budgetMin, ev.budgetMax)}
                                        </span>
                                        <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                                            <Users2 size={12} />
                                            {ev.bidCount ?? 0} bids
                                        </span>
                                    </div>

                                    {ev.status !== "CANCELLED" && ev.status !== "COMPLETED" && (
                                        <span
                                            role="button"
                                            tabIndex={0}
                                            onClick={(e) => handleCancel(e, ev.id)}
                                            className="mt-1 flex w-fit items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 disabled:opacity-50"
                                        >
                                            {busyId === ev.id ? (
                                                <Loader2 size={12} className="animate-spin" />
                                            ) : (
                                                <Ban size={12} />
                                            )}
                                            {busyId === ev.id ? "Cancelling…" : "Cancel event"}
                                        </span>
                                    )}
                                </div>
                            </motion.button>
                        );
                    })}
                </div>
            )}

            {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                    <button
                        disabled={page === 0 || loading}
                        onClick={() => load(page - 1)}
                        className="px-4 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    >
                        ← Prev
                    </button>
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                        Page {page + 1} of {totalPages}
                    </span>
                    <button
                        disabled={page + 1 >= totalPages || loading}
                        onClick={() => load(page + 1)}
                        className="px-4 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    >
                        Next →
                    </button>
                </div>
            )}
        </section>
    );
}