import React, { useState, useEffect, useMemo } from 'react';
import { deleteAllPins } from '../../services/pins';
import { HiOutlinePhotograph, HiOutlineHeart, HiOutlineChat, HiOutlineBan, HiOutlineCheckCircle } from 'react-icons/hi';
import { Trash2, Search } from 'lucide-react';
import { unsuspendPin } from '../../services/admin';
import SuspendPinModal from '../../components/admin/SuspendPinModel';
import { deletePin, getAllPins } from '../../services/pinFeed';
import PinViewModal from '../../components/admin/PinViewModal';
import Pagination from '../../ui/Pagination';


// ─── Stat Card ────────────────────────────────────────────────────────────────

const StatCard = ({ icon: Icon, iconColor, label, value }) => (
  <div className="bg-white rounded-xl p-4 flex-1 min-w-[120px] hover:border-slate-200 hover:shadow-sm transition-all border border-slate-200">
    <div className="flex items-center gap-2 mb-1">
      <Icon className={`w-4 h-4 ${iconColor}`} />
      <p className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase">{label}</p>
    </div>
    <p className="text-2xl font-semibold text-slate-800">
      {typeof value === 'number' ? value.toLocaleString() : value}
    </p>
  </div>
);

// ─── Pin Row ──────────────────────────────────────────────────────────────────

