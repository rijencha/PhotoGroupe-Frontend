import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getPinById, getRelatedPins } from '../../services/pins';
import PinActions from '../../components/user/pins/PinActions';
import PinGrid from '../../components/user/pins/PinGrid';
import { HiOutlineArrowLeft, HiOutlineCollection, HiPencil } from 'react-icons/hi';

const PinDetail = () => {
    const { pinId } = useParams();
    const navigate = useNavigate();
    const [pin, setPin] = useState(null);
    const [relatedPins, setRelatedPins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isAuthor, setIsAuthor] = useState(false);

    useEffect(() => {
        const fetchPinData = async () => {
            setLoading(true);
            setError('');
            try {
                // Fetch the main pin
                const pinData = await getPinById(pinId);
                setPin(pinData);

                // Check if the current user is the author
                const currentUser = JSON.parse(localStorage.getItem('CURRENT_USER'));
                setIsAuthor(currentUser && pinData.authorId === currentUser.id);

                // Fetch related pins based on the main pin's interest
                const fetchedRelatedPins = await getRelatedPins(pinData.interest, pinData.id);
                setRelatedPins(fetchedRelatedPins);

            } catch (err) {
                setError('Could not load pin details. It might have been deleted.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchPinData();
    }, [pinId]);

    if (loading) return <p className="text-center py-12">Loading pin...</p>;
    if (error) return <p className="text-center text-red-500 py-12">{error}</p>;
    if (!pin) return <p className="text-center py-12">Pin not found.</p>;

    const displayImage = pin.imageUrls && pin.imageUrls.length > 0 ? pin.imageUrls[0] : '';

    return (
        <div>
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 mb-6 text-slate-600 hover:text-slate-900 font-semibold">
                <HiOutlineArrowLeft /> Back
            </button>

            <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">

                {/* Left Column: Main Pin Details */}
                <div className="lg:w-1/2 bg-white p-6 sm:p-8 rounded-xl shadow-lg">
                    {displayImage && (
                        <img src={displayImage} alt={pin.title} className="w-full h-auto object-cover rounded-lg mb-6" />
                    )}
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            {pin.interest && (
                                <div className="flex items-center gap-2 text-sm text-sky-600 font-semibold mb-2">
                                    <HiOutlineCollection />
                                    <span>{pin.interest}</span>
                                </div>
                            )}
                            <h1 className="text-3xl font-bold text-slate-800">{pin.title}</h1>
                            <p className="text-sm text-slate-500 mt-2">
                                By <Link to={`/profile/${pin.authorId}`} className="font-semibold hover:underline">{pin.authorName}</Link>
                            </p>
                        </div>
                        {isAuthor && (
                            <Link to={`/pin/${pin.id}/edit`} className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-full flex-shrink-0 ml-4">
                                <HiPencil className="h-5 w-5" />
                            </Link>
                        )}
                    </div>
                    <p className="text-slate-700">{pin.description}</p>
                    <PinActions pin={pin} />
                </div>

                {/* Right Column: Related Pins */}
                <div className="lg:w-1/2">
                    <h2 className="text-2xl font-bold text-slate-800 mb-6">More like this</h2>
                    {relatedPins.length > 0 ? (
                        <PinGrid pins={relatedPins} />
                    ) : (
                        <p className="text-slate-500 text-center bg-slate-50 p-8 rounded-lg">No related pins found.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PinDetail;