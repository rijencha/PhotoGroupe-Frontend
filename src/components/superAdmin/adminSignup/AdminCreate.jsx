import { useState } from 'react';
import {
  HiOutlineUserAdd,
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle,
} from 'react-icons/hi';
import { createAdmin } from '../../../services/admin';

const initialForm = {
  fullName: '',
  email: '',
  username: '',
  password: '',
  phoneNumber: '',
  location: '',
};

const AdminCreate = ({ onSuccess }) => {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required';
    if (!form.email.trim()) next.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email';
    if (!form.username.trim()) next.username = 'Username is required';
    if (!form.password) next.password = 'Password is required';
    else if (form.password.length < 8) next.password = 'Password must be at least 8 characters';
    if (!form.phoneNumber.trim()) next.phoneNumber = 'Phone number is required';
    else if (!/^\d{7,15}$/.test(form.phoneNumber)) next.phoneNumber = 'Enter a valid phone number';
    if (!form.location.trim()) next.location = 'Location is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const result = await createAdmin(form);
      if (result?.error) {
        setFeedback({ type: 'error', message: result.error || 'Failed to create admin' });
      } else {
        setFeedback({ type: 'success', message: `Admin "${form.username}" created successfully` });
        setForm(initialForm);
        if (onSuccess) onSuccess();
      }
    } catch (err) {
      setFeedback({ type: 'error', message: 'Something went wrong. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const fields = [
    { name: 'fullName', label: 'Full name', type: 'text', placeholder: 'Jane Doe' },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'admin@photogroupe.com' },
    { name: 'username', label: 'Username', type: 'text', placeholder: 'adminuser' },
    { name: 'password', label: 'Password', type: 'password', placeholder: '••••••••' },
    { name: 'phoneNumber', label: 'Phone number', type: 'text', placeholder: '9800000000' },
    { name: 'location', label: 'Location', type: 'text', placeholder: 'Kathmandu' },
  ];

  return (
    <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-lg border border-slate-100 p-6">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-full bg-sky-50 flex items-center justify-center">
          <HiOutlineUserAdd className="w-5 h-5 text-sky-500" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Create admin</h2>
          <p className="text-xs text-slate-400">Only super admins can create new accounts</p>
        </div>
      </div>

      {feedback && (
        <div
          className={`mt-5 flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
              : 'bg-rose-50 text-rose-600 border border-rose-100'
          }`}
        >
          {feedback.type === 'success' ? (
            <HiOutlineCheckCircle className="w-4 h-4 shrink-0" />
          ) : (
            <HiOutlineExclamationCircle className="w-4 h-4 shrink-0" />
          )}
          {feedback.message}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4 mt-5">
        {fields.map(({ name, label, type, placeholder }) => (
          <div key={name}>
            <label htmlFor={name} className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              {label}
            </label>
            <input
              id={name}
              name={name}
              type={type}
              value={form[name]}
              onChange={handleChange}
              placeholder={placeholder}
              disabled={submitting}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-200 disabled:opacity-60 transition-all ${
                errors[name] ? 'border-rose-300' : 'border-slate-200'
              }`}
            />
            {errors[name] && (
              <p className="mt-1 text-xs text-rose-500">{errors[name]}</p>
            )}
          </div>
        ))}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 disabled:cursor-not-allowed text-white text-sm font-semibold py-3 transition-all shadow-sm"
        >
          {submitting ? 'Creating…' : 'Create admin'}
        </button>
      </form>
    </div>
  );
};

export default AdminCreate;