import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { doLogin, doLogout, doRefresh, doRegister, getCurrentUser } from '../services/auth';
import { getUserById } from '../services/user';
import { getUnreadCount } from '../services/chats';


export const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading]         = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  // ── Rehydrate session on mount ──────────────────────────────────────────────
 useEffect(() => {
  const bootstrap = async () => {
    const savedUser = getCurrentUser();

    if (!savedUser) {
      setLoading(false);
      return;
    }

    try {
      // Only refresh if the access token is missing or expired
      const accessToken = localStorage.getItem('AUTH_TOKEN');
      const refreshToken = localStorage.getItem('REFRESH_TOKEN');

      if (!accessToken && refreshToken) {
        // Token expired — refresh silently
        await doRefresh();
      }

      // Fetch full user profile
      const fullUser = await getUserById(savedUser.id);
      setCurrentUser(fullUser);
      localStorage.setItem('CURRENT_USER', JSON.stringify(fullUser));
    } catch {
      // Only clear session if we truly can't recover
      doLogout();
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  };

  bootstrap();
}, []);

  const refreshUnreadCount = useCallback(async () => {
    if (!currentUser) return;
      try {
        const data = await getUnreadCount();
        setUnreadCount(data.unread ?? 0);
      } catch (err) {
        console.error('Failed to refresh unread count', err);
      }
    }, [currentUser]);

  useEffect(() => {
      if (!currentUser) {
        setUnreadCount(0);
        return;
      }
      refreshUnreadCount();
      const interval = setInterval(refreshUnreadCount, 20000);
      return () => clearInterval(interval);
    }, [currentUser, refreshUnreadCount]);

  // ── Auth actions ────────────────────────────────────────────────────────────
  const login = (user) => {
    localStorage.setItem('CURRENT_USER', JSON.stringify(user));
    setCurrentUser(user);
};
  /**
   * Register a new account.
   * Returns the created user (and logs them in if the backend issues tokens).
   */
  const register = async (payload) => {
    const { user } = await doRegister(payload);
    // Only set currentUser if the backend issued tokens on registration.
    if (localStorage.getItem('AUTH_TOKEN')) {
      setCurrentUser(user);
    }
    return user;
  };

  const updateCurrentUser = (patch) => {
    setCurrentUser(prev => {
        const updated = { ...prev, ...patch };
        localStorage.setItem('CURRENT_USER', JSON.stringify(updated)); // keep in sync
        return updated;
    });
};

  /**
   * Manually refresh the access token (e.g. from a 401 interceptor).
   */
  const refresh = async () => {
    const { user } = await doRefresh();
    setCurrentUser(user);
  };

  /** Clear session and redirect the user. */
  const logout = () => {
    doLogout();
    setCurrentUser(null);
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  if (loading) return null; // or a full-screen spinner

  return (
    <AuthContext.Provider value={{
      currentUser,
      login,
      register,
      refresh,
      logout,
      updateCurrentUser,
      unreadCount,          // ← add this
      refreshUnreadCount,   // ← add this
    }}>
      {children}
    </AuthContext.Provider>
  );
};