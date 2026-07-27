const API_URL = 'http://localhost:8080/api/users/pins';

const getAuthHeaders = () => {
  const token = localStorage.getItem('AUTH_TOKEN');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};


// export const getAllPins = async (page = 0, size = 20, categoryName = null) => {
//     const url = (categoryName && categoryName !== 'For You')
//         ? `${API_URL}/category/name?name=${encodeURIComponent(categoryName)}&page=${page}&size=${size}`
//         : `${API_URL}?page=${page}&size=${size}`;

//     const response = await fetch(url, {
//         method: 'GET',
//         headers: getAuthHeaders(),
//     });
//     if (!response.ok) throw new Error('Failed to fetch pins.');
//     const data = await response.json();
//     return Array.isArray(data) ? data : (data.content ?? []);
// };

export const getAllPins = async (page = 0, size = 20, categoryName = null, excludeIds = []) => {
    const params = new URLSearchParams({ page, size });
    if (excludeIds.length > 0) params.set('excludeIds', excludeIds.join(','));

    const url = (categoryName && categoryName !== 'For You')
        ? `${API_URL}/category/name?name=${encodeURIComponent(categoryName)}&${params}`
        : `${API_URL}?${params}`;

    const response = await fetch(url, { method: 'GET', headers: getAuthHeaders() });
    if (!response.ok) throw new Error('Failed to fetch pins.');
    const data = await response.json();

    // Keep the Page shape so callers can see real pagination info
    if (Array.isArray(data)) return { content: data, last: true };
    return { content: data.content ?? [], last: data.last ?? (data.content?.length ?? 0) < size };
};

