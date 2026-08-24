import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    Legend,
    XAxis,
    YAxis,
} from "recharts";
import { RefreshCw } from "lucide-react";

import { getAllEvents } from "../../../services/event";
import EventList from "../../../components/admin/events/eventList";
import EventBids from "../../../components/admin/events/EventBids";

const STATUS_COLORS = {
    OPEN: "#10b981",
    CLOSED: "#8B5CF6",
    CANCELLED: "#EF4444",
    COMPLETED: "#64748b",
};

const StatCard = ({ label, value, accent }) => (
    <div className="flex flex-col gap-1 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <span className="text-2xl font-semibold" style={{ color: accent || "#0f172a" }}>
            {value}
        </span>
    </div>
);

const chartTooltipStyle = {
    borderRadius: 8,
    border: "1px solid #e2e8f0",
    backgroundColor: "#ffffff",
    fontSize: 12,
};

export default function EventManagement() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedEventId, setSelectedEventId] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const [lastUpdated, setLastUpdated] = useState(null);

    useEffect(() => {
        let cancelled = false;

        const loadEvents = async () => {
            setLoading(true);
            setError(null);

            try {
                const result = await getAllEvents({ page: 0, size: 200, sort: "id,desc" });
                if (cancelled) return;

                const nextEvents = result?.content ?? [];
                setEvents(nextEvents);
                setLastUpdated(new Date());

                // If the currently selected event no longer exists in the
                // refreshed data (deleted, or fell outside the page window),
                // clear the selection instead of leaving EventBids pointed
                // at a stale/nonexistent id.
                setSelectedEventId((prevId) =>
                    prevId != null && !nextEvents.some((e) => e.id === prevId) ? null : prevId
                );
            } catch (err) {
                if (!cancelled) {
                    setError(err?.message || "Could not load event overview data.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        loadEvents();
        return () => {
            cancelled = true;
        };
    }, [refreshKey]);

    const handleRefresh = useCallback(() => {
        setRefreshKey((k) => k + 1);
    }, []);

    // Single pass instead of five separate .filter() calls.
    const totals = useMemo(() => {
        const counts = { OPEN: 0, BOOKED: 0, CANCELLED: 0, COMPLETED: 0, PENDING: 0 };
        let totalBids = 0;

        for (const event of events) {
            if (counts[event.status] !== undefined) counts[event.status] += 1;
            totalBids += Number(event.bidCount) || 0;
        }

        return {
            total: events.length,
            open: counts.OPEN,
            booked: counts.BOOKED,
            cancelled: counts.CANCELLED,
            completed: counts.COMPLETED,
            pending: counts.PENDING,
            totalBids,
        };
    }, [events]);

    const eventsOverTime = useMemo(() => {
        if (!events.length) return [];

        const byDay = {};
        events.forEach((event) => {
            if (!event.createdAt) return;
            const date = event.createdAt.slice(0, 10);
            byDay[date] = (byDay[date] || 0) + 1;
        });

        return Object.entries(byDay)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([date, count]) => ({
                date: new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                }),
                events: count,
            }));
    }, [events]);

    const statusData = useMemo(() => {
        const counts = { OPEN: 0, CLOSED: 0, CANCELLED: 0 };
        events.forEach((event) => {
            if (counts[event.status] !== undefined) counts[event.status] += 1;
        });
        return Object.entries(counts)
            .filter(([, value]) => value > 0)
            .map(([status, value]) => ({ status, value }));
    }, [events]);

    const bidDistribution = useMemo(() => {
        if (!events.length) return [];
        return events
            .filter((event) => Number(event.bidCount) > 0)
            .sort((a, b) => Number(b.bidCount || 0) - Number(a.bidCount || 0))
            .slice(0, 10)
            .map((event) => ({
                event: `Event #${event.id}`,
                bids: Number(event.bidCount) || 0,
            }));
    }, [events]);

    const handleSelectEvent = (id) => {
        setSelectedEventId((prevId) => (prevId === id ? null : id));
    };

    return (
        <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-semibold text-slate-900">Event management</h1>
                    <p className="text-sm text-slate-500">
                        Overview of all event requests and their bidding activity.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {lastUpdated && !loading && (
                        <span className="text-xs text-slate-400">
                            Updated {lastUpdated.toLocaleTimeString()}
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={loading}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
                        Refresh
                    </button>
                </div>
            </div>

            {error && (
                <div className="flex items-center justify-between gap-3 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={handleRefresh}
                        className="shrink-0 font-medium underline underline-offset-2"
                    >
                        Try again
                    </button>
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                <StatCard label="Total events" value={loading ? "—" : totals.total} />
                <StatCard label="Open" value={loading ? "—" : totals.open} accent={STATUS_COLORS.OPEN} />
                <StatCard label="Booked" value={loading ? "—" : totals.booked} accent={STATUS_COLORS.BOOKED} />
                <StatCard label="Pending" value={loading ? "—" : totals.pending} accent={STATUS_COLORS.PENDING} />
                <StatCard label="Cancelled" value={loading ? "—" : totals.cancelled} accent={STATUS_COLORS.CANCELLED} />
                <StatCard label="Total bids" value={loading ? "—" : totals.totalBids} />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
                    <div className="mb-5">
                        <h2 className="text-sm font-semibold text-slate-900">Events created over time</h2>
                        <p className="mt-1 text-xs text-slate-500">Number of events created on each day.</p>
                    </div>
                    <div className="h-72 w-full">
                        {loading ? (
                            <div className="flex h-full items-center justify-center text-sm text-slate-400">
                                Loading chart…
                            </div>
                        ) : eventsOverTime.length === 0 ? (
                            <div className="flex h-full items-center justify-center text-sm text-slate-400">
                                No event creation data available.
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={eventsOverTime} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#64748b" }} tickLine={false} axisLine={false} />
                                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} tickLine={false} axisLine={false} />
                                    <Tooltip contentStyle={chartTooltipStyle} formatter={(value) => [value, "Events"]} />
                                    <Line
                                        type="monotone"
                                        dataKey="events"
                                        stroke="#3b82f6"
                                        strokeWidth={3}
                                        dot={{ r: 3, fill: "#3b82f6" }}
                                        activeDot={{ r: 6 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="mb-5">
                        <h2 className="text-sm font-semibold text-slate-900">Current event status</h2>
                        <p className="mt-1 text-xs text-slate-500">Current status of all loaded events.</p>
                    </div>
                    <div className="h-72 w-full">
                        {loading ? (
                            <div className="flex h-full items-center justify-center text-sm text-slate-400">
                                Loading chart…
                            </div>
                        ) : statusData.length === 0 ? (
                            <div className="flex h-full items-center justify-center text-sm text-slate-400">
                                No status data available.
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        dataKey="value"
                                        nameKey="status"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={90}
                                        paddingAngle={2}
                                    >
                                        {statusData.map((entry) => (
                                            <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={chartTooltipStyle}
                                        formatter={(value, name) => [value, name]}
                                    />
                                    <Legend
                                        verticalAlign="bottom"
                                        height={36}
                                        wrapperStyle={{ fontSize: 12 }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="mb-5">
                        <h2 className="text-sm font-semibold text-slate-900">Bids by event</h2>
                        <p className="mt-1 text-xs text-slate-500">Top events by their current number of bids.</p>
                    </div>
                    <div className="h-72 w-full">
                        {loading ? (
                            <div className="flex h-full items-center justify-center text-sm text-slate-400">
                                Loading chart…
                            </div>
                        ) : bidDistribution.length === 0 ? (
                            <div className="flex h-full items-center justify-center text-sm text-slate-400">
                                No bids available yet.
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={bidDistribution} layout="vertical" margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} tickLine={false} axisLine={false} />
                                    <YAxis type="category" dataKey="event" width={75} tick={{ fontSize: 11, fill: "#64748b" }} tickLine={false} axisLine={false} />
                                    <Tooltip contentStyle={chartTooltipStyle} formatter={(value) => [value, "Bids"]} />
                                    <Bar dataKey="bids" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
                <div className="max-h-[calc(100vh-8rem)] overflow-y-auto scrollbar-hide pr-1 -mr-1 scroll-smooth">
                    <EventList
                        selectedEventId={selectedEventId}
                        onSelectEvent={handleSelectEvent}
                        refreshKey={refreshKey}
                    />
                </div>
                <div className="lg:sticky lg:top-6 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto scrollbar-hide">
                    <EventBids eventId={selectedEventId} />
                </div>
            </div>
        </div>
    );
}