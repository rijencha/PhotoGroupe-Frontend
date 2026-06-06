// import React, { useEffect, useState, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import {
//   getAlbums,           // () => Album[]
//   createAlbum,         // ({ name, description }) => Album
//   deleteAlbum,         // (albumId) => void
//   addPinToAlbum,       // (albumId, pinId) => void
//   removePinFromAlbum,  // (albumId, pinId) => void
//   getAlbumPins,        // (albumId) => Pin[]
// } from '../../services/album';           // ← create this service file
// import { getPinsByAuthorId } from '../../services/pinFeed';
// import {
//   HiOutlineFolderOpen, HiOutlineFolderAdd, HiOutlineX,
//   HiOutlineChevronLeft, HiOutlinePencil, HiOutlineTrash,
//   HiOutlinePhotograph, HiOutlinePlus,
// } from 'react-icons/hi';
// import ConfirmDialog from '../../ui/ConfirmDialog ';

// // ─── helpers ─────────────────────────────────────────────────────────────────

// const AlbumCover = ({ pins }) => {
//   const slots = pins.slice(0, 4);
//   if (slots.length === 0) {
//     return (
//       <div className="w-full aspect-square rounded-xl bg-slate-100 flex items-center justify-center">
//         <HiOutlinePhotograph className="h-8 w-8 text-slate-300" />
//       </div>
//     );
//   }
//   if (slots.length === 1) {
//     return (
//       <img
//         src={slots[0].imageUrl}
//         alt=""
//         className="w-full aspect-square rounded-xl object-cover"
//       />
//     );
//   }
//   return (
//     <div className={`w-full aspect-square rounded-xl overflow-hidden grid ${slots.length >= 4 ? 'grid-cols-2 grid-rows-2' : 'grid-cols-2'} gap-0.5`}>
//       {slots.map(p => (
//         <img key={p.id} src={p.imageUrl} alt="" className="w-full h-full object-cover" />
//       ))}
//     </div>
//   );
// };

// // ─── CreateAlbumModal (no fixed/absolute — rendered inline) ──────────────────

// const CreateAlbumModal = ({ onClose, onCreated }) => {
//   const [name,  setName]  = useState('');
//   const [desc,  setDesc]  = useState('');
//   const [busy,  setBusy]  = useState(false);
//   const [error, setError] = useState('');
//   const inputRef = useRef(null);

//   useEffect(() => { inputRef.current?.focus(); }, []);

//   const handleCreate = async () => {
//     if (!name.trim()) { setError('Name is required.'); return; }
//     setBusy(true);
//     setError('');
//     try {
//       const album = await createAlbum({ name: name.trim(), description: desc.trim() });
//       onCreated(album);
//     } catch (err) {
//       setError(err.message || 'Failed to create album.');
//     } finally {
//       setBusy(false);
//     }
//   };

//   return (
//     <div className="border border-slate-100 bg-slate-50 rounded-2xl px-6 py-5 space-y-4 mt-2">
//       <div className="flex items-center justify-between">
//         <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">New Album</h3>
//         <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition">
//           <HiOutlineX className="h-5 w-5" />
//         </button>
//       </div>

//       <div className="space-y-3">
//         <div className="flex flex-col gap-1">
//           <label className="text-xs font-medium text-slate-500">Album name *</label>
//           <input
//             ref={inputRef}
//             value={name}
//             onChange={e => setName(e.target.value)}
//             placeholder="e.g. Travel 2025"
//             className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
//           />
//         </div>
//         <div className="flex flex-col gap-1">
//           <label className="text-xs font-medium text-slate-500">Description (optional)</label>
//           <textarea
//             value={desc}
//             onChange={e => setDesc(e.target.value)}
//             rows={2}
//             placeholder="A short description…"
//             className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 resize-none"
//           />
//         </div>
//       </div>

//       {error && <p className="text-xs text-red-500">{error}</p>}

