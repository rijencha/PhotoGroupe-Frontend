import React, { useState, useEffect, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { getAllUsers } from '../../services/users';
import { getAllPins } from '../../services/pins';
import { HiOutlineSearch, HiOutlineUserCircle, HiChevronLeft, HiChevronRight } from 'react-icons/hi';

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [pins, setPins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const usersPerPage = 10;

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [usersData, pinsData] = await Promise.all([getAllUsers(), getAllPins()]);
                // Filter out the admin user from the list
                const regularUsers = usersData.filter(user => user.email.toLowerCase() !== 'admin@admin.com');
                setUsers(regularUsers);
                setPins(pinsData);
            } catch (err) {
                setError('Failed to load data.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const userStats = useMemo(() => {
        return users.map(user => {
            const userPins = pins.filter(pin => pin.authorId === user.id);
            const totalLikes = userPins.reduce((acc, pin) => acc + (pin.likes || 0), 0);
            return {
                ...user,
                pinCount: userPins.length,
                friendCount: user.friends?.length || 0,
                totalLikes,
            };
        });
    }, [users, pins]);

    const filteredUsers = useMemo(() => {
        return userStats.filter(user =>
            user.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [userStats, searchQuery]);

    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    if (loading) return <p>Loading users...</p>;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-6">Manage Users</h1>

            <div className="mb-6 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <HiOutlineSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                    type="text"
                    placeholder="Search users by name..."
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                    className="block w-full max-w-sm pl-10 pr-3 py-2 border border-gray-300 rounded-full bg-white"
                />
            </div>

            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">User</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Pins</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Friends</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Total Likes</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {currentUsers.map(user => (
                            <tr key={user.id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <HiOutlineUserCircle className="h-10 w-10 text-slate-400" />
                                        <div className="ml-4">
                                            {/* Update this NavLink destination */}
                                            <NavLink to={`/admin/user/${user.id}`} className="text-sm font-semibold text-sky-600 hover:underline">
                                                {user.name}
                                            </NavLink>
                                            <div className="text-sm text-slate-500">{user.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{user.pinCount}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{user.friendCount}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{user.totalLikes}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {totalPages > 1 && (
                <div className="py-4 flex justify-between items-center">
                    <button onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border rounded-md hover:bg-slate-50 disabled:opacity-50">
                        <HiChevronLeft/> Previous
                    </button>
                    <span className="text-sm text-slate-600">
                        Page {currentPage} of {totalPages}
                    </span>
                    <button onClick={() => paginate(currentPage + 1)} disabled={currentPage === totalPages} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border rounded-md hover:bg-slate-50 disabled:opacity-50">
                        Next <HiChevronRight/>
                    </button>
                </div>
            )}
        </div>
    );
};

export default ManageUsers;