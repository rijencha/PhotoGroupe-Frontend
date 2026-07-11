import { useState } from 'react';
import {
    HiOutlineDeviceMobile,
    HiOutlineCash,
    HiOutlineInformationCircle,
    HiOutlineLockClosed,
    HiOutlineShieldCheck,
    HiOutlineStar,
    HiOutlineLightningBolt,
    HiOutlineX,
} from 'react-icons/hi';

// ─── eSewa mark ────────────────────────────────────────────────
const EsewaMark = ({ className = 'w-9 h-9', variant = 'solid' }) => (
    <div
        className={`${className} rounded-xl flex items-center justify-center shrink-0 ${
            variant === 'solid' ? 'bg-[#60BB46] text-white' : 'bg-white dark:bg-black text-[#60BB46]'
        }`}
    >
        <span className="font-black text-lg leading-none">e</span>
    </div>
);

const PACKAGE_TYPE_ICON = {
    PREMIUM: HiOutlineStar,
    CUSTOM: HiOutlineLightningBolt,
};

// ─── Payment method definitions ───────────────────────────────
const METHODS = [
    {
        id: 'ESEWA',
        name: 'eSewa',
        tagline: 'Pay from your eSewa wallet or linked bank',
        available: true,
    },
    {
        id: 'KHALTI',
        name: 'Khalti',
        tagline: 'Digital wallet payment',
        available: false,
    },
    {
        id: 'BANK',
        name: 'Bank Transfer',
        tagline: 'Direct transfer to PhotoGroupe',
        available: false,
    },
];

// ─── Payment method card ──────────────────────────────────────
const PaymentMethodCard = ({ method, selected, onSelect }) => {
    const disabled = !method.available;

    return (
        <button
            type="button"
            onClick={() => !disabled && onSelect(method.id)}
            disabled={disabled}
            className={`w-full flex items-center gap-3 rounded-2xl border p-4 text-left transition
                ${selected
                    ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/40 ring-2 ring-emerald-200 dark:ring-emerald-800'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-black hover:border-slate-300 dark:hover:border-slate-600'}
                ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
            {method.id === 'ESEWA' ? (
                <EsewaMark />
            ) : (
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    {method.id === 'KHALTI'
                        ? <HiOutlineDeviceMobile className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                        : <HiOutlineCash className="w-4 h-4 text-slate-400 dark:text-slate-500" />}
                </div>
            )}

            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">{method.name}</span>
                    {!method.available && (
                        <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-full">
                            Coming soon
                        </span>
                    )}
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">{method.tagline}</p>
            </div>

            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition
                ${selected ? 'border-emerald-500' : 'border-slate-200 dark:border-slate-700'}`}
            >
                {selected && <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />}
            </div>
        </button>
    );
};

// ─── eSewa login / no-account instructions ───────────────────
const EsewaInstructions = () => (
    <div className="rounded-2xl border border-emerald-100 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 space-y-3">
        <div className="flex items-center gap-2">
            <HiOutlineInformationCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">
                Before you continue
            </span>
        </div>

        <ol className="space-y-2.5 text-[12px] text-slate-600 dark:text-slate-300 leading-relaxed">
            <li className="flex gap-2">
                <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">1.</span>
                <span>
                    Tapping <strong>Pay with eSewa</strong> opens eSewa's secure payment page for this booking.
                </span>
            </li>
            <li className="flex gap-2">
                <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">2.</span>
                <span>
                    <strong>Already have an eSewa account?</strong> Log in with your eSewa ID (phone number)
                    and password or MPIN, then confirm the amount to complete payment.
                </span>
            </li>
            <li className="flex gap-2">
                <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">3.</span>
                <span>
                    <strong>Not logged in or don't have an account?</strong> On the eSewa screen, tap{' '}
                    <em>"Sign up"</em> to create a free account in a couple of minutes — or use the option
                    to pay via mobile banking / connect IPS without creating an eSewa wallet.
                </span>
            </li>
            <li className="flex gap-2">
                <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">4.</span>
                <span>
                    Once payment succeeds, you'll be redirected back to PhotoGroupe and this booking will
                    be marked as paid automatically.
                </span>
            </li>
        </ol>

        <div className="flex items-start gap-2 pt-2 border-t border-emerald-100/80 dark:border-emerald-900/80 text-[11px] text-slate-400 dark:text-slate-500">
            <HiOutlineLockClosed className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>
                Payment is processed entirely on eSewa's platform — PhotoGroupe never sees your eSewa
                credentials.
            </span>
        </div>
    </div>
);

// ─── Price row ─────────────────────────────────────────────────
const PriceRow = ({ label, value, bold }) => (
    <div className="flex items-center justify-between">
        <span className={`${bold ? 'text-sm font-bold text-slate-800 dark:text-slate-100' : 'text-sm text-slate-400 dark:text-slate-500'}`}>
            {label}
        </span>
        <span className={`${bold ? 'text-base font-bold text-slate-800 dark:text-slate-100' : 'text-sm font-semibold text-slate-600 dark:text-slate-300'}`}>
            {value}
        </span>
    </div>
);

