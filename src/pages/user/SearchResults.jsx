import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Star, MapPin, Calendar } from 'lucide-react';
import { HiOutlineUserCircle } from 'react-icons/hi';

import { globalSearch } from '../../services/search';
import PinGrid from '../../components/user/pins/PinGrid';

import { Button } from '../../ui/Button';
import BookingForm from '../../components/user/booking/BookingForm';
import WorkshopCard from '../../components/photographer/events/WorkshopCard';
import Spinner from '../../ui/Spinner';
import AdBanner from '../../components/admin/banner/AdBanner';

const UserCard = ({ user }) => (
  <div
    onClick={() => window.location.assign(`/profile/${user.id}`)}
    className="cursor-pointer block bg-white dark:bg-black p-4 rounded-lg border border-slate-200 dark:border-slate-700 shadow-md flex items-center gap-4 hover:ring-2 hover:ring-sky-500 transition-all"
  >
    <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
      {user.profilePicture ? (
        <img
          src={user.profilePicture}
          alt={user.fullName ?? user.username}
          className="w-full h-full object-cover"
        />
      ) : (
        <HiOutlineUserCircle className="h-12 w-12 text-slate-400" />
      )}
    </div>
    <div>
      <h3 className="font-bold text-slate-800 dark:text-slate-100">{user.fullName ?? user.username}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
    </div>
  </div>
);

// ── Photographer card with booking — mirrors PhotographerList's card ──
const PhotographerCard = ({ photographer, onBook }) => {
  const navigate = useNavigate();
  const avatar = photographer.profilePicture ?? photographer.avatarUrl;
  const initials = (photographer.fullName ?? '')
    .split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black overflow-hidden transition-all duration-300 hover:border-sky-400 dark:hover:border-sky-600 hover:shadow-md dark:hover:shadow-none"
    >
      <div
        onClick={() => navigate(`/Lists/${photographer.id}`)}
        className="cursor-pointer px-3 pt-4"
      >
        <div className="w-20 h-20 rounded-md bg-sky-100 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 flex items-center justify-center font-semibold text-sm overflow-hidden mb-2.5">
          {avatar ? (
            <img src={avatar} className="w-full h-full object-cover" alt={photographer.fullName} />
          ) : (
            initials
          )}
        </div>
        <p className="font-semibold text-slate-800 dark:text-slate-100 text-[15px] mb-0">
          {photographer.fullName}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
          {photographer.bio ?? 'Photographer'}
        </p>
      </div>

      <div className="px-3 pb-3">
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-2 flex-wrap">
          <span className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-sky-400 text-sky-400" />
            <strong className="text-slate-700 dark:text-slate-200">
              {photographer.averageRating > 0 ? photographer.averageRating : '—'}
            </strong>
          </span>
          <span>{photographer.reviewCount ?? 0} reviews</span>
          <span>·</span>
          <span>{photographer.pinCount ?? 0} pins</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
            <MapPin className="w-3.5 h-3.5" />
            {photographer.location ?? 'Unknown'}
          </span>
          <Button size="sm" onClick={() => onBook(photographer)}>
            <Calendar className="w-3.5 h-3.5" />
            Book now
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingTarget, setBookingTarget] = useState(null);
  const [hasAd, setHasAd] = useState(true);

  useEffect(() => {
    if (!query) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    globalSearch(query)
      .then((data) => {
        if (!cancelled) setResults(data);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error(err);
        setError('Failed to fetch search results.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [query]);

  if (loading) {
    return (
        <div className="flex items-center justify-center py-20">
        <Spinner size={40} />
        </div>
    );
    }
    if (error) return <p className="text-center text-red-500 py-12">{error}</p>;
    if (!results) return null;

  const {
    users = [],
    photographers = [],
    workshops = [],
    pins = [],
    suggestedPins = [],
    exactMatchFound,
  } = results;

  return (
    <div className="container mx-auto px-4">
      <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-8">
        Results for: <span className="text-sky-600 dark:text-sky-400">"{query}"</span>
      </h1>
      {!exactMatchFound && (
        <p className="text-slate-500 dark:text-slate-400 mb-8">
          No exact matches — here's some trending content you might like instead.
        </p>
      )}
      
          <div className="mb-8 w-full overflow-hidden rounded-lg empty:hidden">
            <AdBanner slot="SEARCH_RESULTS" className="w-full object-cover" />
          </div>

      {/* Photographers */}
      {photographers.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">Photographers</h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {photographers.map((p) => (
              <PhotographerCard key={p.id} photographer={p} onBook={setBookingTarget} />
            ))}
          </div>
        </div>
      )}

      {/* Workshops */}
      {workshops.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">Workshops</h2>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {workshops.map((w) => (
              <WorkshopCard key={w.id} workshop={w} />
            ))}
          </div>
        </div>
      )}

      {/* General users (non-photographer matches) */}
      {users.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">Users</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {users.map((u) => (
              <UserCard key={u.id} user={u} />
            ))}
          </div>
        </div>
      )}

      {/* Pins */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">
          {exactMatchFound ? 'Pins' : 'Trending pins'}
        </h2>
        <PinGrid pins={exactMatchFound ? pins : suggestedPins} />
      </div>

      {/* Booking modal — same pattern as PhotographerList */}
      {bookingTarget && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60"
          onClick={(e) => e.target === e.currentTarget && setBookingTarget(null)}
        >
          <div
            className="relative flex w-full max-w-2xl flex-col rounded-2xl bg-white dark:bg-black border border-transparent dark:border-slate-700 shadow-2xl"
            style={{ maxHeight: '92vh' }}
          >
            <div className="mx-auto mt-3 h-1 w-10 flex-shrink-0 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="flex flex-shrink-0 items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  New Booking
                </p>
                <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Book a Session</h2>
              </div>
              <button
                onClick={() => setBookingTarget(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 transition hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-100"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="1" y1="1" x2="13" y2="13" />
                  <line x1="13" y1="1" x2="1" y2="13" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain scrollbar-hide">
              <BookingForm photographer={bookingTarget} />
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default SearchResults;