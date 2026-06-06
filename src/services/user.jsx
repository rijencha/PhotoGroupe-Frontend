const API_URL = 'http://localhost:8080/api/users';

const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`
});

const normalizeUser = (user) => ({
  ...user,
  name: user.fullName ?? user.name ?? '',
  profilePicture: user.profilePicture ?? null,  // ← add this
  bio: user.bio ?? '',
  friends: user.friends ?? [],
  friendRequestsSent: user.friendRequestsSent ?? [],
  friendRequestsReceived: user.friendRequestsReceived ?? [],
  interests: user.interests ?? [],
  notifications: user.notifications ?? [],
});

export const updateUser = async (userId, data) => {
    const response = await fetch(`${API_URL}/edit/${userId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Failed to update user.");
    return await response.json();
};

export const getUserById = async (userId) => {
    const response = await fetch(`${API_URL}/${userId}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch user data.');
    const data = await response.json();
    return normalizeUser(data);
};

// services/user.js  (add this alongside your existing functions)

export const updateProfilePicture = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  // ⚠️ Do NOT spread getAuthHeaders() — it sets Content-Type: application/json
  // which clobbers the multipart/form-data boundary the browser needs to set
  const response = await fetch(`${API_URL}/profile-picture`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
      // No Content-Type here — browser sets it automatically with the correct boundary
    },
    body: formData,
  });

  if (!response.ok) throw new Error('Failed to upload profile picture.');
  return await response.json();
};

export const blockUser = async (userId) => {
    const response = await fetch(`${API_URL}/${userId}/block`, {
        method: 'POST',
        headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to block user.');
    return await response.json();
};