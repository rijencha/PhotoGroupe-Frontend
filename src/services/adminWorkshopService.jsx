const BASE_URL = "http://localhost:8080/api";

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
});

const handleResponse = async (res) => {
    if (!res.ok) {
        let message = `Request failed (${res.status})`;
        try {
            const errBody = await res.json();
            message = errBody.message || errBody.error || message;
        } catch {}
        throw new Error(message);
    }
    if (res.status === 204) return null;
    return res.json();
};

// ── Admin: list all workshops, paginated ──────────────────────────────
export const adminGetWorkshops = (page = 0, size = 12, sort = 'workshopDate') => {
    const params = new URLSearchParams({ page, size, sort });
    return fetch(`${BASE_URL}/admin/workshops?${params.toString()}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    }).then(handleResponse);
};

// ── Admin: get single workshop detail ──────────────────────────────────
export const adminGetWorkshopById = (workshopId) =>
    fetch(`${BASE_URL}/admin/workshops/${workshopId}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    }).then(handleResponse);

// ── Admin: update workshop status ──────────────────────────────────────
export const adminUpdateWorkshopStatus = (workshopId, status) => {
    const params = new URLSearchParams({ status });
    return fetch(`${BASE_URL}/admin/workshops/${workshopId}/status?${params.toString()}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
    }).then(handleResponse);
};

// ── Admin: delete workshop ──────────────────────────────────────────────
export const adminDeleteWorkshop = (workshopId) =>
    fetch(`${BASE_URL}/admin/workshops/${workshopId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
    }).then(handleResponse);

// ── Admin: get participants for a workshop ──────────────────────────────
export const adminGetWorkshopParticipants = (workshopId) =>
    fetch(`${BASE_URL}/admin/workshops/${workshopId}/participants`, {
        method: 'GET',
        headers: getAuthHeaders(),
    }).then(handleResponse);