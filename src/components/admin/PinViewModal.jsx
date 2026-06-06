// components/admin/PinViewModal.jsx
import { useNavigate } from 'react-router-dom';
import { HiOutlineHeart, HiOutlineChatAlt2, HiOutlineUser, HiOutlineBan, HiOutlineCheckCircle, HiX } from 'react-icons/hi';

const PinViewModal = ({ pin, onClose }) => {
  const navigate = useNavigate();
  const isSuspended = pin.suspended || pin.status === 'SUSPENDED';

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-800 text-lg">Pin Details</h2>
          <button onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors">
            <HiX className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-6 flex flex-col sm:flex-row gap-6">
          {/* Image */}
          <div className="sm:w-1/2 shrink-0">
            <img
              src={pin.imageUrl}
              alt={pin.title}
              className="w-full object-cover bg-gray-200 transition duration-300 group-hover:scale-105"
            />
          </div>

          {/* Details */}
          <div className="flex-1 space-y-4">
            {/* Status badge */}
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold
              ${isSuspended ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
              {isSuspended
                ? <><HiOutlineBan className="w-3.5 h-3.5" /> Suspended</>
                : <><HiOutlineCheckCircle className="w-3.5 h-3.5" /> Active</>}
            </span>

            {/* Title */}
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Title</p>
              <p className="text-slate-800 font-semibold">{pin.title}</p>
            </div>

            {/* Author */}
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Author</p>
              <div className="flex items-center gap-2">
                {pin.authorProfilePicture ? (
                  <img src={pin.authorProfilePicture} className="w-7 h-7 rounded-full object-cover" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center">
                    <HiOutlineUser className="w-4 h-4 text-slate-400" />
                  </div>
                )}
                <span className="text-slate-700 text-sm">{pin.authorName}</span>
              </div>
            </div>

            {/* Description */}
            {pin.description && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Description</p>
                <p className="text-slate-600 text-sm leading-relaxed">{pin.description}</p>
              </div>
            )}

            {/* Category */}
            {pin.categoryName && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Category</p>
                <span className="px-2 py-0.5 bg-sky-50 text-sky-700 rounded-full text-xs font-medium">
                  {pin.categoryName}
                </span>
              </div>
            )}

            {/* Stats */}
            <div className="flex gap-4">
              <div className="flex items-center gap-1.5 text-slate-600 text-sm">
                <HiOutlineHeart className="w-4 h-4 text-pink-500" />
                <span>{pin.likeCount ?? 0} likes</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600 text-sm">
                <HiOutlineChatAlt2 className="w-4 h-4 text-violet-500" />
                <span>{pin.commentCount ?? 0} comments</span>
              </div>
            </div>

            {/* Tags */}
            {pin.tags && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Tags</p>
                <p className="text-slate-500 text-xs">{pin.tags}</p>
              </div>
            )}

            {/* Suspension reason */}
            {isSuspended && pin.suspensionReason && (
              <div className="bg-rose-50 border border-rose-100 rounded-lg p-3">
                <p className="text-xs font-semibold text-rose-600 uppercase tracking-wider mb-0.5">
                  Suspension Reason
                </p>
                <p className="text-rose-700 text-sm">{pin.suspensionReason}</p>
              </div>
            )}

            {/* Created at */}
            {pin.createdAt && (
              <p className="text-xs text-slate-400">
                Posted {new Date(pin.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric', month: 'long', day: 'numeric'
                })}
              </p>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => { navigate(`/pin/${pin.id}`); onClose(); }}
                className="flex-1 py-2 border border-slate-200 rounded-lg text-slate-600 text-sm hover:bg-slate-50 transition-colors">
                Open Pin Page ↗
              </button>
              <button onClick={onClose}
                className="flex-1 py-2 bg-slate-800 text-white rounded-lg text-sm hover:bg-slate-700 transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PinViewModal;