import React, { useState, useEffect, useRef } from 'react';
import { HiOutlineMail, HiLockClosed, HiEye, HiEyeOff, HiArrowLeft, HiCheckCircle } from 'react-icons/hi';
import logo from '../../../assets/PhotoGroupe Logo.png';
import { doForgotPassword, doResetPassword, doVerifyOtp } from '../../../services/auth';

const STEPS = { EMAIL: 'email', OTP: 'otp', RESET: 'reset', SUCCESS: 'success' };
const OTP_LENGTH = 6;
const RESEND_DELAY = 60;

// ── OTP Input ────────────────────────────────────────────────────────────────
const OtpInput = ({ value, onChange }) => {
    const inputs = useRef([]);

    const handleChange = (i, e) => {
        const val = e.target.value.replace(/\D/g, '').slice(-1);
        const arr = value.split('');
        arr[i] = val;
        onChange(arr.join(''));
        if (val && i < OTP_LENGTH - 1) inputs.current[i + 1]?.focus();
    };

    const handleKeyDown = (i, e) => {
        if (e.key === 'Backspace' && !value[i] && i > 0) inputs.current[i - 1]?.focus();
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
        onChange(pasted.padEnd(OTP_LENGTH, '').slice(0, OTP_LENGTH));
        inputs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
    };

    return (
        <div className="flex gap-2 justify-center my-6">
            {Array.from({ length: OTP_LENGTH }).map((_, i) => (
                <input
                    key={i}
                    ref={el => inputs.current[i] = el}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={value[i] || ''}
                    onChange={e => handleChange(i, e)}
                    onKeyDown={e => handleKeyDown(i, e)}
                    onPaste={handlePaste}
                    className={`w-11 h-13 text-center text-xl font-medium rounded-lg outline-none transition-all
                        border-2 text-slate-800 bg-white
                        ${value[i] ? 'border-sky-500' : 'border-gray-300 focus:border-sky-400'}`}
                    style={{ height: '52px' }}
                />
            ))}
        </div>
    );
};
const PASSWORD_CHECKS = [
  { id: 'len',  label: '8+ characters',    test: v => v.length >= 8 },
  { id: 'up',   label: 'Uppercase letter', test: v => /[A-Z]/.test(v) },
  { id: 'num',  label: 'Number',           test: v => /[0-9]/.test(v) },
  { id: 'sym',  label: 'Special character',test: v => /[^A-Za-z0-9]/.test(v) },
];

export function generateStrongPassword() {
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lower = 'abcdefghjkmnpqrstuvwxyz';
    const nums  = '23456789';
    const syms  = '!@#$%^&*-_+=?';
    const all   = upper + lower + nums + syms;
    let pw = upper[Math.floor(Math.random() * upper.length)]
           + lower[Math.floor(Math.random() * lower.length)]
           + nums[Math.floor(Math.random() * nums.length)]
           + syms[Math.floor(Math.random() * syms.length)];
    for (let i = 4; i < 14; i++) pw += all[Math.floor(Math.random() * all.length)];
    return pw.split('').sort(() => Math.random() - 0.5).join('');
}
// ── Password Strength ────────────────────────────────────────────────────────
// const STRENGTH_META = [
//   { label: 'Very weak', color: '#E24B4A' },
//   { label: 'Weak',      color: '#E24B4A' },
//   { label: 'Fair',      color: '#EF9F27' },
//   { label: 'Strong',    color: '#1D9E75' },
//   { label: 'Very strong', color: '#0F6E56' },
// ];

