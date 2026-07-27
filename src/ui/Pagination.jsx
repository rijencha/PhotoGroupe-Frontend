// src/ui/Pagination.jsx
import React from 'react';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';

const Pagination = ({
    currentPage,
    totalPages,
    onPageChange,
    showPageSize = false,
    pageSize = 20,
    onPageSizeChange,
}) => {
    // if (totalPages <= 1) return null;

    const getPages = () => {
        if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
        const pages = [1];
        if (currentPage > 3) pages.push('...');
        const start = Math.max(2, currentPage - 1);
        const end = Math.min(totalPages - 1, currentPage + 1);
        for (let i = start; i <= end; i++) pages.push(i);
        if (currentPage < totalPages - 2) pages.push('...');
        pages.push(totalPages);
        return pages;
    };

    return (
        <div className="flex items-center justify-between flex-wrap gap-3 py-4">
            <div className="flex items-center gap-1">
                {/* Prev */}
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="h-9 px-3 flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-black text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                    <HiChevronLeft className="h-4 w-4" /> Prev
                </button>

                {/* Pages */}
                {getPages().map((p, i) =>
                    p === '...' ? (
                        <span key={`dots-${i}`} className="w-9 h-9 flex items-center justify-center text-slate-400 dark:text-slate-600 text-sm">…</span>
                    ) : (
                        <button
                            key={p}
                            onClick={() => onPageChange(p)}
                            aria-current={p === currentPage ? 'page' : undefined}
                            className={`w-9 h-9 rounded-lg border text-sm transition-colors
                                ${p === currentPage
                                    ? 'bg-sky-500 border-sky-500 text-white dark:bg-sky-600 dark:border-sky-600'
                                    : 'bg-white dark:bg-black border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900'
                                }`}
                        >
                            {p}
                        </button>
                    )
                )}

                {/* Next */}
                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="h-9 px-3 flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-black text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                    Next <HiChevronRight className="h-4 w-4" />
                </button>
            </div>

            {showPageSize && (
                <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Page {currentPage} of {totalPages}</span>
                    <select
                        value={pageSize}
                        onChange={e => onPageSizeChange?.(Number(e.target.value))}
                        className="h-9 px-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-black text-slate-600 dark:text-slate-300"
                    >
                        {[10, 20, 50].map(s => <option key={s} value={s}>{s} / page</option>)}
                    </select>
                </div>
            )}
        </div>
    );
};

export default Pagination;