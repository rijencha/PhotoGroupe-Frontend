// src/pages/OAuthCallback.jsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';
import { handleOAuthCallback } from '../../services/auth';
import { getUserById } from '../../services/user';


const REDIRECT_MAP = {
  USER:         '/',
  PHOTOGRAPHER: '/dashboard',
  ADMIN:        '/admin/dashboard',
  SUPER_ADMIN:  '/admin/dashboard',
};

const OAuthCallback = () => {
  const navigate    = useNavigate();
  const { login }   = useAuth();

  useEffect(() => {
    const run = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const token        = params.get('token');
        const refreshToken = params.get('refreshToken');

        if (!token) {
          navigate('/auth?error=oauth_failed');
          return;
        }

        await handleOAuthCallback(token, refreshToken)

        // Decode userId from JWT to fetch full user
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId  = payload.userId;

        const fullUser = await getUserById(userId);
        login(fullUser);

        navigate(REDIRECT_MAP[fullUser.role] ?? '/');
      } catch (err) {
        console.error('OAuth callback error:', err);
        navigate('/auth?error=oauth_failed');
      }
    };

    run();
  }, []);

  return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-slate-500 text-lg">Signing you in…</p>
    </div>
  );
};

export default OAuthCallback;