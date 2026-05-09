const API_URL = 'http://localhost:4000/pins';

/**
 * Creates a new pin. Now includes an empty likedBy array.
 */
export const createPin = async (pinData) => {
    const newPin = {
        ...pinData,
        createdAt: new Date().toISOString(),
        comments: [],
        likes: 0,
        likedBy: [], // Array to store IDs of users who liked the pin
    };
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPin),
    });
    if (!response.ok) throw new Error('Failed to create pin.');
    return await response.json();
};

/**
 * Toggles a like on a pin for a specific user.
 * This function now handles both liking and unliking.
 * @param {number} pinId - The ID of the pin.
 * @param {number} userId - The ID of the current user.
 * @returns {Promise<object>} The updated pin object.
 */
export const toggleLikeOnPin = async (pinId, userId) => {
    // 1. Get the current pin data
    const pin = await getPinById(pinId);
    
    const likedBy = pin.likedBy || [];
    const userIndex = likedBy.indexOf(userId);

    let updatedLikes;
    let updatedLikedBy;

    // 2. Check if the user has already liked the pin
    if (userIndex > -1) {
        // User has liked, so unlike it
        updatedLikedBy = likedBy.filter(id => id !== userId);
        updatedLikes = pin.likes - 1;
    } else {
        // User has not liked, so like it
        updatedLikedBy = [...likedBy, userId];
        updatedLikes = pin.likes + 1;
    }

    // 3. Send the update to the server
    const response = await fetch(`${API_URL}/${pinId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ likes: updatedLikes, likedBy: updatedLikedBy }),
    });

    if (!response.ok) throw new Error('Failed to update like status.');
    return await response.json();
};

/**
 * Adds a comment to a pin. Now includes the author's ID.
 */
export const addCommentToPin = async (pinId, existingComments, commentData) => {
    const newComment = {
        ...commentData,
        id: Date.now(),
        createdAt: new Date().toISOString(),
    };
    const updatedComments = [...existingComments, newComment];
    const response = await fetch(`${API_URL}/${pinId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comments: updatedComments }),
    });
    if (!response.ok) throw new Error('Failed to add comment.');
    return await response.json();
};

/**
 * Updates an existing comment on a pin.
 * @param {number} pinId - The ID of the pin.
 * @param {number} commentId - The ID of the comment to update.
 * @param {string} newText - The new text for the comment.
 * @returns {Promise<object>} The updated pin object.
 */
export const updateCommentOnPin = async (pinId, commentId, newText) => {
    const pin = await getPinById(pinId);
    const updatedComments = pin.comments.map(comment => {
        if (comment.id === commentId) {
            return { ...comment, text: newText };
        }
        return comment;
    });
    const response = await fetch(`${API_URL}/${pinId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comments: updatedComments }),
    });
    if (!response.ok) throw new Error('Failed to update comment.');
    return await response.json();
};

/**
 * Updates the details of a pin.
 * @param {number} pinId - The ID of the pin to update.
 * @param {object} updatedData - The data to update (e.g., { title, description, interest }).
 * @returns {Promise<object>} The updated pin object.
 */
export const updatePin = async (pinId, updatedData) => {
    const response = await fetch(`${API_URL}/${pinId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
    });
    if (!response.ok) throw new Error('Failed to update pin.');
    return await response.json();
};

/**
 * Deletes a pin by its ID.
 * @param {number} pinId - The ID of the pin to delete.
 * @returns {Promise<void>}
 */
export const deletePinById = async (pinId) => {
    const response = await fetch(`${API_URL}/${pinId}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        throw new Error('Failed to delete pin.');
    }
};

/**
 * Searches for pins by text query or category.
 * @param {object} params - The search parameters.
 * @param {string} [params.query] - The text search query.
 * @param {string} [params.category] - The category to filter by.
 * @returns {Promise<object[]>} An array of pin objects.
 */
export const searchPins = async ({ query, category }) => {
    let url = new URL(API_URL);
    // If a category is specified, filter by interest on the server.
    if (category) {
        url.searchParams.append('interest', category);
    }

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error('Failed to fetch pins for search.');
    }
    let pins = await response.json();

    // If a text query is also specified, filter the results further on the client side.
    if (query) {
        const lowercasedQuery = query.toLowerCase();
        pins = pins.filter(pin => {
            const titleMatch = pin.title?.toLowerCase().includes(lowercasedQuery);
            const descriptionMatch = pin.description?.toLowerCase().includes(lowercasedQuery);
            return titleMatch || descriptionMatch;
        });
    }

    // Sort by creation date descending
    pins.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return pins;
};

// --- Unchanged Functions ---
export const getAllPins = async () => {
    const response = await fetch(`${API_URL}?_sort=createdAt&_order=desc`);
    if (!response.ok) throw new Error('Failed to fetch pins.');
    return await response.json();
};

export const getPinById = async (pinId) => {
    const response = await fetch(`${API_URL}/${pinId}`);
    if (!response.ok) throw new Error('Failed to fetch pin details.');
    return await response.json();
};

/**
 * Gets pins with the same interest, excluding the current pin.
 * This version ONLY returns pins with a matching interest tag.
 */
export const getRelatedPins = async (interest, currentPinId) => {
    // If for some reason there's no interest tag, return no related pins.
    if (!interest) {
        return [];
    }

    // Fetch pins that have the same interest but not the same ID.
    // We limit it to 10 results for a clean look.
    const response = await fetch(`${API_URL}?interest=${interest}&id_ne=${currentPinId}&_limit=10`);

    if (!response.ok) {
        // Log the error for debugging but return an empty array so the UI doesn't break.
        console.error('Failed to fetch related pins.');
        return [];
    }

    return await response.json();
};

/**
 * Gets all pins created by a specific author.
 * @param {number} authorId - The ID of the author.
 * @returns {Promise<object[]>} An array of pin objects.
 */
export const getPinsByAuthorId = async (authorId) => {
    const response = await fetch(`${API_URL}?authorId=${authorId}&_sort=createdAt&_order=desc`);
    if (!response.ok) {
        throw new Error('Failed to fetch user pins.');
    }
    return await response.json();
};

/**
 * Deletes ALL pins (Admin only)
 * @returns {Promise<void>}
 */
export const deleteAllPins = async () => {
    // First get all pins
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error('Failed to fetch pins.');
    }

    const pins = await response.json();

    // Delete all pins one by one
    await Promise.all(
        pins.map(pin =>
            fetch(`${API_URL}/${pin.id}`, {
                method: 'DELETE',
            })
        )
    );
};