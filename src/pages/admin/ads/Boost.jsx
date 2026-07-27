import React, { useState, useEffect, useCallback } from 'react';
import {
    HiOutlineSparkles,
    HiOutlineCheckCircle,
    HiOutlineClock,
    HiOutlineExclamationCircle,
} from 'react-icons/hi';
import { Star, MapPin, Rocket } from 'lucide-react';
import { getAllBoosts } from '../../../services/adsAdminService';
import { getTopPhotographers } from '../../../services/user';
import BoostList from '../../../components/admin/adsmgmt/BoostList';
import { HiOutlineTrophy } from 'react-icons/hi2';

// ─── Stat Card ─────────────────────────────────────────────────────────────
const StatCard = ({ icon: Icon, iconColor, label, value, loading }) => (
    <div className="bg-white rounded-xl p-4 border border-slate-200 flex-1 min-w-[140px] hover:border-slate-200 hover:shadow-sm transition-all">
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

const RANK_STYLE = {
    0: 'bg-amber-50 text-amber-600 border-amber-100',
    1: 'bg-slate-100 text-slate-500 border-slate-200',
    2: 'bg-orange-50 text-orange-500 border-orange-100',
};

const boostDateFormatter = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
});
const formatBoostEndDate = (value) => (value ? boostDateFormatter.format(new Date(value)) : null);

// ─── Top Photographers panel — same visual language as PhotographersSection ─
const TopPhotographersPanel = ({ photographers, loading }) => {
    return (
        <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden h-full flex flex-col">
            <div className="flex items-center gap-2 px-4 pt-4 pb-3 border-b border-slate-50 shrink-0">
                <HiOutlineTrophy className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-semibold text-slate-800">Top Photographers</h3>
            </div>

            {loading ? (
                <div className="p-4 space-y-3">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="h-16 bg-slate-100 animate-pulse rounded-xl" />
                    ))}
                </div>
            ) : photographers.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 p-6 text-center">
                    <Rocket className="w-8 h-8 text-slate-200" />
                    <p className="text-xs text-slate-400">No photographers found.</p>
                </div>
            ) : (
                <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
                    {photographers.map((p, i) => {
                        const boostEndLabel = p.promoted ? formatBoostEndDate(p.boostEndAt) : null;
                        return (
                            <div key={p.id} className="flex items-start gap-3 px-4 py-3">
                                <span className={`w-6 h-6 flex-shrink-0 mt-0.5 rounded-full border flex items-center justify-center text-[11px] font-bold ${RANK_STYLE[i] ?? 'bg-slate-50 text-slate-400 border-slate-100'}`}>
                                    {i + 1}
                                </span>

                                <div className="relative flex-shrink-0">
                                    <div className="w-10 h-10 rounded-md bg-sky-100 text-sky-700 flex items-center justify-center font-semibold text-xs overflow-hidden">
                                        {p.profilePicture
                                            ? <img src={p.profilePicture} className="w-full h-full object-cover" alt={p.fullName} />
                                            : <span>{p.fullName?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}</span>
                                        }
                                    </div>
                                    {p.promoted && (
                                        <span className="absolute -top-1.5 -right-1.5 flex items-center justify-center w-4 h-4 rounded-full bg-sky-500 text-white shadow-sm">
                                            <Rocket className="w-2.5 h-2.5" />
                                        </span>
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-slate-700 truncate">{p.fullName}</p>

                                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5 flex-wrap">
                                        <span className="flex items-center gap-1">
                                            <Star className="w-3 h-3 fill-sky-400 text-sky-400" />
                                            <strong className="text-slate-700">
                                                {p.averageRating > 0 ? p.averageRating : '—'}
                                            </strong>
                                        </span>
                                        <span>{p.reviewCount ?? 0} reviews</span>
                                        <span>·</span>
                                        <span>{p.pinCount ?? 0} pins</span>
                                    </div>

                                    <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-1">
                                        <MapPin className="w-3 h-3" />
                                        {p.location ?? 'Unknown'}
                                    </div>

                                    {boostEndLabel && (
                                        <p className="flex items-center gap-1 text-[11px] font-medium text-sky-600 mt-1">
                                            <Rocket className="w-3 h-3" />
                                            Featured until {boostEndLabel}
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const Boost = () => {
    const [totalCount, setTotalCount] = useState(0);
    const [activeCount, setActiveCount] = useState(0);
    const [pendingCount, setPendingCount] = useState(0);
    const [topPhotographers, setTopPhotographers] = useState([]);
    const [statsLoading, setStatsLoading] = useState(true);
    const [error, setError] = useState('');

    const loadStats = useCallback(async () => {
        setStatsLoading(true);
        try {
            const [boostData, photographerList] = await Promise.all([
                getAllBoosts(0, 1000),
                getTopPhotographers(8),
            ]);

            const all = boostData.content ?? boostData ?? [];
            setTotalCount(boostData.totalElements ?? all.length);
            setActiveCount(all.filter(b => b.status === 'ACTIVE').length);
            setPendingCount(all.filter(b => b.status === 'PENDING_REVIEW' || b.status === 'PENDING_PAYMENT').length);

            // Backend already returns photographers ranked by weighted score — don't re-sort
            setTopPhotographers(photographerList ?? []);
        } catch {
            setError('Failed to load boost stats.');
        } finally {
            setStatsLoading(false);
        }
    }, []);

    useEffect(() => { loadStats(); }, [loadStats]);

    return (
        <div className="space-y-6">

            {/* Heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Boosts</h1>
                <p className="mt-1 text-sm text-slate-500">
                    Manage featured photographer placements across the platform.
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
                <StatCard icon={HiOutlineSparkles}    iconColor="text-violet-500"  label="Total Boosts"   value={totalCount}   loading={statsLoading} />
                <StatCard icon={HiOutlineCheckCircle} iconColor="text-emerald-500" label="Active"         value={activeCount}  loading={statsLoading} />
                <StatCard icon={HiOutlineClock}       iconColor="text-amber-500"   label="Pending Review" value={pendingCount} loading={statsLoading} />
            </div>

            {/* List + Top photographers, side by side */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
                <div className="lg:col-span-2">
                    <BoostList />
                </div>
                <div className="lg:col-span-1 lg:sticky lg:top-4">
                    <TopPhotographersPanel photographers={topPhotographers} loading={statsLoading} />
                </div>
            </div>

        </div>
    );
};

export default Boost;