// ─── Main component ────────────────────────────────────────────
const PaymentSelection = ({
    pkg = {
        name: 'Premium Wedding Package',
        packageType: 'PREMIUM',
        price: 45000,
        deliveryDays: 14,
    },
    booking = {
        eventTitle: 'Sarah & Raj — Wedding',
        eventDate: 'Dec 12, 2026',
        photographerName: 'Aakash Shrestha',
    },
    onPayWithEsewa,
    onClose,
    loading = false,
    error = null,
}) => {
    const [selected, setSelected] = useState('ESEWA');

    const amount = Number(pkg?.counterPrice ?? pkg?.price ?? 0);
    const TypeIcon = PACKAGE_TYPE_ICON[pkg?.packageType] ?? HiOutlineStar;

    const handlePay = () => {
        if (selected === 'ESEWA') onPayWithEsewa?.(pkg);
    };

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6">
            <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Complete your payment</h1>
                    <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Choose how you'd like to pay for this booking.</p>
                </div>
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition shrink-0 mt-0.5"
                    >
                        <HiOutlineX className="w-5 h-5" />
                    </button>
                )}
            </div>

            <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">

                {/* ── Left: payment method selection ───────────────── */}
                <div className="space-y-3">
                    <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                        Payment method
                    </span>

                    {METHODS.map(method => (
                        <PaymentMethodCard
                            key={method.id}
                            method={method}
                            selected={selected === method.id}
                            onSelect={setSelected}
                        />
                    ))}

                    {selected === 'ESEWA' && <EsewaInstructions />}
                </div>

                {/* ── Right: order summary ─────────────────────────── */}
                <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-black shadow-sm overflow-hidden lg:sticky lg:top-6">
                    <div className="px-5 pt-5 pb-4 bg-slate-50/60 dark:bg-slate-900/40 border-b border-slate-100 dark:border-slate-800">
                        <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                            Order summary
                        </span>
                    </div>

                    <div className="px-5 py-4 space-y-4">
                        {/* Package */}
                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-950/40 flex items-center justify-center shrink-0">
                                <TypeIcon className="w-4 h-4 text-violet-500 dark:text-violet-400" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">
                                    {pkg?.name ?? 'Package'}
                                </p>
                                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                                    {pkg?.packageType === 'PREMIUM' ? 'Premium package'
                                        : pkg?.packageType === 'CUSTOM' ? 'Custom package'
                                        : 'Booking'}
                                    {pkg?.deliveryDays != null && ` · ${pkg.deliveryDays} day delivery`}
                                </p>
                            </div>
                        </div>

                        {/* Booking details */}
                        {booking && (
                            <div className="rounded-xl bg-slate-50/80 dark:bg-slate-900/50 p-3 space-y-1.5">
                                {booking.eventTitle && (
                                    <div className="flex justify-between gap-3 text-[12px]">
                                        <span className="text-slate-400 dark:text-slate-500 shrink-0">Event</span>
                                        <span className="font-semibold text-slate-700 dark:text-slate-200 text-right truncate">
                                            {booking.eventTitle}
                                        </span>
                                    </div>
                                )}
                                {booking.eventDate && (
                                    <div className="flex justify-between gap-3 text-[12px]">
                                        <span className="text-slate-400 dark:text-slate-500 shrink-0">Date</span>
                                        <span className="font-semibold text-slate-700 dark:text-slate-200">{booking.eventDate}</span>
                                    </div>
                                )}
                                {booking.photographerName && (
                                    <div className="flex justify-between gap-3 text-[12px]">
                                        <span className="text-slate-400 dark:text-slate-500 shrink-0">Photographer</span>
                                        <span className="font-semibold text-slate-700 dark:text-slate-200 text-right truncate">
                                            {booking.photographerName}
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Price breakdown */}
                        <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2">
                            <PriceRow label="Package price" value={`NPR ${amount.toLocaleString()}`} />
                            <div className="border-t border-dashed border-slate-100 dark:border-slate-800 pt-2">
                                <PriceRow label="Total due" value={`NPR ${amount.toLocaleString()}`} bold />
                            </div>
                        </div>
                    </div>

                    {/* Pay button */}
                    <div className="px-5 pb-5">
                        <button
                            onClick={handlePay}
                            disabled={selected !== 'ESEWA' || loading}
                            className="w-full py-3 rounded-xl text-sm font-bold text-white bg-[#60BB46] hover:bg-[#54a63d] disabled:opacity-50 transition flex items-center justify-center gap-2"
                        >
                            {loading
                                ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                : (
                                    <>
                                        <EsewaMark className="w-5 h-5" variant="light" />
                                        Pay with eSewa
                                    </>
                                )}
                        </button>

                        <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-slate-400 dark:text-slate-500">
                            <HiOutlineShieldCheck className="w-3.5 h-3.5" />
                            Secured by eSewa Payment Gateway
                        </div>

                        {error && (
                            <p className="text-[11px] text-rose-500 dark:text-rose-400 text-center mt-2">{error}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentSelection;