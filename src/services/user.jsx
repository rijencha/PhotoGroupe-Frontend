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
        cache: 'no-store', 
    });
    if (!response.ok) throw new Error('Failed to fetch user data.');
    const data = await response.json();
    return normalizeUser(data);
};

// services/user.js  (add this alongside your existing functions)

export const updateProfilePicture = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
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

export const updateUserInterests = async (userId, interests) => {
    const response = await fetch(`${API_URL}/${userId}/interests`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify( interests ),
    });
    if (!response.ok) throw new Error('Failed to update user interests.');
    const currentUser = JSON.parse(localStorage.getItem('CURRENT_USER'));
    const updated = { ...currentUser, interests };
    localStorage.setItem('CURRENT_USER', JSON.stringify(updated));
    return updated;
};

export const getAllPhotographers = async () => {
    const response = await fetch(`${API_URL}/photographers`, {
        method: 'GET',
        headers: getAuthHeaders(),
        cache: 'no-store',
    });
    if (!response.ok) throw new Error('Failed to fetch photographers.');
    const data = await response.json();
    return data.map(p => ({
        ...p,
        name: p.fullName ?? p.name ?? '',
        avatar: p.fullName
            ? p.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
            : '??',
        avatarUrl: p.profilePicture ?? null,
        specialty: p.bio ?? '',
        rating: p.averageRating ?? 0,
        reviews: p.reviewCount ?? 0,
        followers: p.pinCount ?? 0,
        pins: p.recentPins ?? [],
    }));
};

export const getTopPhotographers = async (limit = 8) => {
  const res = await fetch(
    `${API_URL}/photographers/top?limit=${limit}`,
    {
      method: 'GET',
      headers: getAuthHeaders(),
      cache: 'no-store', // Ensure we always get the latest data
    }
  );

  if (!res.ok) {
    throw new Error('Failed to fetch top photographers');
  }

  return await res.json();
};

export const getPhotographerById = async (photographerId) => {
    const response = await fetch(`${API_URL}/photographers/${photographerId}`, {
        method: 'GET',
        headers: getAuthHeaders(),
        cache: 'no-store',
    });
    if (!response.ok) throw new Error('Failed to fetch photographer details.');
    const data = await response.json();
    return {
        ...data,
        name: data.fullName ?? '',
        avatarUrl: data.profilePicture ?? null,
        avatar: data.fullName
            ? data.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
            : '??',
        specialty: data.bio ?? '',
        rating: data.averageRating ?? 0,
        reviews: data.reviewCount ?? 0,
        followers: data.pinCount ?? 0,
    };
};

export const getSkillsByUserId = async (photographerId) => {
    const response = await fetch(`${API_URL}/${photographerId}/specializations`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch user specializations.');
    return await response.json();
};

export const createSkill = async (skillData) => {
    const response = await fetch(`${API_URL}/me/specializations`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(skillData),
    });
    if (!response.ok) throw new Error('Failed to create skill.');
    return await response.json();
};

export const deleteSkill = async (specializationId) => {
    const response = await fetch(`${API_URL}/me/specializations/${specializationId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to delete skill.');
    return await response.json();
};

export const changePassword = async ({ currentPassword, newPassword, confirmNewPassword }) => {
    const response = await fetch(`${API_URL}/change-password`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ currentPassword, newPassword, confirmNewPassword }),
    });

    if (!response.ok) {
        let message = 'Failed to change password.';
        try {
            const errorBody = await response.json();
            if (errorBody?.message) message = errorBody.message;
        } catch {
            // response wasn't JSON — fall back to the generic message
        }
        throw new Error(message);
    }

    return await response.json();
};

export const upgradeToPhotographer = async (data) => {
    const response = await fetch(`${API_URL}/upgrade-to-photographer`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        let message = 'Failed to upgrade to photographer.';
        try {
            const errorBody = await response.json();
            if (errorBody?.message) message = errorBody.message;
        } catch {}
        throw new Error(message);
    }
    const updated = await response.json();
    const currentUser = JSON.parse(localStorage.getItem('CURRENT_USER'));
    const merged = { ...currentUser, ...updated };
    localStorage.setItem('CURRENT_USER', JSON.stringify(merged));
    return updated;
};