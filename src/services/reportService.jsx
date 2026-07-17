const API_BASE = "http://localhost:8080/api/users/reports";

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`
});

// ─── User: file a report ───────────────────────────────────────────────

export const createReport = (reportedUserId, { reason, message, contextType, contextId }) =>
    fetch(`${API_BASE}/${reportedUserId}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ reason, message, contextType, contextId })
    }).then(r => r.json());

// ─── Admin: view reports ───────────────────────────────────────────────

export const getAllReports = () =>
    fetch(`${API_BASE}`, {
        headers: getAuthHeaders()
    }).then(r => r.json());

export const getPendingReports = () =>
    fetch(`${API_BASE}/pending`, {
        headers: getAuthHeaders()
    }).then(r => r.json());

export const getReportsByUser = (userId) =>
    fetch(`${API_BASE}/user/${userId}`, {
        headers: getAuthHeaders()
    }).then(r => r.json());

// ─── Admin: act on report ───────────────────────────────────────────────

export const suspendFromReport = (reportId) =>
    fetch(`${API_BASE}/${reportId}/suspend`, {
        method: 'PUT',
        headers: getAuthHeaders()
    }).then(r => r.json());

export const dismissReport = (reportId) =>
    fetch(`${API_BASE}/${reportId}/dismiss`, {
        method: 'PUT',
        headers: getAuthHeaders()
    }).then(r => r.json());