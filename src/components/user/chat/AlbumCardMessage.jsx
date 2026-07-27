import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlinePhotograph, HiOutlineDownload, HiOutlineShare } from 'react-icons/hi';
import { downloadAlbum } from '../../../services/albumService';
import AllShareModal from './AllShareModel';
import { useAuth } from '../../../context/AuthContext';

const AlbumCardMessage = ({ data }) => {
    const { itemId, ownerId, title, avatar, images = [], pinCount, verified } = data;
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const coverImageUrl = avatar ?? images[0] ?? null;

    const [downloading, setDownloading] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);

    const goToAlbum = () => {
        if (!ownerId) return; // nothing to navigate to
        navigate(`/profile/${ownerId}?tab=albums&album=${itemId}`);
    };

    // ── Download the whole album as a zip ────────────────────────────────
    const handleDownload = async (e) => {
        e.stopPropagation();
        if (downloading) return;
        setDownloading(true);
        try {
            const blob = await downloadAlbum(itemId);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${title || 'album'}.zip`;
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

    // ── Forward: reopen the share modal so it can be sent to someone else ─
    const handleForward = (e) => {
        e.stopPropagation();
        setShowShareModal(true);
    };

    // Reconstruct a minimal "album-shaped" item so AllShareModal's
    // SHARE_TYPE_CONFIG.album getters (getImage/getTitle) work as-is.
    const shareItem = {
        id: itemId,
        title,
        coverImageUrl,
        pinCount,
        verified,
    };

    return (
        <>
            <div className="group relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm w-[220px]">
                <button
                    onClick={goToAlbum}
                    className="block w-full text-left hover:opacity-95 transition"
                >
                    <div className="relative w-full aspect-square bg-slate-100 dark:bg-slate-900">
                        {coverImageUrl ? (
                            <img src={coverImageUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <HiOutlinePhotograph className="h-8 w-8 text-slate-300 dark:text-slate-700" />
                            </div>
                        )}

                        {/* Hover gradient, same as AlbumCover in Albums.jsx */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />

                        {/* Pin count badge */}
                        <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/50 backdrop-blur-sm rounded-full px-2 py-1">
                            <span className="text-[11px] font-medium text-white">
                                {pinCount ?? images.length ?? 0} {(pinCount ?? images.length) === 1 ? 'pin' : 'pins'}
                            </span>
                        </div>

                        {/* Download / forward — top-right, hover-reveal like Albums.jsx */}
                        <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                            <button
                                onClick={handleForward}
                                title="Forward album"
                                className="h-7 w-7 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm transition"
                            >
                                <HiOutlineShare className="h-3.5 w-3.5" />
                            </button>
                            <button
                                onClick={handleDownload}
                                disabled={downloading}
                                title="Download album"
                                className="h-7 w-7 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm transition disabled:opacity-40"
                            >
                                <HiOutlineDownload className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>

                    <div className="px-3 py-2.5 bg-slate-900 dark:bg-black">
                        <p className="text-white text-sm font-semibold truncate">{title}</p>
                        <p className="text-[11px] text-slate-400">Tap to view album</p>
                    </div>
                </button>
            </div>

            {showShareModal && (
                <AllShareModal
                    item={shareItem}
                    type="album"
                    currentUserId={currentUser?.id}
                    onClose={() => setShowShareModal(false)}
                    onSent={() => {}}
                    previewImages={coverImageUrl ? [coverImageUrl] : []}
                />
            )}
        </>
    );
};

export default AlbumCardMessage;