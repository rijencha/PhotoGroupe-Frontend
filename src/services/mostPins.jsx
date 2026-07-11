const API_URL = 'http://localhost:8080/api/users';

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`
});

const fetchUserPins = async (userId, type, limit = 10) => {
    const res = await fetch(`${API_URL}/pins/users/${userId}/${type}?limit=${limit}`, {
        headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error(`Failed to fetch ${type} pins`);
    return res.json();
};

export const mostPinsService = {
    getMostSavedById:      (userId, limit) => fetchUserPins(userId, 'most-saved', limit),
    getMostSharedById:     (userId, limit) => fetchUserPins(userId, 'most-shared', limit),
    getMostDownloadedById: (userId, limit) => fetchUserPins(userId, 'most-downloaded', limit),
    getMostViewedById:     (userId, limit) => fetchUserPins(userId, 'most-viewed', limit),

    getTrendingSaved:      (limit) => fetchTrendingPins('saved', limit),
    getTrendingShared:     (limit) => fetchTrendingPins('shared', limit),
    getTrendingDownloaded: (limit) => fetchTrendingPins('downloaded', limit),
    getTrendingViewed:     (limit) => fetchTrendingPins('viewed', limit),
};
