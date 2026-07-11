import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  HiOutlineUserGroup,
  HiOutlineShieldCheck,
  HiOutlineShieldExclamation,
  HiOutlineTrendingUp,
  HiOutlinePlus,
  HiOutlineX,
  HiOutlineCheckCircle,
} from 'react-icons/hi';
import AdminCreate from '../../components/superAdmin/adminSignup/AdminCreate';
import AdminList from '../../components/superAdmin/adminSignup/AdminList';
import { getAdminList, revokeAdmin } from '../../services/admin';

const REVOKED_COUNT_KEY = 'admin_revoked_count';

const buildGrowthSeries = (admins) => {
  if (!admins.length) return [];

  const byMonth = admins.reduce((acc, admin) => {
    if (!admin.createdAt) return acc;
    const date = new Date(admin.createdAt);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const sortedKeys = Object.keys(byMonth).sort();
  let cumulative = 0;
  return sortedKeys.map((key) => {
    cumulative += byMonth[key];
    const [year, month] = key.split('-');
    const label = new Date(year, month - 1).toLocaleString('default', {
      month: 'short',
      year: '2-digit',
    });
    return { month: label, total: cumulative, added: byMonth[key] };
  });
};

const StatCard = ({ icon: Icon, iconBg, iconColor, label, value, loading, sub }) => (
  <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-6 flex flex-col justify-center">
    <div className="flex items-center gap-2 mb-2">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${iconBg}`}>
        <Icon className={`w-4 h-4 ${iconColor}`} />
      </div>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
        {label}
      </p>
    </div>
    {loading ? (
      <div className="h-9 w-16 rounded-md bg-slate-100 animate-pulse" />
    ) : (
      <p className="text-3xl font-bold text-slate-800">{value}</p>
    )}
    {sub && !loading && (
      <p className="text-xs text-slate-400 mt-1">{sub}</p>
    )}
  </div>
);

const GrowthTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="bg-white border border-slate-100 rounded-xl px-3.5 py-2.5 shadow-lg text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      <div className="flex items-center justify-between gap-4">
        <span className="text-slate-500">Total admins</span>
        <span className="font-semibold text-slate-700">{point.total}</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-slate-500">Added that month</span>
        <span className="font-semibold text-sky-600">+{point.added}</span>
      </div>
    </div>
  );
};

const CreateAdmin = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [listKey, setListKey] = useState(0);
  const [toast, setToast] = useState('');
  const [revokedCount, setRevokedCount] = useState(() => {
    const stored = localStorage.getItem(REVOKED_COUNT_KEY);
    return stored ? parseInt(stored, 10) || 0 : 0;
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadAdmins = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminList();
      setAdmins(Array.isArray(data) ? data : data?.content || []);
    } catch (err) {
      setError('Failed to load admin overview');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const handleCreated = () => {
    setShowCreate(false);
    loadAdmins();
    setListKey((k) => k + 1);
    showToast('Admin created successfully.');
  };

  const handleRevoke = async (adminId) => {
    await revokeAdmin(adminId);
    loadAdmins();

    // NOTE: the backend doesn't currently keep a history of revoked admins
    // (revoking just flips role → USER, so they drop out of getAllAdmins()).
    // This counter is a client-side session tally as an approximation.
    // For an accurate lifetime count, add a backend audit log/endpoint.
    setRevokedCount((prev) => {
      const next = prev + 1;
      localStorage.setItem(REVOKED_COUNT_KEY, String(next));
      return next;
    });

    showToast('Admin access revoked.');
  };

  const activeCount = admins.filter((a) => a.enabled).length;
  const growthData = buildGrowthSeries(admins);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Admin management</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage who has access to the dashboard.</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold px-4 py-2.5 shadow-sm transition-all"
        >
          <HiOutlinePlus className="w-4 h-4" />
          Create admin
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-sm px-4 py-3">
          {error}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={HiOutlineUserGroup}
          iconBg="bg-sky-50"
          iconColor="text-sky-500"
          label="Total admins"
          value={admins.length}
          loading={loading}
          sub="Includes super admins"
        />
        <StatCard
          icon={HiOutlineShieldCheck}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-500"
          label="Active admins"
          value={activeCount}
          loading={loading}
          sub={`${admins.length - activeCount} disabled`}
        />
        <StatCard
          icon={HiOutlineShieldExclamation}
          iconBg="bg-rose-50"
          iconColor="text-rose-500"
          label="Revoked"
          value={revokedCount}
          loading={loading}
          sub="This session"
        />
      </div>

      {/* Growth chart */}
      <div className="rounded-2xl border border-slate-100 bg-white shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
            <HiOutlineTrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Admin growth over time
            </p>
            <p className="text-[11px] text-slate-400">Cumulative admins added by month</p>
          </div>
        </div>
        {loading ? (
          <div className="h-52 rounded-md bg-slate-100 animate-pulse" />
        ) : growthData.length === 0 ? (
          <p className="text-sm text-slate-400 py-14 text-center">
            Not enough data to chart yet.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={growthData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="adminGrowthFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <Tooltip content={<GrowthTooltip />} />
              <Area
                type="monotone"
                dataKey="total"
                stroke="#0ea5e9"
                strokeWidth={2.5}
                fill="url(#adminGrowthFill)"
                dot={{ r: 3, fill: '#0ea5e9', strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* List */}
      <AdminList key={listKey} onRevoke={handleRevoke} />

      {/* Create modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-sm px-4"
          onClick={() => setShowCreate(false)}
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg relative">
            <button
              onClick={() => setShowCreate(false)}
              className="absolute -top-3 -right-3 z-10 h-8 w-8 rounded-full bg-white shadow border border-slate-100 text-slate-400 flex items-center justify-center hover:bg-slate-50 transition-colors"
            >
              <HiOutlineX className="w-4 h-4" />
            </button>
            <AdminCreate onSuccess={handleCreated} />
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

export default CreateAdmin;