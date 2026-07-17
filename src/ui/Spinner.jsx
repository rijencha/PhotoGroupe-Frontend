import React from 'react';

const Spinner = ({ size = 40, className = '', color = 'sky' }) => {
  const lines = Array.from({ length: 12 });

  const colorMap = {
    sky:    'bg-sky-500 dark:bg-sky-400',
    slate:  'bg-slate-500 dark:bg-slate-300',
    white:  'bg-white dark:bg-slate-100',
    red:    'bg-red-500 dark:bg-red-400',
  };

  const barColor = colorMap[color] || colorMap.sky;

  return (
    <div
      className={`relative inline-block ${className}`}
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    >
      {lines.map((_, i) => (
        <div
          key={i}
          className={`absolute rounded-full ${barColor}`}
          style={{
            width: size * 0.08,
            height: size * 0.24,
            left: '50%',
            top: '10%',
            transformOrigin: `50% ${size * 0.4}px`,
            transform: `translateX(-50%) rotate(${i * 30}deg)`,
            animation: 'spinner-fade 1s linear infinite',
            animationDelay: `${-1 + i * (1 / 12)}s`,
          }}
        />
      ))}
    </div>
  );
};

export default Spinner;