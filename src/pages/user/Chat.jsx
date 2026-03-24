import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getUserById } from '../../services/users';
import { getConversation, sendMessage, markConversationAsRead } from '../../services/chat';
import { HiOutlineArrowLeft, HiPaperAirplane } from 'react-icons/hi';

const Chat = () => {
    const { otherUserId } = useParams();
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(null);
    const [otherUser, setOtherUser] = useState(null);
    const [conversation, setConversation] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        const userStored = JSON.parse(localStorage.getItem('CURRENT_USER'));
        if (userStored) {
            setCurrentUser(userStored);
        } else {
            navigate('/login');
        }
    }, [navigate]);

    // UPDATED useEffect for real-time polling
    useEffect(() => {
        if (currentUser) {
            const fetchChatData = async () => {
                try {
                    const conversationData = await getConversation(currentUser.id, otherUserId);
                    
                    if (!otherUser) {
                        const otherUserData = await getUserById(otherUserId);
                        setOtherUser(otherUserData);
                    }
                    
                    if (JSON.stringify(conversation?.messages) !== JSON.stringify(conversationData.messages)) {
                        setConversation(conversationData);
                    }

                } catch (error) {
                    console.error("Failed to load chat data", error);
                } finally {
                    setLoading(false);
                }
            };

            fetchChatData();

            const interval = setInterval(fetchChatData, 300);

            return () => clearInterval(interval);
        }
    }, [currentUser, otherUserId, otherUser, conversation]);


    useEffect(scrollToBottom, [conversation?.messages]);

    // Add new useEffect to mark messages as read
    useEffect(() => {
        if (conversation && currentUser) {
            markConversationAsRead(conversation.id, currentUser.id);
        }
    }, [conversation, currentUser]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const messageData = {
            senderId: currentUser.id,
            text: newMessage.trim(),
        };

        try {
            const updatedConversation = await sendMessage(conversation.id, conversation.messages, messageData);
            setConversation(updatedConversation);
            setNewMessage('');
        } catch (error) {
            console.error("Failed to send message", error);
        }
    };

    if (loading || !otherUser) return <p className="text-center py-12">Loading chat...</p>;

    return (
        <div className="flex flex-col h-[calc(100vh-12rem)] max-w-3xl mx-auto bg-white rounded-xl shadow-lg">
            {/* Chat Header */}
            <div className="flex items-center p-4 border-b">
                <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-slate-100">
                    <HiOutlineArrowLeft className="h-6 w-6 text-slate-600" />
                </button>
                <h2 className="text-xl font-bold text-slate-800 ml-4">{otherUser.name}</h2>
            </div>

            {/* Messages Area */}
            <div className="flex-1 p-4 overflow-y-auto">
                <div className="space-y-4">
                    {(conversation?.messages || []).map(msg => (
                        <div key={msg.id} className={`flex ${msg.senderId === currentUser.id ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${msg.senderId === currentUser.id ? 'bg-sky-500 text-white' : 'bg-slate-200 text-slate-800'}`}>
                                <p>{msg.text}</p>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Message Input Form */}
            <div className="p-4 border-t">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 block w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-1 focus:ring-sky-500"
                    />
                    <button type="submit" className="p-3 bg-sky-500 text-white rounded-full hover:bg-sky-600 disabled:bg-slate-400" disabled={!newMessage.trim()}>
                        <HiPaperAirplane className="h-5 w-5 transform rotate-90" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Chat;