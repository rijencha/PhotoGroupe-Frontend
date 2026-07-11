import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    HiOutlineChatAlt2, HiOutlineHeart, HiOutlinePencil,
    HiOutlineShare, HiOutlineUser, HiOutlineBookmark, HiOutlineX,
    HiOutlineDownload,
} from 'react-icons/hi';
import { HiOutlineTrash } from 'react-icons/hi2';
import { getShareCount, sharePin, toggleSavePin } from '../../../services/pinFeed';
import { getAllConversations, sendMessage } from '../../../services/chats';
import ShareModal from './ShareModel';


const Pin = ({
    pin,
    showSave = true,
    showOwnerActions = false,
    onEdit,
    onDelete,
    onDownload,
    onRemoveFromAlbum,   // (pin) => void — shows a "remove from album" button when provided (album view only)
    currentUserId
}) => {
    const navigate     = useNavigate();
    const displayImage = pin.imageUrl ?? '';

    // ✅ Fix: use `pin.savedByCurrentUser` or `pin.saved` — match whatever your feed API returns
    const [saved,       setSaved]       = useState(pin.savedByCurrentUser ?? pin.saved ?? false);
    const [shareCount,  setShareCount]  = useState(pin.shareCount ?? 0);
    const [sharing,     setSharing]     = useState(false);
    const [saving,      setSaving]      = useState(false);
    const [showShare,   setShowShare]   = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [removing,    setRemoving]    = useState(false);

    const handleImageError = (e) => {
        e.target.src = 'https://via.placeholder.com/400/ef4444/ffffff?text=Error';
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (saving) return;
        setSaving(true);
        setSaved(prev => !prev);                    // optimistic
        try {
            const res = await toggleSavePin(pin.id);
            // ✅ Fix: use the `saved` field from the response to set correct state
            if (typeof res?.saved === 'boolean') setSaved(res.saved);
        } catch (err) {
            setSaved(prev => !prev);                // revert on failure
            console.error('Save failed:', err);
        } finally {
            setSaving(false);
        }
    };

    const handleShareClick = (e) => {
        e.preventDefault();
        setShowShare(true);
    };

    const handleShareSent = async () => {
        try{
            const count = await getShareCount(pin.id);
            setShareCount(count);
        }catch(err){
            console.error('Share count failed to refresh:', err);
        }
    };

    const handleDownloadClick = async (e) => {
        e.preventDefault();
        if (downloading || !onDownload) return;
        setDownloading(true);
        try {
            await onDownload(pin);
        } finally {
            setDownloading(false);
        }
    };

    const handleRemoveFromAlbumClick = async (e) => {
        e.preventDefault();
        if (removing || !onRemoveFromAlbum) return;
        setRemoving(true);
        try {
            await onRemoveFromAlbum(pin);
        } finally {
            setRemoving(false);
        }
    };

    if (!displayImage) return null;

    return (
        <>
            {showShare && (
                <ShareModal
                    pin={pin}
                    currentUserId={currentUserId}
                    onClose={() => setShowShare(false)}
                    onSent={handleShareSent}
                />
            )}

            <div className="relative group break-inside-avoid mb-4 overflow-hidden rounded-lg">
                <NavLink to={`/pin/${pin.id}`} className="block relative">
                    <img
                        src={displayImage}
                        alt={pin.title}
                        className="w-full object-cover bg-gray-200 transition duration-300 group-hover:scale-105"
                        onError={handleImageError}
                    />

                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-transparent group-hover:bg-black/40 transition-all duration-300 flex flex-col justify-between p-3 rounded-lg">

                        {/* TOP RIGHT ACTIONS */}
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition">

                            {/* Download — shown whenever a handler is supplied (e.g. inside an album) */}
                            {onDownload && (
                                <button
                                    onClick={handleDownloadClick}
                                    disabled={downloading}
                                    className="p-2 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 transition cursor-pointer disabled:opacity-60"
                                    title="Download image"
                                >
                                    <HiOutlineDownload className="w-5 h-5 text-white" />
                                </button>
                            )}

                            {/* Share → opens modal */}
                            <button
                                onClick={handleShareClick}
                                disabled={sharing}
                                className="p-2 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 transition cursor-pointer disabled:opacity-60"
                                title="Share"
                            >
                                <HiOutlineShare className="w-5 h-5 text-white" />
                            </button>

                            {/* Owner actions (edit / delete the pin itself) */}
                            {showOwnerActions ? (
                                <>
                                    <button
                                        onClick={(e) => { e.preventDefault(); navigate(`/pin/${pin.id}/edit`); }}
                                        className="flex items-center justify-center w-9 h-9 rounded-full bg-black/40 text-white hover:bg-sky-500 transition-all duration-200 cursor-pointer"
                                    >
                                        <HiOutlinePencil className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={(e) => { e.preventDefault(); onDelete?.(pin); }}
                                        className="flex items-center justify-center w-9 h-9 rounded-full bg-black/40 hover:bg-red-500 text-white transition-all duration-200 cursor-pointer"
                                    >
                                        <HiOutlineTrash className="w-4 h-4" />
                                    </button>
                                </>
                            ) : onRemoveFromAlbum ? (
                                /* Album context: pull the pin out of this album (pin itself is untouched) */
                                <button
                                    onClick={handleRemoveFromAlbumClick}
                                    disabled={removing}
                                    title="Remove from album"
                                    className="p-2 rounded-full bg-black/40 backdrop-blur-md hover:bg-red-500 transition cursor-pointer disabled:opacity-60"
                                >
                                    <HiOutlineX className="w-5 h-5 text-white" />
                                </button>
                            ) : (
                                showSave && (
                                    <button
                                        onClick={handleSave}
                                        disabled={saving}
                                        className={`p-2 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 transition cursor-pointer disabled:opacity-60
                                            ${saved ? 'bg-sky-600 hover:bg-sky-700 text-white' : ''}`}
                                    >
                                        <HiOutlineBookmark className={`w-5 h-5 text-${saved ? 'fill-sky-700' : 'white'}`} />
                                    </button>
                                )
                            )}
                        </div>

                        {/* BOTTOM SECTION */}
                        <div className="w-full flex justify-between items-end opacity-0 group-hover:opacity-100 transition">
                            <div className="flex-1 min-w-0 pr-3">
                                <h3 className="font-bold text-white text-sm truncate">{pin.title}</h3>
                                <p className="text-xs text-slate-200 flex items-center gap-1">
                                    <HiOutlineUser />
                                    {pin.authorName}
                                </p>
                            </div>
                            <div className="flex items-center justify-end gap-2 text-white text-xs shrink-0">
                                <div className="flex items-center gap-1 min-w-0">
                                    <HiOutlineHeart className="w-4 h-4" />
                                    <span>{pin.likeCount ?? 0}</span>
                                </div>
                                <div className="flex items-center gap-1 min-w-0">
                                    <HiOutlineChatAlt2 className="w-4 h-4" />
                                    <span>{pin.commentCount ?? 0}</span>
                                </div>
                                <div className="flex items-center gap-1 min-w-0">
                                    <HiOutlineShare className="w-4 h-4" />
                                    <span>{shareCount}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </NavLink>
            </div>
        </>
    );
};

export default Pin;