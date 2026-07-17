const API_BASE = "http://localhost:8080/api/users";

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`
});

const handleResponse = async (res) => {
    if (res.status === 204) return null;
    if (!res.ok) {
        let message = `Request failed (${res.status})`;
        try {
            const body = await res.json();
            message = body.message || message;
        } catch { /* not JSON */ }
        throw new Error(message);
    }
    return res.json();
};

/** All categories with the current user's weight/level on each. */
export const getCategoryPreferences = async () => {
    const res = await fetch(`${API_BASE}/category-preferences`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

export const seeLessOfCategory = async (categoryId) => {
    const res = await fetch(`${API_BASE}/category-preferences/${categoryId}/see-less`, {
        method: 'POST',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

export const seeMoreOfCategory = async (categoryId) => {
    const res = await fetch(`${API_BASE}/category-preferences/${categoryId}/see-more`, {
        method: 'POST',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

export const addCategoryInterest = async (categoryId) => {
    const res = await fetch(`${API_BASE}/category-preferences/${categoryId}/interest`, {
        method: 'POST',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

export const resetCategoryPreference = async (categoryId) => {
    const res = await fetch(`${API_BASE}/category-preferences/${categoryId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};