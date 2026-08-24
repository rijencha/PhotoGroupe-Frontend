import React from 'react';
import Pin from './Pin';
import { HiOutlinePhoto } from 'react-icons/hi2'; // ← hi2 for newer icons

const PinGrid = ({
    pins,
    newFromIndex = 0,
    showOwnerActions = false,
    onEdit,
    onDelete,
    onDownload,          
    onRemoveFromAlbum, 
    hideEmptyState = false,
    currentUserId,
    columns = 'default'
}) => {
    if (!pins || pins.length === 0) {
        if (hideEmptyState) return null;
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="flex items-center justify-center w-20 h-20 rounded-full bg-sky-50 dark:bg-sky-950">
                    <HiOutlinePhoto  className="h-10 w-10 text-sky-300 dark:text-sky-600" />
                </div>
                <div className="text-center">
                    <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">No pins yet</p>
                    <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Be the first to share something beautiful ✨</p>
                </div>
            </div>
        );
    }

    return (
            <div
                className={`gap-3 w-full ${
                    columns === 'related'
                        ? 'columns-2 sm:columns-3'
                        : columns === 'portfolio'
                            ? 'columns-2 sm:columns-3 md:columns-4'
                            : columns === 'saved'
                                ? 'columns-2 sm:columns-3 md:columns-4 lg:columns-4 xl:columns-4'
                                : 'columns-2 sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6'
                }`}
            >
            {pins.map((pin, index) => (
                <div
                    key={`${pin.id}-${index}`}
                    className={`mb-4 break-inside-avoid ${newFromIndex !== null && index >= newFromIndex ? 'pin-new' : ''}`}
                    style={
                        newFromIndex !== null && index >= newFromIndex
                            ? { animationDelay: `${(index - newFromIndex) * 60}ms` }
                            : undefined
                    }
                >
                    <Pin
                        pin={pin}
                        showSave={!showOwnerActions}
                        showOwnerActions={showOwnerActions}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onDownload={onDownload}
                        onRemoveFromAlbum={onRemoveFromAlbum}
                        currentUserId={currentUserId}
                    />
                </div>
            ))}
        </div>
    );
};

export default PinGrid;