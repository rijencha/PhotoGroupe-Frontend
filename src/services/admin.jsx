const BASE_URL = "http://localhost:8080/api";

const getAuthHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
});

export const suspendPin = (pinId, reason) =>
  fetch(`${BASE_URL}/users/pins/${pinId}/suspend`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ reason }),
  }).then(r => r.json());

export const unsuspendPin = (pinId) =>
  fetch(`${BASE_URL}/users/pins/${pinId}/unsuspend`, {
    method: 'PUT',
    headers: getAuthHeaders(),
  }).then(r => r.json());

  export const approvePhotographer = (photographerId) =>
  fetch(`${BASE_URL}/admin/photographers/${photographerId}/approve`, {
    method: 'PUT',
    headers: getAuthHeaders(),
  }).then(r => r.json());

export const rejectPhotographer = (photographerId) =>
  fetch(`${BASE_URL}/admin/photographers/${photographerId}/reject`, {
    method: 'PUT',
    headers: getAuthHeaders(),
  }).then(r => r.json());