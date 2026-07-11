import React, { useState, useEffect } from 'react';
import {
    HiOutlineBan,
    HiOutlineExclamationCircle,
    HiOutlineCheckCircle,
    HiOutlineCamera,
    HiOutlineX,
    HiOutlineTrash,
} from 'react-icons/hi';
import { getAllBoosts, revokeBoost } from '../../../services/adsAdminService';
import { deleteUser, hardDeleteUser } from '../../../services/admin';
import Pagination from '../../../ui/Pagination';

const money = (n) => `Rs ${(n ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

// ─── Current role (same pattern as ManagePhotographers) ─────────────────────
const getCurrentRole = () => {
    try {
        const stored = JSON.parse(localStorage.getItem('CURRENT_USER'));
        return stored?.role ?? null;
    } catch {
        return null;
    }
};

// ─── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
    const map = {
        ACTIVE:          'bg-emerald-50 text-emerald-700 border-emerald-100',
        PENDING_REVIEW:  'bg-amber-50   text-amber-700   border-amber-100',
        PENDING_PAYMENT: 'bg-sky-50     text-sky-600     border-sky-100',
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

// ─── Tab Button (same pattern as ManagePhotographers) ────────────────────────
const Tab = ({ active, onClick, children, count }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl transition-all ${
            active
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
        }`}
    >
        {children}
        {count != null && (
            <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                {count}
            </span>
        )}
    </button>
);

