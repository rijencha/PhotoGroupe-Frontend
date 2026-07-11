import React, { useState, useEffect } from 'react';
import {
    HiOutlineCamera,
    HiOutlineShieldCheck,
    HiOutlineClock,
    HiOutlineXCircle,
    HiOutlineUsers,
    HiOutlineStar,
    HiOutlinePhotograph,
    HiOutlineSearch,
    HiOutlineCheck,
    HiOutlineX,
    HiOutlineEye,
    HiOutlineChevronLeft,
    HiOutlineChevronRight,
    HiOutlineTrash,
    HiOutlineBan,
    HiOutlineCheckCircle,
} from 'react-icons/hi';
import { getAllPhotographers } from '../../services/adminService';
import { useNavigate } from 'react-router-dom';
import { approvePhotographer, deleteUser, hardDeleteUser, rejectPhotographer } from '../../services/admin';

// ─── Current role (localStorage, same pattern as ManageUsers) ────────────────
const getCurrentRole = () => {
    try {
        const stored = JSON.parse(localStorage.getItem('CURRENT_USER'));
        return stored?.role ?? null;
    } catch {
        return null;
    }
};

// ─── Stat Card ─────────────────────────────────────────────────────────────
const StatCard = ({ icon: Icon, iconColor, label, value, loading }) => (
    <div className="bg-white rounded-xl p-4 border border-slate-200 flex-1 min-w-[120px] hover:border-slate-200 hover:shadow-sm transition-all">
        <div className="flex items-center gap-2 mb-1">
            <Icon className={`w-4 h-4 ${iconColor}`} />
            <p className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase">{label}</p>
        </div>
        {loading
            ? <div className="h-7 w-16 bg-slate-100 animate-pulse rounded-md mt-1" />
            : <p className="text-2xl font-semibold text-slate-800">{value?.toLocaleString?.() ?? value}</p>
        }
    </div>
);

// ─── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
    const map = {
        APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-100',
        PENDING:  'bg-amber-50  text-amber-700  border-amber-100',
        REJECTED: 'bg-rose-50   text-rose-600   border-rose-100',
    };
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${map[status] ?? 'bg-slate-50 text-slate-600 border-slate-100'}`}>
            {status}
        </span>
    );
};

// ─── Stars ────────────────────────────────────────────────────────────────────
const Stars = ({ rating = 0 }) => (
    <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((s) => (
            <HiOutlineStar
                key={s}
                className={`w-3.5 h-3.5 ${s <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`}
                style={{ fill: s <= Math.round(rating) ? '#fbbf24' : 'none' }}
            />
        ))}
        <span className="ml-1 text-xs text-slate-500">{rating > 0 ? rating.toFixed(1) : '—'}</span>
    </div>
);

// ─── Tab Button ───────────────────────────────────────────────────────────────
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

// ─── Photographer Row ─────────────────────────────────────────────────────────
const PhotographerRow = ({ p, onApprove, onReject, onView, navigate, onSoftDelete, onHardDelete, isSuperAdmin, actingId }) => {
    const status = p.verificationStatus ?? (p.verified ? 'APPROVED' : 'PENDING');
    return (
        <tr className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-100 to-violet-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {p.profilePicture
                            ? <img src={p.profilePicture} alt={p.fullName} className="w-full h-full object-cover" />
                            : <span className="text-sm font-semibold text-slate-500">{p.fullName?.[0]?.toUpperCase() ?? '?'}</span>
                        }
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-sky-800 truncate">{p.fullName}</p>
                        <p className="text-xs text-slate-400 truncate">@{p.username ?? p.actualUsername}</p>
                    </div>
                </div>
            </td>
            <td className="px-4 py-3 text-xs text-slate-500 hidden md:table-cell truncate max-w-[160px]">{p.email}</td>
            <td className="px-4 py-3"><StatusBadge status={status} /></td>
            <td className="px-4 py-3 hidden lg:table-cell"><Stars rating={p.averageRating ?? 0} /></td>
            <td className="px-4 py-3 hidden lg:table-cell">
                <div className="flex items-center gap-1 text-xs text-slate-600">
                    <button onClick={() => navigate(`/admin/photographers/${p.id}/pins`)} title="View Pins"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-sky-700 hover:bg-slate-100 transition-all cursor-pointer">
                        <HiOutlinePhotograph className="w-5 h-5 text-slate-400 hover:text-sky-700" />
                    </button>
                    {p.pinCount ?? p.totalPins ?? 0}
                </div>
            </td>
            <td className="px-4 py-3 hidden xl:table-cell">
                {p.portfolioLink
                    ? <a href={p.portfolioLink} target="_blank" rel="noreferrer" className="text-xs text-sky-500 hover:underline truncate max-w-[120px] block">{p.portfolioLink}</a>
                    : <span className="text-xs text-slate-300">—</span>
                }
            </td>
            <td className="px-4 py-3">
                <div className="flex items-center gap-1.5">
                    <button onClick={() => onView(p)} title="View"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer">
                        <HiOutlineEye className="w-4 h-4" />
                    </button>
                    {status === 'PENDING' && <>
                        <button onClick={() => onApprove(p)} title="Approve"
                            className="p-1.5 rounded-lg text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50 transition-all cursor-pointer">
                            <HiOutlineCheck className="w-4 h-4" />
                        </button>
                        <button onClick={() => onReject(p)} title="Reject"
                            className="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer">
                            <HiOutlineX className="w-4 h-4" />
                        </button>
                    </>}
                    {(status === 'APPROVED' || status === 'REJECTED' || status === 'PENDING') && (
                        <>
                            <button
                                onClick={() => onSoftDelete(p)}
                                disabled={actingId === p.id}
                                title="Ban (soft delete)"
                                className="p-1.5 rounded-lg text-amber-500 hover:text-amber-700 hover:bg-amber-50 disabled:opacity-50 transition-all cursor-pointer"
                            >
                                <HiOutlineBan className="w-4 h-4" />
                            </button>
                            {isSuperAdmin && (
                                <button
                                    onClick={() => onHardDelete(p)}
                                    disabled={actingId === p.id}
                                    title="Permanently delete"
                                    className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 disabled:opacity-50 transition-all cursor-pointer"
                                >
                                    <HiOutlineTrash className="w-4 h-4" />
                                </button>
                            )}
                        </>
                    )}
                </div>
            </td>
        </tr>
    );
}

// ─── Detail Modal ─────────────────────────────────────────────────────────────
const Modal = ({ photographer: p, onClose, onApprove, onReject }) => {
    if (!p) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-sm" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-100 to-violet-100 flex items-center justify-center overflow-hidden">
                            {p.profilePicture
                                ? <img src={p.profilePicture} alt={p.fullName} className="w-full h-full object-cover" />
                                : <span className="text-lg font-bold text-sky-800">{p.fullName?.[0]?.toUpperCase()}</span>
                            }
                        </div>
                        <div>
                            <p className="font-semibold text-sky-800">{p.fullName}</p>
                            <p className="text-xs text-slate-400">@{p.username ?? p.actualUsername}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-all">
                        <HiOutlineX className="w-5 h-5" />
                    </button>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                    {[
                        ['Email',    p.email],
                        ['Phone',    p.phoneNumber ?? '—'],
                        ['Location', p.location ?? '—'],
                        ['Status',   p.verificationStatus ?? (p.verified ? 'APPROVED' : 'PENDING')],
                        ['Pins',     p.pinCount ?? p.totalPins ?? 0],
                        ['Rating',   p.averageRating ? `${p.averageRating.toFixed(1)} / 5` : '—'],
                        ['Joined',   p.joinedAt ? new Date(p.joinedAt).toLocaleDateString() : '—'],
                        ['Bio',      p.bio ?? '—'],
                    ].map(([key, val]) => (
                        <div key={key} className="bg-slate-50 rounded-xl p-3">
                            <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-0.5">{key}</p>
                            <p className="text-slate-700 font-medium truncate text-xs">{String(val)}</p>
                        </div>
                    ))}
                </div>
                {p.portfolioLink && (
                    <a href={p.portfolioLink} target="_blank" rel="noreferrer"
                        className="flex items-center gap-2 text-sm text-sky-600 hover:underline">
                        <HiOutlinePhotograph className="w-4 h-4" /> View Portfolio
                    </a>
                )}
                {(p.verificationStatus ?? (p.verified ? 'APPROVED' : 'PENDING')) === 'PENDING' && (                    <div className="flex gap-3 pt-1">
                        <button onClick={() => { onApprove(p); onClose(); }}
                            className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold transition-all">
                            Approve
                        </button>
                        <button onClick={() => { onReject(p); onClose(); }}
                            className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold transition-all">
                            Reject
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const PAGE_SIZE = 10;

const ManagePhotographers = () => {
    const [all, setAll]           = useState([]);
    const [loading, setLoading]   = useState(true);
    const [error, setError]       = useState('');
    const [tab, setTab]           = useState('ALL');
    const [search, setSearch]     = useState('');
    const [page, setPage]         = useState(0);
    const [selected, setSelected] = useState(null);
    const [confirmTarget, setConfirmTarget] = useState(null); // { photographer, mode: 'soft' | 'hard' }
    const [actingId, setActingId] = useState(null);
    const [toast, setToast]       = useState('');
    const navigate = useNavigate();

    const isSuperAdmin = getCurrentRole() === 'SUPER_ADMIN';

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(''), 3000);
    };

    useEffect(() => {
        const load = async () => {
            try {
                const data = await getAllPhotographers();
                setAll(Array.isArray(data) ? data : (data.content ?? []));
            } catch {
                setError('Failed to load photographers.');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const getStatus = (p) => p.verificationStatus ?? (p.verified ? 'APPROVED' : 'PENDING');

    const filtered = all.filter(p => {
        const matchTab =
            tab === 'ALL'      ||
            (tab === 'APPROVED' && getStatus(p) === 'APPROVED') ||
            (tab === 'PENDING'  && getStatus(p) === 'PENDING')  ||
            (tab === 'REJECTED' && getStatus(p) === 'REJECTED');
        const q = search.toLowerCase();
        const matchSearch = !q ||
            p.fullName?.toLowerCase().includes(q) ||
            p.email?.toLowerCase().includes(q) ||
            (p.username ?? p.actualUsername)?.toLowerCase().includes(q);
        return matchTab && matchSearch;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated  = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

    const counts = {
        ALL:      all.length,
        APPROVED: all.filter(p => getStatus(p) === 'APPROVED').length,
        PENDING:  all.filter(p => getStatus(p) === 'PENDING').length,
        REJECTED: all.filter(p => getStatus(p) === 'REJECTED').length,
    };

    const handleApprove = async (p) => {
        try {
            await approvePhotographer(p.id);
            setAll(prev => prev.map(x => x.id === p.id ? { ...x, verificationStatus: 'APPROVED', verified: true } : x));
            showToast('Photographer approved.');
        } catch {
            setError('Failed to approve photographer.');
        }
    };

    const handleReject = async (p) => {
        try {
            await rejectPhotographer(p.id);
            setAll(prev => prev.map(x => x.id === p.id ? { ...x, verificationStatus: 'REJECTED', verified: false } : x));
            showToast('Photographer rejected.');
        } catch {
            setError('Failed to reject photographer.');
        }
    };

    const handleConfirmDelete = async () => {
        if (!confirmTarget) return;
        const { photographer: p, mode } = confirmTarget;
        setConfirmTarget(null);
        setActingId(p.id);
        try {
            if (mode === 'hard') {
                await hardDeleteUser(p.id);
                setAll(prev => prev.filter(x => x.id !== p.id));
                showToast('Photographer permanently deleted.');
            } else {
                await deleteUser(p.id);
                setAll(prev => prev.filter(x => x.id !== p.id));
                showToast('Photographer account banned (soft deleted).');
            }
        } catch {
            setError(`Failed to ${mode === 'hard' ? 'permanently delete' : 'ban'} photographer.`);
        } finally {
            setActingId(null);
        }
    };

    const changeTab = (t) => { setTab(t); setPage(0); };

    return (
        <div className="space-y-6">

            {/* Heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Manage Photographers</h1>
                <p className="mt-1 text-sm text-slate-500">
                    Review, approve, and manage photographer accounts.
                    {!isSuperAdmin && ' Only a super admin can permanently delete an account.'}
                </p>
            </div>

            {error && (
                <div className="flex items-center gap-2 px-4 py-3 bg-rose-50 border border-rose-100 rounded-xl text-sm text-rose-600">
                    <HiOutlineXCircle className="w-4 h-4 shrink-0" />
                    {error}
                </div>
            )}

            {/* ── Overview ── */}
            <div className="flex flex-wrap gap-3">
                <StatCard icon={HiOutlineCamera}      iconColor="text-sky-500"     label="Total"    value={counts.ALL}      loading={loading} />
                <StatCard icon={HiOutlineShieldCheck} iconColor="text-emerald-500" label="Approved" value={counts.APPROVED}  loading={loading} />
                <StatCard icon={HiOutlineClock}       iconColor="text-amber-500"   label="Pending"  value={counts.PENDING}   loading={loading} />
                <StatCard icon={HiOutlineXCircle}     iconColor="text-rose-500"    label="Rejected" value={counts.REJECTED}  loading={loading} />
            </div>

            {/* ── Table card ── */}
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">

                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 pt-4 pb-3 border-b border-slate-50">
                    <div className="flex items-center gap-1">
                        {['ALL', 'APPROVED', 'PENDING', 'REJECTED'].map(t => (
                            <Tab key={t} active={tab === t} onClick={() => changeTab(t)} count={counts[t]}>
                                {t.charAt(0) + t.slice(1).toLowerCase()}
                            </Tab>
                        ))}
                    </div>
                    <div className="relative">
                        <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            value={search}
                            onChange={e => { setSearch(e.target.value); setPage(0); }}
                            placeholder="Search photographers..."
                            className="pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 w-56"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase border-b border-slate-50">
                                <th className="px-4 py-3 text-left">Photographer</th>
                                <th className="px-4 py-3 text-left hidden md:table-cell">Email</th>
                                <th className="px-4 py-3 text-left">Status</th>
                                <th className="px-4 py-3 text-left hidden lg:table-cell">Rating</th>
                                <th className="px-4 py-3 text-left hidden lg:table-cell">Pins</th>
                                <th className="px-4 py-3 text-left hidden xl:table-cell">Portfolio</th>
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
                            ) : paginated.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-12 text-center text-slate-400 text-sm">
                                        No photographers found.
                                    </td>
                                </tr>
                            ) : paginated.map(p => (
                                <PhotographerRow key={p.id} p={p}
                                    onApprove={handleApprove}
                                    onReject={handleReject}
                                    onView={setSelected}
                                    navigate={navigate}
                                    onSoftDelete={(p) => setConfirmTarget({ photographer: p, mode: 'soft' })}
                                    onHardDelete={(p) => setConfirmTarget({ photographer: p, mode: 'hard' })}
                                    isSuperAdmin={isSuperAdmin}
                                    actingId={actingId}
                                />
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {!loading && filtered.length > PAGE_SIZE && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-50">
                        <p className="text-xs text-slate-400">
                            Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}
                        </p>
                        <div className="flex items-center gap-1">
                            <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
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
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                                <HiOutlineChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Detail modal */}
            <Modal
                photographer={selected}
                onClose={() => setSelected(null)}
                onApprove={handleApprove}
                onReject={handleReject}
            />

            {/* Confirm delete/ban modal — same shape as ManageUsers */}
            {confirmTarget && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-sm"
                    onClick={() => setConfirmTarget(null)}
                >
                    <div
                        className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${confirmTarget.mode === 'hard' ? 'bg-rose-50' : 'bg-amber-50'}`}>
                                    {confirmTarget.mode === 'hard'
                                        ? <HiOutlineTrash className="w-5 h-5 text-rose-500" />
                                        : <HiOutlineBan className="w-5 h-5 text-amber-500" />
                                    }
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-800">
                                        {confirmTarget.mode === 'hard' ? 'Permanently delete photographer' : 'Ban this photographer'}
                                    </p>
                                    <p className="text-xs text-slate-400">
                                        @{confirmTarget.photographer.username ?? confirmTarget.photographer.actualUsername}
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setConfirmTarget(null)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-all">
                                <HiOutlineX className="w-5 h-5" />
                            </button>
                        </div>
                        <p className="text-sm text-slate-500">
                            {confirmTarget.mode === 'hard'
                                ? 'This permanently removes the account and all associated data. This cannot be undone.'
                                : 'This photographer will be immediately logged out and unable to sign in. Their account and data are preserved and can be restored later.'
                            }
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setConfirmTarget(null)}
                                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                className={`flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all ${
                                    confirmTarget.mode === 'hard' ? 'bg-rose-500 hover:bg-rose-600' : 'bg-amber-500 hover:bg-amber-600'
                                }`}
                            >
                                {confirmTarget.mode === 'hard' ? 'Delete permanently' : 'Ban photographer'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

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

export default ManagePhotographers;