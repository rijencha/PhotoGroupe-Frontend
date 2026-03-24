// src/pages/user/Friends.jsx

import React, { useState, useEffect } from 'react';
import { getUserById } from '../../services/users';
import { NavLink } from 'react-router-dom';
import { HiOutlineSearch, HiOutlineUserCircle } from 'react-icons/hi';

const FriendCard = ({ user }) => (
    <div className="bg-white p-4 rounded-lg shadow-md flex items-center gap-4">
        <HiOutlineUserCircle className="h-12 w-12 text-slate-400 flex-shrink-0" />
        <div className="flex-grow">
            <h3 className="font-bold text-slate-800">{user.name}</h3>
            <p className="text-sm text-slate-500">{user.email}</p>
        </div>
        <NavLink to={`/profile/${user.id}`} className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 rounded-full hover:bg-sky-600">
            View Profile
        </NavLink>
    </div>
);


const Friends = () => {
    const [friends, setFriends] = useState([]);
    const [filteredFriends, setFilteredFriends] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchFriends = async () => {
            try {
                const userStored = JSON.parse(localStorage.getItem('CURRENT_USER'));
                if (userStored) {
                    const currentUser = await getUserById(userStored.id);
                    if (currentUser.friends && currentUser.friends.length > 0) {
                        const friendData = await Promise.all(
                            currentUser.friends.map(friendId => getUserById(friendId))
                        );
                        setFriends(friendData);
                        setFilteredFriends(friendData);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch friends:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchFriends();
    }, []);

    useEffect(() => {
        const filtered = friends.filter(friend =>
            friend.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setFilteredFriends(filtered);
    }, [searchQuery, friends]);

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-6">Your Friends</h1>
            <div className="mb-6 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <HiOutlineSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                    type="text"
                    placeholder="Search friends by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-full leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500"
                />
            </div>
            {loading ? (
                <p>Loading friends...</p>
            ) : filteredFriends.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredFriends.map(friend => <FriendCard key={friend.id} user={friend} />)}
                </div>
            ) : (
                <p className="text-center text-slate-500 bg-slate-50 p-8 rounded-lg">You don't have any friends yet, or no one matches your search.</p>
            )}
        </div>
    );
};

export default Friends;