const API_BASE = "http://localhost:8080/api/admin/ads";

const getAuthHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('AUTH_TOKEN')}`,
});

// ── Banners ───────────────────────────────────────────────────────────────────

export const getBannerReviewQueue = (page = 0, size = 20) =>
  fetch(`${API_BASE}/banners/review-queue?page=${page}&size=${size}`, {
    headers: getAuthHeaders(),
  }).then(r => r.json());

export const getAllBanners = (page = 0, size = 20) =>
  fetch(`${API_BASE}/banners?page=${page}&size=${size}`, {
    headers: getAuthHeaders(),
  }).then(r => r.json());

export const approveBanner = (bannerId) =>
  fetch(`${API_BASE}/banners/${bannerId}/approve`, {
    method: 'POST',
    headers: getAuthHeaders(),
  }).then(r => r.json());

export const rejectBanner = (bannerId, reason) =>
  fetch(`${API_BASE}/banners/${bannerId}/reject?reason=${encodeURIComponent(reason ?? '')}`, {
    method: 'POST',
    headers: getAuthHeaders(),
  }).then(r => r.json());

export const removeBanner = (bannerId, reason) =>
  fetch(`${API_BASE}/banners/${bannerId}/remove?reason=${encodeURIComponent(reason ?? '')}`, {
    method: 'POST',
    headers: getAuthHeaders(),
  }).then(r => r.json());

// ── Boosts ────────────────────────────────────────────────────────────────────

export const getAllBoosts = (page = 0, size = 20) =>
  fetch(`${API_BASE}/boosts?page=${page}&size=${size}`, {
    headers: getAuthHeaders(),
  }).then(r => r.json());

export const revokeBoost = (boostId, reason) =>
  fetch(`${API_BASE}/boosts/${boostId}/revoke?reason=${encodeURIComponent(reason ?? '')}`, {
    method: 'POST',
    headers: getAuthHeaders(),
  }).then(r => r.json());

// ── Revenue ───────────────────────────────────────────────────────────────────

export const getAdsRevenue = () =>
  fetch(`${API_BASE}/revenue`, {
    headers: getAuthHeaders(),
  }).then(r => r.json());