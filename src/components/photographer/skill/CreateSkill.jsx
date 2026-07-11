import React, { useState } from 'react';
import { HiOutlinePlus, HiOutlineX, HiOutlineCheck } from 'react-icons/hi';
import { createSkill } from '../../services/user';

const CreateSkill = ({ onSkillAdded }) => {
    const [adding, setAdding]         = useState(false);
    const [customType, setCustomType] = useState('');
    const [years, setYears]           = useState('');
    const [note, setNote]             = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError]           = useState('');

    const reset = () => {
        setAdding(false);
        setCustomType('');
        setYears('');
        setNote('');
        setError('');
    };

    const handleSubmit = async () => {
        const trimmedType = customType.trim();
        if (!trimmedType) { setError('Enter a skill name.'); return; }

        setSubmitting(true);
        setError('');
        try {
            const created = await createSkill({
                customType: trimmedType,
                yearsOfExperience: years.trim() ? Number(years) : undefined,
                note: note.trim() || undefined,
            });
            onSkillAdded(created);
            reset();
        } catch (err) {
            setError(err.message || 'Could not add skill.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) handleSubmit();
        if (e.key === 'Escape') reset();
    };

    if (!adding) {
        return (
            <button
                type="button"
                onClick={() => setAdding(true)}
                className="flex items-center gap-1 text-xs font-medium text-slate-500 border border-dashed border-slate-300 rounded-full px-2.5 py-1 hover:border-slate-400 hover:text-slate-700 transition-colors"
            >
                <HiOutlinePlus className="w-3.5 h-3.5" /> Add skill
            </button>
        );
    }

    return (
        <div className="flex flex-col gap-1.5 border border-slate-200 rounded-xl p-3 bg-white w-full max-w-xs">
            <input
                autoFocus
                value={customType}
                onChange={(e) => setCustomType(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={submitting}
                placeholder="e.g. Wildlife Photography"
                className="text-xs border border-slate-200 rounded-full px-3 py-1.5 text-slate-700 focus:outline-none focus:border-slate-400 disabled:opacity-60"
            />
            <input
                type="number"
                min="0"
                value={years}
                onChange={(e) => setYears(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={submitting}
                placeholder="Years of experience (optional)"
                className="text-xs border border-slate-200 rounded-full px-3 py-1.5 text-slate-700 focus:outline-none focus:border-slate-400 disabled:opacity-60"
            />
            <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                disabled={submitting}
                placeholder="Note (optional)"
                rows={2}
                className="text-xs border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 focus:outline-none focus:border-slate-400 resize-none disabled:opacity-60"
            />

            <div className="flex items-center gap-1.5 justify-end mt-0.5">
                {error && <span className="text-[10px] text-red-500 mr-auto">{error}</span>}
                <button
                    type="button"
                    onClick={reset}
                    disabled={submitting}
                    className="w-6 h-6 flex-shrink-0 flex items-center justify-center rounded-full border border-slate-200 text-slate-400 hover:bg-slate-50 transition-colors disabled:opacity-60"
                    title="Cancel"
                >
                    <HiOutlineX className="w-3.5 h-3.5" />
                </button>
                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="w-6 h-6 flex-shrink-0 flex items-center justify-center rounded-full bg-slate-800 text-white hover:bg-slate-700 transition-colors disabled:opacity-60"
                    title="Save skill"
                >
                    <HiOutlineCheck className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
};

export default CreateSkill;