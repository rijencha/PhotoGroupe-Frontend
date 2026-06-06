// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { getSavedPins, toggleSavePin } from '../../services/pinFeed'; // adjust path
// import PinGrid from '../../components/user/pins/PinGrid';
// import { HiOutlineBookmark, HiOutlineX } from 'react-icons/hi';

// // ─── SavedPins ────────────────────────────────────────────────────────────────
// // Shows the current user's saved (bookmarked) pins.
// // Only rendered when the viewer is the profile owner.

// const SavedPins = ({ currentUserId }) => {
//   const navigate            = useNavigate();
//   const [pins,    setPins]  = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error,   setError]   = useState('');

//   useEffect(() => {
//     if (!currentUserId) return;
//     let cancelled = false;

//     const load = async () => {
//       setLoading(true);
//       setError('');
//       try {
//         // getSavedPins(page, size) — adjust signature to match your service
//         const data = await getSavedPins(0, 50);
//         if (!cancelled) setPins(data?.content ?? data ?? []);
//       } catch (err) {
//         if (!cancelled) setError('Could not load saved pins.');
//         console.error(err);
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     };

//     load();
//     return () => { cancelled = true; };
//   }, [currentUserId]);

//   // Optimistic unsave
//   const handleUnsave = async (pin) => {
//     setPins(prev => prev.filter(p => p.id !== pin.id));
//     try {
//       await toggleSavePin(pin.id);
//     } catch (err) {
//       console.error('Unsave failed — refetching:', err);
//       // Re-fetch on failure so UI stays accurate
//       const data = await getSavedPins(0, 50);
//       setPins(data?.content ?? data ?? []);
//     }
//   };

//   // ── Loading skeleton ────────────────────────────────────────────────────

//   if (loading) {
//     return (
//       <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 animate-pulse">
//         {[...Array(6)].map((_, i) => (
//           <div key={i} className="aspect-square rounded-2xl bg-slate-100" />
//         ))}
//       </div>
//     );
//   }

//   // ── Error state ─────────────────────────────────────────────────────────

//   if (error) {
//     return (
//       <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-2">
//         <HiOutlineX className="h-8 w-8 text-red-300" />
//         <p className="text-sm text-red-400">{error}</p>
//       </div>
//     );
//   }

//   // ── Empty state ─────────────────────────────────────────────────────────

//   if (pins.length === 0) {
//     return (
//       <div className="flex flex-col items-center justify-center py-14 text-slate-400 gap-3">
//         <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-50">
//           <HiOutlineBookmark className="h-7 w-7 text-sky-300" />
//         </div>
//         <p className="text-sm font-medium text-slate-500">No saved pins yet</p>
//         <p className="text-xs text-slate-400">
//           Tap the bookmark icon on any pin to save it here.
//         </p>
//         <button
//           onClick={() => navigate('/')}
//           className="mt-1 text-xs font-semibold text-sky-500 hover:underline"
//         >
//           Browse pins
//         </button>
//       </div>
//     );
//   }

//   // ── Grid ────────────────────────────────────────────────────────────────

//   return (
//     <div className="space-y-3">
//       <p className="text-xs text-slate-400 font-medium">
//         {pins.length} saved {pins.length === 1 ? 'pin' : 'pins'} — only visible to you
//       </p>
//       <PinGrid
//         pins={pins}
//         showOwnerActions={false}
//         onSave={handleUnsave}               // PinGrid passes the full pin object
//         showSaveAction                       // flag so PinGrid renders an unsave button
//         onPinClick={(pin) => navigate(`/pins/${pin.id}`)}
//       />
//     </div>
//   );
// };

// export default SavedPins;

import React, { useState } from 'react';
import { HiOutlineBookmark, HiOutlineX } from 'react-icons/hi';

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_PINS = [
  { id: 1, imageUrl: 'https://picsum.photos/seed/pin1/400/400', title: 'Mountain Sunrise' },
  { id: 2, imageUrl: 'https://picsum.photos/seed/pin2/400/500', title: 'City Lights' },
  { id: 3, imageUrl: 'https://picsum.photos/seed/pin3/400/600', title: 'Ocean Waves' },
  { id: 4, imageUrl: 'https://picsum.photos/seed/pin4/400/400', title: 'Forest Path' },
  { id: 5, imageUrl: 'https://picsum.photos/seed/pin5/400/450', title: 'Desert Dunes' },
  { id: 6, imageUrl: 'https://picsum.photos/seed/pin6/400/400', title: 'Snowy Peaks' },
];

// ─── PinGrid (inline, static) ─────────────────────────────────────────────────

const PinGrid = ({ pins, onUnsave, onPinClick }) => (
  <div className="columns-2 sm:columns-3 gap-3 space-y-3">
    {pins.map(pin => (
      <div key={pin.id} className="group relative break-inside-avoid rounded-2xl overflow-hidden">
        <img
          src={pin.imageUrl}
          alt={pin.title}
          className="w-full object-cover cursor-pointer"
          onClick={() => onPinClick?.(pin)}
        />
        <button
          onClick={() => onUnsave(pin)}
          className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-red-400 opacity-0 group-hover:opacity-100 transition hover:bg-red-50 shadow"
          title="Unsave"
        >
          <HiOutlineX className="h-4 w-4" />
        </button>
        {pin.title && (
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/50 to-transparent px-3 py-2 opacity-0 group-hover:opacity-100 transition">
            <p className="text-xs text-white font-medium truncate">{pin.title}</p>
          </div>
        )}
      </div>
    ))}
  </div>
);

// ─── SavedPins ────────────────────────────────────────────────────────────────

const SavedPins = ({ currentUserId = 'user-1' }) => {
  const [pins, setPins] = useState(MOCK_PINS);

  const handleUnsave = (pin) => {
    setPins(prev => prev.filter(p => p.id !== pin.id));
  };

  if (pins.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-slate-400 gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-50">
          <HiOutlineBookmark className="h-7 w-7 text-sky-300" />
        </div>
        <p className="text-sm font-medium text-slate-500">No saved pins yet</p>
        <p className="text-xs text-slate-400">Tap the bookmark icon on any pin to save it here.</p>
        <button className="mt-1 text-xs font-semibold text-sky-500 hover:underline">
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
      <PinGrid pins={pins} onUnsave={handleUnsave} onPinClick={(pin) => alert(`Navigate to /pins/${pin.id}`)} />
    </div>
  );
};

export default SavedPins;