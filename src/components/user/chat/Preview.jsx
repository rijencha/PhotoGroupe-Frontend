import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { HiOutlineX, HiOutlineDownload } from 'react-icons/hi';

const Preview = ({ imageUrl, onClose }) => {
    useEffect(() => {
        const onKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [onClose]);

    if (!imageUrl) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            {/* Top-right controls */}
            <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
                <a
                    href={imageUrl}
                    download
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center justify-center w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                >
                    <HiOutlineDownload className="w-5 h-5" />
                </a>
                <button
                    onClick={onClose}
                    className="flex items-center justify-center w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                >
                    <HiOutlineX className="w-5 h-5" />
                </button>
            </div>

            <img
                src={imageUrl}
                alt="preview"
                className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            />
        </div>,
        document.body
    );
};

export default Preview;