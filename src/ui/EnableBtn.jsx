import React from 'react';

function EnableBtn({ enabled, onToggle, loading = false, disabled = false, size = 'md', label }) {
  const isSmall = size === 'sm';
  const trackClasses = isSmall ? 'h-6 w-11' : 'h-7 w-12';
  const knobClasses  = isSmall ? 'h-4 w-4' : 'h-5 w-5';
  const knobTranslate = isSmall ? 'translate-x-5' : 'translate-x-6';
  const knobRest      = isSmall ? 'translate-x-1'  : 'translate-x-1';

  const isDisabled = disabled || loading;

  return (
    <button
      type="button"
      onClick={() => !isDisabled && onToggle?.()}
      disabled={isDisabled}
      aria-pressed={enabled}
      aria-label={label ?? (enabled ? 'Enabled — click to restrict' : 'Restricted — click to enable')}
      className={`
        relative inline-flex ${trackClasses} items-center rounded-full transition-colors
        flex-shrink-0
        ${enabled ? 'bg-sky-500' : 'bg-slate-200 dark:bg-slate-700'}
        ${isDisabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      {loading ? (
        <span
          className={`
            absolute inset-0 flex items-center justify-center
          `}
        >
          <span className={`${knobClasses} border-2 border-white border-t-transparent rounded-full animate-spin`} />
        </span>
      ) : (
        <span
          className={`
            inline-block ${knobClasses} transform rounded-full bg-white shadow transition-transform
            ${enabled ? knobTranslate : knobRest}
          `}
        />
      )}
    </button>
  );
}

export default EnableBtn;