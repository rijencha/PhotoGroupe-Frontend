import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  HiOutlineFolderOpen, HiOutlineFolderAdd, HiOutlineX,
  HiOutlineChevronLeft, HiOutlineTrash, HiOutlinePencil,
  HiOutlinePhotograph, HiOutlinePlus, HiOutlineDownload,
  HiOutlineExclamationCircle, HiOutlineUpload,
  HiOutlineGlobeAlt, HiOutlineLockClosed, HiOutlineUserGroup,
  HiOutlineEye,
  HiOutlineShare,
} from 'react-icons/hi';
import AlbumForm from './AlbumForm';
import PinGrid from './PinGrid';
import { downloadPin } from '../../../services/pinFeed';
import {
  addPinsToAlbum, addPinToAlbumByUpload, deleteAlbum, downloadAlbum,
  getAlbumPins, getAllOwnAlbums, removePinFromAlbum,
} from '../../../services/albumService';
import { ImagePlus, Images } from 'lucide-react';
import AllShareModal from '../chat/AllShareModel';
import { useAuth } from '../../../context/AuthContext';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const unwrapPage = (data) => (Array.isArray(data) ? data : data?.content ?? []);

const VISIBILITY_META = {
  PUBLIC:  { label: 'Public',  icon: HiOutlineGlobeAlt,   className: 'text-slate-100' },
  PRIVATE: { label: 'Private', icon: HiOutlineLockClosed, className: 'text-slate-100' },
  FRIENDS: { label: 'Friends', icon: HiOutlineUserGroup,  className: 'bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border-sky-100 dark:border-sky-900' },
};

const VisibilityBadge = ({ visibility, size = 'sm' }) => {
  const meta = VISIBILITY_META[visibility] || VISIBILITY_META.PUBLIC;
  const Icon = meta.icon;
  const sizing = size === 'sm'
    ? 'text-[10px] px-1.5 py-0.5 gap-0.5'
    : 'text-xs px-2 py-1 gap-1';
  return (
    <span className={`inline-flex items-center font-semibold ${sizing} ${meta.className}`}>
      <Icon className={size === 'sm' ? 'h-5 w-5' : 'h-3.5 w-3.5'} />
      {/* {meta.label} */}
    </span>
  );
};

// ─── AlbumCover ───────────────────────────────────────────────────────────────

const AlbumCover = ({ coverImageUrl, pinPreviews = [], overlay = false, viewCount, downloadCount }) => {
  const renderImage = () => {
    if (coverImageUrl) {
      return <img src={coverImageUrl} alt="" className="w-full h-full object-cover" />;
    }
    const slots = pinPreviews.slice(0, 4);
    if (slots.length === 0) {
      return (
        <div className="w-full h-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
          <HiOutlinePhotograph className="h-8 w-8 text-slate-300 dark:text-slate-700" />
        </div>
      );
    }
    if (slots.length === 1) {
      return <img src={slots[0]} alt="" className="w-full h-full object-cover" />;
    }
    return (
      <div className={`w-full h-full grid ${slots.length >= 4 ? 'grid-cols-2 grid-rows-2' : 'grid-cols-2'} gap-0.5`}>
        {slots.map((src, i) => (
          <img key={i} src={src} alt="" className="w-full h-full object-cover" />
        ))}
      </div>
    );
  };

  const showStats = viewCount !== undefined || downloadCount !== undefined;
  return (
    <div className="relative w-full aspect-square rounded-xl overflow-hidden">
      {renderImage()}
      {overlay && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
      )}
      {showStats && (
        <div className="absolute bottom-2 right-2 flex items-center gap-2 bg-black/50 backdrop-blur-sm rounded-full px-2 py-1">
          <span className="flex items-center gap-1 text-[11px] font-medium text-white">
            <HiOutlineEye className="h-3 w-3" />
            {viewCount ?? 0}
          </span>
          <span className="flex items-center gap-1 text-[11px] font-medium text-white">
            <HiOutlineDownload className="h-3 w-3" />
            {downloadCount ?? 0}
          </span>
        </div>
      )}
    </div>
  );
};

// ─── ConfirmDialog ────────────────────────────────────────────────────────────

