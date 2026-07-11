import React, { useState, useEffect } from 'react';
import {
    HiOutlineClock,
    HiOutlineCheck,
    HiOutlineX,
    HiOutlineExternalLink,
    HiOutlineExclamationCircle,
    HiOutlineCheckCircle,
    HiOutlineChevronLeft,
    HiOutlineChevronRight,
    HiOutlinePhotograph,
} from 'react-icons/hi';
import { approveBanner, getBannerReviewQueue, rejectBanner } from '../../../services/adsAdminService';


const money = (n) => `Rs ${(n ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

// ─── Reject Modal ─────────────────────────────────────────────────────────────
const RejectModal = ({ banner, onClose, onConfirm }) => {
    const [reason, setReason] = useState('');
    if (!banner) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center">
                        <HiOutlineX className="w-5 h-5 text-rose-500" />
                    </div>
                    <div>
                        <p className="font-semibold text-slate-800">Reject Banner</p>
                        <p className="text-xs text-slate-400 truncate max-w-[200px]">{banner.title}</p>
                    </div>
                </div>
                <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Reason</label>
                    <input
                        value={reason}
                        onChange={e => setReason(e.target.value)}
                        placeholder="e.g. Image quality issue"
                        className="mt-1 w-full text-sm px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-200"
                    />
                </div>
                <div className="flex gap-3">
                    <button onClick={onClose}
                        className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all">
                        Cancel
                    </button>
                    <button onClick={() => onConfirm(reason)}
                        className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold transition-all">
                        Reject
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const PAGE_SIZE = 20;

const BannerQueue = ({ onAction, onPreview }) => {
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [rejectTarget, setRejectTarget] = useState(null);
    const [actingId, setActingId] = useState(null);
    const [toast, setToast] = useState('');

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(''), 3000);
    };

    const load = async (pageNum = 0) => {
        setLoading(true);
        try {
            const data = await getBannerReviewQueue(pageNum, PAGE_SIZE);
            setBanners(data.content ?? data ?? []);
            setTotalPages(data.totalPages ?? 1);
        } catch {
            setError('Failed to load banner review queue.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(page); }, [page]);

    const handleApprove = async (banner) => {
        setActingId(banner.id);
        try {
            await approveBanner(banner.id);
            setBanners(prev => prev.filter(b => b.id !== banner.id));
            showToast('Banner approved and is now live.');
            onAction?.();
        } catch {
            setError('Failed to approve banner.');
        } finally {
            setActingId(null);
        }
    };

    const handleRejectConfirm = async (reason) => {
        const banner = rejectTarget;
        setRejectTarget(null);
        setActingId(banner.id);
        try {
            await rejectBanner(banner.id, reason);
            setBanners(prev => prev.filter(b => b.id !== banner.id));
            showToast('Banner rejected.');
            onAction?.();
        } catch {
            setError('Failed to reject banner.');
        } finally {
            setActingId(null);
        }
    };

    return (
        <div className="space-y-6">

            {/* Heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Banner Review Queue</h1>
                <p className="mt-1 text-sm text-slate-500">
                    Review and moderate banner ads awaiting approval.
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
                        Pending Review <span className="text-slate-400 font-normal">({banners.length})</span>
                    </h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase border-b border-slate-50">
                                <th className="px-4 py-3 text-left">Banner</th>
                                <th className="px-4 py-3 text-left hidden md:table-cell">Advertiser</th>
                                <th className="px-4 py-3 text-left hidden md:table-cell">Slot</th>
                                <th className="px-4 py-3 text-left hidden lg:table-cell">Days</th>
                                <th className="px-4 py-3 text-left hidden lg:table-cell">Amount</th>
                                <th className="px-4 py-3 text-left hidden lg:table-cell">Submitted</th>
                                <th className="px-4 py-3 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                [...Array(4)].map((_, i) => (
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
                                        No banners pending review.
                                    </td>
                                </tr>
                            ) : banners.map((b) => (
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
                                    <td className="px-4 py-3 text-xs text-slate-500 hidden lg:table-cell">{b.daysPurchased}</td>
                                    <td className="px-4 py-3 text-xs text-slate-500 hidden lg:table-cell">{money(b.amountPaid)}</td>
                                    <td className="px-4 py-3 text-xs text-slate-500 hidden lg:table-cell">
                                        {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : '—'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                onClick={() => handleApprove(b)}
                                                disabled={actingId === b.id}
                                                title="Approve"
                                                className="p-1.5 rounded-lg text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 transition-all cursor-pointer"
                                            >
                                                <HiOutlineCheck className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => setRejectTarget(b)}
                                                disabled={actingId === b.id}
                                                title="Reject"
                                                className="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-50 transition-all cursor-pointer"
                                            >
                                                <HiOutlineX className="w-4 h-4" />
                                            </button>
                                        </div>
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

            <RejectModal
                banner={rejectTarget}
                onClose={() => setRejectTarget(null)}
                onConfirm={handleRejectConfirm}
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

export default BannerQueue;