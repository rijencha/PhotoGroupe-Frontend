import { useState, useRef, useCallback } from 'react';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { Image as ImageIcon } from 'lucide-react';
import { HiCheck, HiX } from 'react-icons/hi';
import { createBanner } from '../../../services/adsService';
import { initiateBannerPayment, submitEsewaForm } from '../../../services/esewaService';
import PaymentSelection from '../../../ui/PaymentSelection';

const SLOTS = ['HOME',
    'TRENDING_SLOT',
    'SEARCH_RESULTS',
    'PHOTOGRAPHER_PROFILE'];

const BANNER_RATE_PER_DAY = 300; // ⚠️ keep in sync with AdPricingConfig.BANNER_RATE_PER_DAY
const ASPECT_RATIO = 19 / 7; // wide hero-banner aspect

export default function BannerCreate() {
    const [form, setForm] = useState({
        title: '',
        targetUrl: '',
        slot: SLOTS[0],
        days: 7,
    });
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [createdBanner, setCreatedBanner] = useState(null);
    const [payLoading, setPayLoading] = useState(false);
    const [payError, setPayError] = useState(null);

    // Crop modal state
    const [cropSrc, setCropSrc] = useState(null);       // raw file object URL for cropper
    const [crop, setCrop] = useState();
    const [completedCrop, setCompletedCrop] = useState(null);
    const [showCropper, setShowCropper] = useState(false);
    const [pendingFileName, setPendingFileName] = useState('');
    const imgRef = useRef(null);

    const price = form.days > 0 ? form.days * BANNER_RATE_PER_DAY : 0;

    // When image loads in cropper, center a default crop
    const onImageLoad = useCallback((e) => {
        const { width, height } = e.currentTarget;
        const centered = centerCrop(
            makeAspectCrop({ unit: '%', width: 90 }, ASPECT_RATIO, width, height),
            width, height
        );
        setCrop(centered);
    }, []);

    // User picks a file → open cropper instead of setting it directly
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setPendingFileName(file.name);
        const objectUrl = URL.createObjectURL(file);
        setCropSrc(objectUrl);
        setShowCropper(true);
        // reset the input so re-selecting the same file still fires onChange
        e.target.value = '';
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

    // User confirms crop → generate blob → set as image + preview
    const handleCropConfirm = async () => {
        if (!completedCrop || !imgRef.current) return;

        const cropImage = imgRef.current;
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = completedCrop.width;
        canvas.height = completedCrop.height;

        ctx.drawImage(
            cropImage,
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

            setImage(file);
            setPreview(URL.createObjectURL(file));

            setShowCropper(false);
            URL.revokeObjectURL(cropSrc);
            setCropSrc(null);
        }, 'image/jpeg', 0.95);
    };

    const handleCropCancel = () => {
        setShowCropper(false);
        URL.revokeObjectURL(cropSrc);
        setCropSrc(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!image) { setError('Please select a banner image.'); return; }
        if (!form.title.trim() || !form.targetUrl.trim()) { setError('Title and target URL are required.'); return; }

        setLoading(true);
        try {
            const result = await createBanner({ image, ...form });
            setCreatedBanner(result);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handlePayWithEsewa = async () => {
        setPayError(null);
        setPayLoading(true);
        try {
            const formData = await initiateBannerPayment(createdBanner.id);
            submitEsewaForm(formData);
        } catch (err) {
            setPayError(err.message);
            setPayLoading(false);
        }
    };

    if (createdBanner) {
        return (
            <PaymentSelection
                pkg={{ name: `Banner — ${createdBanner.title ?? form.title}`, price: createdBanner.price ?? createdBanner.amount ?? price }}
                booking={null}
                onPayWithEsewa={handlePayWithEsewa}
                onClose={() => setCreatedBanner(null)}
                loading={payLoading}
                error={payError}
            />
        );
    }

    return (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black p-6 max-w-xl">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">
                Create Banner Ad
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                Promote your work in a featured slot across PhotoGroupe.
            </p>

            {/* ── Crop Modal ── */}
            {showCropper && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
                    <div className="bg-white rounded-xl shadow-2xl p-6 max-w-lg w-full mx-4">
                        <h3 className="text-lg font-bold text-slate-700 mb-3">Crop Banner Image</h3>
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
                                type="button"
                                onClick={handleCropCancel}
                                className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium flex items-center gap-1"
                            >
                                <HiX className="h-4 w-4" /> Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleCropConfirm}
                                className="px-4 py-2 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium flex items-center gap-1"
                            >
                                <HiCheck className="h-4 w-4" /> Apply Crop
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {error && (
                <div className="mb-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900 rounded-xl px-4 py-3">
                    {error}
                </div>
            )}
            {success && (
                <div className="mb-4 text-sm text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900 rounded-xl px-4 py-3">
                    {success}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1">
                        Banner image <span className="text-slate-400 font-normal text-xs">(19:7)</span>
                    </label>
                    <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl h-40 cursor-pointer text-slate-400 dark:text-slate-500 hover:border-sky-400 transition overflow-hidden relative">
                        {preview ? (
                            <>
                                <img src={preview} alt="Banner preview" className="w-full h-full object-cover" />
                                <button
                                    type="button"
                                    onClick={(e) => { e.preventDefault(); setPreview(null); setImage(null); }}
                                    className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1"
                                >
                                    <HiX className="h-3.5 w-3.5" />
                                </button>
                            </>
                        ) : (
                            <>
                                <ImageIcon size={22} />
                                <span className="text-xs">Click to upload & crop banner image</span>
                            </>
                        )}
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    </label>
                    {preview && (
                        <label className="mt-2 inline-block text-sm text-sky-600 hover:underline cursor-pointer">
                            Change image
                            <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                        </label>
                    )}
                </div>

                <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1">Title</label>
                    <input
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-400"
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        placeholder="Spring portrait sessions"
                    />
                </div>

                <div>
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1">Target URL</label>
                    <input
                        type="url"
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-400"
                        value={form.targetUrl}
                        onChange={(e) => setForm({ ...form, targetUrl: e.target.value })}
                        placeholder="https://yourportfolio.com"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1">Slot</label>
                        <select
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-400"
                            value={form.slot}
                            onChange={(e) => setForm({ ...form, slot: e.target.value })}
                        >
                            {SLOTS.map((s) => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1">Days</label>
                        <input
                            type="number"
                            min={1}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-400"
                            value={form.days}
                            onChange={(e) => setForm({ ...form, days: Number(e.target.value) })}
                        />
                    </div>
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-slate-900/50 px-4 py-3 flex items-center justify-between">
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                        Total price ({form.days || 0} day{form.days === 1 ? '' : 's'} × NPR {BANNER_RATE_PER_DAY})
                    </span>
                    <span className="text-base font-bold text-slate-800 dark:text-slate-100">
                        NPR {price.toLocaleString()}
                    </span>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-600 disabled:opacity-60 transition-colors"
                >
                    {loading ? 'Creating…' : `Create Banner — NPR ${price.toLocaleString()}`}
                </button>
            </form>
        </div>
    );
}