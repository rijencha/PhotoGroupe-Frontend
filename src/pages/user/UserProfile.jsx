import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getUserById, updateUser,
  acceptFriendRequest, declineOrCancelFriendRequest, removeFriend,
} from '../../services/users';
import { getPinsByAuthorId } from '../../services/pins';
import PinGrid from '../../components/user/pins/PinGrid';
import {
  HiOutlineTag, HiOutlineMail, HiOutlineChatAlt2,
  HiOutlineUserAdd, HiOutlineUserRemove,
  HiOutlineX, HiOutlineCheck, HiOutlinePhotograph,
  HiOutlinePencil, HiPlus,
} from 'react-icons/hi';

// ─── Avatar Upload ────────────────────────────────────────────────────────────

const AvatarUpload = ({ name, isOwner }) => {
  const [imgSrc, setImgSrc] = useState(null);
  const inputRef = useRef(null);

  const initials = name
    ? name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setImgSrc(ev.target.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="relative inline-block">
      <div className="h-24 w-24 rounded-full ring-4 ring-white shadow-xl overflow-hidden bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center select-none">
        {imgSrc ? (
          <img src={imgSrc} alt="Profile" className="h-full w-full object-cover" />
        ) : (
          <span className="text-2xl font-extrabold text-white">{initials}</span>
        )}
      </div>

      {isOwner && (
        <>
          <button
            onClick={() => inputRef.current?.click()}
            className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 text-white border-2 border-white shadow-md hover:bg-sky-600 transition"
            title={imgSrc ? 'Change photo' : 'Add photo'}
          >
            {imgSrc
              ? <HiOutlinePencil className="h-3.5 w-3.5" />
              : <HiPlus className="h-4 w-4" />
            }
          </button>
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </>
      )}
    </div>
  );
};

// ─── Stat Card ────────────────────────────────────────────────────────────────

const StatCard = ({ label, value }) => (
  <div className="flex flex-col items-center gap-1 bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4">
    <span className="text-2xl font-extrabold text-slate-800">{value}</span>
    <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">{label}</span>
  </div>
);

// ─── Action Button ────────────────────────────────────────────────────────────

