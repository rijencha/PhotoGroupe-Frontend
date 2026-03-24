import React, { useState } from 'react';
import { HiOutlinePhotograph, HiOutlinePencilAlt, HiOutlineTag, HiX, HiOutlineCollection } from 'react-icons/hi';
import { createPin } from '../../../services/pins';
import { uploadImage } from '../../../services/upload';

const CreatePin = ({ onPinCreated, categories }) => {
    const [imageFiles, setImageFiles] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [interest, setInterest] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        setImageFiles(prev => [...prev, ...files]);
        const newPreviews = files.map(file => URL.createObjectURL(file));
        setImagePreviews(prev => [...prev, ...newPreviews]);
    };

    const removeImage = (index) => {
        setImageFiles(prev => prev.filter((_, i) => i !== index));
        setImagePreviews(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (imageFiles.length === 0) {
            setError('Please select at least one image.');
            return;
        }
        if (!interest) {
            setError('Please select a category.');
            return;
        }
        setError('');
        setIsSubmitting(true);

        const currentUser = JSON.parse(localStorage.getItem('CURRENT_USER'));
        if (!currentUser) {
            setError('You must be logged in to create a pin.');
            setIsSubmitting(false);
            return;
        }

        try {
            const uploadPromises = imageFiles.map(file => uploadImage(file));
            const imageUrls = await Promise.all(uploadPromises);

            const newPin = await createPin({
                authorId: currentUser.id,
                authorName: currentUser.name,
                imageUrls,
                title,
                description,
                interest,
            });

            setImageFiles([]);
            setImagePreviews([]);
            setTitle('');
            setDescription('');
            setInterest('');
            onPinCreated(newPin);

        } catch (err) {
            setError(err.message || 'An error occurred during pin creation.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-md mb-8 max-w-lg mx-auto">
            <h2 className="text-xl font-bold text-slate-700 mb-4">Create a New Pin</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Image Upload Section */}
                <div>
                    <label className="block text-sm font-medium text-slate-700">Images</label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                        <div className="space-y-1 text-center">
                            <HiOutlinePhotograph className="mx-auto h-12 w-12 text-gray-400" />
                            <div className="flex text-sm text-gray-600">
                                <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-sky-600 hover:text-sky-500">
                                    <span>Upload files</span>
                                    <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple onChange={handleFileChange} accept="image/*" />
                                </label>
                                <p className="pl-1">or drag and drop</p>
                            </div>
                        </div>
                    </div>
                </div>

                {imagePreviews.length > 0 && (
                    <div className="grid grid-cols-3 gap-2">
                        {imagePreviews.map((preview, index) => (
                            <div key={index} className="relative">
                                <img src={preview} alt={`preview ${index}`} className="w-full h-24 object-cover rounded-md" />
                                <button type="button" onClick={() => removeImage(index)} className="absolute top-1 right-1 bg-black bg-opacity-50 text-white rounded-full p-0.5">
                                    <HiX className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Title Input */}
                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-slate-700">Title</label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><HiOutlineTag className="h-5 w-5 text-gray-400" /></div>
                        <input type="text" id="title" required value={title} onChange={(e) => setTitle(e.target.value)} className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500" placeholder="My Awesome Photo" />
                    </div>
                </div>

                {/* Category Dropdown */}
                <div>
                    <label htmlFor="interest" className="block text-sm font-medium text-slate-700">Category</label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><HiOutlineCollection className="h-5 w-5 text-gray-400" /></div>
                        <select id="interest" required value={interest} onChange={(e) => setInterest(e.target.value)} className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-sky-500 focus:border-sky-500">
                            <option value="" disabled>Select a category</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.title}>{cat.title}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Description Textarea */}
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-slate-700">Description</label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 pt-3 flex items-start pointer-events-none"><HiOutlinePencilAlt className="h-5 w-5 text-gray-400" /></div>
                        <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows="3" className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md" placeholder="A short description..."></textarea>
                    </div>
                </div>

                {error && <p className="text-sm text-red-600 text-center">{error}</p>}
                <div>
                    <button type="submit" disabled={isSubmitting} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-full shadow-sm text-md font-medium text-white bg-sky-500 hover:bg-sky-600 disabled:bg-slate-400">
                        {isSubmitting ? 'Posting...' : 'Create Pin'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreatePin;