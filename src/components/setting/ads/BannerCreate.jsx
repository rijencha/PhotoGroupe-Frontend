import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { createBanner } from '../../../services/adsService';
import { initiateBannerPayment, submitEsewaForm } from '../../../services/esewaService';
import PaymentSelection from '../../../ui/PaymentSelection';

const SLOTS = ['HOME',
    'TRENDING_SLOT',
    'SEARCH_RESULTS',
    'PHOTOGRAPHER_PROFILE'];

const BANNER_RATE_PER_DAY = 300; // ⚠️ keep in sync with AdPricingConfig.BANNER_RATE_PER_DAY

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

    const price = form.days > 0 ? form.days * BANNER_RATE_PER_DAY : 0;

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImage(file);
        setPreview(URL.createObjectURL(file));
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
                <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl h-40 cursor-pointer text-slate-400 dark:text-slate-500 hover:border-sky-400 transition overflow-hidden">
                    {preview ? (
                        <img src={preview} alt="Banner preview" className="w-full h-full object-cover" />
                    ) : (
                        <>
                            <ImageIcon size={22} />
                            <span className="text-xs">Click to upload banner image</span>
                        </>
                    )}
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </label>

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