import React, { useState, useEffect, useRef } from 'react';
import {
    HiOutlineArrowLeft, HiPaperAirplane, HiOutlinePhotograph,
    HiOutlineDotsVertical, HiOutlineFlag,
    HiOutlineCheckCircle, HiOutlineX, HiOutlineEyeOff,
} from 'react-icons/hi';
import {
    getConversation, sendMessage, sendImageMessage,
    pollMessages, markConversationAsRead,
} from '../../../services/chats';
import { sendViaWebSocket, sendTypingIndicator, isConnected } from '../../../services/websocket';
import { acceptCounter, acceptPackage, counterOffer, reCounter } from '../../../services/packageService';
import {
    restrictUser, unrestrictUser, getRestrictionsOn, RESTRICTION_TYPES,
} from '../../../services/restrictService';
import PackageMessageCard from '../../photographer/booking/PackageMessageCard';
import ReportModal from '../../admin/report/ReportModel'; 
import { REPORT_CONTEXT_TYPES } from '../../../constants/reportConstants';
import { useAuth } from '../../../context/AuthContext';
import { CheckCircle } from 'lucide-react';
import Preview from './Preview';
import AlbumCardMessage from './AlbumCardMessage';
import { useNavigate } from 'react-router-dom';

const formatTime = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

const formatDate = (iso) => {
    if (!iso) return '';
    const date = new Date(iso);
    const now  = new Date();
    const diff = now - date;
    if (diff < 86_400_000)  return 'Today';
    if (diff < 172_800_000) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// Store raw msg under _msg so backend's `type` field never collides with our item types
const groupMessagesByDate = (messages) => {
    const groups = [];
    let currentDate = null;
    messages.forEach(msg => {
        const date = formatDate(msg.sentAt ?? msg.createdAt ?? msg.timestamp);
        if (date !== currentDate) {
            groups.push({ type: 'date', label: date });
            currentDate = date;
        }
        groups.push({ type: 'message', _msg: msg });
    });
    return groups;
};

const initials = (name) =>
    name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() ?? '?';

const SHARE_CARD_PREFIX = '@@SHARE_CARD@@';

const parseShareCard = (text) => {
    if (!text?.startsWith(SHARE_CARD_PREFIX)) return null;
    try {
        return JSON.parse(text.slice(SHARE_CARD_PREFIX.length));
    } catch {
        return null;
    }
};

const ShareCardMessage = ({ data }) => {
    const { url, title, avatar, verified, images = [] } = data;
    return (
        <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm w-[260px]">
            <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="block bg-sky-500 hover:bg-sky-400 text-white text-xs font-medium px-3 py-2 underline break-all transition"
            >
                {url}
            </a>
            <div className="flex items-center gap-2 px-3 py-2 bg-slate-900 dark:bg-black">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-violet-400 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {avatar
                        ? <img src={avatar} alt="" className="w-full h-full object-cover" />
                        : <span className="text-white text-[10px] font-bold">{title?.slice(0, 2).toUpperCase()}</span>
                    }
                </div>
                <p className="text-white text-sm font-semibold truncate flex items-center gap-1">
                    {title}
                    {verified && <CheckCircle className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />}
                </p>
            </div>
            {images.length > 0 && (
                <div className="grid grid-cols-3 gap-0.5 bg-black">
                    {images.slice(0, 6).map((src, i) => (
                        <img key={i} src={src} alt="" className="w-full aspect-square object-cover" />
                    ))}
                </div>
            )}
        </div>
    );
};

const TypingBubble = ({ otherUser }) => (
    <div className="flex justify-start mb-1">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-violet-400 flex items-center justify-center text-white text-[10px] font-bold overflow-hidden flex-shrink-0 mr-2 mt-1 self-end">
            {otherUser?.profilePicture
                ? <img src={otherUser.profilePicture} alt="" className="w-full h-full object-cover" />
                : initials(otherUser?.fullName)
            }
        </div>
        <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce [animation-delay:-0.3s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce [animation-delay:-0.15s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce" />
        </div>
    </div>
);

const WorkshopCardMessage = ({ data, onOpen }) => {
    const { title, images = [], location, workshopDate, price } = data;
    const formattedDate = workshopDate
        ? new Date(workshopDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        : null;

    return (
        <div
            onClick={onOpen}
            role="button"
            className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm w-[260px] cursor-pointer hover:border-sky-400 dark:hover:border-sky-600 transition"
        >
            {images[0] && (
                <img src={images[0]} alt="" className="w-full h-28 object-cover" />
            )}
            <div className="px-3 py-2.5 bg-white dark:bg-slate-900">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {title}
                </p>
                <div className="flex flex-col gap-0.5 mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {formattedDate && <span>{formattedDate}</span>}
                    {location && <span className="truncate">{location}</span>}
                    {price != null && (
                        <span className="text-sky-500 dark:text-sky-400 font-medium">
                            NPR {Number(price).toLocaleString()}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

const ChatPanel = ({
    currentUser,
    otherUser,
    conversationId,
    onBack,
    onNewMessage,
    onConversationCreated,
    onIncomingMessage,
    onIncomingTyping,
}) => {
    const navigate = useNavigate();
    const [messages,      setMessages]      = useState([]);
    const [newMessage,    setNewMessage]    = useState('');
    const [loading,       setLoading]       = useState(true);
    const [sending,       setSending]       = useState(false);
    const [isTyping,      setIsTyping]      = useState(false);
    const [lastPollTime,  setLastPollTime]  = useState(null);
    const [imagePreview,  setImagePreview]  = useState(null);
    const [imageFile,     setImageFile]     = useState(null);
    const [showScrollBtn, setShowScrollBtn] = useState(false);
    const [unreadCount,   setUnreadCount]   = useState(0);

    const [sidePanelOpen, setSidePanelOpen] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);
    const [actionDone,    setActionDone]    = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const { refreshUnreadCount } = useAuth();

    const [packageActionLoading, setPackageActionLoading] = useState({});

    // ── Restriction state ────────────────────────────────────────────────
    const [isChatRestricted, setIsChatRestricted] = useState(false);
    const [restrictionLoaded, setRestrictionLoaded] = useState(false);

    // ── Report modal state ───────────────────────────────────────────────
    const [showReportModal, setShowReportModal] = useState(false);

    const scrollRef        = useRef(null);
    const typingTimeoutRef = useRef(null);
    const isAtBottomRef    = useRef(true);
    const fileInputRef     = useRef(null);
    const pollRef          = useRef(null);

    // ── Scroll tracking ───────────────────────────────────────────────────
    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        const onScroll = () => {
            const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
            isAtBottomRef.current = atBottom;
            if (atBottom) { setShowScrollBtn(false); setUnreadCount(0); }
        };
        el.addEventListener('scroll', onScroll);
        return () => el.removeEventListener('scroll', onScroll);
    }, []);

    // ── Scroll to bottom on new messages ──────────────────────────────────
    useEffect(() => {
        if (messages.length === 0) return;
        const el = scrollRef.current;
        if (!el) return;
        setTimeout(() => {
            if (isAtBottomRef.current) {
                el.scrollTop = el.scrollHeight;
                setUnreadCount(0);
            } else {
                setShowScrollBtn(true);
                setUnreadCount(prev => prev + 1);
            }
        }, 50);
    }, [messages]);

    // ── Typing indicator ──────────────────────────────────────────────────
    useEffect(() => {
        onIncomingTyping?.((data) => {
            setIsTyping(true);
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 3000);
        });
        return () => onIncomingTyping?.(null);
    }, [onIncomingTyping]);

    // ── Incoming messages ─────────────────────────────────────────────────
    useEffect(() => {
        onIncomingMessage?.((message) => {
            if (String(message.senderId) !== String(otherUser?.id)) return;
            setMessages(prev => {
                if (prev.some(m => m.id === message.id)) return prev;
                return [...prev, message];
            });
            setLastPollTime(message.sentAt ?? message.createdAt ?? new Date().toISOString());
        });
        return () => onIncomingMessage?.(null);
    }, [otherUser?.id, onIncomingMessage]);

    // ── Initial load ──────────────────────────────────────────────────────
    useEffect(() => {
        if (!conversationId) { setMessages([]); setLoading(false); return; }
        setMessages([]);
        setLoading(true);
        clearInterval(pollRef.current);

        const load = async () => {
            try {
                const data = await getConversation(conversationId);
                const msgs = Array.isArray(data) ? data : (data.content ?? data.messages ?? []);
                const sorted = [...msgs].sort((a, b) =>
                    new Date(a.sentAt ?? a.createdAt ?? a.timestamp) -
                    new Date(b.sentAt ?? b.createdAt ?? b.timestamp)
                );
                setMessages(sorted);
                const last = sorted.at(-1);
                setLastPollTime(last?.sentAt ?? last?.createdAt ?? new Date().toISOString());
                await markConversationAsRead(conversationId);
                refreshUnreadCount();
            } catch (err) {
                console.error('Failed to load conversation', err);
            } finally {
                setLoading(false);
            }
        };
        load();
        return () => clearInterval(pollRef.current);
    }, [conversationId]);

    // ── Polling fallback ──────────────────────────────────────────────────
    useEffect(() => {
        if (!lastPollTime || !conversationId) return;
        const poll = async () => {
            if (isConnected()) return;
            try {
                const newMsgs = await pollMessages(conversationId, lastPollTime);
                const list = Array.isArray(newMsgs) ? newMsgs : [];
                if (!list.length) return;
                setMessages(prev => {
                    const existingIds = new Set(prev.map(m => m.id));
                    const fresh = list.filter(m => !existingIds.has(m.id));
                    if (!fresh.length) return prev;
                    setLastPollTime(fresh.at(-1)?.sentAt ?? fresh.at(-1)?.createdAt);
                    onNewMessage?.();
                    return [...prev, ...fresh];
                });
            } catch { /* silent */ }
        };
        pollRef.current = setInterval(poll, 2500);
        return () => clearInterval(pollRef.current);
    }, [lastPollTime, conversationId]);

    // ── Load restriction state whenever the other user changes ────────────
    useEffect(() => {
        if (!otherUser?.id) { setIsChatRestricted(false); setRestrictionLoaded(false); return; }
        let cancelled = false;
        setRestrictionLoaded(false);
        getRestrictionsOn(otherUser.id)
            .then((data) => {
                if (cancelled) return;
                const types = data?.restrictedTypes ?? [];
                setIsChatRestricted(types.includes(RESTRICTION_TYPES.CHAT));
            })
            .catch((err) => console.error('Failed to load restriction status', err))
            .finally(() => { if (!cancelled) setRestrictionLoaded(true); });
        return () => { cancelled = true; };
    }, [otherUser?.id]);

    useEffect(() => {
        if (messages.length === 0 && !isTyping) return;
        const el = scrollRef.current;
        if (!el) return;
        setTimeout(() => {
            if (isAtBottomRef.current) {
                el.scrollTop = el.scrollHeight;
                setUnreadCount(0);
            } else if (messages.length > 0) {
                setShowScrollBtn(true);
                setUnreadCount(prev => prev + 1);
            }
        }, 50);
    }, [messages, isTyping]);

    // ── Side panel actions ────────────────────────────────────────────────
    const handleMarkRead = async () => {
        if (!conversationId) return;
        setActionLoading('read');
        try {
            await markConversationAsRead(conversationId);
            refreshUnreadCount();
            setActionDone('Marked as read ✓');
        } catch {
            setActionDone('Failed to mark as read');
        } finally {
            setActionLoading(null);
            setTimeout(() => setActionDone(null), 2000);
        }
    };

    // Toggle CHAT restriction — unlike block, this is silent and reversible,
    // and doesn't kick the user out of the conversation.
    const handleToggleRestrict = async () => {
        if (!otherUser?.id) return;
        setActionLoading('restrict');
        const wasRestricted = isChatRestricted;
        try {
            if (wasRestricted) {
                await unrestrictUser(otherUser.id, RESTRICTION_TYPES.CHAT);
                setIsChatRestricted(false);
                setActionDone('Restriction removed ✓');
            } else {
                await restrictUser(otherUser.id, RESTRICTION_TYPES.CHAT);
                setIsChatRestricted(true);
                setActionDone('Messages restricted ✓');
            }
        } catch (err) {
            console.error('Failed to toggle restriction', err);
            setActionDone('Failed to update restriction');
        } finally {
            setActionLoading(null);
            setTimeout(() => setActionDone(null), 2000);
        }
    };

    // ── Package helpers ───────────────────────────────────────────────────
    const getPackageField = (msg) => {
        if (msg.bookingPackage != null) return 'bookingPackage';
        if (msg.packageOffer   != null) return 'packageOffer';
        if (msg.packageData    != null) return 'packageData';
        if (msg.package        != null) return 'package';
        return null;
    };

    const getPackageData = (msg) => {
        const field = getPackageField(msg);
        return field ? msg[field] : null;
    };

    const updatePackageInMessages = (updatedPkg) => {
        setMessages(prev => prev.map(m => {
            const field = getPackageField(m);
            if (!field || m[field]?.id !== updatedPkg.id) return m;
            return { ...m, [field]: updatedPkg };
        }));
    };

    const setPkgLoading = (id, action) =>
        setPackageActionLoading(prev => ({ ...prev, [id]: action }));

    // ── Package action handlers ───────────────────────────────────────────
    const handlePackageConfirm = async (pkg) => {
        setPkgLoading(pkg.id, 'confirm');
        try {
            const updated = await acceptPackage(pkg.id);
            updatePackageInMessages(updated);
            onNewMessage?.();
        } catch (err) {
            console.error('Failed to confirm package', err);
        } finally {
            setPkgLoading(pkg.id, null);
        }
    };

    const handlePackageNegotiate = async (pkg, counterPrice) => {
        setPkgLoading(pkg.id, 'negotiate');
        try {
            const updated = await counterOffer(pkg.id, counterPrice);
            updatePackageInMessages(updated);
            onNewMessage?.();
        } catch (err) {
            console.error('Failed to send counter offer', err);
        } finally {
            setPkgLoading(pkg.id, null);
        }
    };

    const handlePackageAcceptCounter = async (pkg) => {
        setPkgLoading(pkg.id, 'acceptCounter');
        try {
            const updated = await acceptCounter(pkg.id);
            updatePackageInMessages(updated);
            onNewMessage?.();
        } catch (err) {
            console.error('Failed to accept counter', err);
        } finally {
            setPkgLoading(pkg.id, null);
        }
    };

    const handlePackageReCounter = async (pkg, newPrice) => {
        setPkgLoading(pkg.id, 'reCounter');
        try {
            const updated = await reCounter(pkg.id, newPrice);
            updatePackageInMessages(updated);
            onNewMessage?.();
        } catch (err) {
            console.error('Failed to send revised offer', err);
        } finally {
            setPkgLoading(pkg.id, null);
        }
    };

    // ── Scroll to bottom ──────────────────────────────────────────────────
    const scrollToBottom = () => {
        const el = scrollRef.current;
        if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
        setShowScrollBtn(false);
        setUnreadCount(0);
    };

    // ── Send message ──────────────────────────────────────────────────────
    const handleSend = async (e) => {
        e?.preventDefault();
        if (sending) return;

        if (imageFile) {
            setSending(true);
            const caption = newMessage.trim();
            try {
                const sentImg = await sendImageMessage(otherUser.id, imageFile);
                setMessages(prev => [...prev, sentImg]);
                setImageFile(null);
                setImagePreview(null);
                setNewMessage('');

                if (caption) {
                    const sentText = await sendMessage(otherUser.id, caption);
                    setMessages(prev => [...prev, sentText]);
                    setLastPollTime(sentText.sentAt ?? sentText.createdAt ?? new Date().toISOString());
                } else {
                    setLastPollTime(sentImg.sentAt ?? sentImg.createdAt ?? new Date().toISOString());
                }

                if (!conversationId && sentImg.conversationId) onConversationCreated?.(sentImg.conversationId);
                onNewMessage?.();
            } catch (err) {
                console.error('Failed to send image', err);
            } finally {
                setSending(false);
            }
            return;
        }

        if (!newMessage.trim()) return;
        const text = newMessage.trim();
        setNewMessage('');
        setSending(true);

        const optId = `opt-${Date.now()}`;
        setMessages(prev => [...prev, {
            id: optId,
            senderId: currentUser.id,
            receiverId: otherUser.id,
            text,
            sentAt: new Date().toISOString(),
            optimistic: true,
        }]);

        try {
            const wsOk = sendViaWebSocket(otherUser.id, text);
            if (!wsOk) {
                const sent = await sendMessage(otherUser.id, text);
                setMessages(prev => prev.map(m => m.id === optId ? { ...sent, optimistic: false } : m));
                setLastPollTime(sent.sentAt ?? sent.createdAt ?? new Date().toISOString());
                if (!conversationId && sent.conversationId) onConversationCreated?.(sent.conversationId);
            } else {
                setMessages(prev => prev.map(m => m.id === optId ? { ...m, optimistic: false } : m));
            }
            onNewMessage?.();
        } catch (err) {
            console.error('Failed to send', err);
            setMessages(prev => prev.filter(m => m.id !== optId));
            // Surface restriction errors distinctly so the sender knows why
            if (err?.message && err.message.toLowerCase().includes('not available')) {
                setActionDone(err.message);
                setTimeout(() => setActionDone(null), 3000);
            }
        } finally {
            setSending(false);
        }
    };

    const handleInputChange = (e) => {
        setNewMessage(e.target.value);

        if (!typingTimeoutRef.current) {
            sendTypingIndicator(otherUser.id); // only fire once per typing burst
        }
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            typingTimeoutRef.current = null;
        }, 2000);
    };

    const handleImagePick = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImageFile(file);
        const reader = new FileReader();
        reader.onload = ev => setImagePreview(ev.target.result);
        reader.readAsDataURL(file);
    };

    const grouped = groupMessagesByDate(messages);

    return (
        <div className="flex h-full overflow-hidden bg-white dark:bg-black">

            {/* ── Main chat column ─────────────────────────────────────── */}
            <div className="flex flex-col flex-1 min-w-0 h-full">

                {/* Header */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-black shadow-sm flex-shrink-0">
                    <button
                        onClick={onBack}
                        className="md:hidden p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition"
                    >
                        <HiOutlineArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-violet-400 flex items-center justify-center text-white text-sm font-bold overflow-hidden">
                            {otherUser?.profilePicture
                                ? <img src={otherUser.profilePicture} alt="" className="w-full h-full object-cover" />
                                : initials(otherUser?.fullName)
                            }
                        </div>
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white dark:border-black" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 dark:text-slate-100 text-sm leading-tight truncate">{otherUser?.fullName}</p>
                        {/* <p className="text-xs text-emerald-500 dark:text-emerald-400 font-medium">{isTyping ? 'typing…' : 'Online'}</p> */}
                        {isTyping && (
                            <p className="text-xs text-emerald-500 dark:text-emerald-400 font-medium">typing…</p>
                        )}
                    </div>
                    <button
                        onClick={() => setSidePanelOpen(prev => !prev)}
                        className={`p-2 rounded-xl transition ${
                            sidePanelOpen
                                ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-500 dark:text-sky-400'
                                : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500'
                        }`}
                    >
                        <HiOutlineDotsVertical className="w-5 h-5" />
                    </button>
                </div>

                {/* Messages */}
                <div ref={scrollRef} className="flex-1 overflow-y-auto min-h-0 bg-slate-50/40 dark:bg-black relative">
                    <div className="flex flex-col px-4 py-4 gap-1 justify-end min-h-full">

                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="w-6 h-6 border-2 border-sky-400 dark:border-sky-500 border-t-transparent rounded-full animate-spin" />
                            </div>

                        ) : grouped.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400 dark:text-slate-500">
                                <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
                                    <HiPaperAirplane className="w-6 h-6 text-slate-300 dark:text-slate-700 rotate-90" />
                                </div>
                                <p className="text-sm font-medium">No messages yet</p>
                                <p className="text-xs">Say hello to {otherUser?.fullName?.split(' ')[0]} 👋</p>
                            </div>

                        ) : grouped.map((item, idx) => {

                            // ── Date separator ────────────────────────────
                            if (item.type === 'date') return (
                                <div key={`date-${idx}`} className="flex items-center gap-3 py-3">
                                    <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                                    <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                        {item.label}
                                    </span>
                                    <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                                </div>
                            );

                            // ── Message bubble ────────────────────────────
                            const msg         = item._msg;
                            const isMe        = String(msg.senderId) === String(currentUser.id);
                            const packageData = getPackageData(msg);
                            const shareCard   = !packageData && parseShareCard(msg.text);
                            const isPackageEcho =
                                !packageData &&
                                (msg.messageType === 'PACKAGE' || msg.bookingPackageId != null) &&
                                messages.some(m => {
                                    const field = getPackageField(m);
                                    return field && m[field]?.id === msg.bookingPackageId;
                                });

                            if (isPackageEcho) return null;

                            return (
                                <div
                                    key={msg.id ?? idx}
                                    className={`flex ${isMe ? 'justify-end' : 'justify-start'} mb-1`}
                                >
                                    {/* Other user avatar */}
                                    {!isMe && (
                                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-violet-400 flex items-center justify-center text-white text-[10px] font-bold overflow-hidden flex-shrink-0 mr-2 mt-1 self-end">
                                            {otherUser?.profilePicture
                                                ? <img src={otherUser.profilePicture} alt="" className="w-full h-full object-cover" />
                                                : initials(otherUser?.fullName)
                                            }
                                        </div>
                                    )}

                                    {/* Bubble / card */}
                                    <div className={packageData ? 'w-[300px] max-w-[85%]' : 'max-w-[68%]'}>
                                        {packageData ? (
                                            <div className="flex flex-col gap-1">
                                                <p className={`text-[11px] font-semibold uppercase tracking-wider px-1 ${
                                                    isMe ? 'text-right text-sky-500 dark:text-sky-400' : 'text-slate-400 dark:text-slate-500'
                                                }`}>
                                                    {packageData.packageType === 'PREMIUM' ? '⭐ Premium Package' : '⚡ Custom Package'}
                                                </p>
                                                <PackageMessageCard
                                                    pkg={packageData}
                                                    isMe={isMe}
                                                    onConfirm={handlePackageConfirm}
                                                    onNegotiate={handlePackageNegotiate}
                                                    onAcceptCounter={handlePackageAcceptCounter}
                                                    onReCounter={handlePackageReCounter}
                                                    loadingAction={packageActionLoading[packageData.id]}
                                                />
                                            </div>
                                        ) : shareCard ? (
                                                shareCard.type === 'album' ? (
                                                    <AlbumCardMessage data={shareCard} />
                                                ) : shareCard.type === 'workshop' ? (
                                                    <WorkshopCardMessage
                                                        data={shareCard}
                                                        onOpen={() => navigate(`/workshops/${shareCard.itemId}`)}
                                                    />
                                                ) : (
                                                    <ShareCardMessage data={shareCard} />
                                                )
                                            ) : msg.imageUrl ? (
                                            <img
                                                src={msg.imageUrl}
                                                alt="img"
                                                onClick={() => setPreviewUrl(msg.imageUrl)}
                                                className={`w-48 h-auto rounded-2xl object-contain shadow-sm ${isMe ? 'rounded-br-sm' : 'rounded-bl-sm'}`}
                                            />
                                        ) : (
                                            <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words shadow-sm ${
                                                isMe
                                                    ? `bg-sky-500 dark:bg-sky-500 text-white rounded-br-sm ${msg.optimistic ? 'opacity-70' : ''}`
                                                    : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-800 rounded-bl-sm'
                                            }`}>
                                                {msg.text}
                                            </div>
                                        )}

                                        {/* Timestamp */}
                                        <p className={`text-[10px] mt-1 ${isMe ? 'text-right text-slate-400 dark:text-slate-500' : 'text-slate-400 dark:text-slate-500'}`}>
                                            {msg.optimistic
                                                ? 'Sending…'
                                                : formatTime(msg.sentAt ?? msg.createdAt ?? msg.timestamp)
                                            }
                                        </p>
                                    </div>
                                </div>
                            );
                        })}

                        {isTyping && <TypingBubble otherUser={otherUser} />}

                        {/* Scroll-to-bottom button */}
                        {showScrollBtn && (
                            <button
                                onClick={scrollToBottom}
                                className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-sky-500 dark:bg-sky-500 hover:bg-sky-600 dark:hover:bg-sky-400 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg transition z-10"
                            >
                                {unreadCount > 0 && (
                                    <span className="bg-white dark:bg-black text-sky-500 dark:text-sky-400 text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </span>
                                )}
                                ↓ New message
                            </button>
                        )}
                    </div>
                </div>

                {/* Image preview bar */}
                {imagePreview && (
                    <div className="px-4 pt-3 flex-shrink-0 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-black">
                        <div className="relative inline-block">
                            <img src={imagePreview} alt="preview" className="h-24 rounded-xl object-cover" />
                            <button
                                onClick={() => { setImagePreview(null); setImageFile(null); }}
                                className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-slate-700 dark:bg-slate-600 text-white text-xs flex items-center justify-center hover:bg-rose-500 dark:hover:bg-rose-500 transition"
                            >
                                ×
                            </button>
                        </div>
                    </div>
                )}

                {/* Input */}
                <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-black flex-shrink-0">
                    <form onSubmit={handleSend} className="flex items-center gap-2">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleImagePick}
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="p-2 rounded-xl text-slate-400 dark:text-slate-500 hover:text-sky-500 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition flex-shrink-0"
                        >
                            <HiOutlinePhotograph className="w-5 h-5" />
                        </button>
                        <input
                            type="text"
                            value={newMessage}
                            onChange={handleInputChange}
                            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend(e)}
                            placeholder={`Message ${otherUser?.fullName?.split(' ')[0] ?? ''}…`}
                            className="flex-1 px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-300 dark:focus:ring-sky-500/30 focus:border-transparent transition disabled:opacity-50"
                        />
                        <button
                            type="submit"
                            disabled={(!newMessage.trim() && !imageFile) || sending}
                            className="w-10 h-10 flex items-center justify-center rounded-full bg-sky-500 dark:bg-sky-500 hover:bg-sky-600 dark:hover:bg-sky-400 text-white disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 transition flex-shrink-0"
                        >
                            <HiPaperAirplane className="w-4 h-4 rotate-90" />
                        </button>
                    </form>
                </div>
            </div>

            {/* ── Side panel ───────────────────────────────────────────── */}
            <div className={`flex-shrink-0 border-l border-slate-100 dark:border-slate-800 bg-white dark:bg-black flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${
                sidePanelOpen ? 'w-64' : 'w-0'
            }`}>
                {sidePanelOpen && (
                    <div className="flex flex-col h-full w-64">

                        {/* Panel header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Options</p>
                            <button
                                onClick={() => setSidePanelOpen(false)}
                                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 transition"
                            >
                                <HiOutlineX className="w-4 h-4" />
                            </button>
                        </div>

                        {/* User card */}
                        <div className="flex flex-col items-center gap-2 px-4 py-6 border-b border-slate-100 dark:border-slate-800">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-sky-400 to-violet-400 flex items-center justify-center text-white text-xl font-bold overflow-hidden">
                                {otherUser?.profilePicture
                                    ? <img src={otherUser.profilePicture} alt="" className="w-full h-full object-cover" />
                                    : initials(otherUser?.fullName)
                                }
                            </div>
                            <p className="font-semibold text-slate-800 dark:text-slate-100 text-sm text-center">{otherUser?.fullName}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
                                @{otherUser?.username ?? otherUser?.userName ?? ''}
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col gap-1 px-3 py-4 flex-1">

                            <button
                                onClick={handleMarkRead}
                                disabled={!!actionLoading}
                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-900 transition text-slate-700 dark:text-slate-200 disabled:opacity-50"
                            >
                                <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center flex-shrink-0">
                                    {actionLoading === 'read'
                                        ? <div className="w-4 h-4 border-2 border-emerald-400 dark:border-emerald-500 border-t-transparent rounded-full animate-spin" />
                                        : <HiOutlineCheckCircle className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                                    }
                                </div>
                                <div>
                                    <p className="text-sm font-medium">Mark as read</p>
                                    <p className="text-[11px] text-slate-400 dark:text-slate-500">Clear unread count</p>
                                </div>
                            </button>

                            <button
                                onClick={handleToggleRestrict}
                                disabled={!!actionLoading || !restrictionLoaded}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition disabled:opacity-50 ${
                                    isChatRestricted ? 'hover:bg-sky-50 dark:hover:bg-sky-950/40' : 'hover:bg-amber-50 dark:hover:bg-amber-950/40'
                                }`}
                            >
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                                    isChatRestricted ? 'bg-sky-50 dark:bg-sky-950/40' : 'bg-amber-50 dark:bg-amber-950/40'
                                }`}>
                                    {actionLoading === 'restrict'
                                        ? <div className="w-4 h-4 border-2 border-amber-400 dark:border-amber-500 border-t-transparent rounded-full animate-spin" />
                                        : <HiOutlineEyeOff className={`w-4 h-4 ${isChatRestricted ? 'text-sky-500 dark:text-sky-400' : 'text-amber-500 dark:text-amber-400'}`} />
                                    }
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                        {isChatRestricted ? 'Remove restriction' : 'Restrict messages'}
                                    </p>
                                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                                        {isChatRestricted
                                            ? 'Allow them to message you again'
                                            : 'Quietly stop new messages, no notice sent'}
                                    </p>
                                </div>
                            </button>

                            <button
                                onClick={() => setShowReportModal(true)}
                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-amber-50 dark:hover:bg-amber-950/40 transition text-slate-700 dark:text-slate-200"
                            >
                                <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center flex-shrink-0">
                                    <HiOutlineFlag className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium">Report</p>
                                    <p className="text-[11px] text-slate-400 dark:text-slate-500">Report this conversation</p>
                                </div>
                            </button>
                        </div>

                        {actionDone && (
                            <div className="mx-3 mb-4 px-3 py-2 bg-slate-800 dark:bg-slate-700 text-white text-xs rounded-xl text-center">
                                {actionDone}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {showReportModal && (
                <ReportModal
                    reportedUserId={otherUser?.id}
                    contextType={REPORT_CONTEXT_TYPES.PROFILE}
                    contextId={null}
                    onClose={() => setShowReportModal(false)}
                />
            )}
            <Preview imageUrl={previewUrl} onClose={() => setPreviewUrl(null)} />
        </div>
    );
};

export default ChatPanel;