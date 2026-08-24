import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  getUserById, updateUser, updateProfilePicture,
} from '../../services/user';
import {
  followUser, unfollowUser, getFollowStats, getIsFollowing,
} from '../../services/follow';
import { deletePin, getPinsByAuthorId } from '../../services/pinFeed';
import PinGrid    from '../../components/user/pins/PinGrid';
import {
  HiOutlineTag, HiOutlineMail, HiOutlineChatAlt2,
  HiOutlineX, HiOutlinePhotograph,
  HiOutlinePencil, HiPlus, HiOutlineAnnotation,
  HiOutlineUserAdd, HiOutlineUserRemove,
  HiOutlineBookmark, HiOutlineCollection,
  HiOutlineFlag,
  HiOutlineDotsHorizontal,
  HiOutlineShare,
} from 'react-icons/hi';
import ConfirmDialog from '../../ui/ConfirmDialog ';
import Albums from '../../components/user/pins/Albums';
import SavedPins from '../../components/user/pins/SavedPins';
import ReportModal from '../../components/admin/report/ReportModel';
import { REPORT_CONTEXT_TYPES } from '../../constants/reportConstants';

// ─── Avatar Upload ────────────────────────────────────────────────────────────

const AvatarUpload = ({ name, isOwner, existingPicture, onUploadSuccess }) => {
  const [localImg,  setLocalImg]  = useState(null);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  // const imgSrc   = localImg || existingPicture || null;
  const imgSrc = localImg || (existingPicture
    ? `${existingPicture}${existingPicture.includes('?') ? '&' : '?'}v=${Date.now()}`
    : null);
  const initials = name
    ? name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setLocalImg(ev.target.result);
    reader.readAsDataURL(file);
    setUploading(true);
    try {
      const data = await updateProfilePicture(file);
      if (data?.profilePicture) {
        setLocalImg(null);
        onUploadSuccess?.(data.profilePicture);
      }
    } catch (err) {
      console.error('Profile picture upload error:', err);
      setLocalImg(null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="relative inline-block">
      <div className="h-24 w-24 rounded-full ring-4 ring-white dark:ring-black shadow-xl overflow-hidden bg-gradient-to-br from-sky-400 to-sky-600 dark:from-sky-500 dark:to-sky-700 flex items-center justify-center select-none">
        {imgSrc ? (
          <img src={imgSrc} alt="Profile" className="h-full w-full object-cover" />
        ) : (
          <span className="text-2xl font-extrabold text-white">{initials}</span>
        )}
        {uploading && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-full">
            <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
          </div>
        )}
      </div>
      {isOwner && (
        <>
          <button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 dark:bg-sky-500 text-white border-2 border-white dark:border-black shadow-md hover:bg-sky-600 dark:hover:bg-sky-400 transition disabled:opacity-60"
            title={imgSrc ? 'Change photo' : 'Add photo'}
          >
            {imgSrc ? <HiOutlinePencil className="h-3.5 w-3.5" /> : <HiPlus className="h-4 w-4" />}
          </button>
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </>
      )}
    </div>
  );
};

// ─── Stat Card ────────────────────────────────────────────────────────────────

const StatCard = ({ label, value, onClick }) => (
  <div
    onClick={onClick}
    className={`flex flex-col items-center gap-1 bg-slate-50 dark:bg-gray-900 border border-slate-100 dark:border-gray-800 rounded-2xl px-6 py-4 ${onClick ? 'cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-950 hover:border-sky-100 dark:hover:border-sky-900 transition' : ''}`}
  >
    <span className="text-2xl font-extrabold text-sky-800 dark:text-sky-400">{value ?? '—'}</span>
    <span className="text-xs font-medium text-sky-400 dark:text-sky-600 uppercase tracking-wide">{label}</span>
  </div>
);

// ─── Action Button ────────────────────────────────────────────────────────────

