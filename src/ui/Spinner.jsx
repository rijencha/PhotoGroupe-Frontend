import React, { useMemo } from 'react';

const Spinner = ({ size = 64, className = '', colorFrom = '#34d399', colorTo = '#2563eb' }) => {
  const uid = useMemo(() => `p-spin-${Math.random().toString(36).slice(2, 9)}`, []);

  // Geometry, in a 116x116 viewBox
  const cx = 58, cy = 42, r = 34;
  const legTop = 42, legBottom = 100, legX = 24;

  const d = `
    M ${legX} ${legBottom}
    L ${legX} ${legTop}
    A ${r} ${r} 0 1 1 ${cx + r} ${cy}
    A ${r} ${r} 0 1 1 ${legX} ${legTop}
  `;

  const legLen = legBottom - legTop;
  const circumference = 2 * Math.PI * r;
  const totalLen = legLen + circumference;

  return (
    <div
      className={`inline-block ${className}`}
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    >
      <style>{`
        @keyframes ${uid}-draw {
          0%   { stroke-dashoffset: ${totalLen}; }
          50%  { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: ${-totalLen}; }
        }
      `}</style>
      <svg viewBox="0 0 116 116" width={size} height={size} fill="none">
        <defs>
          <linearGradient id={uid} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={colorFrom} />
            <stop offset="100%" stopColor={colorTo} />
          </linearGradient>
        </defs>
        <path
          d={d}
          stroke={`url(#${uid})`}
          strokeWidth={18}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            strokeDasharray: totalLen,
            strokeDashoffset: totalLen,
            animation: `${uid}-draw 1.8s ease-in-out infinite`,
          }}
        />
      </svg>
    </div>
  );
};

export default Spinner;