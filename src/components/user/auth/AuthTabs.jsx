import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { doLogin, doRegister } from '../../../services/auth';
import {
    HiOutlineMail, HiLockClosed, HiOutlineUser,
    HiEye, HiEyeOff, HiOutlinePhotograph, HiAtSymbol
} from 'react-icons/hi';
import { MdOutlineCamera, MdOutlinePerson } from 'react-icons/md';
import { useAuth } from '../../../context/AuthContext';
import { getUserById } from '../../../services/user';
import logo from '../../../assets/PhotoGroupe Logo.png';
import ForgotPassword from './ForgotPassword';

const ROLES = [
    {
        key: 'USER',
        label: 'User',
        desc: 'Browse & explore',
        Icon: MdOutlinePerson,
    },
    {
        key: 'PHOTOGRAPHER',
        label: 'Photographer',
        desc: 'Share your work',
        Icon: MdOutlineCamera,
    },
];

const REDIRECT_MAP = {
    USER:         '/',
    PHOTOGRAPHER: '/dashboard',
    ADMIN:        '/admin/dashboard',
    SUPER_ADMIN:  '/admin/dashboard',
};

const PASSWORD_CHECKS = [
  { id: 'len',  label: '8+ characters',    test: v => v.length >= 8 },
  { id: 'up',   label: 'Uppercase letter', test: v => /[A-Z]/.test(v) },
  { id: 'num',  label: 'Number',           test: v => /[0-9]/.test(v) },
  { id: 'sym',  label: 'Special character',test: v => /[^A-Za-z0-9]/.test(v) },
];