const ActionButton = ({ onClick, icon: Icon, label, variant = 'primary' }) => {
  const variants = {
    primary:   'bg-sky-500 hover:bg-sky-600 text-white border-transparent',
    secondary: 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200',
    danger:    'bg-white hover:bg-red-50 text-red-500 border-red-200',
    success:   'bg-emerald-500 hover:bg-emerald-600 text-white border-transparent',
  };
  return (
    <button onClick={onClick}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-200 ${variants[variant]}`}>
      {Icon && <Icon className="h-4 w-4" />}
      {label}
    </button>
  );
};

// ─── Section Card ─────────────────────────────────────────────────────────────

const SectionCard = ({ title, icon: Icon, children }) => (
  <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
    <div className="flex items-center gap-2 px-6 py-4 border-b border-slate-100">
      {Icon && <Icon className="h-5 w-5 text-sky-500" />}
      <h2 className="text-base font-bold text-slate-800">{title}</h2>
    </div>
    <div className="px-6 py-5">{children}</div>
  </div>
);

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const Skeleton = () => (
  <div className="animate-pulse space-y-6">
    <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">
      <div className="h-28 bg-slate-100" />
      <div className="px-8 pb-8">
        <div className="flex gap-5 -mt-10 items-end">
          <div className="w-20 h-20 bg-slate-200 rounded-full ring-4 ring-white flex-shrink-0" />
          <div className="flex-1 space-y-2 pb-1">
            <div className="h-5 bg-slate-200 rounded w-1/3" />
            <div className="h-3 bg-slate-100 rounded w-1/4" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-6">
          {[...Array(3)].map((_,i) => <div key={i} className="h-16 bg-slate-100 rounded-2xl" />)}
        </div>
      </div>
    </div>
    <div className="bg-white border border-slate-100 rounded-2xl p-6 space-y-3">
      <div className="h-4 bg-slate-200 rounded w-1/5" />
      <div className="flex gap-2">
        {[...Array(4)].map((_,i) => <div key={i} className="h-7 bg-slate-100 rounded-full w-20" />)}
      </div>
    </div>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const UserProfile = () => {
  const { userId } = useParams();
  const navigate   = useNavigate();

  const [profileUser, setProfileUser] = useState(null);
  const [userPins,    setUserPins]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const userStored = JSON.parse(localStorage.getItem('CURRENT_USER'));
      if (!userStored) {
        const [profileData, pinsData] = await Promise.all([getUserById(userId), getPinsByAuthorId(userId)]);
        setProfileUser(profileData);
        setUserPins(pinsData);
        setCurrentUser(null);
        return;
      }
      const [fullCurrentUser, profileData, pinsData] = await Promise.all([
        getUserById(userStored.id), getUserById(userId), getPinsByAuthorId(userId),
      ]);
      setCurrentUser(fullCurrentUser);
      setProfileUser(profileData);
      setUserPins(pinsData);
    } catch (err) {
      setError('Could not load user profile.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfileData(); }, [userId]);

  const handleMessage        = () => navigate(`/messages/${profileUser.id}`);
  const handleCancelRequest  = async () => { await declineOrCancelFriendRequest(currentUser.id, profileUser.id); fetchProfileData(); };
  const handleAcceptRequest  = async () => { await acceptFriendRequest(currentUser.id, profileUser.id);          fetchProfileData(); };
  const handleDeclineRequest = async () => { await declineOrCancelFriendRequest(currentUser.id, profileUser.id); fetchProfileData(); };

  const handleSendRequest = async () => {
    try {
      const [sender, receiver] = await Promise.all([getUserById(currentUser.id), getUserById(profileUser.id)]);
      await Promise.all([
        updateUser(sender.id,   { friendRequestsSent:     [...(sender.friendRequestsSent     || []), receiver.id] }),
        updateUser(receiver.id, { friendRequestsReceived: [...(receiver.friendRequestsReceived || []), sender.id] }),
      ]);
      fetchProfileData();
    } catch (err) {
      console.error('Failed to send friend request:', err);
      setError('There was an error sending the friend request.');
    }
  };

  const handleRemoveFriend = async () => {
    if (window.confirm(`Remove ${profileUser.name} as a friend?`)) {
      await removeFriend(currentUser.id, profileUser.id);
      fetchProfileData();
    }
  };

  const renderFriendshipActions = () => {
    if (!currentUser || currentUser.id === profileUser.id) return null;

    const isFriend        = currentUser.friends?.includes(profileUser.id);
    const requestSentByMe = currentUser.friendRequestsSent?.includes(profileUser.id);
    const requestReceived = currentUser.friendRequestsReceived?.includes(profileUser.id);

    if (isFriend) return (
      <div className="flex flex-wrap gap-2">
        <ActionButton onClick={handleMessage}      icon={HiOutlineChatAlt2}   label="Message"  variant="success" />
        <ActionButton onClick={handleRemoveFriend} icon={HiOutlineUserRemove} label="Unfriend" variant="danger"  />
      </div>
    );
    if (requestSentByMe) return (
      <ActionButton onClick={handleCancelRequest} icon={HiOutlineX} label="Cancel Request" variant="secondary" />
    );
    if (requestReceived) return (
      <div className="flex flex-wrap gap-2">
        <ActionButton onClick={handleAcceptRequest}  icon={HiOutlineCheck} label="Accept"  variant="primary"   />
        <ActionButton onClick={handleDeclineRequest} icon={HiOutlineX}     label="Decline" variant="secondary" />
      </div>
    );
    return <ActionButton onClick={handleSendRequest} icon={HiOutlineUserAdd} label="Add Friend" variant="primary" />;
  };

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-10"><Skeleton /></div>;

  if (error) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-50 mb-4">
        <HiOutlineX className="h-8 w-8 text-red-400" />
      </div>
      <p className="text-slate-600">{error}</p>
    </div>
  );

  if (!profileUser) return null;

  const isOwner   = currentUser?.id === profileUser.id;
  const firstName = profileUser.name?.split(' ')[0] || 'User';

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">

      {/* ── Hero Card ── */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">

        {/* Cover banner */}
        {/* <div className="h-28 bg-gradient-to-r from-sky-400 via-sky-500 to-indigo-400 relative">
          {isOwner && (
            <button className="absolute bottom-3 right-4 flex items-center gap-1.5 text-xs font-medium text-white/80 hover:text-white bg-black/20 hover:bg-black/30 px-3 py-1.5 rounded-full transition">
              <HiOutlinePencil className="h-3 w-3" /> Edit cover
            </button>
          )}
        </div> */}

        {/* Profile row */}
        <div className="px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">

            {/* Avatar with + button */}
            <AvatarUpload name={profileUser.name} isOwner={isOwner} />

            <div className="flex-1 min-w-0 pb-1">
              <h1 className="text-2xl font-extrabold text-slate-800 leading-tight truncate">
                {profileUser.name}
              </h1>
              <div className="flex items-center gap-1.5 text-sm text-slate-400 mt-0.5">
                <HiOutlineMail className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{profileUser.email}</span>
              </div>
            </div>

            <div className="sm:pb-1 flex flex-col items-end gap-2">
              {renderFriendshipActions()}
              {isOwner && (
                <button className="flex items-center gap-1.5 text-sm font-medium text-slate-500 border border-slate-200 hover:border-slate-300 px-3 py-1.5 rounded-full transition">
                  <HiOutlinePencil className="h-3.5 w-3.5" /> Edit profile
                </button>
              )}
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3 mt-7">
            <StatCard label="Pins"    value={userPins.length}                />
            <StatCard label="Friends" value={profileUser.friends?.length ?? 0} />
            <StatCard label="Joined"  value="2024"                           />
          </div>
        </div>
      </div>

      {/* ── Interests ── */}
      {profileUser.interests?.length > 0 && (
        <SectionCard title="Interests" icon={HiOutlineTag}>
          <div className="flex flex-wrap gap-2">
            {profileUser.interests.map(interest => (
              <span key={interest}
                className="inline-flex items-center gap-1.5 bg-sky-50 text-sky-600 border border-sky-100 text-sm font-medium px-3 py-1.5 rounded-full">
                <HiOutlineTag className="h-3.5 w-3.5" />
                {interest}
              </span>
            ))}
          </div>
        </SectionCard>
      )}

      {/* ── Pins ── */}
      <SectionCard title={`${firstName}'s Pins (${userPins.length})`} icon={HiOutlinePhotograph}>
        {userPins.length > 0 ? (
          <PinGrid pins={userPins} />
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <HiOutlinePhotograph className="h-12 w-12 mb-3 text-slate-200" />
            <p className="text-sm">No pins yet</p>
            <p className="text-xs text-slate-300 mt-1">{firstName} hasn't posted anything yet.</p>
          </div>
        )}
      </SectionCard>

    </div>
  );
};

export default UserProfile;