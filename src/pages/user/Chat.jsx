import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { HiOutlineChatAlt2, HiOutlineSearch, HiOutlinePencil } from 'react-icons/hi';
import { getAllConversations, getUserForChat } from '../../services/chats';
import { getFollowingList } from '../../services/follow';
import { connectWebSocket, disconnectWebSocket } from '../../services/websocket';
import ChatPanel from '../../components/user/chat/ChatPanel';

const formatTime = (iso) => {
    if (!iso) return '';
    const date = new Date(iso);
    const now  = new Date();
    const diff = now - date;
    if (diff < 60_000)     return 'now';
    if (diff < 3_600_000)  return `${Math.floor(diff / 60_000)}m`;
    if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const initials = (name) =>
    name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() ?? '?';

const Chat = () => {
    const { otherUserId } = useParams();
    const navigate        = useNavigate();

    const [currentUser,          setCurrentUser]          = useState(null);
    const [conversations,        setConversations]        = useState([]);
    const [followedUsers,        setFollowedUsers]        = useState([]);
    const [mergedList,           setMergedList]           = useState([]);
    const [activeUser,           setActiveUser]           = useState(null);
    const [activeConversationId, setActiveConversationId] = useState(null);
    const [search,               setSearch]               = useState('');
    const [loadingList,          setLoadingList]          = useState(true);
    const [notification,         setNotification]         = useState(null);

    // ── Refs ──────────────────────────────────────────────────────────────
    const activeUserRef      = useRef(null);
    const incomingMessageRef = useRef(null);
    const incomingTypingRef  = useRef(null);
    const mergedListRef      = useRef([]);

    // Keep refs in sync
    useEffect(() => { activeUserRef.current = activeUser; }, [activeUser]);
    useEffect(() => { mergedListRef.current = mergedList; }, [mergedList]);

    // ── Current user ──────────────────────────────────────────────────────
    useEffect(() => {
        const stored = JSON.parse(localStorage.getItem('CURRENT_USER'));
        if (!stored) { navigate('/'); return; }
        setCurrentUser(stored);
    }, []);

    // ── WebSocket ─────────────────────────────────────────────────────────
    useEffect(() => {
        if (!currentUser) return;
        connectWebSocket(
            currentUser.id,
            (message) => {
                bumpConversationToTopRef.current(message.senderId);
                loadConversations();
                incomingMessageRef.current?.(message);

                // Toast only if message is from someone other than active chat
                if (String(message.senderId) !== String(activeUserRef.current?.id)) {
                    const sender = mergedListRef.current.find(
                        item => String(item.otherId) === String(message.senderId)
                    );
                    setNotification({
                        name:   sender?.name ?? 'Someone',
                        text:   message.text ?? '📷 Image',
                        userId: message.senderId,
                    });
                    setTimeout(() => setNotification(null), 4000);
                }
            },
            (typingData) => {
                if (String(typingData.senderId) === String(activeUserRef.current?.id)) {
                    incomingTypingRef.current?.(typingData);
                }
            }
        );
        return () => disconnectWebSocket();
    }, [currentUser?.id]);

    // ── Followed users ────────────────────────────────────────────────────
    const loadFollowedUsers = async () => {
        if (!currentUser) return;
        try {
            let all = [], page = 0, hasMore = true;
            while (hasMore) {
                const data = await getFollowingList(currentUser.id, page, 50);
                const users = data.content ?? data;
                all = [...all, ...users];
                hasMore = data.last === false;
                page++;
            }
            setFollowedUsers(all);
        } catch (err) {
            console.error('Failed to load followed users', err);
        }
    };

    useEffect(() => {
        if (!currentUser) return;
        loadFollowedUsers();
    }, [currentUser?.id]);

    // ── Conversations ─────────────────────────────────────────────────────
    const loadConversations = async () => {
        try {
            const data = await getAllConversations();
            setConversations(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Failed to load conversations', err);
        } finally {
            setLoadingList(false);
        }
    };

    const bumpConversationToTop = useCallback((otherId) => {
    const nowIso = new Date().toISOString();
        setConversations(prev => {
            const exists = prev.some(c => String(c.otherUserId) === String(otherId));
            if (exists) {
                return prev.map(c =>
                    String(c.otherUserId) === String(otherId)
                        ? { ...c, lastMessageAt: nowIso }
                        : c
                );
            }
            return [...prev, {
                id: activeConversationId,
                otherUserId: otherId,
                lastMessageAt: nowIso,
                unreadCount: 0,
            }];
        });
    }, [activeConversationId]);

    const bumpConversationToTopRef = useRef(bumpConversationToTop);
    useEffect(() => { bumpConversationToTopRef.current = bumpConversationToTop; }, [bumpConversationToTop]);

    useEffect(() => {
        if (!currentUser) return;
        loadConversations();
        const interval = setInterval(loadConversations, 10_000);
        return () => clearInterval(interval);
    }, [currentUser?.id]);

    // ── Merge list ────────────────────────────────────────────────────────
    useEffect(() => {
        const convoByUser = new Map();
        conversations.forEach(c => {
            const uid = String(c.otherUserId ?? c.participants?.find(id => String(id) !== String(currentUser?.id)));
            if (uid) convoByUser.set(uid, c);
        });

        const withConvo = [], withoutConvo = [];
        const followedIds = new Set(followedUsers.map(u => String(u.id ?? u.userId)));

        followedUsers.forEach(user => {
            const uid = String(user.id ?? user.userId);
            const convo = convoByUser.get(uid);
            if (convo) {
                withConvo.push({
                    type: 'conversation', convo, user,
                    name: user.fullName ?? convo.otherUsername ?? user.username ?? `User ${uid}`,
                    pic: convo.otherProfilePicture ?? user.profilePicture,
                    unread: convo.unreadCount ?? 0,
                    lastMsg: { text: convo.lastMessage },
                    time: convo.lastMessageAt,
                    otherId: uid, convoId: convo.id,
                });
            } else {
                withoutConvo.push({
                    type: 'followed', convo: null, user,
                    name: user.fullName ?? user.username ?? user.userName ?? user.name ?? `User ${uid}`,
                    pic: user.profilePicture,
                    unread: 0, lastMsg: null, time: null,
                    otherId: uid, convoId: null,
                });
            }
        });

        const nonFollowedConvos = conversations
            .filter(c => { const uid = String(c.otherUserId ?? ''); return uid && !followedIds.has(uid); })
            .map(c => ({
                type: 'conversation', convo: c, user: null,
                name: c.otherFullName ?? c.otherUsername ?? 'Unknown',
                pic: c.otherProfilePicture,
                unread: c.unreadCount ?? 0,
                lastMsg: c.lastMessage ?? c.messages?.at(-1),
                time: c.lastMessage?.sentAt ?? c.lastMessage?.createdAt ?? c.updatedAt,
                otherId: String(c.otherUserId), convoId: c.id,
            }));

        withConvo.sort((a, b) => new Date(b.time || 0) - new Date(a.time || 0));
        nonFollowedConvos.sort((a, b) => new Date(b.time || 0) - new Date(a.time || 0));
        setMergedList([...withConvo, ...nonFollowedConvos, ...withoutConvo]);
    }, [conversations, followedUsers, currentUser?.id]);

    // ── Auto-open from route ──────────────────────────────────────────────
    useEffect(() => {
        if (!otherUserId || otherUserId === '0' || !currentUser) return;
        const open = async () => {
            try {
                const user = await getUserForChat(otherUserId);
                setActiveUser(user);
                const convo = conversations.find(c => String(c.otherUserId) === String(otherUserId));
                if (convo) setActiveConversationId(convo.id);
            } catch (err) {
                console.error('Failed to load user', err);
            }
        };
        open();
    }, [otherUserId, currentUser?.id, conversations]);

    // ── Select conversation ───────────────────────────────────────────────
    const handleSelect = async (item) => {
        if (!item.otherId) return;
        try {
            const user = await getUserForChat(item.otherId);
            setActiveUser(user);
            setActiveConversationId(item.convoId);
            navigate(`/messages/${item.otherId}`, { replace: true });
            if (item.convoId) {
                setConversations(prev =>
                    prev.map(c => c.id === item.convoId ? { ...c, unreadCount: 0 } : c)
                );
            }
        } catch (err) {
            console.error('Failed to open conversation', err);
        }
    };

    const handleBack = () => {
        setActiveUser(null);
        setActiveConversationId(null);
        navigate('/messages', { replace: true });
    };

    const setIncomingMessageHandler = useCallback((handler) => {
        incomingMessageRef.current = handler;
    }, []);

    const setIncomingTypingHandler = useCallback((handler) => {
        incomingTypingRef.current = handler;
    }, []);

    const filtered = mergedList.filter(item =>
        item.name.toLowerCase().includes(search.toLowerCase())
    );

    const showPanel = !!activeUser;

    return (
        <div className="flex h-full w-full bg-white dark:bg-black overflow-hidden">

            {/* Toast notification — always rendered at root level */}
            {notification && (
                <button
                    onClick={() => {
                        navigate(`/messages/${notification.userId}`, { replace: true });
                        setNotification(null);
                    }}
                    className="fixed top-4 right-4 z-50 flex items-center gap-3 bg-white dark:bg-black border border-slate-200 dark:border-slate-700 shadow-xl rounded-2xl px-4 py-3 max-w-xs text-left hover:bg-slate-50 dark:hover:bg-slate-900 transition"
                >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-violet-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {initials(notification.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{notification.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{notification.text}</p>
                    </div>
                    <span
                        onClick={(e) => { e.stopPropagation(); setNotification(null); }}
                        className="text-slate-300 dark:text-slate-600 hover:text-slate-500 dark:hover:text-slate-400 text-lg leading-none flex-shrink-0"
                    >×</span>
                </button>
            )}

            {/* ── Conversation List ── */}
            <div className={`flex-col border-r border-slate-100 dark:border-slate-800 bg-white dark:bg-black flex-shrink-0 h-full ${
                showPanel ? 'hidden md:flex md:w-[25%]' : 'flex w-full md:w-[25%]'
            }`}>
                <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Messages</h2>
                        <button className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 transition">
                            <HiOutlinePencil className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="relative">
                        <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search…"
                            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:focus:ring-sky-500/30 transition"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto min-h-0">
                    {loadingList ? (
                        [...Array(6)].map((_, i) => (
                            <div key={i} className="flex items-center gap-3 px-5 py-3.5 animate-pulse">
                                <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 flex-shrink-0" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-2/5" />
                                    <div className="h-2.5 bg-slate-50 dark:bg-slate-900 rounded w-3/5" />
                                </div>
                            </div>
                        ))
                    ) : filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full gap-3 py-16 text-slate-400 dark:text-slate-500">
                            <HiOutlineChatAlt2 className="w-10 h-10 text-slate-200 dark:text-slate-700" />
                            <p className="text-sm">No conversations yet</p>
                        </div>
                    ) : filtered.map((item) => {
                        const isActive = item.convoId && item.convoId === activeConversationId;
                        return (
                            <button
                                key={`${item.type}-${item.otherId}`}
                                onClick={() => handleSelect(item)}
                                className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors border-b border-slate-50 dark:border-slate-900 ${
                                    isActive
                                        ? 'bg-sky-50 dark:bg-sky-950/40 border-l-[3px] border-l-sky-500 dark:border-l-sky-400'
                                        : 'hover:bg-slate-50 dark:hover:bg-slate-900'
                                }`}
                            >
                                <div className="relative flex-shrink-0">
                                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-sky-400 to-violet-400 flex items-center justify-center text-white text-sm font-bold overflow-hidden">
                                        {item.pic
                                            ? <img src={item.pic} alt="" className="w-full h-full object-cover" />
                                            : initials(item.name)
                                        }
                                    </div>
                                    {item.unread > 0 && (
                                        <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-sky-500 dark:bg-sky-400 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-black">
                                            {item.unread > 9 ? '9+' : item.unread}
                                        </span>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-1">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                            <p className={`text-sm truncate ${item.unread > 0 ? 'font-bold text-slate-800 dark:text-slate-100' : 'font-medium text-slate-700 dark:text-slate-300'}`}>
                                                {item.name}
                                            </p>
                                            {item.type === 'followed' && (
                                                <span className="text-[9px] font-semibold text-sky-500 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 px-1.5 py-0.5 rounded-full flex-shrink-0">
                                                    Following
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-[10px] text-slate-400 dark:text-slate-500 flex-shrink-0">
                                            {formatTime(item.time)}
                                        </span>
                                    </div>
                                    <p className={`text-xs truncate mt-0.5 ${item.unread > 0 ? 'text-slate-600 dark:text-slate-300 font-medium' : 'text-slate-400 dark:text-slate-500'}`}>
                                        {item.lastMsg?.imageUrl ? '📷 Image' : (item.lastMsg?.text ?? 'Start a conversation')}
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ── Chat Panel ── */}
            <div className={`flex-col min-w-0 flex-1 ${showPanel ? 'flex' : 'hidden md:flex'}`}>
                {activeUser && currentUser ? (
                    <ChatPanel
                        currentUser={currentUser}
                        otherUser={activeUser}
                        conversationId={activeConversationId}
                        onBack={handleBack}
                        onNewMessage={(userId) => {
                            if (userId) bumpConversationToTop(userId);
                            loadConversations();
                            loadFollowedUsers();
                        }}
                        onConversationCreated={(id) => setActiveConversationId(id)}
                        onIncomingMessage={setIncomingMessageHandler}
                        onIncomingTyping={setIncomingTypingHandler}
                    />
                ) : (
                    <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400 dark:text-slate-500">
                        <div className="w-20 h-20 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
                            <HiOutlineChatAlt2 className="w-10 h-10 text-slate-200 dark:text-slate-700" />
                        </div>
                        <div className="text-center">
                            <p className="font-semibold text-slate-600 dark:text-slate-300 text-lg">Your Messages</p>
                            <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Select a conversation to start chatting</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Chat;