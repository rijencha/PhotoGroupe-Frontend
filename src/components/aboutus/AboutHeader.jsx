import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { HiOutlineX } from 'react-icons/hi';
import { useAuth } from '../../context/AuthContext';
import AuthForm from '../user/auth/AuthTabs';
import logo from '../../assets/PhotoGroupe Logo.png';

const navLinks = [
  { to: '/explore', label: 'Discover' },
  { to: '/lists', label: 'Photographers' },
  { to: '/about', label: 'About Us' },
];

// ─── Auth modal ─────────────────────────────────────────────────────────────
// Wraps the existing AuthForm (login/signup) so it can be opened from
// anywhere on the About page without navigating away from it.
const AuthModal = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState('login');

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-black/60 backdrop-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="min-h-full flex items-start sm:items-center justify-center p-4 py-10">
        <div className="relative w-full max-w-md">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 h-8 w-8 flex items-center justify-center text-slate-500 hover:text-slate-700 transition z-10"
            aria-label="Close"
          >
            <HiOutlineX className="h-4 w-4" />
          </button>
          <div className="max-h-[85vh] overflow-y-auto rounded-xl [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <AuthForm activeTab={activeTab} onTabChange={setActiveTab} />
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── AboutHeader ────────────────────────────────────────────────────────────
const AboutHeader = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(false);

  return (
    <>
      <header className="relative z-20">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 py-6 flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2.5">
            <img src={logo} alt="Photogroupe" className="h-8 w-8 object-contain" />
            <span
              className="text-2xl font-semibold text-slate-100 tracking-tight"
            //   style={{ fontFamily: 'var(--font-display)' }}
            >
              PhotoGroupe
            </span>
          </NavLink>

          <nav className="hidden sm:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-full text-sm transition ${
                    isActive
                      ? 'border border-white/25 text-white font-semibold'
                      : 'text-[#C7CEDB] hover:text-white'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {currentUser ? (
            <button
              onClick={() => navigate('/')}
              className="px-4 py-2 rounded-full bg-white text-slate-800 text-sm font-semibold hover:bg-slate-100 transition"
            >
              Go to app
            </button>
          ) : (
            <button
              onClick={() => setShowAuth(true)}
              className="px-4 py-2 rounded-full bg-white text-slate-800 text-sm font-semibold hover:bg-slate-100 transition"
            >
              Log in
            </button>
          )}
        </div>
      </header>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
};

export default AboutHeader;