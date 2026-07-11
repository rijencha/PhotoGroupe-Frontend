const API_BASE = "http://localhost:8080/api/users";

const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("AUTH_TOKEN")}`,
});

async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `Request failed (${response.status})`);
  }
  return response.json();
}

// ═══════════════════════════════════════════════════════════════
// PHOTOGRAPHER PACKAGE TEMPLATES
// /api/users/photographer-packages
// Role: PHOTOGRAPHER only (except byPhotographer which is public)
// ═══════════════════════════════════════════════════════════════

/**
 * Create a new package template.
 * @param {{ name: string, price: number, packageType: "CUSTOM"|"PREMIUM", description: string, deliveryDays: number }} data
 */
export const createPackageTemplate = async (data) => {
  const res = await fetch(`${API_BASE}/photographer-packages`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      name: data.name,
      price: Number(data.price),
      packageType: data.packageType,
      description: data.description,
      deliveryDays: Number(data.deliveryDays),
    }),
  });
  return handleResponse(res);
};

/**
 * Update an existing package template.
 * @param {number|string} templateId
 * @param {{ name: string, price: number, packageType: "CUSTOM"|"PREMIUM", description: string, deliveryDays: number }} data
 */
export const updatePackageTemplate = async (templateId, data) => {
  const res = await fetch(`${API_BASE}/photographer-packages/${templateId}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      name: data.name,
      price: Number(data.price),
      packageType: data.packageType,
      description: data.description,
      deliveryDays: Number(data.deliveryDays),
    }),
  });
  return handleResponse(res);
};

/**
 * Delete a package template.
 * @param {number|string} templateId
 */
export const deletePackageTemplate = async (templateId) => {
  const res = await fetch(`${API_BASE}/photographer-packages/${templateId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

/**
 * Get authenticated photographer's own templates.
 * @returns {Promise<Object[]>}
 */
export const getMyPackageTemplates = async () => {
  const res = await fetch(`${API_BASE}/photographer-packages/my`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

/**
 * Get a photographer's templates by their ID (public — for clients browsing).
 * @param {number|string} photographerId
 * @returns {Promise<Object[]>}
 */
export const getTemplatesByPhotographer = async (photographerId) => {
  const res = await fetch(`${API_BASE}/photographer-packages/photographer/${photographerId}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

// ═══════════════════════════════════════════════════════════════
// BOOKING PACKAGE NEGOTIATION
// /api/users/packages
// Both photographer and client actions
// ═══════════════════════════════════════════════════════════════

/**
 * Photographer sends a package template to a client within a booking.
 * @param {{ bookingId: number, templateId: number }} data
 * @returns {Promise<Object>} PackageResponse
 */
export const sendPackage = async (data) => {
  const res = await fetch(`${API_BASE}/packages`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      bookingId: data.bookingId,
      templateId: data.templateId,
    }),
  });
  return handleResponse(res);
};

/**
 * Photographer withdraws a sent package (only if SENT or REJECTED).
 * @param {number|string} packageId
 */
export const deletePackage = async (packageId) => {
  const res = await fetch(`${API_BASE}/packages/${packageId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

/**
 * Client accepts a package (SENT or COUNTERED state).
 * @param {number|string} packageId
 * @returns {Promise<Object>} PackageResponse
 */
export const acceptPackage = async (packageId) => {
  const res = await fetch(`${API_BASE}/packages/${packageId}/accept`, {
    method: "PATCH",
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

/**
 * Client rejects a package.
 * @param {number|string} packageId
 * @returns {Promise<Object>} PackageResponse
 */
export const rejectPackage = async (packageId) => {
  const res = await fetch(`${API_BASE}/packages/${packageId}/reject`, {
    method: "PATCH",
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

/**
 * Client sends a counter offer (CUSTOM packages only).
 * @param {number|string} packageId
 * @param {number} counterPrice
 * @returns {Promise<Object>} PackageResponse
 */
export const counterOffer = async (packageId, counterPrice) => {
  const res = await fetch(
    `${API_BASE}/packages/${packageId}/counter?counterPrice=${counterPrice}`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );
  return handleResponse(res);
};

/**
 * Photographer accepts the client's counter offer.
 * @param {number|string} packageId
 * @returns {Promise<Object>} PackageResponse
 */
export const acceptCounter = async (packageId) => {
  const res = await fetch(`${API_BASE}/packages/${packageId}/accept-counter`, {
    method: "PATCH",
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

/**
 * Photographer sends a revised offer back to the client (re-counter).
 * @param {number|string} packageId
 * @param {number} newPrice
 * @returns {Promise<Object>} PackageResponse
 */
export const reCounter = async (packageId, newPrice) => {
  const res = await fetch(
    `${API_BASE}/packages/${packageId}/re-counter?newPrice=${newPrice}`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );
  return handleResponse(res);
};

/**
 * Get the latest package for a booking.
 * @param {number|string} bookingId
 * @returns {Promise<Object>} PackageResponse
 */
export const getPackageByBooking = async (bookingId) => {
  const res = await fetch(`${API_BASE}/packages/booking/${bookingId}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};