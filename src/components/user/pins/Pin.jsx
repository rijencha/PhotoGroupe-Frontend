import React from 'react';
import { NavLink } from 'react-router-dom';
import { HiOutlineUser } from 'react-icons/hi';

const Pin = ({ pin }) => {
    // 1. Determine the display image URL
    const displayImage = pin.imageUrls && pin.imageUrls.length > 0
        ? pin.imageUrls[0]
        : ''; // Default to an empty string if no image exists

    // 2. DEBUG: Log the URL to the browser console
    // Open your browser's developer tools (F12 or Ctrl+Shift+I) and check the "Console" tab.
    console.log(`Rendering Pin ID: ${pin.id} with Image URL:`, displayImage);

    // 3. DEBUG: Function to handle image loading errors
    const handleImageError = (e) => {
        console.error(`Failed to load image for Pin ID: ${pin.id}. URL:`, displayImage);
        // You can replace the broken image with a placeholder
        e.target.src = 'https://via.placeholder.com/400/ef4444/ffffff?text=Error'; 
    };

    // If there's no valid image URL, we can render a placeholder or nothing at all
    if (!displayImage) {
        console.warn(`Pin ID: ${pin.id} has no image URL. Not rendering pin.`);
        return null; // Or return a placeholder component
    }

    return (
        <div className="relative group break-inside-avoid mb-4">
            <NavLink to={`/pin/${pin.id}`} className="block">
                <img 
                    src={displayImage} 
                    alt={pin.title} 
                    className="w-full object-cover rounded-lg bg-gray-200"
                    onError={handleImageError} // Add the error handler here
                />
                <div className="absolute inset-0 bg-transparent hover:bg-black/40 transition-all duration-300 rounded-lg flex items-end p-3">
                     <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                         <h3 className="font-bold text-white text-sm truncate">{pin.title}</h3>
                         <p className="text-xs text-slate-200 flex items-center gap-1">
                            <HiOutlineUser />
                            {pin.authorName}
                         </p>
                    </div>
                </div>
            </NavLink>
        </div>
    );
};

export default Pin;