const ConfirmDialog = ({ isOpen, title, description, onConfirm, onCancel, confirming }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 dark:bg-black/60 p-4">
      <div className="bg-white dark:bg-black rounded-2xl shadow-xl dark:shadow-black/40 p-6 max-w-sm w-full space-y-4">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white">{title}</h3>
        {description && <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={onCancel}
            disabled={confirming}
            className="px-4 py-2 rounded-full text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={confirming}
            className="px-4 py-2 rounded-full text-sm font-semibold bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-500 text-white transition disabled:opacity-60"
          >
            {confirming ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── AlbumFormModal ───────────────────────────────────────────────────────────

const AlbumFormModal = ({ album, onClose, onSuccess }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 dark:bg-black/60 p-4"
    onClick={onClose}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
    >
      <AlbumForm album={album} onSuccess={onSuccess} onCancel={onClose} />
    </div>
  </div>
);

// ─── UploadPinsPanel ──────────────────────────────────────────────────────────
// Picks new images straight from the device (not from existing pins) and
// uploads them as new pins directly into the album.

const UploadPinsPanel = ({ albumId, onUploaded }) => {
  const [files, setFiles] = useState([]); // [{ file, previewUrl }]
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const objectUrls = useRef([]);

  useEffect(() => {
    return () => objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const handlePick = () => fileInputRef.current?.click();

  const handleFilesChosen = (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length === 0) return;

    const invalid = picked.find((f) => !f.type.startsWith('image/'));
    if (invalid) {
      setError('Please choose image files only.');
      return;
    }
    const tooBig = picked.find((f) => f.size > 8 * 1024 * 1024);
    if (tooBig) {
      setError('Each image must be under 8MB.');
      return;
    }

    const withPreviews = picked.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      objectUrls.current.push(previewUrl);
      return { file, previewUrl };
    });

    setFiles((prev) => [...prev, ...withPreviews]);
    setError(null);
    e.target.value = ''; // allow re-selecting the same file
  };

  const removeFile = (index) => {
    setFiles((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async () => {
    if (files.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      await addPinToAlbumByUpload(
        albumId,
        files.map((f) => f.file),
        { title: title.trim() || undefined, description: description.trim() || undefined }
      );
      files.forEach((f) => URL.revokeObjectURL(f.previewUrl));
      setFiles([]);
      setTitle('');
      setDescription('');
      onUploaded();
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFilesChosen}
        className="hidden"
      />

      {files.length === 0 ? (
        <button
          type="button"
          onClick={handlePick}
          className="w-full py-10 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-sky-500 dark:hover:border-sky-500 hover:bg-sky-50/40 dark:hover:bg-sky-950/30 transition-colors flex flex-col items-center justify-center gap-2 text-slate-400 dark:text-slate-500 hover:text-sky-600 dark:hover:text-sky-400"
        >
          <HiOutlineUpload className="h-7 w-7" />
          <span className="text-sm font-medium">Upload from your device</span>
          <span className="text-xs text-slate-400 dark:text-slate-500">PNG or JPG, up to 8MB each · multiple allowed</span>
        </button>
      ) : (
        <>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {files.map((f, i) => (
              <div key={f.previewUrl} className="relative aspect-square rounded-lg overflow-hidden group">
                <img src={f.previewUrl} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  className="absolute top-1 right-1 h-5 w-5 flex items-center justify-center rounded-full bg-black/60 dark:bg-white/20 text-white opacity-0 group-hover:opacity-100 transition"
                >
                  <HiOutlineX className="h-3 w-3" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={handlePick}
              className="aspect-square rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-sky-500 dark:hover:border-sky-500 flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-sky-600 dark:hover:text-sky-400 transition"
            >
              <HiOutlinePlus className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title for these pins (optional)"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black px-3 py-2 text-sm text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none focus:ring-2 focus:ring-sky-500/30 dark:focus:ring-sky-500/20 focus:border-sky-500"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
              rows={2}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black px-3 py-2 text-sm text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none resize-none focus:ring-2 focus:ring-sky-500/30 dark:focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>
        </>
      )}

      {error && <p className="text-xs text-red-500 dark:text-red-400">{error}</p>}

      {files.length > 0 && (
        <div className="flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-4 py-2 rounded-full text-sm font-semibold bg-sky-500 dark:bg-sky-600 hover:bg-sky-600 dark:hover:bg-sky-500 text-white transition disabled:opacity-60"
          >
            {submitting ? 'Uploading…' : `Upload ${files.length} ${files.length === 1 ? 'image' : 'images'}`}
          </button>
        </div>
      )}
    </div>
  );
};

// ─── AddPinsModal ─────────────────────────────────────────────────────────────
// Two tabs: pick from your existing pins, or upload new images straight from
// the device.

const AddPinsModal = ({ album, userPins, existingPinIds, onClose, onAdded }) => {
  const [tab, setTab] = useState('existing'); // 'existing' | 'upload'
  const [selected, setSelected] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const availablePins = userPins.filter((p) => !existingPinIds.includes(p.id));

  const toggle = (pinId) =>
    setSelected((prev) =>
      prev.includes(pinId) ? prev.filter((id) => id !== pinId) : [...prev, pinId]
    );

  const handleSubmitExisting = async () => {
    if (selected.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      await addPinsToAlbum(album.id, selected);
      onAdded();
    } catch (err) {
      setError(err.message || 'Could not add pins.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 dark:bg-black/60 p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[85vh] flex flex-col bg-white dark:bg-neutral-950 rounded-2xl shadow-sm overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 pt-6 pb-2 border-b border-slate-100 dark:border-slate-500 ">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-800 dark:text-white">
              <Images size={18} />
              Add pins
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">to "{album.title}"</p>
          </div>
          <button onClick={onClose} className="h-8 w-8 flex items-center justify-center rounded-full text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900">
            <HiOutlineX className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-6 pt-2 border-b border-slate-100 dark:border-slate-800">
          {[
            { id: 'existing', label: 'From your pins' },
            { id: 'upload', label: 'Upload new' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3 py-2 text-sm font-semibold border-b-2 -mb-px transition ${
                tab === t.id
                  ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                  : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="px-6 py-4 overflow-y-auto flex-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tab === 'existing' ? (
            availablePins.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <ImagePlus size={40} className="text-slate-300 dark:text-slate-700 mb-3" />
                <p className="text-sm text-slate-400 dark:text-slate-500">
                  All your pins are already in this album.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {availablePins.map((pin) => {
                  const active = selected.includes(pin.id);
                  return (
                    <button
                      key={pin.id}
                      onClick={() => toggle(pin.id)}
                      className={`relative aspect-square rounded-lg overflow-hidden ring-2 transition ${active ? 'ring-sky-500' : 'ring-transparent hover:ring-slate-200 dark:hover:ring-slate-700'}`}
                    >
                      <img src={pin.imageUrl} alt="" className="w-full h-full object-cover" />
                      {active && (
                        <div className="absolute inset-0 bg-sky-500/30 flex items-center justify-center">
                          <div className="h-6 w-6 rounded-full bg-sky-500 flex items-center justify-center text-white text-xs font-bold">✓</div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )
          ) : (
            <UploadPinsPanel albumId={album.id} onUploaded={onAdded} />
          )}
          {tab === 'existing' && error && <p className="text-xs text-red-500 dark:text-red-400 mt-3">{error}</p>}
        </div>

        {tab === 'existing' && (
          <div className="px-6 py-4 bg-slate-50 dark:bg-neutral-950 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-full text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition">
              Cancel
            </button>
            <button
              onClick={handleSubmitExisting}
              disabled={submitting || selected.length === 0}
              className="px-4 py-2 rounded-full text-sm font-semibold bg-sky-500 dark:bg-sky-700 hover:bg-sky-600 dark:hover:bg-sky-600 text-white transition"
            >
              {submitting ? 'Adding…' : `Add ${selected.length || ''}`.trim()}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── AlbumDetail ──────────────────────────────────────────────────────────────

const AlbumDetail = ({ album, isOwner, onBack, onAlbumUpdated, onAlbumDeleted, userPins }) => {
  const [pins, setPins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [addPinsOpen, setAddPinsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingAlbum, setDeletingAlbum] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const [showShareModal, setShowShareModal] = useState(false);
  const { currentUser } = useAuth();

  const fetchPins = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAlbumPins(album.id, 0, 50);
      setPins(unwrapPage(data));
    } catch (err) {
      setError(err.message || 'Could not load pins for this album.');
    } finally {
      setLoading(false);
    }
  }, [album.id]);

  useEffect(() => { fetchPins(); }, [fetchPins]);

  // Remove a single pin from this album (the pin itself is untouched)
  const handleRemovePin = async (pin) => {
    try {
      await removePinFromAlbum(album.id, pin.id);
      setPins((prev) => prev.filter((p) => p.id !== pin.id));
    } catch (err) {
      console.error('Remove pin error:', err);
    }
  };

  // Download a single pin's image straight to the visitor's device
  const handleDownloadPin = async (pin) => {
    if (!pin?.imageUrl) return;
    try {
      // best-effort download tracking; don't block the file save on it
      downloadPin(pin.id).catch((err) => console.error('Failed to record download', err));

      const response = await fetch(pin.imageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${pin.title || 'pin'}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Pin download failed, falling back to opening the image:', err);
      window.open(pin.imageUrl, '_blank');
    }
  };

  const handlePinsAdded = () => {
    setAddPinsOpen(false);
    fetchPins();
  };

  const handleEditSuccess = (result) => {
    setEditOpen(false);
    onAlbumUpdated(result);
  };

  const handleDelete = async () => {
    setDeletingAlbum(true);
    try {
      await deleteAlbum(album.id);
      onAlbumDeleted(album.id);
    } catch (err) {
      console.error('Delete album error:', err);
      setDeletingAlbum(false);
      setDeleteConfirmOpen(false);
    }
  };

  // Albums.jsx — inside AlbumDetail
  const handleDownload = async () => {
    setDownloading(true);
    try {
      const blob = await downloadAlbum(album.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${album.title || 'album'}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download album error:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
        >
          <HiOutlineChevronLeft className="h-4 w-4" />
          Back to albums
        </button>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowShareModal(true)}
            title="Share album"
            className="h-8 w-8 flex items-center justify-center rounded-full text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-600 dark:hover:text-slate-300 transition"
          >
            <HiOutlineShare className="h-4 w-4" />
          </button>
          <button
            onClick={handleDownload}
            disabled={downloading || pins.length === 0}
            title="Download whole album"
            className="h-8 w-8 flex items-center justify-center rounded-full text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-600 dark:hover:text-slate-300 disabled:opacity-40 transition"
          >
            <HiOutlineDownload className="h-4 w-4" />
          </button>
          {isOwner && (
            <>
              <button
                onClick={() => setEditOpen(true)}
                title="Edit album"
                className="h-8 w-8 flex items-center justify-center rounded-full text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-600 dark:hover:text-slate-300 transition"
              >
                <HiOutlinePencil className="h-4 w-4" />
              </button>
              <button
                onClick={() => setDeleteConfirmOpen(true)}
                title="Delete album"
                className="h-8 w-8 flex items-center justify-center rounded-full text-red-400 dark:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
              >
                <HiOutlineTrash className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-white">{album.title}</h2>
          <VisibilityBadge visibility={album.visibility} size="md" />
        </div>
        {album.description && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{album.description}</p>
        )}
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
          {pins.length} {pins.length === 1 ? 'pin' : 'pins'} · hover a pin to download it individually
        </p>
      </div>

      {isOwner && (
        <button
          onClick={() => setAddPinsOpen(true)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-500 border border-sky-100 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-full transition dark:text-slate-100 dark:bg-neutral-900 hover:dark:text-sky-400 hover:dark:bg-transparent hover:dark:border-sky-400 cursor-pointer"
        >
          <HiOutlinePlus className="h-4 w-4" />
          Add pins
        </button>
      )}

      {/* Pin grid — same grid/detail-navigation used everywhere else in the app */}
      {loading ? (
          <div className="columns-2 sm:columns-3 md:columns-4 gap-3">
            {[220, 160, 240, 190].map((h, i) => (
              <div key={i} className="mb-3 break-inside-avoid rounded-xl bg-slate-100 dark:bg-slate-900 animate-pulse" style={{ height: h }} />
            ))}
          </div>
        ) : error ? (
        <div className="flex flex-col items-center justify-center py-12 text-slate-400 dark:text-slate-500 gap-2">
          <HiOutlineExclamationCircle className="h-8 w-8 text-red-300 dark:text-red-800" />
          <p className="text-sm">{error}</p>
          <button onClick={fetchPins} className="text-xs font-semibold text-sky-500 dark:text-sky-400 hover:underline">
            Try again
          </button>
        </div>
      ) : pins.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 text-slate-400 dark:text-slate-500 gap-2">
          <HiOutlinePhotograph className="h-10 w-10 text-slate-200 dark:text-slate-800" />
          <p className="text-sm">No pins in this album yet</p>
        </div>
      ) : (
        <PinGrid
          pins={pins}
          hideEmptyState
          columns="portfolio" 
          onDownload={handleDownloadPin}
          onRemoveFromAlbum={isOwner ? handleRemovePin : undefined}
        />
      )}

      {addPinsOpen && (
        <AddPinsModal
          album={album}
          userPins={userPins}
          existingPinIds={pins.map((p) => p.id)}
          onClose={() => setAddPinsOpen(false)}
          onAdded={handlePinsAdded}
        />
      )}

      {editOpen && (
        <AlbumFormModal
          album={album}
          onClose={() => setEditOpen(false)}
          onSuccess={handleEditSuccess}
        />
      )}

      {showShareModal && (
        <AllShareModal
          item={album}
          type="album"
          currentUserId={currentUser?.id}
          onClose={() => setShowShareModal(false)}
          onSent={() => {}}
          previewImages={pins.slice(0, 6).map(p => p.imageUrl)}
        />
      )}

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        confirming={deletingAlbum}
        title={`Delete "${album.title}"?`}
        description="The album will be deleted. Your pins won't be affected."
        onConfirm={handleDelete}
        onCancel={() => setDeleteConfirmOpen(false)}
      />
    </div>
  );
};

// ─── Albums ───────────────────────────────────────────────────────────────────

const Albums = ({ profileUserId, currentUserId, userPins = [], initialAlbumId }) => {
  const isOwner = currentUserId != null && currentUserId === profileUserId;

  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeAlbum, setActiveAlbum] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingAlbum, setDeletingAlbum] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareTarget, setShareTarget] = useState(null);
  const { currentUser } = useAuth();

  const [formOpen, setFormOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState(null);
  const [downloadingAlbumId, setDownloadingAlbumId] = useState(null);

  const fetchAlbums = useCallback(async () => {
    if (!profileUserId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getAllOwnAlbums(profileUserId, 0, 50);
      setAlbums(unwrapPage(data));
    } catch (err) {
      setError(err.message || 'Could not load albums.');
    } finally {
      setLoading(false);
    }
  }, [profileUserId]);

  useEffect(() => { fetchAlbums(); }, [fetchAlbums]);

  useEffect(() => {
      if (!initialAlbumId || albums.length === 0) return;
      const match = albums.find((a) => String(a.id) === String(initialAlbumId));
      if (match) setActiveAlbum(match);
  }, [initialAlbumId, albums])

  const openCreateForm = () => {
    setEditingAlbum(null);
    setFormOpen(true);
  };

  const openEditForm = (album) => {
    setEditingAlbum(album);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingAlbum(null);
  };

  const handleFormSuccess = (result) => {
    if (editingAlbum) {
      setAlbums((prev) => prev.map((a) => (a.id === editingAlbum.id ? { ...a, ...result } : a)));
      setActiveAlbum((prev) => (prev?.id === editingAlbum.id ? { ...prev, ...result } : prev));
    } else {
      setAlbums((prev) => [result, ...prev]);
    }
    closeForm();
  };

  const handleDeleteAlbum = async () => {
    setDeletingAlbum(true);
    try {
      await deleteAlbum(deleteTarget.id);
      setAlbums((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      setConfirmOpen(false);
      setDeleteTarget(null);
    } catch (err) {
      console.error('Delete album error:', err);
    } finally {
      setDeletingAlbum(false);
    }
  };

  const handleDownloadAlbum = async (album) => {
    setDownloadingAlbumId(album.id);
    try {
      const blob = await downloadAlbum(album.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${album.title || 'album'}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download album error:', err);
    } finally {
      setDownloadingAlbumId(null);
    }
  };

  const handleAlbumUpdatedFromDetail = (result) => {
    setAlbums((prev) => prev.map((a) => (a.id === activeAlbum.id ? { ...a, ...result } : a)));
    setActiveAlbum((prev) => ({ ...prev, ...result }));
  };

  const handleAlbumDeletedFromDetail = (albumId) => {
    setAlbums((prev) => prev.filter((a) => a.id !== albumId));
    setActiveAlbum(null);
  };

  if (activeAlbum) {
    const freshAlbum = albums.find((a) => a.id === activeAlbum.id) ?? activeAlbum;
    return (
      <AlbumDetail
        album={freshAlbum}
        isOwner={isOwner}
        userPins={userPins}
        onBack={() => setActiveAlbum(null)}
        onAlbumUpdated={handleAlbumUpdatedFromDetail}
        onAlbumDeleted={handleAlbumDeletedFromDetail}
      />
    );
  }

  return (
    <div className="space-y-4">
      {isOwner && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {albums.length} {albums.length === 1 ? 'album' : 'albums'}
          </p>
          <button
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-500 border border-sky-100 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-full transition dark:bg-transparent dark:border dark:border-white dark:text-white dark:hover:bg-transparent dark:hover:text-sky-500 dark:hover:border-sky-500"
          >
            <HiOutlineFolderAdd className="h-4 w-4" />
            New album
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="aspect-square rounded-xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
              <div className="h-3 w-2/3 rounded bg-slate-100 dark:bg-slate-900 animate-pulse" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-14 text-slate-400 dark:text-slate-500 gap-2">
          <HiOutlineExclamationCircle className="h-8 w-8 text-red-300 dark:text-red-800" />
          <p className="text-sm">{error}</p>
          <button onClick={fetchAlbums} className="text-xs font-semibold text-sky-500 dark:text-sky-400 hover:underline">
            Try again
          </button>
        </div>
      ) : albums.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 text-slate-400 dark:text-slate-500 gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-50 dark:bg-sky-950/40">
            <HiOutlineFolderOpen className="h-7 w-7 text-sky-300 dark:text-sky-700" />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {isOwner ? "You haven't created any albums yet" : 'No albums yet'}
          </p>
          {isOwner && (
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Use "New album" above to organise your pins into collections.
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {albums.map((album) => (
            <div
              key={album.id}
              role="button"
              tabIndex={0}
              onClick={() => setActiveAlbum(album)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setActiveAlbum(album);
              }}
              className="group relative w-full aspect-square rounded-xl overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-400"
            >
              <AlbumCover 
                coverImageUrl={album.coverImageUrl} 
                viewCount={album.viewCount}
                downloadCount={album.downloadCount}
                overlay 
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />

              {isOwner && (
                <div className="absolute top-2 left-2">
                  <VisibilityBadge visibility={album.visibility} />
                </div>
              )}

              {/* download (everyone) + edit/delete (owner only) — top-right, hover-reveal */}
              <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                <button
                  onClick={(e) => { e.stopPropagation(); setShareTarget(album); setShowShareModal(true); }}
                  title="Share album"
                  className="h-7 w-7 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm transition disabled:opacity-40"
                >
                  <HiOutlineShare className="h-4 w-4" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDownloadAlbum(album); }}
                  disabled={downloadingAlbumId === album.id || (album.pinCount ?? 0) === 0}
                  className="h-7 w-7 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm transition disabled:opacity-40"
                  title="Download album"
                >
                  <HiOutlineDownload className="h-3.5 w-3.5" />
                </button>

                {isOwner && (
                  <>
                    <button
                      onClick={(e) => { e.stopPropagation(); openEditForm(album); }}
                      className="h-7 w-7 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm transition"
                      title="Edit album"
                    >
                      <HiOutlinePencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setDeleteTarget(album); setConfirmOpen(true); }}
                      className="h-7 w-7 flex items-center justify-center rounded-full bg-black/40 hover:bg-red-500/80 text-white backdrop-blur-sm transition"
                      title="Delete album"
                    >
                      <HiOutlineTrash className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>

              <div className="absolute inset-x-0 bottom-0 p-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="inline-flex flex-col gap-0.5 bg-black/40 backdrop-blur-sm rounded-lg px-2.5 py-1.5 max-w-full">
                  <p className="text-sm font-semibold text-white truncate leading-tight">
                    {album.title}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs text-white/80">
                      {album.pinCount ?? 0} {(album.pinCount ?? 0) === 1 ? 'pin' : 'pins'}
                    </p>
                    {!isOwner && <VisibilityBadge visibility={album.visibility} />}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {formOpen && (
        <AlbumFormModal
          album={editingAlbum}
          onClose={closeForm}
          onSuccess={handleFormSuccess}
        />
      )}

      {showShareModal && shareTarget && (
        <AllShareModal
          item={shareTarget}
          type="album"
          currentUserId={currentUser?.id}
          onClose={() => { setShowShareModal(false); setShareTarget(null); }}
          onSent={() => {}}
          previewImages={shareTarget.coverImageUrl ? [shareTarget.coverImageUrl] : []}
        />
      )}

      <ConfirmDialog
        isOpen={confirmOpen}
        confirming={deletingAlbum}
        title={`Delete "${deleteTarget?.title}"?`}
        description="The album will be deleted. Your pins won't be affected."
        onConfirm={handleDeleteAlbum}
        onCancel={() => { setConfirmOpen(false); setDeleteTarget(null); }}
      />
    </div>
  );
};

export default Albums;