const API_BASE = "http://localhost:8080/api/users/events";

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`
});

// ── Client ────────────────────────────────────────────────────────────────────

export const createEvent = async (data) => {
    const res = await fetch(`${API_BASE}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
    });
    if (!res.ok) throw await res.json();
    return res.json();
};

export const getMyEvents = async ({ page = 0, size = 10, sort = 'id,desc' } = {}) => {
    const res = await fetch(
        `${API_BASE}/my?page=${page}&size=${size}&sort=${sort}`,
        { headers: getAuthHeaders() }
    );
    if (!res.ok) throw await res.json();
    return res.json();  // Page<EventRequestResponse>
};

export const cancelEvent = async (eventId) => {
    const res = await fetch(`${API_BASE}/${eventId}/cancel`, {
        method: 'PUT',
        headers: getAuthHeaders(),
    });
    if (!res.ok) throw await res.json();
    return res.json();
};

// ── Photographer ──────────────────────────────────────────────────────────────

export const getOpenEvents = async ({ page = 0, size = 10, sort = 'id,desc' } = {}) => {
    const res = await fetch(
        `${API_BASE}/open?page=${page}&size=${size}&sort=${sort}`,
        { headers: getAuthHeaders() }
    );
    if (!res.ok) throw await res.json();
    return res.json();  // Page<EventRequestResponse>
};

// type = "WEDDING" (standard) or "wildlife" (custom) — backend handles both
export const getOpenEventsByType = async (type, { page = 0, size = 10 } = {}) => {
    const res = await fetch(
        `${API_BASE}/open/type?type=${encodeURIComponent(type)}&page=${page}&size=${size}`,
        { headers: getAuthHeaders() }
    );
    if (!res.ok) throw await res.json();
    return res.json();
};

// ── Event types (for dropdowns) ───────────────────────────────────────────────

export const getEventTypes = async () => {
    const res = await fetch(`${API_BASE}/types`, { headers: getAuthHeaders() });
    if (!res.ok) throw await res.json();
    return res.json();  // { standard, custom, all }
};

export const getEventDetail = async (eventId) => {
    const res = await fetch(`${API_BASE}/${eventId}`, {
        headers: getAuthHeaders(),
    });
    if (!res.ok) throw await res.json();
    return res.json();  // EventRequestResponse
};
// ── Admin ─────────────────────────────────────────────────────────────────────

export const getAllEvents = async ({ page = 0, size = 10, sort = 'id,desc' } = {}) => {
    const res = await fetch(
        `${API_BASE}/admin/all?page=${page}&size=${size}&sort=${sort}`,
        { headers: getAuthHeaders() }
    );
    if (!res.ok) throw await res.json();
    return res.json();
};

export const adminCancelEvent = async (eventId) => {
    const res = await fetch(`${API_BASE}/admin/${eventId}/cancel`, {
        method: 'PUT',
        headers: getAuthHeaders(),
    });
    if (!res.ok) throw await res.json();
    return res.ok;
};

// ── Helpers ───────────────────────────────────────────────────────────────────

// Builds the correct DTO for createEvent:
// picks from the /types dropdown — standard enum goes to eventType, custom goes to customEventType
export const buildEventPayload = (formData, eventTypes) => {
    const { type, ...rest } = formData;
    const isStandard = eventTypes.standard.includes(type);  // e.g. "WEDDING"
    return {
        ...rest,
        eventType: isStandard ? type : null,
        customEventType: isStandard ? null : type,
    };
};