import { Check, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import successIllustration from '../../assets/success.svg';

const CONFETTI = [
    { top: '8%', left: '15%', color: '#EF9F27', rotate: '20deg' },
    { top: '5%', left: '55%', color: '#378ADD', rotate: '-15deg' },
    { top: '15%', left: '80%', color: '#E24B4A', rotate: '10deg' },
    { top: '30%', left: '5%', color: '#639922', rotate: '-25deg' },
    { top: '35%', left: '90%', color: '#D4537E', rotate: '15deg' },
    { top: '55%', left: '10%', color: '#378ADD', rotate: '30deg' },
    { top: '60%', left: '88%', color: '#EF9F27', rotate: '-10deg' },
    { top: '78%', left: '20%', color: '#E24B4A', rotate: '5deg' },
    { top: '82%', left: '75%', color: '#639922', rotate: '-20deg' },
    { top: '20%', left: '35%', color: '#D4537E', rotate: '40deg' },
];

// ── Decide where "back home" / auto-redirect should go, based on what was paid for ──
const getDestination = (type, id) => {
    switch (type) {
        case 'workshop':
            return { path: id ? `/workshops/${id}` : '/explore', label: 'Back to workshop' };
        case 'banner':
        case 'boost':
            return { path: '/settings/promotion', label: 'Back to promotion settings' };
        case 'booking':
        default:
            return { path: '/bookings', label: 'Back home' };
    }
};

const EsewaSuccess = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [dismissed, setDismissed] = useState(false);

    const type = searchParams.get('type');
    const id = searchParams.get('id');
    const destination = getDestination(type, id);

    useEffect(() => {
        const timer = setTimeout(() => navigate(destination.path), 6000);
        return () => clearTimeout(timer);
    }, [destination.path]);

    return (
        <div className="min-h-screen bg-white dark:bg-black px-6 py-8">
            {!dismissed && (
                <div className="max-w-md mx-auto mb-16 flex items-center justify-between gap-3 rounded-full border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950 px-5 py-3">
                    <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                            Payment received — thank you!
                        </span>
                    </div>
                    <button
                        onClick={() => setDismissed(true)}
                        className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-200"
                        aria-label="Dismiss"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
                {/* Left column */}
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Payment successful
                    </h1>
                    <p className="mt-3 text-sm text-gray-500 dark:text-gray-400 max-w-sm">
                        Your payment has been received and funds are held in escrow.
                        We'll notify you as soon as it's confirmed.
                    </p>

                    {/* Progress tracker */}
                    <div className="mt-8">
                        <div className="flex items-center">
                            <StepDot done />
                            <StepLine done />
                            <StepDot done />
                            <StepLine />
                            <StepDot />
                        </div>
                        <div className="flex justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
                            <span className="text-gray-800 dark:text-gray-200 font-medium">Booking confirmed</span>
                            <span className="text-gray-800 dark:text-gray-200 font-medium">Payment received</span>
                            <span>Processing</span>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-8 flex gap-3">
                        <button
                            onClick={() => navigate(destination.path)}
                            className="px-5 py-2.5 rounded-lg bg-emerald-600 dark:bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-700 dark:hover:bg-emerald-400 transition"
                        >
                            {destination.label}
                        </button>
                        <button
                            onClick={() => navigate('/')}
                            className="px-5 py-2.5 rounded-lg border border-emerald-600 dark:border-emerald-500 text-emerald-600 dark:text-emerald-400 text-sm font-medium hover:bg-emerald-50 dark:hover:bg-emerald-950 transition"
                        >
                            Home
                        </button>
                    </div>

                    <p className="mt-4 text-xs text-gray-400 dark:text-gray-600">
                        Redirecting in a few seconds...
                    </p>
                </div>

                {/* Right column — illustration */}
                <div className="relative h-72 md:h-96 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full bg-emerald-50 dark:bg-emerald-950 z-0" style={{ margin: '10%' }} />
                    {CONFETTI.map((c, i) => (
                        <span
                            key={i}
                            className="absolute z-10 w-3 h-4 rounded-sm"
                            style={{
                                top: c.top,
                                left: c.left,
                                backgroundColor: c.color,
                                transform: `rotate(${c.rotate})`,
                            }}
                        />
                    ))}
                    <img
                        src={successIllustration}
                        alt="Payment successful celebration"
                        className="relative z-20 w-full h-full object-contain"
                    />
                </div>
            </div>
        </div>
    );
};

const StepDot = ({ done }) => (
    <div
        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
            done ? 'bg-emerald-600 dark:bg-emerald-500' : 'bg-gray-200 dark:bg-gray-800'
        }`}
    >
        {done && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
    </div>
);

const StepLine = ({ done }) => (
    <div className={`flex-1 h-0.5 mx-1 ${done ? 'bg-emerald-600 dark:bg-emerald-500' : 'bg-gray-200 dark:bg-gray-800'}`} />
);

export default EsewaSuccess;