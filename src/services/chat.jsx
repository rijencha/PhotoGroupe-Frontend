const API_URL = 'http://localhost:4000/conversations';

/**
 * Creates a consistent, sorted ID for a conversation between two users.
 * @param {string} userId1 
 * @param {string} userId2 
 * @returns {string} The combined conversation ID.
 */
const getConversationId = (userId1, userId2) => {
  return [userId1, userId2].sort().join('_');
};

/**
 * Gets all conversations for a specific user.
 * @param {string} userId The ID of the user.
 * @returns {Promise<object[]>} A list of conversation objects.
 */
export const getConversationsForUser = async (userId) => {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error("Failed to fetch conversations.");
    }
    const allConversations = await response.json();
    // Filter conversations to only include those where the user is a participant
    return allConversations.filter(c => c.participants.includes(userId));
};


/**
 * Gets a conversation between two users. If it doesn't exist, it creates one.
 * @param {string} userId1 
 * @param {string} userId2 
 * @returns {Promise<object>} The conversation object.
 */
export const getConversation = async (userId1, userId2) => {
  const conversationId = getConversationId(userId1, userId2);
  const response = await fetch(`${API_URL}/${conversationId}`);
  
  if (response.ok) {
    return await response.json();
  } else if (response.status === 404) {
    // If conversation not found, create a new one
    const newConversation = {
      id: conversationId,
      participants: [userId1, userId2],
      messages: [],
      lastRead: {}, // Initialize lastRead object
    };
    const createResponse = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newConversation)
    });
    if (!createResponse.ok) throw new Error("Failed to create conversation.");
    return await createResponse.json();
  } else {
    throw new Error("Failed to fetch conversation.");
  }
};

/**
 * Adds a new message to a conversation.
 * @param {string} conversationId 
 * @param {Array<object>} currentMessages 
 * @param {object} newMessageData - Contains senderId and text.
 * @returns {Promise<object>} The updated conversation object.
 */
export const sendMessage = async (conversationId, currentMessages, newMessageData) => {
    const newMessage = {
        id: Date.now(),
        ...newMessageData,
        timestamp: new Date().toISOString()
    };
    const updatedMessages = [...currentMessages, newMessage];

    const response = await fetch(`${API_URL}/${conversationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages })
    });

    if (!response.ok) throw new Error("Failed to send message.");
    return await response.json();
};

/**
 * Updates the timestamp for when a user last read a conversation.
 * @param {string} conversationId The ID of the conversation.
 * @param {string} userId The ID of the user who read the conversation.
 */
export const markConversationAsRead = async (conversationId, userId) => {
    const response = await fetch(`${API_URL}/${conversationId}`);
    if (!response.ok) return; // Fail silently if conversation doesn't exist yet
    const conversationData = await response.json();

    const updatedLastRead = {
        ...(conversationData.lastRead || {}),
        [userId]: new Date().toISOString()
    };

    await fetch(`${API_URL}/${conversationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lastRead: updatedLastRead })
    });
};