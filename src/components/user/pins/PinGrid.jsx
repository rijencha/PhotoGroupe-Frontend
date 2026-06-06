import React from 'react';
import Pin from './Pin';
import { HiOutlinePhoto } from 'react-icons/hi2'; // ← hi2 for newer icons

const PinGrid = ({
    pins,
    newFromIndex = 0,
    showOwnerActions = false,
    onEdit,
    onDelete,
    hideEmptyState = false,
    currentUserId
}) => {
    if (!pins || pins.length === 0) {
        if (hideEmptyState) return null;
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="flex items-center justify-center w-20 h-20 rounded-full bg-sky-50">
                    <HiOutlinePhoto  className="h-10 w-10 text-sky-300" />
                </div>
                <div className="text-center">
                    <p className="text-lg font-semibold text-slate-700">No pins yet</p>
                    <p className="text-sm text-slate-400 mt-1">Be the first to share something beautiful ✨</p>
                </div>
            </div>
        );
    }

    return (
        <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6 gap-3 w-full px-auto">
            {pins.map((pin, index) => (
                <div
                    key={pin.id}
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
                        currentUserId={currentUserId}
                    />
                </div>
            ))}
        </div>
    );
};

export default PinGrid;