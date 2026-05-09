import React, { useState, useEffect } from 'react';
import CreatePin from '../../components/user/pins/CreatePin';
import { getAllPins, deletePinById, deleteAllPins } from '../../services/pins';
import { getAllCategories } from '../../services/categories'; // 1. Import the categories service
import { NavLink } from 'react-router-dom';
import { HiOutlineTrash } from 'react-icons/hi';
import { BsTrash2 } from 'react-icons/bs';
import { Trash2 } from 'lucide-react';

// AdminPin and AdminPinGrid components remain the same...
const AdminPin = ({ pin, onDelete }) => {
    const displayImage = pin.imageUrls?.[0] || '';

    return (
        <div className="relative group break-inside-avoid mb-4">
            <img 
                src={displayImage} 
                alt={pin.title} 
                className="w-full object-cover rounded-lg bg-gray-200"
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg flex flex-col justify-between p-3">
                <div className="text-white">
                    <h3 className="font-bold text-sm truncate">{pin.title}</h3>
                    <p className="text-xs text-slate-300">by {pin.authorName}</p>
                </div>
                <button 
                    onClick={() => onDelete(pin.id)}
                    className="self-end bg-red-600 hover:bg-red-700 text-white p-2 rounded-full transition-colors"
                    aria-label="Delete pin"
                >
                    <HiOutlineTrash className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
};
const AdminPinGrid = ({ pins, onDelete }) => {
    if (!pins || pins.length === 0) {
        return <p className="text-center text-slate-500 col-span-full">No pins found.</p>;
    }

    return (
        <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4">
            {pins.map(pin => (
                <AdminPin key={pin.id} pin={pin} onDelete={onDelete} />
            ))}
        </div>
    );
};


const ManagePins = () => {
    const [pins, setPins] = useState([]);
    const [categories, setCategories] = useState([]); // 2. Add state for categories
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchData = async () => {
        try {
            setLoading(true);
            // 3. Fetch both pins and categories
            const [fetchedPins, fetchedCategories] = await Promise.all([
                getAllPins(),
                getAllCategories()
            ]);
            setPins(fetchedPins);
            setCategories(fetchedCategories);
        } catch (err) {
            setError('Could not fetch data.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handlePinCreated = (newPin) => {
        setPins(prevPins => [newPin, ...prevPins]);
    };

    const handleDeletePin = async (pinId) => {
        if (window.confirm('Are you sure you want to delete this pin permanently?')) {
            try {
                await deletePinById(pinId);
                setPins(prevPins => prevPins.filter(p => p.id !== pinId));
            } catch (err) {
                alert('Failed to delete the pin. Please try again.');
            }
        }
    };

    const handleDeleteAllPins = async () => {
    if (window.confirm('Are you sure you want to DELETE ALL pins permanently? This cannot be undone.')) {
        try {
            await deleteAllPins();
            setPins([]); // clear UI instantly
        } catch (err) {
            alert('Failed to delete all pins.');
        }
    }
};

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-6">Manage Pins</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    {/* 4. Pass the categories prop to the CreatePin component */}
                    <CreatePin onPinCreated={handlePinCreated} categories={categories} />
                </div>
                
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-slate-700">
                        All Pins ({pins.length})
                        </h2>
                        <button onClick={handleDeleteAllPins} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm">
                            <Trash2 size={16} />
                            Delete All Pins
                         </button>
                    </div>

                    {loading && <p className="text-slate-500 text-sm">Loading pins...</p>}
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    {!loading && !error && (
                        <AdminPinGrid pins={pins} onDelete={handleDeletePin} />
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManagePins;