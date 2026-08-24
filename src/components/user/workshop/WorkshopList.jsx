import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

import WorkshopCard from "../../photographer/events/WorkshopCard";
import { getWorkshops } from "../../../services/workshopService";


const WorkshopList = () => {
  const navigate = useNavigate();

  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getWorkshops(page, 12, 'workshopDate')
      .then((data) => {
        if (cancelled) return;
        setWorkshops(data.content ?? []);
        setTotalPages(data.totalPages ?? 0);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error(err);
        setError(err.message || 'Failed to load workshops');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [page]);

  const now = new Date();
  const upcomingWorkshops = workshops.filter(
    (w) => !w.workshopDate || new Date(w.workshopDate) >= now
  );

  return (
    <div>
      <div className="container mx-auto px-4 md:px-6 py-8">

        {/* Back */}
        {/* <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-sky-500 text-sm mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button> */}

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="text-center">
            <h1 className="mb-3 text-3xl font-extrabold text-slate-800 dark:text-slate-100 sm:text-4xl md:text-5xl">
              Photography <span className="text-sky-500 dark:text-sky-400">Workshops</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base">
              Learn from professional photographers through hands-on sessions
            </p>
          </div>
          {!loading && !error && (
            <p className="text-sm text-slate-400 dark:text-slate-500 mt-4 text-center">
              {upcomingWorkshops.length} workshop{upcomingWorkshops.length !== 1 ? "s" : ""} available
            </p>
          )}
        </motion.div>

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black overflow-hidden animate-pulse">
                <div className="h-44 bg-slate-100 dark:bg-slate-800" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-1/2" />
                  <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="py-20 text-center text-red-500 dark:text-red-400">{error}</div>
        )}

        {/* Empty */}
        {!loading && !error && upcomingWorkshops.length === 0 && (
          <div className="py-20 text-center text-slate-400 dark:text-slate-500">
            No workshops available right now.
          </div>
        )}

        {/* Grid */}
        {!loading && !error && upcomingWorkshops.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {upcomingWorkshops.map((workshop, index) => (
                <motion.div
                  key={workshop.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.07 }}
                >
                  <WorkshopCard workshop={workshop} />
                </motion.div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-wrap justify-center items-center gap-4 mt-10">
                <button
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="px-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:border-sky-400 dark:hover:border-sky-500 transition"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                  className="px-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:border-sky-400 dark:hover:border-sky-500 transition"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default WorkshopList;