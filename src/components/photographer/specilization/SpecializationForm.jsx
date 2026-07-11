import React, { useState } from 'react';
import { HiOutlineX } from 'react-icons/hi';
import { createSkill } from '../../../services/user';


const SpecializationForm = ({ onSuccess, onCancel }) => {
  const [customType, setCustomType] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customType.trim()) {
      setError('Please enter a specialization name.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const created = await createSkill({
        customType: customType.trim(),
        yearsOfExperience: yearsOfExperience ? Number(yearsOfExperience) : undefined,
        note: note.trim() || undefined,
      });
      onSuccess(created);
    } catch (err) {
      setError(err.message || 'Could not add specialization.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-lg bg-white rounded-2xl shadow-sm overflow-hidden"
    >
      <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-slate-100">
        <h2 className="text-lg font-bold text-slate-800">Add specialization</h2>
        <button
          type="button"
          onClick={onCancel}
          className="h-8 w-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
        >
          <HiOutlineX className="h-4 w-4" />
        </button>
      </div>

      <div className="px-6 py-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">
              Specialization
            </label>
            <input
              type="text"
              value={customType}
              onChange={(e) => setCustomType(e.target.value)}
              placeholder="e.g. Wildlife Photography"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
            />
          </div>

          <div className="sm:w-40">
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">
              Years of experience
            </label>
            <input
              type="number"
              min="0"
              value={yearsOfExperience}
              onChange={(e) => setYearsOfExperience(e.target.value)}
              placeholder="e.g. 5"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5">
            Note (optional)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="Briefly describe this specialization…"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 outline-none resize-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500"
          />
        </div>

        {error && <p className="text-xs text-red-500">{error}</p>}
      </div>

      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-full text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-100 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 rounded-full text-sm font-semibold bg-sky-500 hover:bg-sky-600 text-white transition disabled:opacity-60"
        >
          {submitting ? 'Adding…' : 'Add'}
        </button>
      </div>
    </form>
  );
};

export default SpecializationForm;