//       <div className="flex justify-end gap-2 pt-1">
//         <button
//           onClick={onClose}
//           className="px-4 py-2 rounded-full text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-100 transition"
//         >
//           Cancel
//         </button>
//         <button
//           onClick={handleCreate}
//           disabled={busy}
//           className="px-4 py-2 rounded-full text-sm font-semibold bg-sky-500 hover:bg-sky-600 text-white transition disabled:opacity-60"
//         >
//           {busy ? 'Creating…' : 'Create album'}
//         </button>
//       </div>
//     </div>
//   );
// };

// // ─── AlbumDetail — pins inside one album ─────────────────────────────────────

// const AlbumDetail = ({ album, isOwner, userPins, onBack, onAlbumUpdated }) => {
//   const navigate             = useNavigate();
//   const [pins,   setPins]    = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [adding,  setAdding]  = useState(false);   // show pin-picker
//   const [busy,    setBusy]    = useState(false);

//   useEffect(() => {
//     let cancelled = false;
//     const load = async () => {
//       setLoading(true);
//       try {
//         const data = await getAlbumPins(album.id);
//         if (!cancelled) setPins(data ?? []);
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     };
//     load();
//     return () => { cancelled = true; };
//   }, [album.id]);

//   const handleAdd = async (pin) => {
//     if (pins.find(p => p.id === pin.id)) return; // already in album
//     setBusy(true);
//     try {
//       await addPinToAlbum(album.id, pin.id);
//       setPins(prev => [...prev, pin]);
//       onAlbumUpdated?.();
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setBusy(false);
//       setAdding(false);
//     }
//   };

//   const handleRemove = async (pin) => {
//     setBusy(true);
//     try {
//       await removePinFromAlbum(album.id, pin.id);
//       setPins(prev => prev.filter(p => p.id !== pin.id));
//       onAlbumUpdated?.();
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setBusy(false);
//     }
//   };

//   const pinsNotInAlbum = userPins.filter(p => !pins.find(a => a.id === p.id));

//   return (
//     <div className="space-y-4">
//       {/* Back + header */}
//       <div className="flex items-center gap-3">
//         <button
//           onClick={onBack}
//           className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition"
//         >
//           <HiOutlineChevronLeft className="h-4 w-4" />
//           Albums
//         </button>
//         <span className="text-slate-200 select-none">|</span>
//         <h2 className="text-sm font-bold text-slate-700 truncate">{album.name}</h2>
//         {album.description && (
//           <span className="text-xs text-slate-400 hidden sm:inline truncate">{album.description}</span>
//         )}
//       </div>

//       {/* Add pin button (owner only) */}
//       {isOwner && (
//         <div>
//           <button
//             onClick={() => setAdding(prev => !prev)}
//             className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-500 border border-sky-100 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-full transition"
//           >
//             <HiOutlinePlus className="h-4 w-4" />
//             {adding ? 'Close picker' : 'Add pins'}
//           </button>

//           {/* Inline pin picker */}
//           {adding && (
//             <div className="mt-3 border border-slate-100 rounded-2xl bg-slate-50 p-4">
//               <p className="text-xs font-medium text-slate-500 mb-3">
//                 Pick from your pins — already added pins are hidden
//               </p>
//               {pinsNotInAlbum.length === 0 ? (
//                 <p className="text-xs text-slate-400">All your pins are already in this album.</p>
//               ) : (
//                 <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
//                   {pinsNotInAlbum.map(pin => (
//                     <button
//                       key={pin.id}
//                       onClick={() => handleAdd(pin)}
//                       disabled={busy}
//                       className="group relative rounded-xl overflow-hidden aspect-square border-2 border-transparent hover:border-sky-400 transition focus:outline-none focus:ring-2 focus:ring-sky-400"
//                     >
//                       <img src={pin.imageUrl} alt={pin.title} className="w-full h-full object-cover" />
//                       <div className="absolute inset-0 bg-sky-500/0 group-hover:bg-sky-500/20 transition flex items-center justify-center">
//                         <HiOutlinePlus className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition drop-shadow" />
//                       </div>
//                     </button>
//                   ))}
//                 </div>
//               )}
//             </div>
//           )}
//         </div>
//       )}

