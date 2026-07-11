import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
    HiOutlineArrowLeft,
    HiOutlinePhotograph,
    HiOutlineSearch,
    HiOutlineTrash,
    HiOutlineBan,
    HiOutlineEye,
    HiOutlineChevronLeft,
    HiOutlineChevronRight,
    HiOutlineExclamationCircle,
    HiOutlineCheckCircle,
    HiOutlineX,
} from 'react-icons/hi';

import { deletePin, getPinsByAuthorId } from '../../services/pinFeed';
import { suspendPin, unsuspendPin } from '../../services/admin';
import SuspendPinModal from '../../components/admin/SuspendPinModel';

const PAGE_SIZE = 20;

// ─── Confirm Modal ────────────────────────────────────────────────────────────
const ConfirmModal = ({ action, pin, onConfirm, onCancel }) => {
    const [reason, setReason] = useState('');
    if (!pin) return null;
    const isSuspend = action === 'suspend';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={onCancel}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4"
                onClick={e => e.stopPropagation()}>
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isSuspend ? 'bg-amber-50' : 'bg-rose-50'}`}>
                        {isSuspend
                            ? <HiOutlineBan className="w-5 h-5 text-amber-500" />
                            : <HiOutlineTrash className="w-5 h-5 text-rose-500" />
                        }
                    </div>
                    <div>
                        <p className="font-semibold text-slate-800">
                            {isSuspend ? 'Suspend Pin' : 'Delete Pin'}
                        </p>
                        <p className="text-xs text-slate-400 truncate max-w-[200px]">{pin.title || 'Untitled'}</p>
                    </div>
                    <button onClick={onCancel} className="ml-auto p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
                        <HiOutlineX className="w-4 h-4" />
                    </button>
                </div>

                {isSuspend && (
                    <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Reason (optional)</label>
                        <input
                            value={reason}
                            onChange={e => setReason(e.target.value)}
                            placeholder="e.g. Violates community guidelines"
                            className="mt-1 w-full text-sm px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-200"
                        />
                    </div>
                )}

                <p className="text-sm text-slate-500">
                    {isSuspend
                        ? 'This pin will be hidden from all users until unsuspended.'
                        : 'This action is permanent and cannot be undone.'}
                </p>

                <div className="flex gap-3">
                    <button onClick={onCancel}
                        className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all">
                        Cancel
                    </button>
                    <button onClick={() => onConfirm(reason)}
                        className={`flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all ${
                            isSuspend
                                ? 'bg-amber-500 hover:bg-amber-600'
                                : 'bg-rose-500 hover:bg-rose-600'
                        }`}>
                        {isSuspend ? 'Suspend' : 'Delete'}
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Pin Card ─────────────────────────────────────────────────────────────────
const PinCard = ({ pin, onSuspend, onDelete, onPreview }) => (
    <div className={`group relative break-inside-avoid mb-3 rounded-xl overflow-hidden shadow-sm border ${
        pin.suspended ? 'border-amber-200 ring-1 ring-amber-100' : 'border-slate-100'
    }`}>
        <div className="relative">
            <img
                src={pin.imageUrl}
                alt={pin.title}
                className={`w-full object-cover ${pin.suspended ? 'opacity-50 grayscale' : ''}`}
            />

            {/* Suspended badge */}
            {pin.suspended && (
                <div className="absolute top-2 left-2 flex items-center gap-1 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    <HiOutlineBan className="w-3 h-3" /> Suspended
                </div>
            )}

            {/* Hover actions */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-200 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                <button onClick={() => onPreview(pin)} title="Preview"
                    className="p-2 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/40 text-white transition-all">
                    <HiOutlineEye className="w-4 h-4" />
                </button>
                <button onClick={() => onSuspend(pin)} title={pin.suspended ? 'Unsuspend' : 'Suspend'}
                    className="p-2 rounded-full bg-amber-500/80 hover:bg-amber-600 text-white transition-all">
                    <HiOutlineBan className="w-4 h-4" />
                </button>
                <button onClick={() => onDelete(pin)} title="Delete"
                    className="p-2 rounded-full bg-rose-500/80 hover:bg-rose-600 text-white transition-all">
                    <HiOutlineTrash className="w-4 h-4" />
                </button>
            </div>
        </div>

        {/* Footer */}
        <div className="bg-white px-3 py-2">
            <p className="text-xs font-semibold text-slate-700 truncate">{pin.title || 'Untitled'}</p>
            <div className="flex items-center justify-between mt-0.5 text-[10px] text-slate-400">
                <span>{pin.likeCount ?? 0} likes · {pin.commentCount ?? 0} comments</span>
                {pin.category && <span className="bg-slate-50 px-1.5 py-0.5 rounded-full">{pin.category}</span>}
            </div>
        </div>
    </div>
);

// ─── Preview Modal ────────────────────────────────────────────────────────────
const PreviewModal = ({ pin, onClose }) => {
    if (!pin) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
                onClick={e => e.stopPropagation()}>
                <img src={pin.imageUrl} alt={pin.title} className="w-full max-h-[60vh] object-contain bg-slate-50" />
                <div className="p-4 space-y-1">
                    <div className="flex items-start justify-between">
                        <p className="font-semibold text-slate-800">{pin.title || 'Untitled'}</p>
                        <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400">
                            <HiOutlineX className="w-4 h-4" />
                        </button>
                    </div>
                    {pin.description && <p className="text-sm text-slate-500">{pin.description}</p>}
                    <div className="flex items-center gap-3 pt-1 text-xs text-slate-400">
                        <span>{pin.likeCount ?? 0} likes</span>
                        <span>{pin.commentCount ?? 0} comments</span>
                        {pin.suspended && (
                            <span className="flex items-center gap-1 text-amber-500 font-semibold">
                                <HiOutlineBan className="w-3 h-3" /> Suspended
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// ─── Main ─────────────────────────────────────────────────────────────────────
const PhotographerPins = () => {
    const { photographerId  } = useParams();
    const navigate = useNavigate();
     const location = useLocation();

    const isUserContext = location.pathname.startsWith('/admin/users/');

    const [pins, setPins]           = useState([]);
    const [loading, setLoading]     = useState(true);
    const [error, setError]         = useState('');
    const [search, setSearch]       = useState('');
    const [filter, setFilter]       = useState('ALL'); // ALL | ACTIVE | SUSPENDED
    const [page, setPage]           = useState(0);
    const [confirm, setConfirm]     = useState(null); // { action: 'suspend'|'delete', pin }
    const [preview, setPreview]     = useState(null);
    const [toast, setToast]         = useState('');
    const [suspendTarget, setSuspendTarget] = useState(null); // replaces confirm for suspend

    useEffect(() => {
        const load = async () => {
            try {
                const data = await getPinsByAuthorId(photographerId );
                setPins(data);
            } catch {
                setError('Failed to load pins.');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [photographerId ]);

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(''), 3000);
    };

    const handleSuspendConfirm = async (reason) => {
        const { pin } = confirm;
        setConfirm(null);
        try {
            if (pin.suspended) {
                // unsuspend — just toggle locally; wire up unsuspend endpoint if you have one
                setPins(prev => prev.map(p => p.id === pin.id ? { ...p, suspended: false } : p));
                showToast('Pin unsuspended.');
            } else {
                await suspendPin(pin.id, reason);
                setPins(prev => prev.map(p => p.id === pin.id ? { ...p, suspended: true, suspensionReason: reason } : p));
                showToast('Pin suspended.');
            }
        } catch {
            showToast('Action failed.');
        }
    };

    const handleUnsuspend = async (pin) => {
        try {
            await unsuspendPin(pin.id);
            setPins(prev => prev.map(p => p.id === pin.id ? { ...p, suspended: false } : p));
            showToast('Pin unsuspended.');
        } catch {
            showToast('Failed to unsuspend pin.');
        }
    };

    const handleDeleteConfirm = async () => {
        const { pin } = confirm;
        setConfirm(null);
        try {
            await deletePin(pin.id); // ✅ use pin.id
            setPins(prev => prev.filter(p => p.id !== pin.id));
            showToast('Pin deleted.');
        } catch {
            showToast('Delete failed.');
        }
    };


    const filtered = pins.filter(p => {
        const matchFilter =
            filter === 'ALL' ||
            (filter === 'ACTIVE'    && !p.suspended) ||
            (filter === 'SUSPENDED' &&  p.suspended);
        const q = search.toLowerCase();
        const matchSearch = !q || p.title?.toLowerCase().includes(q) || p.tags?.toLowerCase().includes(q);
        return matchFilter && matchSearch;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated  = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

    const counts = {
        ALL:       pins.length,
        ACTIVE:    pins.filter(p => !p.suspended).length,
        SUSPENDED: pins.filter(p =>  p.suspended).length,
    };

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex items-center gap-3">
                <button onClick={() => navigate(-1)}
                    className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-all">
                    <HiOutlineArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        {isUserContext ? 'User Pins' : 'Photographer Pins'}
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        {isUserContext
                            ? "Manage and moderate this user's uploads."
                            : "Manage and moderate this photographer's uploads."}
                    </p>
                </div>
            </div>

            {error && (
                <div className="px-4 py-3 bg-rose-50 border border-rose-100 rounded-xl text-sm text-rose-600">{error}</div>
            )}

            {/* Stats */}
            <div className="flex flex-wrap gap-3">
                {[
                    { label: 'Total',     value: counts.ALL,       color: 'text-sky-500' },
                    { label: 'Active',    value: counts.ACTIVE,    color: 'text-emerald-500' },
                    { label: 'Suspended', value: counts.SUSPENDED, color: 'text-amber-500' },
                ].map(({ label, value, color }) => (
                    <div key={label} className="bg-white rounded-xl p-4 flex-1 min-w-[100px] shadow-sm border border-slate-100">
                        <p className={`text-[11px] font-semibold tracking-widest uppercase ${color}`}>{label}</p>
                        {loading
                            ? <div className="h-7 w-12 bg-slate-100 animate-pulse rounded-md mt-1" />
                            : <p className="text-2xl font-semibold text-slate-800 mt-0.5">{value}</p>
                        }
                    </div>
                ))}
            </div>

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1">
                    {['ALL', 'ACTIVE', 'SUSPENDED'].map(f => (
                        <button key={f} onClick={() => { setFilter(f); setPage(0); }}
                            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl transition-all ${
                                filter === f
                                    ? 'bg-slate-800 text-white shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                            }`}>
                            {f.charAt(0) + f.slice(1).toLowerCase()}
                            <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${filter === f ? 'bg-white/20' : 'bg-slate-100 text-slate-500'}`}>
                                {counts[f]}
                            </span>
                        </button>
                    ))}
                </div>
                <div className="relative">
                    <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        value={search}
                        onChange={e => { setSearch(e.target.value); setPage(0); }}
                        placeholder="Search by title or tag..."
                        className="pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 w-56"
                    />
                </div>
            </div>

            {/* Grid */}
            {loading ? (
                <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-3">
                    {[...Array(10)].map((_, i) => (
                        <div key={i} className="mb-3 break-inside-avoid rounded-xl overflow-hidden bg-slate-100 animate-pulse"
                            style={{ height: `${160 + (i % 3) * 60}px` }} />
                    ))}
                </div>
            ) : paginated.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 gap-3">
                    <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center">
                        <HiOutlinePhotograph className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-slate-400 text-sm">No pins found.</p>
                </div>
            ) : (
                <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-3">
                    {paginated.map(pin => (
                        <PinCard
                            key={pin.id}
                            pin={pin}
                            onSuspend={p => p.suspended
                                ? handleUnsuspend(p)           // already suspended → toggle directly
                                : setSuspendTarget(p)          // not suspended → open modal
                            }
                            onDelete={p => setConfirm({ action: 'delete',  pin: p })}
                            onPreview={setPreview}
                        />
                    ))}
                </div>
            )}

            {/* Pagination */}
            {!loading && filtered.length > PAGE_SIZE && (
                <div className="flex items-center justify-between px-1 py-2">
                    <p className="text-xs text-slate-400">
                        Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}
                    </p>
                    <div className="flex items-center gap-1">
                        <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed">
                            <HiOutlineChevronLeft className="w-4 h-4" />
                        </button>
                        {[...Array(totalPages)].map((_, i) => (
                            <button key={i} onClick={() => setPage(i)}
                                className={`w-7 h-7 rounded-lg text-xs font-medium transition-all ${
                                    i === page ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-100'
                                }`}>
                                {i + 1}
                            </button>
                        ))}
                        <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed">
                            <HiOutlineChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* Confirm Modal */}
            {confirm?.action === 'delete' && (
                <ConfirmModal
                    action="delete"
                    pin={confirm.pin}
                    onConfirm={handleDeleteConfirm}
                    onCancel={() => setConfirm(null)}
                />
            )}

            {suspendTarget && (
                <SuspendPinModal
                    pin={suspendTarget}
                    onClose={() => setSuspendTarget(null)}
                    onSuspended={(pinId, reason) => {
                        setPins(prev => prev.map(p =>
                            p.id === pinId ? { ...p, suspended: true, suspensionReason: reason } : p
                        ));
                        showToast('Pin suspended.');
                    }}
                />
            )}

            {/* Preview Modal */}
            <PreviewModal pin={preview} onClose={() => setPreview(null)} />

            {/* Toast */}
            {toast && (
                <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-slate-800 text-white text-sm px-4 py-3 rounded-xl shadow-lg">
                    <HiOutlineCheckCircle className="w-4 h-4 text-emerald-400" />
                    {toast}
                </div>
            )}
            
        </div>
    );
};

export default PhotographerPins;