import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { HiOutlinePhotograph, HiOutlineTag, HiOutlineTrash, HiOutlinePencil, HiX, HiCheck } from 'react-icons/hi';
import { createCategory, updateCategory, deleteCategory, getAllCategories } from '../../services/category';
import Pagination from '../../ui/Pagination';

// Helper: convert crop to a canvas blob
const getCroppedBlob = (image, crop, fileName) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = crop.width * scaleX * pixelRatio;
    canvas.height = crop.height * scaleY * pixelRatio;

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.drawImage(
        image,
        crop.x * scaleX,
        crop.y * scaleY,
        crop.width * scaleX,
        crop.height * scaleY,
        0,
        0,
        crop.width * scaleX,
        crop.height * scaleY
    );

    return new Promise((resolve) => {
        canvas.toBlob(
            (blob) => {
                if (!blob) return;
                blob.name = fileName;
                resolve(blob);
            },
            'image/jpeg',
            0.95 // 🔥 higher quality
        );
    });
};

const ASPECT_RATIO = 16 / 9;

const ManageCategories = () => {
    const [categories, setCategories] = useState([]);
    const [title, setTitle] = useState('');
    const [imageFile, setImageFile] = useState(null);   // final cropped File
    const [preview, setPreview] = useState(null);       // final preview URL
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [description, setDescription] = useState('');
    const [slug, setSlug] = useState('');
    const [editingCategory, setEditingCategory] = useState(null);

    // Crop modal state
    const [cropSrc, setCropSrc] = useState(null);       // raw file object URL for cropper
    const [crop, setCrop] = useState();
    const [completedCrop, setCompletedCrop] = useState(null);
    const [showCropper, setShowCropper] = useState(false);
    const [pendingFileName, setPendingFileName] = useState('');
    const imgRef = useRef(null);
    const [allCategories, setAllCategories] = useState([]);
    const [page, setPage] = useState(0); // backend (0-indexed)
    const [pageSize, setPageSize] = useState(20);
    const [totalPages, setTotalPages] = useState(1);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const fetchedCategories = await getAllCategories(page, pageSize);
            setCategories(fetchedCategories);
        } catch (err) {
            setError('Could not fetch categories.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchCategories(); }, []);

    useEffect(() => {
        setTotalPages(Math.max(1, Math.ceil(categories.length / pageSize)));
        setPage(prev => Math.min(prev, Math.max(0, Math.ceil(categories.length / pageSize) - 1)));
    }, [categories, pageSize]);

    const paginatedCategories = categories.slice(page * pageSize, page * pageSize + pageSize);

    // When image loads in cropper, center a default crop
    const onImageLoad = useCallback((e) => {
        const { width, height } = e.currentTarget;
        const centered = centerCrop(
            makeAspectCrop({ unit: '%', width: 90 }, ASPECT_RATIO, width, height),
            width, height
        );
        setCrop(centered);
    }, []);

    // User picks a file → open cropper
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setPendingFileName(file.name);
        const objectUrl = URL.createObjectURL(file);
        setCropSrc(objectUrl);
        setShowCropper(true);
        // reset the input so re-selecting the same file still fires onChange
        e.target.value = '';
    };

    // User confirms crop → generate blob → set as imageFile + preview
    const handleCropConfirm = async () => {
        if (!completedCrop || !imgRef.current) return;

        const image = imgRef.current;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = completedCrop.width;
        canvas.height = completedCrop.height;

        ctx.drawImage(
            image,
            completedCrop.x,
            completedCrop.y,
            completedCrop.width,
            completedCrop.height,
            0,
            0,
            completedCrop.width,
            completedCrop.height
        );

        canvas.toBlob((blob) => {
            if (!blob) return;

            const file = new File([blob], pendingFileName, {
                type: 'image/jpeg',
            });

            setImageFile(file);
            setPreview(URL.createObjectURL(file));

            setShowCropper(false);
            URL.revokeObjectURL(cropSrc);
            setCropSrc(null);
        }, 'image/jpeg', 0.95);
    };

    const handleEditCrop = (_, percentCrop) => {
        const img = imgRef.current;
        if (!img || !percentCrop) return;

        setCompletedCrop({
            x: (percentCrop.x / 100) * img.naturalWidth,
            y: (percentCrop.y / 100) * img.naturalHeight,
            width: (percentCrop.width / 100) * img.naturalWidth,
            height: (percentCrop.height / 100) * img.naturalHeight,
        });
    };


    const handleCropCancel = () => {
        setShowCropper(false);
        URL.revokeObjectURL(cropSrc);
        setCropSrc(null);
    };

    const handleTitleChange = (e) => {
        const value = e.target.value;
        setTitle(value);
        if (!editingCategory) {
            setSlug(value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''));
        }
    };

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setSlug('');
        setImageFile(null);
        setPreview(null);
        setEditingCategory(null);
        setError('');
    };

    const handleEditClick = (cat) => {
        setEditingCategory(cat);
        setTitle(cat.name);
        setDescription(cat.description || '');
        setSlug(cat.slug || '');
        setPreview(cat.coverImage);

        setImageFile(null); // important
        setError('');
    };

    const handleChangeImageClick = async () => {
        if (!editingCategory?.coverImage) return;
        try {
            // Fetch the remote image as a blob so the canvas won't be tainted
            const response = await fetch(editingCategory.coverImage);
            if (!response.ok) throw new Error('Failed to fetch image');
            const blob = await response.blob();
            const objectUrl = URL.createObjectURL(blob);
            setCropSrc(objectUrl);
            setShowCropper(true);
            setPendingFileName('edited.jpg');
        } catch (err) {
            alert('Could not load image for cropping. ' + err.message);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title || !description || !slug || (!imageFile && !editingCategory)) {
            setError('Please fill all fields and provide an image.');
            return;
        }
        setError('');
        setIsSubmitting(true);
        try {
            if (editingCategory) {
                const updated = await updateCategory(editingCategory.id, {
                    name: title, description, slug, coverImage: imageFile,
                });
                setCategories(prev => prev.map(c => c.id === updated.id ? updated : c));
            } else {
                const created = await createCategory({
                    name: title, description, slug, coverImage: imageFile,
                });
                setCategories(prev => [created, ...prev]);
            }
            resetForm();
        } catch (err) {
            setError(err.message || 'An error occurred.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (categoryId) => {
        if (window.confirm('Are you sure you want to delete this category?')) {
            try {
                await deleteCategory(categoryId);
                setCategories(prev => prev.filter(c => c.id !== categoryId));
                if (editingCategory?.id === categoryId) resetForm();
            } catch (err) {
                alert('Failed to delete the category.');
            }
        }
    };

    const isEditMode = !!editingCategory;

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-6">Manage Categories</h1>

            {/* ── Crop Modal ── */}
            {showCropper && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
                    <div className="bg-white rounded-xl shadow-2xl p-6 max-w-lg w-full mx-4">
                        <h3 className="text-lg font-bold text-slate-700 mb-3">Crop Image</h3>
                        <div className="flex justify-center overflow-auto max-h-[60vh]">
                            <ReactCrop
                                crop={crop}
                                onChange={(_, pct) => setCrop(pct)}
                                onComplete={handleEditCrop}
                                aspect={ASPECT_RATIO}
                                minWidth={50}
                            >
                                <img
                                    ref={imgRef}
                                    src={cropSrc}
                                    onLoad={onImageLoad}
                                    alt="Crop preview"
                                    style={{ maxHeight: '60vh', maxWidth: '100%' }}
                                />
                            </ReactCrop>
                        </div>
                        <div className="flex justify-end gap-3 mt-4">
                            <button
                                onClick={handleCropConfirm}
                                className="px-4 py-2 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium flex items-center gap-1"
                            >
                                <HiCheck className="h-4 w-4" /> Apply Crop
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Form panel */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-xl shadow-md">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-slate-700">
                                {isEditMode ? 'Edit Category' : 'Add New Category'}
                            </h2>
                            {isEditMode && (
                                <button type="button" onClick={resetForm} className="text-sm text-slate-500 hover:text-slate-700 underline">
                                    Cancel
                                </button>
                            )}
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="title" className="block text-sm font-medium text-slate-700">Title</label>
                                <div className="mt-1 relative rounded-md shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <HiOutlineTag className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input type="text" id="title" required value={title} onChange={handleTitleChange}
                                        className="block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md" />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="description" className="block text-sm font-medium text-slate-700">Description</label>
                                <textarea id="description" required value={description} onChange={(e) => setDescription(e.target.value)}
                                    rows={2} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />
                            </div>

                            <div>
                                <label htmlFor="slug" className="block text-sm font-medium text-slate-700">Slug</label>
                                <input type="text" id="slug" required value={slug} onChange={(e) => setSlug(e.target.value)}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md font-mono text-sm" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700">
                                    Image <span className="text-slate-400 font-normal text-xs">(16:9)</span>
                                </label>
                                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                                    <div className="space-y-1 text-center">
                                        {preview ? (
                                            <div className="relative mx-auto">
                                                <img src={preview} alt="Preview" className="h-24 w-auto rounded-md object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => {setPreview(null); setImageFile(null);}}
                                                    className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 text-xs"
                                                >
                                                    <HiX />
                                                </button>
                                            </div>
                                        ) : (
                                            <HiOutlinePhotograph className="mx-auto h-12 w-12 text-gray-400" />
                                        )}
                                        <div className="flex justify-center text-sm text-gray-600">
                                            {!preview && (
                                                <label htmlFor="file-upload" className="cursor-pointer font-medium text-sky-600 hover:text-sky-500">
                                                    <span>Upload & crop</span>
                                                    <input
                                                        id="file-upload"
                                                        type="file"
                                                        className="sr-only"
                                                        onChange={handleFileChange}
                                                        accept="image/*"
                                                    />
                                                </label>
                                            )}
                                        </div>
                                        {isEditMode && !imageFile && (
                                            <p className="text-xs text-slate-400">Leave unchanged to keep current image</p>
                                        )}
                                         {isEditMode && (
                                            <button
                                                type="button"
                                                onClick={handleChangeImageClick}
                                                className="mt-2 text-sm text-sky-600 hover:underline"
                                            >
                                                Change Image (Crop)
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {error && <p className="text-sm text-red-600 text-center">{error}</p>}
                            <div className="flex items-center gap-3">
                                <button type="submit" disabled={isSubmitting}
                                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-full shadow-sm text-md font-medium text-white bg-sky-500 hover:bg-sky-600 disabled:bg-slate-400">
                                    {isSubmitting
                                        ? (isEditMode ? 'Saving...' : 'Adding...')
                                        : (isEditMode ? 'Save Changes' : 'Add Category')}
                                </button>


                                {preview &&
                                    (<button
                                    onClick={handleCropCancel}
                                    className="px-4 py-2 rounded-full w-full border border-slate-300 text-slate-600 hover:bg-slate-50 text-sm font-medium"
                                >
                                    Cancel
                                </button>)}
                            </div>
                        </form>
                    </div>
                </div>

                {/* Categories grid */}
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold text-slate-700 mb-4">All Categories ({categories.length})</h2>
                    {loading && <p>Loading...</p>}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {paginatedCategories.map(cat => (
                            <div key={cat.id} className={`relative group rounded-lg ring-2 transition-all ${editingCategory?.id === cat.id ? 'ring-sky-500' : 'ring-transparent'}`}>
                                <img src={cat.coverImage} alt={cat.name} className="w-full h-32 object-cover rounded-lg" />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex flex-col justify-between p-2">
                                    <h3 className="text-white font-bold text-sm">{cat.name}</h3>
                                    <div className="flex justify-end gap-1">
                                        <button onClick={() => handleEditClick(cat)} className="bg-sky-500 hover:bg-sky-600 text-white p-1 rounded-full">
                                            <HiOutlinePencil className="h-4 w-4" />
                                        </button>
                                        <button onClick={() => handleDelete(cat.id)} className="bg-red-600 hover:bg-red-700 text-white p-1 rounded-full">
                                            <HiOutlineTrash className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Pagination
                        currentPage={page + 1} // UI is 1-based
                        totalPages={totalPages}
                        onPageChange={(p) => setPage(p - 1)} // convert back to 0-based
                        showPageSize={true}
                        pageSize={pageSize}
                        onPageSizeChange={(size) => {
                            setPageSize(size);
                            setPage(0); // reset to first page when size changes
                        }}
                    />
                </div>
            </div>
        </div>
    );
};

export default ManageCategories;