import React, { useState, useRef, useEffect } from "react";
import { ImagePlus, X, Loader2, Lock, Globe2, Users, Check, Images } from "lucide-react";
import { createAlbum, updateAlbum } from "../../../services/albumService";
import { HiOutlineCollection } from "react-icons/hi";


// ---- visibility options -----------------------------------------------
const VISIBILITY_OPTIONS = [
  { value: "PUBLIC", label: "Public", hint: "Anyone can see this album", icon: Globe2 },
  { value: "PRIVATE", label: "Private", hint: "Only you can see this album", icon: Lock },
];

const MAX_TITLE = 60;
const MAX_DESCRIPTION = 240;

export default function AlbumForm({ album = null, onSuccess = () => {}, onCancel = () => {} }) {
  const isEditMode = Boolean(album && album.id);

  const [title, setTitle] = useState(album?.title || "");
  const [description, setDescription] = useState(album?.description || "");
  const [visibility, setVisibility] = useState(album?.visibility || "PUBLIC");
  const [coverImage, setCoverImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(album?.coverImageUrl || null);

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [justSaved, setJustSaved] = useState(false);

  const fileInputRef = useRef(null);
  const objectUrlRef = useRef(null);

  useEffect(() => {
    setTitle(album?.title || "");
    setDescription(album?.description || "");
    setVisibility(album?.visibility || "PUBLIC");
    setCoverImage(null);
    setPreviewUrl(album?.coverImageUrl || null);
    setErrors({});
    setSubmitError(null);
    setJustSaved(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [album?.id]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const handlePickImage = () => fileInputRef.current?.click();

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({ ...prev, coverImage: "Please choose an image file." }));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, coverImage: "Image must be under 8MB." }));
      return;
    }

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;

    setCoverImage(file);
    setPreviewUrl(url);
    setErrors((prev) => ({ ...prev, coverImage: undefined }));
  };

  const handleRemoveImage = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setCoverImage(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const validate = () => {
    const next = {};
    if (!title.trim()) next.title = "Give your album a title.";
    else if (title.length > MAX_TITLE) next.title = `Keep it under ${MAX_TITLE} characters.`;
    if (description.length > MAX_DESCRIPTION) next.description = `Keep it under ${MAX_DESCRIPTION} characters.`;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    setJustSaved(false);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        visibility,
        ...(coverImage ? { coverImage } : {}),
      };

      const result = isEditMode ? await updateAlbum(album.id, payload) : await createAlbum(payload);

      setJustSaved(true);
      onSuccess(result);
    } catch (err) {
      setSubmitError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md mx-auto bg-white dark:bg-black rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm overflow-hidden flex flex-col max-h-[90vh]"
    >
      {/* header — fixed */}
      <div className="shrink-0 px-6 pt-6 pb-4 border-b border-stone-100 dark:border-stone-800">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-stone-900 dark:text-white tracking-tight">
          <HiOutlineCollection size={20} />
          {isEditMode ? "Edit album" : "Create an album"}
        </h2>

        <p className="text-sm text-stone-500 dark:text-stone-400 mt-0.5">
          {isEditMode
            ? "Update the details below."
            : "Give it a name and a cover to get started."}
        </p>
      </div>

      <div className="flex-1 scrollbar-hide overflow-y-auto px-6 py-5 space-y-5">
          {/* cover image */}
        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">Cover image</label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {previewUrl ? (
            <div className="relative group rounded-xl overflow-hidden aspect-[4/3] bg-stone-100 dark:bg-stone-900">
              <img src={previewUrl} alt="Album cover preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                <button
                  type="button"
                  onClick={handlePickImage}
                  className="text-xs font-medium bg-white/90 dark:bg-black/80 hover:bg-white dark:hover:bg-black text-stone-800 dark:text-stone-100 px-3 py-1.5 rounded-full transition"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="text-xs font-medium bg-white/90 dark:bg-black/80 hover:bg-white dark:hover:bg-black text-red-600 dark:text-red-400 px-3 py-1.5 rounded-full transition"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={handlePickImage}
              className="w-full aspect-[4/3] rounded-xl border-2 border-dashed border-stone-300 dark:border-stone-700 hover:border-sky-500 dark:hover:border-sky-500 hover:bg-sky-50/40 dark:hover:bg-sky-950/30 transition-colors flex flex-col items-center justify-center gap-2 text-stone-400 dark:text-stone-500 hover:text-sky-600 dark:hover:text-sky-400"
            >
              <ImagePlus size={28} strokeWidth={1.5} />
              <span className="text-sm font-medium">Add a cover photo</span>
              <span className="text-xs text-stone-400 dark:text-stone-500">PNG or JPG, up to 8MB</span>
            </button>
          )}
          {errors.coverImage && <p className="text-xs text-red-600 dark:text-red-400 mt-1.5">{errors.coverImage}</p>}
        </div>

        {/* title */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="album-title" className="block text-sm font-medium text-stone-700 dark:text-stone-300">
              Title
            </label>
            <span className="text-xs text-stone-400 dark:text-stone-500">
              {title.length}/{MAX_TITLE}
            </span>
          </div>
          <input
            id="album-title"
            type="text"
            value={title}
            maxLength={MAX_TITLE}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Weekend hikes, Recipes to try…"
            className={`w-full rounded-lg border px-3 py-2.5 text-sm text-stone-900 dark:text-white bg-white dark:bg-stone-950 placeholder:text-stone-400 dark:placeholder:text-stone-600 outline-none transition focus:ring-2 focus:ring-sky-500/30 dark:focus:ring-sky-500/20 focus:border-sky-500 ${
              errors.title ? "border-red-400 dark:border-red-500" : "border-stone-300 dark:border-stone-700"
            }`}
          />
          {errors.title && <p className="text-xs text-red-600 dark:text-red-400 mt-1.5">{errors.title}</p>}
        </div>

        {/* description */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="album-description" className="block text-sm font-medium text-stone-700 dark:text-stone-300">
              Description <span className="text-stone-400 dark:text-stone-500 font-normal">(optional)</span>
            </label>
            <span className="text-xs text-stone-400 dark:text-stone-500">
              {description.length}/{MAX_DESCRIPTION}
            </span>
          </div>
          <textarea
            id="album-description"
            value={description}
            maxLength={MAX_DESCRIPTION}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What's this album about?"
            rows={3}
            className={`w-full rounded-lg border px-3 py-2.5 text-sm text-stone-900 dark:text-white bg-white dark:bg-stone-950 placeholder:text-stone-400 dark:placeholder:text-stone-600 outline-none transition resize-none focus:ring-2 focus:ring-sky-500/30 dark:focus:ring-sky-500/20 focus:border-sky-500 ${
              errors.description ? "border-red-400 dark:border-red-500" : "border-stone-300 dark:border-stone-700"
            }`}
          />
          {errors.description && <p className="text-xs text-red-600 dark:text-red-400 mt-1.5">{errors.description}</p>}
        </div>

        {/* visibility */}
        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">Who can see it</label>
          <div className="grid grid-cols-3 gap-2">
            {VISIBILITY_OPTIONS.map(({ value, label, hint, icon: Icon }) => {
              const active = visibility === value;
              return (
                <button
                  type="button"
                  key={value}
                  title={hint}
                  onClick={() => setVisibility(value)}
                  className={`flex flex-col items-center gap-1.5 rounded-lg border px-2 py-3 text-xs font-medium transition ${
                    active
                      ? "border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400"
                      : "border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400 hover:border-stone-300 dark:hover:border-stone-600 hover:bg-stone-50 dark:hover:bg-stone-900"
                  }`}
                >
                  <Icon size={18} strokeWidth={1.75} />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {submitError && (
          <div className="text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
            {submitError}
          </div>
        )}
        {justSaved && !submitError && (
          <div className="flex items-center gap-1.5 text-sm text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900 rounded-lg px-3 py-2">
            <Check size={16} />
            {isEditMode ? "Album updated." : "Album created."}
          </div>
        )}
      </div>

      {/* actions */}
      <div className="shrink-0 px-6 py-4 bg-stone-50 dark:bg-stone-950 border-t border-stone-100 dark:border-stone-800 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="px-4 py-2 text-sm font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white rounded-lg transition disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting && <Loader2 size={15} className="animate-spin" />}
          {submitting ? "Saving…" : isEditMode ? "Save changes" : "Create album"}
        </button>
      </div>
    </form>
  );
}