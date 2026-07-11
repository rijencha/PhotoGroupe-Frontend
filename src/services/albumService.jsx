const API_BASE = "http://localhost:8080/api/users/albums";

const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("AUTH_TOKEN")}`,
});

// For multipart/form-data requests, don't set Content-Type manually
// (the browser sets the correct boundary automatically)
const getAuthHeadersMultipart = () => ({
  Authorization: `Bearer ${localStorage.getItem("AUTH_TOKEN")}`,
});

// Generic response handler
const handleResponse = async (res) => {
  if (!res.ok) {
    let errorMessage = `Request failed with status ${res.status}`;
    try {
      const errorData = await res.json();
      errorMessage = errorData.message || errorMessage;
    } catch (_) {
      // response had no JSON body
    }
    throw new Error(errorMessage);
  }
  // Handle empty responses (e.g. 204 No Content on delete)
  const contentType = res.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return res.json();
  }
  return null;
};

/**
 * Create a new album
 * POST /api/users/albums
 * @param {{title: string, description: string, visibility: string, coverImage?: File}} albumData
 */
export const createAlbum = async ({ title, description, visibility, coverImage }) => {
  const formData = new FormData();
  formData.append("title", title);
  formData.append("description", description);
  formData.append("visibility", visibility);
  if (coverImage) {
    formData.append("coverImage", coverImage);
  }

  const res = await fetch(`${API_BASE}`, {
    method: "POST",
    headers: getAuthHeadersMultipart(),
    body: formData,
  });
  return handleResponse(res);
};

/**
 * Update an existing album
 * PUT /api/users/albums/{albumId}
 * @param {number|string} albumId
 * @param {{title?: string, description?: string, visibility?: string, coverImage?: File}} albumData
 */
export const updateAlbum = async (albumId, { title, description, visibility, coverImage }) => {
  const formData = new FormData();
  if (title !== undefined) formData.append("title", title);
  if (description !== undefined) formData.append("description", description);
  if (visibility !== undefined) formData.append("visibility", visibility);
  if (coverImage) formData.append("coverImage", coverImage);

  const res = await fetch(`${API_BASE}/${albumId}`, {
    method: "PUT",
    headers: getAuthHeadersMultipart(),
    body: formData,
  });
  return handleResponse(res);
};

/**
 * Get album details by ID
 * GET /api/users/albums/{albumId}
 */
export const getAlbumById = async (albumId) => {
  const res = await fetch(`${API_BASE}/${albumId}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

/**
 * Get all albums owned by a user (paginated)
 * GET /api/users/albums/user/{userId}?page=0&size=12
 */
export const getAllOwnAlbums = async (userId, page = 0, size = 12) => {
  const res = await fetch(`${API_BASE}/user/${userId}?page=${page}&size=${size}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

/**
 * Delete an album
 * DELETE /api/users/albums/{albumId}
 */
export const deleteAlbum = async (albumId) => {
  const res = await fetch(`${API_BASE}/${albumId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

/**
 * Add existing pins to an album (by pin IDs)
 * POST /api/users/albums/{albumId}/pins
 * @param {number|string} albumId
 * @param {Array<number|string>} pinIds
 */
export const addPinsToAlbum = async (albumId, pinIds) => {
  const res = await fetch(`${API_BASE}/${albumId}/pins`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify( pinIds ),
  });
  return handleResponse(res);
};

/**
 * Upload one or more images directly as new pins into an album
 * POST /api/users/albums/{albumId}/pins/upload
 * @param {number|string} albumId
 * @param {File|File[]} files - one file or an array of files
 * @param {{title?: string, description?: string}} [extra]
 */
export const addPinToAlbumByUpload = async (albumId, files, extra = {}) => {
  const formData = new FormData();
  const fileArray = Array.isArray(files) ? files : [files];
  fileArray.forEach((file) => formData.append("images", file)); // matches List<MultipartFile> images
  if (extra.title !== undefined) formData.append("title", extra.title);
  if (extra.description !== undefined) formData.append("description", extra.description);

  const res = await fetch(`${API_BASE}/${albumId}/pins/upload`, {
    method: "POST",
    headers: getAuthHeadersMultipart(),
    body: formData,
  });
  return handleResponse(res);
};

/**
 * Remove a pin from an album
 * DELETE /api/users/albums/{albumId}/pins/{pinId}
 */
export const removePinFromAlbum = async (albumId, pinId) => {
  const res = await fetch(`${API_BASE}/${albumId}/pins/${pinId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

/**
 * Get pins belonging to an album (paginated)
 * GET /api/users/albums/{albumId}/pins?page=0&size=20
 */
export const getAlbumPins = async (albumId, page = 0, size = 20) => {
  const res = await fetch(`${API_BASE}/${albumId}/pins?page=${page}&size=${size}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

/**
 * Get all public albums (paginated)
 * GET /api/users/albums/public?page=0&size=12
 */
export const getPublicAlbums = async (page = 0, size = 12) => {
  const res = await fetch(`${API_BASE}/public?page=${page}&size=${size}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};

// albumService.js
export const downloadAlbum = async (albumId) => {
  const res = await fetch(`${API_BASE}/${albumId}/download`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Download failed with status ${res.status}`);
  }
  return res.blob();
};

export default {
  createAlbum,
  updateAlbum,
  getAlbumById,
  getAllOwnAlbums,
  deleteAlbum,
  addPinsToAlbum,
  addPinToAlbumByUpload,
  removePinFromAlbum,
  getAlbumPins,
  getPublicAlbums,
  downloadAlbum,
};