import React, { useState, useEffect } from 'react';
import {
    HiOutlineTrash,
    HiOutlineExternalLink,
    HiOutlineExclamationCircle,
    HiOutlineCheckCircle,
    HiOutlineChevronLeft,
    HiOutlineChevronRight,
    HiOutlinePhotograph,
    HiOutlineX,
} from 'react-icons/hi';
import { getAllBanners, removeBanner } from '../../../services/adsAdminService';

const money = (n) => `Rs ${(n ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

// ─── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
    const map = {
        ACTIVE:          'bg-emerald-50 text-emerald-700 border-emerald-100',
        PENDING_REVIEW:  'bg-amber-50   text-amber-700   border-amber-100',
        REJECTED:        'bg-rose-50    text-rose-600    border-rose-100',
        CANCELLED:       'bg-slate-100  text-slate-500   border-slate-200',
        EXPIRED:         'bg-slate-100  text-slate-500   border-slate-200',
    };
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${map[status] ?? 'bg-slate-50 text-slate-600 border-slate-100'}`}>
            {status?.replace('_', ' ')}
        </span>
    );
};

// ─── Remove Modal ─────────────────────────────────────────────────────────────
const RemoveModal = ({ banner, onClose, onConfirm }) => {
    const [reason, setReason] = useState('');
    if (!banner) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center">
                            <HiOutlineTrash className="w-5 h-5 text-rose-500" />
                        </div>
                        <div>
                            <p className="font-semibold text-slate-800">Remove Banner</p>
                            <p className="text-xs text-slate-400 truncate max-w-[180px]">{banner.title}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-all">
                        <HiOutlineX className="w-5 h-5" />
                    </button>
                </div>
                <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Reason</label>
                    <input
                        value={reason}
                        onChange={e => setReason(e.target.value)}
                        placeholder="e.g. Policy violation"
                        className="mt-1 w-full text-sm px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200"
                    />
                </div>
                <p className="text-sm text-slate-500">
                    The advertiser will be notified with this reason. This will take the banner offline immediately.
                </p>
                <div className="flex gap-3">
                    <button onClick={onClose}
                        className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all">
                        Cancel
                    </button>
                    <button onClick={() => onConfirm(reason)}
                        className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold transition-all">
                        Remove
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const PAGE_SIZE = 20;

const BannerList = ({ onAction, onPreview }) => {
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [removeTarget, setRemoveTarget] = useState(null);
    const [actingId, setActingId] = useState(null);
    const [toast, setToast] = useState('');

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(''), 3000);
    };

    const load = async (pageNum = 0) => {
        setLoading(true);
        try {
            const data = await getAllBanners(pageNum, PAGE_SIZE);
            setBanners(data.content ?? data ?? []);
            setTotalPages(data.totalPages ?? 1);
        } catch {
            setError('Failed to load banners.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(page); }, [page]);

    const handleRemoveConfirm = async (reason) => {
        const banner = removeTarget;
        setRemoveTarget(null);
        setActingId(banner.id);
        try {
            const updated = await removeBanner(banner.id, reason);
            setBanners(prev => prev.map(b => b.id === banner.id ? { ...b, status: updated.status ?? 'CANCELLED' } : b));
            showToast('Banner removed and advertiser notified.');
            onAction?.();
        } catch {
            setError('Failed to remove banner.');
        } finally {
            setActingId(null);
        }
    };

    return (
        <div className="space-y-6">

            {/* Heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">All Banners</h1>
                <p className="mt-1 text-sm text-slate-500">
                    View and manage all banner ads across the platform.
                </p>
            </div>

            {error && (
                <div className="flex items-center gap-2 px-4 py-3 bg-rose-50 border border-rose-100 rounded-xl text-sm text-rose-600">
                    <HiOutlineExclamationCircle className="w-4 h-4 shrink-0" />
                    {error}
                </div>
            )}

            {/* Table card */}
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-3 border-b border-slate-50">
                    <h2 className="text-sm font-semibold text-slate-700">
                        Banners <span className="text-slate-400 font-normal">({banners.length})</span>
                    </h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase border-b border-slate-50">
                                <th className="px-4 py-3 text-left">Banner</th>
                                <th className="px-4 py-3 text-left hidden md:table-cell">Advertiser</th>
                                <th className="px-4 py-3 text-left hidden md:table-cell">Slot</th>
                                <th className="px-4 py-3 text-left">Status</th>
                                <th className="px-4 py-3 text-left hidden lg:table-cell">Amount</th>
                                <th className="px-4 py-3 text-left hidden lg:table-cell">Ends</th>
                                <th className="px-4 py-3 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                [...Array(5)].map((_, i) => (
                                    <tr key={i} className="border-b border-slate-50">
                                        {[...Array(7)].map((_, j) => (
                                            <td key={j} className="px-4 py-3">
                                                <div className="h-4 bg-slate-100 animate-pulse rounded-md" />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : banners.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-12 text-center text-slate-400 text-sm">
                                        No banners found.
                                    </td>
                                </tr>
                            ) :  banners.map((b) => (
                                <tr key={b.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div
                                                onClick={() => onPreview?.(b)}
                                                className="group relative w-12 h-9 rounded-sm bg-slate-100 flex items-center justify-center flex-shrink-0 overflow-hidden cursor-pointer"
                                                title="Preview banner"
                                            >
                                                {b.imageUrl
                                                    ? <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover" />
                                                    : <HiOutlinePhotograph className="w-5 h-5 text-slate-300" />
                                                }
                                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                                                    <span className="opacity-0 group-hover:opacity-100 text-white text-[9px] font-semibold transition-opacity">View</span>
                                                </div>
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-slate-700 truncate max-w-[160px]">{b.title}</p>
                                                {b.targetUrl && (
                                                    <a href={b.targetUrl} target="_blank" rel="noreferrer"
                                                        className="flex items-center gap-1 text-xs text-sky-500 hover:underline truncate max-w-[160px]">
                                                        <HiOutlineExternalLink className="w-3 h-3 shrink-0" /> {b.targetUrl}
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-500 hidden md:table-cell">@{b.advertiserUsername}</td>
                                    <td className="px-4 py-3 text-xs text-slate-500 hidden md:table-cell">{b.slot}</td>
                                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                                    <td className="px-4 py-3 text-xs text-slate-500 hidden lg:table-cell">{money(b.amountPaid)}</td>
                                    <td className="px-4 py-3 text-xs text-slate-500 hidden lg:table-cell">
                                        {b.endAt ? new Date(b.endAt).toLocaleDateString() : '—'}
                                    </td>
                                    <td className="px-4 py-3">
                                        {b.status === 'ACTIVE' && (
                                            <button
                                                onClick={() => setRemoveTarget(b)}
                                                disabled={actingId === b.id}
                                                title="Remove banner"
                                                className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 disabled:opacity-50 transition-all cursor-pointer"
                                            >
                                                <HiOutlineTrash className="w-4 h-4" />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {!loading && totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-50">
                        <p className="text-xs text-slate-400">Page {page + 1} of {totalPages}</p>
                        <div className="flex items-center gap-1">
                            <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                                <HiOutlineChevronLeft className="w-4 h-4" />
                            </button>
                            <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                                <HiOutlineChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <RemoveModal
                banner={removeTarget}
                onClose={() => setRemoveTarget(null)}
                onConfirm={handleRemoveConfirm}
            />

            {toast && (
                <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-slate-800 text-white text-sm px-4 py-3 rounded-xl shadow-lg">
                    <HiOutlineCheckCircle className="w-4 h-4 text-emerald-400" />
                    {toast}
                </div>
            )}
        </div>
    );
};

export default BannerList;