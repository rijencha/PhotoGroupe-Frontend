import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  HiOutlineShieldCheck, HiOutlineChatAlt2, HiOutlineChat, HiOutlineTag,
  HiOutlineEyeOff, HiOutlinePhotograph, HiOutlineViewGridAdd, HiOutlineAcademicCap,
} from 'react-icons/hi';
import {
  getMyRestrictions, RESTRICTION_TYPES, unrestrictUser,
  getMyFeedExclusions, undoFeedExclusion, FEED_EXCLUSION_SCOPES,
} from '../../services/restrictService';
import EnableBtn from '../../ui/EnableBtn';


const TYPE_META = {
  [RESTRICTION_TYPES.CHAT]:    { label: 'Chat',    desc: "Can't message you",           icon: HiOutlineChat },
  [RESTRICTION_TYPES.COMMENT]: { label: 'Comment', desc: "Can't comment on your pins",   icon: HiOutlineChatAlt2 },
  [RESTRICTION_TYPES.TAG]:     { label: 'Tag',     desc: "Can't tag you",                icon: HiOutlineTag },
};

const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

function Restrict() {
  // ── Restrictions (chat/comment/tag) ─────────────────────────────────────
  const [restrictions, setRestrictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [togglingKey, setTogglingKey] = useState(null); // `${userId}-${type}` while a request is in flight

  // ── Feed exclusions (pins marked "not interested") ──────────────────────
  const [hiddenPins, setHiddenPins] = useState([]);
  const [pinsLoading, setPinsLoading] = useState(true);
  const [pinsError, setPinsError] = useState('');
  const [togglingPinId, setTogglingPinId] = useState(null);

  // ── Feed exclusions (categories marked "not interested") ────────────────
  const [hiddenCategories, setHiddenCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState('');
  const [togglingCategoryId, setTogglingCategoryId] = useState(null);

  // ── Feed exclusions (workshops marked "not interested") ──────────────────
  const [hiddenWorkshops, setHiddenWorkshops] = useState([]);
  const [workshopsLoading, setWorkshopsLoading] = useState(true);
  const [workshopsError, setWorkshopsError] = useState('');
  const [togglingWorkshopId, setTogglingWorkshopId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyRestrictions();
      setRestrictions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load restrictions', err);
      setError('Could not load your restrictions.');
    } finally {
      setLoading(false);
    }
  };

  const loadHiddenPins = async () => {
    setPinsLoading(true);
    setPinsError('');
    try {
      const data = await getMyFeedExclusions();
      const list = Array.isArray(data) ? data : [];
      setHiddenPins(list.filter((f) => f.scope === FEED_EXCLUSION_SCOPES.PIN));
    } catch (err) {
      console.error('Failed to load hidden pins', err);
      setPinsError('Could not load your hidden pins.');
    } finally {
      setPinsLoading(false);
    }
  };

  const loadHiddenCategories = async () => {
    setCategoriesLoading(true);
    setCategoriesError('');
    try {
      const data = await getMyFeedExclusions();
      const list = Array.isArray(data) ? data : [];
      setHiddenCategories(list.filter((f) => f.scope === FEED_EXCLUSION_SCOPES.CATEGORY));
    } catch (err) {
      console.error('Failed to load hidden categories', err);
      setCategoriesError('Could not load your hidden categories.');
    } finally {
      setCategoriesLoading(false);
    }
  };

  const loadHiddenWorkshops = async () => {
    setWorkshopsLoading(true);
    setWorkshopsError('');
    try {
      const data = await getMyFeedExclusions();
      const list = Array.isArray(data) ? data : [];
      setHiddenWorkshops(list.filter((f) => f.scope === FEED_EXCLUSION_SCOPES.WORKSHOP));
    } catch (err) {
      console.error('Failed to load hidden workshops', err);
      setWorkshopsError('Could not load your hidden workshops.');
    } finally {
      setWorkshopsLoading(false);
    }
  };

  useEffect(() => {
    load();
    loadHiddenPins();
    loadHiddenCategories();
    loadHiddenWorkshops();
  }, []);

  // grouped reducer for restrictions — read profilePicture straight off r:
  const grouped = restrictions.reduce((acc, r) => {
    const key = r.restrictedUserId;
    if (!acc[key]) {
      acc[key] = {
        userId: r.restrictedUserId,
        username: r.restrictedUsername,
        profilePicture: r.restrictedProfilePicture,
        types: [],
      };
    }
    acc[key].types.push({ type: r.type, id: r.id, createdAt: r.createdAt });
    return acc;
  }, {});

  const users = Object.values(grouped);

  const handleUnrestrict = async (userId, type) => {
    const key = `${userId}-${type}`;
    setTogglingKey(key);
    try {
      await unrestrictUser(userId, type);
      // Remove just this type from that user's group; drop the user entirely
      // once they have no restriction types left.
      setRestrictions((prev) => prev.filter((r) => !(r.restrictedUserId === userId && r.type === type)));
    } catch (err) {
      console.error('Failed to remove restriction', err);
    } finally {
      setTogglingKey(null);
    }
  };

  const handleUnhidePin = async (pinId) => {
    setTogglingPinId(pinId);
    try {
      await undoFeedExclusion(FEED_EXCLUSION_SCOPES.PIN, pinId);
      setHiddenPins((prev) => prev.filter((f) => f.pinId !== pinId));
    } catch (err) {
      console.error('Failed to unhide pin', err);
    } finally {
      setTogglingPinId(null);
    }
  };

  const handleUnhideCategory = async (categoryId) => {
    setTogglingCategoryId(categoryId);
    try {
      await undoFeedExclusion(FEED_EXCLUSION_SCOPES.CATEGORY, categoryId);
      setHiddenCategories((prev) => prev.filter((f) => f.categoryId !== categoryId));
    } catch (err) {
      console.error('Failed to unhide category', err);
    } finally {
      setTogglingCategoryId(null);
    }
  };

  const handleUnhideWorkshop = async (workshopId) => {
    setTogglingWorkshopId(workshopId);
    try {
      await undoFeedExclusion(FEED_EXCLUSION_SCOPES.WORKSHOP, workshopId);
      setHiddenWorkshops((prev) => prev.filter((f) => f.workshopId !== workshopId));
    } catch (err) {
      console.error('Failed to unhide workshop', err);
    } finally {
      setTogglingWorkshopId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 animate-pulse">
            <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-1/3" />
              <div className="h-2.5 bg-slate-50 dark:bg-slate-800/60 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-10">
        <p className="text-sm text-red-500 dark:text-red-400 mb-3">{error}</p>
        <button
          onClick={load}
          className="text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-10">

      {/* ── Restricted users section ────────────────────────────────────── */}
      <div>
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">
          Restricted users
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          These users are quietly limited from certain actions toward you. They aren't notified either way.
        </p>

        {users.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
            <HiOutlineShieldCheck className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">No restrictions yet</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Users you restrict will show up here — you can lift a restriction anytime.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {users.map((u) => (
              <div
                key={u.userId}
                className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black p-4"
              >
                {/* User row */}
                <div className="flex items-center gap-3 mb-3">
                  <Link to={`/profile/${u.userId}`} className="flex-shrink-0">
                      {u.profilePicture ? (
                        <img
                          src={u.profilePicture}
                          alt={u.username}
                          className="w-11 h-11 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 flex items-center justify-center font-semibold text-sm">
                          {getInitials(u.username)}
                        </div>
                      )}
                    </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/profile/${u.userId}`}
                      className="font-semibold text-sm text-slate-800 dark:text-slate-100 hover:underline block truncate"
                    >
                      @{u.username}
                    </Link>
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      {u.types.length} restriction{u.types.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>

                {/* Per-type rows */}
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800">
                  {u.types.map(({ type }) => {
                    const meta = TYPE_META[type] ?? { label: type, desc: '', icon: HiOutlineShieldCheck };
                    const Icon = meta.icon;
                    const key = `${u.userId}-${type}`;
                    return (
                      <div key={type} className="flex items-center justify-between gap-3 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center flex-shrink-0">
                            <Icon className="w-4 h-4 text-amber-500" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{meta.label}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{meta.desc}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                            Restricted
                          </span>
                          <EnableBtn
                            size="sm"
                            enabled={false}
                            loading={togglingKey === key}
                            onToggle={() => handleUnrestrict(u.userId, type)}
                            label={`Enable — remove ${meta.label.toLowerCase()} restriction for @${u.username}`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Hidden pins section ("not interested") ──────────────────────── */}
      <div>
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">
          Hidden pins
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Pins you marked "not interested in" — they're hidden from your feed until you unhide them.
        </p>

        {pinsLoading ? (
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 animate-pulse">
                <div className="w-11 h-11 rounded-lg bg-slate-100 dark:bg-slate-800 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-2/5" />
                  <div className="h-2.5 bg-slate-50 dark:bg-slate-800/60 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : pinsError ? (
          <div className="text-center py-10">
            <p className="text-sm text-red-500 dark:text-red-400 mb-3">{pinsError}</p>
            <button
              onClick={loadHiddenPins}
              className="text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : hiddenPins.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
            <HiOutlineEyeOff className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">No hidden pins</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Pins you mark "not interested in" from a pin's options menu will show up here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {hiddenPins.map((f) => (
              <div
                key={f.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black p-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <Link to={`/pin/${f.pinId}`} className="flex-shrink-0">
                        {f.pinImageUrl ? (
                          <img
                            src={f.pinImageUrl}
                            alt={f.pinTitle ?? "Pin"}
                            className="w-11 h-11 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                            <HiOutlinePhotograph className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                          </div>
                        )}
                      </Link>

                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/pin/${f.pinId}`}
                          className="font-medium text-sm text-slate-800 dark:text-slate-100 hover:underline truncate"
                        >
                          {f.pinTitle || `Pin #${f.pinId}`}
                        </Link>

                        <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
                          {f.pinAuthorName ? `By ${f.pinAuthorName}` : "Hidden from your feed"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    Hidden
                  </span>
                  <EnableBtn
                    size="sm"
                    enabled={false}
                    loading={togglingPinId === f.pinId}
                    onToggle={() => handleUnhidePin(f.pinId)}
                    label="Enable — unhide this pin"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Hidden categories section ("not interested") ─────────────────── */}
      <div>
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">
          Hidden categories
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Categories you marked "not interested in" — all pins under them are hidden from your feed until you unhide the category.
        </p>

        {categoriesLoading ? (
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 animate-pulse">
                <div className="w-11 h-11 rounded-lg bg-slate-100 dark:bg-slate-800 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-2/5" />
                  <div className="h-2.5 bg-slate-50 dark:bg-slate-800/60 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : categoriesError ? (
          <div className="text-center py-10">
            <p className="text-sm text-red-500 dark:text-red-400 mb-3">{categoriesError}</p>
            <button
              onClick={loadHiddenCategories}
              className="text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : hiddenCategories.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
            <HiOutlineViewGridAdd className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">No hidden categories</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Categories you mark "not interested in" from a pin's options menu will show up here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {hiddenCategories.map((f) => (
              <div
                key={f.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black p-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {f.categoryCoverImage ? (
                    <img
                      src={f.categoryCoverImage}
                      alt={f.categoryName ?? "Category"}
                      className="w-11 h-11 rounded-lg object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                      <HiOutlineViewGridAdd className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="font-medium text-sm text-slate-800 dark:text-slate-100 truncate">
                      {f.categoryName || `Category #${f.categoryId}`}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
                      All pins in this category are hidden
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    Hidden
                  </span>
                  <EnableBtn
                    size="sm"
                    enabled={false}
                    loading={togglingCategoryId === f.categoryId}
                    onToggle={() => handleUnhideCategory(f.categoryId)}
                    label="Enable — unhide this category"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Hidden workshops section ("not interested") ───────────────────── */}
      <div>
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">
          Hidden workshops
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Workshops you marked "not interested in" — they're hidden from browsing and search until you unhide them.
        </p>

        {workshopsLoading ? (
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 animate-pulse">
                <div className="w-11 h-11 rounded-lg bg-slate-100 dark:bg-slate-800 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-2/5" />
                  <div className="h-2.5 bg-slate-50 dark:bg-slate-800/60 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : workshopsError ? (
          <div className="text-center py-10">
            <p className="text-sm text-red-500 dark:text-red-400 mb-3">{workshopsError}</p>
            <button
              onClick={loadHiddenWorkshops}
              className="text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : hiddenWorkshops.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
            <HiOutlineAcademicCap className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">No hidden workshops</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Workshops you mark "not interested in" will show up here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {hiddenWorkshops.map((f) => (
              <div
                key={f.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black p-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Link to={`/workshops/${f.workshopId}`} className="flex-shrink-0">
                    {f.workshopCoverImage ? (
                      <img
                        src={f.workshopCoverImage}
                        alt={f.workshopTitle ?? "Workshop"}
                        className="w-11 h-11 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                        <HiOutlineAcademicCap className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/workshops/${f.workshopId}`}
                      className="font-medium text-sm text-slate-800 dark:text-slate-100 hover:underline truncate block"
                    >
                      {f.workshopTitle || `Workshop #${f.workshopId}`}
                    </Link>

                    <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
                      {f.workshopPhotographerName ? `By ${f.workshopPhotographerName}` : "Hidden from browsing"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    Hidden
                  </span>
                  <EnableBtn
                    size="sm"
                    enabled={false}
                    loading={togglingWorkshopId === f.workshopId}
                    onToggle={() => handleUnhideWorkshop(f.workshopId)}
                    label="Enable — unhide this workshop"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

export default Restrict;