//       {/* Pins grid */}
//       {loading ? (
//         <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 animate-pulse">
//           {[...Array(4)].map((_, i) => <div key={i} className="aspect-square rounded-2xl bg-slate-100" />)}
//         </div>
//       ) : pins.length === 0 ? (
//         <div className="flex flex-col items-center justify-center py-14 text-slate-400 gap-3">
//           <HiOutlineFolderOpen className="h-10 w-10 text-slate-200" />
//           <p className="text-sm">This album is empty</p>
//           {isOwner && (
//             <p className="text-xs text-slate-400">Use "Add pins" above to add some.</p>
//           )}
//         </div>
//       ) : (
//         <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
//           {pins.map(pin => (
//             <div key={pin.id} className="group relative rounded-2xl overflow-hidden aspect-square">
//               <img
//                 src={pin.imageUrl}
//                 alt={pin.title}
//                 className="w-full h-full object-cover cursor-pointer"
//                 onClick={() => navigate(`/pins/${pin.id}`)}
//               />
//               {isOwner && (
//                 <button
//                   onClick={() => handleRemove(pin)}
//                   disabled={busy}
//                   className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-red-400 opacity-0 group-hover:opacity-100 transition hover:bg-red-50 shadow"
//                   title="Remove from album"
//                 >
//                   <HiOutlineX className="h-4 w-4" />
//                 </button>
//               )}
//               {pin.title && (
//                 <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/50 to-transparent px-3 py-2 opacity-0 group-hover:opacity-100 transition">
//                   <p className="text-xs text-white font-medium truncate">{pin.title}</p>
//                 </div>
//               )}
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// // ─── Albums (root view) ───────────────────────────────────────────────────────

// const Albums = ({ profileUserId, currentUserId, userPins }) => {
//   const isOwner = currentUserId === profileUserId;

//   const [albums,       setAlbums]       = useState([]);
//   const [albumPinMap,  setAlbumPinMap]  = useState({});  // albumId → Pin[]
//   const [loading,      setLoading]      = useState(true);
//   const [error,        setError]        = useState('');
//   const [creating,     setCreating]     = useState(false);
//   const [activeAlbum,  setActiveAlbum]  = useState(null);
//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [confirmOpen,  setConfirmOpen]  = useState(false);

//   const loadAlbums = async () => {
//     setLoading(true);
//     setError('');
//     try {
//       const data = await getAlbums(profileUserId);
//       setAlbums(data ?? []);

//       // Load cover pins (first 4) for each album in parallel
//       const entries = await Promise.all(
//         (data ?? []).map(async (album) => {
//           try {
//             const pins = await getAlbumPins(album.id);
//             return [album.id, pins?.slice(0, 4) ?? []];
//           } catch {
//             return [album.id, []];
//           }
//         })
//       );
//       setAlbumPinMap(Object.fromEntries(entries));
//     } catch (err) {
//       setError('Could not load albums.');
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (profileUserId) loadAlbums();
//   }, [profileUserId]);

//   const handleAlbumCreated = (album) => {
//     setAlbums(prev => [album, ...prev]);
//     setAlbumPinMap(prev => ({ ...prev, [album.id]: [] }));
//     setCreating(false);
//     setActiveAlbum(album); // open new album immediately
//   };

//   const handleDeleteAlbum = async () => {
//     if (!deleteTarget) return;
//     try {
//       await deleteAlbum(deleteTarget.id);
//       setAlbums(prev => prev.filter(a => a.id !== deleteTarget.id));
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setConfirmOpen(false);
//       setDeleteTarget(null);
//     }
//   };

//   const handleAlbumUpdated = async () => {
//     // Refresh cover images for the active album
//     if (!activeAlbum) return;
//     try {
//       const pins = await getAlbumPins(activeAlbum.id);
//       setAlbumPinMap(prev => ({ ...prev, [activeAlbum.id]: pins?.slice(0, 4) ?? [] }));
//     } catch { /* silent */ }
//   };

//   // ── Detail view ───────────────────────────────────────────────────────────

//   if (activeAlbum) {
//     return (
//       <AlbumDetail
//         album={activeAlbum}
//         isOwner={isOwner}
//         userPins={userPins}
//         onBack={() => { setActiveAlbum(null); setCreating(false); }}
//         onAlbumUpdated={handleAlbumUpdated}
//       />
//     );
//   }

//   // ── List view ─────────────────────────────────────────────────────────────

//   return (
//     <div className="space-y-4">
//       {/* Toolbar */}
//       {isOwner && (
//         <div className="flex items-center justify-between">
//           <p className="text-xs text-slate-400">
//             {albums.length} {albums.length === 1 ? 'album' : 'albums'}
//           </p>
//           <button
//             onClick={() => setCreating(prev => !prev)}
//             className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-500 border border-sky-100 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-full transition"
//           >
//             <HiOutlineFolderAdd className="h-4 w-4" />
//             {creating ? 'Cancel' : 'New album'}
//           </button>
//         </div>
//       )}

//       {creating && (
//         <CreateAlbumModal
//           onClose={() => setCreating(false)}
//           onCreated={handleAlbumCreated}
//         />
//       )}

//       {/* Loading */}
//       {loading && (
//         <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 animate-pulse">
//           {[...Array(3)].map((_, i) => (
//             <div key={i} className="space-y-2">
//               <div className="aspect-square rounded-xl bg-slate-100" />
//               <div className="h-3 bg-slate-100 rounded w-2/3" />
//             </div>
//           ))}
//         </div>
//       )}

//       {/* Error */}
//       {!loading && error && (
//         <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-2">
//           <HiOutlineX className="h-8 w-8 text-red-300" />
//           <p className="text-sm text-red-400">{error}</p>
//         </div>
//       )}

//       {/* Empty state */}
//       {!loading && !error && albums.length === 0 && (
//         <div className="flex flex-col items-center justify-center py-14 text-slate-400 gap-3">
//           <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-50">
//             <HiOutlineFolderOpen className="h-7 w-7 text-sky-300" />
//           </div>
//           <p className="text-sm font-medium text-slate-500">
//             {isOwner ? "You haven't created any albums yet" : 'No albums yet'}
//           </p>
//           {isOwner && (
//             <p className="text-xs text-slate-400">
//               Use "New album" above to organise your pins into collections.
//             </p>
//           )}
//         </div>
//       )}

//       {/* Album grid */}
//       {!loading && !error && albums.length > 0 && (
//         <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
//           {albums.map(album => (
//             <div key={album.id} className="group space-y-2">
//               <button
//                 onClick={() => setActiveAlbum(album)}
//                 className="w-full text-left focus:outline-none focus:ring-2 focus:ring-sky-400 rounded-xl"
//               >
//                 <AlbumCover pins={albumPinMap[album.id] ?? []} />
//               </button>

//               <div className="flex items-start justify-between gap-1 px-0.5">
//                 <div className="min-w-0">
//                   <p className="text-sm font-semibold text-slate-700 truncate leading-tight">
//                     {album.name}
//                   </p>
//                   <p className="text-xs text-slate-400">
//                     {albumPinMap[album.id]?.length ?? 0}{' '}
//                     {(albumPinMap[album.id]?.length ?? 0) === 1 ? 'pin' : 'pins'}
//                   </p>
//                 </div>

//                 {isOwner && (
//                   <button
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       setDeleteTarget(album);
//                       setConfirmOpen(true);
//                     }}
//                     className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition h-7 w-7 flex items-center justify-center rounded-full text-red-400 hover:bg-red-50"
//                     title="Delete album"
//                   >
//                     <HiOutlineTrash className="h-4 w-4" />
//                   </button>
//                 )}
//               </div>
//             </div>
//           ))}
//         </div>
//       )}

