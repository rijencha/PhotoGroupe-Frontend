const API_BASE = "http://localhost:8080/api/users/bids";

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`
});

const handleResponse = async (res) => {
    if (!res.ok) {
        let message = `Request failed (${res.status})`;
        try {
            const data = await res.json();
            message = data?.message || data?.error || message;
        } catch {
            // body wasn't JSON — keep the default message
        }
        throw new Error(message);
    }
    // 204 No Content responses (withdraw, admin reject) have no body
    if (res.status === 204) return null;
    return res.json();
};

// ── Photographer: submit a bid on an event request ──────────────────────
export const submitBid = async (eventId, bidData) => {
    const res = await fetch(`${API_BASE}/event/${eventId}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(bidData),
    });
    return handleResponse(res);
};

// ── Photographer: edit a pending bid ─────────────────────────────────────
export const editBid = async (bidId, bidData) => {
    const res = await fetch(`${API_BASE}/${bidId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(bidData),
    });
    return handleResponse(res);
};

// ── Photographer: withdraw a pending bid ─────────────────────────────────
export const withdrawBid = async (bidId) => {
    const res = await fetch(`${API_BASE}/${bidId}/withdraw`, {
        method: 'PUT',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

// ── Photographer: list my submitted bids ─────────────────────────────────
export const getMyBids = async () => {
    const res = await fetch(`${API_BASE}/my`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

// ── Photographer: total earnings from accepted bids ──────────────────────
export const getMyEarnings = async () => {
    const res = await fetch(`${API_BASE}/my/earnings`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res); // { total: number }
};

// ── Client: view all bids on one of their event requests ─────────────────
export const getBidsForEvent = async (eventId) => {
    const res = await fetch(`${API_BASE}/event/${eventId}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

export const getPublicBidsForEvent = async (eventId) => {
    const res = await fetch(`${API_BASE}/event/${eventId}/public`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

// ── Client: accept a bid (creates a confirmed booking) ────────────────────
export const acceptBid = async (bidId) => {
    const res = await fetch(`${API_BASE}/${bidId}/accept`, {
        method: 'PUT',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

// ── Client: reject a single bid ──────────────────────────────────────────
export const rejectBid = async (bidId) => {
    const res = await fetch(`${API_BASE}/${bidId}/reject`, {
        method: 'PUT',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

// ── Admin: force-reject a bid ─────────────────────────────────────────────
export const adminRejectBid = async (bidId) => {
    const res = await fetch(`${API_BASE}/admin/${bidId}/reject`, {
        method: 'PUT',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

// ── Admin: view all bids on an event, including withdrawn/rejected ───────
export const getAllBidsForEventAdmin = async (eventId) => {
    const res = await fetch(`${API_BASE}/admin/event/${eventId}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};