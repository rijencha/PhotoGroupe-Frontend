import React, { useState, useEffect, useMemo } from 'react';
import {
    HiOutlineSearch, HiOutlineDownload, HiOutlineRefresh, HiOutlineDeviceMobile, HiOutlineExclamationCircle,
} from 'react-icons/hi';
import { getAllWithdrawalsAdmin, downloadWithdrawalReceipt } from '../../../services/withdrawalService';
import Pagination from '../../../ui/Pagination';
import { HiOutlineBuildingLibrary } from 'react-icons/hi2';
import ReceiptModal from '../../photographer/revenue/ReceiptModal';

const formatRs = (n) => `Rs ${Number(n).toLocaleString('en-IN')}`;
const formatDate = (iso) => iso ? new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
}) : '—';

const initials = (name = '') =>
    name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

const STATUS_STYLE = {
    PENDING:    'bg-amber-50 text-amber-600 border-amber-100',
    PROCESSING: 'bg-sky-50 text-sky-600 border-sky-100',
    COMPLETED:  'bg-emerald-50 text-emerald-700 border-emerald-100',
    FAILED:     'bg-rose-50 text-rose-600 border-rose-100',
};

const STATUS_OPTIONS = ['All statuses', 'PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'];
const PAGE_SIZE = 10;

// ReceiptModal expects { id, date, method, detail, ref, amount, status } for withdrawals —
// this adapts the admin withdrawal shape (requestedAt/account/reference) to that.
const toReceiptShape = (w) => ({
    id: w.id,
    date: formatDate(w.requestedAt),
    method: w.account?.type === 'BANK' ? 'Bank' : 'eSewa',
    detail: w.account ? `${w.account.label} · ${w.account.maskedDetail}` : '—',
    holderName: w.account?.holderName ?? '—',   // ← added
    ref: w.reference ?? '—',
    amount: w.amount,
    status: w.status === 'COMPLETED' ? 'Completed'
        : w.status === 'PROCESSING' ? 'Processing'
        : w.status === 'FAILED' ? 'Failed'
        : 'Pending',
});

export default function WithdrawalList({ refreshKey }) {
    const [items, setItems] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All statuses');
    const [page, setPage] = useState(1);
    const [downloadingId, setDownloadingId] = useState(null);
    const [activeReceipt, setActiveReceipt] = useState(null);

    const load = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await getAllWithdrawalsAdmin({
                status: statusFilter === 'All statuses' ? undefined : statusFilter,
                page: page - 1,
                size: PAGE_SIZE,
            });
            setItems(data?.content ?? []);
            setTotalPages(data?.totalPages ?? 1);
        } catch (err) {
            setError('Failed to load withdrawals.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, [statusFilter, page, refreshKey]);

    const q = search.toLowerCase();
    const filtered = useMemo(() => items.filter((w) =>
        !q ||
        w.photographerName?.toLowerCase().includes(q) ||
        w.photographerUsername?.toLowerCase().includes(q) ||
        w.reference?.toLowerCase().includes(q)
    ), [items, q]);

    const handleDownload = async (w) => {
        if (w.status !== 'COMPLETED' || downloadingId) return;
        setDownloadingId(w.id);
        try {
            await downloadWithdrawalReceipt(w.id);
        } catch (err) {
            setError('Failed to download receipt.');
        } finally {
            setDownloadingId(null);
        }
    };

    return (
        <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 pt-4 pb-3 border-b border-slate-50">
                <h2 className="text-sm font-semibold text-slate-700">
                    All withdrawals <span className="text-slate-400 font-normal">({filtered.length})</span>
                </h2>
                <div className="flex items-center gap-2">
                    <select
                        value={statusFilter}
                        onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                        className="px-3 py-2 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 text-slate-700"
                    >
                        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <div className="relative">
                        <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name or reference…"
                            className="pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200 w-56 text-slate-800"
                        />
                    </div>
                    <button
                        onClick={load}
                        className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
                        title="Refresh"
                    >
                        <HiOutlineRefresh className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-2 px-5 py-3 bg-rose-50 border-b border-rose-100 text-sm text-rose-600">
                    <HiOutlineExclamationCircle className="w-4 h-4 shrink-0" />
                    {error}
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase border-b border-slate-50">
                            <th className="px-5 py-3 text-left">Photographer</th>
                            <th className="px-5 py-3 text-left hidden md:table-cell">Account</th>
                            <th className="px-5 py-3 text-right">Amount</th>
                            <th className="px-5 py-3 text-left hidden lg:table-cell">Requested</th>
                            <th className="px-5 py-3 text-left">Status</th>
                            <th className="px-5 py-3 text-right">Receipt</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            [...Array(4)].map((_, i) => (
                                <tr key={i} className="border-b border-slate-50">
                                    {[...Array(6)].map((_, j) => (
                                        <td key={j} className="px-5 py-3">
                                            <div className="h-4 bg-slate-100 animate-pulse rounded-md" />
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : filtered.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-5 py-12 text-center text-slate-400 text-sm">
                                    No withdrawals match this filter.
                                </td>
                            </tr>
                        ) : filtered.map((w) => (
                            <tr
                                key={w.id}
                                onClick={() => setActiveReceipt(w)}
                                className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors cursor-pointer"
                            >
                                <td className="px-5 py-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-100 to-violet-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                            {w.photographerProfilePicture
                                                ? <img src={w.photographerProfilePicture} alt="" className="w-full h-full object-cover" />
                                                : <span className="text-xs font-semibold text-slate-500">{initials(w.photographerName)}</span>}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-slate-800 truncate">{w.photographerName}</p>
                                            <p className="text-xs text-slate-400 truncate">@{w.photographerUsername}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-5 py-3 hidden md:table-cell">
                                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                                        {w.account?.type === 'BANK' ? <HiOutlineBuildingLibrary className="w-3.5 h-3.5 text-slate-400" /> : <HiOutlineDeviceMobile className="w-3.5 h-3.5 text-slate-400" />}
                                        {w.account?.label} · {w.account?.maskedDetail}
                                    </div>
                                </td>
                                <td className="px-5 py-3 text-right font-mono text-sm font-semibold text-slate-800">{formatRs(w.amount)}</td>
                                <td className="px-5 py-3 text-xs text-slate-500 hidden lg:table-cell">{formatDate(w.requestedAt)}</td>
                                <td className="px-5 py-3">
                                    <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold border ${STATUS_STYLE[w.status] ?? 'bg-slate-50 text-slate-500 border-slate-100'}`}>
                                        {w.status}
                                    </span>
                                    {w.status === 'FAILED' && w.failureReason && (
                                        <p className="text-[11px] text-rose-400 mt-1 max-w-[160px] truncate" title={w.failureReason}>
                                            {w.failureReason}
                                        </p>
                                    )}
                                </td>
                                <td className="px-5 py-3 text-right">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDownload(w); }}
                                        disabled={w.status !== 'COMPLETED' || downloadingId === w.id}
                                        title={w.status === 'COMPLETED' ? 'Download receipt' : 'Available once completed'}
                                        className="p-1.5 rounded-lg text-slate-400 hover:text-sky-600 hover:bg-sky-50 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                                    >
                                        <HiOutlineDownload className={`w-4 h-4 ${downloadingId === w.id ? 'animate-pulse' : ''}`} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {!loading && totalPages > 1 && (
                <div className="px-5 border-t border-slate-50">
                    <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
                </div>
            )}

            {activeReceipt && (
                <ReceiptModal
                    receipt={toReceiptShape(activeReceipt)}
                    type="withdrawal"
                    onClose={() => setActiveReceipt(null)}
                />
            )}
        </div>
    );
}