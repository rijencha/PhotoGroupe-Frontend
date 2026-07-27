import React, { useEffect, useState, useMemo } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { getAllEvents } from '../../../services/event';
import EventList from '../../../components/admin/events/eventList';
import EventBids from '../../../components/admin/events/EventBids';


const STATUS_COLORS = {
    OPEN: '#10b981',
    BOOKED: '#3b82f6',
    CANCELLED: '#f43f5e',
    COMPLETED: '#64748b',
    PENDING: '#f59e0b',
};

const StatCard = ({ label, value, accent }) => (
    <div className="flex flex-col gap-1 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <span className="text-2xl font-semibold" style={{ color: accent || '#0f172a' }}>
            {value}
        </span>
    </div>
);

export default function EventManagement() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedEventId, setSelectedEventId] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    // Pulls a wide page for overview stats. If you have more than 200 events,
    // point this at a dedicated stats endpoint instead of paging client-side.
    useEffect(() => {
        let cancelled = false;
        (async () => {
            setLoading(true);
            setError(null);
            try {
                const result = await getAllEvents({ page: 0, size: 200, sort: 'id,desc' });
                if (!cancelled) setEvents(result?.content ?? []);
            } catch (err) {
                if (!cancelled) setError(err?.message || 'Could not load overview data.');
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [refreshKey]);

    const timelineData = useMemo(() => {
        if (events.length === 0) return [];

        // Bucket events by the day they were created, then track a running
        // (cumulative) total for each status so the lines show a trend over time.
        const byDay = {};
        for (const ev of events) {
            const day = ev.createdAt ? ev.createdAt.slice(0, 10) : 'unknown';
            if (!byDay[day]) byDay[day] = { open: 0, booked: 0, cancelled: 0 };
            if (ev.status === 'OPEN') byDay[day].open += 1;
            else if (ev.status === 'BOOKED') byDay[day].booked += 1;
            else if (ev.status === 'CANCELLED') byDay[day].cancelled += 1;
        }

        const days = Object.keys(byDay).sort();
        let runningOpen = 0;
        let runningBooked = 0;
        let runningCancelled = 0;

        return days.map((day) => {
            runningOpen += byDay[day].open;
            runningBooked += byDay[day].booked;
            runningCancelled += byDay[day].cancelled;
            return {
                date: new Date(day).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                Open: runningOpen,
                Closed: runningBooked,
                Cancelled: runningCancelled,
            };
        });
    }, [events]);

    const totals = useMemo(() => {
        const open = events.filter((e) => e.status === 'OPEN').length;
        const booked = events.filter((e) => e.status === 'BOOKED').length;
        const cancelled = events.filter((e) => e.status === 'CANCELLED').length;
        const totalBids = events.reduce((sum, e) => sum + (e.bidCount || 0), 0);
        return { total: events.length, open, booked, cancelled, totalBids };
    }, [events]);

    const handleSelectEvent = (id) => {
        setSelectedEventId((prev) => (prev === id ? null : id));
    };

    return (
        <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
            <div>
                <h1 className="text-3xl font-semibold text-slate-900">Event management</h1>
                <p className="text-sm text-slate-500">
                    Overview of all event requests and their bidding activity.
                </p>
            </div>

            {error && (
                <div className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
            )}

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                <StatCard label="Total events" value={totals.total} />
                <StatCard label="Open" value={totals.open} accent={STATUS_COLORS.OPEN} />
                <StatCard label="Booked" value={totals.booked} accent={STATUS_COLORS.BOOKED} />
                <StatCard label="Cancelled" value={totals.cancelled} accent={STATUS_COLORS.CANCELLED} />
                <StatCard label="Total bids" value={totals.totalBids} />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-sm font-semibold text-slate-900">Events over time</h2>
                <div className="h-64 w-full">
                    {loading ? (
                        <div className="flex h-full items-center justify-center text-sm text-slate-400">
                            Loading chart…
                        </div>
                    ) : timelineData.length === 0 ? (
                        <div className="flex h-full items-center justify-center text-sm text-slate-400">
                            No data to show yet.
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={timelineData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} />
                                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: 8,
                                        border: '1px solid #e2e8f0',
                                        fontSize: 12,
                                    }}
                                />
                                <Legend wrapperStyle={{ fontSize: 12 }} />
                                <Line
                                    type="monotone"
                                    dataKey="Open"
                                    stroke={STATUS_COLORS.OPEN}
                                    strokeWidth={2}
                                    dot={false}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="Closed"
                                    stroke={STATUS_COLORS.BOOKED}
                                    strokeWidth={2}
                                    dot={false}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="Cancelled"
                                    stroke={STATUS_COLORS.CANCELLED}
                                    strokeWidth={2}
                                    dot={false}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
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