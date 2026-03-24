import React, { useState, useEffect } from 'react';
import { HiOutlinePhotograph, HiOutlineTag, HiOutlineTrash, HiX } from 'react-icons/hi';
import { createCategory, getAllCategories, deleteCategoryById } from '../../services/categories';
import { uploadImage } from '../../services/upload';

const ManageCategories = () => {
    const [categories, setCategories] = useState([]);
    const [title, setTitle] = useState('');
    const [imageFile, setImageFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const fetchedCategories = await getAllCategories();
            setCategories(fetchedCategories);
        } catch (err) {
            setError('Could not fetch categories.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const resetForm = () => {
        setTitle('');
        setImageFile(null);
        setPreview(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title || !imageFile) {
            setError('Please provide a title and an image.');
            return;
        }
        setError('');
        setIsSubmitting(true);
        try {
            const imageUrl = await uploadImage(imageFile);
            const newCategory = await createCategory({ title, imageUrl });
            setCategories(prev => [newCategory, ...prev]);
            resetForm();
        } catch (err) {
            setError(err.message || 'An error occurred during category creation.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (categoryId) => {
        if (window.confirm('Are you sure you want to delete this category?')) {
            try {
                await deleteCategoryById(categoryId);
                setCategories(prev => prev.filter(c => c.id !== categoryId));
            } catch (err) {
                alert('Failed to delete the category.');
            }
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-6">Manage Categories</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-xl shadow-md">
                        <h2 className="text-xl font-bold text-slate-700 mb-4">Add New Category</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="title" className="block text-sm font-medium text-slate-700">Title</label>
                                <div className="mt-1 relative rounded-md shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><HiOutlineTag className="h-5 w-5 text-gray-400" /></div>
                                    <input type="text" id="title" required value={title} onChange={(e) => setTitle(e.target.value)} className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Image</label>
                                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                                    <div className="space-y-1 text-center">
                                        {preview ? (
                                            <div className="relative mx-auto">
                                                <img src={preview} alt="Preview" className="h-24 w-auto rounded-md" />
                                                <button type="button" onClick={() => { setImageFile(null); setPreview(null); }} className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 text-xs"><HiX/></button>
                                            </div>
                                        ) : (
                                            <HiOutlinePhotograph className="mx-auto h-12 w-12 text-gray-400" />
                                        )}
                                        <div className="flex text-sm text-gray-600">
                                            <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-sky-600 hover:text-sky-500">
                                                <span>Upload a file</span>
                                                <input id="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*" />
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {error && <p className="text-sm text-red-600 text-center">{error}</p>}
                            <div>
                                <button type="submit" disabled={isSubmitting} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-full shadow-sm text-md font-medium text-white bg-sky-500 hover:bg-sky-600 disabled:bg-slate-400">
                                    {isSubmitting ? 'Adding...' : 'Add Category'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold text-slate-700 mb-4">All Categories ({categories.length})</h2>
                    {loading && <p>Loading...</p>}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {categories.map(cat => (
                            <div key={cat.id} className="relative group">
                                <img src={cat.imageUrl} alt={cat.title} className="w-full h-32 object-cover rounded-lg" />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex flex-col justify-between p-2">
                                    <h3 className="text-white font-bold text-sm">{cat.title}</h3>
                                    <button onClick={() => handleDelete(cat.id)} className="self-end bg-red-600 hover:bg-red-700 text-white p-1 rounded-full"><HiOutlineTrash className="h-4 w-4" /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageCategories;