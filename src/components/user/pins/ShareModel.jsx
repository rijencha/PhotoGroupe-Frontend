import React, { useState, useEffect, useRef } from 'react';
import { HiOutlineUser, HiOutlineX, HiOutlineSearch } from 'react-icons/hi';
import { sharePin } from '../../../services/pinFeed';
import { sendImageMessage } from '../../../services/chats';
import { getFollowingList } from '../../../services/follow';


// ─── Fetch remote image URL → File object ─────────────────────────────────────

const urlToFile = async (imageUrl, filename = 'pin.jpg') => {
    const res  = await fetch(imageUrl);
    const blob = await res.blob();
    return new File([blob], filename, { type: blob.type || 'image/jpeg' });
};

// ─── ShareModal ───────────────────────────────────────────────────────────────

const ShareModal = ({ pin, currentUserId, onClose, onSent }) => {
    const [following,       setFollowing]       = useState([]);
    const [filtered,        setFiltered]        = useState([]);
    const [loading,         setLoading]         = useState(true);
    const [search,          setSearch]          = useState('');
    const [sent,            setSent]            = useState(new Set());   // userId set
    const [sending,         setSending]         = useState(null);        // userId being sent to
    const [imageFile,       setImageFile]       = useState(null);        // cached File
    const [imageLoading,    setImageLoading]    = useState(true);
    const ref = useRef(null);

    // Close on outside click
    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [onClose]);

    // Load following list
    useEffect(() => {
        if (!currentUserId) {
            console.warn('ShareModal: currentUserId is missing — cannot load following list');
            setLoading(false);
            return;
        }
        getFollowingList(currentUserId, 0, 100)
            .then(data => {
                console.log('following raw response:', data);   // remove after confirming
                const list = Array.isArray(data) ? data : (data.content ?? []);
                setFollowing(list);
                setFiltered(list);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [currentUserId]);

    // Pre-fetch pin image as File so we don't re-fetch per recipient
    useEffect(() => {
        if (!pin.imageUrl) return;
        setImageLoading(true);
        urlToFile(pin.imageUrl, `pin-${pin.id}.jpg`)
            .then(setImageFile)
            .catch(console.error)
            .finally(() => setImageLoading(false));
    }, [pin.imageUrl]);

    // Local search filter
    useEffect(() => {
        const q = search.trim().toLowerCase();
        setFiltered(
            q
                ? following.filter(u => (u.fullName ?? u.name ?? '').toLowerCase().includes(q))
                : following
        );
    }, [search, following]);

    const handleSend = async (user) => {
        if (sending || sent.has(user.id) || !imageFile) return;
        setSending(user.id);
        try {
            await sendImageMessage(user.id, imageFile);
            await sharePin(pin.id);
            setSent(prev => new Set([...prev, user.id]));
            onSent?.();
        } catch (err) {
            console.error('Send failed:', err);
        } finally {
            setSending(null);
        }
    };

    const isReady = !imageLoading && imageFile;

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
            <div ref={ref} className="bg-white rounded-2xl w-full max-w-sm shadow-xl overflow-hidden flex flex-col max-h-[85vh]">

                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 flex-shrink-0">
                    <p className="text-sm font-semibold text-slate-700">Send pin to…</p>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition">
                        <HiOutlineX className="w-5 h-5" />
                    </button>
                </div>

                {/* Pin preview */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 bg-slate-50 flex-shrink-0">
                    <img
                        src={pin.imageUrl}
                        alt={pin.title}
                        className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-slate-100"
                    />
                    <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-700 truncate">{pin.title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                            {imageLoading ? 'Preparing image…' : 'Ready to send'}
                        </p>
                    </div>
                </div>

                {/* Search */}
                <div className="px-4 py-2.5 border-b border-slate-100 flex-shrink-0">
                    <div className="relative">
                        <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search following…"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 text-sm rounded-full bg-slate-100 border-none outline-none focus:ring-2 focus:ring-sky-400 placeholder-slate-400"
                        />
                    </div>
                </div>

                {/* Following list */}
                <div className="overflow-y-auto flex-1 divide-y divide-slate-50">

                    {loading && (
                        <div className="py-8 text-center text-xs text-slate-400">Loading…</div>
                    )}

                    {!loading && filtered.length === 0 && (
                        <div className="py-8 text-center text-xs text-slate-400">
                            {search ? 'No matches' : "You're not following anyone yet"}
                        </div>
                    )}

                    {filtered.map(user => {
                        const isSent    = sent.has(user.id);
                        const isSending = sending === user.id;

                        return (
                            <div
                                key={user.id}
                                className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition"
                            >
                                {/* Avatar + name */}
                                <div className="flex items-center gap-3 min-w-0">
                                    {user.profilePicture ? (
                                        <img
                                            src={user.profilePicture}
                                            alt={user.fullName ?? user.name}
                                            className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                                        />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
                                            <HiOutlineUser className="w-5 h-5 text-sky-400" />
                                        </div>
                                    )}
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-slate-700 truncate">
                                            {user.fullName ?? user.name}
                                        </p>
                                        {user.email && (
                                            <p className="text-xs text-slate-400 truncate">{user.email}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Send button */}
                                <button
                                    onClick={() => handleSend(user)}
                                    disabled={isSent || isSending || !isReady}
                                    className={`ml-3 flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition
                                        ${isSent
                                            ? 'bg-green-50 text-green-600 border border-green-200'
                                            : 'bg-sky-600 hover:bg-sky-500 text-white disabled:opacity-50'
                                        }`}
                                >
                                    {isSent ? 'Sent ✓' : isSending ? '…' : 'Send'}
                                </button>
                            </div>
                        );
                    })}
                </div>

            </div>
        </div>
    );
};

export default ShareModal;