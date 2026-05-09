import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import PinGrid from '../../components/user/pins/PinGrid';
import { getAllPins } from '../../services/pins';
import AuthForm from '../../components/user/auth/AuthTabs';
import pinsBackground from '../../assets/pinsbackground.png';
import PhotographersSection from '../../components/user/booking/PhotographersSection';

const Home = () => {
    const { currentUser } = useContext(AuthContext);
    const [pins, setPins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('login'); // 'login' or 'signup'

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

    if (!currentUser) {
        return (
            <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
                {/* Background Image with Blur */}
                <div
                    className="absolute inset-0 z-0"
                    style={{
                        backgroundImage: `url(${pinsBackground})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        filter: 'blur(10px)',
                        transform: 'scale(1.05)',
                    }}
                ></div>

                {/* Dark Overlay */}
                <div className="absolute inset-0 z-10 bg-black/30"></div>

                {/* Content Container */}
                <div className="relative z-20 w-full min-h-screen flex flex-col items-center justify-center md:flex-row md:items-center md:justify-between p-4 lg:p-16">

                    {/* Left Text Area — message changes based on active tab */}
                    <div className="w-full md:w-1/2 flex justify-center md:justify-start pr-0 md:pr-6 lg:pr-12 mb-8 md:mb-0">
                        <h1 className="text-white text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight text-center md:text-left drop-shadow-lg max-w-lg">
                            {activeTab === 'login'
                                ? 'Log in to get your ideas'
                                : 'Sign up to get your ideas'}
                        </h1>
                    </div>

                    {/* Right Form Area */}
                    <div className="w-full md:w-1/2 flex justify-center md:justify-end pl-0 md:pl-6 lg:pl-12">
                        <div className="w-full max-w-md px-4">
                            <AuthForm activeTab={activeTab} onTabChange={setActiveTab} />
                        </div>
                    </div>

                </div>
            </div>
        );
    }

    // Logged-in user view
    return (
        <div>
            {/* <h2 className="text-2xl font-bold text-slate-800 mb-6">Latest Pins</h2> */}
            <div className="mb-12 text-center">
            <h2 className="mb-3 text-4xl font-extrabold text-slate-800 md:text-5xl">
                Latests <span className="text-sky-500">Pins</span>
            </h2>
            </div>
            {loading && <p>Loading pins...</p>}
            {error && <p className="text-red-500">{error}</p>}
            {!loading && !error && <PinGrid pins={pins} />}

            <div className="relative z-20 bg-white">
                <PhotographersSection/>
            </div>
        </div>
    );
};

export default Home;