function generateStrongPassword() {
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

const STRENGTH_META = [
  { label: 'Very weak', color: '#E24B4A' },
  { label: 'Weak',      color: '#E24B4A' },
  { label: 'Fair',      color: '#EF9F27' },
  { label: 'Strong',    color: '#1D9E75' },
  { label: 'Very strong', color: '#0F6E56' },
];

const PasswordStrength = ({ password, onSuggest }) => {
  if (!password) return null;
  const score = PASSWORD_CHECKS.filter(c => c.test(password)).length;
  const meta  = STRENGTH_META[score];

  return (
    <div className="mt-2 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium" style={{ color: meta.color }}>
          {meta.label}
        </span>
        <button
          type="button"
          onClick={onSuggest}
          className="text-xs text-sky-500 hover:text-sky-600 underline underline-offset-2"
        >
          ✦ Suggest strong password
        </button>
      </div>
      <div className="h-1 w-full rounded-full bg-gray-200 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${score * 25}%`, background: meta.color }}
        />
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-1">
        {PASSWORD_CHECKS.map(({ id, label, test }) => {
          const pass = test(password);
          return (
            <span key={id} className={`flex items-center gap-1 text-xs ${pass ? 'text-emerald-600' : 'text-gray-400'}`}>
              {pass ? '✓' : '○'} {label}
            </span>
          );
        })}
      </div>
    </div>
  );
};

function getLoginErrorMessage(err) {
    const status = err.status;
    const backendMessage = (err.message ?? '').toLowerCase();

    if (
        status === 403 ||
        backendMessage.includes('disabled') ||
        backendMessage.includes('suspend') ||
        backendMessage.includes('banned') ||
        backendMessage.includes('deleted') ||
        backendMessage.includes('locked')
    ) {
        return 'Your account has been suspended. Please contact an administrator for assistance.';
    }

    if (
        status === 401 ||
        backendMessage.includes('incorrect') ||
        backendMessage.includes('invalid') ||
        backendMessage.includes('unauthorized') ||
        backendMessage.includes('bad credentials')
    ) {
        return 'Incorrect email or password. Please try again.';
    }

    return err.message || 'Something went wrong. Please try again.';
}

const AuthForm = ({ activeTab, onTabChange }) => {
    const [error, setError]               = useState('');
    const [loading, setLoading]           = useState(false);
    const navigate                        = useNavigate();
    const location                        = useLocation();
    const { login }                       = useAuth();

    const [showForgot, setShowForgot] = useState(false);
    const isLoginView = activeTab ? activeTab === 'login' : !location.state?.signup;

    // Shared fields
    const [email,        setEmail]        = useState('');
    const [password,     setPassword]     = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // Register-only fields
    const [name,         setName]         = useState('');
    const [username,     setUsername]     = useState('');
    const [role,         setRole]         = useState('');
    const [phone,        setPhone]        = useState('');
    const [userLocation, setUserLocation] = useState('');
    const [portfolio,    setPortfolio]    = useState('');

    // At the top of AuthForm, after your existing useState calls
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const err    = params.get('error');
        if (err === 'oauth_failed') setError('OAuth sign-in failed. Please try again.');
    }, []);

    // ── Handlers ─────────────────────────────────────────────────────────────

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const user = await doLogin({ email, password });
            login(user);

            const fullUser = await getUserById(user.id);
            login(fullUser);

            if (user.role === 'PHOTOGRAPHER' && !user.verified) {
                navigate('/');
            } else {
                navigate(REDIRECT_MAP[user.role] ?? '/');
            }
        } catch (err) {
            setError(getLoginErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');

        console.log('portfolio value:', JSON.stringify(portfolio)); // ← add this
        console.log('role:', role);

        if (!role) {
            setError('Please select a role to continue.');
            return;
        }

         if (role === 'PHOTOGRAPHER' && !portfolio.trim()) {
            setError('Portfolio link is required for photographers.');
            return;
        }

        setLoading(true);
        try {
            const { user } = await doRegister({
                name, email, username, password, role,
                phone, location: userLocation,
                ...(role === 'PHOTOGRAPHER' && { portfolio }),
            });
            login({ ...user, role });

            if (role === 'PHOTOGRAPHER') {
                navigate('/onboarding/photographer');
            } else {
                navigate('/onboarding');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const toggleView = () => {
        setError('');
        setName('');
        setEmail('');
        setUsername('');
        setPassword('');
        setPhone('');
        setUserLocation('');
        setRole('');
        setPortfolio('');
        setShowPassword(false);
        if (onTabChange) onTabChange(isLoginView ? 'signup' : 'login');
    };

    // ── Submit label ──────────────────────────────────────────────────────────

    const submitLabel = () => {
        if (isLoginView) return loading ? 'Logging in…' : 'Log In';
        if (!role)       return 'Sign Up';
        if (loading)     return 'Creating account…';
        if (role === 'PHOTOGRAPHER') return 'Sign Up & Set Up Profile';
        return 'Sign Up';
    };

     if (showForgot) {
        return <ForgotPassword onBack={() => setShowForgot(false)} />;
    }

    // ── Render ────────────────────────────────────────────────────────────────
    // NOTE: This component is intentionally excluded from the app's color theme —
    // no `dark:` variants are used anywhere below, so it always renders light
    // regardless of the `.dark` class toggled by ThemeProvider.

    return (
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">

            {/* Logo & Title */}
            <div className="flex flex-col items-center mb-6">
                <div className="flex items-center gap-2 text-3xl font-bold text-slate-800 mb-4">
                    <img src={logo} alt="PhotoGroupe" className="h-10 w-10 object-contain" />
                    <span>PhotoGroupe</span>
                </div>
                <h2 className="text-center text-2xl font-bold text-slate-700">
                    {isLoginView ? 'Log in to your account' : 'Create a new account'}
                </h2>
            </div>

            <form onSubmit={isLoginView ? handleLogin : handleRegister} className="space-y-4">

                {/* ── Register-only: Name & Username ── */}
                {!isLoginView && (
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="fullName" className="block text-sm font-medium text-slate-700">
                                Full Name
                            </label>
                            <div className="mt-1 relative">
                                <HiOutlineUser className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    id="name" type="text" required
                                    value={name} onChange={(e) => setName(e.target.value)}
                                    placeholder="John Doe"
                                    className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md text-slate-800 placeholder:text-gray-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-slate-700">
                                Username
                            </label>
                            <div className="mt-1 relative">
                                <HiAtSymbol className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    id="username" type="text" required
                                    value={username} onChange={(e) => setUsername(e.target.value)}
                                    placeholder="johndoe"
                                    className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md text-slate-800 placeholder:text-gray-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
                                Phone Number
                            </label>
                            <div className="mt-1 relative">
                                <input
                                    id="phone" type="tel" required
                                    value={phone} onChange={(e) => setPhone(e.target.value)}
                                    placeholder="9800000000"
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md text-slate-800 placeholder:text-gray-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="location" className="block text-sm font-medium text-slate-700">
                                Location
                            </label>
                            <div className="mt-1 relative">
                                <input
                                    id="location" type="text" required
                                    value={userLocation} onChange={(e) => setUserLocation(e.target.value)}
                                    placeholder="Kathmandu"
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md text-slate-800 placeholder:text-gray-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* ── Email ── */}
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                        Email Address
                    </label>
                    <div className="mt-1 relative">
                        <HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                            id="email" type="email" required
                            value={email} onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md text-slate-800 placeholder:text-gray-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                        />
                    </div>
                </div>

                {/* ── Password ── */}
                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                        Password
                    </label>
                    <div className="mt-1 relative">
                        <HiLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={password} onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md text-slate-800 placeholder:text-gray-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-500"
                        >
                            {showPassword ? <HiEyeOff className="h-5 w-5" /> : <HiEye className="h-5 w-5" />}
                        </button>
                    </div>
                </div>
                {!isLoginView && password && (
                    <PasswordStrength
                        password={password}
                        onSuggest={() => {
                            const pw = generateStrongPassword();
                            setPassword(pw);
                            setShowPassword(true);
                        }}
                    />
                )}
                {/* ── Forgot Password (login only) ── */}
                {isLoginView && (
                    <div className="text-right -mt-2">
                        <button
                            type="button"
                            onClick={() => setShowForgot(true)}
                            className="text-sm text-sky-500 hover:text-sky-600 font-medium bg-transparent border-none cursor-pointer p-0"
                        >
                            Forgot password?
                        </button>
                    </div>
                )}

                {/* ── Register-only: Role Selection ── */}
                {!isLoginView && (
                    <div>
                        <p className="block text-sm font-medium text-slate-700 mb-2">I am a…</p>
                        <div className="grid grid-cols-2 gap-3">
                            {ROLES.map(({ key, label, desc, Icon }) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setRole(key)}
                                    className={`flex flex-col items-center gap-1 py-3 px-2 rounded-lg border-2 transition-all
                                        ${role === key
                                            ? 'border-sky-500 bg-sky-50 text-sky-600'
                                            : 'border-gray-200 bg-white text-gray-500 hover:border-sky-300 hover:bg-sky-50'
                                        }`}
                                >
                                    <Icon className="h-7 w-7" />
                                    <span className="text-sm font-medium">{label}</span>
                                    <span className="text-xs text-gray-400">{desc}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── Register-only: Portfolio (Photographer only) ── */}
                {!isLoginView && role === 'PHOTOGRAPHER' && (
                    <div>
                        <label htmlFor="portfolio" className="block text-sm font-medium text-slate-700">
                            Portfolio Link
                        </label>
                        <div className="mt-1 relative">
                            <HiOutlinePhotograph className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                id="portfolio" type="url"
                                required                         // ← add this
                                value={portfolio} onChange={(e) => setPortfolio(e.target.value)}
                                placeholder="https://yourportfolio.com"
                                className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md text-slate-800 placeholder:text-gray-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                            />
                        </div>
                    </div>
                )}

                {/* ── Error ── */}
                {error && (
                    <p className="text-sm text-red-600 text-center bg-red-50 border border-red-200 rounded-lg py-2 px-3">
                        {error}
                    </p>
                )}

                {/* ── Submit ── */}
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-full shadow-sm text-lg font-medium text-white bg-sky-500 hover:bg-sky-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                >
                    {submitLabel()}
                </button>
                {/* ── OAuth ── */}
                <div className="mt-4">
                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-400">or continue with</span>
                    </div>
                </div>

                <div className="mt-4 grid gap-3">
                    <button
                    type="button"
                    onClick={() => window.location.href = 'http://localhost:8080/oauth2/authorize/google'}
                    className="flex items-center justify-center gap-2 w-full py-2 px-4 border border-gray-300 rounded-full text-lg font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                    >
                    {/* Google SVG icon */}
                    <svg className="h-5 w-5" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Google
                    </button>
                </div>
                </div>
            </form>

            {/* ── Toggle login / signup ── */}
            <div className="mt-6 text-center">
                <p className="text-sm text-slate-700">
                    {isLoginView ? "Don't have an account?" : 'Already have an account?'}{' '}
                    <button
                        onClick={toggleView}
                        className="font-medium text-sky-600 hover:text-sky-500"
                    >
                        {isLoginView ? 'Sign Up' : 'Log In'}
                    </button>
                </p>
            </div>
        </div>
    );
};

export default AuthForm;