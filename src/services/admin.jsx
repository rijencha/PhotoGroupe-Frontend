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

export const getBookingsGroupedByEventType = (status) => {
  const query = status ? `?status=${status}` : '';
  return fetch(`${BASE_URL}/admin/booking/event-type${query}`, {
    headers: getAuthHeaders(),
  }).then(r => r.json());
};

export const getBookingsByEventType = (eventTypeName, status) => {
  const query = status ? `?status=${status}` : '';
  return fetch(`${BASE_URL}/admin/booking/event-type/${encodeURIComponent(eventTypeName)}${query}`, {
    headers: getAuthHeaders(),
  }).then(r => r.json());
};

export const getRevenueSummary = () =>
  fetch(`${BASE_URL}/admin/revenue/summary`, {
    headers: getAuthHeaders(),
  }).then(r => r.json());

export const getRevenueList = () =>
  fetch(`${BASE_URL}/admin/revenue/list`, {
    headers: getAuthHeaders(),
  }).then(r => r.json());

export const getRevenueListByType = (type) =>
  fetch(`${BASE_URL}/admin/revenue/list/${type}`, {
    headers: getAuthHeaders(),
  }).then(r => r.json());

export const getPhotographerEarnings = (photographerId) =>
  fetch(`${BASE_URL}/admin/revenue/photographer/${photographerId}/earnings`, {
    headers: getAuthHeaders(),
  }).then(r => r.json());

export const createAdmin = (adminData) =>
  fetch(`${BASE_URL}/admin/create-admin`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(adminData),
  }).then(r => r.json());

export const getAdminList = () =>
  fetch(`${BASE_URL}/admin/list`, {
    headers: getAuthHeaders(),
  }).then(r => r.json());

export const revokeAdmin = (adminId) =>
  fetch(`${BASE_URL}/admin/${adminId}/revoke`, {
    method: 'PUT',
    headers: getAuthHeaders(),
  }).then(r => r.json());

export const updateAdminPassword = (adminId, newPassword) =>
  fetch(`${BASE_URL}/admin/${adminId}/password`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ newPassword }),
  }).then(r => r.json());

 export const deleteUser = (id) =>
  fetch(`${BASE_URL}/admin/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  }).then(r => r.text());

export const hardDeleteUser = (id) =>
  fetch(`${BASE_URL}/admin/${id}/hard`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  }).then(r => r.text());

export const restoreUser = (id) =>
  fetch(`${BASE_URL}/admin/${id}/restore`, {
    method: 'PUT',
    headers: getAuthHeaders(),
  }).then(r => r.json());

export const getDeletedUsers = () =>
  fetch(`${BASE_URL}/admin/deleted`, {
    headers: getAuthHeaders(),
  }).then(r => r.json());

export const getAllUsers = () =>
  fetch(`${BASE_URL}/admin/all`, {
    headers: getAuthHeaders(),
  }).then(r => r.json());

  