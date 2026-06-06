const API_URL = 'http://localhost:8080/api/users';

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`
});

export const followUser = async (userId) => {
    const response = await fetch(`${API_URL}/follows/${userId}/follow`, {
        method: 'POST',
        headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to follow user.');
    return await response.json();
};

export const unfollowUser = async (userId) => {
    const response = await fetch(`${API_URL}/follows/${userId}/follow`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to unfollow user.');
    return await response.json();
};

export const getFollowersList = async (userId, page = 0, size = 20) => {
    const response = await fetch(`${API_URL}/follows/${userId}/followers?page=${page}&size=${size}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch followers list.');
    return await response.json();
};

export const getFollowingList = async (userId, page = 0, size = 20) => {
    const response = await fetch(`${API_URL}/follows/${userId}/following?page=${page}&size=${size}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch following list.');
    return await response.json();
};

export const getFollowStats = async (userId) => {
    const response = await fetch(`${API_URL}/follows/${userId}/follow-stats`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch follow stats.');
    return await response.json();
};

export const getIsFollowing = async (userId) => {
    const response = await fetch(`${API_URL}/follows/${userId}/is-following`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch following stats.');
    return await response.json();
};

// http://localhost:8080/api/users/follows/2/is-following