import React, { useState, useEffect, useCallback } from 'react';
import {
    HiOutlineCash, HiOutlineClock, HiOutlineCheckCircle, HiOutlineXCircle,
} from 'react-icons/hi';
import { getAllWithdrawalsAdmin } from '../../services/withdrawalService';
import WithdrawalQueue from '../../components/admin/withdrawal/WithdrawalQueue';
import WithdrawalList from '../../components/admin/withdrawal/WithdrawalList';


const formatRs = (n) => `Rs ${Number(n).toLocaleString('en-IN')}`;

const StatCard = ({ icon: Icon, iconColor, iconBg, label, value, sub, loading }) => (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 flex items-start justify-between gap-3 hover:border-slate-200 hover:shadow-sm transition-all">
        <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">{label}</p>
            {loading ? (
                <div className="h-7 w-20 bg-slate-100 animate-pulse rounded-md" />
            ) : (
                <p className="text-2xl font-semibold text-slate-800 leading-tight">{value}</p>
            )}
            {sub && !loading && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
    </div>
);

export default function RequestWithdrawal() {
    const [stats, setStats] = useState(null);
    const [statsLoading, setStatsLoading] = useState(true);
    const [refreshKey, setRefreshKey] = useState(0);

    const loadStats = useCallback(async () => {
        setStatsLoading(true);
        try {
            // Pull a large page to compute overview totals client-side.
            // If withdrawal volume grows large, this should move to a
            // dedicated backend summary endpoint instead.
            const data = await getAllWithdrawalsAdmin({ page: 0, size: 1000 });
            const all = data?.content ?? [];

            const byStatus = (status) => all.filter((w) => w.status === status);
            const sum = (list) => list.reduce((s, w) => s + Number(w.amount), 0);

            setStats({
                total: all.length,
                totalAmount: sum(all),
                pending: byStatus('PENDING').length + byStatus('PROCESSING').length,
                pendingAmount: sum([...byStatus('PENDING'), ...byStatus('PROCESSING')]),
                completed: byStatus('COMPLETED').length,
                completedAmount: sum(byStatus('COMPLETED')),
                failed: byStatus('FAILED').length,
                failedAmount: sum(byStatus('FAILED')),
            });
        } catch {
            setStats(null);
        } finally {
            setStatsLoading(false);
        }
    }, []);

    useEffect(() => { loadStats(); }, [loadStats, refreshKey]);

    const handleQueueChanged = () => setRefreshKey((k) => k + 1);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Withdrawals</h1>
                <p className="mt-1 text-sm text-slate-500">
                    Review pending payout requests and track withdrawal history across all photographers.
                </p>
            </div>

            {/* Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    icon={HiOutlineCash} iconColor="text-slate-500" iconBg="bg-slate-100"
                    label="Total requests" value={stats?.total ?? 0}
                    sub={stats ? formatRs(stats.totalAmount) : null} loading={statsLoading}
                />
                <StatCard
                    icon={HiOutlineClock} iconColor="text-amber-600" iconBg="bg-amber-50"
                    label="Pending" value={stats?.pending ?? 0}
                    sub={stats ? formatRs(stats.pendingAmount) : null} loading={statsLoading}
                />
                <StatCard
                    icon={HiOutlineCheckCircle} iconColor="text-emerald-600" iconBg="bg-emerald-50"
                    label="Completed" value={stats?.completed ?? 0}
                    sub={stats ? formatRs(stats.completedAmount) : null} loading={statsLoading}
                />
                <StatCard
                    icon={HiOutlineXCircle} iconColor="text-rose-500" iconBg="bg-rose-50"
                    label="Failed / Cancelled" value={stats?.failed ?? 0}
                    sub={stats ? formatRs(stats.failedAmount) : null} loading={statsLoading}
                />
            </div>

            {/* Action queue */}
            <WithdrawalQueue onChanged={handleQueueChanged} />

            {/* Full history */}
            <WithdrawalList refreshKey={refreshKey} />
        </div>
    );
}