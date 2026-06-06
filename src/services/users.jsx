const API_URL = 'http://localhost:4000/users';


// ─── Helper ───────────────────────────────────────────────────────────────────

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}` // or wherever you store JWT
});

/**
 * A generic function to update a user's data.
 * @param {string} userId - The ID of the user to update.
 * @param {object} data - The partial user data to update.
 * @returns {Promise<object>} The updated user object.
 */
export const updateUser = async (userId, data) => {
    const response = await fetch(`${API_URL}/edit/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Failed to update user.");
    return await response.json();
};

/**
 * Accepts a friend request and notifies the requester.
 * @param {string} currentUserId - The ID of the user accepting the request.
 * @param {string} requesterId - The ID of the user who sent the request.
 */
export const acceptFriendRequest = async (currentUserId, requesterId) => {
    const currentUser = await getUserById(currentUserId);
    const requester = await getUserById(requesterId);

    // Notification for the user who sent the request
    const newNotification = {
        id: Date.now(),
        type: 'FRIEND_REQUEST_ACCEPTED',
        message: `${currentUser.name} accepted your friend request.`,
        fromUserId: currentUser.id,
        read: false,
        createdAt: new Date().toISOString()
    };

    // Update current user: add friend, remove received request
    const currentUserUpdate = updateUser(currentUser.id, {
        friends: [...(currentUser.friends || []), requester.id],
        friendRequestsReceived: (currentUser.friendRequestsReceived || []).filter(id => id !== requester.id)
    });

    // Update requester: add friend, remove sent request, and add notification
    const requesterUpdate = updateUser(requester.id, {
        friends: [...(requester.friends || []), currentUser.id],
        friendRequestsSent: (requester.friendRequestsSent || []).filter(id => id !== currentUser.id),
        notifications: [...(requester.notifications || []), newNotification]
    });

    await Promise.all([currentUserUpdate, requesterUpdate]);
};

/**
 * Declines or cancels a friend request.
 * @param {string} currentUserId - The ID of the user declining/canceling.
 * @param {string} otherUserId - The ID of the other user involved in the request.
 */
export const declineOrCancelFriendRequest = async (currentUserId, otherUserId) => {
    const currentUser = await getUserById(currentUserId);
    const otherUser = await getUserById(otherUserId);
    
    // Update current user: remove sent/received request
    const currentUserUpdate = updateUser(currentUser.id, {
        friendRequestsSent: (currentUser.friendRequestsSent || []).filter(id => id !== otherUser.id),
        friendRequestsReceived: (currentUser.friendRequestsReceived || []).filter(id => id !== otherUser.id)
    });
    
    // Update other user: remove sent/received request
    const otherUserUpdate = updateUser(otherUser.id, {
        friendRequestsSent: (otherUser.friendRequestsSent || []).filter(id => id !== currentUser.id),
        friendRequestsReceived: (otherUser.friendRequestsReceived || []).filter(id => id !== currentUser.id)
    });

    await Promise.all([currentUserUpdate, otherUserUpdate]);
};

/**
 * Removes a friend.
 * @param {string} currentUserId - The ID of the user initiating the removal.
 * @param {string} friendId - The ID of the friend to remove.
 */
export const removeFriend = async (currentUserId, friendId) => {
    const currentUser = await getUserById(currentUserId);
    const friend = await getUserById(friendId);

    const currentUserUpdate = updateUser(currentUser.id, {
        friends: (currentUser.friends || []).filter(id => id !== friend.id)
    });
    
    const friendUpdate = updateUser(friend.id, {
        friends: (friend.friends || []).filter(id => id !== currentUser.id)
    });
    
    await Promise.all([currentUserUpdate, friendUpdate]);
};

// --- Existing Functions ---

const normalizeUser = (user) => ({
  ...user,
  name: user.fullName ?? user.name ?? '',   // normalize fullName → name
  friends: user.friends ?? [],
  friendRequestsSent: user.friendRequestsSent ?? [],
  friendRequestsReceived: user.friendRequestsReceived ?? [],
  interests: user.interests ?? [],
  notifications: user.notifications ?? [],
});

export const getUserById = async (userId) => {
  const response = await fetch(`${BASE_API_URL}/${userId}`, {
    method: 'GET',
    headers: getAuthHeaders()
  });
  if (!response.ok) throw new Error('Failed to fetch user data.');
  const data = await response.json();
  return normalizeUser(data);
};
 

/**
 * Fetches all users from the database.
 * @returns {Promise<object[]>} An array of user objects.
 */
export const getAllUsers = async () => {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error('Failed to fetch users.');
    }
    return await response.json();
};

/**
 * Updates the interests for a given user.
 * @param {string} userId - The ID of the user to update.
 * @param {string[]} interests - The array of selected interests.
 * @returns {Promise<object>} The updated user object.
 */
export const updateUserInterests = async (userId, interests) => {
    const response = await fetch(`${API_URL}/${userId}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ interests }),
    });

    if (!response.ok) {
        throw new Error('Failed to update user interests.');
    }

    return await response.json();
};

/**
 * Searches for users by name.
 * @param {string} query - The search term.
 * @returns {Promise<object[]>} An array of user objects.
 */
export const searchUsers = async (query) => {
    const response = await fetch(API_URL); // Get all users
    if (!response.ok) {
        throw new Error('Failed to fetch users for search.');
    }
    const allUsers = await response.json();

    const lowercasedQuery = query.toLowerCase();

    // Filter users on the client-side for accurate matching
    const filteredUsers = allUsers.filter(user =>
        user.name.toLowerCase().includes(lowercasedQuery)
    );

    return filteredUsers;
};

/**
 * Fetches multiple users by their IDs.
 * @param {string[]} userIds - An array of user IDs to fetch.
 * @returns {Promise<object[]>} An array of user objects.
 */
export const getUsersByIds = async (userIds) => {
    if (userIds.length === 0) return [];
    // Creates a query string like: ?id=1&id=2&id=3
    const query = userIds.map(id => `id=${id}`).join('&');
    const response = await fetch(`${API_URL}?${query}`);
    if (!response.ok) {
        throw new Error('Failed to fetch users data.');
    }
    return await response.json();
};

/**
 * Deletes a user and all of their pins.
 * @param {string} userId - The ID of the user to delete.
 */
export const deleteUserById = async (userId) => {
    // 1. Delete all pins by the user
    const pinsResponse = await fetch(`http://localhost:4000/pins?authorId=${userId}`);
    if (pinsResponse.ok) {
        const pinsToDelete = await pinsResponse.json();
        const deletePinPromises = pinsToDelete.map(pin =>
            fetch(`http://localhost:4000/pins/${pin.id}`, { method: 'DELETE' })
        );
        await Promise.all(deletePinPromises);
    }

    // 2. Delete the user
    const userResponse = await fetch(`${API_URL}/${userId}`, {
        method: 'DELETE',
    });

    if (!userResponse.ok) {
        throw new Error('Failed to delete the user.');
    }
};