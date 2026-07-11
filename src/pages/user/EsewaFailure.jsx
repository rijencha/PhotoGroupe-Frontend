import { X, AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import failureIllustration from '../../assets/failure.svg';

const CONFETTI = [
    { top: '8%', left: '15%', color: '#F09595', rotate: '20deg' },
    { top: '5%', left: '55%', color: '#E24B4A', rotate: '-15deg' },
    { top: '15%', left: '80%', color: '#A32D2D', rotate: '10deg' },
    { top: '30%', left: '5%', color: '#F09595', rotate: '-25deg' },
    { top: '35%', left: '90%', color: '#E24B4A', rotate: '15deg' },
    { top: '55%', left: '10%', color: '#A32D2D', rotate: '30deg' },
    { top: '60%', left: '88%', color: '#F09595', rotate: '-10deg' },
    { top: '78%', left: '20%', color: '#E24B4A', rotate: '5deg' },
    { top: '82%', left: '75%', color: '#A32D2D', rotate: '-20deg' },
    { top: '20%', left: '35%', color: '#F09595', rotate: '40deg' },
];

// ── Figure out where "try again" should send the user, based on which id param is present ──
const getRetryDestination = (searchParams) => {
    const workshopId = searchParams.get('workshopId');
    const bannerId = searchParams.get('bannerId');
    const boostId = searchParams.get('boostId');
    const bookingId = searchParams.get('bookingId');

    if (workshopId) return `/workshops/${workshopId}`;
    if (bannerId || boostId) return '/settings/promotion';
    if (bookingId) return '/bookings';
    return '/bookings'; // fallback
};

const EsewaFailure = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [dismissed, setDismissed] = useState(false);

    const retryPath = getRetryDestination(searchParams);
    const reason = searchParams.get('reason');

    return (
        <div className="min-h-screen bg-white dark:bg-black px-6 py-8">
            {!dismissed && (
                <div className="max-w-md mx-auto mb-16 flex items-center justify-between gap-3 rounded-full border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 px-5 py-3">
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                        <span className="text-sm font-medium text-red-700 dark:text-red-300">
                            Payment didn't go through
                        </span>
                    </div>
                    <button
                        onClick={() => setDismissed(true)}
                        className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200"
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
                        Payment failed
                    </h1>
                    <p className="mt-3 text-sm text-gray-500 dark:text-gray-400 max-w-sm">
                        Your payment was cancelled or couldn't be completed. No amount
                        has been deducted from your account.
                        {reason && (
                            <span className="block mt-2 text-xs text-red-400 dark:text-red-500">{reason}</span>
                        )}
                    </p>

                    {/* Progress tracker */}
                    <div className="mt-8">
                        <div className="flex items-center">
                            <StepDot done />
                            <StepLine failed />
                            <StepDot failed />
                            <StepLine />
                            <StepDot />
                        </div>
                        <div className="flex justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
                            <span className="text-gray-800 dark:text-gray-200 font-medium">Booking confirmed</span>
                            <span className="text-red-600 dark:text-red-400 font-medium">Payment failed</span>
                            <span>Processing</span>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-8 flex gap-3">
                        <button
                            onClick={() => navigate(retryPath)}
                            className="px-5 py-2.5 rounded-lg bg-red-600 dark:bg-red-500 text-white text-sm font-medium hover:bg-red-700 dark:hover:bg-red-400 transition"
                        >
                            Try again
                        </button>
                        <button
                            onClick={() => navigate('/')}
                            className="px-5 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-900 transition"
                        >
                            Go home
                        </button>
                    </div>
                </div>

                {/* Right column — illustration */}
                <div className="relative h-72 md:h-96 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full bg-red-50 dark:bg-red-950 z-0" style={{ margin: '10%' }} />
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
                        src={failureIllustration}
                        alt="Payment failed"
                        className="relative z-20 w-full h-full object-contain"
                    />
                </div>
            </div>
        </div>
    );
};

const StepDot = ({ done, failed }) => (
    <div
        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
            done ? 'bg-emerald-600 dark:bg-emerald-500' : failed ? 'bg-red-500 dark:bg-red-500' : 'bg-gray-200 dark:bg-gray-800'
        }`}
    >
        {failed && <X className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
    </div>
);

const StepLine = ({ done, failed }) => (
    <div className={`flex-1 h-0.5 mx-1 ${done ? 'bg-emerald-600 dark:bg-emerald-500' : failed ? 'bg-red-500 dark:bg-red-500' : 'bg-gray-200 dark:bg-gray-800'}`} />
);

export default EsewaFailure;