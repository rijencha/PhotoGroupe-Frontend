import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  UserCircle2,
  Camera,
  LayoutGrid,
  Megaphone,
  ShieldBan,
  Palette,
  SettingsIcon,
} from 'lucide-react';

const NAV_ITEMS = [
  { key: 'account', label: 'Account', icon: UserCircle2, path: '/settings/account' },
  { key: 'upgrade', label: 'Upgrade to Photographer', icon: Camera, path: '/settings/upgrade' },
  { key: 'manage-content', label: 'Manage Content', icon: LayoutGrid, path: '/settings/manage-content' },
  { key: 'promotion', label: 'Promotion', icon: Megaphone, path: '/settings/promotion' },
  { key: 'restrict', label: 'Restrict', icon: ShieldBan, path: '/settings/restrict' },
  { key: 'color-theme', label: 'Color Theme', icon: Palette, path: '/settings/color-theme' },
];

function SettingSidebar() {
  return (
    <aside className="sticky top-16 w-full max-w-[260px] shrink-0 h-[calc(100vh-4rem)] overflow-y-auto scrollbar-hide border-r border-neutral-200 bg-white dark:bg-black dark:border-slate-800">
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-2">
            <SettingsIcon size={30} />
            <h2 className="text-3xl font-semibold tracking-tight text-neutral-700 dark:text-slate-100">
            Settings
            </h2>
        </div>
        <p className="mt-3 text-sm text-neutral-500">
          Manage your account and preferences
        </p>
      </div>

      <nav className="px-3 pb-6">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ key, label, icon: Icon, path }) => (
            <li key={key}>
              <NavLink
                to={path}
                className={({ isActive }) =>
                  [
                    'group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors',
                    isActive
                      ? 'bg-neutral-100 text-neutral-600 font-medium'
                      : 'text-neutral-700 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:text-black',
                  ].join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={18}
                      strokeWidth={2}
                      className={isActive ? 'text-sky-600' : 'text-neutral-400 group-hover:text-neutral-600'}
                    />
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

export default SettingSidebar;