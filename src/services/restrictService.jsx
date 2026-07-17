const API_BASE = "http://localhost:8080/api/users";

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`
});

// ─── Shared response handler ───────────────────────────────────────────────

const handleResponse = async (res) => {
    if (res.status === 204) return null; // noContent() endpoints — nothing to parse

    if (!res.ok) {
        let message = `Request failed (${res.status})`;
        try {
            const body = await res.json();
            message = body.message || message;
        } catch {
            // response wasn't JSON — keep default message
        }
        throw new Error(message);
    }

    return res.json();
};

// ─── Restriction types / scopes (mirror backend enums) ─────────────────────

export const RESTRICTION_TYPES = {
    CHAT: 'CHAT',
    COMMENT: 'COMMENT',
    TAG: 'TAG',
    BOOKING: 'BOOKING',
};

export const FEED_EXCLUSION_SCOPES = {
    PIN: 'PIN',
    USER: 'USER',
    CATEGORY: 'CATEGORY',
    WORKSHOP: 'WORKSHOP',
};

// ─── User Restrictions (chat / comment / tag / booking blocking) ───────────

/**
 * Restrict `targetUserId` from performing `type` toward the current user.
 * Silent — the target is never notified.
 */
export const restrictUser = async (targetUserId, type) => {
    const res = await fetch(`${API_BASE}/restriction`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ targetUserId, type }),
    });
    return handleResponse(res);
};

/** Lift a previously applied restriction. */
export const unrestrictUser = async (targetUserId, type) => {
    const params = new URLSearchParams({ targetUserId, type });
    const res = await fetch(`${API_BASE}/restriction?${params}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

/** All restrictions the current user has placed on others. */
export const getMyRestrictions = async () => {
    const res = await fetch(`${API_BASE}/restriction/mine`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

/**
 * Which restriction types the current user has on one specific person.
 * Returns { targetUserId, restrictedTypes: [...] } — use to render toggle
 * states on that person's profile.
 */
export const getRestrictionsOn = async (targetUserId) => {
    const res = await fetch(`${API_BASE}/restriction/on/${targetUserId}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

// ─── Feed Exclusions ("not interested" — pin / user / category / workshop) ─

/**
 * Mark something as "not interested". Pass exactly the field matching `scope`:
 *   excludeFromFeed({ scope: 'PIN', pinId })
 *   excludeFromFeed({ scope: 'USER', excludedUserId })
 *   excludeFromFeed({ scope: 'CATEGORY', categoryId })
 *   excludeFromFeed({ scope: 'WORKSHOP', workshopId })
 */
export const excludeFromFeed = async ({ scope, pinId, excludedUserId, categoryId, workshopId }) => {
    const res = await fetch(`${API_BASE}/feed-exclusions`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ scope, pinId, excludedUserId, categoryId, workshopId }),
    });
    return handleResponse(res);
};

/** Undo a "not interested" mark. `targetId` is the pinId / excludedUserId / categoryId / workshopId depending on scope. */
export const undoFeedExclusion = async (scope, targetId) => {
    const params = new URLSearchParams({ scope, targetId });
    const res = await fetch(`${API_BASE}/feed-exclusions?${params}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

/** All "not interested" marks the current user has set. */
export const getMyFeedExclusions = async () => {
    const res = await fetch(`${API_BASE}/feed-exclusions/mine`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    return handleResponse(res);
};

// ─── Convenience wrappers ────────────────────────────────────────────────

export const excludePin = (pinId) => excludeFromFeed({ scope: FEED_EXCLUSION_SCOPES.PIN, pinId });
export const excludeUser = (excludedUserId) => excludeFromFeed({ scope: FEED_EXCLUSION_SCOPES.USER, excludedUserId });
export const excludeCategory = (categoryId) => excludeFromFeed({ scope: FEED_EXCLUSION_SCOPES.CATEGORY, categoryId });
export const excludeWorkshop = (workshopId) => excludeFromFeed({ scope: FEED_EXCLUSION_SCOPES.WORKSHOP, workshopId });