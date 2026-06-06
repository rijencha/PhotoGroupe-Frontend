import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getPinById, getShareCount, togglePinLike, toggleSavePin } from '../../services/pinFeed';
import { getRelatedPins } from '../../services/pins';
import PinActions from '../../components/user/pins/PinActions';
import PinGrid from '../../components/user/pins/PinGrid';
import {
  HiOutlineArrowLeft, HiOutlineChatAlt2, HiOutlineHeart, HiPencil,
  HiOutlineDownload, HiOutlineShare, HiOutlineBookmark, HiBookmark,
  HiHeart,
  HiOutlineSave,
} from 'react-icons/hi';
import ShareModal from '../../components/user/pins/ShareModel';

const formatDate = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
};

const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

const roleBadgeClass = {
  ADMIN:     'bg-amber-100 text-amber-800',
  MODERATOR: 'bg-purple-100 text-purple-800',
  USER:      'bg-sky-100 text-sky-800',
};

const PinDetail = () => {
  const { pinId } = useParams();
  const navigate = useNavigate();
  const [pin, setPin] = useState(null);
  const [relatedPins, setRelatedPins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAuthor, setIsAuthor] = useState(false);

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [shareMsg, setShareMsg] = useState('');
  const [showShare, setShowShare] = useState(false);
  const [shareCount, setShareCount] = useState(0);
  const [saveCount, setSaveCount] = useState(0);
  const commentsRef = useRef(null);

  useEffect(() => {
    const fetchPinData = async () => {
      setLoading(true);
      setError('');
      try {
        const pinData = await getPinById(pinId);
        setPin(pinData);
        setLikeCount(pinData.likeCount ?? 0);
        setLiked(pinData.likedByCurrentUser ?? false);

        const currentUser = JSON.parse(localStorage.getItem('CURRENT_USER'));
        setIsAuthor(currentUser && pinData.authorId === currentUser.id);

        // Check if this pin is already saved
        setShareCount(pinData.shareCount ?? 0);
        setSaveCount(pinData.saveCount ?? 0);
        setIsSaved(
            pinData.savedByCurrentUser ??
            pinData.saved ??
            false
        );
      } catch (err) {
        setError('Could not load pin details. It might have been deleted.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPinData();
  }, [pinId]);

  // ── Download ──────────────────────────────────────────────────────────────
  const handleDownload = async () => {
    if (!pin?.imageUrl) return;
    try {
      const response = await fetch(pin.imageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${pin.title || 'pin'}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback: open image in new tab if CORS blocks blob fetch
      window.open(pin.imageUrl, '_blank');
    }
  };

  // ── Share ─────────────────────────────────────────────────────────────────
  const handleShare = () => {
    setShowShare(true);
};

  const handleShareSent = async () => {
    try {
      const count = await getShareCount(pinId);
       console.log('share count from backend:', count);
      setShareCount(count);
    } catch (err) {
      console.error('Failed to fetch share count', err);
      setShareCount(prev => prev + 1); // optimistic increment if count fetch fails
    }
  };

  const handleLike = async () => {
    if (likeLoading) return;
    setLikeLoading(true);

    // Optimistic update
    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikeCount((c) => wasLiked ? c - 1 : c + 1);

    try {
      const data = await togglePinLike(pin.id);
      // Sync with server truth if returned
      if (data?.likeCount !== undefined) setLikeCount(data.likeCount);
      if (data?.liked !== undefined) setLiked(data.liked);
    } catch (err) {
      // Roll back on failure
      setLiked(wasLiked);
      setLikeCount((c) => wasLiked ? c + 1 : c - 1);
      console.error('Like failed:', err);
    } finally {
      setLikeLoading(false);
    }
  };

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (saving) return;

    const wasSaved = isSaved;

    setSaving(true);

    setIsSaved(!wasSaved); // optimistic toggle
    setSaveCount((c) => wasSaved ? c - 1 : c + 1);

    try {
        const res = await toggleSavePin(pin.id);

        if (typeof res?.saved === 'boolean') {
            setIsSaved(res.saved);
        }

        if (typeof res?.saveCount === 'number') {
            setSaveCount(res.saveCount);
        }
    } catch (err) {
        setIsSaved(prev => !prev);
        console.error(err);
    } finally {
        setSaving(false);
    }
};

  if (loading) return <p className="text-center py-12">Loading pin...</p>;
  if (error)   return <p className="text-center text-red-500 py-12">{error}</p>;
  if (!pin)    return <p className="text-center py-12">Pin not found.</p>;

  const tags = pin.tags ? pin.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];
  const roleBadge = roleBadgeClass[pin.authorRole] ?? 'bg-slate-100 text-slate-700';

  return (
    <div>
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 mb-6 text-slate-600 hover:text-slate-900 font-semibold"
      >
        <HiOutlineArrowLeft /> Back
      </button>

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">

        {/* Left Column: Main Pin Details */}
        <div className="lg:w-1/2 bg-white p-6 sm:p-8 rounded-xl shadow-lg">

          {/* Image */}
          {pin.imageUrl && (
            <div className="relative group mb-6">
              <img
                src={pin.imageUrl}
                alt={pin.title}
                className="w-full max-h-[500px] object-contain rounded-2xl bg-slate-50"
              />
            </div>
          )}

          {/* Title + edit + actions */}
        <div className="flex justify-between items-start gap-4 mb-4">
            <h1 className="text-3xl font-bold text-slate-800">{pin.title}</h1>

            <div className="flex items-center gap-2 flex-shrink-0">

                {/* Download */}
                <button
                onClick={handleDownload}
                title="Download image"
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-full transition"
                >
                <HiOutlineDownload className="h-5 w-5" />
                </button>

                {/* Share */}
                <div className="relative">
                <button
                    onClick={handleShare}
                    title="Share"
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-full transition"
                >
                    <HiOutlineShare className="h-5 w-5" />
                </button>
                {shareMsg && (
                    <span className="absolute right-10 top-1/2 -translate-y-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                    {shareMsg}
                    </span>
                )}
                </div>

                {/* Save */}
                <button
                onClick={handleSave}
                title={isSaved ? 'Unsave' : 'Save'}
                className={`p-2 rounded-full transition ${
                    isSaved
                    ? 'bg-sky-500 hover:bg-sky-600 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
                >
                {isSaved ? <HiOutlineBookmark className="h-5 w-5" /> : <HiOutlineBookmark className="h-5 w-5" />}
                </button>

                {/* Edit (author only) */}
                {isAuthor && (
                <Link
                    to={`/pin/${pin.id}/edit`}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-full"
                >
                    <HiPencil className="h-5 w-5" />
                </Link>
                )}

            </div>
        </div>

          {/* Description */}
          {pin.description && (
            <p className="text-slate-700 leading-relaxed mb-4">{pin.description}</p>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-slate-100 text-slate-600 text-sm px-3 py-1 rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <hr className="border-slate-100 my-4" />

          {/* Author card */}
          <div className="flex items-center gap-3 mb-4">
            <Link to={`/profile/${pin.authorId}`} className="flex-shrink-0">
              {pin.authorProfilePicture ? (
                <img
                  src={pin.authorProfilePicture}
                  alt={pin.authorName}
                  className="w-11 h-11 rounded-full object-cover"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-semibold text-sm">
                  {getInitials(pin.authorName)}
                </div>
              )}
            </Link>
            <div className="flex-1 min-w-0">
              <Link
                to={`/profile/${pin.authorId}`}
                className="font-semibold text-slate-800 hover:underline block truncate"
              >
                {pin.authorName}
              </Link>
              <p className="text-sm text-slate-500 truncate">@{pin.authorUsername}</p>
            </div>
            {pin.authorRole === 'PHOTOGRAPHER' && (
              <span className={`text-xs font-semibold px-2 py-1 rounded-md flex-shrink-0 ${roleBadge}`}>
                Photographer
              </span>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center gap-6 text-sm text-slate-500 mb-4">

            {/* Likes — clickable */}
            <button
              onClick={handleLike}
              disabled={likeLoading}
              className={`flex items-center gap-1 transition-colors disabled:opacity-60 ${
                liked ? 'text-red-500' : 'text-slate-500 hover:text-red-400'
              }`}
            >
              {liked
                ? <HiHeart className="w-5 h-5" />
                : <HiOutlineHeart className="w-5 h-5" />
              }
              <strong className={liked ? 'text-red-500' : 'text-slate-700'}>
                {likeCount}
              </strong>
              likes
            </button>

            {/* Comments — unchanged */}
            <button
              onClick={() => commentsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="flex items-center gap-1 hover:text-slate-700 transition-colors"
            >
              <HiOutlineChatAlt2 className="w-5 h-5" />
              <strong className="text-slate-700">{pin.commentCount ?? 0}</strong> comments
            </button>
             <div className="flex items-center gap-1">
                <HiOutlineShare className="w-4 h-4" />
                <strong className="text-slate-700">{shareCount}</strong> share
             </div>
             <div className="flex items-center gap-1">
                <HiOutlineBookmark className="w-4 h-4" />
                <strong className="text-slate-700">{saveCount}</strong> saved
             </div>

            {pin.createdAt && (
              <span className="ml-auto">{formatDate(pin.createdAt)}</span>
            )}

          </div>
          <PinActions pin={pin} commentsRef={commentsRef} />
        </div>

        {/* Right Column: Related Pins */}
        <div className="lg:w-1/2">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">More like this</h2>
          {relatedPins.length > 0 ? (
            <PinGrid pins={relatedPins} />
          ) : (
            <p className="text-slate-500 text-center bg-slate-50 p-8 rounded-lg">No related pins found.</p>
          )}
        </div>
          {showShare && (
            <ShareModal
              pin={pin}
              currentUserId={JSON.parse(localStorage.getItem('CURRENT_USER'))?.id}
              onClose={() => setShowShare(false)}
              onSent={handleShareSent}
            />
          )}
      </div>
    </div>
  );
};

export default PinDetail;