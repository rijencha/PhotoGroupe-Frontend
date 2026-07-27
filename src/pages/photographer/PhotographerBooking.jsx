import React, { useState, useEffect, useRef } from 'react';
import {
    HiOutlineCheck,
    HiOutlineX,
    HiOutlineCalendar,
    HiOutlineChat,
    HiOutlineCheckCircle,
    HiOutlineDotsVertical,
    HiOutlineLocationMarker,
    HiOutlineClock,
    HiOutlineExclamation,
    HiOutlineBan,
    HiOutlineCurrencyDollar,
    HiOutlinePaperAirplane,
    HiOutlineTag,
} from 'react-icons/hi';

import Pagination from '../../ui/Pagination';
import { useNavigate } from 'react-router-dom';
import SendPackageModal from '../../components/photographer/booking/SendPackageModal';
import { completeBooking, confirmBooking, getPhotographerBookings, rejectBooking } from '../../services/booking';
import { HiBanknotes } from 'react-icons/hi2';
import { useToast } from '../../hooks/useToast';
import { ToastContainer } from '../../ui/Toast';
import { restrictUser, RESTRICTION_TYPES } from '../../services/restrictService';
import ReportModal from '../../components/admin/report/ReportModel';
import { REPORT_CONTEXT_TYPES } from '../../constants/reportConstants';


// ─── Skeleton ─────────────────────────────────────────────────────────────────
const SkeletonRow = () => (
    <tr className="border-b border-slate-50 dark:border-slate-800">
        {[140, 100, 120, 100, 80, 80, 100].map((w, i) => (
            <td key={i} className="px-4 py-3.5">
                <div className="h-4 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" style={{ width: w }} />
                {i === 0 && <div className="h-3 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md mt-1.5 w-24" />}
            </td>
        ))}
    </tr>
);

const SkeletonCard = () => (
    <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-4 space-y-3 animate-pulse">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex-shrink-0" />
            <div className="flex-1 space-y-1.5">
                <div className="h-3.5 bg-slate-100 dark:bg-slate-800 rounded w-2/5" />
                <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-1/3" />
            </div>
            <div className="h-6 w-20 bg-slate-100 dark:bg-slate-800 rounded-full" />
        </div>
        <div className="h-px bg-slate-50 dark:bg-slate-800" />
        <div className="grid grid-cols-2 gap-2">
            {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-1">
                    <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded w-1/3" />
                    <div className="h-3.5 bg-slate-100 dark:bg-slate-800 rounded w-2/3" />
                </div>
            ))}
        </div>
        <div className="h-8 bg-slate-100 dark:bg-slate-800 rounded-xl" />
    </div>
);

// ─── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ icon: Icon, iconBg, iconColor, label, value, trend, trendUp, loading }) => (
    <div className="bg-white dark:bg-neutral-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-3 hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-sm dark:hover:shadow-none transition-all">
        <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold tracking-widest text-slate-400 dark:text-slate-500 uppercase mb-1.5">{label}</p>
            {loading ? (
                <div className="h-8 w-24 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md mb-2" />
            ) : (
                <p className="text-2xl font-semibold text-slate-800 dark:text-slate-100 leading-tight mb-2">{value}</p>
            )}
            {loading ? (
                <div className="h-4 w-32 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-md" />
            ) : (
                <div className={`flex items-center gap-1 text-xs font-medium ${trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
                    {trendUp ? (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7 17l9.2-9.2M17 17V7H7" />
                        </svg>
                    ) : (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 7l-9.2 9.2M7 7v10h10" />
                        </svg>
                    )}
                    <span>{trend}</span>
                    <span className="text-slate-400 dark:text-slate-500 font-normal ml-0.5">vs last week</span>
                </div>
            )}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
    </div>
);

// ─── Helpers ───────────────────────────────────────────────────────────────────
const STATUS_STYLES = {
    confirmed: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400',
    pending:   'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400',
    completed: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
    cancelled: 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400',
    rejected:  'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400',
    no_show:   'bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400',
};

const PAYMENT_STYLES = {
    paid:     'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400',
    unpaid:   'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400',
    partial:  'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400',
    refunded: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400',
};

const TABS = [
    { key: 'all',       label: 'All'       },
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'pending',   label: 'Pending'   },
    { key: 'completed', label: 'Completed' },
    { key: 'cancelled', label: 'Cancelled' },
];

// ─── Dropdown Menu ─────────────────────────────────────────────────────────────
const DropdownMenu = ({ items }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setOpen(o => !o)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
                <HiOutlineDotsVertical className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            </button>
            {open && (
                <div className="absolute right-0 top-8 z-10 w-44 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-md py-1">
                    {items.map((item, i) => (
                        <button
                            key={i}
                            onClick={() => { item.onClick(); setOpen(false); }}
                            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-left"
                        >
                            <item.icon className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                            {item.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

// ─── Row Actions ───────────────────────────────────────────────────────────────
const RowActions = ({ booking, onAction, compact = false }) => {
    const isPending   = booking.status === 'PENDING';
    const isConfirmed = booking.status === 'CONFIRMED';

    if (compact) {
        // Mobile: show only the most important actions + dropdown for rest
        return (
            <div className="flex items-center gap-1.5 flex-wrap">
                {isPending && (
                    <button
                        onClick={() => onAction('accept', booking)}
                        className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                    >
                        <HiOutlineCheck className="w-3.5 h-3.5" /> Accept
                    </button>
                )}
                {isPending && (
                    <button
                        onClick={() => onAction('reject', booking)}
                        className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    >
                        <HiOutlineX className="w-3.5 h-3.5" /> Reject
                    </button>
                )}
                {isConfirmed && (
                    <button
                        onClick={() => onAction('sendPackage', booking)}
                        className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-900 rounded-lg hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors"
                    >
                        <HiOutlinePaperAirplane className="w-3.5 h-3.5 rotate-90" /> Package
                    </button>
                )}
                <button
                    onClick={() => onAction('message', booking)}
                    className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                    <HiOutlineChat className="w-3.5 h-3.5" /> Message
                </button>
                <DropdownMenu items={[
                    ...(isConfirmed ? [
                        // { icon: HiOutlineCalendar, label: 'Reschedule', onClick: () => onAction('reschedule', booking) },
                        { icon: HiOutlineCheckCircle, label: 'Mark complete', onClick: () => onAction('complete', booking) },
                    ] : []),
                    { icon: HiOutlineExclamation, label: 'Report booking', onClick: () => onAction('report', booking) },
                    { icon: HiOutlineBan, label: 'Restrict booking', onClick: () => onAction('restrict', booking) },
                ]} />
            </div>
        );
    }

    return (
        <div className="flex items-center gap-1.5">
            {isPending && (
                <button
                    onClick={() => onAction('accept', booking)}
                    className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                >
                    <HiOutlineCheck className="w-3.5 h-3.5" /> Accept
                </button>
            )}
            {isPending && (
                <button
                    onClick={() => onAction('reject', booking)}
                    className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                >
                    <HiOutlineX className="w-3.5 h-3.5" /> Reject
                </button>
            )}
            {/* {isConfirmed && (
                <button
                    onClick={() => onAction('reschedule', booking)}
                    className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                >
                    <HiOutlineCalendar className="w-3.5 h-3.5" /> Reschedule
                </button>
            )} */}
            {isConfirmed && (
                <button
                    onClick={() => onAction('sendPackage', booking)}
                    className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-900 rounded-lg hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors"
                >
                    <HiOutlinePaperAirplane className="w-3.5 h-3.5 rotate-90" /> Package
                </button>
            )}
            <button
                onClick={() => onAction('message', booking)}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
                <HiOutlineChat className="w-3.5 h-3.5" /> Message
            </button>
            <DropdownMenu items={[
                ...(isConfirmed ? [{
                    icon: HiOutlineCheckCircle,
                    label: 'Mark complete',
                    onClick: () => onAction('complete', booking),
                }] : []),
                { icon: HiOutlineExclamation, label: 'Report booking', onClick: () => onAction('report', booking) },
                { icon: HiOutlineBan, label: 'Restrict booking', onClick: () => onAction('restrict', booking) },
            ]} />
        </div>
    );
};

// ─── Mobile Booking Card ───────────────────────────────────────────────────────
const BookingCard = ({ booking, onAction }) => {
    const statusStyle  = STATUS_STYLES[booking.status?.toLowerCase()]  ?? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400';
    const paymentStyle = PAYMENT_STYLES[booking.paymentStatus?.toLowerCase()] ?? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400';

    return (
        <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl p-4 space-y-3 hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-sm dark:hover:shadow-none transition-all">

            {/* Top row: avatar + name + status */}
            <div className="flex items-center gap-3">
                <button
                    onClick={() => onAction('viewProfile', booking)}
                    className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center border border-sky-100 dark:border-sky-900 text-xs font-semibold flex-shrink-0 overflow-hidden hover:opacity-80 transition"
                >
                    {booking.clientAvatar
                        ? <img src={booking.clientAvatar} className="w-full h-full object-cover" alt={booking.clientName} />
                        : booking.clientName?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
                    }
                </button>
                <button
                    onClick={() => onAction('viewProfile', booking)}
                    className="flex-1 min-w-0 text-left"
                >
                    <p className="font-semibold text-slate-800 dark:text-slate-100 text-sm truncate hover:text-sky-600 dark:hover:text-sky-400 transition">{booking.clientName}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{booking.clientEmail}</p>
                </button>
                <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${statusStyle}`}>
                    {booking.status?.charAt(0) + booking.status?.slice(1).toLowerCase().replace('_', ' ')}
                </span>
            </div>

            <div className="h-px bg-slate-50 dark:bg-slate-800" />

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                <div>
                    <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">Event</p>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{booking.eventTitle}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">{booking.displayEventType}</p>
                </div>
                <div>
                    <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">Date & Time</p>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        {new Date(booking.eventDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                        {new Date(booking.eventDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                </div>
                <div>
                    <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">Location</p>
                    <p className="text-sm text-slate-700 dark:text-slate-200 flex items-center gap-1 truncate">
                        <HiOutlineLocationMarker className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 flex-shrink-0" />
                        {booking.location}
                    </p>
                </div>
                <div>
                    <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-0.5">Price</p>
                    <p className="text-sm text-slate-700 dark:text-slate-200 flex items-center gap-1">
                        <HiBanknotes className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 flex-shrink-0" />
                        {booking.price}
                    </p>
                </div>
            </div>

            {/* Payment badge */}
            <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Payment</p>
                <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${paymentStyle}`}>
                    {booking.paymentStatus?.charAt(0) + booking.paymentStatus?.slice(1).toLowerCase()}
                </span>
            </div>

            <div className="h-px bg-slate-50 dark:bg-slate-800" />

            {/* Actions */}
            <RowActions booking={booking} onAction={onAction} compact />
        </div>
    );
};

// ─── Main Component ────────────────────────────────────────────────────────────
const PhotographerBooking = () => {
    const [loading, setLoading]           = useState(true);
    const [bookings, setBookings]         = useState([]);
    const [page, setPage]                 = useState(1);
    const [activeTab, setActiveTab]       = useState('all');
    const [pageSize, setPageSize]         = useState(10);
    const [totalPages, setTotalPages]     = useState(1);
    const [escrowNotice, setEscrowNotice] = useState(null);
    const [sendPackageBooking, setSendPackageBooking] = useState(null);
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportTarget, setReportTarget] = useState(null);
    const { toasts, dismiss, success, error } = useToast();
    const navigate = useNavigate();

    const fetchBookings = async (p = 1, size = 10) => {
        setLoading(true);
        try {
            const data = await getPhotographerBookings(p - 1, size);
            const newList = data.content ?? [];

            // Detect bookings that just became PAID since last fetch
            setBookings(prevBookings => {
                newList.forEach(newB => {
                    const prevB = prevBookings.find(b => b.id === newB.id);
                    const justPaid = prevB
                        && prevB.paymentStatus !== 'PAID'
                        && newB.paymentStatus === 'PAID';

                    if (justPaid) {
                        notifyPaymentReceived(newB);
                    }
                });
                return newList;
            });

            setTotalPages(data.totalPages ?? 1);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchBookings(page, pageSize); }, [page, pageSize]);

    useEffect(() => {
        const handleFocus = () => fetchBookings(page, pageSize);
        window.addEventListener('focus', handleFocus);
        return () => window.removeEventListener('focus', handleFocus);
    }, [page, pageSize]);

    const grouped = {
        all:       bookings,
        confirmed: bookings.filter(b => b.status === 'CONFIRMED'),
        pending:   bookings.filter(b => b.status === 'PENDING'),
        completed: bookings
            .filter(b => b.status === 'COMPLETED')
            .slice()
            .sort((a, b) => {
                const aPending = a.escrowStatus === 'HELD' ? 0 : 1;
                const bPending = b.escrowStatus === 'HELD' ? 0 : 1;
                return aPending - bPending;
            }),
        cancelled: bookings.filter(b => ['CANCELLED', 'REJECTED', 'NO_SHOW'].includes(b.status)),
    };

    const rows = grouped[activeTab] ?? [];

    const totalEarnings = `NPR ${bookings
        .filter(b => b.status === 'COMPLETED')
        .reduce((sum, b) => sum + Number(b.price ?? 0), 0)
        .toLocaleString()}`;

    const bookingStats = [
        { icon: HiOutlineCalendar,       iconBg: 'bg-violet-50 dark:bg-violet-950/40',  iconColor: 'text-violet-600 dark:text-violet-400',  label: 'Total Bookings',   value: bookings.length,          trend: '11.7%', trendUp: true  },
        { icon: HiOutlineClock,          iconBg: 'bg-amber-50 dark:bg-amber-950/40',   iconColor: 'text-amber-600 dark:text-amber-400',   label: 'Pending Requests', value: grouped.pending.length,   trend: '2.4%',  trendUp: false },
        { icon: HiOutlineCheckCircle,    iconBg: 'bg-emerald-50 dark:bg-emerald-950/40', iconColor: 'text-emerald-600 dark:text-emerald-400', label: 'Completed',        value: grouped.completed.length, trend: '8.3%',  trendUp: true  },
        { icon: HiOutlineCurrencyDollar, iconBg: 'bg-sky-50 dark:bg-sky-950/40',     iconColor: 'text-sky-600 dark:text-sky-400',     label: 'Total Earnings',   value: totalEarnings,            trend: '9.1%',  trendUp: true  },
    ];

    const handleAction = async (action, booking) => {
        if (action === 'accept') {
                try {
                    await confirmBooking(booking.id);
                    setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, status: 'CONFIRMED' } : b));
                } catch (err) { console.error(err); }
            } else if (action === 'reject') {
                try {
                    await rejectBooking(booking.id);
                    setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, status: 'REJECTED' } : b));
                } catch (err) { console.error(err); }
            } else if (action === 'message') {
                navigate(`/messages/${booking.clientId}`);
            } else if (action === 'complete') {
                if (booking.paymentStatus !== 'PAID') {
                    error("Client hasn't paid yet — you can mark this complete once payment is received.");
                    return;
                }
                setEscrowNotice(booking);
            } else if (action === 'sendPackage') {
                setSendPackageBooking(booking);
            } else if (action === 'restrict') {
                try {
                    await restrictUser(booking.clientId, RESTRICTION_TYPES.BOOKING);
                    success(`${booking.clientName} can no longer send you booking requests.`);
                } catch (err) {
                    console.error(err);
                    error('Failed to restrict user.');
                }
            } else if (action === 'report') {
                setReportTarget({
                    reportedUserId: booking.clientId,
                    contextType: REPORT_CONTEXT_TYPES.BOOKING,
                    contextId: booking.id,
                });
                setShowReportModal(true);
            } else if (action === 'viewProfile') {
                navigate(`/profile/${booking.clientId}`);
            } else {
                console.log(action, booking);
        }
    };

    const handleConfirmComplete = async () => {
        if (!escrowNotice) return;
        try {
            await completeBooking(escrowNotice.id);
            setBookings(prev => prev.map(b => b.id === escrowNotice.id ? { ...b, status: 'COMPLETED' } : b));
            setEscrowNotice(null);
            success("Booking marked complete! The client has been notified to release payment.");
        } catch (err) {
            console.error(err);
            error("Failed to mark booking as complete.");
            setEscrowNotice(null);
        }
    };

    const notifyPaymentReceived = (booking) => {
        success(`${booking.clientName} paid for "${booking.eventTitle}" — you can mark it complete now.`);
    };

    return (
        <div className="space-y-5 dark:bg-black">
            <h1 className="text-2xl font-semibold text-slate-700 dark:text-slate-100">Bookings</h1>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                {bookingStats.map((stat, i) => (
                    <StatCard key={i} {...stat} loading={loading} />
                ))}
            </div>

            {/* Tabs */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 gap-2">
                {/* Scrollable tab row on mobile */}
                <div className="flex gap-1 flex-1 min-w-0 overflow-y-auto overscroll-contain scrollbar-hide">
                    {TABS.map(({ key, label }) => {
                        const count  = grouped[key]?.length ?? 0;
                        const active = activeTab === key;
                        return (
                            <button
                                key={key}
                                onClick={() => setActiveTab(key)}
                                className={`flex items-center gap-1.5 px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap flex-shrink-0 ${
                                    active ? 'border-sky-400 dark:border-sky-500 text-sky-400 dark:text-sky-400' : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                                }`}
                            >
                                {label}
                                <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${
                                    active ? 'bg-sky-400 dark:bg-sky-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                }`}>
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <button
                    onClick={() => navigate('/bookings/packages')}
                    className="flex items-center gap-1.5 px-3 py-1.5 mb-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-900 rounded-lg hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors flex-shrink-0"
                >
                    <HiOutlineTag className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Manage Packages</span>
                    <span className="sm:hidden">Packages</span>
                </button>
            </div>

            {/* ── Mobile: card list (hidden on md+) ── */}
            <div className="md:hidden space-y-3">
                {loading
                    ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
                    : rows.length === 0
                        ? (
                            <div className="bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl py-12 text-center">
                                <p className="text-sm text-slate-400 dark:text-slate-500">No bookings.</p>
                            </div>
                        )
                        : rows.map(booking => (
                            <BookingCard key={booking.id} booking={booking} onAction={handleAction} />
                        ))
                }
            </div>

            {/* ── Desktop: table (hidden on mobile) ── */}
            <div className="hidden md:block bg-white dark:bg-black border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
                {!loading && rows.length === 0 ? (
                    <p className="text-center py-12 text-sm text-slate-400 dark:text-slate-500">No bookings.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 dark:border-slate-800">
                                    {['Client', 'Event', 'Date & Time', 'Location', 'Price', 'Status', 'Payment', 'Actions'].map(h => (
                                        <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase whitespace-nowrap">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {loading
                                    ? Array.from({ length: pageSize }).map((_, i) => <SkeletonRow key={i} />)
                                    : rows.map(booking => (
                                        <tr key={booking.id} className="border-b border-slate-50 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                                            {/* Client */}
                                            <td className="px-4 py-3">
                                                <button
                                                    onClick={() => handleAction('viewProfile', booking)}
                                                    className="flex items-center gap-2.5 text-left hover:opacity-80 transition"
                                                >
                                                    <div className="w-10 h-10 rounded-sm bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center border border-sky-200 dark:border-sky-900 justify-center text-xs font-semibold flex-shrink-0 overflow-hidden">
                                                        {booking.clientAvatar
                                                            ? <img src={booking.clientAvatar} className="w-full h-full object-cover rounded-md" alt={booking.clientName} />
                                                            : booking.clientName?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-slate-700 dark:text-slate-200 text-sm hover:text-sky-600 dark:hover:text-sky-400 transition">{booking.clientName}</p>
                                                        <p className="text-xs text-slate-400 dark:text-slate-500">{booking.clientEmail}</p>
                                                    </div>
                                                </button>
                                            </td>
                                            {/* Event */}
                                            <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                                                <p className="font-medium text-slate-700 dark:text-slate-200">{booking.eventTitle}</p>
                                                <p className="text-xs text-slate-400 dark:text-slate-500">{booking.displayEventType}</p>
                                            </td>
                                            {/* Date */}
                                            <td className="px-4 py-3">
                                                <p className="font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                                                    {new Date(booking.eventDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </p>
                                                <p className="text-xs text-slate-400 dark:text-slate-500">
                                                    {new Date(booking.eventDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </td>
                                            {/* Location */}
                                            <td className="px-4 py-3">
                                                <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                                                    <HiOutlineLocationMarker className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 flex-shrink-0" />
                                                    {booking.location}
                                                </span>
                                            </td>
                                            {/* Price */}
                                            <td className="px-4 py-3">
                                                <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                                                    <span className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 flex-shrink-0" />Rs<span/>
                                                    {booking.price}
                                                </span>
                                            </td>
                                            {/* Status */}
                                            <td className="px-4 py-3">
                                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${STATUS_STYLES[booking.status?.toLowerCase()] ?? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                                                    {booking.status?.charAt(0) + booking.status?.slice(1).toLowerCase().replace('_', ' ')}
                                                </span>
                                            </td>
                                            {/* Payment */}
                                            <td className="px-4 py-3">
                                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${PAYMENT_STYLES[booking.paymentStatus?.toLowerCase()] ?? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                                                    {booking.paymentStatus?.charAt(0) + booking.paymentStatus?.slice(1).toLowerCase()}
                                                </span>
                                            </td>
                                            {/* Actions */}
                                            <td className="px-4 py-3">
                                                <RowActions booking={booking} onAction={handleAction} />
                                            </td>
                                        </tr>
                                    ))
                                }
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <ToastContainer toasts={toasts} onDismiss={dismiss} />

            {showReportModal && reportTarget && (
                <ReportModal
                    reportedUserId={reportTarget.reportedUserId}
                    contextType={reportTarget.contextType}
                    contextId={reportTarget.contextId}
                    onClose={() => { setShowReportModal(false); setReportTarget(null); }}
                />
            )}

            {/* Escrow Modal */}
            {escrowNotice && (
                <div
                    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 px-4"
                    onClick={e => e.target === e.currentTarget && setEscrowNotice(null)}
                >
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 w-full max-w-md">
                        <div className="text-center">
                            <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center mx-auto mb-4">
                                <HiOutlineCurrencyDollar className="w-10 h-10 text-amber-500 dark:text-amber-400" />
                            </div>
                            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">Mark booking as complete?</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
                                You're marking{' '}
                                <span className="font-medium text-slate-700 dark:text-slate-200">"{escrowNotice.eventTitle}"</span>{' '}
                                as complete.
                            </p>
                        </div>
                        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-xl px-4 py-3 mb-5">
                            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">🔒 Payment held in escrow</p>
                            <p className="text-xs text-amber-600 dark:text-amber-400 leading-relaxed">
                                The client's payment of{' '}
                                <span className="font-semibold">NPR {Number(escrowNotice.price ?? 0).toLocaleString()}</span>{' '}
                                is held in escrow. Once complete, the client will be notified to release payment.
                            </p>
                        </div>
                        <div className="text-xs text-slate-400 dark:text-slate-500 mb-5 leading-relaxed">
                            After release, you will receive{' '}
                            <span className="font-semibold text-slate-600 dark:text-slate-300">
                                NPR {(Number(escrowNotice.price ?? 0) * 0.88).toLocaleString()}
                            </span>{' '}
                            (88%) — platform retains a 12% fee.
                        </div>
                        <div className="flex gap-3 justify-end">
                            <button onClick={() => setEscrowNotice(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                                Cancel
                            </button>
                            <button onClick={handleConfirmComplete} className="px-4 py-2 text-sm rounded-lg bg-emerald-500 dark:bg-emerald-500 text-white hover:bg-emerald-600 dark:hover:bg-emerald-400 transition">
                                Yes, mark complete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Send Package Modal */}
            {sendPackageBooking && (
                <SendPackageModal
                    booking={sendPackageBooking}
                    onClose={() => setSendPackageBooking(null)}
                    onSent={(result) => {
                        console.log('Package sent:', result);
                        setSendPackageBooking(null);
                    }}
                />
            )}

            {/* Pagination */}
            <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
                showPageSize
                pageSize={pageSize}
                onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
            />
        </div>
    );
};

export default PhotographerBooking;