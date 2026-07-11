const BASE_URL = 'http://localhost:8080/auth';

// ── Token Storage Keys ────────────────────────────────────────────────────────

const KEYS = {
  ACCESS_TOKEN:  'AUTH_TOKEN',
  REFRESH_TOKEN: 'REFRESH_TOKEN',
  CURRENT_USER:  'CURRENT_USER',
};

// ── Internal Helpers ──────────────────────────────────────────────────────────

const saveSession = ({ accessToken, refreshToken, user }) => {
  localStorage.setItem(KEYS.ACCESS_TOKEN,  accessToken);
  localStorage.setItem(KEYS.REFRESH_TOKEN, refreshToken);
  localStorage.setItem(KEYS.CURRENT_USER,  JSON.stringify(user));
};

const clearSession = () => {
  localStorage.removeItem(KEYS.ACCESS_TOKEN);
  localStorage.removeItem(KEYS.REFRESH_TOKEN);
  localStorage.removeItem(KEYS.CURRENT_USER);
};

/**
 * Parse backend AuthResponse and throw on failure.
 * Your backend always returns 2xx on success, 4xx on failure,
 * with a JSON body shaped like:
 * { message, accessToken, refreshToken, user: { id, fullName, email, role, ... } }
 */
const parseResponse = async (response) => {
  let body;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const error = new Error(body?.message || `Request failed (${response.status})`);
    error.status = response.status;   // ← attach status directly on the error
    error.body = body;                // ← keep raw body too, just in case
    throw error;
  }

  return body;
};

// ── Register ──────────────────────────────────────────────────────────────────

/**
 * POST /auth/register
 * Maps to RegisterRequest { fullName, username, email, password, phoneNumber, location, role }
 *
 * @returns {Promise<{ user, accessToken, refreshToken }>}
 */
export const doRegister = async ({ name, email, username, password, role, phone, location, portfolio }) => {
  const response = await fetch(`${BASE_URL}/register`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    // auth.js — doRegister
    body: JSON.stringify({
      fullName:    name,
      email,
      username,
      password,
      role,
      phoneNumber: phone,
      location,
      ...(role === 'PHOTOGRAPHER' && { 
        portfolioLink: portfolio,   // ← was 'portfolio', must be 'portfolioLink'
        bio: '',                    // ← send empty string so backend doesn't choke
      }),
    }),
  });

  // body = AuthResponse { message, accessToken, refreshToken, user }
  const body = await parseResponse(response);

  const accessToken  = body.token  ?? null;
  const refreshToken = body.refreshToken ?? null;
  const user         = body.user         ?? null;

  if (accessToken && refreshToken && user) {
    saveSession({ accessToken, refreshToken, user });
  }

  return { user, accessToken, refreshToken };
};

// ── Login ─────────────────────────────────────────────────────────────────────

/**
 * POST /auth/login
 * Maps to LoginRequest { email, password }
 *
 * @returns {Promise<object>} The authenticated user (also saved to localStorage)
 */
export const doLogin = async ({ email, password }) => {
  const response = await fetch(`${BASE_URL}/login`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ email, password }),
  });

  // Backend returns 401 with body.message on bad credentials — parseResponse throws it
  const body = await parseResponse(response);

  const accessToken  = body.token  ?? null;
  const refreshToken = body.refreshToken ?? null;
  const user         = body.user         ?? null;

  if (!accessToken || !refreshToken || !user) {
    throw new Error('Unexpected response from server. Please try again.');
  }

  // if (user.role === 'PHOTOGRAPHER' && user.verified === false) {
  //   throw new Error('Your photographer account is pending admin approval.');
  // }

  saveSession({ accessToken, refreshToken, user });
  return user;
};

// ── Refresh ───────────────────────────────────────────────────────────────────

/**
 * POST /auth/refresh?refreshToken=<token>   ← your controller uses @RequestParam
 *
 * @returns {Promise<{ accessToken, refreshToken, user }>}
 */
