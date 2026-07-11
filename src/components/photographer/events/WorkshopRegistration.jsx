import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    HiOutlineUser,
    HiOutlineMail,
    HiOutlinePhone,
    HiOutlinePencilAlt,
    HiOutlineCalendar,
    HiOutlineLocationMarker,
    HiOutlineClock,
    HiOutlineUserGroup,
    HiOutlineShieldCheck,
    HiOutlineLockClosed,
    HiOutlineInformationCircle,
    HiOutlineX,
} from 'react-icons/hi';
import { getRegistrationDefaults, getWorkshopById, registerForWorkshop } from '../../../services/workshopService';
import { initiateWorkshopPayment, submitEsewaForm } from '../../../services/esewaService';



// ─── eSewa mark ─────────────────────────────────────────────────
const EsewaMark = ({ className = 'w-9 h-9', variant = 'solid' }) => (
    <div
        className={`${className} rounded-xl flex items-center justify-center shrink-0 ${
            variant === 'solid' ? 'bg-[#60BB46] text-white' : 'bg-white text-[#60BB46]'
        }`}
    >
        <span className="font-black text-lg leading-none">e</span>
    </div>
);

// ─── Labeled text input ──────────────────────────────────────────
const FormField = ({ label, icon: Icon, ...props }) => (
    <label className="block">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">{label}</span>
        <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus-within:border-emerald-300 focus-within:ring-2 focus-within:ring-emerald-100 transition">
            <Icon className="w-4 h-4 text-slate-300 shrink-0" />
            <input
                {...props}
                className="flex-1 min-w-0 text-sm text-slate-800 placeholder-slate-300 outline-none bg-transparent"
            />
        </div>
    </label>
);

const InfoRow = ({ icon: Icon, children }) => (
    <div className="flex items-center gap-2 text-[12px] text-slate-500">
        <Icon className="w-3.5 h-3.5 text-slate-300 shrink-0" />
        <span className="truncate">{children}</span>
    </div>
);

const WorkshopRegistration = ({ onClose }) => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [workshop, setWorkshop] = useState(null);
    const [form, setForm] = useState({
        registrantName: '',
        registrantEmail: '',
        registrantPhone: '',
        notes: '',
    });

    const [loadingPage, setLoadingPage] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                const [workshopData, defaults] = await Promise.all([
                    getWorkshopById(id),
                    getRegistrationDefaults(id),
                ]);
                if (cancelled) return;
                setWorkshop(workshopData);
                setForm({
                    registrantName: defaults.registrantName ?? '',
                    registrantEmail: defaults.registrantEmail ?? '',
                    registrantPhone: defaults.registrantPhone ?? '',
                    notes: '',
                });
            } catch (err) {
                if (!cancelled) setError(err.message || 'Failed to load workshop');
            } finally {
                if (!cancelled) setLoadingPage(false);
            }
        })();

        return () => { cancelled = true; };
    }, [id]);

    const handleChange = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

    const validate = () => {
        if (!form.registrantName.trim()) return 'Name is required';
        if (!form.registrantEmail.trim()) return 'Email is required';
        if (!form.registrantPhone.trim()) return 'Phone number is required';
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationError = validate();
        if (validationError) {
            setError(validationError);
            return;
        }

        setError(null);
        setSubmitting(true);
        try {
            try {
                await registerForWorkshop(id, form);
            } catch (registerErr) {
                const msg = registerErr.message || '';
                // Already has a PENDING_PAYMENT registration — just resume payment
                if (!msg.toLowerCase().includes('already registered')) {
                    throw registerErr;
                }
            }

            const esewaFormData = await initiateWorkshopPayment(id);
            submitEsewaForm(esewaFormData);
            // browser navigates away to eSewa here; no further state update needed
        } catch (err) {
            setError(err.message || 'Registration failed. Please try again.');
            setSubmitting(false);
        }
    };

    if (loadingPage) {
        return (
            <div className="max-w-4xl mx-auto p-10 flex justify-center">
                <span className="w-6 h-6 border-2 border-emerald-300 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!workshop) {
        return (
            <div className="max-w-2xl mx-auto p-6 text-center">
                <p className="text-sm text-slate-500">{error || 'Workshop not found.'}</p>
            </div>
        );
    }

    const seatsAvailable = workshop.seatsAvailable ?? (workshop.totalSeats - (workshop.seatsBooked ?? 0));
    const price = Number(workshop.price ?? 0);

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6">
            <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                      <h1 className="text-xl font-bold text-slate-800">Register for this workshop</h1>
                        <p className="text-sm text-slate-400 mt-1">
                            Confirm your details, then complete payment to reserve your seat.
                        </p>
                    </div>
                    {onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            className="text-slate-400 hover:text-slate-600 transition shrink-0 mt-0.5"
                        >
                            <HiOutlineX className="w-5 h-5" />
                        </button>
                    )}
                </div>

            <form onSubmit={handleSubmit} className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">

                {/* ── Left: registration form ───────────────────────── */}
                <div className="space-y-4">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                        Your details
                    </span>

                    <div className="rounded-2xl border border-slate-100 bg-white p-4 space-y-4">
                        <FormField
                            label="Full name"
                            icon={HiOutlineUser}
                            type="text"
                            value={form.registrantName}
                            onChange={handleChange('registrantName')}
                            placeholder="Jane Doe"
                            required
                        />
                        <FormField
                            label="Email"
                            icon={HiOutlineMail}
                            type="email"
                            value={form.registrantEmail}
                            onChange={handleChange('registrantEmail')}
                            placeholder="jane@example.com"
                            required
                        />
                        <FormField
                            label="Phone number"
                            icon={HiOutlinePhone}
                            type="tel"
                            value={form.registrantPhone}
                            onChange={handleChange('registrantPhone')}
                            placeholder="98XXXXXXXX"
                            required
                        />

                        {/* <label className="block">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                                Notes (optional)
                            </span>
                            <div className="mt-1.5 flex items-start gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-within:border-emerald-300 focus-within:ring-2 focus-within:ring-emerald-100 transition">
                                <HiOutlinePencilAlt className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                                <textarea
                                    value={form.notes}
                                    onChange={handleChange('notes')}
                                    placeholder="Any special requests or questions for the photographer"
                                    rows={3}
                                    className="flex-1 min-w-0 text-sm text-slate-800 placeholder-slate-300 outline-none bg-transparent resize-none"
                                />
                            </div>
                        </label> */}
                    </div>

                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 flex gap-2.5">
                        <HiOutlineInformationCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <p className="text-[12px] text-slate-600 leading-relaxed">
                            Your seat is reserved as soon as you submit this form. Complete payment on the
                            next screen to confirm your spot — unpaid reservations are released after a
                            short hold period.
                        </p>
                    </div>
                </div>

                {/* ── Right: workshop summary + pay ─────────────────── */}
                <div className="rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden lg:sticky lg:top-6">
                    {workshop.coverImage && (
                        <img
                            src={workshop.coverImage}
                            alt={workshop.title}
                            className="w-full h-32 object-cover"
                        />
                    )}

                    <div className="px-5 pt-5 pb-4 bg-slate-50/60 border-b border-slate-100">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                            Workshop
                        </span>
                        <p className="text-sm font-bold text-slate-800 mt-1 leading-tight">
                            {workshop.title}
                        </p>
                    </div>

                    <div className="px-5 py-4 space-y-3">
                        {workshop.workshopDate && (
                            <InfoRow icon={HiOutlineCalendar}>
                                {new Date(workshop.workshopDate).toLocaleString(undefined, {
                                    dateStyle: 'medium',
                                    timeStyle: 'short',
                                })}
                            </InfoRow>
                        )}
                        {workshop.location && (
                            <InfoRow icon={HiOutlineLocationMarker}>{workshop.location}</InfoRow>
                        )}
                        {workshop.duration && (
                            <InfoRow icon={HiOutlineClock}>{workshop.duration}</InfoRow>
                        )}
                        <InfoRow icon={HiOutlineUserGroup}>
                            {seatsAvailable} seat{seatsAvailable === 1 ? '' : 's'} left of {workshop.totalSeats}
                        </InfoRow>

                        <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
                            <span className="text-sm font-bold text-slate-800">Total due</span>
                            <span className="text-base font-bold text-slate-800">
                                NPR {price.toLocaleString()}
                            </span>
                        </div>
                    </div>

                    <div className="px-5 pb-5">
                        <button
                            type="submit"
                            disabled={submitting || seatsAvailable <= 0}
                            className="w-full py-3 rounded-xl text-sm font-bold text-white bg-[#60BB46] hover:bg-[#54a63d] disabled:opacity-50 transition flex items-center justify-center gap-2"
                        >
                            {submitting ? (
                                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : seatsAvailable <= 0 ? (
                                'Workshop full'
                            ) : (
                                <>
                                    <EsewaMark className="w-5 h-5" variant="light" />
                                    Register &amp; Pay with eSewa
                                </>
                            )}
                        </button>

                        <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-slate-400">
                            <HiOutlineShieldCheck className="w-3.5 h-3.5" />
                            Secured by eSewa Payment Gateway
                        </div>

                        <div className="flex items-start gap-1.5 mt-2 text-[10px] text-slate-300">
                            <HiOutlineLockClosed className="w-3 h-3 mt-0.5 shrink-0" />
                            <span>PhotoGroupe never sees your eSewa credentials.</span>
                        </div>

                        {error && (
                            <p className="text-[11px] text-rose-500 text-center mt-2">{error}</p>
                        )}
                    </div>
                </div>
            </form>
        </div>
    );
};

export default WorkshopRegistration;