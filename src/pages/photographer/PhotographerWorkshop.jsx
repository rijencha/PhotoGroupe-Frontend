import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar, Users, CheckCircle2, Wallet, Clock3, Plus,
} from "lucide-react";
import { deleteWorkshop, getMyWorkshops, getWorkshopEarnings, updateWorkshopStatus } from "../../services/workshopService";
import PhotographerWorkshopCard from "../../components/photographer/events/PhotographerWorkshopCard";
import WorkshopFormModal from "../../components/photographer/events/WorkshopFormModal";
import { ToastContainer } from "../../ui/Toast";


const StatCard = ({ icon: Icon, iconBg, iconColor, label, value, sub }) => (
  <div className="bg-white dark:bg-neutral-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-3 hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-sm transition-all">
    <div className="flex-1 min-w-0">
      <p className="text-[11px] font-semibold tracking-widest text-slate-400 dark:text-slate-100 uppercase mb-1.5">{label}</p>
      <p className="text-2xl font-semibold text-slate-800 dark:text-white leading-tight mb-1">{value}</p>
      {sub && <p className="text-xs text-slate-400 dark:text-slate-500">{sub}</p>}
    </div>
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg} dark:bg-slate-800`}>
      <Icon className={`w-5 h-5 ${iconColor}`} />
    </div>
  </div>
);

const StatCardSkeleton = () => (
  <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-3">
    <div className="flex-1 min-w-0 space-y-2">
      <div className="h-3 w-20 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
      <div className="h-8 w-16 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
      <div className="h-3 w-24 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
    </div>
    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse flex-shrink-0" />
  </div>
);

const WorkshopCardSkeleton = () => (
  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
    <div className="h-44 bg-slate-100 animate-pulse" />
    <div className="p-4 space-y-2">
      <div className="h-4 w-3/4 bg-slate-100 animate-pulse rounded" />
      <div className="h-3 w-1/2 bg-slate-100 animate-pulse rounded" />
      <div className="h-3 w-1/3 bg-slate-100 animate-pulse rounded" />
    </div>
  </div>
);

const PhotographerWorkshop = () => {
  const navigate = useNavigate();
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingWorkshop, setEditingWorkshop] = useState(null);
  const [totalEarnings, setTotalEarnings] = useState(0);

  const showToast = (toast) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, ...toast }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  };
  const dismissToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const loadWorkshops = () => {
      setLoading(true);
      setError(null);
      Promise.all([
          getMyWorkshops(),
          getWorkshopEarnings().catch(() => 0),
      ])
          .then(([workshopsData, earnings]) => {
              setWorkshops(Array.isArray(workshopsData) ? workshopsData : workshopsData?.content ?? []);
              setTotalEarnings(earnings ?? 0);
          })
          .catch((err) => {
              console.error(err);
              setError(err.message || "Failed to load your workshops");
          })
          .finally(() => setLoading(false));
  };

  useEffect(() => {
      loadWorkshops();
  }, []);

  const now = new Date();
  const endedWorkshops = workshops.filter((w) => new Date(w.workshopDate) < now);
  const upcomingWorkshops = workshops.filter((w) => new Date(w.workshopDate) >= now);

  const sortedWorkshops = [...workshops].sort(
    (a, b) => new Date(b.workshopDate) - new Date(a.workshopDate)
  );

  const totalParticipants = workshops.reduce(
    (sum, w) => sum + (w.registeredCount ?? Math.max((w.totalSeats ?? 0) - (w.seatsAvailable ?? 0), 0)),
    0
  );

  const pendingPayment = workshops.reduce((sum, w) => sum + (w.pendingPayout ?? 0), 0);

  const stats = [
    { icon: Calendar, iconBg: "bg-sky-50", iconColor: "text-sky-600", label: "Total Workshops", value: workshops.length, sub: `${upcomingWorkshops.length} upcoming` },
    { icon: Users, iconBg: "bg-violet-50", iconColor: "text-violet-600", label: "Total Participants", value: totalParticipants, sub: "Across all workshops" },
    { icon: CheckCircle2, iconBg: "bg-emerald-50", iconColor: "text-emerald-600", label: "Ended Workshops", value: endedWorkshops.length, sub: "Completed sessions" },
    { icon: Wallet, iconBg: "bg-amber-50", iconColor: "text-amber-600", label: "Total Earnings", value: `NPR ${totalEarnings.toLocaleString()}`, sub: "After commission" },
    { icon: Clock3, iconBg: "bg-rose-50", iconColor: "text-rose-500", label: "Pending Payment", value: `NPR ${pendingPayment.toLocaleString()}`, sub: "Awaiting payout" },
  ];

  const handleEdit = (workshop) => {
    setEditingWorkshop(workshop);
    setFormOpen(true);
  };

  const handleCreate = () => {
    setEditingWorkshop(null);
    setFormOpen(true);
  };

  const handleDelete = async (workshop) => {
    if (!window.confirm(`Delete "${workshop.title}"? This can't be undone.`)) return;
    try {
      await deleteWorkshop(workshop.id);
      setWorkshops((prev) => prev.filter((w) => w.id !== workshop.id));
      showToast({ type: "success", title: "Workshop deleted", message: workshop.title });
    } catch (err) {
      console.error(err);
      showToast({ type: "error", title: "Couldn't delete workshop", message: err.message });
    }
  };

  const handleToggleStatus = async (workshop, status) => {
    try {
      const updated = await updateWorkshopStatus(workshop.id, status);
      setWorkshops((prev) => prev.map((w) => (w.id === workshop.id ? { ...w, ...updated } : w)));
      showToast({ type: "success", title: "Status updated", message: `${workshop.title} is now ${status}` });
    } catch (err) {
      console.error(err);
      showToast({ type: "error", title: "Couldn't update status", message: err.message });
    }
  };

  const handleFormSaved = (savedWorkshop) => {
    setWorkshops((prev) => {
      const exists = prev.some((w) => w.id === savedWorkshop.id);
      return exists
        ? prev.map((w) => (w.id === savedWorkshop.id ? savedWorkshop : w))
        : [savedWorkshop, ...prev];
    });
    setFormOpen(false);
    showToast({
      type: "success",
      title: editingWorkshop ? "Workshop updated" : "Workshop created",
      message: savedWorkshop.title,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800 dark:text-white">
            My Workshops
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage sessions, track participants, and payouts.
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-xl hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 transition-colors"
        >
          <Plus className="w-4 h-4" /> New Workshop
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <StatCardSkeleton key={i} />)
          : stats.map((s, i) => <StatCard key={i} {...s} />)}
      </div>

      {error ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center">
          <p className="text-sm text-red-500 mb-3">{error}</p>
          <button onClick={loadWorkshops} className="text-sky-500 dark:text-sky-400 text-sm hover:underline">
            Try again
          </button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <WorkshopCardSkeleton key={i} />)}
        </div>
      ) : workshops.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl py-16 text-center">
          <p className="text-sm text-slate-400 dark:text-slate-500 mb-3">
            You haven't created any workshops yet.
          </p>
          <button
            onClick={handleCreate}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-xl hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 transition-colors"
          >
            <Plus className="w-4 h-4" /> Create your first workshop
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedWorkshops.map((workshop) => (
            <PhotographerWorkshopCard
              key={workshop.id}
              workshop={workshop}
              onViewParticipants={() => navigate(`/photographer/workshops/${workshop.id}/participants`)}
              onEdit={() => handleEdit(workshop)}
              onDelete={() => handleDelete(workshop)}
              onToggleStatus={handleToggleStatus}
            />
          ))}
        </div>
      )}

      {formOpen && (
        <WorkshopFormModal
          workshop={editingWorkshop}
          onClose={() => setFormOpen(false)}
          onSaved={handleFormSaved}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export default PhotographerWorkshop;