export const doRefresh = async () => {
  const refreshToken = localStorage.getItem(KEYS.REFRESH_TOKEN);

  if (!refreshToken) {
    throw new Error('No refresh token available. Please log in again.');
  }

  const response = await fetch(
    `${BASE_URL}/refresh?refreshToken=${encodeURIComponent(refreshToken)}`,
    { method: 'POST' }   // ← POST, matches @PostMapping("/refresh")
  );

  const body = await parseResponse(response);

  const newAccessToken  = body.token  ?? null;
  const newRefreshToken = body.refreshToken ?? refreshToken;
  const user            = body.user         ?? getCurrentUser();

  if (!newAccessToken) {
    throw new Error('Token refresh failed. Please log in again.');
  }

  saveSession({ accessToken: newAccessToken, refreshToken: newRefreshToken, user });
  return { accessToken: newAccessToken, refreshToken: newRefreshToken, user };
};

// ── Logout ────────────────────────────────────────────────────────────────────

/**
 * POST /auth/logout?refreshToken=<token>   ← your controller uses @RequestParam
 */
export const doLogout = async () => {
  const refreshToken = localStorage.getItem(KEYS.REFRESH_TOKEN);

  // Best-effort server call — clear session regardless of outcome
  if (refreshToken) {
    try {
      await fetch(
        `${BASE_URL}/logout?refreshToken=${encodeURIComponent(refreshToken)}`,
        { method: 'POST' }  // ← POST, matches @PostMapping("/logout")
      );
    } catch {
      // ignore network errors on logout
    }
  }

  clearSession();
};

// ── Helpers ───────────────────────────────────────────────────────────────────

export const getCurrentUser = () => {
  const raw = localStorage.getItem(KEYS.CURRENT_USER);
  return raw ? JSON.parse(raw) : null;
};

export const isAuthenticated = () => !!localStorage.getItem(KEYS.ACCESS_TOKEN);

export const hasRole = (...roles) => {
  const user = getCurrentUser();
  return user ? roles.includes(user.role) : false;
};

/**
 * Returns the stored access token.
 * If a 401 comes back from any API call, call doRefresh() then retry.
 */
export const getAccessToken = () => {
  return localStorage.getItem(KEYS.ACCESS_TOKEN) ?? null;
};

/**
 * Called from the OAuth callback page after Spring redirects with ?token=...
 * Fetches the full user profile and saves the session.
 */
// export const handleOAuthCallback = async (token) => {
//   if (!token) throw new Error('No token provided');

//   // Save access token first so getUserById can use it
//   localStorage.setItem(KEYS.ACCESS_TOKEN, token);

//   // No refresh token from OAuth flow — set a placeholder
//   // Your backend can issue one in the success handler if needed
//   localStorage.setItem(KEYS.REFRESH_TOKEN, '');

//   return token;
// };

export const handleOAuthCallback = async (token, refreshToken) => {
  if (!token) throw new Error('No token provided');

  // Decode user from JWT
  const payload = JSON.parse(atob(token.split('.')[1]));
  const minimalUser = {
    id:       payload.userId,
    fullName: payload.fullName,
    email:    payload.sub,
    role:     payload.role,
  };

  // Save full session — now with a real refresh token
  saveSession({
    accessToken:  token,
    refreshToken: refreshToken ?? '',   // graceful fallback
    user:         minimalUser,
  });

  return token;
};

// ── Forgot Password Flow ──────────────────────────────────────────────────────

/**
 * POST /auth/forgot-password
 * Sends a password reset OTP to the given email.
 *
 * @param {string} email
 * @returns {Promise<{ message: string }>}
 */
export const doForgotPassword = async (email) => {
  const response = await fetch(`${BASE_URL}/forgot-password`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ email }),
  });

  return parseResponse(response); // { message }
};

// ── Verify OTP ────────────────────────────────────────────────────────────────

/**
 * POST /auth/verify-otp
 * Verifies the OTP sent to the user's email.
 *
 * @param {{ email: string, otp: string }} params
 * @returns {Promise<{ message: string }>}
 */
export const doVerifyOtp = async ({ email, otp }) => {
  const response = await fetch(`${BASE_URL}/verify-otp`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ email, otp }),
  });

  return parseResponse(response); // { message }
};

// ── Reset Password ────────────────────────────────────────────────────────────

/**
 * POST /auth/reset-password
 * Resets the user's password after OTP verification.
 *
 * @param {{ email: string, otp: string, newPassword: string }} params
 * @returns {Promise<{ message: string }>}
 */
export const doResetPassword = async ({ email, otp, newPassword }) => {
  const response = await fetch(`${BASE_URL}/reset-password`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ email, otp, newPassword }),
  });

  return parseResponse(response); // { message }
};