import { useState } from 'react';
import {
    HiOutlineCheckCircle,
    HiOutlineClock,
    HiOutlineChevronDown,
    HiOutlineChevronUp,
    HiOutlineLightningBolt,
    HiOutlineStar,
    HiOutlineArrowRight,
} from 'react-icons/hi';

const normalizeStatus = (raw) => {
    if (!raw) return 'PENDING';
    const map = {
        SENT:           'PENDING',
        PENDING:        'PENDING',
        COUNTERED:      'COUNTER_OFFERED',   // backend → frontend
        COUNTER_OFFERED:'COUNTER_OFFERED',
        RE_COUNTERED:   'RE_COUNTERED',
        ACCEPTED:       'ACCEPTED',
        REJECTED:       'REJECTED',
        CANCELLED:      'CANCELLED',
    };
    return map[raw] ?? 'PENDING';
};

// ─── Status config ────────────────────────────────────────────
// Dot + label rather than a heavy bordered pill — quieter, reads
// faster at a glance inside a chat thread.
const STATUS = {
    PENDING:         { label: 'Awaiting response', dot: 'bg-amber-400 dark:bg-amber-500',   text: 'text-amber-600 dark:text-amber-400'   },
    COUNTER_OFFERED: { label: 'Counter offered',    dot: 'bg-sky-400 dark:bg-sky-500',     text: 'text-sky-600 dark:text-sky-400'     },
    RE_COUNTERED:    { label: 'Revised offer',      dot: 'bg-violet-400 dark:bg-violet-500',  dot2: true, text: 'text-violet-600 dark:text-violet-400'  },
    ACCEPTED:        { label: 'Accepted',           dot: 'bg-emerald-400 dark:bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' },
    REJECTED:        { label: 'Declined',           dot: 'bg-rose-400 dark:bg-rose-500',    text: 'text-rose-500 dark:text-rose-400'    },
    CANCELLED:       { label: 'Cancelled',          dot: 'bg-slate-300 dark:bg-slate-600',   text: 'text-slate-400 dark:text-slate-500'   },
};