export const getPinById = async (pinId) => {
  const response = await fetch(`${API_URL}/${pinId}`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  if (!response.ok) throw new Error('Failed to fetch pin.');
  return await response.json();
};

export const getPinsByAuthorId = async (authorId, page = 0, size = 10) => {
  const response = await fetch(
    `${API_URL}/user/${authorId}?page=${page}&size=${size}`,
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  );
  if (!response.ok) throw new Error('Failed to fetch user pins.');
  const data = await response.json();
  return data.content ?? data;
};

// export const updatePin = async (pinId, updatedPin) => {
//   const response = await fetch(`${API_URL}/${pinId}`, {
//     method: 'PUT',
//     headers: getAuthHeaders(),
//     body: JSON.stringify(updatedPin),
//   });
//   if (!response.ok) throw new Error('Failed to update pin.');
//   return await response.json();
// };

export const updatePin = async (pinId, updatedPin) => {
  const formData = new FormData();
  
  if (updatedPin.title)       formData.append('title',        updatedPin.title);
  if (updatedPin.description) formData.append('description',  updatedPin.description);
  if (updatedPin.interest)    formData.append('categoryName', updatedPin.interest); // maps to categoryName
  if (updatedPin.image)       formData.append('image',        updatedPin.image);   // if you ever support image re-upload

  const response = await fetch(`${API_URL}/${pinId}`, {
    method: 'PUT',
    headers: {
      // ✅ NO Content-Type — browser sets multipart/form-data with boundary automatically
      'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
    },
    body: formData,
  });

  if (!response.ok) throw new Error('Failed to update pin.');
  return await response.json();
};

export const getPinsByCategory = async (name, page = 0, size = 20) => {
    const params = new URLSearchParams({ name, page, size });
    const response = await fetch(`${API_URL}/category/name?${params}`, {
        method: "GET",
        headers: getAuthHeaders(),
    });
 
    if (!response.ok) {
        throw new Error(`Failed to fetch pins: ${response.status} ${response.statusText}`);
    }
 
    const data = await response.json();
 
    // Spring Boot Page response
    if (Array.isArray(data.content)) {
        return {
            pins: data.content,
            totalPages: data.totalPages ?? 1,
            totalElements: data.totalElements ?? data.content.length,
        };
    }
 
    // Plain array fallback
    if (Array.isArray(data)) {
        return { pins: data, totalPages: 1, totalElements: data.length };
    }
 
    console.warn("Unexpected pins response shape:", data);
    return { pins: [], totalPages: 1, totalElements: 0 };
};

export const deletePin = async (pinId) => {
    const response = await fetch(`${API_URL}/${pinId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete pin.');
    }

    // If backend returns no content (204)
    if (response.status === 204) {
      return true;
    }

    // If backend returns deleted object (optional)
    try {
        return await response.json();
      } catch {
        return true;
    }
};

export const togglePinLike = async (pinId) => {
  const token = localStorage.getItem('JWT_TOKEN');
  const res = await fetch(`${API_URL}/${pinId}/like`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to toggle like');
  return res.json(); // expects { liked: boolean, likeCount: number }
};

export const addCommentToPin = async (pinId, text) => {
  const token = localStorage.getItem('JWT_TOKEN');
  const res = await fetch(`${API_URL}/${pinId}/comments`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error('Failed to post comment');
  return res.json();
};

export const getCommentsByPinId = async (pinId, page = 0, size = 20) => {
  const res = await fetch(`${API_URL}/${pinId}/comments?page=${page}&size=${size}`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch comments');
  const data = await res.json();
  // handles both Page<> response and plain array
  return Array.isArray(data) ? data : (data.content ?? []);
};

export const deleteCommentOnPin = async (pinId, commentId) => {
  const res = await fetch(`${API_URL}/${pinId}/comments/${commentId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to delete comment');
  return true;
};

// UPDATE comment  →  PUT /api/users/pins/comments/{commentId}
export const updateCommentOnPin = async (commentId, text) => {
  const res = await fetch(`${API_URL}/comments/${commentId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error('Failed to update comment');
  return res.json();
};

// LIKE comment  →  POST /api/users/pins/comments/{commentId}/like
export const toggleCommentLike = async (commentId) => {
  const res = await fetch(`${API_URL}/comments/${commentId}/like`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to toggle comment like');
  return res.json(); // expects { liked: boolean, likeCount: number }
};

// REPLY  →  POST /api/users/pins/{pinId}/comments/{commentId}/reply
export const replyToComment = async (pinId, commentId, text) => {
  const res = await fetch(`${API_URL}/${pinId}/comments/${commentId}/reply`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error('Failed to post reply');
  return res.json();
};

export const createPins = async (pinData) => {
  const formData = new FormData();
  formData.append('image',        pinData.image);          // File
  formData.append('title',        pinData.title);
  formData.append('description',  pinData.description ?? '');
  formData.append('tags',         pinData.tags ?? '');
  if (pinData.categoryId)   formData.append('categoryId',   pinData.categoryId);
  if (pinData.categorySlug) formData.append('categorySlug', pinData.categorySlug);
  if (pinData.categoryName) formData.append('categoryName', pinData.categoryName);

  const res = await fetch(`${API_URL}`, {
    method: 'POST',
    headers: {
      // NO Content-Type here — browser sets it automatically with boundary for multipart
      'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
    },
    body: formData,
  });
  if (!res.ok) throw new Error('Failed to create pin');
  return res.json();
};

export const toggleSavePin = async (pinId) => {
  const res = await fetch(`${API_URL}/${pinId}/save`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to toggle save');
  if (res.status === 204) return true;
  try { return await res.json(); } catch { return true; }
};

// GET /api/users/pins/saved?page=0&size=20
export const getSavedPins = async (page = 0, size = 20) => {
  const res = await fetch(`${API_URL}/saved?page=${page}&size=${size}`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch saved pins');
  const data = await res.json();
  return Array.isArray(data) ? data : (data.content ?? []);
};

// POST /api/users/pins/:pinId/share
export const sharePin = async (pinId) => {
  const res = await fetch(`${API_URL}/${pinId}/share`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to share pin');
  if (res.status === 204) return true;
  try { return await res.json(); } catch { return true; }
};

// GET /api/users/pins/:pinId/shares/count
export const getShareCount = async (pinId) => {
  const res = await fetch(`${API_URL}/${pinId}/shares/count`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch share count');
  const data = await res.json();
  // handles { count: 5 }, { shareCount: 5 }, or a bare number
  if (typeof data === 'number') return data;
  return data.count ?? data.shareCount ?? 0;
};

export const getTopPins = async (limit = 20) => {
  const res = await fetch(`${API_URL}/top-pins?limit=${limit}`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    throw new Error('Failed to fetch top pins');
  }

  return await res.json();
};

// GET /api/users/pins/user/{userId}/top?limit=6
export const getTopPinsByUser = async (userId, limit = 6) => {
  const res = await fetch(`${API_URL}/${userId}/top-pins?limit=${limit}`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch top pins for user');
  return await res.json(); // returns PinResponse[]
};

export const getRelatedPins = async (pinId) => {
  const res = await fetch(
    `${API_URL}/${pinId}/related`,
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  );

  if (!res.ok) throw new Error('Failed to fetch related pins');

  const data = await res.json();
  return data.content ?? [];
};

// POST /api/users/pins/:pinId/download
export const downloadPin = async (pinId) => {
  const res = await fetch(`${API_URL}/${pinId}/download`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to download pin');
  if (res.status === 204) return true;
  try { return await res.json(); } catch { return true; }
};