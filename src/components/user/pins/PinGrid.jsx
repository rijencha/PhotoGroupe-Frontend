import React from 'react';
import Pin from './Pin';

const PinGrid = ({ pins }) => {
    if (!pins || pins.length === 0) {
        return <p className="text-center text-slate-500">No pins yet. Be the first to post!</p>;
    }

    return (
        <div className="columns-2 md:columns-3 lg:columns-4 gap-4">
            {pins.map(pin => (
                <Pin key={pin.id} pin={pin} />
            ))}
        </div>
    );
};

export default PinGrid;