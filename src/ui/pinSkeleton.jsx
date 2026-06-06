import React from 'react'

const shimmerCSS = `
  @keyframes shimmer {
    0%   { background-position: -600px 0; }
    100% { background-position:  600px 0; }
  }
  .sk {
    background: linear-gradient(90deg, #f0f4f8 25%, #e2e8f0 50%, #f0f4f8 75%);
    background-size: 600px 100%;
    animation: shimmer 1.6s infinite linear;
  }
`;

// Mirrors exactly what <Pin> renders
export const PinSkeleton = ({ height }) => (
    <div className="break-inside-avoid mb-4">
        <div
            className="sk w-full rounded-lg bg-gray-200"
            style={{ height }}
        />
    </div>
);

export const PinGridSkeleton = () => {
    const heights = [220, 160, 300, 180, 250, 140, 280, 200, 170, 310, 150, 240];
    return (
        <>
            <style>{shimmerCSS}</style>
            {/* Must match whatever columns class PinGrid uses */}
            <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-4">
                {heights.map((h, i) => (
                    <PinSkeleton key={i} height={h} />
                ))}
            </div>
        </>
    );
};
