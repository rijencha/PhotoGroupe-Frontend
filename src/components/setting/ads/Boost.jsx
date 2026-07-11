import { useEffect, useState } from 'react';
import { Rocket, Clock, CheckCircle2, XCircle, History, TrendingUp } from 'lucide-react';
import { createBoost, getBoostHistory } from '../../../services/adsService';
import { initiateBoostPayment, submitEsewaForm } from '../../../services/esewaService';
import PaymentSelection from '../../../ui/PaymentSelection';

const PRESETS = [3, 7, 14, 30];
const BOOST_RATE_PER_DAY = 200; // ⚠️ keep in sync with AdPricingConfig.BOOST_RATE_PER_DAY

const STATUS_STYLES = {
    ACTIVE: {
        label: 'Active',
        icon: CheckCircle2,
        dot: 'bg-sky-500',
        classes: 'bg-sky-50 text-sky-600 border-sky-200 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-900',
    },
    PENDING_PAYMENT: {
        label: 'Pending payment',
        icon: Clock,
        dot: 'bg-amber-500',
        classes: 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900',
    },
    EXPIRED: {
        label: 'Expired',
        icon: History,
        dot: 'bg-slate-400',
        classes: 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
    },
    CANCELLED: {
        label: 'Cancelled',
        icon: XCircle,
        dot: 'bg-red-500',
        classes: 'bg-red-50 text-red-600 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900',
    },
};

const dateFormatter = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
});

const formatDate = (value) => (value ? dateFormatter.format(new Date(value)) : '—');

