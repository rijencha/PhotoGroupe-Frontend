import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getUserById, deleteUserById } from '../../services/users';
import { getPinsByAuthorId } from '../../services/pins';
import PinGrid from '../../components/user/pins/PinGrid';
import { HiOutlineUserCircle, HiOutlineTag, HiOutlineTrash, HiArrowLeft } from 'react-icons/hi';

const ViewUser = () => {
    const { userId } = useParams();
    const navigate = useNavigate();
    const [profileUser, setProfileUser] = useState(null);
    const [userPins, setUserPins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const [userData, pinsData] = await Promise.all([
                    getUserById(userId),
                    getPinsByAuthorId(userId),
                ]);
                setProfileUser(userData);
                setUserPins(pinsData);
            } catch (err) {
                setError('Could not load user data.');
            } finally {
                setLoading(false);
            }
        };
        fetchUserData();
    }, [userId]);

    const handleDeleteUser = async () => {
        if (window.confirm(`Are you sure you want to permanently delete ${profileUser.name}? This will also delete all their pins.`)) {
            try {
                await deleteUserById(profileUser.id);
                alert(`${profileUser.name} has been successfully deleted.`);
                navigate('/admin/users');
            } catch (err) {
                setError('Failed to delete user.');
            }
        }
    };

    if (loading) return <p>Loading user details...</p>;
    if (error) return <p className="text-red-500">{error}</p>;
    if (!profileUser) return <p>User not found.</p>;

    return (
        <div>
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 mb-6 text-slate-600 hover:text-slate-900 font-semibold">
                <HiArrowLeft /> Back to All Users
            </button>

            <div className="bg-white p-8 rounded-xl shadow-lg mb-8 flex flex-col sm:flex-row items-center justify-between">
                <div className="flex items-center gap-6">
                    <HiOutlineUserCircle className="h-24 w-24 text-slate-400 flex-shrink-0" />
                    <div className="text-center sm:text-left">
                        <h1 className="text-3xl font-bold text-slate-800">{profileUser.name}</h1>
                        <p className="text-slate-500">{profileUser.email}</p>
                    </div>
                </div>
                <div className="mt-4 sm:mt-0">
                    <button
                        onClick={handleDeleteUser}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-full hover:bg-red-700"
                    >
                        <HiOutlineTrash /> Delete User
                    </button>
                </div>
            </div>

            {profileUser.interests?.length > 0 && (
                <div className="bg-white p-6 rounded-xl shadow-lg mb-8">
                    <h2 className="text-xl font-bold text-slate-700 mb-4">Interests</h2>
                    <div className="flex flex-wrap gap-2">
                        {profileUser.interests.map(interest => (
                            <span key={interest} className="bg-sky-100 text-sky-700 text-sm font-medium px-3 py-1 rounded-full flex items-center gap-1">
                                <HiOutlineTag /> {interest}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h2 className="text-xl font-bold text-slate-700 mb-4">
                    {profileUser.name.split(' ')[0]}'s Pins ({userPins.length})
                </h2>
                {userPins.length > 0 ? (
                    <PinGrid pins={userPins} />
                ) : (
                    <p className="text-center text-slate-500 p-8">This user hasn't posted any pins yet.</p>
                )}
            </div>
        </div>
    );
};

export default ViewUser;