// ─── Revoke Modal (ends the boost placement only, account stays intact) ─────
const RevokeModal = ({ boost, onClose, onConfirm }) => {
    const [reason, setReason] = useState('');
    if (!boost) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center">
                            <HiOutlineExclamationCircle className="w-5 h-5 text-rose-500" />
                        </div>
                        <div>
                            <p className="font-semibold text-slate-800">Revoke Boost</p>
                            <p className="text-xs text-slate-400 truncate max-w-[180px]">
                                @{boost.photographerUsername ?? boost.photographerName}
                            </p>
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
                    The photographer will be notified with this reason. Their featured placement will end immediately.
                </p>
                <div className="flex gap-3">
                    <button onClick={onClose}
                        className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all">
                        Cancel
                    </button>
                    <button onClick={() => onConfirm(reason)}
                        className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold transition-all">
                        Revoke
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Ban / Permanently Delete Modal (acts on the photographer account) ──────
const BanModal = ({ target, onClose, onConfirm }) => {
    if (!target) return null;
    const { boost, mode } = target;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${mode === 'hard' ? 'bg-rose-50' : 'bg-amber-50'}`}>
                            {mode === 'hard'
                                ? <HiOutlineTrash className="w-5 h-5 text-rose-500" />
                                : <HiOutlineBan className="w-5 h-5 text-amber-500" />
                            }
                        </div>
                        <div>
                            <p className="font-semibold text-slate-800">
                                {mode === 'hard' ? 'Permanently delete photographer' : 'Ban this photographer'}
                            </p>
                            <p className="text-xs text-slate-400 truncate max-w-[180px]">
                                @{boost.photographerUsername ?? boost.photographerName}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-all">
                        <HiOutlineX className="w-5 h-5" />
                    </button>
                </div>
                <p className="text-sm text-slate-500">
                    {mode === 'hard'
                        ? 'This permanently removes the account and all associated data, including this boost. This cannot be undone.'
                        : 'This photographer will be immediately logged out and unable to sign in. Their account and data are preserved and can be restored later. Their active boost will also end.'
                    }
                </p>
                <div className="flex gap-3">
                    <button onClick={onClose}
                        className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all">
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className={`flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all ${
                            mode === 'hard' ? 'bg-rose-500 hover:bg-rose-600' : 'bg-amber-500 hover:bg-amber-600'
                        }`}
                    >
                        {mode === 'hard' ? 'Delete permanently' : 'Ban photographer'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const STATUS_ORDER = {
    ACTIVE: 0,
    PENDING_REVIEW: 1,
    PENDING_PAYMENT: 2,
    REJECTED: 3,
    CANCELLED: 4,
    EXPIRED: 5,
};

const sortByActiveFirst = (list) =>
    [...list].sort((a, b) => (STATUS_ORDER[a.status] ?? 99) - (STATUS_ORDER[b.status] ?? 99));

// ─── Main Page ────────────────────────────────────────────────────────────────
const PAGE_SIZE = 20;
const FILTER_TABS = ['ALL', 'ACTIVE', 'PENDING', 'EXPIRED', 'CANCELLED'];

const BoostList = () => {
    const [boosts, setBoosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(0); // 0-indexed, matches Spring's Page API
    const [totalPages, setTotalPages] = useState(1);
    const [tab, setTab] = useState('ALL');
    const [revokeTarget, setRevokeTarget] = useState(null);
    const [banTarget, setBanTarget] = useState(null); // { boost, mode: 'soft' | 'hard' }
    const [actingId, setActingId] = useState(null);
    const [toast, setToast] = useState('');

    const isSuperAdmin = getCurrentRole() === 'SUPER_ADMIN';

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(''), 3000);
    };

    const load = async (pageNum = 0) => {
        setLoading(true);
        try {
            const data = await getAllBoosts(pageNum, PAGE_SIZE);
            const list = data.content ?? data ?? [];
            setBoosts(sortByActiveFirst(list));
            setTotalPages(data.totalPages ?? 1);
        } catch {
            setError('Failed to load boosts.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(page); }, [page]);

    // ── Tab → status matcher (PENDING covers both PENDING_REVIEW and PENDING_PAYMENT) ──
    const matchesTab = (status) => {
        if (tab === 'ALL') return true;
        if (tab === 'PENDING') return status === 'PENDING_REVIEW' || status === 'PENDING_PAYMENT';
        return status === tab;
    };

    const filtered = boosts.filter(b => matchesTab(b.status));

    const counts = {
        ALL: boosts.length,
        ACTIVE: boosts.filter(b => b.status === 'ACTIVE').length,
        PENDING: boosts.filter(b => b.status === 'PENDING_REVIEW' || b.status === 'PENDING_PAYMENT').length,
        EXPIRED: boosts.filter(b => b.status === 'EXPIRED').length,
        CANCELLED: boosts.filter(b => b.status === 'CANCELLED').length,
    };

    const changeTab = (t) => setTab(t);

    // ── Revoke boost only (photographer account stays intact) ──
    const handleRevokeConfirm = async (reason) => {
        const boost = revokeTarget;
        setRevokeTarget(null);
        setActingId(boost.id);
        try {
            const updated = await revokeBoost(boost.id, reason);
            setBoosts(prev => sortByActiveFirst(
                prev.map(b => b.id === boost.id ? { ...b, status: updated.status ?? 'CANCELLED' } : b)
            ));
            showToast('Boost revoked and photographer notified.');
        } catch {
            setError('Failed to revoke boost.');
        } finally {
            setActingId(null);
        }
    };

    // ── Ban (soft delete) or permanently delete (hard delete) the photographer ──
    const handleBanConfirm = async () => {
        if (!banTarget) return;
        const { boost, mode } = banTarget;
        const photographerId = boost.photographerId ?? boost.photographerUserId ?? boost.userId;
        setBanTarget(null);

        if (!photographerId) {
            setError('Could not determine photographer ID for this boost.');
            return;
        }

        setActingId(boost.id);
        try {
            if (mode === 'hard') {
                await hardDeleteUser(photographerId);
                setBoosts(prev => prev.filter(b => b.id !== boost.id));
                showToast('Photographer permanently deleted.');
            } else {
                await deleteUser(photographerId);
                setBoosts(prev => sortByActiveFirst(
                    prev.map(b => b.id === boost.id ? { ...b, status: 'CANCELLED' } : b)
                ));
                showToast('Photographer account banned (soft deleted).');
            }
        } catch {
            setError(`Failed to ${mode === 'hard' ? 'permanently delete' : 'ban'} photographer.`);
        } finally {
            setActingId(null);
        }
    };

    return (
        <div className="space-y-6">

            {/* Heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Photographer Boosts</h1>
                <p className="mt-1 text-sm text-slate-500">
                    View and manage all featured placement purchases.
                    {!isSuperAdmin && ' Only a super admin can permanently delete a photographer account.'}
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

                {/* Filter tabs */}
                <div className="flex items-center gap-1 px-4 pt-4 pb-3 border-b border-slate-50 flex-wrap">
                    {FILTER_TABS.map(t => (
                        <Tab key={t} active={tab === t} onClick={() => changeTab(t)} count={counts[t]}>
                            {t.charAt(0) + t.slice(1).toLowerCase()}
                        </Tab>
                    ))}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase border-b border-slate-50">
                                <th className="px-4 py-3 text-left">Photographer</th>
                                <th className="px-4 py-3 text-left hidden md:table-cell">Days</th>
                                <th className="px-4 py-3 text-left hidden md:table-cell">Amount</th>
                                <th className="px-4 py-3 text-left">Status</th>
                                <th className="px-4 py-3 text-left hidden lg:table-cell">Started</th>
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
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-12 text-center text-slate-400 text-sm">
                                        No boosts found.
                                    </td>
                                </tr>
                            ) : filtered.map((b) => (
                                <tr key={b.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-100 to-sky-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                {b.photographerProfilePicture
                                                    ? <img src={b.photographerProfilePicture} alt="" className="w-full h-full object-cover" />
                                                    : <HiOutlineCamera className="w-4 h-4 text-slate-400" />
                                                }
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-slate-700 truncate max-w-[140px]">
                                                    {b.photographerName ?? b.photographerFullName}
                                                </p>
                                                <p className="text-xs text-slate-400 truncate">
                                                    @{b.photographerUsername}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-500 hidden md:table-cell">{b.daysPurchased}</td>
                                    <td className="px-4 py-3 text-xs text-slate-500 hidden md:table-cell">{money(b.amountPaid)}</td>
                                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                                    <td className="px-4 py-3 text-xs text-slate-500 hidden lg:table-cell">
                                        {b.startAt ? new Date(b.startAt).toLocaleDateString() : '—'}
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-500 hidden lg:table-cell">
                                        {b.endAt ? new Date(b.endAt).toLocaleDateString() : '—'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1.5">
                                            {b.status === 'ACTIVE' && (
                                                <button
                                                    onClick={() => setRevokeTarget(b)}
                                                    disabled={actingId === b.id}
                                                    title="Revoke boost"
                                                    className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 disabled:opacity-50 transition-all cursor-pointer"
                                                >
                                                    <HiOutlineExclamationCircle className="w-4 h-4" />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => setBanTarget({ boost: b, mode: 'soft' })}
                                                disabled={actingId === b.id}
                                                title="Ban photographer"
                                                className="p-1.5 rounded-lg text-amber-500 hover:text-amber-700 hover:bg-amber-50 disabled:opacity-50 transition-all cursor-pointer"
                                            >
                                                <HiOutlineBan className="w-4 h-4" />
                                            </button>
                                            {isSuperAdmin && (
                                                <button
                                                    onClick={() => setBanTarget({ boost: b, mode: 'hard' })}
                                                    disabled={actingId === b.id}
                                                    title="Permanently delete photographer"
                                                    className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 disabled:opacity-50 transition-all cursor-pointer"
                                                >
                                                    <HiOutlineTrash className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination — shared component, 1-indexed */}
                {!loading && totalPages > 1 && (
                    <div className="px-4 border-t border-slate-50">
                        <Pagination
                            currentPage={page + 1}
                            totalPages={totalPages}
                            onPageChange={(p) => setPage(p - 1)}
                        />
                    </div>
                )}
            </div>

            <RevokeModal
                boost={revokeTarget}
                onClose={() => setRevokeTarget(null)}
                onConfirm={handleRevokeConfirm}
            />

            <BanModal
                target={banTarget}
                onClose={() => setBanTarget(null)}
                onConfirm={handleBanConfirm}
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

export default BoostList;