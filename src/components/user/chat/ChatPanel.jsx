import React, { useState, useEffect, useRef } from 'react';
import {
    HiOutlineArrowLeft, HiPaperAirplane, HiOutlinePhotograph,
    HiOutlineDotsVertical, HiOutlineFlag, HiOutlineBan,
    HiOutlineCheckCircle, HiOutlineX,
} from 'react-icons/hi';
import {
    getConversation, sendMessage, sendImageMessage,
    pollMessages, markConversationAsRead,
} from '../../../services/chats';
import { sendViaWebSocket, sendTypingIndicator, isConnected } from '../../../services/websocket';
import { blockUser } from '../../../services/user';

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

const groupMessagesByDate = (messages) => {
    const groups = [];
    let currentDate = null;
    messages.forEach(msg => {
        const date = formatDate(msg.sentAt ?? msg.createdAt ?? msg.timestamp);
        if (date !== currentDate) {
            groups.push({ type: 'date', label: date });
            currentDate = date;
        }
        groups.push({ type: 'message', ...msg });
    });
    return groups;
};

const initials = (name) =>
    name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() ?? '?';

const ChatPanel = ({ currentUser, otherUser, conversationId, onBack, onNewMessage, onConversationCreated, onIncomingMessage, onIncomingTyping }) => {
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

    // ── Side panel state ──────────────────────────────────────────────────
    const [sidePanelOpen,  setSidePanelOpen]  = useState(false);
    const [actionLoading,  setActionLoading]  = useState(null); // 'block' | 'report' | 'read'
    const [actionDone,     setActionDone]     = useState(null); // feedback message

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

    // ── Side panel actions ────────────────────────────────────────────────
    const handleMarkRead = async () => {
        if (!conversationId) return;
        setActionLoading('read');
        try {
            await markConversationAsRead(conversationId);
            setActionDone('Marked as read ✓');
        } catch {
            setActionDone('Failed to mark as read');
        } finally {
            setActionLoading(null);
            setTimeout(() => setActionDone(null), 2000);
        }
    };

    const handleBlock = async () => {
        setActionLoading('block');
        try {
            await blockUser(otherUser.id);
            setActionDone(`${otherUser?.fullName?.split(' ')[0]} blocked ✓`);
            setTimeout(() => { setSidePanelOpen(false); onBack?.(); }, 1500);
        } catch {
            setActionDone('Failed to block user');
            setActionLoading(null);
            setTimeout(() => setActionDone(null), 2000);
        }
    };

    const handleReport = async () => {
        setActionLoading('report');
        // Wire to your report API when ready
        setTimeout(() => {
            setActionLoading(null);
            setActionDone('Report submitted ✓');
            setTimeout(() => setActionDone(null), 2000);
        }, 800);
    };

    const scrollToBottom = () => {
        const el = scrollRef.current;
        if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
        setShowScrollBtn(false);
        setUnreadCount(0);
    };

    // ── Send ──────────────────────────────────────────────────────────────
    const handleSend = async (e) => {
        e?.preventDefault();
        if (sending) return;

        if (imageFile) {
            setSending(true);
            try {
                const sent = await sendImageMessage(otherUser.id, imageFile);
                setMessages(prev => [...prev, sent]);
                setImageFile(null);
                setImagePreview(null);
                onNewMessage?.();
            } catch (err) { console.error('Failed to send image', err); }
            finally { setSending(false); }
            return;
        }

        if (!newMessage.trim()) return;
        const text = newMessage.trim();
        setNewMessage('');
        setSending(true);

        const optId = `opt-${Date.now()}`;
        setMessages(prev => [...prev, {
            id: optId, senderId: currentUser.id, receiverId: otherUser.id,
            text, sentAt: new Date().toISOString(), optimistic: true,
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
        } finally {
            setSending(false);
        }
    };

    const handleInputChange = (e) => {
        setNewMessage(e.target.value);
        sendTypingIndicator(otherUser.id);
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {}, 2000);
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
        <div className="flex h-full overflow-hidden bg-white">

            {/* ── Main chat column ────────────────────────────────────────── */}
            <div className="flex flex-col flex-1 min-w-0 h-full">

                {/* Header */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 bg-white shadow-sm flex-shrink-0">
                    <button onClick={onBack} className="md:hidden p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 transition">
                        <HiOutlineArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-violet-400 flex items-center justify-center text-white text-sm font-bold overflow-hidden">
                            {otherUser?.profilePicture
                                ? <img src={otherUser.profilePicture} alt="" className="w-full h-full object-cover" />
                                : initials(otherUser?.fullName)
                            }
                        </div>
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 text-sm leading-tight truncate">{otherUser?.fullName}</p>
                        <p className="text-xs text-emerald-500 font-medium">{isTyping ? 'typing…' : 'Online'}</p>
                    </div>
                    <button
                        onClick={() => setSidePanelOpen(prev => !prev)}
                        className={`p-2 rounded-xl transition ${sidePanelOpen ? 'bg-sky-50 text-sky-500' : 'hover:bg-slate-100 text-slate-400'}`}
                    >
                        <HiOutlineDotsVertical className="w-5 h-5" />
                    </button>
                </div>

                {/* Messages */}
                <div ref={scrollRef} className="flex-1 overflow-y-auto min-h-0 bg-slate-50/40 relative">
                    <div className="flex flex-col px-4 py-4 gap-1 justify-end min-h-full">
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="w-6 h-6 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : grouped.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
                                <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
                                    <HiPaperAirplane className="w-6 h-6 text-slate-300 rotate-90" />
                                </div>
                                <p className="text-sm font-medium">No messages yet</p>
                                <p className="text-xs">Say hello to {otherUser?.fullName?.split(' ')[0]} 👋</p>
                            </div>
                        ) : grouped.map((item, idx) => {
                            if (item.type === 'date') return (
                                <div key={`date-${idx}`} className="flex items-center gap-3 py-3">
                                    <div className="flex-1 h-px bg-slate-200" />
                                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{item.label}</span>
                                    <div className="flex-1 h-px bg-slate-200" />
                                </div>
                            );
                            const isMe = item.senderId === currentUser.id;
                            return (
                                <div key={item.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} mb-1`}>
                                    {!isMe && (
                                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-violet-400 flex items-center justify-center text-white text-[10px] font-bold overflow-hidden flex-shrink-0 mr-2 mt-1 self-end">
                                            {otherUser?.profilePicture
                                                ? <img src={otherUser.profilePicture} alt="" className="w-full h-full object-cover" />
                                                : initials(otherUser?.fullName)
                                            }
                                        </div>
                                    )}
                                    <div className="max-w-[68%]">
                                        {item.imageUrl ? (
                                            <img src={item.imageUrl} alt="img"
                                                className={`w-48 h-auto rounded-2xl object-contain shadow-sm ${isMe ? 'rounded-br-sm' : 'rounded-bl-sm'}`} />
                                        ) : (
                                            <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words shadow-sm ${
                                                isMe
                                                    ? `bg-sky-500 text-white rounded-br-sm ${item.optimistic ? 'opacity-70' : ''}`
                                                    : 'bg-white text-slate-800 border border-slate-100 rounded-bl-sm'
                                            }`}>
                                                {item.text}
                                            </div>
                                        )}
                                        <p className={`text-[10px] mt-1 ${isMe ? 'text-right text-slate-400' : 'text-slate-400'}`}>
                                            {item.optimistic ? 'Sending…' : formatTime(item.sentAt ?? item.createdAt ?? item.timestamp)}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}

                        {/* New message button */}
                        {showScrollBtn && (
                            <button onClick={scrollToBottom}
                                className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg transition z-10">
                                {unreadCount > 0 && (
                                    <span className="bg-white text-sky-500 text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </span>
                                )}
                                ↓ New message
                            </button>
                        )}
                    </div>
                </div>

                {/* Image preview */}
                {imagePreview && (
                    <div className="px-4 pt-3 flex-shrink-0 border-t border-slate-100 bg-white">
                        <div className="relative inline-block">
                            <img src={imagePreview} alt="preview" className="h-24 rounded-xl object-cover" />
                            <button onClick={() => { setImagePreview(null); setImageFile(null); }}
                                className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-slate-700 text-white text-xs flex items-center justify-center hover:bg-rose-500 transition">
                                ×
                            </button>
                        </div>
                    </div>
                )}

                {/* Input */}
                <div className="px-4 py-3 border-t border-slate-100 bg-white flex-shrink-0">
                    <form onSubmit={handleSend} className="flex items-center gap-2">
                        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImagePick} />
                        <button type="button" onClick={() => fileInputRef.current?.click()}
                            className="p-2 rounded-xl text-slate-400 hover:text-sky-500 hover:bg-sky-50 transition flex-shrink-0">
                            <HiOutlinePhotograph className="w-5 h-5" />
                        </button>
                        <input
                            type="text" value={newMessage} onChange={handleInputChange}
                            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend(e)}
                            placeholder={`Message ${otherUser?.fullName?.split(' ')[0] ?? ''}…`}
                            disabled={!!imageFile}
                            className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-transparent transition disabled:opacity-50"
                        />
                        <button type="submit"
                            disabled={(!newMessage.trim() && !imageFile) || sending}
                            className="w-10 h-10 flex items-center justify-center rounded-full bg-sky-500 hover:bg-sky-600 text-white disabled:bg-slate-200 disabled:text-slate-400 transition flex-shrink-0">
                            <HiPaperAirplane className="w-4 h-4 rotate-90" />
                        </button>
                    </form>
                </div>
            </div>

            {/* ── Side panel ──────────────────────────────────────────────── */}
            <div className={`flex-shrink-0 border-l border-slate-100 bg-white flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${
                sidePanelOpen ? 'w-64' : 'w-0'
            }`}>
                {sidePanelOpen && (
                    <div className="flex flex-col h-full w-64">

                        {/* Panel header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 flex-shrink-0">
                            <p className="text-sm font-semibold text-slate-700">Options</p>
                            <button onClick={() => setSidePanelOpen(false)}
                                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 transition">
                                <HiOutlineX className="w-4 h-4" />
                            </button>
                        </div>

                        {/* User card */}
                        <div className="flex flex-col items-center gap-2 px-4 py-6 border-b border-slate-100">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-sky-400 to-violet-400 flex items-center justify-center text-white text-xl font-bold overflow-hidden">
                                {otherUser?.profilePicture
                                    ? <img src={otherUser.profilePicture} alt="" className="w-full h-full object-cover" />
                                    : initials(otherUser?.fullName)
                                }
                            </div>
                            <p className="font-semibold text-slate-800 text-sm text-center">{otherUser?.fullName}</p>
                            <p className="text-xs text-slate-400 text-center">@{otherUser?.username ?? otherUser?.userName ?? ''}</p>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col gap-1 px-3 py-4 flex-1">

                            {/* Mark as read */}
                            <button
                                onClick={handleMarkRead}
                                disabled={!!actionLoading}
                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-slate-50 transition text-slate-700 disabled:opacity-50"
                            >
                                <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0">
                                    {actionLoading === 'read'
                                        ? <div className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                                        : <HiOutlineCheckCircle className="w-4 h-4 text-emerald-500" />
                                    }
                                </div>
                                <div>
                                    <p className="text-sm font-medium">Mark as read</p>
                                    <p className="text-[11px] text-slate-400">Clear unread count</p>
                                </div>
                            </button>

                            {/* Report */}
                            <button
                                onClick={handleReport}
                                disabled={!!actionLoading}
                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-amber-50 transition text-slate-700 disabled:opacity-50"
                            >
                                <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center flex-shrink-0">
                                    {actionLoading === 'report'
                                        ? <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                                        : <HiOutlineFlag className="w-4 h-4 text-amber-500" />
                                    }
                                </div>
                                <div>
                                    <p className="text-sm font-medium">Report</p>
                                    <p className="text-[11px] text-slate-400">Report this conversation</p>
                                </div>
                            </button>

                            {/* Block */}
                            <button
                                onClick={handleBlock}
                                disabled={!!actionLoading}
                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-rose-50 transition text-slate-700 disabled:opacity-50"
                            >
                                <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center flex-shrink-0">
                                    {actionLoading === 'block'
                                        ? <div className="w-4 h-4 border-2 border-rose-400 border-t-transparent rounded-full animate-spin" />
                                        : <HiOutlineBan className="w-4 h-4 text-rose-500" />
                                    }
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-rose-600">Block user</p>
                                    <p className="text-[11px] text-slate-400">Stop receiving messages</p>
                                </div>
                            </button>
                        </div>

                        {/* Feedback toast inside panel */}
                        {actionDone && (
                            <div className="mx-3 mb-4 px-3 py-2 bg-slate-800 text-white text-xs rounded-xl text-center">
                                {actionDone}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatPanel;