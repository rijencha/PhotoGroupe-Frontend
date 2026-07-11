import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import EventCard from "./EventCard";
import EventCreate from "./EventCreate";
import { getOpenEvents } from "../../../services/event";


const EventGrid = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchEvents = useCallback(async (p = 0) => {
    setLoading(true);
    try {
      const data = await getOpenEvents({ page: p, size: 8, sort: "id,desc" });
      const list = Array.isArray(data) ? data : (data?.content ?? []);
      setEvents(list);
      setTotalPages(data?.totalPages ?? 1);
      setPage(p);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEvents(0); }, [fetchEvents]);

  const handleCreated = () => fetchEvents(0);

  return (
    <section id="events" className="bg-slate-50 dark:bg-black">
      <div className="container mx-auto">

        {/* Header — mirrors PhotographersSection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12 relative text-center"
        >
          <div>
            <h2 className="mb-3 text-4xl font-extrabold text-slate-800 dark:text-slate-100 md:text-5xl">
              Open <span className="text-sky-500 dark:text-sky-400">Events</span>
            </h2>
            <p className="text-lg text-slate-500 dark:text-slate-400">
              Browse client event requests and find your next shoot
            </p>
          </div>

          {/* Post event button — top right */}
          <button
            onClick={() => setShowCreate(true)}
            className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-1.5
                       text-sky-500 dark:text-sky-400 hover:text-sky-600 dark:hover:text-sky-300 font-medium transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Post Event
          </button>
        </motion.div>

        {/* Grid */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black overflow-hidden animate-pulse">
                <div className="h-1.5 bg-slate-200 dark:bg-slate-800" />
                <div className="p-4 flex flex-col gap-3">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-5/6" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-slate-400 dark:text-slate-500 mb-4">No open events right now.</p>
            <button
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-500 dark:bg-sky-600 text-white text-sm hover:bg-sky-600 dark:hover:bg-sky-500 transition"
            >
              <Plus className="w-4 h-4" />
              Be the first to post
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {events.map((event, index) => (
              <EventCard
                key={event.id}
                event={event}
                index={index}
                onClick={(e) => navigate(`/events/${e.id}`)}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              disabled={page === 0}
              onClick={() => fetchEvents(page - 1)}
              className="px-4 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300
                         hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              ← Prev
            </button>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Page {page + 1} of {totalPages}
            </span>
            <button
              disabled={page + 1 >= totalPages}
              onClick={() => fetchEvents(page + 1)}
              className="px-4 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300
                         hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              Next →
            </button>
          </div>
        )}
      </div>

      {showCreate && (
        <EventCreate
          onClose={() => setShowCreate(false)}
          onCreated={handleCreated}
        />
      )}
    </section>
  );
};

export default EventGrid;