// src/utils/apiClient.js
//
// A thin fetch wrapper that:
//   1. Automatically attaches the Bearer token to every request.
//   2. On a 401 response, silently refreshes the token once and retries.
//   3. On a second 401 (refresh also expired), calls logout() and throws.
//
// Usage:
//   import { apiClient } from '../utils/apiClient';
//   const data = await apiClient('/photos', { method: 'GET' });

import { getAccessToken, doRefresh, doLogout } from '../services/auth';

const API_BASE = 'http://localhost:8080'; // change if needed

let isRefreshing = false;
let refreshQueue = []; // callbacks waiting for the new token

const processQueue = (error, token = null) => {
  refreshQueue.forEach((cb) => (error ? cb.reject(error) : cb.resolve(token)));
  refreshQueue = [];
};

export const apiClient = async (path, options = {}) => {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;

  const buildHeaders = async () => ({
    'Content-Type': 'application/json',
    ...options.headers,
    Authorization: `Bearer ${await getAccessToken()}`,
  });

  // ── First attempt ───────────────────────────────────────────────────────────
  const firstResponse = await fetch(url, {
    ...options,
    headers: await buildHeaders(),
  });

  if (firstResponse.status !== 401) {
    return firstResponse; // happy path
  }

  // ── 401 — try to refresh ────────────────────────────────────────────────────
  if (isRefreshing) {
    // Another request is already refreshing; queue this retry.
    return new Promise((resolve, reject) => {
      refreshQueue.push({
        resolve: async (newToken) => {
          resolve(
            fetch(url, {
              ...options,
              headers: { ...options.headers, Authorization: `Bearer ${newToken}` },
            })
          );
        },
        reject,
      });
    });
  }

  isRefreshing = true;

  try {
    const { accessToken: newToken } = await doRefresh();
    processQueue(null, newToken);

    // Retry original request with fresh token.
    return fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
        Authorization: `Bearer ${newToken}`,
      },
    });
  } catch (refreshError) {
    processQueue(refreshError, null);
    doLogout();
    // Redirect to login — works outside React components.
    window.location.href = '/auth';
    throw refreshError;
  } finally {
    isRefreshing = false;
  }
};