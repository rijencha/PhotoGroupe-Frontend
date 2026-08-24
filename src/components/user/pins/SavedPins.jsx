import React, { useEffect, useState } from 'react';
import { HiOutlineBookmark, HiOutlineX } from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';
import { getSavedPins } from '../../../services/pinFeed';
import PinGrid from './PinGrid';

// ─── SavedPins ────────────────────────────────────────────────────────────────

const SavedPins = ({ currentUserId = 'user-1' }) => {
  const navigate = useNavigate();
  const [pins, setPins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    if (!currentUserId) return;
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getSavedPins(0, 50);
        if (!cancelled) setPins(data);
      } catch (err) {
        if (!cancelled) setError('Could not load saved pins.');
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [currentUserId]);

  const handleUnsave = async (pin) => {
    setPins(prev => prev.filter(p => p.id !== pin.id)); // optimistic
    try {
      await toggleSavePin(pin.id);
    } catch (err) {
      console.error('Unsave failed — refetching:', err);
      const data = await getSavedPins(0, 50);
      setPins(data);
    }
  };

  if (loading) {
    return (
      <div className="columns-2 sm:columns-3 md:columns-4 gap-3 animate-pulse">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="mb-4 break-inside-avoid aspect-square rounded-2xl bg-slate-100" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-2">
        <HiOutlineX className="h-8 w-8 text-red-300" />
        <p className="text-sm text-red-400">{error}</p>
      </div>
    );
  }

  if (pins.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-slate-400 gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-50">
          <HiOutlineBookmark className="h-7 w-7 text-sky-300" />
        </div>
        <p className="text-sm font-medium text-slate-500">No saved pins yet</p>
        <p className="text-xs text-slate-400">Tap the bookmark icon on any pin to save it here.</p>
        <button onClick={() => navigate('/')} className="mt-1 text-xs font-semibold text-sky-500 hover:underline">
          Browse pins
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-400 font-medium">
        {pins.length} saved {pins.length === 1 ? 'pin' : 'pins'} — only visible to you
      </p>
      <PinGrid pins={pins} onUnsave={handleUnsave} showOwnerActions={false} currentUserId={currentUserId} columns="saved" />
    </div>
  );
};

export default SavedPins;