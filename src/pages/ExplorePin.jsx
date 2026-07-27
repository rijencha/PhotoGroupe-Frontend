// src/pages/user/ExplorePin.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

import { HiOutlineArrowLeft, HiOutlineHeart, HiOutlineChatAlt2, HiOutlineBookmark, HiOutlineShare } from 'react-icons/hi';
import { HiOutlineX } from 'react-icons/hi';
import logo from '../assets/PhotoGroupe Logo.png';
import { getPinById, getRelatedPins } from '../services/pinFeed';
import PinGrid from '../components/user/pins/PinGrid';
import AuthForm from '../components/user/auth/AuthTabs';

const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

// ── Login prompt modal — shown when a guest tries to like/save/comment ──────
const LoginPromptModal = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState('login');
  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-black/60"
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

// ── Minimal header for guests (no sidebar, no notifications) ────────────────
const GuestHeader = ({ onLoginClick }) => (
  <header className="bg-white dark:bg-black shadow-sm sticky top-0 z-50">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 text-xl font-bold text-slate-800 dark:text-slate-100">
        <img src={logo} alt="PhotoGroupe" className="h-8 w-8 object-contain" />
        <span>PhotoGroupe</span>
      </Link>
      <button
        onClick={onLoginClick}
        className="px-4 py-2 rounded-full bg-sky-500 text-white text-sm font-semibold hover:bg-sky-600 transition"
      >
        Log in
      </button>
    </div>
  </header>
);

const ExplorePin = () => {
  const { pinId } = useParams();
  const navigate = useNavigate();

  const [pin, setPin] = useState(null);
  const [relatedPins, setRelatedPins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchPin = async () => {
      setLoading(true);
      setError('');
      try {
        const pinData = await getPinById(pinId);
        if (cancelled) return;
        setPin(pinData);

        try {
          const related = await getRelatedPins(pinId);
          if (!cancelled) setRelatedPins(related);
        } catch (err) {
          console.error('Failed to load related pins', err);
        }
      } catch (err) {
        if (!cancelled) {
          setError('Could not load this pin. It might have been removed.');
          console.error(err);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchPin();
    return () => { cancelled = true; };
  }, [pinId]);

  // Any like/save/comment/share attempt just opens the login modal
  const requireAuth = () => setShowAuth(true);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black">
        <GuestHeader onLoginClick={requireAuth} />
        <p className="text-center py-24 text-slate-600 dark:text-slate-300">Loading pin...</p>
      </div>
    );
  }

  if (error || !pin) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black">
        <GuestHeader onLoginClick={requireAuth} />
        <p className="text-center text-red-500 dark:text-red-400 py-24">{error || 'Pin not found.'}</p>
      </div>
    );
  }

  const tags = pin.tags ? pin.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black">
      <GuestHeader onLoginClick={requireAuth} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 mb-6 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-semibold"
        >
          <HiOutlineArrowLeft /> Back
        </button>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 lg:items-start">

          <div className="w-full lg:w-[45%] bg-white dark:bg-black p-6 sm:p-8 rounded-md shadow-lg dark:shadow-black/40">

            {pin.imageUrl && (
              <img
                src={pin.imageUrl}
                alt={pin.title}
                className="w-full max-h-[500px] object-contain rounded-md bg-slate-50 dark:bg-slate-800 mb-6"
              />
            )}

            <div className="flex justify-between items-start gap-4 mb-4">
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{pin.title}</h1>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={requireAuth}
                  title="Share"
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 p-2 rounded-full transition"
                >
                  <HiOutlineShare className="h-5 w-5" />
                </button>
                <button
                  onClick={requireAuth}
                  title="Save"
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 p-2 rounded-full transition"
                >
                  <HiOutlineBookmark className="h-5 w-5" />
                </button>
              </div>
            </div>

            {pin.description && (
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed mb-4">{pin.description}</p>
            )}

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm px-3 py-1 rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <hr className="border-slate-100 dark:border-slate-800 my-4" />

            <div className="flex items-center gap-3 mb-4">
              {pin.authorProfilePicture ? (
                <img src={pin.authorProfilePicture} alt={pin.authorName} className="w-11 h-11 rounded-full object-cover" />
              ) : (
                <div className="w-11 h-11 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 flex items-center justify-center font-semibold text-sm">
                  {getInitials(pin.authorName)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">{pin.authorName}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 truncate">@{pin.authorUsername}</p>
              </div>
            </div>

            <div className="flex items-center gap-6 text-sm text-slate-500 dark:text-slate-400 mb-4">
              <button onClick={requireAuth} className="flex items-center gap-1 hover:text-red-400 transition-colors">
                <HiOutlineHeart className="w-5 h-5" />
                <strong className="text-slate-700 dark:text-slate-200">{pin.likeCount ?? 0}</strong> likes
              </button>
              <button onClick={requireAuth} className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 transition-colors">
                <HiOutlineChatAlt2 className="w-5 h-5" />
                <strong className="text-slate-700 dark:text-slate-200">{pin.commentCount ?? 0}</strong> comments
              </button>
            </div>

            <button
              onClick={requireAuth}
              className="w-full py-3 rounded-full bg-sky-500 hover:bg-sky-600 text-white font-semibold transition"
            >
              Log in to like, save, or comment
            </button>
          </div>

          <div className="w-full lg:w-[50%]">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">More like this</h2>
            {relatedPins.length > 0 ? (
              <PinGrid pins={relatedPins} columns="related" hideEmptyState />
            ) : (
              <p className="text-slate-500 dark:text-slate-400 text-center bg-slate-50 dark:bg-black p-8 rounded-lg">
                No related pins found.
              </p>
            )}
          </div>
        </div>
      </div>

      {showAuth && <LoginPromptModal onClose={() => setShowAuth(false)} />}
    </div>
  );
};

export default ExplorePin;