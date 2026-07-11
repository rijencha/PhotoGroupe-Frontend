import React from 'react';
import { HiSun, HiMoon, HiDesktopComputer } from 'react-icons/hi';
import { useTheme } from '../../context/ThemeContext';

const OPTIONS = [
  { key: 'light',  label: 'Light',  desc: 'Bright background, dark text', icon: HiSun },
  { key: 'dark',   label: 'Dark',   desc: 'Dark background, light text',  icon: HiMoon },
];

function ColorTheme() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="w-full">
      <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">
        Appearance
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        Choose how PhotoGroupe looks on your device.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {OPTIONS.map(({ key, label, desc, icon: Icon }) => {
          const active = theme === key;
          return (
            <button
              key={key}
              onClick={() => setTheme(key)}
              className={`
                flex flex-col items-start gap-3 rounded-2xl border p-5 text-left
                transition-all
                ${active
                  ? 'border-sky-400 bg-sky-50 dark:bg-black dark:border-sky-500 ring-1 ring-sky-300 dark:ring-sky-600'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-black hover:border-slate-300 dark:hover:border-slate-600'}
              `}
            >
              <div className={`
                flex h-11 w-11 items-center justify-center rounded-xl
                ${active
                  ? 'bg-sky-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}
              `}>
                <Icon className="w-5 h-5" />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {label}
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  {desc}
                </p>
              </div>

              {active && (
                <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 mt-1">
                  ✓ Currently active
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Quick toggle switch, alternative to the cards above */}
      <div className="mt-8 flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-black p-4">
        <div>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Dark mode
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Quickly switch between light and dark
          </p>
        </div>

        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label="Toggle dark mode"
          className={`
            relative inline-flex h-7 w-12 items-center rounded-full transition-colors
            ${theme === 'dark' ? 'bg-sky-500' : 'bg-slate-200'}
          `}
        >
          <span
            className={`
              inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform
              ${theme === 'dark' ? 'translate-x-6' : 'translate-x-1'}
            `}
          />
        </button>
      </div>
    </div>
  );
}

export default ColorTheme;