const PinRow = ({ pin, onSuspend, onUnsuspend, onDelete, onView }) => {
  const thumb = pin.imageUrls?.[0] || pin.imageUrl || '';
  const isSuspended = pin.suspended === true || pin.status === 'SUSPENDED';

  return (
    <div className="flex items-center gap-3 py-3 border-b border-slate-100 last:border-0">
      {thumb ? (
        <img src={thumb} alt={pin.title}
          className="w-12 h-12 rounded-lg object-cover shrink-0 bg-slate-100 cursor-pointer"
          onClick={() => onView(pin)} />
      ) : (
        <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
          <HiOutlinePhotograph className="w-5 h-5 text-slate-400" />
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 truncate cursor-pointer hover:text-sky-600 transition-colors"
          onClick={() => onView(pin)}>
          {pin.title}
        </p>
        <p className="text-xs text-slate-400">
          by {pin.authorName}
          {pin.likeCount    != null && <> · ♥ {pin.likeCount}</>}
          {pin.commentCount != null && <> · 💬 {pin.commentCount}</>}
        </p>
        {isSuspended && pin.suspensionReason && (
          <p className="text-xs text-rose-500 mt-0.5 truncate">Reason: {pin.suspensionReason}</p>
        )}
      </div>

      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0
        ${isSuspended ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
        {isSuspended
          ? <><HiOutlineBan className="w-3 h-3" /> Suspended</>
          : <><HiOutlineCheckCircle className="w-3 h-3" /> Active</>}
      </span>

      <div className="flex items-center gap-2 shrink-0">
        {isSuspended ? (
          <button onClick={() => onUnsuspend(pin.id)}
            className="text-xs px-3 py-1.5 rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50 transition-colors">
            Unsuspend
          </button>
        ) : (
          <button onClick={() => onSuspend(pin)}
            className="text-xs px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors">
            Suspend
          </button>
        )}
        <button onClick={() => onDelete(pin.id)}
          className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors">
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
};

// ─── ManagePins ───────────────────────────────────────────────────────────────

const ManagePins = () => {
  const [pins,      setPins]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [filter,    setFilter]    = useState('all');
  const [search,    setSearch]    = useState('');
  const [viewPin,   setViewPin]   = useState(null);
  const [modalPin,  setModalPin]  = useState(null);

  // ── Pagination state ────────────────────────────────────────────────────────
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize,    setPageSize]    = useState(10);

  useEffect(() => {
    let cancelled = false;

    const fetchAllPins = async () => {
      setLoading(true);
      setError('');
      try {
        let allPins = [];
        let page = 0;
        const size = 100; // fetch in bigger chunks per request
        let isLast = false;

        while (!isLast) {
          const result = await getAllPins(page, size);
          allPins = allPins.concat(result.content ?? []);
          isLast = result.last ?? true; // stop if backend doesn't tell us, to avoid infinite loop
          page += 1;
        }

        if (!cancelled) setPins(allPins);
      } catch (err) {
        if (!cancelled) setError('Failed to load pins.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAllPins();
    return () => { cancelled = true; };
  }, []);

  // Reset to page 1 whenever filter / search / pageSize changes
  useEffect(() => { setCurrentPage(1); }, [filter, search, pageSize]);

  // ── Derived stats ────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const suspended = pins.filter(p => p.suspended || p.status === 'SUSPENDED').length;
    return {
      total:    pins.length,
      active:   pins.length - suspended,
      suspended,
      likes:    pins.reduce((s, p) => s + (p.likeCount    ?? 0), 0),
      comments: pins.reduce((s, p) => s + (p.commentCount ?? 0), 0),
    };
  }, [pins]);

  // ── Filtered list (all matching pins) ────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return pins.filter(p => {
      const isSuspended = p.suspended || p.status === 'SUSPENDED';
      if (filter === 'active'    && isSuspended)  return false;
      if (filter === 'suspended' && !isSuspended) return false;
      if (q && !p.title?.toLowerCase().includes(q) &&
               !p.authorName?.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [pins, filter, search]);

  // ── Paginated slice ──────────────────────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible    = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // ── Handlers ─────────────────────────────────────────────────────────────────
  const handleSuspended = (pinId, reason) => {
    setPins(prev => prev.map(p =>
      p.id === pinId ? { ...p, suspended: true, status: 'SUSPENDED', suspendReason: reason } : p
    ));
  };

  const handleUnsuspend = async (pinId) => {
    try {
      await unsuspendPin(pinId);
      setPins(prev => prev.map(p =>
        p.id === pinId ? { ...p, suspended: false, status: 'ACTIVE', suspendReason: null } : p
      ));
    } catch { alert('Failed to unsuspend pin.'); }
  };

  const handleDelete = async (pinId) => {
    if (!window.confirm('Delete this pin permanently?')) return;
    try {
      await deletePin(pinId);
      setPins(prev => prev.filter(p => p.id !== pinId));
    } catch { alert('Failed to delete pin.'); }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm('Delete ALL pins? This cannot be undone.')) return;
    try {
      await deleteAllPins();
      setPins([]);
    } catch { alert('Failed to delete all pins.'); }
  };

  const TABS = [
    { key: 'all',       label: `All (${pins.length})` },
    { key: 'active',    label: `Active (${stats.active})` },
    { key: 'suspended', label: `Suspended (${stats.suspended})` },
  ];

  return (
    <div className="space-y-6 bg-slate-50 min-h-screen">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Manage Pins</h1>
        <p className="text-sm text-slate-500 mt-1">Monitor, suspend, and remove pins across the platform.</p>
      </div>

      {/* Overview */}
      <div className="flex flex-wrap gap-3 pb-4">
        <StatCard icon={HiOutlinePhotograph} iconColor="text-sky-500"     label="Total pins"  value={stats.total} />
        <StatCard icon={HiOutlineCheckCircle} iconColor="text-emerald-500" label="Active"      value={stats.active} />
        <StatCard icon={HiOutlineBan}         iconColor="text-rose-500"    label="Suspended"   value={stats.suspended} />
        <StatCard icon={HiOutlineHeart}       iconColor="text-pink-500"    label="Total likes" value={stats.likes} />
        <StatCard icon={HiOutlineChat}        iconColor="text-violet-500"  label="Comments"    value={stats.comments} />
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search title or author…"
              className="pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg
                         bg-white focus:outline-none focus:border-slate-400 w-52" />
          </div>
          {/* <button onClick={handleDeleteAll}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-red-600 hover:bg-red-700
                       text-white rounded-lg transition-colors">
            <Trash2 size={14} /> Delete all
          </button> */}
        </div>
        <div className="flex gap-1.5">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setFilter(t.key)}
              className={`px-3 py-1.5 text-sm rounded-lg border transition-colors
                ${filter === t.key
                  ? 'bg-slate-100 border-slate-300 text-slate-800 font-medium'
                  : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pin list */}
      <div className="bg-white border border-slate-100 rounded-2xl px-5 py-1">
        {loading && <p className="text-sm text-slate-400 py-6 text-center">Loading pins…</p>}
        {error   && <p className="text-sm text-rose-500 py-6 text-center">{error}</p>}
        {!loading && !error && visible.length === 0 && (
          <p className="text-sm text-slate-400 py-6 text-center">No pins found.</p>
        )}
        {!loading && !error && visible.map(pin => (
          <PinRow key={pin.id} pin={pin}
            onView={setViewPin}
            onSuspend={setModalPin}
            onUnsuspend={handleUnsuspend}
            onDelete={handleDelete} />
        ))}

        {/* Pagination sits inside the card, below the rows */}
        {!loading && !error && filtered.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            showPageSize
            pageSize={pageSize}
            onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1); }}
          />
        )}
      </div>

      {/* Modals */}
      {modalPin && (
        <SuspendPinModal pin={modalPin} onClose={() => setModalPin(null)} onSuspended={handleSuspended} />
      )}
      {viewPin && (
        <PinViewModal pin={viewPin} onClose={() => setViewPin(null)} />
      )}
    </div>
  );
};

export default ManagePins;