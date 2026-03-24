
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPinById, updatePin } from '../../services/pins';
import { getAllCategories } from '../../services/categories';
import { HiOutlineTag, HiOutlineCollection, HiOutlinePencilAlt } from 'react-icons/hi';

const EditPin = () => {
    const { pinId } = useParams();
    const navigate = useNavigate();

    const [pin, setPin] = useState(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [interest, setInterest] = useState('');
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchPinAndCategories = async () => {
            try {
                const [pinData, categoriesData] = await Promise.all([
                    getPinById(pinId),
                    getAllCategories()
                ]);

                const currentUser = JSON.parse(localStorage.getItem('CURRENT_USER'));
                if (pinData.authorId !== currentUser.id) {
                    navigate('/');
                    return;
                }

                setPin(pinData);
                setTitle(pinData.title);
                setDescription(pinData.description);
                setInterest(pinData.interest);
                setCategories(categoriesData);

            } catch (err) {
                setError('Failed to load pin data.');
            } finally {
                setLoading(false);
            }
        };

        fetchPinAndCategories();
    }, [pinId, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            const updatedPin = {
                ...pin,
                title,
                description,
                interest
            };
            await updatePin(pinId, updatedPin);
            navigate(`/pin/${pinId}`);
        } catch (err) {
            setError('Failed to update pin.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return <p className="text-center text-slate-600">Loading...</p>;
    }

    if (error) {
        return <p className="text-center text-red-600">{error}</p>;
    }

    return (
        <div className="max-w-lg mx-auto bg-white p-8 rounded-xl shadow-lg">
            <h1 className="text-2xl font-bold text-slate-800 mb-6">Edit Your Pin</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Title input */}
                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-slate-700">Title</label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <HiOutlineTag className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            id="title"
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500"
                            placeholder="Enter pin title"
                        />
                    </div>
                </div>

                {/* Category / Interest select */}
                <div>
                    <label htmlFor="interest" className="block text-sm font-medium text-slate-700">Category</label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <HiOutlineCollection className="h-5 w-5 text-gray-400" />
                        </div>
                        <select
                            id="interest"
                            required
                            value={interest}
                            onChange={(e) => setInterest(e.target.value)}
                            className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500"
                        >
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.title}>{cat.title}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Description input */}
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-slate-700">Description</label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute top-3 left-3 pointer-events-none">
                            <HiOutlinePencilAlt className="h-5 w-5 text-gray-400" />
                        </div>
                        <textarea
                            id="description"
                            rows="4"
                            required
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500"
                            placeholder="Write a description..."
                        />
                    </div>
                </div>

                {error && <p className="text-sm text-red-600 text-center">{error}</p>}

                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="px-4 py-2 rounded-md border border-gray-300 text-slate-700 hover:bg-gray-100"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-4 py-2 rounded-md bg-sky-500 text-white font-medium hover:bg-sky-600 disabled:opacity-50"
                    >
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditPin;
