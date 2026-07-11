import React, { useState, useEffect, useCallback } from 'react';
import {
    HiOutlineTemplate,
    HiOutlineCheckCircle,
    HiOutlineClock,
    HiOutlineExclamationCircle,
    HiOutlineX,
    HiOutlineExternalLink,
    HiOutlinePhotograph,
} from 'react-icons/hi';
import { getAllBanners, getBannerReviewQueue } from '../../../services/adsAdminService';
import BannerQueue from '../../../components/admin/adsmgmt/BannerQueue';
import BannerList from '../../../components/admin/adsmgmt/BannerList';

const money = (n) => `Rs ${(n ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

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

// ─── Status Badge ─────────────────────────────────────────────────────────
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

// ─── Banner Preview (inline side panel, not an overlay) ─────────────────────
const BannerPreview = ({ banner, onClose }) => {
    return (
        <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden h-full flex flex-col">
            <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3 border-b border-slate-50 shrink-0">
                <h3 className="text-sm font-semibold text-slate-800">Preview</h3>
                {banner && (
                    <button
                        onClick={onClose}
                        className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all"
                        title="Close preview"
                    >
                        <HiOutlineX className="w-4 h-4" />
                    </button>
                )}
            </div>

            {!banner ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 p-6 text-center">
                    <HiOutlinePhotograph className="w-8 h-8 text-slate-200" />
                    <p className="text-xs text-slate-400">Click a banner thumbnail to preview it here.</p>
                </div>
            ) : (
                <div className="flex-1 overflow-y-auto">
                    {/* Image */}
                    <div className="bg-slate-50">
                        {banner.imageUrl ? (
                            <img
                                src={banner.imageUrl}
                                alt={banner.title}
                                className="w-full max-h-[220px] object-contain"
                            />
                        ) : (
                            <div className="w-full h-40 flex items-center justify-center">
                                <HiOutlinePhotograph className="w-8 h-8 text-slate-300" />
                            </div>
                        )}
                    </div>

                    {/* Details */}
                    <div className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm font-semibold text-slate-800 leading-snug">{banner.title}</h4>
                            <StatusBadge status={banner.status} />
                        </div>

                        {banner.targetUrl && (
                            <a
                                href={banner.targetUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-1 text-xs text-sky-500 hover:underline break-all"
                            >
                                <HiOutlineExternalLink className="w-3 h-3 shrink-0" /> {banner.targetUrl}
                            </a>
                        )}

                        <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                            <div>
                                <p className="font-semibold tracking-widest text-slate-400 uppercase text-[10px]">Advertiser</p>
                                <p className="text-slate-700 mt-0.5">@{banner.advertiserUsername}</p>
                            </div>
                            <div>
                                <p className="font-semibold tracking-widest text-slate-400 uppercase text-[10px]">Slot</p>
                                <p className="text-slate-700 mt-0.5">{banner.slot ?? '—'}</p>
                            </div>
                            <div>
                                <p className="font-semibold tracking-widest text-slate-400 uppercase text-[10px]">Amount</p>
                                <p className="text-slate-700 mt-0.5">{money(banner.amountPaid)}</p>
                            </div>
                            {banner.daysPurchased != null && (
                                <div>
                                    <p className="font-semibold tracking-widest text-slate-400 uppercase text-[10px]">Days</p>
                                    <p className="text-slate-700 mt-0.5">{banner.daysPurchased}</p>
                                </div>
                            )}
                            {banner.createdAt && (
                                <div>
                                    <p className="font-semibold tracking-widest text-slate-400 uppercase text-[10px]">Submitted</p>
                                    <p className="text-slate-700 mt-0.5">{new Date(banner.createdAt).toLocaleDateString()}</p>
                                </div>
                            )}
                            {banner.endAt && (
                                <div>
                                    <p className="font-semibold tracking-widest text-slate-400 uppercase text-[10px]">Ends</p>
                                    <p className="text-slate-700 mt-0.5">{new Date(banner.endAt).toLocaleDateString()}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const Banner = () => {
    const [totalCount, setTotalCount] = useState(0);
    const [activeCount, setActiveCount] = useState(0);
    const [pendingCount, setPendingCount] = useState(0);
    const [statsLoading, setStatsLoading] = useState(true);
    const [error, setError] = useState('');
    const [previewTarget, setPreviewTarget] = useState(null);

    const loadStats = useCallback(async () => {
        setStatsLoading(true);
        try {
            const [allData, queueData] = await Promise.all([
                getAllBanners(0, 1000),
                getBannerReviewQueue(0, 1000),
            ]);
            const all = allData.content ?? allData ?? [];
            setTotalCount(allData.totalElements ?? all.length);
            setActiveCount(all.filter(b => b.status === 'ACTIVE').length);
            setPendingCount((queueData.content ?? queueData ?? []).length);
        } catch {
            setError('Failed to load banner stats.');
        } finally {
            setStatsLoading(false);
        }
    }, []);

    useEffect(() => { loadStats(); }, [loadStats]);

    const refreshStats = () => loadStats();

    return (
        <div className="space-y-6">

            {/* Heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Banners</h1>
                <p className="mt-1 text-sm text-slate-500">
                    Review, approve, and manage banner ads across the platform.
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
                <StatCard icon={HiOutlineTemplate}    iconColor="text-sky-500"     label="Total Banners"  value={totalCount}   loading={statsLoading} />
                <StatCard icon={HiOutlineCheckCircle} iconColor="text-emerald-500" label="Active"         value={activeCount}  loading={statsLoading} />
                <StatCard icon={HiOutlineClock}       iconColor="text-amber-500"   label="Pending Review" value={pendingCount} loading={statsLoading} />
            </div>

            {/* Queue + Preview, side by side */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
                <div className="lg:col-span-2">
                    <BannerQueue onAction={refreshStats} onPreview={setPreviewTarget} />
                </div>
                <div className="lg:col-span-1 lg:sticky lg:top-4">
                    <BannerPreview banner={previewTarget} onClose={() => setPreviewTarget(null)} />
                </div>
            </div>

            {/* Full banner list (clicking a thumbnail here also updates the panel above) */}
            <BannerList onAction={refreshStats} onPreview={setPreviewTarget} />

        </div>
    );
};

export default Banner;