import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { Search, X, AlertCircle } from 'lucide-react';
import {
    getCategoryPreferences,
    seeLessOfCategory,
    seeMoreOfCategory,
    addCategoryInterest,
    resetCategoryPreference,
} from '../../services/preferenceService';

// `level` as returned by the backend: "Normal" = untouched/default.
// Anything else ("More" / "Less" / an interest marker) means the chip is "selected".
const isSelected = (cat) => cat.level !== 'Normal';

const ChipSkeleton = () => (
    <div className="h-10 w-28 rounded-full bg-neutral-200 dark:bg-neutral-800 animate-pulse" />
);

const Toast = ({ toast }) => {
    if (!toast) return null;
    const isError = toast.type === 'error';
    return (
        <div
            role="status"
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full text-sm font-medium shadow-lg
                border transition-all
                ${isError
                    ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-900'
                    : 'bg-neutral-900 text-white border-neutral-800 dark:bg-white dark:text-neutral-900'}`}
        >
            {toast.message}
        </div>
    );
};

export default function ManageContent() {
    const [categories, setCategories] = useState([]);
    const [status, setStatus] = useState('loading'); // loading | ready | error
    const [query, setQuery] = useState('');
    const [pendingIds, setPendingIds] = useState(() => new Set());
    const [toast, setToast] = useState(null);
    const toastTimer = useRef(null);

    const showToast = useCallback((message, type = 'success') => {
        clearTimeout(toastTimer.current);
        setToast({ message, type });
        toastTimer.current = setTimeout(() => setToast(null), 2200);
    }, []);

    const loadCategories = useCallback(async () => {
        setStatus('loading');
        try {
            const data = await getCategoryPreferences();
            setCategories(data ?? []);
            setStatus('ready');
        } catch (err) {
            setStatus('error');
        }
    }, []);

    useEffect(() => {
        loadCategories();
        return () => clearTimeout(toastTimer.current);
    }, [loadCategories]);

    const setPending = (id, on) => {
        setPendingIds((prev) => {
            const next = new Set(prev);
            on ? next.add(id) : next.delete(id);
            return next;
        });
    };

    const runAction = async (id, patch, apiCall, successMessage) => {
        if (pendingIds.has(id)) return;
        const previous = categories;
        setPending(id, true);
        setCategories((prev) => prev.map((c) => (c.categoryId === id ? { ...c, ...patch } : c)));
        try {
            await apiCall(id);
            showToast(successMessage);
        } catch (err) {
            setCategories(previous);
            showToast(err.message || 'Something went wrong. Try again.', 'error');
        } finally {
            setPending(id, false);
        }
    };

    // Selecting a chip marks the category as an interest.
    const handleSelect = (cat) =>
        runAction(cat.categoryId, { level: 'Interested', weight: cat.weight }, addCategoryInterest, `Added ${cat.categoryName} to your interests`);

    // The "x" clears it back to the default state.
    const handleRemove = (cat) =>
        runAction(cat.categoryId, { level: 'Normal', weight: 1.0 }, resetCategoryPreference, `Removed ${cat.categoryName}`);

    const filtered = useMemo(
        () => categories.filter((c) => c.categoryName.toLowerCase().includes(query.trim().toLowerCase())),
        [categories, query]
    );

    return (
        <div className="max-w-2xl mx-auto w-full">
            <div className="px-4 pt-8 pb-3">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                    Manage content
                </h1>
                <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                    Tap a category to follow it, or remove one you've already added.
                </p>
            </div>

            <div className="px-4 pb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search categories"
                        className="w-full pl-9 pr-3 py-2.5 rounded-full text-sm bg-neutral-100 dark:bg-neutral-900
                            border border-transparent focus:border-sky-400 focus:bg-white dark:focus:bg-neutral-950
                            outline-none transition-colors placeholder:text-neutral-400"
                    />
                </div>
            </div>

            <div className="px-4 pt-2 pb-16">
                {status === 'loading' && (
                    <div className="flex flex-wrap gap-3">
                        {Array.from({ length: 10 }).map((_, i) => <ChipSkeleton key={i} />)}
                    </div>
                )}

                {status === 'error' && (
                    <div className="flex flex-col items-center gap-3 py-14 text-center">
                        <AlertCircle className="w-6 h-6 text-neutral-400" />
                        <p className="text-sm text-neutral-500 dark:text-neutral-400">
                            Couldn't load your category preferences.
                        </p>
                        <button
                            onClick={loadCategories}
                            className="text-sm font-medium text-sky-500 hover:text-sky-600"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {status === 'ready' && filtered.length === 0 && (
                    <div className="py-14 text-center">
                        <p className="text-sm text-neutral-500 dark:text-neutral-400">
                            {query ? `No categories match "${query}"` : 'No categories to show yet.'}
                        </p>
                    </div>
                )}

                {status === 'ready' && (
                    <div className="flex flex-wrap gap-3">
                        {filtered.map((cat) => {
                            const selected = isSelected(cat);
                            const pending = pendingIds.has(cat.categoryId);
                            return (
                                <button
                                    key={cat.categoryId}
                                    type="button"
                                    onClick={() => (selected ? handleRemove(cat) : handleSelect(cat))}
                                    disabled={pending}
                                    className={`group flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full text-sm font-medium
                                        border transition-all disabled:opacity-50
                                        ${selected
                                            ? 'bg-neutral-200 dark:bg-neutral-500 border-transparent text-neutral-900 dark:text-neutral-100'
                                            : 'bg-white dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-300 dark:hover:border-neutral-700'}`}
                                >
                                    <img
                                        src={cat.categoryCoverImage}
                                        alt=""
                                        className="w-6 h-6 rounded-full object-cover shrink-0"
                                    />
                                    <span>{cat.categoryName}</span>
                                    {selected && (
                                        <X
                                            className="w-3.5 h-3.5 ml-0.5 text-neutral-500 
                                            group-hover:text-black transition-colors dark:text-slate-100"
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            <Toast toast={toast} />
        </div>
    );
}