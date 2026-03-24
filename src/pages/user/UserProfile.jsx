import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getUserById, updateUser, acceptFriendRequest, declineOrCancelFriendRequest, removeFriend } from '../../services/users';
import { getPinsByAuthorId } from '../../services/pins';
import PinGrid from '../../components/user/pins/PinGrid';
import { HiOutlineUserCircle, HiOutlineTag } from 'react-icons/hi';

const UserProfile = () => {
    const { userId } = useParams();
    const [profileUser, setProfileUser] = useState(null);
    const [userPins, setUserPins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentUser, setCurrentUser] = useState(null);
    const navigate = useNavigate();

    const handleMessage = () => {
        navigate(`/messages/${profileUser.id}`);
    };

    const fetchProfileData = async () => {
        setLoading(true);
        try {
            const userStored = JSON.parse(localStorage.getItem('CURRENT_USER'));
            if (!userStored) {
                 const [profileData, pinsData] = await Promise.all([
                    getUserById(userId),
                    getPinsByAuthorId(userId),
                ]);
                setProfileUser(profileData);
                setUserPins(pinsData);
                setCurrentUser(null);
                return;
            }
            
            const [fullCurrentUser, profileData, pinsData] = await Promise.all([
                getUserById(userStored.id),
                getUserById(userId),
                getPinsByAuthorId(userId),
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

    useEffect(() => {
        fetchProfileData();
    }, [userId]);

    // Action handlers
    const handleSendRequest = async () => {
        try {
            // FIX: Get the latest user data before making changes
            const sender = await getUserById(currentUser.id);
            const receiver = await getUserById(profileUser.id);

            // Update sender's sent requests
            await updateUser(sender.id, {
                friendRequestsSent: [...(sender.friendRequestsSent || []), receiver.id]
            });

            // Update receiver's received requests
            await updateUser(receiver.id, {
                friendRequestsReceived: [...(receiver.friendRequestsReceived || []), sender.id]
            });

            fetchProfileData();
        } catch (error) {
            console.error("Failed to send friend request:", error);
            setError("There was an error sending the friend request.");
        }
    };

    const handleCancelRequest = async () => {
        await declineOrCancelFriendRequest(currentUser.id, profileUser.id);
        fetchProfileData();
    };
    const handleAcceptRequest = async () => {
        await acceptFriendRequest(currentUser.id, profileUser.id);
        fetchProfileData();
    };
    const handleDeclineRequest = async () => {
        await declineOrCancelFriendRequest(currentUser.id, profileUser.id);
        fetchProfileData();
    };
    const handleRemoveFriend = async () => {
        if(window.confirm(`Are you sure you want to remove ${profileUser.name} as a friend?`)) {
            await removeFriend(currentUser.id, profileUser.id);
            fetchProfileData();
        }
    };

    const renderFriendshipButton = () => {
        if (!currentUser || currentUser.id === profileUser.id) return null;

        const isFriend = currentUser.friends?.includes(profileUser.id);
        const requestSentByMe = currentUser.friendRequestsSent?.includes(profileUser.id);
        const requestReceivedByMe = currentUser.friendRequestsReceived?.includes(profileUser.id);

        if (isFriend) {
            return (
                <div className="flex gap-2">
                    <button onClick={handleRemoveFriend} className="px-4 py-2 text-sm font-semibold text-white bg-red-500 rounded-full hover:bg-red-600">Unfriend</button>
                    <button onClick={handleMessage} className="px-4 py-2 text-sm font-semibold text-white bg-green-500 rounded-full hover:bg-green-600">Message</button>                </div>
            );
        }
        if (requestSentByMe) {
            return <button onClick={handleCancelRequest} className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-200 rounded-full hover:bg-slate-300">Cancel Request</button>;
        }
        if (requestReceivedByMe) {
            return (
                <div className="flex gap-2">
                    <button onClick={handleAcceptRequest} className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 rounded-full hover:bg-sky-600">Accept Request</button>
                    <button onClick={handleDeclineRequest} className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-200 rounded-full hover:bg-slate-300">Decline</button>
                </div>
            );
        }
        return <button onClick={handleSendRequest} className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 rounded-full hover:bg-sky-600">Add Friend</button>;
    };

    if (loading) return <p className="text-center py-12">Loading profile...</p>;
    if (error) return <p className="text-center text-red-500 py-12">{error}</p>;
    if (!profileUser) return null;

    return (
        <div>
            <div className="bg-white p-8 rounded-xl shadow-lg mb-8 flex flex-col sm:flex-row items-center gap-6">
                <HiOutlineUserCircle className="h-24 w-24 text-slate-400 flex-shrink-0" />
                <div className="flex-grow text-center sm:text-left">
                    <h1 className="text-3xl font-bold text-slate-800">{profileUser.name}</h1>
                    <p className="text-slate-500">{profileUser.email}</p>
                    <div className="mt-4">{renderFriendshipButton()}</div>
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
            <h2 className="text-2xl font-bold text-slate-800 mb-6">{profileUser.name.split(' ')[0]}'s Pins ({userPins.length})</h2>
            {userPins.length > 0 ? <PinGrid pins={userPins} /> : <p className="text-center text-slate-500 bg-slate-50 p-8 rounded-lg">This user hasn't posted any pins yet.</p>}
        </div>
    );
};
export default UserProfile;