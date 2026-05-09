import React, { useEffect, useState } from 'react'; // 1. Import useState
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../../components/user/Header';
import Footer from '../../components/user/Footer';
import CreatePinModal from '../../components/user/pins/CreatePinsModal'; 
import { HiPlus } from 'react-icons/hi'; // 3. Import the Plus icon

const Layout = () => {
    const location = useLocation();
    const isHomePage = location.pathname === '/';
    const currentUser = !!localStorage.getItem('CURRENT_USER');
    
    // 4. Add state to control the modal
    const [isCreatePinModalOpen, setIsCreatePinModalOpen] = useState(false);

    // Determine if the full-width layout should be used
    const useFullWidth = isHomePage && !currentUser;

    // 5. This function will be called after a pin is created
    const handlePinCreated = () => {
        setIsCreatePinModalOpen(false); // Close the modal
        // Reload the page to show the new pin at the top of the feed
        window.location.reload(); 
    };
      
    useEffect(() => {
            window.scrollTo(0, 0); 
        }, [location.pathname]);

    return (
        <div className="flex flex-col min-h-screen bg-slate-50">
            <Header />
            <main className="flex-grow">
                <div className={useFullWidth ? '' : 'max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8'}>
                    <Outlet />
                </div>
            </main>
            {!useFullWidth && <Footer />}

            {/* 6. Add the floating button and the modal */}
            {currentUser && (
                <>
                    <button
                        onClick={() => setIsCreatePinModalOpen(true)}
                        className="fixed bottom-8 right-8 bg-sky-500 text-white p-4 rounded-full shadow-lg hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-opacity-50 transition-transform hover:scale-110"
                        aria-label="Create new pin"
                    >
                        <HiPlus className="h-7 w-7" />
                    </button>

                    <CreatePinModal
                        isOpen={isCreatePinModalOpen}
                        onClose={() => setIsCreatePinModalOpen(false)}
                        onPinCreated={handlePinCreated}
                    />
                </>
            )}
        </div>
    );
};

export default Layout;