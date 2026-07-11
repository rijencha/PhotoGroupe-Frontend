import React, { useState, useEffect } from 'react';
import {
    HiOutlineUserGroup,
    HiOutlineXCircle,
    HiOutlineSearch,
    HiOutlineX,
    HiOutlineEye,
    HiOutlineChevronLeft,
    HiOutlineChevronRight,
    HiOutlineRefresh,
    HiOutlineCheckCircle,
    HiOutlineBan,
} from 'react-icons/hi';
import { getDeletedUsers, restoreUser } from '../../services/admin';
import { Undo2Icon } from 'lucide-react';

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

// ─── Role Badge ──────────────────────────────────────────────────────────────
const RoleBadge = ({ role }) => {
    const map = {
        PHOTOGRAPHER: 'bg-violet-50 text-violet-700 border-violet-100',
        USER:         'bg-sky-50    text-sky-700    border-sky-100',
        ADMIN:        'bg-slate-100 text-slate-700  border-slate-200',
        SUPER_ADMIN:  'bg-slate-100 text-slate-700  border-slate-200',
    };
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${map[role] ?? 'bg-slate-50 text-slate-600 border-slate-100'}`}>
            {role}
        </span>
    );
};

// ─── Banned User Row ─────────────────────────────────────────────────────────
const BannedUserRow = ({ u, onView, onRestore, actingId }) => (
    <tr className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
        <td className="px-4 py-3">
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-100 to-amber-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {u.profilePicture
                        ? <img src={u.profilePicture} alt={u.fullName} className="w-full h-full object-cover" />
                        : <span className="text-sm font-semibold text-slate-500">{u.fullName?.[0]?.toUpperCase() ?? '?'}</span>
                    }
                </div>
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-700 truncate">{u.fullName}</p>
                    <p className="text-xs text-slate-400 truncate">@{u.username}</p>
                </div>
            </div>
        </td>
        <td className="px-4 py-3 text-xs text-slate-500 hidden md:table-cell truncate max-w-[160px]">{u.email}</td>
        <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
        <td className="px-4 py-3 hidden lg:table-cell text-xs text-slate-500">
            {u.deletedAt ? new Date(u.deletedAt).toLocaleDateString() : '—'}
        </td>
        <td className="px-4 py-3">
            <div className="flex items-center gap-1.5">
                <button onClick={() => onView(u)} title="View"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer">
                    <HiOutlineEye className="w-4 h-4" />
                </button>
                <button
                    onClick={() => onRestore(u)}
                    disabled={actingId === u.id}
                    title="Restore account"
                    className="p-1.5 rounded-lg text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 transition-all cursor-pointer"
                >
                    <Undo2Icon className="w-4 h-4" />
                </button>
            </div>
        </td>
    </tr>
);

// ─── Detail Modal ─────────────────────────────────────────────────────────────
const Modal = ({ user: u, onClose, onRestore }) => {
    if (!u) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-sm" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-100 to-amber-100 flex items-center justify-center overflow-hidden">
                            {u.profilePicture
                                ? <img src={u.profilePicture} alt={u.fullName} className="w-full h-full object-cover" />
                                : <span className="text-lg font-bold text-slate-700">{u.fullName?.[0]?.toUpperCase()}</span>
                            }
                        </div>
                        <div>
                            <p className="font-semibold text-slate-700">{u.fullName}</p>
                            <p className="text-xs text-slate-400">@{u.username}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-all">
                        <HiOutlineX className="w-5 h-5" />
                    </button>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                    {[
                        ['Email',      u.email],
                        ['Phone',      u.phoneNumber ?? '—'],
                        ['Role',       u.role],
                        ['Joined',     u.joinedAt ? new Date(u.joinedAt).toLocaleDateString() : '—'],
                        ['Banned on',  u.deletedAt ? new Date(u.deletedAt).toLocaleDateString() : '—'],
                        ['Bio',        u.bio ?? '—'],
                    ].map(([key, val]) => (
                        <div key={key} className="bg-slate-50 rounded-xl p-3">
                            <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-0.5">{key}</p>
                            <p className="text-slate-700 font-medium truncate text-xs">{String(val)}</p>
                        </div>
                    ))}
                </div>
                <button
                    onClick={() => { onRestore(u); onClose(); }}
                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold transition-all"
                >
                    Restore account
                </button>
            </div>
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const PAGE_SIZE = 10;

const BannedUsers = () => {
    const [all, setAll]                     = useState([]);
    const [loading, setLoading]             = useState(true);
    const [error, setError]                 = useState('');
    const [search, setSearch]               = useState('');
    const [page, setPage]                   = useState(0);
    const [selected, setSelected]           = useState(null);
    const [confirmTarget, setConfirmTarget] = useState(null); // user to restore
    const [actingId, setActingId]           = useState(null);
    const [toast, setToast]                 = useState('');

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(''), 3000);
    };

    useEffect(() => {
        const load = async () => {
            try {
                const data = await getDeletedUsers();
                setAll(Array.isArray(data) ? data : (data.content ?? []));
            } catch {
                setError('Failed to load banned users.');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const filtered = all.filter(u => {
        const q = search.toLowerCase();
        return !q ||
            u.fullName?.toLowerCase().includes(q) ||
            u.email?.toLowerCase().includes(q) ||
            u.username?.toLowerCase().includes(q);
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated  = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

    const counts = {
        total:         all.length,
        photographers: all.filter(u => u.role === 'PHOTOGRAPHER').length,
        users:         all.filter(u => u.role === 'USER').length,
    };

    const handleConfirmRestore = async () => {
        if (!confirmTarget) return;
        const u = confirmTarget;
        setConfirmTarget(null);
        setActingId(u.id);
        try {
            await restoreUser(u.id);
            setAll(prev => prev.filter(x => x.id !== u.id));
            showToast('Account restored successfully.');
        } catch {
            setError('Failed to restore account.');
        } finally {
            setActingId(null);
        }
    };

    return (
        <div className="space-y-6">

            {/* Heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Banned Users</h1>
                <p className="mt-1 text-sm text-slate-500">
                    View and restore suspended or soft-deleted accounts.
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
                <StatCard icon={HiOutlineBan}        iconColor="text-rose-500"  label="Total Banned"  value={counts.total}         loading={loading} />
                <StatCard icon={HiOutlineUserGroup}  iconColor="text-violet-500" label="Photographers" value={counts.photographers} loading={loading} />
                <StatCard icon={HiOutlineUserGroup}  iconColor="text-sky-500"    label="Users"         value={counts.users}         loading={loading} />
            </div>

            {/* ── Table card ── */}
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">

                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3 px-4 pt-4 pb-3 border-b border-slate-50">
                    <div className="relative">
                        <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            value={search}
                            onChange={e => { setSearch(e.target.value); setPage(0); }}
                            placeholder="Search banned users..."
                            className="pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 w-56"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase border-b border-slate-50">
                                <th className="px-4 py-3 text-left">User</th>
                                <th className="px-4 py-3 text-left hidden md:table-cell">Email</th>
                                <th className="px-4 py-3 text-left">Role</th>
                                <th className="px-4 py-3 text-left hidden lg:table-cell">Banned On</th>
                                <th className="px-4 py-3 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                [...Array(5)].map((_, i) => (
                                    <tr key={i} className="border-b border-slate-50">
                                        {[...Array(5)].map((_, j) => (
                                            <td key={j} className="px-4 py-3">
                                                <div className="h-4 bg-slate-100 animate-pulse rounded-md" />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : paginated.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-12 text-center text-slate-400 text-sm">
                                        No banned users found.
                                    </td>
                                </tr>
                            ) : paginated.map(u => (
                                <BannedUserRow key={u.id} u={u}
                                    onView={setSelected}
                                    onRestore={(u) => setConfirmTarget(u)}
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
                user={selected}
                onClose={() => setSelected(null)}
                onRestore={(u) => setConfirmTarget(u)}
            />

            {/* Confirm restore modal */}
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
                                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-emerald-50">
                                    <Undo2Icon className="w-5 h-5 text-emerald-500" />
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-800">Restore this account</p>
                                    <p className="text-xs text-slate-400">@{confirmTarget.username}</p>
                                </div>
                            </div>
                            <button onClick={() => setConfirmTarget(null)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-all">
                                <HiOutlineX className="w-5 h-5" />
                            </button>
                        </div>
                        <p className="text-sm text-slate-500">
                            This account will be reactivated and the user will be able to sign in again immediately.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setConfirmTarget(null)}
                                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmRestore}
                                className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold transition-all"
                            >
                                Restore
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

export default BannedUsers;