const BASE_URL = 'http://localhost:8080/api/users/messages';
const USERS_URL = 'http://localhost:8080/api/users';

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
});

// GET /conversations ✅
export const getAllConversations = async () => {
    const res = await fetch(`${BASE_URL}/conversations`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch conversations');
    return res.json();
};

// GET /conversation/{conversationId} ✅ — note: backend takes conversationId not otherUserId
export const getConversation = async (conversationId, page = 0, size = 30) => {
    const res = await fetch(`${BASE_URL}/conversation/${conversationId}?page=${page}&size=${size}`, {
        headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch conversation');
    return res.json();
};

// GET /poll/{conversationId} ✅ — also takes conversationId not otherUserId
export const pollMessages = async (conversationId, since) => {
    const res = await fetch(`${BASE_URL}/poll/${conversationId}?since=${encodeURIComponent(since)}`, {
        headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to poll messages');
    return res.json();
};

// POST /send ✅
export const sendMessage = async (receiverId, text) => {
    const res = await fetch(`${BASE_URL}/send`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ receiverId, text }),
    });
    if (!res.ok) throw new Error('Failed to send message');
    return res.json();
};

// POST /send/image ✅
export const sendImageMessage = async (receiverId, imageFile) => {
    const formData = new FormData();
    formData.append('receiverId', receiverId);
    formData.append('image', imageFile);
    const res = await fetch(`${BASE_URL}/send/image`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}` },
        body: formData,
    });
    if (!res.ok) throw new Error('Failed to send image');
    return res.json();
};

// POST /conversation/{conversationId}/read ✅ — was PUT, backend expects POST
export const markConversationAsRead = async (conversationId) => {
    const res = await fetch(`${BASE_URL}/conversation/${conversationId}/read`, {
        method: 'POST',                          // ✅ was PUT, backend has @PostMapping
        headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to mark as read');
    // backend returns 200 with no body (ok().build()) so don't parse JSON
};

// GET /unread/count ✅
export const getUnreadCount = async () => {
    const res = await fetch(`${BASE_URL}/unread/count`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to get unread count');
    return res.json(); // returns { unread: number }
};

// DELETE /{messageId} ✅ — was being used as user lookup, now correctly named
export const deleteMessage = async (messageId) => {
    const res = await fetch(`${BASE_URL}/${messageId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete message');
};

// ✅ getUserForChat — use the users endpoint, NOT the messages endpoint
export const getUserForChat = async (userId) => {
    const res = await fetch(`${USERS_URL}/${userId}`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch user');
    return res.json();
};