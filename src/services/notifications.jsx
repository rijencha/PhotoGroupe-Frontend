const API_URL = 'http://localhost:8080/api/users';

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`
});

export const getAllNotifications = async () => {
    const response = await fetch(`${API_URL}/notification`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch notifications.');
    return await response.json();
};

export const getUnreadNotificationCount = async () => {
    const response = await fetch(`${API_URL}/notification/unread-count`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch unread notification count.');
    return await response.json();
};

export const markNotificationAsRead = async (notificationId) => {
    const response = await fetch(`${API_URL}/notification/${notificationId}/read`, {
        method: 'PUT',
        headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error(`Failed to mark notification ${notificationId} as read.`);
    return await response.json();
};

export const markAllNotificationsAsRead = async () => {
    const response = await fetch(`${API_URL}/notification/read-all`, {
        method: 'PUT',
        headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to mark all notifications as read.');
    return await response.json();
};