//       <ConfirmDialog
//         isOpen={confirmOpen}
//         title={`Delete "${deleteTarget?.name}"?`}
//         description="The album will be deleted. Your pins won't be affected."
//         onConfirm={handleDeleteAlbum}
//         onCancel={() => { setConfirmOpen(false); setDeleteTarget(null); }}
//       />
//     </div>
//   );
// };

// export default Albums;

import React, { useState } from 'react';
import {
  HiOutlineFolderOpen, HiOutlineFolderAdd, HiOutlineX,
  HiOutlineChevronLeft, HiOutlineTrash,
  HiOutlinePhotograph, HiOutlinePlus,
} from 'react-icons/hi';

// ─── Mock Data ────────────────────────────────────────────────────────────────

const ALL_USER_PINS = [
  { id: 1, imageUrl: 'https://picsum.photos/seed/p1/400/400', title: 'Mountain Sunrise' },
  { id: 2, imageUrl: 'https://picsum.photos/seed/p2/400/500', title: 'City Lights' },
  { id: 3, imageUrl: 'https://picsum.photos/seed/p3/400/600', title: 'Ocean Waves' },
  { id: 4, imageUrl: 'https://picsum.photos/seed/p4/400/400', title: 'Forest Path' },
  { id: 5, imageUrl: 'https://picsum.photos/seed/p5/400/450', title: 'Desert Dunes' },
  { id: 6, imageUrl: 'https://picsum.photos/seed/p6/400/400', title: 'Snowy Peaks' },
];

const INITIAL_ALBUMS = [
  {
    id: 'album-1',
    name: 'Travel 2025',
    description: 'Places I want to visit',
    pinIds: [1, 2, 3],
  },
  {
    id: 'album-2',
    name: 'Nature',
    description: '',
    pinIds: [4, 5],
  },
];

let nextAlbumId = 3;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getPinsForIds = (ids) =>
  ids.map(id => ALL_USER_PINS.find(p => p.id === id)).filter(Boolean);

// ─── AlbumCover ───────────────────────────────────────────────────────────────

const AlbumCover = ({ pins }) => {
  const slots = pins.slice(0, 4);
  if (slots.length === 0) {
    return (
      <div className="w-full aspect-square rounded-xl bg-slate-100 flex items-center justify-center">
        <HiOutlinePhotograph className="h-8 w-8 text-slate-300" />
      </div>
    );
  }
  if (slots.length === 1) {
    return (
      <img src={slots[0].imageUrl} alt="" className="w-full aspect-square rounded-xl object-cover" />
    );
  }
  return (
    <div className={`w-full aspect-square rounded-xl overflow-hidden grid ${slots.length >= 4 ? 'grid-cols-2 grid-rows-2' : 'grid-cols-2'} gap-0.5`}>
      {slots.map(p => (
        <img key={p.id} src={p.imageUrl} alt="" className="w-full h-full object-cover" />
      ))}
    </div>
  );
};

// ─── ConfirmDialog ────────────────────────────────────────────────────────────

