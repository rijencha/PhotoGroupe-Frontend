import { useEffect, useState } from 'react';
import {
  HiOutlineUserGroup,
  HiOutlineShieldCheck,
  HiOutlineBan,
  HiOutlineExclamationCircle,
  HiOutlineKey,
  HiOutlineSearch,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineEye,
  HiOutlineEyeOff,
  HiOutlineX,
} from 'react-icons/hi';
import { getAdminList, updateAdminPassword } from '../../../services/admin';
import Pagination from '../../../ui/Pagination';

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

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

const PAGE_SIZE = 10;

const AdminList = ({ onRevoke }) => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [revokingId, setRevokingId] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [passwordTarget, setPasswordTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccessId, setPasswordSuccessId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchAdmins = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getAdminList();
        if (!cancelled) {
          setAdmins(Array.isArray(data) ? data : data?.content || []);
        }
      } catch (err) {
        if (!cancelled) setError('Failed to load admin list');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAdmins();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRevoke = async () => {
    if (!onRevoke || !confirmTarget) return;
    const admin = confirmTarget;
    setConfirmTarget(null);
    setRevokingId(admin.id);
    try {
      await onRevoke(admin.id);
      setAdmins((prev) => prev.filter((a) => a.id !== admin.id));
    } catch (err) {
      setError('Failed to revoke admin');
    } finally {
      setRevokingId(null);
    }
  };

  const openPasswordModal = (admin) => {
    setPasswordTarget(admin);
    setNewPassword('');
    setPasswordError('');
    setShowPassword(false);
  };

  const handleUpdatePassword = async () => {
    if (!passwordTarget) return;
    if (!newPassword || newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters.');
      return;
    }
    setPasswordSaving(true);
    setPasswordError('');
    try {
      await updateAdminPassword(passwordTarget.id, newPassword);
      setPasswordSuccessId(passwordTarget.id);
      setPasswordTarget(null);
      setNewPassword('');
      setTimeout(() => setPasswordSuccessId(null), 2500);
    } catch (err) {
      setPasswordError('Failed to update password. Please try again.');
    } finally {
      setPasswordSaving(false);
    }
  };

  const initials = (name = '') =>
    name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  const q = search.toLowerCase();
  const filtered = admins.filter((a) =>
    !q ||
    a.fullName?.toLowerCase().includes(q) ||
    a.email?.toLowerCase().includes(q) ||
    a.username?.toLowerCase().includes(q)
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const activeCount = admins.filter((a) => a.enabled).length;
  const disabledCount = admins.length - activeCount;

  if (error && !loading) {
    return (
      <div className="max-w-5xl mx-auto flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-sm px-4 py-3">
        <HiOutlineExclamationCircle className="w-4 h-4 shrink-0" />
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Table card */}
      <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 pt-4 pb-3 border-b border-slate-50">
          <h2 className="text-sm font-semibold text-slate-700">
            Admins <span className="text-slate-400 font-normal">({filtered.length})</span>
          </h2>
          <div className="relative">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search admins..."
              className="pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 w-56 text-slate-800"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase border-b border-slate-50">
                <th className="px-4 py-3 text-left">Admin</th>
                <th className="px-4 py-3 text-left hidden md:table-cell">Email</th>
                <th className="px-4 py-3 text-left hidden md:table-cell">Phone</th>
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
                    No admins found.
                  </td>
                </tr>
              ) : paginated.map((admin) => (
                <tr key={admin.id || admin.username} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-100 to-violet-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {admin.profilePicture
                          ? <img src={admin.profilePicture} alt={admin.fullName} className="w-full h-full object-cover" />
                          : <span className="text-sm font-semibold text-slate-500">{initials(admin.fullName) || 'AD'}</span>
                        }
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">{admin.fullName}</p>
                        <p className="text-xs text-slate-400 truncate">@{admin.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 hidden md:table-cell truncate max-w-[160px]">{admin.email || '—'}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 hidden md:table-cell">{admin.phoneNumber || '—'}</td>
                  <td className="px-4 py-3">
                    {admin.enabled ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-emerald-50 text-emerald-700 border-emerald-100">
                        <HiOutlineCheckCircle className="w-3 h-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-rose-50 text-rose-600 border-rose-100">
                        <HiOutlineXCircle className="w-3 h-3" /> Disabled
                      </span>
                    )}
                    {passwordSuccessId === admin.id && (
                      <span className="ml-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-600">
                        Updated
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 hidden lg:table-cell">{formatDate(admin.joinedAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => openPasswordModal(admin)} title="Update password"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-sky-700 hover:bg-slate-100 transition-all cursor-pointer">
                        <HiOutlineKey className="w-4 h-4" />
                      </button>
                      {onRevoke && (
                        <button
                          onClick={() => setConfirmTarget(admin)}
                          disabled={revokingId === admin.id}
                          title="Revoke access"
                          className="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-50 transition-all cursor-pointer"
                        >
                          <HiOutlineBan className="w-4 h-4" />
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

      {/* Revoke confirm modal */}
      {confirmTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setConfirmTarget(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center">
                <HiOutlineBan className="w-5 h-5 text-rose-500" />
              </div>
              <div>
                <p className="font-semibold text-slate-800">Revoke admin access</p>
                <p className="text-xs text-slate-400">@{confirmTarget.username}</p>
              </div>
            </div>
            <p className="text-sm text-slate-500">
              This admin will immediately lose access to the dashboard. You can grant
              access again later if needed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmTarget(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleRevoke}
                className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold bg-rose-500 hover:bg-rose-600 transition-all"
              >
                Revoke
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update password modal */}
      {passwordTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => !passwordSaving && setPasswordTarget(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-sky-50 flex items-center justify-center">
                  <HiOutlineKey className="w-5 h-5 text-sky-500" />
                </div>
                <div>
                  <p className="font-semibold text-slate-800">Update password</p>
                  <p className="text-xs text-slate-400">@{passwordTarget.username}</p>
                </div>
              </div>
              <button onClick={() => !passwordSaving && setPasswordTarget(null)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-all">
                <HiOutlineX className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1.5 block">
                New password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <HiOutlineEyeOff className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
                </button>
              </div>
              {passwordError && (
                <p className="text-xs text-rose-500 mt-1.5">{passwordError}</p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setPasswordTarget(null)}
                disabled={passwordSaving}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdatePassword}
                disabled={passwordSaving}
                className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold bg-sky-500 hover:bg-sky-600 transition-all disabled:opacity-50"
              >
                {passwordSaving ? 'Saving…' : 'Update password'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminList;