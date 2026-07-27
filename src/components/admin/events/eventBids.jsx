import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Loader2, Inbox, Calendar, ListChecks, X, Camera } from "lucide-react";
import { adminRejectBid, getAllBidsForEventAdmin } from "../../../services/bidding";

const STATUS_STYLE = {
    PENDING: "bg-amber-900 text-amber-200 border-amber-200",
    ACCEPTED: "bg-emerald-900 text-emerald-200 border-emerald-200",
    REJECTED: "bg-red-900 text-red-200 border-red-200",
    WITHDRAWN: "bg-slate-900 text-slate-200 border-slate-200",
};

const fmtMoney = (n) => (typeof n === "number" ? `Rs. ${n.toLocaleString("en-IN")}` : "—");

const fmtDate = (iso) =>
    iso
        ? new Date(iso).toLocaleDateString("en-US", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
          })
        : null;

function PhotographerAvatar({ bid, size = 80 }) {
    const avatarUrl = bid.photographerAvatar ?? null;
    const name = bid.photographerName ?? "Photographer";
    const initials = name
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
            style={{ width: size, height: size, fontSize: size * 0.35 }}
            className="rounded-md bg-sky-100 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 font-semibold flex items-center justify-center flex-shrink-0 ring-1 ring-sky-200 dark:ring-sky-800"
        >
            {initials}
        </div>
    );
}

export default function EventBids({ eventId }) {
    const [bids, setBids] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [actingId, setActingId] = useState(null);

    const load = useCallback(async () => {
        if (!eventId) return;
        setLoading(true);
        setError(null);
        try {
            const data = await getAllBidsForEventAdmin(eventId);
            setBids(Array.isArray(data) ? data : data?.content ?? []);
        } catch (err) {
            setError(err?.message || "Could not load bids.");
        } finally {
            setLoading(false);
        }
    }, [eventId]);

    useEffect(() => {
        load();
    }, [load]);

    const handleReject = async (bidId) => {
        setActingId(bidId);
        try {
            await adminRejectBid(bidId);
            setBids((prev) => prev.map((b) => (b.id === bidId ? { ...b, status: "REJECTED" } : b)));
        } catch (err) {
            setError(err?.message || "Could not reject bid.");
        } finally {
            setActingId(null);
        }
    };

    if (!eventId) {
        return (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-700 bg-white dark:bg-black text-sm text-slate-400 dark:text-slate-500">
                Select an event to see its bids.
            </div>
        );
    }

    const activeCount = bids.length;

    return (
        <div className="flex flex-col gap-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black p-5">
            <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                    <Camera size={15} className="text-slate-400 dark:text-slate-500" />
                    Bids on event #{eventId}
                </h3>
                {!loading && (
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                        {activeCount} {activeCount === 1 ? "bid" : "bids"}
                    </span>
                )}
            </div>

            {error && (
                <div className="rounded-lg bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-sm text-rose-700 dark:text-rose-400">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="flex items-center justify-center py-10 text-slate-400 dark:text-slate-500">
                    <Loader2 size={18} className="animate-spin" />
                </div>
            ) : bids.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 py-10 text-center">
                    <Inbox size={20} className="text-slate-300 dark:text-slate-600" />
                    <p className="text-sm text-slate-400 dark:text-slate-500">No bids yet.</p>
                    <p className="text-xs text-slate-300 dark:text-slate-600">
                        Photographers will appear here once they bid.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {bids.map((bid, i) => {
                        const style = STATUS_STYLE[bid.status] ?? STATUS_STYLE.PENDING;
                        return (
                            <motion.div
                                key={bid.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.04 }}
                                className="relative flex flex-col rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <PhotographerAvatar bid={bid} size={44} />
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                                                {bid.photographerName}
                                                {bid.verified && (
                                                    <span className="ml-1.5 text-[10px] font-normal text-indigo-500">
                                                        verified
                                                    </span>
                                                )}
                                            </p>
                                            {bid.createdAt && (
                                                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                                                    {fmtDate(bid.createdAt)}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <span
                                        className={`flex-shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${style}`}
                                    >
                                        {bid.status}
                                    </span>
                                </div>

                                <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    {fmtMoney(bid.price)}
                                </p>

                                {bid.proposal && (
                                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                                        {bid.proposal}
                                    </p>
                                )}

                                {bid.servicesIncluded && (
                                    <p className="mt-2 flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                                        <ListChecks size={12} className="mt-0.5 flex-shrink-0 text-slate-400 dark:text-slate-500" />
                                        <span className="line-clamp-2">{bid.servicesIncluded}</span>
                                    </p>
                                )}

                                {bid.deliveryDays && (
                                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                                        <Calendar size={12} className="text-slate-400 dark:text-slate-500" />
                                        Delivers in {bid.deliveryDays} day{bid.deliveryDays !== 1 ? "s" : ""}
                                    </p>
                                )}

                                <div className="mt-auto flex items-center justify-between pt-3">
                                    {bid.portfolioLink ? (
                                        <a
                                            href={bid.portfolioLink}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                                        >
                                            Portfolio
                                        </a>
                                    ) : (
                                        <span />
                                    )}

                                    {bid.status === "PENDING" && (
                                        <button
                                            onClick={() => handleReject(bid.id)}
                                            disabled={actingId === bid.id}
                                            className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-60"
                                        >
                                            {actingId === bid.id ? (
                                                <Loader2 size={12} className="animate-spin" />
                                            ) : (
                                                <X size={12} />
                                            )}
                                            Reject
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}