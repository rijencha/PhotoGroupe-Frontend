import React, { useState, useEffect, useMemo } from 'react';
import {
    HiOutlineUsers,
    HiOutlineUserCircle,
    HiOutlineBan,
    HiOutlineTrash,
    HiOutlineSearch,
    HiOutlineExclamationCircle,
    HiOutlineRefresh,
    HiOutlineCheckCircle,
    HiOutlineX,
    HiOutlinePhotograph,
} from 'react-icons/hi';
import { NavLink } from 'react-router-dom';
import { deleteUser, getAllUsers, hardDeleteUser } from '../../services/admin';
import Pagination from '../../ui/Pagination';
import { useNavigate } from 'react-router-dom'; 


// ─── Stat Card — ManagePhotographers style ─────────────────────────────────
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

const getCurrentRole = () => {
    try {
        const stored = JSON.parse(localStorage.getItem('CURRENT_USER'));
        return stored?.role ?? null;
    } catch {
        return null;
    }
};

const PAGE_SIZE = 10;

const ManageUsers = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [confirmTarget, setConfirmTarget] = useState(null); // { user, mode: 'soft' | 'hard' }
    const [actingId, setActingId] = useState(null);
    const [toast, setToast] = useState('');

    const isSuperAdmin = getCurrentRole() === 'SUPER_ADMIN';

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(''), 3000);
    };

    const loadUsers = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await getAllUsers();
            const list = Array.isArray(data) ? data : (data?.content ?? []);
            // Only plain USER role — not photographers, admins, or super admins
            setUsers(list.filter((u) => u.role === 'USER'));
        } catch (err) {
            setError('Failed to load users.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleConfirmDelete = async () => {
        if (!confirmTarget) return;
        const { user, mode } = confirmTarget;
        setConfirmTarget(null);
        setActingId(user.id);
        try {
            if (mode === 'hard') {
                await hardDeleteUser
                (user.id);
                setUsers((prev) => prev.filter((u) => u.id !== user.id));
                showToast('User permanently deleted.');
            } else {
                await deleteUser(user.id);
                setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, deleted: true, enabled: false } : u)));
                showToast('User account banned (soft deleted).');
            }
        } catch (err) {
            setError(`Failed to ${mode === 'hard' ? 'permanently delete' : 'ban'} user.`);
        } finally {
            setActingId(null);
        }
    };

    const q = search.toLowerCase();
    const filtered = useMemo(() => users.filter((u) =>
        !q ||
        u.fullName?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.username?.toLowerCase().includes(q)
    ), [users, q]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const activeCount = users.filter((u) => u.enabled && !u.deleted).length;
    const bannedCount = users.filter((u) => u.deleted).length;

    const initials = (name = '') =>
        name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

    return (
        <div className="space-y-6">

            {/* Heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Manage Users</h1>
                <p className="mt-1 text-sm text-slate-500">
                    View, ban, and manage regular user accounts.
                    {!isSuperAdmin && ' Only a super admin can permanently delete an account.'}
                </p>
            </div>

            {error && (
                <div className="flex items-center gap-2 px-4 py-3 bg-rose-50 border border-rose-100 rounded-xl text-sm text-rose-600">
                    <HiOutlineExclamationCircle className="w-4 h-4 shrink-0" />
                    {error}
                </div>
            )}

            {/* Overview */}
            <div className="flex flex-wrap gap-3">
                <StatCard icon={HiOutlineUsers}   iconColor="text-sky-500"     label="Total"  value={users.length}  loading={loading} />
                <StatCard icon={HiOutlineCheckCircle} iconColor="text-emerald-500" label="Active" value={activeCount}  loading={loading} />
                <StatCard icon={HiOutlineBan}     iconColor="text-rose-500"    label="Banned" value={bannedCount}   loading={loading} />
            </div>

            {/* Table card */}
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">

                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 pt-4 pb-3 border-b border-slate-50">
                    <h2 className="text-sm font-semibold text-slate-700">
                        Users <span className="text-slate-400 font-normal">({filtered.length})</span>
                    </h2>
                    <div className="relative">
                        <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            placeholder="Search users..."
                            className="pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 w-56 text-slate-800"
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
                                <th className="px-4 py-3 text-left hidden md:table-cell">Pins</th>
                                <th className="px-4 py-3 text-left">Status</th>
                                <th className="px-4 py-3 text-left hidden lg:table-cell">Joined</th>
                                <th className="px-4 py-3 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                [...Array(5)].map((_, i) => (
                                    <tr key={i} className="border-b border-slate-50">
                                        {[...Array(6)].map((_, j) => (
                                            <td key={j} className="px-4 py-3">
                                                <div className="h-4 bg-slate-100 animate-pulse rounded-md" />
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : paginated.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-12 text-center text-slate-400 text-sm">
                                        No users found.
                                    </td>
                                </tr>
                            ) : paginated.map((user) => (
                                <tr key={user.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-100 to-violet-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                {user.profilePicture
                                                    ? <img src={user.profilePicture} alt={user.fullName} className="w-full h-full object-cover" />
                                                    : <span className="text-sm font-semibold text-slate-500">{initials(user.fullName) || <HiOutlineUserCircle className="w-5 h-5" />}</span>
                                                }
                                            </div>
                                            <div className="min-w-0">
                                                <NavLink to={`/admin/user/${user.id}`} className="text-sm font-semibold text-sky-600 hover:underline truncate block">
                                                    {user.fullName}
                                                </NavLink>
                                                <p className="text-xs text-slate-400 truncate">@{user.username}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-500 hidden md:table-cell truncate max-w-[160px]">{user.email}</td>
                                    <td className="px-4 py-3 text-xs text-slate-500 hidden md:table-cell">
                                        <div className="flex items-center gap-1 text-xs text-slate-600">
                                            <button
                                                onClick={() => navigate(`/admin/users/${user.id}/pins`)}
                                                title="View Pins"
                                                className="p-1.5 rounded-lg text-slate-400 hover:text-sky-700 hover:bg-slate-100 transition-all cursor-pointer"
                                            >
                                                <HiOutlinePhotograph className="w-4 h-4" />
                                            </button>
                                            {user.pinCount ?? 0}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        {user.deleted ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-rose-50 text-rose-600 border-rose-100">
                                                <HiOutlineBan className="w-3 h-3" /> Banned
                                            </span>
                                        ) : user.enabled ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-emerald-50 text-emerald-700 border-emerald-100">
                                                <HiOutlineCheckCircle className="w-3 h-3" /> Active
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-slate-50 text-slate-500 border-slate-100">
                                                Disabled
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-500 hidden lg:table-cell">
                                        {user.joinedAt ? new Date(user.joinedAt).toLocaleDateString() : '—'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1.5">
                                            {!user.deleted && (
                                                <button
                                                    onClick={() => setConfirmTarget({ user, mode: 'soft' })}
                                                    disabled={actingId === user.id}
                                                    title="Ban (soft delete)"
                                                    className="p-1.5 rounded-lg text-amber-500 hover:text-amber-700 hover:bg-amber-50 disabled:opacity-50 transition-all cursor-pointer"
                                                >
                                                    <HiOutlineBan className="w-4 h-4" />
                                                </button>
                                            )}
                                            {isSuperAdmin && (
                                                <button
                                                    onClick={() => setConfirmTarget({ user, mode: 'hard' })}
                                                    disabled={actingId === user.id}
                                                    title="Permanently delete"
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

                {/* Pagination */}
                {!loading && filtered.length > PAGE_SIZE && (
                    <div className="px-4 border-t border-slate-50">
                        <Pagination
                            currentPage={page}
                            totalPages={totalPages}
                            onPageChange={setPage}
                        />
                    </div>
                )}
            </div>

            {/* Confirm modal */}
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
                                        {confirmTarget.mode === 'hard' ? 'Permanently delete user' : 'Ban this user'}
                                    </p>
                                    <p className="text-xs text-slate-400">@{confirmTarget.user.username}</p>
                                </div>
                            </div>
                            <button onClick={() => setConfirmTarget(null)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-all">
                                <HiOutlineX className="w-5 h-5" />
                            </button>
                        </div>
                        <p className="text-sm text-slate-500">
                            {confirmTarget.mode === 'hard'
                                ? 'This permanently removes the account and all associated data. This cannot be undone.'
                                : 'This user will be immediately logged out and unable to sign in. Their account and data are preserved and can be restored later.'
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
                                {confirmTarget.mode === 'hard' ? 'Delete permanently' : 'Ban user'}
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

export default ManageUsers;