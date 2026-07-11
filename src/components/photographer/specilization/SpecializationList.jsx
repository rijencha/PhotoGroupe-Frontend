import React, { useCallback, useEffect, useState } from 'react';
import { HiOutlinePlus, HiOutlineX, HiOutlineSparkles } from 'react-icons/hi';
import { deleteSkill, getSkillsByUserId } from '../../../services/user';
import SpecializationForm from './SpecializationForm';
import { createPortal } from 'react-dom';

// ─── SpecializationFormModal ────────────────────────────────────────────────

const SpecializationFormModal = ({ onClose, onSuccess }) =>
  createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div onClick={(e) => e.stopPropagation()}>
        <SpecializationForm onSuccess={onSuccess} onCancel={onClose} />
      </div>
    </div>,
    document.body
  );

// ─── SpecializationList ──────────────────────────────────────────────────────

const SpecializationList = ({ profileUserId, isOwner }) => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const fetchSkills = useCallback(async () => {
    if (!profileUserId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getSkillsByUserId(profileUserId);
      setSkills(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Could not load specializations.');
    } finally {
      setLoading(false);
    }
  }, [profileUserId]);

  useEffect(() => { fetchSkills(); }, [fetchSkills]);

  const handleAdded = (created) => {
    setSkills((prev) => [...prev, created]);
    setFormOpen(false);
  };

  const handleRemove = async (skillId) => {
    setRemovingId(skillId);
    try {
      await deleteSkill(skillId);
      setSkills((prev) => prev.filter((s) => s.id !== skillId));
    } catch (err) {
      console.error('Delete specialization error:', err);
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-wrap gap-1.5">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-6 w-20 rounded-full bg-slate-100 animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <span>{error}</span>
        <button onClick={fetchSkills} className="font-semibold text-sky-500 hover:underline">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {skills.length === 0 && !isOwner && (
        <p className="text-sm text-slate-400">No specializations listed yet.</p>
      )}
      {skills.map((skill) => (
        <span
          key={skill.id}
          title={skill.note || undefined}
          className="group inline-flex items-center gap-1 text-xs font-medium text-sky-600 bg-sky-50 border border-sky-100 rounded-full pl-2.5 pr-1.5 py-1"
        >
          <HiOutlineSparkles className="h-3 w-3" />
          {skill.customType ?? skill.categoryName ?? 'Specialty'}
          {isOwner && (
            <button
              onClick={() => handleRemove(skill.id)}
              disabled={removingId === skill.id}
              className="h-4 w-4 flex items-center justify-center rounded-full text-sky-400 hover:bg-sky-100 hover:text-sky-700 transition disabled:opacity-50"
              title="Remove specialization"
            >
              <HiOutlineX className="h-3 w-3" />
            </button>
          )}
        </span>
      ))}

      {isOwner && (
        <button
          onClick={() => setFormOpen(true)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 border border-dashed border-slate-300 hover:border-sky-400 hover:text-sky-600 rounded-full px-2.5 py-1 transition"
        >
          <HiOutlinePlus className="h-3 w-3" />
          Add
        </button>
      )}

      {formOpen && (
        <SpecializationFormModal
          onClose={() => setFormOpen(false)}
          onSuccess={handleAdded}
        />
      )}
    </div>
  );
};

export default SpecializationList;