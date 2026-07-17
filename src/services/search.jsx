const API_URL = 'http://localhost:8080/api/search';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token'); // adjust key to match your auth storage
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/**
 * Global search across users, photographers, workshops, and pins.
 * @param {string} query - search term
 * @returns {Promise<Object>} GlobalSearchResponse
 */
export const globalSearch = async (query) => {
  const url = `${API_URL}?q=${encodeURIComponent(query)}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => null);
    throw new Error(`Search failed: ${response.status} ${errorBody ?? ''}`);
  }

  return response.json();
};

export default {
  globalSearch,
};