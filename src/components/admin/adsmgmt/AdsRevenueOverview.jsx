import React, { useState, useEffect, useMemo } from 'react';
import {
    HiOutlineSpeakerphone,
    HiOutlineTemplate,
    HiOutlineTrendingUp,
    HiOutlineExclamationCircle,
    HiOutlineChartPie,
} from 'react-icons/hi';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { getAdsRevenue } from '../../../services/adsAdminService';

const money = (n) => `Rs ${(n ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const DONUT_COLORS = ['#2563eb', '#7c3aed'];

const StatCard = ({ icon: Icon, iconBg, iconColor, label, value, sub, loading }) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
                <p className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">
                    {label}
                </p>
                {loading ? (
                    <div className="h-8 w-28 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md mb-2" />
                ) : (
                    <p className="text-2xl font-semibold text-slate-900 dark:text-white leading-tight mb-1">
                        {value}
                    </p>
                )}
                {!loading && sub && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{sub}</p>
                )}
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
                <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
        </div>
    </div>
);

const RevenueSplitChart = ({ data, loading }) => {
    const total = useMemo(() => data.reduce((s, d) => s + d.value, 0), [data]);

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 mb-1">
                <HiOutlineChartPie className="w-4 h-4 text-slate-500" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Revenue Split</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Banner vs. boost revenue share</p>

            {loading ? (
                <div className="h-48 flex items-center justify-center">
                    <div className="w-36 h-36 rounded-full border-8 border-slate-100 dark:border-slate-800 animate-pulse" />
                </div>
            ) : total === 0 ? (
                <div className="h-48 flex items-center justify-center">
                    <p className="text-xs text-slate-400 dark:text-slate-500">No ad revenue recorded yet.</p>
                </div>
            ) : (
                <div className="flex items-center gap-6">
                    <div className="h-48 w-48 relative flex-shrink-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={58}
                                    outerRadius={82}
                                    paddingAngle={3}
                                    stroke="none"
                                >
                                    {data.map((entry, i) => (
                                        <Cell key={entry.name} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value, name, props) => [
                                        `${money(props.payload.amount)} (${value}%)`,
                                        name,
                                    ]}
                                    contentStyle={{ fontSize: 12, borderRadius: 10 }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-lg font-semibold text-slate-900 dark:text-white">100%</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">tracked</span>
                        </div>
                    </div>

                    <div className="flex-1 space-y-3">
                        {data.map((entry, i) => (
                            <div key={entry.name} className="flex items-center gap-2.5 text-sm">
                                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                                <span className="text-slate-600 dark:text-slate-300 flex-1">{entry.name}</span>
                                <span className="font-semibold text-slate-700 dark:text-slate-200">{entry.value}%</span>
                                <span className="text-xs text-slate-400 dark:text-slate-500 w-20 text-right">{money(entry.amount)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

const AdsRevenueOverview = () => {
    const [revenue, setRevenue] = useState({
        bannerRevenue: 0,
        boostRevenue: 0,
        totalRevenue: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;
        getAdsRevenue()
            .then((data) => {
                if (cancelled) return;
                setRevenue({
                    bannerRevenue: data.bannerRevenue ?? 0,
                    boostRevenue: data.boostRevenue ?? 0,
                    totalRevenue: data.totalRevenue ?? 0,
                });
            })
            .catch((err) => {
                if (cancelled) return;
                console.error('Ads revenue fetch error:', err);
                setError('Failed to load ads revenue.');
            })
            .finally(() => !cancelled && setLoading(false));
        return () => { cancelled = true; };
    }, []);

    const bannerShare = revenue.totalRevenue > 0
        ? Math.round((revenue.bannerRevenue / revenue.totalRevenue) * 100)
        : 0;
    const boostShare = revenue.totalRevenue > 0
        ? Math.round((revenue.boostRevenue / revenue.totalRevenue) * 100)
        : 0;

    const pieData = useMemo(() => ([
        { name: 'Banners', value: bannerShare, amount: revenue.bannerRevenue },
        { name: 'Boosts', value: boostShare, amount: revenue.boostRevenue },
    ]), [bannerShare, boostShare, revenue.bannerRevenue, revenue.boostRevenue]);

    const statCards = [
        {
            icon: HiOutlineTrendingUp,
            iconBg: 'bg-blue-50 dark:bg-blue-500/10',
            iconColor: 'text-blue-600 dark:text-blue-400',
            label: 'Total Ads Revenue',
            value: money(revenue.totalRevenue),
            sub: 'banners + boosts, all-time',
        },
        {
            icon: HiOutlineTemplate,
            iconBg: 'bg-slate-100 dark:bg-slate-800',
            iconColor: 'text-slate-600 dark:text-slate-300',
            label: 'Banner Revenue',
            value: money(revenue.bannerRevenue),
            sub: `${bannerShare}% of total`,
        },
        {
            icon: HiOutlineSpeakerphone,
            iconBg: 'bg-violet-50 dark:bg-violet-500/10',
            iconColor: 'text-violet-600 dark:text-violet-400',
            label: 'Boost Revenue',
            value: money(revenue.boostRevenue),
            sub: `${boostShare}% of total`,
        },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Ads Revenue</h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Platform earnings from banner ads and photographer boosts.
                </p>
            </div>

            {error && (
                <div className="flex items-center gap-2 px-4 py-3 bg-rose-50 border border-rose-100 rounded-xl text-sm text-rose-600 dark:bg-rose-500/10 dark:border-rose-500/20 dark:text-rose-300">
                    <HiOutlineExclamationCircle className="w-4 h-4 shrink-0" />
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {statCards.map((c, i) => (
                    <StatCard key={i} {...c} loading={loading} />
                ))}
            </div>

            <RevenueSplitChart data={pieData} loading={loading} />
        </div>
    );
};

export default AdsRevenueOverview;