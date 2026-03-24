import React, { useState, useEffect } from 'react';
import { useSearchParams, NavLink } from 'react-router-dom';
import { searchPins } from '../../services/pins';
import { searchUsers } from '../../services/users';
import PinGrid from '../../components/user/pins/PinGrid';
import { HiOutlineUserCircle } from 'react-icons/hi';

const UserCard = ({ user }) => (
    <NavLink to={`/profile/${user.id}`} className="block bg-white p-4 rounded-lg shadow-md flex items-center gap-4 hover:ring-2 hover:ring-sky-500 transition-all">
        <HiOutlineUserCircle className="h-12 w-12 text-slate-400" />
        <div>
            <h3 className="font-bold text-slate-800">{user.name}</h3>
            <p className="text-sm text-slate-500">{user.email}</p>
        </div>
    </NavLink>
);

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q');
    const category = searchParams.get('category');
    const [pins, setPins] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!query && !category) return;

        const fetchResults = async () => {
            setLoading(true);
            setError('');
            try {
                // Now we pass an object to searchPins
                const pinResults = await searchPins({ query, category });
                setPins(pinResults);

                // Only search for users if it's a text query, not a category filter
                if (query) {
                    const userResults = await searchUsers(query);
                    setUsers(userResults);
                } else {
                    setUsers([]); // Clear users if searching by category
                }
            } catch (err) {
                setError('Failed to fetch search results.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchResults();
    }, [query, category]);

    if (loading) return <p className="text-center py-12">Searching...</p>;
    if (error) return <p className="text-center text-red-500 py-12">{error}</p>;

    const searchTerm = query || category;
    const searchType = query ? "Results for" : "Pins in category";

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-8">
                {searchType}: <span className="text-sky-600">"{searchTerm}"</span>
            </h1>

            {/* User Results - Only show for general text search */}
            {query && (
                <div className="mb-12">
                    <h2 className="text-2xl font-bold text-slate-800 mb-4">Users</h2>
                    {users.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {users.map(user => (
                                <UserCard key={user.id} user={user} />
                            ))}
                        </div>
                    ) : (
                        <p className="text-slate-500">No users found matching your search.</p>
                    )}
                </div>
            )}

            {/* Pin Results */}
            <div>
                <h2 className="text-2xl font-bold text-slate-800 mb-4">Pins</h2>
                {pins.length > 0 ? (
                    <PinGrid pins={pins} />
                ) : (
                    <p className="text-slate-500">No pins found matching your search.</p>
                )}
            </div>
        </div>
    );
};

export default SearchResults;