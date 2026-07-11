// src/services/fetchWithAuth.js
import { doRefresh, doLogout, getAccessToken } from './auth';

let isRefreshing = false;
let refreshSubscribers = [];

// Queue up callers that hit 401 while a refresh is already in flight
const subscribeToRefresh = (cb) => refreshSubscribers.push(cb);
const notifySubscribers  = (newToken) => {
  refreshSubscribers.forEach(cb => cb(newToken));
  refreshSubscribers = [];
};

// This will be set by AuthProvider so fetchWithAuth can trigger logout in React state
let _onSessionExpired = null;
export const setSessionExpiredHandler = (handler) => { _onSessionExpired = handler; };

export const fetchWithAuth = async (url, options = {}) => {
  const makeHeaders = (token) => ({
    'Content-Type': 'application/json',
    ...options.headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  let token = getAccessToken();

  let response = await fetch(url, { ...options, headers: makeHeaders(token) });

  if (response.status !== 401) return response;

  // ── 401 received — attempt a silent token refresh ──────────────────────────

  if (isRefreshing) {
    // Another request is already refreshing — queue this one
    return new Promise((resolve) => {
      subscribeToRefresh(async (newToken) => {
        resolve(await fetch(url, { ...options, headers: makeHeaders(newToken) }));
      });
    });
  }

  isRefreshing = true;

  try {
    const { accessToken: newToken } = await doRefresh();
    notifySubscribers(newToken);
    return await fetch(url, { ...options, headers: makeHeaders(newToken) });
  } catch {
    // Refresh failed — session is truly dead
    notifySubscribers(null);
    doLogout();
    _onSessionExpired?.();
    // Return the original 401 response so callers can handle gracefully
    return response;
  } finally {
    isRefreshing = false;
  }
};