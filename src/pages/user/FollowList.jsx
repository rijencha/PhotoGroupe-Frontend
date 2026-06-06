import React, { useState, useEffect } from 'react';
import { useParams, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { getFollowersList, getFollowingList } from '../../services/follow';
import { HiOutlineSearch, HiOutlineUserCircle, HiOutlineUsers } from 'react-icons/hi';

// ─── User Card ────────────────────────────────────────────────────────────────

const UserCard = ({ user }) => (
  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition">
    {user.profilePicture ? (
      <img src={user.profilePicture} alt={user.fullName} className="h-12 w-12 rounded-full object-cover" />
    ) : (
      <HiOutlineUserCircle className="h-12 w-12 text-slate-300 flex-shrink-0" />
    )}
    <div className="flex-grow min-w-0">
      <h3 className="font-bold text-slate-800 truncate">{user.fullName ?? user.name}</h3>
      <p className="text-sm text-slate-400 truncate">{user.email}</p>
    </div>
    <NavLink
      to={`/profile/${user.id}`}
      className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 rounded-full hover:bg-sky-600 transition flex-shrink-0"
    >
      View Profile
    </NavLink>
  </div>
);

// ─── Tab Button ───────────────────────────────────────────────────────────────

const TabButton = ({ active, label, count, onClick }) => (
  <button
    onClick={onClick}
    className={`px-5 py-2.5 text-sm font-semibold rounded-full transition-all duration-200 ${
      active
        ? 'bg-sky-500 text-white shadow-sm'
        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
    }`}
  >
    {label} {count !== undefined && <span className="ml-1 opacity-75">({count})</span>}
  </button>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const FollowList = () => {
  const { userId } = useParams(); // expects route like /profile/:userId/:tab (followers|following)
  const location = useLocation();
  const activeTab = location.pathname.includes('following') ? 'following' : 'followers';
  const navigate = useNavigate();

  const [users, setUsers]               = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [searchQuery, setSearchQuery]   = useState('');
  const [page, setPage]                 = useState(0);
  const [hasMore, setHasMore]           = useState(true);

  const SIZE = 20;

  const fetchData = async (reset = false) => {
    setLoading(true);
    try {
      const currentPage = reset ? 0 : page;
      const fetcher = activeTab === 'following' ? getFollowingList : getFollowersList;
      const data = await fetcher(userId, currentPage, SIZE);

      // Support both paginated response shapes:
      // { content: [...], last: true } OR plain array
      const list = Array.isArray(data) ? data : (data.content ?? []);
      const isLast = Array.isArray(data) ? list.length < SIZE : (data.last ?? list.length < SIZE);

      if (reset) {
        setUsers(list);
      } else {
        setUsers(prev => [...prev, ...list]);
      }
      setHasMore(!isLast);
      setPage(currentPage + 1);
    } catch (err) {
      console.error(`Failed to fetch ${activeTab}:`, err);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when tab or userId changes
  useEffect(() => {
    setPage(0);
    setUsers([]);
    setSearchQuery('');
    fetchData(true);
  }, [activeTab, userId]);

  // Filter locally by name
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredUsers(users);
    } else {
      const q = searchQuery.toLowerCase();
      setFilteredUsers(users.filter(u =>
        (u.fullName ?? u.name ?? '').toLowerCase().includes(q)
      ));
    }
  }, [searchQuery, users]);

  const switchTab = (t) => navigate(`/profile/${userId}/${t}`);

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">

      {/* Tabs */}
      <div className="flex items-center gap-3 mb-6">
        <TabButton active={activeTab === 'followers'} label="Followers" onClick={() => switchTab('followers')} />
        <TabButton active={activeTab === 'following'} label="Following" onClick={() => switchTab('following')} />
      </div>

      {/* Search */}
      <div className="mb-6 relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <HiOutlineSearch className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          placeholder={`Search ${activeTab}...`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-full bg-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent"
        />
      </div>

      {/* List */}
      {loading && users.length === 0 ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse bg-slate-100 h-16 rounded-xl" />
          ))}
        </div>
      ) : filteredUsers.length > 0 ? (
        <div className="space-y-3">
          {filteredUsers.map(user => (
            <UserCard key={user.id} user={user} />
          ))}

          {/* Load more */}
          {hasMore && !searchQuery && (
            <div className="text-center pt-4">
              <button
                onClick={() => fetchData(false)}
                disabled={loading}
                className="px-6 py-2 text-sm font-semibold text-sky-600 bg-sky-50 border border-sky-100 rounded-full hover:bg-sky-100 transition disabled:opacity-50"
              >
                {loading ? 'Loading…' : 'Load more'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
          <HiOutlineUsers className="h-12 w-12 text-slate-200 mb-3" />
          <p className="text-sm">
            {searchQuery
              ? `No ${activeTab} match your search.`
              : `No ${activeTab} yet.`}
          </p>
        </div>
      )}
    </div>
  );
};

export default FollowList;