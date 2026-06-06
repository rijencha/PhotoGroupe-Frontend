// components/admin/SuspendPinModal.jsx
import { useState } from 'react';
import { suspendPin } from '../../services/admin';


const REASONS = [
  'Nudity or sexual content',
  'Hate speech or discrimination',
  'Spam or misleading content',
  'Violence or graphic content',
  'Copyright violation',
  'Harassment or bullying',
  'Other',
];

const SuspendPinModal = ({ pin, onClose, onSuspended }) => {
  const [reason,     setReason]     = useState('');
  const [custom,     setCustom]     = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState('');

  const finalReason = reason === 'Other' ? custom : reason;

  const handleSubmit = async () => {
    if (!finalReason.trim()) {
      setError('Please select or enter a reason.');
      return;
    }
    setSubmitting(true);
    try {
      await suspendPin(pin.id, finalReason);
      onSuspended(pin.id, finalReason);
      onClose();
    } catch (err) {
      setError('Failed to suspend pin.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-slate-800 mb-1">Suspend Pin</h2>
        <p className="text-sm text-slate-500 mb-4">
          Suspending <span className="font-medium">"{pin.title}"</span>. The owner will be notified with the reason.
        </p>

        {/* Pin preview */}
        <div className="flex gap-3 bg-slate-50 rounded-lg p-3 mb-4">
          <img src={pin.imageUrl} className="w-16 h-16 rounded-lg object-cover shrink-0" />
          <div>
            <p className="font-medium text-slate-700 text-sm">{pin.title}</p>
            <p className="text-xs text-slate-400">by {pin.authorName}</p>
          </div>
        </div>

        {/* Reason selector */}
        <div className="space-y-2 mb-4">
          <label className="text-sm font-medium text-slate-700">Reason for suspension</label>
          {REASONS.map(r => (
            <label key={r} className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="reason" value={r}
                checked={reason === r}
                onChange={() => setReason(r)}
                className="accent-red-500"
              />
              <span className="text-sm text-slate-700">{r}</span>
            </label>
          ))}
        </div>

        {reason === 'Other' && (
          <textarea
            placeholder="Describe the violation..."
            rows={3}
            value={custom}
            onChange={e => setCustom(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm mb-4"
          />
        )}

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 text-sm">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={submitting}
            className="flex-1 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 disabled:opacity-50 text-sm">
            {submitting ? 'Suspending...' : 'Suspend Pin'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuspendPinModal;