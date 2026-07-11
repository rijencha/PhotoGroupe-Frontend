import React, { useState, useEffect, useRef } from 'react';
import { HiOutlineUser, HiOutlineX, HiOutlineSearch, HiCheck } from 'react-icons/hi';
import {
    FaWhatsapp, FaTelegram, FaTwitter, FaLink,
    FaFacebookF,
} from 'react-icons/fa';
import {
  FaFacebook,
  FaFacebookMessenger,
} from 'react-icons/fa6';
import { sharePin } from '../../../services/pinFeed';
import { sendImageMessage } from '../../../services/chats';
import { getFollowingList } from '../../../services/follow';

// ─── Fetch remote image URL → File object ─────────────────────────────────────
const urlToFile = async (imageUrl, filename = 'pin.jpg') => {
    const res  = await fetch(imageUrl);
    const blob = await res.blob();
    return new File([blob], filename, { type: blob.type || 'image/jpeg' });
};

// ─── External platform share configs ─────────────────────────────────────────
const PLATFORMS = [
    {
        id: 'whatsapp',
        label: 'WhatsApp',
        icon: FaWhatsapp,
        bg: 'bg-[#25D366]',
        getUrl: (url, title) =>
            `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
    },
    {
        id: 'messenger',
        label: 'Messenger',
        icon: FaFacebookMessenger,
        bg: 'bg-[#0099FF]',
        // fb-messenger:// only works on mobile apps with FB installed.
        // On desktop/web this silently fails. Use the web share dialog as fallback.
        getUrl: (url) =>
            /Android|iPhone|iPad/i.test(navigator.userAgent)
                ? `fb-messenger://share?link=${encodeURIComponent(url)}`
                : `https://www.facebook.com/dialog/send?link=${encodeURIComponent(url)}&app_id=YOUR_FB_APP_ID&redirect_uri=${encodeURIComponent(url)}`,
    },
    {
        id: 'facebook',
        label: 'Facebook',
        icon: FaFacebook,
        bg: 'bg-[#1877F2]',
        getUrl: (url) =>
            `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
    {
        id: 'telegram',
        label: 'Telegram',
        icon: FaTelegram,
        bg: 'bg-[#229ED9]',
        getUrl: (url, title) =>
            `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    },
    {
        id: 'twitter',
        label: 'Twitter',
        icon: FaTwitter,
        bg: 'bg-[#1DA1F2]',
        getUrl: (url, title) =>
            `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
    },
];

// ─── ShareModal ───────────────────────────────────────────────────────────────
const ShareModal = ({ pin, currentUserId, onClose, onSent }) => {
    const [following,    setFollowing]    = useState([]);
    const [filtered,     setFiltered]     = useState([]);
    const [loading,      setLoading]      = useState(true);
    const [search,       setSearch]       = useState('');
    const [selected,     setSelected]     = useState(new Set());   // multi-select
    const [sent,         setSent]         = useState(new Set());   // sent user ids
    const [sending,      setSending]      = useState(false);
    const [imageFile,    setImageFile]    = useState(null);
    const [imageLoading, setImageLoading] = useState(true);
    const [copied,       setCopied]       = useState(false);
    const ref = useRef(null);

    const pinUrl = `${window.location.origin}/pin/${pin.id}`;

    // Close on outside click
    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [onClose]);

    // Load following list
    useEffect(() => {
        if (!currentUserId) { setLoading(false); return; }
        getFollowingList(currentUserId, 0, 100)
            .then(data => {
                const list = Array.isArray(data) ? data : (data.content ?? []);
                setFollowing(list);
                setFiltered(list);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [currentUserId]);

    // Pre-fetch image
    useEffect(() => {
        if (!pin.imageUrl) return;
        setImageLoading(true);
        urlToFile(pin.imageUrl, `pin-${pin.id}.jpg`)
            .then(setImageFile)
            .catch(console.error)
            .finally(() => setImageLoading(false));
    }, [pin.imageUrl]);

    // Search filter
    useEffect(() => {
        const q = search.trim().toLowerCase();
        setFiltered(
            q ? following.filter(u => (u.fullName ?? u.name ?? '').toLowerCase().includes(q))
              : following
        );
    }, [search, following]);

    const toggleSelect = (userId) => {
        if (sent.has(userId)) return;
        setSelected(prev => {
            const next = new Set(prev);
            next.has(userId) ? next.delete(userId) : next.add(userId);
            return next;
        });
    };

    const handleSendAll = async () => {
        if (sending || selected.size === 0 || !imageFile) return;
        setSending(true);
        const targets = [...selected];
        try {
            await Promise.all(
                targets.map(userId => sendImageMessage(userId, imageFile))
            );
            await sharePin(pin.id);
            setSent(prev => new Set([...prev, ...targets]));
            setSelected(new Set());
            onSent?.();
        } catch (err) {
            console.error('Send failed:', err);
        } finally {
            setSending(false);
        }
    };

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(pinUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            console.error('Copy failed');
        }
    };

    const handlePlatformShare = (platform) => {
        window.open(platform.getUrl(pinUrl, pin.title ?? ''), '_blank');
    };

    const isReady = !imageLoading && imageFile;

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-sm p-4">
            <div
                ref={ref}
                className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col"
                style={{ maxHeight: '90vh' }}
            >
                {/* ── Header ── */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                    <p className="text-base font-bold text-slate-800">Share</p>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition"
                    >
                        <HiOutlineX className="w-4 h-4" />
                    </button>
                </div>

                {/* ── External platforms ── */}
                <div className="px-5 py-4 border-b border-slate-100">
                    <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-hide">
                        {/* Copy link */}
                        <button
                            onClick={handleCopyLink}
                            className="flex flex-col items-center gap-1.5 flex-shrink-0"
                        >
                            <div className={`w-14 h-14 rounded-full flex items-center justify-center transition
                                ${copied ? 'bg-emerald-500' : 'bg-slate-100 hover:bg-slate-200'}`}
                            >
                                {copied
                                    ? <HiCheck className="w-6 h-6 text-white" />
                                    : <FaLink className="w-5 h-5 text-slate-600" />
                                }
                            </div>
                            <span className="text-[10px] text-slate-500 font-medium">
                                {copied ? 'Copied!' : 'Copy link'}
                            </span>
                        </button>

                        {PLATFORMS.map(p => {
                            const Icon = p.icon;
                            return (
                                <button
                                    key={p.id}
                                    onClick={() => handlePlatformShare(p)}
                                    className="flex flex-col items-center gap-1.5 flex-shrink-0"
                                >
                                    <div className={`w-14 h-14 rounded-full flex items-center justify-center ${p.bg} hover:opacity-90 transition`}>
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                    <span className="text-[10px] text-slate-500 font-medium">{p.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* ── Search ── */}
                <div className="px-5 py-3 border-b border-slate-100">
                    <div className="relative">
                        <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-slate-100 border border-slate-400 outline-none focus:ring-2 focus:ring-sky-400 placeholder-slate-500"
                        />
                    </div>
                </div>

                {/* ── Following grid ── */}
                <div className="overflow-y-auto flex-1 px-4 py-4">
                    {loading && (
                        <div className="grid grid-cols-4 gap-4">
                            {Array(8).fill(0).map((_, i) => (
                                <div key={i} className="flex flex-col items-center gap-2">
                                    <div className="w-16 h-16 rounded-full bg-slate-100 animate-pulse" />
                                    <div className="h-2.5 w-14 bg-slate-100 rounded animate-pulse" />
                                </div>
                            ))}
                        </div>
                    )}

                    {!loading && filtered.length === 0 && (
                        <div className="py-10 text-center text-xs text-slate-400">
                            {search ? 'No matches found' : "You're not following anyone yet"}
                        </div>
                    )}

                    {!loading && (
                        <div className="grid grid-cols-4 gap-x-3 gap-y-5">
                            {filtered.map(user => {
                                const isSelected = selected.has(user.id);
                                const isSent     = sent.has(user.id);
                                const name       = user.fullName ?? user.name ?? '';

                                return (
                                    <button
                                        key={user.id}
                                        onClick={() => toggleSelect(user.id)}
                                        disabled={isSent}
                                        className="flex flex-col items-center gap-2 group"
                                    >
                                        {/* Avatar with selection ring */}
                                        <div className="relative">
                                            <div className={`w-16 h-16 rounded-full p-0.5 transition
                                                ${isSelected ? 'ring-2 ring-sky-500 ring-offset-2' : ''}
                                                ${isSent     ? 'ring-2 ring-emerald-400 ring-offset-2' : ''}
                                            `}>
                                                {user.profilePicture ? (
                                                    <img
                                                        src={user.profilePicture}
                                                        alt={name}
                                                        className="w-full h-full rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full rounded-full bg-slate-200 flex items-center justify-center">
                                                        <HiOutlineUser className="w-7 h-7 text-slate-400" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Check badge */}
                                            {(isSelected || isSent) && (
                                                <div className={`absolute bottom-0 right-0 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white
                                                    ${isSent ? 'bg-emerald-500' : 'bg-sky-500'}`}
                                                >
                                                    <HiCheck className="w-3 h-3 text-white" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Name */}
                                        <p className="text-xs text-slate-700 font-medium text-center leading-tight line-clamp-2 w-full px-1">
                                            {isSent ? <span className="text-emerald-500">Sent ✓</span> : name}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* ── Send button ── */}
                <div className="px-5 py-4 border-t border-slate-100 flex-shrink-0">
                    <button
                        onClick={handleSendAll}
                        disabled={selected.size === 0 || sending || !isReady}
                        className={`w-full py-3 rounded-2xl text-sm font-bold transition
                            ${selected.size > 0 && isReady && !sending
                                ? 'bg-sky-500 hover:bg-sky-400 text-white shadow-md shadow-sky-200'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            }`}
                    >
                        {sending
                            ? 'Sending…'
                            : selected.size > 0
                                ? `Send to ${selected.size} ${selected.size === 1 ? 'person' : 'people'}`
                                : 'Select people to send'
                        }
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ShareModal;