import React, { useEffect, useState } from 'react';
import { HiCamera, HiCheckCircle, HiExclamationCircle } from 'react-icons/hi';
import { useAuth } from '../../context/AuthContext';
import {
  getUserById,
  updateUser,
  updateProfilePicture,
  changePassword,
} from '../../services/user';
import { UserCircle2 } from 'lucide-react';

// ── Small shared bits ───────────────────────────────────────────────────────

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  'w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black ' +
  'px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 ' +
  'focus:outline-none focus:ring-2 focus:ring-sky-400 dark:focus:ring-sky-600 transition-shadow';

function Banner({ type, message }) {
  if (!message) return null;
  const isError = type === 'error';
  const Icon = isError ? HiExclamationCircle : HiCheckCircle;
  return (
    <div
      className={`mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
        isError
          ? 'border-red-200 bg-red-50 text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400'
          : 'border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400'
      }`}
    >
      <Icon className="h-5 w-5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

// ── Profile section ──────────────────────────────────────────────────────────

function ProfileSection({ currentUser }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState({ type: null, message: '' });

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    bio: '',
    location: '',
    phoneNumber: '',
    portfolioLink: '',
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [role, setRole] = useState(null);

  useEffect(() => {
    if (!currentUser?.id) return;
    let cancelled = false;

    (async () => {
      try {
        const user = await getUserById(currentUser.id);
        if (cancelled) return;
        setForm({
          fullName: user.fullName ?? user.name ?? '',
          username: user.username ?? '',
          bio: user.bio ?? '',
          location: user.location ?? '',
          phoneNumber: user.phoneNumber ?? '',
          portfolioLink: user.portfolioLink ?? '',
        });
        setProfilePicture(user.profilePicture ?? null);
        setRole(user.role ?? null);
      } catch (err) {
        if (!cancelled) setStatus({ type: 'error', message: err.message });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [currentUser?.id]);

  const handleChange = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handlePictureChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setStatus({ type: null, message: '' });
    try {
      const { url } = await updateProfilePicture(file);
      setProfilePicture(url);
      setStatus({ type: 'success', message: 'Profile picture updated.' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: null, message: '' });
    try {
      await updateUser(currentUser.id, form);
      setStatus({ type: 'success', message: 'Profile updated successfully.' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black p-6">
        <p className="text-sm text-slate-400">Loading your profile…</p>
      </div>
    );
  }

  const initials = (form.fullName || '?')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black p-6">
      <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">
        Profile
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        Update your personal details and how others see you.
      </p>

      <Banner type={status.type} message={status.message} />

      {/* Avatar */}
      <div className="mb-6 flex items-center gap-4">
        <div className="relative h-16 w-16 shrink-0">
          {profilePicture ? (
            <img
              src={profilePicture}
              alt="Profile"
              className="h-16 w-16 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sky-100 dark:bg-sky-900 text-sky-600 dark:text-sky-300 font-semibold text-lg">
              {initials}
            </div>
          )}
          <label
            className="absolute -bottom-1 -right-1 flex h-6 w-6 cursor-pointer items-center justify-center
                       rounded-full bg-sky-500 text-white shadow hover:bg-sky-600 transition-colors"
            aria-label="Change profile picture"
          >
            <HiCamera className="h-3.5 w-3.5" />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePictureChange}
              disabled={uploading}
            />
          </label>
        </div>
        <div>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {form.fullName || 'Your name'}
          </p>
          <p className="text-xs text-slate-400">
            {uploading ? 'Uploading…' : 'JPG or PNG, up to a few MB'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Full name">
          <input
            className={inputClass}
            value={form.fullName}
            onChange={handleChange('fullName')}
            placeholder="Jane Doe"
          />
        </Field>

        <Field label="Username">
          <input
            className={inputClass}
            value={form.username}
            onChange={handleChange('username')}
            placeholder="janedoe"
          />
        </Field>

        <Field label="Phone number">
          <input
            className={inputClass}
            value={form.phoneNumber}
            onChange={handleChange('phoneNumber')}
            placeholder="+977 98XXXXXXXX"
          />
        </Field>

        <Field label="Location">
          <input
            className={inputClass}
            value={form.location}
            onChange={handleChange('location')}
            placeholder="Kathmandu, Nepal"
          />
        </Field>

        {role === 'PHOTOGRAPHER' && (
          <Field label="Portfolio link">
            <input
              className={inputClass}
              value={form.portfolioLink}
              onChange={handleChange('portfolioLink')}
              placeholder="https://your-portfolio.com"
            />
          </Field>
        )}

        <div className="sm:col-span-2">
          <Field label="Bio">
            <textarea
              className={`${inputClass} min-h-[96px] resize-y`}
              value={form.bio}
              onChange={handleChange('bio')}
              placeholder="Tell people a little about yourself"
            />
          </Field>
        </div>

        <div className="sm:col-span-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white
                       hover:bg-sky-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ── Change password section ─────────────────────────────────────────────────

function ChangePasswordSection() {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: null, message: '' });

  const handleChange = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: null, message: '' });

    if (form.newPassword.length < 8) {
      setStatus({ type: 'error', message: 'New password must be at least 8 characters.' });
      return;
    }
    if (form.newPassword !== form.confirmNewPassword) {
      setStatus({ type: 'error', message: 'New password and confirmation do not match.' });
      return;
    }

    setSubmitting(true);
    try {
      await changePassword(form);
      setStatus({ type: 'success', message: 'Password changed successfully.' });
      setForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black p-6">
      <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">
        Change password
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        Choose a strong password you don't use anywhere else.
      </p>

      <Banner type={status.type} message={status.message} />

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-full lg:max-w-2xl">
        <div className="sm:col-span-2">
          <Field label="Current password">
            <input
              type="password"
              className={inputClass}
              value={form.currentPassword}
              onChange={handleChange('currentPassword')}
              autoComplete="current-password"
              required
            />
          </Field>
        </div>

        <Field label="New password">
          <input
            type="password"
            className={inputClass}
            value={form.newPassword}
            onChange={handleChange('newPassword')}
            autoComplete="new-password"
            required
            minLength={8}
          />
        </Field>

        <Field label="Confirm new password">
          <input
            type="password"
            className={inputClass}
            value={form.confirmNewPassword}
            onChange={handleChange('confirmNewPassword')}
            autoComplete="new-password"
            required
            minLength={8}
          />
        </Field>

        <div className="sm:col-span-2 flex justify-end pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white
                       hover:bg-sky-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Updating…' : 'Update password'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

function Account() {
  const { currentUser } = useAuth();

  return (
    <div className="w-full space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <UserCircle2
            size={24}
            className="text-slate-700 dark:text-slate-200"
          />
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">
            Account Center
          </h1>
        </div>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your profile information and account security.
        </p>
      </div>

      <ProfileSection currentUser={currentUser} />
      <ChangePasswordSection />
    </div>
  );
}

export default Account;