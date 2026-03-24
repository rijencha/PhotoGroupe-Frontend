import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import PinGrid from '../../components/user/pins/PinGrid';
import { getAllPins } from '../../services/pins';
import AuthForm from '../../components/user/auth/AuthTabs';
import pinsBackground from '../../assets/pinsbackground.png';

const Home = () => {
    const { currentUser } = useContext(AuthContext);
    const [pins, setPins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchPins = async () => {
            try {
                const fetchedPins = await getAllPins();
                setPins(fetchedPins);
            } catch (err) {
                setError('Could not fetch pins. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchPins();
    }, []);

    // The handlePinCreated function is no longer needed here

    if (!currentUser) {
        return (
            <div
                className="relative min-h-[calc(100vh-160px)] flex items-center justify-center overflow-hidden"
            >
                {/* Background Image with Blur */}
                <div
                    className="absolute inset-0 z-0"
                    style={{
                        backgroundImage: `url(${pinsBackground})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        filter: 'blur(10px)',
                        transform: 'scale(1.02)',
                    }}
                ></div>

                {/* Dark Overlay */}
                <div className="absolute inset-0 z-10 bg-black/30"></div>

                {/* Content Container */}
                <div className="relative z-20 w-full min-h-[calc(100vh-160px)] flex flex-col md:flex-row items-center justify-between p-4 lg:p-16">

                    {/* Left Text Area */}
                    <div className="w-full md:w-1/2 flex justify-start pr-6 lg:pr-12 mb-8 md:mb-0">
                        <h1 className="text-white text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight text-left drop-shadow-lg max-w-lg">
                            Log in to get your ideas
                        </h1>
                    </div>

                    {/* Right Form Area */}
                    <div className="w-full md:w-1/2 flex justify-end pl-6 lg:pl-12">
                        <div className="w-full max-w-md px-4">
                            <AuthForm />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Logged-in user view - The CreatePin component is removed from here
    return (
        <div>
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Latest Pins</h2>
            {loading && <p>Loading pins...</p>}
            {error && <p className="text-red-500">{error}</p>}
            {!loading && !error && <PinGrid pins={pins} />}
        </div>
    );
};

export default Home;