const StatusTag = ({ status }) => {
    const s = STATUS[status] ?? STATUS.PENDING;
    return (
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${s.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
            {s.label}
        </span>
    );
};

// Package type → accent theme. Keeps the card's icon chip, ring and
// price accent all drawn from one source so the two types stay
// visually distinct without adding more color to the palette.
const TYPE_THEME = {
    PREMIUM: { icon: HiOutlineStar,         chipBg: 'bg-violet-50 dark:bg-violet-950/40', chipText: 'text-violet-500 dark:text-violet-400', label: 'Premium package' },
    CUSTOM:  { icon: HiOutlineLightningBolt, chipBg: 'bg-sky-50 dark:bg-sky-950/40',    chipText: 'text-sky-500 dark:text-sky-400',    label: 'Custom package'  },
};

// ─── Price input row ──────────────────────────────────────────
const PriceInput = ({ value, onChange, placeholder = 'Your offer…', label }) => (
    <label className="flex flex-col gap-1.5">
        {label && (
            <span className="text-[10.5px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {label}
            </span>
        )}
        <div className="flex items-center gap-1.5 bg-white dark:bg-black border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 focus-within:ring-2 focus-within:ring-sky-200 dark:focus-within:ring-sky-500/30 focus-within:border-sky-300 dark:focus-within:border-sky-500 transition">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">Rs</span>
            <input
                type="number"
                min="0"
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                className="flex-1 text-sm font-semibold text-slate-800 dark:text-slate-100 bg-transparent outline-none placeholder-slate-300 dark:placeholder-slate-600 min-w-0 tabular-nums"
            />
        </div>
    </label>
);

// ─── Action buttons ───────────────────────────────────────────
const ActionBtn = ({ onClick, disabled, loading, variant = 'primary', children }) => {
    const base = 'flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 active:scale-[0.98]';
    const variants = {
        primary: 'bg-sky-500 dark:bg-sky-500 hover:bg-sky-600 dark:hover:bg-sky-400 text-white shadow-sm shadow-sky-500/20',
        success: 'bg-emerald-500 dark:bg-emerald-500 hover:bg-emerald-600 dark:hover:bg-emerald-400 text-white shadow-sm shadow-emerald-500/20',
        ghost:   'bg-white dark:bg-black border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300',
        danger:  'bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-rose-600 dark:text-rose-400',
        violet:  'bg-violet-500 dark:bg-violet-500 hover:bg-violet-600 dark:hover:bg-violet-400 text-white shadow-sm shadow-violet-500/20',
    };
    return (
        <button onClick={onClick} disabled={disabled || loading} className={`${base} ${variants[variant]}`}>
            {loading
                ? <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                : children
            }
        </button>
    );
};


const PackageMessageCard = ({
    pkg,
    isMe,
    onConfirm,
    onNegotiate,
    onAcceptCounter,
    onReCounter,
    loadingAction,
}) => {
    const [showNegotiate,  setShowNegotiate]  = useState(false);
    const [showReCounter,  setShowReCounter]  = useState(false);
    const [counterPrice,   setCounterPrice]   = useState('');
    const [reCounterPrice, setReCounterPrice] = useState('');

    // Normalize backend status → canonical frontend key
    const status = normalizeStatus(pkg.status);

    const isCustom    = pkg.packageType === 'CUSTOM';
    const isPremium   = pkg.packageType === 'PREMIUM';
    const isFinished  = ['ACCEPTED', 'REJECTED', 'CANCELLED'].includes(status);
    const lastBy = pkg.lastActionBy ?? 'PHOTOGRAPHER'; // safe default
    const isResponder = !isMe;
    const clientCanAct = isResponder && lastBy === 'PHOTOGRAPHER' && status === 'PENDING' && !isFinished;

    const photographerCanAct = isResponder && lastBy === 'CLIENT' && status === 'COUNTER_OFFERED' && !isFinished;

    // Whether we're in a re-counter round (affects button label)
    const isReCounterRound = clientCanAct && (pkg.negotiationRound ?? 1) > 1;
    const displayPrice = (() => {
        if (status === 'COUNTER_OFFERED' && pkg.counterPrice != null) return pkg.counterPrice;
        return pkg.price;
    })();

    // "Original" price for strikethrough — only meaningful when counterPrice exists
    const originalPrice = status === 'COUNTER_OFFERED' ? pkg.price : null;

    const theme = TYPE_THEME[pkg.packageType] ?? TYPE_THEME.CUSTOM;
    const TypeIcon = theme.icon;

    const handleNegotiate = () => {
        if (!counterPrice || Number(counterPrice) <= 0) return;
        onNegotiate?.(pkg, Number(counterPrice));
        setShowNegotiate(false);
        setCounterPrice('');
    };

    const handleReCounter = () => {
        if (!reCounterPrice || Number(reCounterPrice) <= 0) return;
        onReCounter?.(pkg, Number(reCounterPrice));
        setShowReCounter(false);
        setReCounterPrice('');
    };

    return (
        <div className={`rounded-2xl overflow-hidden bg-white dark:bg-neutral-900 border transition-shadow ${
            isFinished
                ? 'border-slate-200 dark:border-slate-700'
                : 'border-slate-200 dark:border-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none hover:shadow-[0_2px_10px_rgba(15,23,42,0.06)] dark:hover:shadow-none'
        }`}>

            {/* ── Card header ──────────────────────────────────── */}
            <div className="px-4 pt-4 pb-3">
                <div className="flex items-start justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${theme.chipBg}`}>
                            <TypeIcon className={`w-3.5 h-3.5 ${theme.chipText}`} />
                        </span>
                        <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider truncate">
                            {theme.label}
                        </span>
                    </div>
                    <StatusTag status={status} />
                </div>

                <p className="font-bold text-slate-800 dark:text-slate-100 text-[17px] leading-snug mb-1">
                    {pkg.name || 'Untitled Package'}
                </p>
                {pkg.description && (
                    <p className="text-[12.5px] text-slate-400 dark:text-slate-500 leading-relaxed line-clamp-2">
                        {pkg.description}
                    </p>
                )}
            </div>

            {/* ── Pricing row ───────────────────────────────────── */}
            <div className="mx-4 h-px bg-slate-100 dark:bg-slate-800" />
            <div className="px-4 py-3.5 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                    <span className="text-[10.5px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">
                        {status === 'COUNTER_OFFERED' ? 'Counter offer' :
                         status === 'RE_COUNTERED'    ? 'Revised offer' : 'Price'}
                    </span>
                    <div className="flex items-baseline gap-3">
                        <div className="flex items-baseline gap-1">
                            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">Rs</span>
                            <span className="text-xl font-bold text-slate-800 dark:text-slate-100 leading-none tabular-nums">
                                {Number(displayPrice).toLocaleString()}
                            </span>
                        </div>
                        {originalPrice != null && Number(originalPrice) !== Number(displayPrice) && (
                            <span className="text-[11px] text-slate-300 dark:text-slate-600 line-through tabular-nums">
                                Rs {Number(originalPrice).toLocaleString()}
                            </span>
                        )}
                    </div>
                </div>

                {pkg.deliveryDays != null && (
                    <div className="text-right flex-shrink-0 pl-4 border-l border-slate-100 dark:border-slate-800">
                        <span className="text-[10.5px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">Delivery</span>
                        <div className="flex items-center gap-1 justify-end">
                            <HiOutlineClock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 tabular-nums">{pkg.deliveryDays}d</span>
                        </div>
                    </div>
                )}
            </div>

            {/* ── Negotiation round indicator ───────────────────── */}
            {pkg.negotiationRound > 1 && !isFinished && (
                <div className="px-4 pb-3 -mt-1 flex items-center gap-1.5">
                    <div className="flex items-center gap-0.5">
                        {Array.from({ length: pkg.negotiationRound }).map((_, i) => (
                            <span
                                key={i}
                                className={`h-1 rounded-full transition-all ${
                                    i === pkg.negotiationRound - 1 ? 'w-4 bg-slate-400 dark:bg-slate-500' : 'w-1.5 bg-slate-200 dark:bg-slate-700'
                                }`}
                            />
                        ))}
                    </div>
                    <span className="text-[10.5px] text-slate-400 dark:text-slate-500 font-medium">
                        Round {pkg.negotiationRound}
                        {status === 'COUNTER_OFFERED' && ' · client countered'}
                        {status === 'RE_COUNTERED' && ' · offer revised'}
                    </span>
                </div>
            )}

            {/* ── Actions ──────────────────────────────────────── */}
            {!isFinished && (
                <div className="px-3.5 pb-3.5 pt-0.5 space-y-2">

                    {/* CLIENT: received package or photographer's revised offer */}
                    {clientCanAct && (
                        <>
                            <div className="flex gap-2 pt-1">
                                <ActionBtn
                                    variant="success"
                                    onClick={() => onConfirm?.(pkg)}
                                    loading={loadingAction === 'confirm'}
                                    disabled={!!loadingAction}
                                >
                                    <HiOutlineCheckCircle className="w-3.5 h-3.5" /> Accept
                                </ActionBtn>
                                {isCustom && (
                                    <ActionBtn
                                        variant="ghost"
                                        onClick={() => setShowNegotiate(v => !v)}
                                        disabled={!!loadingAction}
                                    >
                                        {showNegotiate
                                            ? <><HiOutlineChevronUp className="w-3.5 h-3.5" /> Cancel</>
                                            : <><HiOutlineArrowRight className="w-3.5 h-3.5" />
                                                {isReCounterRound ? 'Counter again' : 'Negotiate'}</>
                                        }
                                    </ActionBtn>
                                )}
                            </div>

                            {showNegotiate && isCustom && (
                                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3 space-y-3 animate-[fadeIn_0.15s_ease-out]">
                                    <PriceInput
                                        value={counterPrice}
                                        onChange={setCounterPrice}
                                        label="Your counter offer"
                                        placeholder={`e.g. ${Math.round(Number(displayPrice) * 0.9).toLocaleString()}`}
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => { setShowNegotiate(false); setCounterPrice(''); }}
                                            className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-white dark:bg-black border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition"
                                        >
                                            Cancel
                                        </button>
                                        <ActionBtn
                                            variant="primary"
                                            onClick={handleNegotiate}
                                            loading={loadingAction === 'negotiate'}
                                            disabled={!!loadingAction || !counterPrice}
                                        >
                                            Send offer
                                        </ActionBtn>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* PHOTOGRAPHER: client countered (COUNTER_OFFERED) */}
                    {photographerCanAct && (
                        <>
                            <div className="flex gap-2 pt-1">
                                <ActionBtn
                                    variant="success"
                                    onClick={() => onAcceptCounter?.(pkg)}
                                    loading={loadingAction === 'acceptCounter'}
                                    disabled={!!loadingAction}
                                >
                                    <HiOutlineCheckCircle className="w-3.5 h-3.5" /> Accept
                                </ActionBtn>
                                <ActionBtn
                                    variant="violet"
                                    onClick={() => setShowReCounter(v => !v)}
                                    disabled={!!loadingAction}
                                >
                                    {showReCounter
                                        ? <><HiOutlineChevronUp className="w-3.5 h-3.5" /> Cancel</>
                                        : <><HiOutlineArrowRight className="w-3.5 h-3.5" /> Re-counter</>
                                    }
                                </ActionBtn>
                            </div>

                            {showReCounter && (
                                <div className="rounded-xl bg-violet-50/50 dark:bg-violet-950/20 p-3 space-y-3 animate-[fadeIn_0.15s_ease-out]">
                                    <PriceInput
                                        value={reCounterPrice}
                                        onChange={setReCounterPrice}
                                        label="Your revised offer"
                                        placeholder={`e.g. ${Math.round(Number(pkg.counterPrice ?? pkg.price) * 0.95).toLocaleString()}`}
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => { setShowReCounter(false); setReCounterPrice(''); }}
                                            className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-white dark:bg-black border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition"
                                        >
                                            Cancel
                                        </button>
                                        <ActionBtn
                                            variant="violet"
                                            onClick={handleReCounter}
                                            loading={loadingAction === 'reCounter'}
                                            disabled={!!loadingAction || !reCounterPrice}
                                        >
                                            Send offer
                                        </ActionBtn>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* Waiting state — shown to whoever just acted (isMe=true) */}
                    {isMe && !isFinished && status === 'PENDING' && (
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center pt-1.5 pb-0.5">
                            Waiting for client response…
                        </p>
                    )}
                    {isMe && !isFinished && status === 'COUNTER_OFFERED' && (
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center pt-1.5 pb-0.5">
                            Waiting for photographer…
                        </p>
                    )}
                </div>
            )}

            {/* ── Final states ─────────────────────────────────── */}
            {isFinished && (
                <div className={`mx-4 mb-4 mt-1 py-2 rounded-xl flex items-center justify-center gap-1.5 text-[11.5px] font-medium ${
                    status === 'ACCEPTED' ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40' :
                    status === 'REJECTED' ? 'text-rose-500 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40' :
                                            'text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-900'
                }`}>
                    {status === 'ACCEPTED' && <HiOutlineCheckCircle className="w-3.5 h-3.5" />}
                    {status === 'ACCEPTED' ? 'Package accepted — booking confirmed' :
                     status === 'REJECTED' ? 'Package declined' :
                                             'Package cancelled'}
                </div>
            )}
        </div>
    );
};

export default PackageMessageCard;