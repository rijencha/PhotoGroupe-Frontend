import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getPinById, getShareCount, togglePinLike, toggleSavePin, getRelatedPins, downloadPin } from '../../services/pinFeed';
import {
  excludePin,
  excludeCategory,
  restrictUser,
  unrestrictUser,
  getRestrictionsOn,
  RESTRICTION_TYPES,
} from '../../services/restrictService'; // ← adjust to actual filename
import PinActions from '../../components/user/pins/PinActions';
import PinGrid from '../../components/user/pins/PinGrid';
import {
  HiOutlineArrowLeft, HiOutlineChatAlt2, HiOutlineHeart, HiPencil,
  HiOutlineDownload, HiOutlineShare, HiOutlineBookmark, HiBookmark,
  HiHeart, HiOutlineDotsVertical, HiOutlineBan, HiBan,
  HiOutlineFlag,
} from 'react-icons/hi';
import ShareModal from '../../components/user/pins/ShareModel';
import ReportModal from '../../components/admin/report/ReportModel';
import { REPORT_CONTEXT_TYPES } from '../../constants/reportConstants';
import { HiOutlineEyeSlash, HiOutlineNoSymbol } from 'react-icons/hi2';

const formatDate = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
};

const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

const roleBadgeClass = {
  ADMIN:     'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  MODERATOR: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
  USER:      'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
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
  const [downloadCount, setDownloadCount] = useState(0);
  const [showReportModal, setShowReportModal] = useState(false);
  const commentsRef = useRef(null);

  // ── Not-interested menu ──────────────────────────────────────────────────
  const [showNotInterestedMenu, setShowNotInterestedMenu] = useState(false);
  const [notInterestedLoading, setNotInterestedLoading] = useState(false);
  const [notInterestedDone, setNotInterestedDone] = useState(false); // pin/category just excluded

  // ── Comment restriction on this pin's author ─────────────────────────────
  const [commentsRestricted, setCommentsRestricted] = useState(false);
  const [restrictLoading, setRestrictLoading] = useState(false);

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
        const authorIsMe = currentUser && pinData.authorId === currentUser.id;
        setIsAuthor(authorIsMe);

        setShareCount(pinData.shareCount ?? 0);
        setSaveCount(pinData.saveCount ?? 0);
        setDownloadCount(pinData.downloadCount ?? 0);
        setIsSaved(
            pinData.savedByCurrentUser ??
            pinData.saved ??
            false
        );

        // Check if we've already restricted this author from commenting toward us
        if (!authorIsMe) {
          try {
            const restrictions = await getRestrictionsOn(pinData.authorId);
            const types = restrictions?.restrictedTypes ?? [];
            setCommentsRestricted(types.includes(RESTRICTION_TYPES.COMMENT));
          } catch (err) {
            console.error('Failed to load restriction state', err);
          }
        }

        try {
          const related = await getRelatedPins(pinId);
          setRelatedPins(related);
        } catch (err) {
          console.error('Failed to load related pins', err);
        }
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

    downloadPin(pin.id)
    .then((res) => {
      if (typeof res?.downloadCount === 'number') setDownloadCount(res.downloadCount);
      else setDownloadCount((c) => c + 1);
    })
    .catch((err) => console.error('Failed to record download', err));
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
      setShareCount(count);
    } catch (err) {
      console.error('Failed to fetch share count', err);
      setShareCount(prev => prev + 1);
    }
  };

  const handleLike = async () => {
    if (likeLoading) return;
    setLikeLoading(true);
    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikeCount((c) => wasLiked ? c - 1 : c + 1);
    try {
      const data = await togglePinLike(pin.id);
      if (data?.likeCount !== undefined) setLikeCount(data.likeCount);
      if (data?.liked !== undefined) setLiked(data.liked);
    } catch (err) {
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
    setIsSaved(!wasSaved);
    setSaveCount((c) => wasSaved ? c - 1 : c + 1);
    try {
        const res = await toggleSavePin(pin.id);
        if (typeof res?.saved === 'boolean') setIsSaved(res.saved);
        if (typeof res?.saveCount === 'number') setSaveCount(res.saveCount);
    } catch (err) {
        setIsSaved(prev => !prev);
        console.error(err);
    } finally {
        setSaving(false);
    }
  };

  // ── Not interested: pin ───────────────────────────────────────────────────
  const handleNotInterestedPin = async () => {
    if (notInterestedLoading) return;
    setNotInterestedLoading(true);
    try {
      await excludePin(pin.id);
      setNotInterestedDone(true);
      setShowNotInterestedMenu(false);
      // This pin should no longer surface in the viewer's feed — nothing more to do here
    } catch (err) {
      console.error('Failed to mark pin as not interested', err);
    } finally {
      setNotInterestedLoading(false);
    }
  };

  // ── Not interested: category ─────────────────────────────────────────────
  const handleNotInterestedCategory = async () => {
    if (notInterestedLoading || !pin.categoryId) return;
    setNotInterestedLoading(true);
    try {
      await excludeCategory(pin.categoryId);
      setNotInterestedDone(true);
      setShowNotInterestedMenu(false);
    } catch (err) {
      console.error('Failed to mark category as not interested', err);
    } finally {
      setNotInterestedLoading(false);
    }
  };

  // ── Restrict / unrestrict comments from this author ──────────────────────
  const handleToggleCommentRestriction = async () => {
    if (restrictLoading) return;
    setRestrictLoading(true);
    const wasRestricted = commentsRestricted;
    setCommentsRestricted(!wasRestricted); // optimistic
    try {
      if (wasRestricted) {
        await unrestrictUser(pin.authorId, RESTRICTION_TYPES.COMMENT);
      } else {
        await restrictUser(pin.authorId, RESTRICTION_TYPES.COMMENT);
      }
    } catch (err) {
      setCommentsRestricted(wasRestricted); // roll back
      console.error('Failed to update comment restriction', err);
    } finally {
      setRestrictLoading(false);
    }
  };

  if (loading) return <p className="text-center py-12 text-slate-600 dark:text-slate-300">Loading pin...</p>;
  if (error)   return <p className="text-center text-red-500 dark:text-red-400 py-12">{error}</p>;
  if (!pin)    return <p className="text-center py-12 text-slate-600 dark:text-slate-300">Pin not found.</p>;

  const tags = pin.tags ? pin.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];
  const roleBadge = roleBadgeClass[pin.authorRole] ?? 'bg-sky-800 text-sky-100 dark:bg-sky-950 dark:text-sky-300';

  return (
    <div>
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 mb-6 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-semibold"
      >
        <HiOutlineArrowLeft /> Back
      </button>

      {notInterestedDone && (
        <div className="mb-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm px-4 py-2 rounded-md">
          Got it — you'll see less content like this.
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 lg:items-start">

        <div className="w-full lg:w-[45%] bg-white dark:bg-black p-6 sm:p-8 rounded-md shadow-lg dark:shadow-black/40">

          {pin.imageUrl && (
            <div className="relative group mb-6">
              <img
                src={pin.imageUrl}
                alt={pin.title}
                className="w-full max-h-[500px] object-contain rounded-md bg-slate-50 dark:bg-slate-800"
              />
            </div>
          )}

          <div className="flex justify-between items-start gap-4 mb-4">
            <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{pin.title}</h1>

            <div className="flex items-center gap-2 flex-shrink-0">

                <button
                onClick={handleDownload}
                title="Download image"
                className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 p-2 rounded-full transition"
                >
                <HiOutlineDownload className="h-5 w-5" />
                </button>

                <div className="relative">
                <button
                    onClick={handleShare}
                    title="Share"
                    className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 p-2 rounded-full transition"
                >
                    <HiOutlineShare className="h-5 w-5" />
                </button>
                {shareMsg && (
                    <span className="absolute right-10 top-1/2 -translate-y-1/2 bg-slate-800 dark:bg-slate-700 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                    {shareMsg}
                    </span>
                )}
                </div>

                <button
                onClick={handleSave}
                title={isSaved ? 'Unsave' : 'Save'}
                className={`p-2 rounded-full transition ${
                    isSaved
                    ? 'bg-sky-500 hover:bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
                >
                <HiOutlineBookmark className="h-5 w-5" />
                </button>

                {isAuthor && (
                <Link
                    to={`/pin/${pin.id}/edit`}
                    className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 p-2 rounded-full"
                >
                    <HiPencil className="h-5 w-5" />
                </Link>
                )}

                {/* "•••" menu — hidden for the pin's own author */}
                {!isAuthor && (
                  <div className="relative">
                    <button
                      onClick={() => setShowNotInterestedMenu((v) => !v)}
                      title="More options"
                      className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 p-2 rounded-full transition"
                    >
                      <HiOutlineDotsVertical className="h-5 w-5" />
                    </button>
                    {showNotInterestedMenu && (
                      <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md shadow-lg z-10 overflow-hidden">
                        <button
                          onClick={() => {
                            setShowNotInterestedMenu(false);
                            setShowReportModal(true);
                          }}
                          className="w-full flex items-center gap-2 text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 border-t border-slate-100 dark:border-slate-800"
                        >
                          <HiOutlineFlag className="h-4 w-4 flex-shrink-0" />
                          Report this pin
                        </button>
                        <button
                          onClick={handleNotInterestedPin}
                          disabled={notInterestedLoading}
                          className="w-full flex items-center gap-2 text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
                        >
                          <HiOutlineEyeSlash className="h-4 w-4 flex-shrink-0" />
                          Not interested in this pin
                        </button>

                        {pin.categoryId && (
                          <button
                            onClick={handleNotInterestedCategory}
                            disabled={notInterestedLoading}
                            className="w-full flex items-center gap-2 text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 border-t border-slate-100 dark:border-slate-800"
                          >
                            <HiOutlineNoSymbol className="h-4 w-4 flex-shrink-0" />
                            Not interested in {pin.categoryName || 'this category'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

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
                <div className="w-11 h-11 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 flex items-center justify-center font-semibold text-sm">
                  {getInitials(pin.authorName)}
                </div>
              )}
            </Link>
            <div className="flex-1 min-w-0">
              <Link
                to={`/profile/${pin.authorId}`}
                className="font-semibold text-slate-800 dark:text-slate-100 hover:underline block truncate"
              >
                {pin.authorName}
              </Link>
              <p className="text-sm text-slate-500 dark:text-slate-400 truncate">@{pin.authorUsername}</p>
            </div>
            {pin.authorRole === 'PHOTOGRAPHER' && (
              <span className={`text-xs font-semibold px-2 py-1 rounded-md flex-shrink-0 ${roleBadge}`}>
                Photographer
              </span>
            )}

            {/* Restrict this author from commenting toward you */}
            {/* {!isAuthor && (
              <button
                onClick={handleToggleCommentRestriction}
                disabled={restrictLoading}
                title={commentsRestricted ? 'Allow comments from this user again' : 'Stop this user from commenting on your posts'}
                className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-md flex-shrink-0 transition disabled:opacity-50 ${
                  commentsRestricted
                    ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {commentsRestricted ? <HiBan className="h-4 w-4" /> : <HiOutlineBan className="h-4 w-4" />}
                {commentsRestricted ? 'Restricted' : 'Restrict comments'}
              </button>
            )} */}
          </div>

          <div className="flex items-center gap-6 text-sm text-slate-500 dark:text-slate-400 mb-4">
            <button
              onClick={handleLike}
              disabled={likeLoading}
              className={`flex items-center gap-1 transition-colors disabled:opacity-60 ${
                liked ? 'text-red-500' : 'text-slate-500 dark:text-slate-400 hover:text-red-400'
              }`}
            >
              {liked ? <HiHeart className="w-5 h-5" /> : <HiOutlineHeart className="w-5 h-5" />}
              <strong className={liked ? 'text-red-500' : 'text-slate-700 dark:text-slate-200'}>
                {likeCount}
              </strong>
              likes
            </button>

            <button
              onClick={() => commentsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            >
              <HiOutlineChatAlt2 className="w-5 h-5" />
              <strong className="text-slate-700 dark:text-slate-200">{pin.commentCount ?? 0}</strong> comments
            </button>
             <div className="flex items-center gap-1">
                <HiOutlineShare className="w-4 h-4" />
                <strong className="text-slate-700 dark:text-slate-200">{shareCount}</strong> share
             </div>
             <div className="flex items-center gap-1">
                <HiOutlineBookmark className="w-4 h-4" />
                <strong className="text-slate-700 dark:text-slate-200">{saveCount}</strong> saved
             </div>

            {pin.createdAt && (
              <span className="ml-auto">{formatDate(pin.createdAt)}</span>
            )}

          </div>
          <PinActions pin={pin} commentsRef={commentsRef} />
        </div>

        <div className="w-full lg:w-[50%] lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto scrollbar-hide scroll-smooth">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">More like this</h2>
          {relatedPins.length > 0 ? (
            <PinGrid pins={relatedPins} columns="related" maxCols={3}/>
          ) : (
            <p className="text-slate-500 dark:text-slate-400 text-center bg-slate-50 dark:bg-black p-8 rounded-lg">No related pins found.</p>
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
          {showReportModal && (
            <ReportModal
              reportedUserId={pin.authorId}
              contextType={REPORT_CONTEXT_TYPES.PIN}
              contextId={pin.id}
              onClose={() => setShowReportModal(false)}
            />
          )}
      </div>
    </div>
  );
};

export default PinDetail;