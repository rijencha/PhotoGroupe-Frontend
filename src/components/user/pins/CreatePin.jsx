import React, { useState, useEffect, useRef } from 'react';
import { HiOutlineX, HiOutlinePhotograph, HiOutlineCloudUpload } from 'react-icons/hi';
import { createPins } from '../../../services/pinFeed';
import { getAllCategories } from '../../../services/category';
import { useNavigate } from 'react-router-dom';

const CreatePin = ({ onPinCreated, onClose, initialCategoryId = null }) => {
  const navigate = useNavigate();
  const fileRef  = useRef(null);

  const [image, setImage]             = useState(null);
  const [preview, setPreview]         = useState(null);
  const [title, setTitle]             = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags]               = useState('');
  const [categoryId, setCategoryId]   = useState(initialCategoryId != null ? String(initialCategoryId) : '');
  const [categories, setCategories]   = useState([]);
  const [catLoading, setCatLoading]   = useState(true);
  const [submitting, setSubmitting]   = useState(false);
  const [uploadStep, setUploadStep]   = useState(''); // 'uploading' | 'saving' | ''
  const [error, setError]             = useState('');

  useEffect(() => {
    getAllCategories()
      .then((cats) => {
        setCategories(cats);
        // If an initial category was requested but not yet selected (e.g. state
        // set before categories finished loading), make sure it's applied once
        // the list is available.
        if (initialCategoryId != null && !categoryId) {
          setCategoryId(String(initialCategoryId));
        }
      })
      .catch(console.error)
      .finally(() => setCatLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleImageChange = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const clearImage = (e) => {
    e.stopPropagation();
    setImage(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleImageChange(e.dataTransfer.files[0]);
  };

  const tagList = tags.split(',').map((t) => t.trim()).filter(Boolean);
  const canSubmit = image && title.trim() && categoryId;

  const handleSubmit = async () => {
    if (!image)        return setError('Please select an image.');
    if (!title.trim()) return setError('Title is required.');
    if (!categoryId)   return setError('Please select a category.');

    setError('');
    setSubmitting(true);
    setUploadStep('uploading'); // Step 1: uploading to Cloudinary

    try {
      const selectedCat = categories.find((c) => String(c.id) === String(categoryId));

      // Simulate step transition — real delay comes from Cloudinary
      setTimeout(() => setUploadStep('saving'), 1800);

      const pin = await createPins({
        image,
        title:        title.trim(),
        description:  description.trim(),
        tags:         tags.trim(),
        categoryId,
        categorySlug: selectedCat?.slug,
        categoryName: selectedCat?.name,
      });

      if (onPinCreated) onPinCreated(pin);
      else navigate(`/pin/${pin.id}`);
    } catch (err) {
      setError(err.message || 'Failed to create pin.');
      setUploadStep('');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Input field shared class ─────────────────────────────────────────────
  const inputCls = `
    w-full px-4 py-3 text-sm bg-white border border-slate-500
    rounded-xl focus:outline-none focus:border-slate-400
    focus:ring-2 focus:ring-slate-100 transition placeholder-slate-300
  `;

  const labelCls = `
    block text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2
  `;

  return (
    <div className="w-full">
      <div className="flex overflow-hidden bg-white border border-slate-200 rounded-2xl shadow-sm min-h-[580px]">

        {/* ── Left: drop zone — NO outer padding, fills edge to edge ── */}
        <div
          onClick={() => !preview && fileRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="relative w-[380px] flex-shrink-0 bg-slate-50 border-r border-slate-200 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-slate-100 transition-colors select-none"
        >
          {preview ? (
            <div className="absolute inset-0 w-full h-full relative">
              <img
                src={preview}
                alt="Preview"
                className="w-full h-full object-contain p-4"
              />
              <button
                type="button"
                onClick={clearImage}
                className="absolute top-3 right-2 z-10 w-8 h-8 flex items-center justify-center transition cursor-pointer border border-slate-300 rounded-full bg-white"
              >
                <HiOutlineX className="w-5 h-5 text-dark hover:text-sky-800 " />
              </button>

              {/* Upload progress overlay */}
              {submitting && (
                <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center gap-3 z-20">
                  <div className="w-10 h-10 rounded-full border-2 border-slate-200 border-t-slate-700 animate-spin" />
                  <p className="text-xs font-medium text-slate-600">
                    {uploadStep === 'uploading' ? 'Uploading image…' : 'Saving pin…'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {uploadStep === 'uploading' ? 'This may take a moment' : 'Almost done'}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 px-8 text-center ">
              <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                <HiOutlineCloudUpload className="w-7 h-7 text-slate-400" />
              </div>
              <p className="text-sm font-medium text-slate-600">Drop your photo here</p>
              <p className="text-xs text-slate-400 leading-relaxed">or click to browse<br />JPG · PNG · WEBP</p>
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleImageChange(e.target.files[0])}
          />
        </div>

        {/* ── Right: form fields ── */}
        <div className="flex-1 min-w-0 flex flex-col px-8 py-7 overflow-y-auto">

          {/* Header */}
          <div className="flex items-center justify-between mb-7">
            <p className="text-lg font-semibold text-slate-800">New pin</p>
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
              required fields
            </p>
          </div>

          {/* Title */}
          <div className="mb-5">
            <label className={labelCls}>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-400 mr-1.5 align-middle" />
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your pin a title"
              className={inputCls}
            />
          </div>

          {/* Category */}
          <div className="mb-5">
            <label className={labelCls}>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-400 mr-1.5 align-middle" />
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={catLoading}
              className={`${inputCls} appearance-none cursor-pointer disabled:text-slate-300`}
            >
              <option value="">{catLoading ? 'Loading categories…' : 'Select a category'}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div className="mb-5">
            <label className={labelCls}>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell everyone what your pin is about…"
              rows={3}
              className={`${inputCls} resize-none leading-relaxed`}
            />
          </div>

          {/* Tags */}
          <div className="mb-5">
            <label className={labelCls}>
              Tags
              <span className="normal-case tracking-normal font-normal ml-1.5 text-slate-300">
                · comma separated
              </span>
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="nature, sunset, travel"
              className={inputCls}
            />
            {tagList.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {tagList.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs text-slate-500 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-100 rounded-xl">
              <p className="text-xs text-red-500">{error}</p>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-end mt-auto pt-5 border-t border-slate-500 gap-3">
            <button
              type="button"
              onClick={onClose ?? (() => navigate(-1))}
              className="text-sm text-slate-800 hover:text-red-700 transition px-1"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || !canSubmit}
              className="h-10 px-6 rounded-xl bg-sky-500 text-white text-sm font-medium hover:bg-sky-700 disabled:opacity-25 disabled:cursor-not-allowed transition flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  {uploadStep === 'uploading' ? 'Uploading…' : 'Saving…'}
                </>
              ) : (
                'Publish pin'
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CreatePin;