const PasswordStrength = ({ password, onSuggest }) => {
    const score = PASSWORD_CHECKS.filter(c => c.test(password)).length;
    const colors     = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-400'];
    const textColors = ['text-red-500', 'text-orange-500', 'text-yellow-500', 'text-green-500'];
    const labels     = ['Weak', 'Fair', 'Good', 'Strong'];

    return (
        <div className="space-y-2">
            {/* Bar + label row */}
            <div className="flex items-center gap-2">
                <div className="flex gap-1 flex-1">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i}
                            className={`flex-1 h-1.5 rounded-full transition-all duration-200
                                ${i <= score ? colors[score - 1] : 'bg-gray-200'}`}
                        />
                    ))}
                </div>
                {score > 0 && (
                    <span className={`text-xs font-medium ${textColors[score - 1]}`}>
                        {labels[score - 1]}
                    </span>
                )}
            </div>

            {/* Checklist */}
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                {PASSWORD_CHECKS.map(({ label, test }) => {
                    const pass = test(password);
                    return (
                        <span key={label}
                            className={`flex items-center gap-1 text-xs transition-colors
                                ${pass ? 'text-green-600' : 'text-gray-400'}`}>
                            <span className="text-base leading-none">{pass ? '✓' : '○'}</span>
                            {label}
                        </span>
                    );
                })}
            </div>

            {/* Suggest button */}
            {onSuggest && (
                <button type="button" onClick={onSuggest}
                    className="text-xs text-sky-500 hover:text-sky-600 underline underline-offset-2">
                    ✦ Suggest strong password
                </button>
            )}
        </div>
    );
};

// ── Main Component ───────────────────────────────────────────────────────────
const ForgotPassword = ({ onBack }) => {
    const [step, setStep]           = useState(STEPS.EMAIL);
    const [email, setEmail]         = useState('');
    const [otp, setOtp]             = useState('');
    const [newPassword, setNewPass] = useState('');
    const [confirmPass, setConfirm] = useState('');
    const [showNew, setShowNew]     = useState(false);
    const [showConfirm, setShowCon] = useState(false);
    const [error, setError]         = useState('');
    const [loading, setLoading]     = useState(false);
    const [countdown, setCountdown] = useState(0);

    useEffect(() => {
        if (countdown <= 0) return;
        const t = setTimeout(() => setCountdown(c => c - 1), 1000);
        return () => clearTimeout(t);
    }, [countdown]);

    const handleSendOtp = async (e) => {
    e?.preventDefault();
    setError(''); setLoading(true);
    try {
        await doForgotPassword(email);          // ← was sendOtp(email)
        setStep(STEPS.OTP); setOtp('');
        setCountdown(RESEND_DELAY);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
};

const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length < OTP_LENGTH) { setError('Please enter the full 6-digit code.'); return; }
    setError(''); setLoading(true);
    try {
        await doVerifyOtp({ email, otp });       // ← was verifyOtp(email, otp)
        setStep(STEPS.RESET);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
};

const handleReset = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (newPassword !== confirmPass) { setError('Passwords do not match.'); return; }
    setError(''); setLoading(true);
    try {
        await doResetPassword({ email, otp, newPassword });  // ← was resetPassword(email, otp, newPassword)
        setStep(STEPS.SUCCESS);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
};

    const stepMeta = {
        [STEPS.EMAIL]:   { title: 'Forgot password?',    sub: "Enter your email and we'll send you a reset code." },
        [STEPS.OTP]:     { title: 'Check your email',    sub: `We sent a 6-digit code to ${email}` },
        [STEPS.RESET]:   { title: 'Create new password', sub: 'Choose a strong password for your account.' },
        [STEPS.SUCCESS]: { title: 'Password reset!',     sub: 'You can now log in with your new password.' },
    };

    const inputBase = "block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500 text-slate-800";

    return (
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">

            {/* Logo & Title — identical to AuthForm */}
            <div className="flex flex-col items-center mb-6">
                <div className="flex items-center gap-2 text-3xl font-bold text-slate-800 mb-4">
                    <img src={logo} alt="PhotoGroupe" className="h-10 w-10 object-contain" />
                    <span>PhotoGroupe</span>
                </div>
                <h2 className="text-center text-2xl font-bold text-slate-700">
                    {stepMeta[step].title}
                </h2>
                <p className="text-sm text-slate-500 mt-1 text-center">
                    {stepMeta[step].sub}
                </p>
            </div>

            {/* ── EMAIL step ── */}
            {step === STEPS.EMAIL && (
                <form onSubmit={handleSendOtp} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Email Address
                        </label>
                        <div className="relative">
                            <HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                type="email" required
                                value={email} onChange={e => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className={inputBase}
                            />
                        </div>
                    </div>

                    {error && <ErrorBox msg={error} />}

                    <button type="submit" disabled={loading} className={btnClass}>
                        {loading ? 'Sending code…' : 'Send Reset Code'}
                    </button>
                </form>
            )}

            {/* ── OTP step ── */}
            {step === STEPS.OTP && (
                <form onSubmit={handleVerifyOtp} className="space-y-2">
                    <OtpInput value={otp} onChange={setOtp} />

                    {error && <ErrorBox msg={error} />}

                    <div className="text-center text-sm text-slate-500 py-1">
                        {countdown > 0 ? (
                            <span>Resend code in <strong className="text-sky-500">{countdown}s</strong></span>
                        ) : (
                            <span>
                                Didn't receive it?{' '}
                                <button type="button" onClick={handleSendOtp} disabled={loading}
                                    className="text-sky-500 font-semibold hover:text-sky-600 cursor-pointer bg-transparent border-none p-0">
                                    Resend
                                </button>
                            </span>
                        )}
                    </div>

                    <button type="submit" disabled={loading || otp.length < OTP_LENGTH} className={btnClass}>
                        {loading ? 'Verifying…' : 'Verify Code'}
                    </button>
                </form>
            )}

            {/* ── RESET step ── */}
            {step === STEPS.RESET && (
                <form onSubmit={handleReset} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                        <div className="relative">
                            <HiLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                type={showNew ? 'text' : 'password'} required
                                value={newPassword} onChange={e => setNewPass(e.target.value)}
                                placeholder="Min. 8 characters"
                                className={`${inputBase} pr-10`}
                            />
                            <button type="button" onClick={() => setShowNew(v => !v)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-500 bg-transparent border-none cursor-pointer p-0">
                                {showNew ? <HiEyeOff className="h-5 w-5" /> : <HiEye className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Confirm Password</label>
                        <div className="relative">
                            <HiLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                type={showConfirm ? 'text' : 'password'} required
                                value={confirmPass} onChange={e => setConfirm(e.target.value)}
                                placeholder="Re-enter password"
                                className={`${inputBase} pr-10`}
                            />
                            <button type="button" onClick={() => setShowCon(v => !v)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-500 bg-transparent border-none cursor-pointer p-0">
                                {showConfirm ? <HiEyeOff className="h-5 w-5" /> : <HiEye className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>

                    {newPassword && (
                        <PasswordStrength
                            password={newPassword}
                            onSuggest={() => {
                                const pw = generateStrongPassword();
                                setNewPass(pw);
                                setConfirm(pw);
                                setShowNew(true);
                            }}
                        />
                    )}
                    {error && <ErrorBox msg={error} />}

                    <button type="submit" disabled={loading} className={btnClass}>
                        {loading ? 'Resetting…' : 'Reset Password'}
                    </button>
                </form>
            )}

            {/* ── SUCCESS step ── */}
            {step === STEPS.SUCCESS && (
                <div className="text-center py-4 space-y-4">
                    <HiCheckCircle className="h-10 w-10 text-green-500 mx-auto" />
                    <button onClick={onBack} className={btnClass}>
                        Back to Login
                    </button>
                </div>
            )}

            {/* Back link */}
            {step !== STEPS.SUCCESS && (
                <div className="mt-5 text-center">
                    <button
                        onClick={() => step === STEPS.EMAIL ? onBack() : setStep(STEPS.EMAIL)}
                        className="text-sm text-slate-500 hover:text-slate-700 inline-flex items-center gap-1 bg-transparent border-none cursor-pointer"
                    >
                        <HiArrowLeft className="h-4 w-4" />
                        {step === STEPS.EMAIL ? 'Back to Login' : 'Use a different email'}
                    </button>
                </div>
            )}
        </div>
    );
};

const ErrorBox = ({ msg }) => (
    <p className="text-sm text-red-600 text-center bg-red-50 border border-red-200 rounded-lg py-2 px-3">
        {msg}
    </p>
);

const btnClass = "w-full flex justify-center py-3 px-4 border border-transparent rounded-full shadow-sm text-lg font-medium text-white bg-sky-500 hover:bg-sky-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors";

export default ForgotPassword;