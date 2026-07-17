import React, { useState, useEffect } from 'react';
import {
    HiOutlineClock, HiOutlineCheckCircle, HiOutlineXCircle,
    HiOutlineRefresh, HiOutlineExclamationCircle, HiOutlineX, HiOutlineDeviceMobile,
} from 'react-icons/hi';
import {
    getPendingWithdrawalsAdmin, markWithdrawalProcessing,
    markWithdrawalCompleted, markWithdrawalFailed,
} from '../../../services/withdrawalService';
import { HiOutlineBuildingLibrary } from 'react-icons/hi2';

const formatRs = (n) => `Rs ${Number(n).toLocaleString('en-IN')}`;
const formatDate = (iso) => iso ? new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
}) : '—';

const initials = (name = '') =>
    name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

// ── Action modal (Complete / Fail — both need a text input) ────────────────
function ActionModal({ mode, withdrawal, onClose, onConfirm, submitting }) {
    const [value, setValue] = useState('');
    const isComplete = mode === 'complete';

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isComplete ? 'bg-emerald-50' : 'bg-rose-50'}`}>
                            {isComplete
                                ? <HiOutlineCheckCircle className="w-5 h-5 text-emerald-500" />
                                : <HiOutlineXCircle className="w-5 h-5 text-rose-500" />}
                        </div>
                        <div>
                            <p className="font-semibold text-slate-800">
                                {isComplete ? 'Complete withdrawal' : 'Mark as failed'}
                            </p>
                            <p className="text-xs text-slate-400">
                                {formatRs(withdrawal.amount)} · @{withdrawal.photographerUsername}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-all">
                        <HiOutlineX className="w-5 h-5" />
                    </button>
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">
                        {isComplete ? 'Payment reference' : 'Failure reason'}
                    </label>
                    <input
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        placeholder={isComplete ? 'e.g. BNK-90112' : 'e.g. Invalid account number'}
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-200"
                    />
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(value)}
                        disabled={!value.trim() || submitting}
                        className={`flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-50 ${
                            isComplete ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-rose-500 hover:bg-rose-600'
                        }`}
                    >
                        {submitting ? 'Submitting…' : isComplete ? 'Mark completed' : 'Mark failed'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function WithdrawalQueue({ onChanged }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actingId, setActingId] = useState(null);
    const [modal, setModal] = useState(null); // { mode: 'complete'|'fail', withdrawal }
    const [toast, setToast] = useState('');

    const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

    const load = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await getPendingWithdrawalsAdmin({ page: 0, size: 50 });
            setItems(data?.content ?? []);
        } catch (err) {
            setError('Failed to load pending withdrawals.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const handleProcess = async (w) => {
        setActingId(w.id);
        try {
            await markWithdrawalProcessing(w.id);
            setItems((prev) => prev.map((x) => x.id === w.id ? { ...x, status: 'PROCESSING' } : x));
            showToast('Marked as processing.');
            onChanged?.();
        } catch (err) {
            setError('Failed to update withdrawal.');
        } finally {
            setActingId(null);
        }
    };

    const handleConfirmAction = async (value) => {
        if (!modal) return;
        const { mode, withdrawal } = modal;
        setActingId(withdrawal.id);
        try {
            if (mode === 'complete') {
                await markWithdrawalCompleted(withdrawal.id, value);
                showToast('Withdrawal completed.');
            } else {
                await markWithdrawalFailed(withdrawal.id, value);
                showToast('Withdrawal marked as failed.');
            }
            setItems((prev) => prev.filter((x) => x.id !== withdrawal.id));
            onChanged?.();
        } catch (err) {
            setError('Failed to submit action.');
        } finally {
            setActingId(null);
            setModal(null);
        }
    };

    return (
        <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3 border-b border-slate-50">
                <div className="flex items-center gap-2">
                    <HiOutlineClock className="w-4 h-4 text-amber-500" />
                    <h2 className="text-sm font-semibold text-slate-700">
                        Action queue <span className="text-slate-400 font-normal">({items.length})</span>
                    </h2>
                </div>
                <button
                    onClick={load}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
                    title="Refresh"
                >
                    <HiOutlineRefresh className="w-4 h-4" />
                </button>
            </div>

            {error && (
                <div className="flex items-center gap-2 px-5 py-3 bg-rose-50 border-b border-rose-100 text-sm text-rose-600">
                    <HiOutlineExclamationCircle className="w-4 h-4 shrink-0" />
                    {error}
                </div>
            )}

            <div className="divide-y divide-slate-50">
                {loading ? (
                    [...Array(3)].map((_, i) => (
                        <div key={i} className="flex items-center gap-3 px-5 py-4 animate-pulse">
                            <div className="w-10 h-10 rounded-full bg-slate-100 flex-shrink-0" />
                            <div className="flex-1 space-y-2">
                                <div className="h-3 bg-slate-100 rounded w-1/3" />
                                <div className="h-2.5 bg-slate-50 rounded w-1/2" />
                            </div>
                        </div>
                    ))
                ) : items.length === 0 ? (
                    <div className="py-9 text-center">
                        <HiOutlineCheckCircle className="w-20 h-20 text-emerald-200 mx-auto mb-2" />
                        <p className="text-sm text-slate-500">All caught up — nothing pending review.</p>
                    </div>
                ) : items.map((w) => (
                    <div key={w.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                        <div className="flex items-center gap-3 min-w-[220px]">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-100 to-violet-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                {w.photographerProfilePicture
                                    ? <img src={w.photographerProfilePicture} alt="" className="w-full h-full object-cover" />
                                    : <span className="text-sm font-semibold text-slate-500">{initials(w.photographerName)}</span>}
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-800 truncate">{w.photographerName}</p>
                                <p className="text-xs text-slate-400 truncate">@{w.photographerUsername}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            {w.account?.type === 'BANK' ? <HiOutlineBuildingLibrary className="w-3.5 h-3.5" /> : <HiOutlineDeviceMobile className="w-3.5 h-3.5" />}
                            {w.account?.label} · {w.account?.maskedDetail}
                        </div>

                        <div className="text-right">
                            <p className="font-mono text-sm font-semibold text-slate-800">{formatRs(w.amount)}</p>
                            <p className="text-[11px] text-slate-400">{formatDate(w.requestedAt)}</p>
                        </div>

                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            w.status === 'PROCESSING' ? 'bg-sky-50 text-sky-600' : 'bg-amber-50 text-amber-600'
                        }`}>
                            {w.status === 'PROCESSING' ? 'Processing' : 'Pending'}
                        </span>

                        <div className="flex items-center gap-1.5">
                            {w.status !== 'PROCESSING' && (
                                <button
                                    onClick={() => handleProcess(w)}
                                    disabled={actingId === w.id}
                                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-sky-600 hover:bg-sky-50 disabled:opacity-50 transition-all"
                                >
                                    Start processing
                                </button>
                            )}
                            <button
                                onClick={() => setModal({ mode: 'complete', withdrawal: w })}
                                disabled={actingId === w.id}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-600 hover:bg-emerald-50 disabled:opacity-50 transition-all"
                            >
                                Complete
                            </button>
                            <button
                                onClick={() => setModal({ mode: 'fail', withdrawal: w })}
                                disabled={actingId === w.id}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-500 hover:bg-rose-50 disabled:opacity-50 transition-all"
                            >
                                Fail
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {modal && (
                <ActionModal
                    mode={modal.mode}
                    withdrawal={modal.withdrawal}
                    onClose={() => setModal(null)}
                    onConfirm={handleConfirmAction}
                    submitting={actingId === modal.withdrawal.id}
                />
            )}

            {toast && (
                <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-slate-800 text-white text-sm px-4 py-3 rounded-xl shadow-lg">
                    <HiOutlineCheckCircle className="w-4 h-4 text-emerald-400" />
                    {toast}
                </div>
            )}
        </div>
    );
}