const ConfirmDialog = ({ isOpen, title, description, onConfirm, onCancel }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full mx-4 space-y-4">
        <h3 className="text-sm font-bold text-slate-800">{title}</h3>
        {description && <p className="text-xs text-slate-500">{description}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-full text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-100 transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-full text-sm font-semibold bg-red-500 hover:bg-red-600 text-white transition"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── CreateAlbumModal ─────────────────────────────────────────────────────────

const CreateAlbumModal = ({ onClose, onCreated }) => {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [error, setError] = useState('');

  const handleCreate = () => {
    if (!name.trim()) { setError('Name is required.'); return; }
    const album = {
      id: `album-${nextAlbumId++}`,
      name: name.trim(),
      description: desc.trim(),
      pinIds: [],
    };
    onCreated(album);
  };

  return (
    <div className="border border-slate-100 bg-slate-50 rounded-2xl px-6 py-5 space-y-4 mt-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">New Album</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition">
          <HiOutlineX className="h-5 w-5" />
        </button>
      </div>
      <div className="space-y-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-500">Album name *</label>
          <input
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Travel 2025"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-500">Description (optional)</label>
          <textarea
            value={desc}
            onChange={e => setDesc(e.target.value)}
            rows={2}
            placeholder="A short description…"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 resize-none"
          />
        </div>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      <div className="flex justify-end gap-2 pt-1">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-full text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-100 transition"
        >
          Cancel
        </button>
        <button
          onClick={handleCreate}
          className="px-4 py-2 rounded-full text-sm font-semibold bg-sky-500 hover:bg-sky-600 text-white transition"
        >
          Create album
        </button>
      </div>
    </div>
  );
};

// ─── AlbumDetail ──────────────────────────────────────────────────────────────

const AlbumDetail = ({ album, isOwner, onBack, onAddPin, onRemovePin }) => {
  const [adding, setAdding] = useState(false);
  const albumPins = getPinsForIds(album.pinIds);
  const pinsNotInAlbum = ALL_USER_PINS.filter(p => !album.pinIds.includes(p.id));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition"
        >
          <HiOutlineChevronLeft className="h-4 w-4" />
          Albums
        </button>
        <span className="text-slate-200 select-none">|</span>
        <h2 className="text-sm font-bold text-slate-700 truncate">{album.name}</h2>
        {album.description && (
          <span className="text-xs text-slate-400 hidden sm:inline truncate">{album.description}</span>
        )}
      </div>

      {isOwner && (
        <div>
          <button
            onClick={() => setAdding(prev => !prev)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-500 border border-sky-100 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-full transition"
          >
            <HiOutlinePlus className="h-4 w-4" />
            {adding ? 'Close picker' : 'Add pins'}
          </button>

          {adding && (
            <div className="mt-3 border border-slate-100 rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500 mb-3">
                Pick from your pins — already added pins are hidden
              </p>
              {pinsNotInAlbum.length === 0 ? (
                <p className="text-xs text-slate-400">All your pins are already in this album.</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {pinsNotInAlbum.map(pin => (
                    <button
                      key={pin.id}
                      onClick={() => { onAddPin(album.id, pin.id); setAdding(false); }}
                      className="group relative rounded-xl overflow-hidden aspect-square border-2 border-transparent hover:border-sky-400 transition focus:outline-none focus:ring-2 focus:ring-sky-400"
                    >
                      <img src={pin.imageUrl} alt={pin.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-sky-500/0 group-hover:bg-sky-500/20 transition flex items-center justify-center">
                        <HiOutlinePlus className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition drop-shadow" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {albumPins.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 text-slate-400 gap-3">
          <HiOutlineFolderOpen className="h-10 w-10 text-slate-200" />
          <p className="text-sm">This album is empty</p>
          {isOwner && <p className="text-xs text-slate-400">Use "Add pins" above to add some.</p>}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {albumPins.map(pin => (
            <div key={pin.id} className="group relative rounded-2xl overflow-hidden aspect-square">
              <img
                src={pin.imageUrl}
                alt={pin.title}
                className="w-full h-full object-cover cursor-pointer"
                onClick={() => alert(`Navigate to /pins/${pin.id}`)}
              />
              {isOwner && (
                <button
                  onClick={() => onRemovePin(album.id, pin.id)}
                  className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-red-400 opacity-0 group-hover:opacity-100 transition hover:bg-red-50 shadow"
                  title="Remove from album"
                >
                  <HiOutlineX className="h-4 w-4" />
                </button>
              )}
              {pin.title && (
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/50 to-transparent px-3 py-2 opacity-0 group-hover:opacity-100 transition">
                  <p className="text-xs text-white font-medium truncate">{pin.title}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Albums ───────────────────────────────────────────────────────────────────

const Albums = ({ profileUserId = 'user-1', currentUserId = 'user-1' }) => {
  const isOwner = currentUserId === profileUserId;

  const [albums, setAlbums] = useState(INITIAL_ALBUMS);
  const [creating, setCreating] = useState(false);
  const [activeAlbum, setActiveAlbum] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleAlbumCreated = (album) => {
    setAlbums(prev => [album, ...prev]);
    setCreating(false);
    setActiveAlbum(album);
  };

  const handleDeleteAlbum = () => {
    setAlbums(prev => prev.filter(a => a.id !== deleteTarget.id));
    setConfirmOpen(false);
    setDeleteTarget(null);
  };

  const handleAddPin = (albumId, pinId) => {
    setAlbums(prev =>
      prev.map(a => a.id === albumId ? { ...a, pinIds: [...a.pinIds, pinId] } : a)
    );
    // keep activeAlbum in sync
    setActiveAlbum(prev => prev?.id === albumId ? { ...prev, pinIds: [...prev.pinIds, pinId] } : prev);
  };

  const handleRemovePin = (albumId, pinId) => {
    setAlbums(prev =>
      prev.map(a => a.id === albumId ? { ...a, pinIds: a.pinIds.filter(id => id !== pinId) } : a)
    );
    setActiveAlbum(prev => prev?.id === albumId ? { ...prev, pinIds: prev.pinIds.filter(id => id !== pinId) } : prev);
  };

  // ── Detail view ──────────────────────────────────────────────────────────

  if (activeAlbum) {
    // Always read from albums state for freshness
    const freshAlbum = albums.find(a => a.id === activeAlbum.id) ?? activeAlbum;
    return (
      <AlbumDetail
        album={freshAlbum}
        isOwner={isOwner}
        onBack={() => { setActiveAlbum(null); setCreating(false); }}
        onAddPin={handleAddPin}
        onRemovePin={handleRemovePin}
      />
    );
  }

  // ── List view ────────────────────────────────────────────────────────────

  return (
    <div className="space-y-4">
      {isOwner && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-400">
            {albums.length} {albums.length === 1 ? 'album' : 'albums'}
          </p>
          <button
            onClick={() => setCreating(prev => !prev)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-500 border border-sky-100 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-full transition"
          >
            <HiOutlineFolderAdd className="h-4 w-4" />
            {creating ? 'Cancel' : 'New album'}
          </button>
        </div>
      )}

      {creating && (
        <CreateAlbumModal onClose={() => setCreating(false)} onCreated={handleAlbumCreated} />
      )}

      {albums.length === 0 && (
        <div className="flex flex-col items-center justify-center py-14 text-slate-400 gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-50">
            <HiOutlineFolderOpen className="h-7 w-7 text-sky-300" />
          </div>
          <p className="text-sm font-medium text-slate-500">
            {isOwner ? "You haven't created any albums yet" : 'No albums yet'}
          </p>
          {isOwner && (
            <p className="text-xs text-slate-400">
              Use "New album" above to organise your pins into collections.
            </p>
          )}
        </div>
      )}

      {albums.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {albums.map(album => {
            const coverPins = getPinsForIds(album.pinIds.slice(0, 4));
            return (
              <div key={album.id} className="group space-y-2">
                <button
                  onClick={() => setActiveAlbum(album)}
                  className="w-full text-left focus:outline-none focus:ring-2 focus:ring-sky-400 rounded-xl"
                >
                  <AlbumCover pins={coverPins} />
                </button>

                <div className="flex items-start justify-between gap-1 px-0.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-700 truncate leading-tight">
                      {album.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {album.pinIds.length} {album.pinIds.length === 1 ? 'pin' : 'pins'}
                    </p>
                  </div>

                  {isOwner && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(album);
                        setConfirmOpen(true);
                      }}
                      className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition h-7 w-7 flex items-center justify-center rounded-full text-red-400 hover:bg-red-50"
                      title="Delete album"
                    >
                      <HiOutlineTrash className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmOpen}
        title={`Delete "${deleteTarget?.name}"?`}
        description="The album will be deleted. Your pins won't be affected."
        onConfirm={handleDeleteAlbum}
        onCancel={() => { setConfirmOpen(false); setDeleteTarget(null); }}
      />
    </div>
  );
};

export default Albums;