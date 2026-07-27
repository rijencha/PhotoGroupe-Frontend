import { useState, useEffect, useCallback } from "react";
import {
    Calendar,
    MapPin,
    Clock,
    Users,
    Loader2,
    Ban,
    Trash2,
    CheckCircle2,
    FileClock,
} from "lucide-react";
import {
    adminGetWorkshopById,
    adminGetWorkshopParticipants,
    adminUpdateWorkshopStatus,
    adminDeleteWorkshop,
} from "../../../services/adminWorkshopService";

const STATUS_BADGE = {
    PUBLISHED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    DRAFT: "bg-slate-100 text-slate-700 ring-slate-600/20",
    CANCELLED: "bg-rose-50 text-rose-700 ring-rose-600/20",
    COMPLETED: "bg-sky-50 text-sky-700 ring-sky-600/20",
    UPCOMING: "bg-sky-50 text-sky-700 ring-sky-600/20",
    ONGOING: "bg-violet-50 text-violet-700 ring-violet-600/20",
};

// Handles whatever shape the participants endpoint returns — a raw array,
// a paginated { content: [...] } response, or a { participants: [...] } wrapper —
// and normalizes each entry's name/avatar/status regardless of whether the
// person's info is flat on the record or nested under a `user` object.
function normalizeParticipants(raw) {
    const list = Array.isArray(raw)
        ? raw
        : raw?.content ?? raw?.participants ?? raw?.data ?? [];

    return list.map((p) => {
        const user = p.user || p.client || p.participant || {};
        return {
            id: p.id ?? p.registrationId ?? user.id,
            name:
                p.name ??
                p.fullName ??
                p.participantName ??
                user.fullName ??
                user.name ??
                user.username ??
                p.email ??
                user.email,
            avatar:
                p.avatar ??
                p.profilePicture ??
                user.avatar ??
                user.profilePicture ??
                null,
            status: p.status ?? p.registrationStatus ?? null,
            seats: p.seats ?? p.seatCount ?? p.numberOfSeats ?? null,
        };
    });
}

export default function WorkshopDetail({ workshopId, onChanged }) {
    const [workshop, setWorkshop] = useState(null);
    const [participants, setParticipants] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        if (!workshopId) return;
        setLoading(true);
        setError(null);
        try {
            const ws = await adminGetWorkshopById(workshopId);
            setWorkshop(ws);

            const plist = await adminGetWorkshopParticipants(workshopId);
            setParticipants(normalizeParticipants(plist));
        } catch (err) {
            console.error('participants fetch failed:', err);
            setError(err?.message || "Could not load this workshop.");
        } finally {
            setLoading(false);
        }
    }, [workshopId]);

    useEffect(() => {
        load();
    }, [load]);

    const handleStatusChange = async (status) => {
        setBusy(true);
        try {
            await adminUpdateWorkshopStatus(workshopId, status);
            await load();
            onChanged?.();
        } catch (err) {
            setError(err?.message || "Could not update workshop status.");
        } finally {
            setBusy(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Delete this workshop? This can't be undone.")) return;
        setBusy(true);
        try {
            await adminDeleteWorkshop(workshopId);
            onChanged?.();
        } catch (err) {
            setError(err?.message || "Could not delete workshop.");
        } finally {
            setBusy(false);
        }
    };

    if (!workshopId) {
        return (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white text-sm text-slate-400">
                Select a workshop to see its details.
            </div>
        );
    }

    if (loading && !workshop) {
        return (
            <div className="flex h-full min-h-[240px] items-center justify-center rounded-xl border border-slate-200 bg-white">
                <Loader2 className="w-5 h-5 text-slate-400 animate-spin" />
            </div>
        );
    }

    if (!workshop) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-rose-600">
                {error || "Workshop not found."}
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
        status,
    } = workshop;

    const formattedDate = workshopDate
        ? new Date(workshopDate).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
          })
        : "—";

    const booked = (totalSeats ?? 0) - (seatsAvailable ?? 0);

    return (
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="relative h-40">
                <img src={coverImage} alt={title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                    <h2 className="text-lg font-semibold text-white leading-snug truncate">{title}</h2>
                    {status && (
                        <span
                            className={`shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ${
                                STATUS_BADGE[status] || STATUS_BADGE.DRAFT
                            }`}
                        >
                            {status}
                        </span>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-4 p-5">
                {error && (
                    <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                        {error}
                    </div>
                )}

                {description && (
                    <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
                )}

                <div className="grid grid-cols-2 gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-sky-400" />
                        {formattedDate}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <MapPin size={13} className="text-sky-400" />
                        {location}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Clock size={13} className="text-sky-400" />
                        {duration}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Users size={13} className="text-sky-400" />
                        {booked}/{totalSeats ?? "—"} seats booked
                    </span>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center text-xs font-semibold overflow-hidden">
                            {photographer?.avatar ? (
                                <img src={photographer.avatar} className="w-full h-full object-cover" alt={photographer?.name} />
                            ) : (
                                (photographer?.name || "?").slice(0, 2).toUpperCase()
                            )}
                        </div>
                        <span className="text-xs font-medium text-slate-700">
                            {photographer?.name}
                        </span>
                    </div>
                    <span className="text-sm font-semibold text-slate-800">
                        NPR {Number(price ?? 0).toLocaleString()}
                    </span>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    <button
                        onClick={() => handleStatusChange("UPCOMING")}
                        disabled={busy || status === "UPCOMING"}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-sky-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
                    >
                        <CheckCircle2 size={13} />
                        Set upcoming
                    </button>
                    <button
                        onClick={() => handleStatusChange("CANCELLED")}
                        disabled={busy || status === "CANCELLED"}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-amber-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
                    >
                        <Ban size={13} />
                        Cancel
                    </button>
                    <button
                        onClick={() => handleStatusChange("COMPLETED")}
                        disabled={busy || status === "COMPLETED"}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-emerald-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
                    >
                        <FileClock size={13} />
                        Mark completed
                    </button>
                    <button
                        onClick={handleDelete}
                        disabled={busy}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-slate-50 transition-colors disabled:opacity-50 ml-auto"
                    >
                        {busy ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                        Delete
                    </button>
                </div>

                <div className="border-t border-slate-100 pt-4">
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Participants ({participants.length})
                    </h3>

                    {participants.length === 0 ? (
                        <p className="text-sm text-slate-400">No one has registered yet.</p>
                    ) : (
                        <div className="flex flex-col divide-y divide-slate-100">
                            {participants.map((p) => (
                                <div key={p.id} className="flex items-center justify-between py-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <div className="w-7 h-7 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center text-[10px] font-semibold overflow-hidden shrink-0">
                                            {p.avatar ? (
                                                <img src={p.avatar} className="w-full h-full object-cover" alt={p.name} />
                                            ) : (
                                                (p.name || "?").slice(0, 2).toUpperCase()
                                            )}
                                        </div>
                                        <span className="truncate text-sm text-slate-700">
                                            {p.name || "Unknown"}
                                        </span>
                                        {p.seats != null && (
                                            <span className="shrink-0 text-xs text-slate-400">
                                                × {p.seats}
                                            </span>
                                        )}
                                    </div>
                                    {p.status && (
                                        <span className="shrink-0 text-xs text-slate-400">
                                            {p.status}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}