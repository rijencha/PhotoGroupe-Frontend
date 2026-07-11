import React, { useState, useEffect, useCallback } from 'react';
import { HiOutlineX } from 'react-icons/hi';

import { deleteSkill, getSkillsByUserId } from '../../../services/user';


const GetSkill = ({ photographerId, isOwner = false }) => {
    const [skills, setSkills]   = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError]     = useState('');
    const [removingId, setRemovingId] = useState(null);

    const fetchSkills = useCallback(async () => {
        if (!photographerId) return;
        setLoading(true);
        setError('');
        try {
            const data = await getSkillsByUserId(photographerId);
            setSkills(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message || 'Could not load skills.');
        } finally {
            setLoading(false);
        }
    }, [photographerId]);

    useEffect(() => { fetchSkills(); }, [fetchSkills]);

    const handleSkillAdded = (created) => {
        setSkills((prev) => [...prev, created]);
    };

    const handleRemove = async (specializationId) => {
        setRemovingId(specializationId);
        try {
            await deleteSkill(specializationId);
            setSkills((prev) => prev.filter((s) => s.id !== specializationId));
        } catch (err) {
            console.error('Failed to delete skill:', err);
        } finally {
            setRemovingId(null);
        }
    };

    if (loading) {
        return (
            <div className="flex gap-1.5 mt-2.5">
                {[0, 1, 2].map((i) => (
                    <div key={i} className="h-6 w-20 rounded-full bg-slate-100 animate-pulse" />
                ))}
            </div>
        );
    }

    if (error) {
        return <p className="text-xs text-red-400 mt-2.5">{error}</p>;
    }

    return (
        <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            {skills.map((skill) => (
                <span
                    key={skill.id}
                    className="group inline-flex items-center gap-1 text-xs font-medium text-sky-600 bg-sky-50 border border-sky-100 rounded-full px-2.5 py-1"
                    title={skill.note || undefined}
                >
                    {skill.customType ?? skill.categoryName ?? 'Specialty'}
                    {isOwner && (
                        <button
                            type="button"
                            onClick={() => handleRemove(skill.id)}
                            disabled={removingId === skill.id}
                            className="ml-0.5 -mr-0.5 flex items-center justify-center rounded-full hover:bg-sky-100 transition-colors disabled:opacity-50"
                            title="Remove skill"
                        >
                            <HiOutlineX className="w-3 h-3" />
                        </button>
                    )}
                </span>
            ))}

            {skills.length === 0 && !isOwner && (
                <p className="text-xs text-slate-400">No specialties listed.</p>
            )}

            {isOwner && <CrearteSkill onSkillAdded={handleSkillAdded} />}
        </div>
    );
};

export default GetSkill;