const API_BASE = "http://localhost:8080/api/users";

const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("AUTH_TOKEN")}`,
});

function buildPayload(bookingData) {
  const {
    photographerId,
    eventTitle,
    eventType,
    customEventType,
    eventDate,
    location,
    durationHours,
    price,
  } = bookingData;

  const base = {
    photographerId,
    eventTitle,
    eventDate,
    location,
    durationHours: Number(durationHours),
    price: Number(price),
  };

  // Prefer customEventType when both are present (defensive)
  if (customEventType) {
    return { ...base, customEventType };
  }

  return { ...base, eventType };
}

async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `Request failed (${response.status})`);
  }
  return response.json();
}

// ─── API Methods ─────────────────────────────────────────────

/**
 * Create a new booking.
 *
 * Standard event:  pass { eventType: "WEDDING", ... }
 * Custom event:    pass { customEventType: "WILDLIFE", ... }
 *
 * @param {Object} bookingData
 * @param {number}  bookingData.photographerId
 * @param {string}  bookingData.eventTitle
 * @param {string}  [bookingData.eventType]       - one of the enum values
 * @param {string}  [bookingData.customEventType] - free-form string (mutually exclusive with eventType)
 * @param {string}  bookingData.eventDate          - ISO datetime, e.g. "2026-10-29T10:00:00"
 * @param {string}  bookingData.location
 * @param {number}  bookingData.durationHours
 * @param {number}  bookingData.price
 * @returns {Promise<Object>} created booking
 */
export const createBooking = async (bookingData) => {
  const response = await fetch(`${API_BASE}/bookings`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(buildPayload(bookingData)),
  });
  return handleResponse(response);
};

/**
 * Confirm an existing booking (photographer action).
 * @param {number|string} bookingId
 * @returns {Promise<Object>} updated booking
 */
export const confirmBooking = async (bookingId) => {
  const response = await fetch(`${API_BASE}/bookings/${bookingId}/confirm`, {
    method: "PUT",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
};

/**
 * Reject an existing booking (photographer action).
 * @param {number|string} bookingId
 * @returns {Promise<Object>} updated booking
 */
export const rejectBooking = async (bookingId) => {
  const response = await fetch(`${API_BASE}/bookings/${bookingId}/reject`, {
    method: "PUT",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
};

/**
 * Cancel a booking (user action).
 * @param {number|string} bookingId
 * @returns {Promise<Object>} updated booking
 */
export const cancelBooking = async (bookingId) => {
  const response = await fetch(`${API_BASE}/bookings/${bookingId}/cancel`, {
    method: "PUT",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
};

/**
 * Fetch all bookings for the authenticated user.
 * @returns {Promise<Object[]>}
 */
export const getMyBookings = async () => {
  const response = await fetch(`${API_BASE}/bookings/my`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
};

/**
 * Fetch a single booking by ID.
 * @param {number|string} bookingId
 * @returns {Promise<Object>}
 */
export const getBookingById = async (bookingId) => {
  const response = await fetch(`${API_BASE}/bookings/${bookingId}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
};

export const getPhotographerBookings = async (page = 0, size = 10) => {
  const response = await fetch(`${API_BASE}/bookings/photographer?page=${page}&size=${size}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
};

export const completeBooking = async (bookingId) => {
  const response = await fetch(`${API_BASE}/bookings/${bookingId}/complete`, {
    method: "PUT",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
};

/**
 * Release payment for a booking (e.g. after completion).
 * @param {number|string} bookingId
 * @returns {Promise<Object>} updated booking
 */
export const releaseBookingPayment = async (bookingId) => {
  const response = await fetch(`${API_BASE}/bookings/${bookingId}/release-payment`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
};

/**
 * Admin: fetch all bookings, optionally filtered by status, paginated.
 * @param {Object} [options]
 * @param {string} [options.status]  - BookingStatus enum value (PENDING, CONFIRMED, COMPLETED, CANCELLED, REJECTED)
 * @param {number} [options.page=0]
 * @param {number} [options.size=10]
 * @returns {Promise<Object>} paginated booking list
 */
export const getAllBookingsAdmin = async ({ status, page = 0, size = 10 } = {}) => {
  const params = new URLSearchParams({ page, size });
  if (status) params.set("status", status);

  const response = await fetch(`${API_BASE}/bookings/admin/all?${params.toString()}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
};

/**
 * Admin: force cancel a booking, optionally penalizing client/photographer/both
 * with a temporary booking restriction.
 * @param {number|string} bookingId
 * @param {Object} [options]
 * @param {string} [options.reason]
 * @param {"CLIENT"|"PHOTOGRAPHER"|"BOTH"|"NONE"} [options.penalizeParty="NONE"]
 * @param {number} [options.penaltyDays=10]
 * @returns {Promise<Object>} updated booking
 */
export const adminForceCancelBooking = async (bookingId, { reason, penalizeParty, penaltyDays } = {}) => {
  const response = await fetch(`${API_BASE}/bookings/admin/${bookingId}/force-cancel`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ reason, penalizeParty, penaltyDays }),
  });
  return handleResponse(response);
};