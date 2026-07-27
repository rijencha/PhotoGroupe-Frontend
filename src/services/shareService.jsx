const API_URL = 'http://localhost:8080/api/users/share';

const getAuthHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
});

const handleResponse = async (res) => {
  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);
    throw new Error(errorBody?.message || `Request failed with status ${res.status}`);
  }
  return res.json();
};

export const shareService = {
  sharePin: async (pinId) => {
    const res = await fetch(`${API_URL}/pin/${pinId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  shareWorkshop: async (workshopId) => {
    const res = await fetch(`${API_URL}/workshop/${workshopId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  shareAlbum: async (albumId) => {
    const res = await fetch(`${API_URL}/album/${albumId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  shareEvent: async (eventId) => {
    const res = await fetch(`${API_URL}/event/${eventId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  shareProfile: async (userId) => {
    const res = await fetch(`${API_URL}/profile/${userId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },
};

export default shareService;