function StatusBadge({ status }) {
    const meta = STATUS_STYLES[status] ?? STATUS_STYLES.EXPIRED;
    const Icon = meta.icon;
    return (
        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${meta.classes}`}>
            <Icon size={12} />
            {meta.label}
        </span>
    );
}

function HistorySkeleton() {
    return (
        <div className="space-y-3">
            {[0, 1, 2].map((i) => (
                <div
                    key={i}
                    className="rounded-xl border border-slate-100 dark:border-slate-800 p-3.5 animate-pulse"
                >
                    <div className="h-3.5 w-24 rounded bg-slate-150 dark:bg-slate-800 mb-2.5" />
                    <div className="h-2.5 w-36 rounded bg-slate-100 dark:bg-slate-800/70" />
                </div>
            ))}
        </div>
    );
}

function BoostHistoryList({ history, loading, error }) {
    if (loading) return <HistorySkeleton />;

    if (error) {
        return (
            <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900 rounded-xl px-4 py-3">
                {error}
            </div>
        );
    }

    if (!history.length) {
        return (
            <div className="flex flex-col items-center justify-center text-center py-10 px-4">
                <div className="h-11 w-11 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
                    <Rocket size={18} className="text-slate-400 dark:text-slate-500" />
                </div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    No boosts yet
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-[200px]">
                    Your purchased boosts will show up here once you buy one.
                </p>
            </div>
        );
    }

    return (
        <ul className="space-y-3">
            {history.map((b) => {
                const meta = STATUS_STYLES[b.status] ?? STATUS_STYLES.EXPIRED;
                return (
                    <li
                        key={b.id}
                        className="group relative rounded-xl border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-white dark:bg-black p-3.5 transition-colors"
                    >
                        {/* status accent bar */}
                        <span className={`absolute left-0 top-3 bottom-3 w-[3px] rounded-full ${meta.dot}`} />

                        <div className="pl-3 flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                        {b.daysPurchased} day{b.daysPurchased === 1 ? '' : 's'}
                                    </span>
                                    <StatusBadge status={b.status} />
                                </div>
                                <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
                                    {b.status === 'ACTIVE'
                                        ? `Featured until ${formatDate(b.endAt)}`
                                        : b.status === 'PENDING_PAYMENT'
                                        ? `Purchased ${formatDate(b.createdAt)} — awaiting payment`
                                        : `${formatDate(b.startAt)} → ${formatDate(b.endAt)}`}
                                </p>
                            </div>
                            <span className="shrink-0 text-sm font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                                NPR {Number(b.amountPaid).toLocaleString()}
                            </span>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}

export default function Boost() {
    const [days, setDays] = useState(7);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [createdBoost, setCreatedBoost] = useState(null); // holds result after create
    const [payLoading, setPayLoading] = useState(false);
    const [payError, setPayError] = useState(null);

    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [historyError, setHistoryError] = useState(null);

    const loadHistory = async () => {
        setHistoryLoading(true);
        setHistoryError(null);
        try {
            const data = await getBoostHistory();
            setHistory(data);
        } catch (err) {
            setHistoryError(err.message);
        } finally {
            setHistoryLoading(false);
        }
    };

    useEffect(() => {
        loadHistory();
    }, []);

    const price = days > 0 ? days * BOOST_RATE_PER_DAY : 0;
    const activeCount = history.filter((b) => b.status === 'ACTIVE').length;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const result = await createBoost(days);
            setCreatedBoost(result); // triggers PaymentSelection to render
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handlePayWithEsewa = async () => {
        setPayError(null);
        setPayLoading(true);
        try {
            const formData = await initiateBoostPayment(createdBoost.id);
            submitEsewaForm(formData); // redirects to eSewa
        } catch (err) {
            setPayError(err.message);
            setPayLoading(false);
        }
    };

    if (createdBoost) {
        return (
            <PaymentSelection
                pkg={{ name: `Profile Boost — ${days} day${days === 1 ? '' : 's'}`, price: createdBoost.price ?? createdBoost.amount ?? price }}
                booking={null}
                onPayWithEsewa={handlePayWithEsewa}
                onClose={() => setCreatedBoost(null)}
                loading={payLoading}
                error={payError}
            />
        );
    }

    return (
        <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start max-w-5xl">

            {/* ── Left: boost purchase form ───────────────────────── */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black p-6">
                <div className="flex items-center gap-2 mb-1">
                    <Rocket size={18} className="text-sky-500" />
                    <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                        Boost Your Profile
                    </h2>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                    Get ranked higher in photographer search results for a limited time.
                </p>

                {error && (
                    <div className="mb-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900 rounded-xl px-4 py-3">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-2">
                            Boost duration
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {PRESETS.map((d) => (
                                <button
                                    type="button"
                                    key={d}
                                    onClick={() => setDays(d)}
                                    className={`px-4 py-2 rounded-xl text-sm border transition ${
                                        days === d
                                            ? 'bg-sky-500 text-white border-sky-500'
                                            : 'bg-white dark:bg-black text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                                    }`}
                                >
                                    {d} days
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1">
                            Custom days
                        </label>
                        <input
                            type="number"
                            min={1}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-400"
                            value={days}
                            onChange={(e) => setDays(Number(e.target.value))}
                        />
                    </div>

                    <div className="rounded-xl bg-slate-50 dark:bg-slate-900/50 px-4 py-3 flex items-center justify-between">
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                            Total price ({days || 0} day{days === 1 ? '' : 's'} × NPR {BOOST_RATE_PER_DAY})
                        </span>
                        <span className="text-base font-bold text-slate-800 dark:text-slate-100">
                            NPR {price.toLocaleString()}
                        </span>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-600 disabled:opacity-60 transition-colors"
                    >
                        {loading ? 'Boosting…' : `Boost for ${days} day${days === 1 ? '' : 's'} — NPR ${price.toLocaleString()}`}
                    </button>
                </form>
            </div>

            {/* ── Right: boost history sidebar ────────────────────── */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black overflow-hidden lg:sticky lg:top-6">
                <div className="px-5 pt-5 pb-4 bg-slate-50/60 dark:bg-slate-900/40 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <History size={16} className="text-slate-400 dark:text-slate-500" />
                            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                Boost history
                            </h2>
                        </div>
                        {activeCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 text-[11px] font-semibold px-2 py-0.5">
                                <TrendingUp size={11} />
                                {activeCount} active
                            </span>
                        )}
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                        Every boost you've purchased, past and present.
                    </p>
                </div>

                <div className="px-5 py-4 max-h-[520px] overflow-y-auto">
                    <BoostHistoryList history={history} loading={historyLoading} error={historyError} />
                </div>
            </div>
        </div>
    );
}