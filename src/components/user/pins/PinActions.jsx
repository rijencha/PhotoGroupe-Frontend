import React, { useState, useEffect } from 'react';
import { HiOutlineHeart, HiHeart, HiPencil, HiCheck } from 'react-icons/hi';
import { toggleLikeOnPin, addCommentToPin, updateCommentOnPin } from '../../../services/pins';

const PinActions = ({ pin }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [likes, setLikes] = useState(pin.likes);
    const [comments, setComments] = useState(pin.comments || []);
    const [hasLiked, setHasLiked] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // State for editing comments
    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editingText, setEditingText] = useState('');

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('CURRENT_USER'));
        if (user) {
            setCurrentUser(user);
            // Check if the current user has liked this pin
            setHasLiked(pin.likedBy?.includes(user.id) || false);
        }
    }, [pin.likedBy]);

    const handleLike = async () => {
        if (!currentUser) return; // Must be logged in
        try {
            const updatedPin = await toggleLikeOnPin(pin.id, currentUser.id);
            setLikes(updatedPin.likes);
            setHasLiked(updatedPin.likedBy.includes(currentUser.id));
        } catch (error) {
            console.error("Failed to update like:", error);
        }
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!commentText.trim() || !currentUser) return;
        setIsSubmitting(true);
        try {
            const updatedPin = await addCommentToPin(pin.id, comments, {
                authorId: currentUser.id, // Add authorId to the comment
                authorName: currentUser.name,
                text: commentText,
            });
            setComments(updatedPin.comments);
            setCommentText('');
        } catch (error) {
            console.error("Failed to add comment:", error);
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const handleEditComment = (comment) => {
        setEditingCommentId(comment.id);
        setEditingText(comment.text);
    };

    const handleUpdateComment = async (commentId) => {
        if (!editingText.trim()) return;
        try {
            const updatedPin = await updateCommentOnPin(pin.id, commentId, editingText);
            setComments(updatedPin.comments);
            setEditingCommentId(null);
            setEditingText('');
        } catch (error) {
            console.error("Failed to update comment:", error);
        }
    };


    return (
        <div className="mt-8 border-t pt-4">
            <div className="flex items-center justify-between py-2">
                <button onClick={handleLike} className={`flex items-center gap-2 ${hasLiked ? 'text-red-500' : 'text-slate-600 hover:text-red-500'}`}>
                    {hasLiked ? <HiHeart className="h-6 w-6" /> : <HiOutlineHeart className="h-6 w-6" />}
                    <span className="text-md font-medium">{likes} Likes</span>
                </button>
            </div>
            <h2 className="font-bold text-lg mt-4">Comments ({comments.length})</h2>
            <div className="space-y-3 mt-3 max-h-60 overflow-y-auto pr-2">
                {comments.map(comment => (
                    <div key={comment.id} className="text-sm group">
                        <div className="flex justify-between items-start">
                           {editingCommentId === comment.id ? (
                                <div className="flex-grow flex gap-2">
                                    <input type="text" value={editingText} onChange={(e) => setEditingText(e.target.value)} className="w-full text-sm px-2 py-1 border border-gray-300 rounded-md"/>
                                    <button onClick={() => handleUpdateComment(comment.id)} className="text-green-600 hover:text-green-700"><HiCheck className="h-5 w-5"/></button>
                                </div>
                           ) : (
                                <p>
                                    <span className="font-semibold text-slate-800">{comment.authorName}</span>
                                    <span className="text-slate-600 ml-2">{comment.text}</span>
                                </p>
                           )}

                            {currentUser && currentUser.id === comment.authorId && editingCommentId !== comment.id && (
                                <button onClick={() => handleEditComment(comment)} className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-slate-700">
                                    <HiPencil className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            <form onSubmit={handleCommentSubmit} className="mt-4 flex gap-2">
                <input type="text" value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Add a comment..." className="block w-full text-sm px-4 py-2 border border-gray-300 rounded-full focus:outline-none"/>
                <button type="submit" disabled={isSubmitting || !commentText.trim()} className="bg-sky-500 text-white px-4 py-2 rounded-full font-semibold hover:bg-sky-600 text-sm disabled:bg-slate-400">
                    Post
                </button>
            </form>
        </div>
    );
};

export default PinActions;