const ActionButton = ({ onClick, icon: Icon, label, variant = 'primary', disabled }) => {
  const variants = {
    primary:   'bg-sky-500 hover:bg-sky-600 dark:bg-sky-500 dark:hover:bg-sky-400 text-white border-transparent',
    secondary: 'bg-white hover:bg-slate-50 dark:bg-black dark:hover:bg-gray-900 text-slate-700 dark:text-gray-300 border-slate-200 dark:border-gray-800',
    danger:    'bg-white hover:bg-red-50 dark:bg-black dark:hover:bg-red-950 text-red-500 dark:text-red-400 border-red-200 dark:border-red-900',
    success:   'bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white border-transparent',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-200 disabled:opacity-60 ${variants[variant]}`}
    >
      {Icon && <Icon className="h-4 w-4" />}
      {label}
    </button>
  );
};

// ─── Section Card ─────────────────────────────────────────────────────────────

const SectionCard = ({ title, icon: Icon, children }) => (
  <div className="overflow-hidden">
    <div className="flex items-center gap-2 px-6 py-4 border-b border-slate-100 dark:border-gray-800">
      {Icon && <Icon className="h-5 w-5 text-sky-500 dark:text-sky-400" />}
      <h2 className="text-base font-bold text-slate-800 dark:text-gray-100">{title}</h2>
    </div>
    <div className="px-6 py-5">{children}</div>
  </div>
);

// ─── Edit Profile Form ────────────────────────────────────────────────────────

const EditProfileForm = ({ user, onSave, onCancel }) => {
  const [form, setForm]     = useState({
    fullName: user.name     ?? '',
    username: user.username ?? '',
    bio:      user.bio      ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    setSaving(true);
    setError('');
    try {
      await onSave(form);
    } catch (err) {
      setError(err.message || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="border border-slate-100 dark:border-gray-800 rounded-2xl bg-slate-50 dark:bg-gray-900 px-6 py-5 space-y-4 mt-4">
      <h3 className="text-sm font-bold text-slate-700 dark:text-gray-200 uppercase tracking-wide">Edit Profile</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-500 dark:text-gray-400">Full Name</label>
          <input name="fullName" value={form.fullName} onChange={handleChange}
            className="rounded-xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-black px-3 py-2 text-sm text-slate-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-sky-400 dark:focus:ring-sky-500" />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-500 dark:text-gray-400">Username</label>
          <input name="username" value={form.username} onChange={handleChange}
            className="rounded-xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-black px-3 py-2 text-sm text-slate-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-sky-400 dark:focus:ring-sky-500" />
        </div>
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label className="text-xs font-medium text-slate-400 dark:text-gray-500 flex items-center gap-1.5">
            Email
            <span className="text-[10px] bg-slate-200 dark:bg-gray-800 text-slate-500 dark:text-gray-400 px-1.5 py-0.5 rounded-full font-semibold uppercase tracking-wide">
              cannot be changed
            </span>
          </label>
          <input type="email" value={user.email ?? ''} readOnly disabled
            className="rounded-xl border border-slate-100 dark:border-gray-800 bg-slate-100 dark:bg-gray-900 px-3 py-2 text-sm text-slate-400 dark:text-gray-500 cursor-not-allowed select-none" />
        </div>
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label className="text-xs font-medium text-slate-500 dark:text-gray-400">Bio</label>
          <textarea name="bio" value={form.bio} onChange={handleChange} rows={3}
            placeholder="Tell people a little about yourself…"
            className="rounded-xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-black px-3 py-2 text-sm text-slate-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-sky-400 dark:focus:ring-sky-500 resize-none" />
        </div>
      </div>
      {error && <p className="text-xs text-red-500 dark:text-red-400">{error}</p>}
      <div className="flex gap-2 justify-end pt-1">
        <button onClick={onCancel}
          className="px-4 py-2 rounded-full text-sm font-semibold border border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-900 transition">
          Cancel
        </button>
        <button onClick={handleSubmit} disabled={saving}
          className="px-4 py-2 rounded-full text-sm font-semibold bg-sky-500 dark:bg-sky-500 hover:bg-sky-600 dark:hover:bg-sky-400 text-white border-transparent transition disabled:opacity-60">
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </div>
  );
};

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const Skeleton = () => (
  <div className="animate-pulse space-y-6">
    <div className="bg-white dark:bg-black border border-slate-100 dark:border-gray-800 rounded-2xl overflow-hidden">
      <div className="px-8 pb-8 pt-8">
        <div className="flex gap-5 items-center">
          <div className="w-24 h-24 bg-slate-200 dark:bg-gray-800 rounded-full ring-4 ring-white dark:ring-black flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-5 bg-slate-200 dark:bg-gray-800 rounded w-1/3" />
            <div className="h-3 bg-slate-100 dark:bg-gray-900 rounded w-1/4" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-6">
          {[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-slate-100 dark:bg-gray-900 rounded-2xl" />)}
        </div>
      </div>
    </div>
  </div>
);

// ─── ProfileTabs ──────────────────────────────────────────────────────────────

const TABS = [
  { id: 'pins',   label: 'Pins',   icon: HiOutlinePhotograph },
  { id: 'saved',  label: 'Saved',  icon: HiOutlineBookmark,  ownerOnly: true },
  { id: 'albums', label: 'Albums', icon: HiOutlineCollection },
];

const ProfileTabs = ({ activeTab, onChange, isOwner }) => {
  const visibleTabs = TABS.filter(t => !t.ownerOnly || isOwner);

  return (
    <div className="flex gap-1 border-b border-slate-100 dark:border-gray-800 px-6">
      {visibleTabs.map(tab => {
        const Icon    = tab.icon;
        const active  = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`
              flex items-center gap-1.5 px-4 py-3 text-sm font-semibold border-b-2 transition-all duration-200 -mb-px
              ${active
                ? 'border-sky-500 dark:border-sky-400 text-sky-600 dark:text-sky-400'
                : 'border-transparent text-slate-400 dark:text-gray-500 hover:text-slate-600 dark:hover:text-gray-300 hover:border-slate-200 dark:hover:border-gray-700'}
            `}
          >
            <Icon className="h-4 w-4" />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const UserProfile = () => {
  const { userId } = useParams();
  const navigate   = useNavigate();

  const [profileUser,  setProfileUser]  = useState(null);
  const [userPins,     setUserPins]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [currentUser,  setCurrentUser]  = useState(null);
  const [editOpen,     setEditOpen]     = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialogOpen,   setDialogOpen]   = useState(false);
  const [pinToDelete,  setPinToDelete]  = useState(null);
  const [searchParams] = useSearchParams();

  // ── Follow state ──────────────────────────────────────────────────────────
  const [isFollowing,   setIsFollowing]   = useState(false);
  const [followStats,   setFollowStats]   = useState({ followersCount: 0, followingCount: 0 });
  const [followLoading, setFollowLoading] = useState(false);

  // ── Active tab ────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('pins');

  // ── Fetch everything ──────────────────────────────────────────────────────

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const userStored = JSON.parse(localStorage.getItem('CURRENT_USER'));

      const [profileData, pinsData, stats] = await Promise.all([
        getUserById(userId),
        getPinsByAuthorId(userId),
        getFollowStats(userId),
      ]);

      setProfileUser(profileData);
      setUserPins(pinsData);
      setFollowStats(stats);

      if (!userStored) {
        setCurrentUser(null);
        return;
      }

      const [fullCurrentUser, followingStatus] = await Promise.all([
        getUserById(userStored.id),
        userStored.id !== userId ? getIsFollowing(userId) : Promise.resolve(null),
      ]);

      setCurrentUser(fullCurrentUser);
      if (followingStatus !== null) {
        setIsFollowing(followingStatus);
      }
    } catch (err) {
      setError('Could not load user profile.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfileData(); }, [userId]);

  // Reset to "pins" tab when navigating to a different profile
  useEffect(() => {
      const tabParam = searchParams.get('tab');
      setActiveTab(tabParam && TABS.some(t => t.id === tabParam) ? tabParam : 'pins');
  }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Handlers ─────────────────────────────────────────────────────────────

  const handleSaveProfile = async (formData) => {
    await updateUser(profileUser.id, formData);
    setEditOpen(false);
    fetchProfileData();
  };

  const handleAvatarUploadSuccess = (newPictureUrl) =>
    setProfileUser(prev => ({ ...prev, profilePicture: newPictureUrl }));

  const handleFollow = async () => {
    setFollowLoading(true);
    try {
      await followUser(profileUser.id);
      setIsFollowing(true);
      setFollowStats(prev => ({ ...prev, followersCount: prev.followersCount + 1 }));
    } catch (err) {
      console.error('Follow error:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/profile/${profileUser.id}`;
    try {
      await navigator.clipboard.writeText(url);
      // optional: hook into a toast here if you have one on this page
    } catch (err) {
      console.error('Failed to copy link', err);
    }
  };

  const handleUnfollow = async () => {
    setFollowLoading(true);
    try {
      await unfollowUser(profileUser.id);
      setIsFollowing(false);
      setFollowStats(prev => ({ ...prev, followersCount: Math.max(0, prev.followersCount - 1) }));
    } catch (err) {
      console.error('Unfollow error:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleMessage = () => navigate(`/messages/${profileUser.id}`);

  const handleDelete = (pin) => { setPinToDelete(pin); setDialogOpen(true); };

  const handleConfirmDelete = async () => {
    if (!pinToDelete) return;
    try {
      await deletePin(pinToDelete.id);
      setUserPins(prev => prev.filter(p => p.id !== pinToDelete.id));
      setTimeout(() => { setDialogOpen(false); setPinToDelete(null); }, 1500);
    } catch (err) {
      console.error(err);
      setDialogOpen(false);
      setPinToDelete(null);
    }
  };

  // ── Follow action strip ───────────────────────────────────────────────────

  const renderFollowActions = () => {
    if (!currentUser || currentUser.id === profileUser.id) return null;
    return (
      <div className="flex flex-wrap gap-2 items-center">
        {isFollowing ? (
          <>
            <ActionButton onClick={handleMessage} icon={HiOutlineChatAlt2} label="Message" className="bg-sky-500 hover:bg-sky-600 text-white" />
            <ActionButton onClick={handleUnfollow} icon={HiOutlineUserRemove} label="Unfollow" variant="secondary" disabled={followLoading} />
          </>
        ) : (
          <ActionButton onClick={handleFollow} icon={HiOutlineUserAdd} label="Follow" variant="primary" disabled={followLoading} />
        )}

        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 dark:border-gray-700 text-slate-500 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-900 transition"
          >
            <HiOutlineDotsHorizontal className="h-4 w-4" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 mt-2 w-40 rounded-xl bg-white dark:bg-black shadow-lg border border-slate-100 dark:border-gray-800 py-1 z-20 overflow-hidden">
                <button
                  onClick={() => { handleShare(); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-900 transition"
                >
                  <HiOutlineShare className="h-4 w-4" /> Share
                </button>
                <button
                  onClick={() => { setShowReportModal(true); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
                >
                  <HiOutlineFlag className="h-4 w-4" /> Report
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  // ── Render ────────────────────────────────────────────────────────────────

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-10"><Skeleton /></div>;

  if (error) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-50 dark:bg-red-950 mb-4">
        <HiOutlineX className="h-8 w-8 text-red-400 dark:text-red-500" />
      </div>
      <p className="text-slate-600 dark:text-gray-400">{error}</p>
    </div>
  );

  if (!profileUser) return null;

  const isOwner   = currentUser?.id === profileUser.id;
  const firstName = profileUser.fullName?.split(' ')[0] || 'User';

  return (
    <div className="w-full px-4 space-y-6 dark:bg-black">

      {/* ── Hero Card ── */}
      <div className="bg-white dark:bg-black border border-slate-100 dark:border-gray-800 rounded-2xl shadow-sm dark:shadow-none overflow-hidden">
        <div className="px-8 py-8">

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <AvatarUpload
              name={profileUser.fullName}
              isOwner={isOwner}
              existingPicture={profileUser.profilePicture}
              onUploadSuccess={handleAvatarUploadSuccess}
            />

            <div className="flex-1 min-w-0 pb-1">
              <h1 className="text-2xl font-extrabold text-slate-800 dark:text-gray-100 leading-tight truncate">
                {profileUser.fullName}
              </h1>
              {profileUser.username && (
                <p className="text-sm text-slate-400 dark:text-gray-500 mt-0.5">@{profileUser.username}</p>
              )}
              <div className="flex items-center gap-1.5 text-sm text-slate-400 dark:text-gray-500 mt-0.5">
                <HiOutlineMail className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{profileUser.email}</span>
              </div>
              {profileUser.bio && !editOpen && (
                <p className="mt-2 text-sm text-slate-500 dark:text-gray-400 leading-relaxed line-clamp-3">
                  {profileUser.bio}
                </p>
              )}
            </div>

            <div className="sm:pb-1 flex flex-col items-end gap-2">
              {renderFollowActions()}
              {isOwner && (
                <button
                  onClick={() => setEditOpen(prev => !prev)}
                  className="flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-gray-400 border border-slate-200 dark:border-gray-700 hover:border-slate-300 dark:hover:border-gray-600 px-3 py-1.5 rounded-full transition-all duration-300 cursor-pointer hover:border-sky-200 dark:hover:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-950 hover:text-sky-600 dark:hover:text-sky-400"
                >
                  <HiOutlinePencil className="h-3.5 w-3.5" />
                  {editOpen ? 'Close' : 'Edit profile'}
                </button>
              )}
            </div>
          </div>

          {isOwner && editOpen && (
            <EditProfileForm
              user={profileUser}
              onSave={handleSaveProfile}
              onCancel={() => setEditOpen(false)}
            />
          )}

          <div className="grid grid-cols-3 gap-3 mt-7">
            <StatCard label="Pins"      value={userPins.length} />
            <StatCard
              label="Followers"
              value={followStats.followersCount}
              onClick={() => navigate(`/profile/${userId}/followers`)}
            />
            <StatCard
              label="Following"
              value={followStats.followingCount}
              onClick={() => navigate(`/profile/${userId}/following`)}
            />
          </div>
        </div>
      </div>

      {/* ── No bio prompt ── */}
      {isOwner && !profileUser.bio && !editOpen && (
        <SectionCard title="Bio" icon={HiOutlineAnnotation}>
          <div className="flex flex-col items-center justify-center py-6 text-slate-400 dark:text-gray-500 gap-2">
            <HiOutlineAnnotation className="h-8 w-8 text-slate-200 dark:text-gray-700" />
            <p className="text-sm">You haven't added a bio yet.</p>
            <button onClick={() => setEditOpen(true)}
              className="text-xs font-semibold text-sky-500 dark:text-sky-400 hover:underline mt-1">
              Add one in Edit Profile
            </button>
          </div>
        </SectionCard>
      )}

      {/* ── Interests ── */}
      {profileUser.interests?.length > 0 && (
        <SectionCard title="Interests" icon={HiOutlineTag}>
          <div className="flex flex-wrap gap-2">
            {profileUser.interests.map(interest => (
              <span key={interest}
                className="inline-flex items-center gap-1.5 bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 border border-sky-100 dark:border-sky-900 text-sm font-medium px-3 py-1.5 rounded-full">
                <HiOutlineTag className="h-3.5 w-3.5" />
                {interest}
              </span>
            ))}
          </div>
        </SectionCard>
      )}

      {/* ── Tabbed content section ── */}
      <div className="bg-white dark:bg-black border border-slate-100 dark:border-gray-800 rounded-2xl shadow-sm dark:shadow-none overflow-hidden">

        {/* Tab bar */}
        <ProfileTabs
          activeTab={activeTab}
          onChange={setActiveTab}
          isOwner={isOwner}
        />

        {/* Tab panels */}
        <div className="px-6 py-6">

          {/* Pins tab */}
          {activeTab === 'pins' && (
            userPins.length > 0 ? (
              <PinGrid
                pins={userPins}
                showOwnerActions={isOwner}
                onEdit={(pin) => navigate(`/pins/edit/${pin.id}`)}
                onDelete={handleDelete}
                columns="portfolio"
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400 dark:text-gray-500">
                <HiOutlinePhotograph className="h-12 w-12 mb-3 text-slate-200 dark:text-gray-700" />
                <p className="text-sm">No pins yet</p>
                <p className="text-xs text-slate-300 dark:text-gray-600 mt-1">{firstName} hasn't posted anything yet.</p>
              </div>
            )
          )}

          {/* Saved tab — owner only */}
          {activeTab === 'saved' && isOwner && (
            <SavedPins currentUserId={currentUser?.id} />
          )}

          {/* Albums tab */}
          {activeTab === 'albums' && (
            <Albums
              profileUserId={profileUser.id}
              currentUserId={currentUser?.id}
              userPins={userPins}
              initialAlbumId={searchParams.get('album')}
            />
          )}

        </div>
      </div>

      <ConfirmDialog
        isOpen={dialogOpen}
        onConfirm={handleConfirmDelete}
        onCancel={() => { setDialogOpen(false); setPinToDelete(null); }}
        title="Delete this pin?"
        description="This pin and all its comments will be permanently removed."
      />
      {showReportModal && (
        <ReportModal
          reportedUserId={profileUser.id}
          contextType={REPORT_CONTEXT_TYPES.PROFILE}
          contextId={null}
          onClose={() => setShowReportModal(false)}
        />
      )}
      
    </div>
  );
};

export default UserProfile;