// PinActions.jsx
import React, { useState, useEffect, useRef } from 'react';
import { HiCheck, HiDotsHorizontal, HiHeart, HiOutlineHeart, HiOutlinePaperAirplane, HiReply, HiOutlineBan, HiOutlineFlag } from 'react-icons/hi';

import {
  addCommentToPin,
  deleteCommentOnPin,
  getCommentsByPinId,
  toggleCommentLike,
  replyToComment,
  updateCommentOnPin
} from '../../../services/pinFeed';

import { restrictUser, RESTRICTION_TYPES } from '../../../services/restrictService'; // ← adjust to actual filename

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });

// ── CommentNode lives OUTSIDE PinActions to avoid stale closures ──────────────
const CommentNode = ({
  comment, depth,
  currentUser, editingCommentId, editingText,
  setEditingText, setEditingCommentId,
  openMenuId, setOpenMenuId,
  commentLikes, replyingToId, setReplyingToId,
  replyText, setReplyText, replySubmitting, replyError,
  restrictingId,
  menuRef, onUpdate, onDelete, onLike, onReply, onRestrictAuthor,
}) => {
  const likeState = commentLikes[comment.id] ?? {
    liked: comment.likedByCurrentUser ?? false,
    count: comment.likeCount ?? 0,
  };
  const isOwner = currentUser && Number(currentUser.id) === comment.authorId;

  return (
    <div className={depth > 0 ? 'ml-8 mt-1 border-l-2 border-slate-100 dark:border-slate-800 pl-3' : ''}>
      <div className="group py-2">
        <div className="flex items-start gap-2">

          {/* Avatar */}
          <div className="flex-shrink-0">
            {comment.authorProfilePicture ? (
              <img
                src={comment.authorProfilePicture}
                alt={comment.authorUsername}
                className={`rounded-full object-cover ${depth > 0 ? 'w-6 h-6' : 'w-8 h-8'}`}
              />
            ) : (
              <div className={`rounded-full bg-sky-100 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 flex items-center justify-center font-semibold ${depth > 0 ? 'w-6 h-6 text-[10px]' : 'w-8 h-8 text-xs'}`}>
                {comment.authorUsername?.[0]?.toUpperCase() ?? '?'}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {editingCommentId === comment.id ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && onUpdate(comment.id)}
                  className="w-full text-sm px-2 py-1 border border-gray-300 dark:border-slate-700 rounded-md bg-white dark:bg-black text-slate-800 dark:text-slate-100 focus:outline-none focus:border-sky-300 dark:focus:border-sky-500"
                  autoFocus
                />
                <button onClick={() => onUpdate(comment.id)} className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 flex-shrink-0">
                  <HiCheck className="h-4 w-4" />
                </button>
                <button onClick={() => setEditingCommentId(null)} className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 text-xs flex-shrink-0 self-center">
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-baseline gap-2">
                  <span className={`font-semibold text-slate-800 dark:text-slate-100 ${depth > 0 ? 'text-xs' : 'text-sm'}`}>
                    {comment.authorUsername}
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">{formatDate(comment.createdAt)}</span>
                  {comment.edited && (
                    <span className="text-xs text-slate-400 dark:text-slate-500 italic">edited</span>
                  )}
                </div>
                <p className={`text-slate-600 dark:text-slate-300 mt-0.5 ${depth > 0 ? 'text-xs' : 'text-sm'}`}>
                  {comment.text}
                </p>

                {/* Like + Reply */}
                <div className="flex items-center gap-3 mt-1.5">
                  <button
                    onClick={() => onLike(comment.id)}
                    className={`flex items-center gap-1 text-xs transition-colors ${
                      likeState.liked ? 'text-red-500 dark:text-red-400' : 'text-slate-400 dark:text-slate-500 hover:text-red-400 dark:hover:text-red-400'
                    }`}
                  >
                    {likeState.liked
                      ? <HiHeart className="w-3 h-3" />
                      : <HiOutlineHeart className="w-3 h-3" />
                    }
                    <span>{likeState.count > 0 ? likeState.count : 'Like'}</span>
                  </button>

                  {/* Only top-level comments get Reply button */}
                  {depth === 0 && (
                    <button
                      onClick={() => {
                        setReplyingToId(replyingToId === comment.id ? null : comment.id);
                        setReplyText('');
                      }}
                      className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500 hover:text-sky-500 dark:hover:text-sky-400 transition-colors"
                    >
                      <HiReply className="w-3 h-3" />
                      <span>Reply</span>
                    </button>
                  )}
                </div>

                {/* Reply input */}
                {replyingToId === comment.id && (
                  <>
                    <form onSubmit={(e) => onReply(e, comment.id)} className="flex gap-2 mt-2">
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && onReply(e, comment.id)}
                        placeholder={`Reply to ${comment.authorUsername}…`}
                        className="flex-1 text-xs px-3 py-1.5 border border-gray-200 dark:border-slate-700 rounded-full bg-white dark:bg-black text-slate-800 dark:text-slate-100 focus:outline-none focus:border-sky-300 dark:focus:border-sky-500"
                        autoFocus
                      />
                      <button
                        type="submit"
                        disabled={replySubmitting || !replyText.trim()}
                        className="text-xs bg-sky-500 dark:bg-sky-500 text-white px-3 py-1.5 rounded-full hover:bg-sky-600 dark:hover:bg-sky-400 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:cursor-not-allowed transition-colors"
                      >
                        {replySubmitting ? '…' : 'Send'}
                      </button>
                    </form>
                    {replyError && (
                      <p className="text-xs text-red-500 dark:text-red-400 mt-1">{replyError}</p>
                    )}
                  </>
                )}
              </>
            )}
          </div>

          {/* ··· Menu */}
          {editingCommentId !== comment.id && (
            <div className="relative flex-shrink-0" ref={openMenuId === comment.id ? menuRef : null}>
              <button
                onClick={() => setOpenMenuId(openMenuId === comment.id ? null : comment.id)}
                className="opacity-0 group-hover:opacity-100 p-1 rounded-full text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              >
                <HiDotsHorizontal className="h-3.5 w-3.5" />
              </button>

              {openMenuId === comment.id && (
                <div className="absolute right-0 top-6 z-10 bg-white dark:bg-black border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg py-1 w-40 text-sm">
                  {isOwner ? (
                    <>
                      <button
                        onClick={() => {
                          setEditingCommentId(comment.id);
                          setEditingText(comment.text);
                          setOpenMenuId(null);
                        }}
                        className="w-full text-left px-4 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => onDelete(comment.id)}
                        className="w-full text-left px-4 py-2 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                      >
                        Delete
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => { alert('Reported'); setOpenMenuId(null); }}
                        className="w-full text-left px-4 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5"
                      >
                      <HiOutlineFlag className="w-3.5 h-3.5" />
                        Report
                      </button>
                      <button
                        onClick={() => onRestrictAuthor(comment.authorId)}
                        disabled={restrictingId === comment.authorId}
                        className="w-full text-left px-4 py-2 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors disabled:opacity-50 flex items-center gap-1.5"
                      >
                        <HiOutlineBan className="h-3.5 w-3.5" />
                        {restrictingId === comment.authorId ? 'Restricting…' : 'Restrict'}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Replies from API — already nested by backend */}
      {comment.replies?.filter(r => !r.deleted).map((reply) => (
        <CommentNode
          key={reply.id}
          comment={reply}
          depth={depth + 1}
          currentUser={currentUser}
          editingCommentId={editingCommentId}
          editingText={editingText}
          setEditingText={setEditingText}
          setEditingCommentId={setEditingCommentId}
          openMenuId={openMenuId}
          setOpenMenuId={setOpenMenuId}
          commentLikes={commentLikes}
          replyingToId={replyingToId}
          setReplyingToId={setReplyingToId}
          replyText={replyText}
          setReplyText={setReplyText}
          replySubmitting={replySubmitting}
          replyError={replyError}
          restrictingId={restrictingId}
          menuRef={menuRef}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onLike={onLike}
          onReply={onReply}
          onRestrictAuthor={onRestrictAuthor}
        />
      ))}
    </div>
  );
};

// ── PinActions ────────────────────────────────────────────────────────────────
const PinActions = ({ pin, commentsRef }) => {
  const [currentUser, setCurrentUser]           = useState(null);
  const [comments, setComments]                 = useState([]);
  const [commentsLoading, setCommentsLoading]   = useState(true);
  const [commentText, setCommentText]           = useState('');
  const [isSubmitting, setIsSubmitting]         = useState(false);
  const [commentError, setCommentError]         = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingText, setEditingText]           = useState('');
  const [openMenuId, setOpenMenuId]             = useState(null);
  const [commentLikes, setCommentLikes]         = useState({});
  const [replyingToId, setReplyingToId]         = useState(null);
  const [replyText, setReplyText]               = useState('');
  const [replySubmitting, setReplySubmitting]   = useState(false);
  const [replyError, setReplyError]             = useState('');
  const [restrictingId, setRestrictingId]       = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('CURRENT_USER'));
    if (user) setCurrentUser(user);
  }, []);

  useEffect(() => {
    const fetchComments = async () => {
      setCommentsLoading(true);
      try {
        const data = await getCommentsByPinId(pin.id);
        setComments(data);

        const likeMap = {};
        const seedLikes = (list) => {
          list.forEach((c) => {
            likeMap[c.id] = {
              liked: c.likedByCurrentUser ?? false,
              count: c.likeCount ?? 0,
            };
            if (c.replies?.length) seedLikes(c.replies);
          });
        };
        seedLikes(data);
        setCommentLikes(likeMap);
      } catch (err) {
        console.error('Failed to load comments:', err);
      } finally {
        setCommentsLoading(false);
      }
    };
    fetchComments();
  }, [pin.id]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenMenuId(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ── Add comment ───────────────────────────────────────────────────────────
  const handleCommentSubmit = async (e) => {
    e?.preventDefault();
    if (!commentText.trim() || !currentUser) return;
    setIsSubmitting(true);
    setCommentError('');
    try {
      const newComment = await addCommentToPin(pin.id, commentText.trim());
      setComments((prev) => [...prev, { ...newComment, replies: newComment.replies ?? [] }]);
      setCommentLikes((prev) => ({ ...prev, [newComment.id]: { liked: false, count: 0 } }));
      setCommentText('');
    } catch (err) {
      console.error('Failed to add comment:', err);
      setCommentError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Edit ──────────────────────────────────────────────────────────────────
  const handleUpdateComment = async (commentId) => {
    if (!editingText.trim()) return;
    try {
      const updated = await updateCommentOnPin(commentId, editingText);
      const updateInTree = (list) =>
        list.map((c) =>
          c.id === commentId
            ? { ...c, text: updated.text, edited: true }
            : { ...c, replies: updateInTree(c.replies ?? []) }
        );
      setComments((prev) => updateInTree(prev));
      setEditingCommentId(null);
      setEditingText('');
    } catch (err) {
      console.error('Failed to update comment:', err);
    }
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const handleDeleteComment = async (commentId) => {
    try {
      await deleteCommentOnPin(pin.id, commentId);
      const removeFromTree = (list) =>
        list
          .filter((c) => c.id !== commentId)
          .map((c) => ({ ...c, replies: removeFromTree(c.replies ?? []) }));
      setComments((prev) => removeFromTree(prev));
    } catch (err) {
      console.error('Failed to delete comment:', err);
    } finally {
      setOpenMenuId(null);
    }
  };

  // ── Like ──────────────────────────────────────────────────────────────────
  const handleToggleCommentLike = async (commentId) => {
    const prev = commentLikes[commentId] ?? { liked: false, count: 0 };
    setCommentLikes((s) => ({
      ...s,
      [commentId]: { liked: !prev.liked, count: prev.liked ? prev.count - 1 : prev.count + 1 },
    }));
    try {
      const data = await toggleCommentLike(commentId);
      setCommentLikes((s) => ({
        ...s,
        [commentId]: {
          liked: data?.liked ?? !prev.liked,
          count: data?.likeCount ?? (prev.liked ? prev.count - 1 : prev.count + 1),
        },
      }));
    } catch (err) {
      setCommentLikes((s) => ({ ...s, [commentId]: prev }));
      console.error('Failed to toggle like:', err);
    }
  };

  // ── Reply ─────────────────────────────────────────────────────────────────
  const handleReplySubmit = async (e, parentCommentId) => {
    e.preventDefault();
    if (!replyText.trim() || !currentUser) return;
    setReplySubmitting(true);
    setReplyError('');
    try {
      const newReply = await replyToComment(pin.id, parentCommentId, replyText.trim());
      const addReplyInTree = (list) =>
        list.map((c) =>
          c.id === parentCommentId
            ? { ...c, replies: [...(c.replies ?? []), { ...newReply, replies: [] }] }
            : { ...c, replies: addReplyInTree(c.replies ?? []) }
        );
      setComments((prev) => addReplyInTree(prev));
      setCommentLikes((s) => ({
        ...s,
        [newReply.id]: {
          liked: newReply.likedByCurrentUser ?? false,
          count: newReply.likeCount ?? 0,
        },
      }));
      setReplyText('');
      setReplyingToId(null);
    } catch (err) {
      console.error('Failed to post reply:', err);
      setReplyError(err.message);
    } finally {
      setReplySubmitting(false);
    }
  };

  // ── Restrict comment author ──────────────────────────────────────────────
  const handleRestrictAuthor = async (authorId) => {
    if (restrictingId) return;
    setRestrictingId(authorId);
    try {
      await restrictUser(authorId, RESTRICTION_TYPES.COMMENT);
      // This author can no longer comment on any of your pins going forward.
      // Their existing comment here is left as-is — restriction is forward-only.
    } catch (err) {
      console.error('Failed to restrict user from commenting:', err);
    } finally {
      setRestrictingId(null);
      setOpenMenuId(null);
    }
  };

  const sharedProps = {
    currentUser, editingCommentId, editingText,
    setEditingText, setEditingCommentId,
    openMenuId, setOpenMenuId,
    commentLikes, replyingToId, setReplyingToId,
    replyText, setReplyText, replySubmitting, replyError,
    restrictingId,
    menuRef,
    onUpdate: handleUpdateComment,
    onDelete: handleDeleteComment,
    onLike:   handleToggleCommentLike,
    onReply:  handleReplySubmit,
    onRestrictAuthor: handleRestrictAuthor,
  };

  return (
    <div ref={commentsRef} className="mt-8 border-t dark:border-slate-800 pt-4">
      <h2 className="font-bold text-lg mt-4 mb-3 text-slate-900 dark:text-slate-100">
        Comments ({commentsLoading ? '…' : comments.length})
      </h2>

      <div className="flex flex-col max-h-96 border border-slate-300 dark:border-slate-700 rounded-md overflow-hidden bg-slate-50 dark:bg-black">
        <div className="flex-1 overflow-y-auto scrollbar-hide p-3">

          {commentsLoading && (
            <p className="text-sm text-slate-400 dark:text-slate-500 py-4 text-center">Loading comments…</p>
          )}
          {!commentsLoading && comments.length === 0 && (
            <p className="text-sm text-slate-400 dark:text-slate-500 py-4 text-center">No comments yet. Be the first!</p>
          )}

          {comments.filter(c => !c.deleted).map((comment) => (
            <CommentNode key={comment.id} comment={comment} depth={0} {...sharedProps} />
          ))}
        </div>

        {/* Pinned input */}
        <div className="border-t border-slate-300 dark:border-slate-700 p-3 bg-slate-100 dark:bg-black flex flex-col gap-1">
          <div className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleCommentSubmit(e)}
              placeholder="Add a comment..."
              className="flex-1 text-sm px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-full bg-white dark:bg-black text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-300 dark:focus:border-sky-500"
            />
            <button
              onClick={handleCommentSubmit}
              disabled={isSubmitting || !commentText.trim()}
              className="text-sky-500 dark:text-sky-400 hover:text-sky-600 dark:hover:text-sky-300 disabled:text-slate-300 dark:disabled:text-slate-700 transition-colors"
            >
              <HiOutlinePaperAirplane className="h-5 w-5 rotate-90" />
            </button>
          </div>
          {commentError && (
            <p className="text-xs text-red-500 dark:text-red-400 px-2">{commentError}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PinActions;