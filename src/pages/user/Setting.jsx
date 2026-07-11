import React from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { HiArrowLeft } from 'react-icons/hi';
import SettingSidebar from '../../components/setting/SettingSidebar';
import Footer from '../../components/user/Footer';
import { IoSettingsOutline } from 'react-icons/io5';

function Setting() {
  const { pathname } = useLocation();
  const isIndex = pathname === '/settings' || pathname === '/settings/';

  return (
    <div className="flex h-full min-h-0">
      {/* Sidebar: full-width on mobile only when no section is selected yet, always visible on lg+ */}
      <div className={`${isIndex ? 'flex w-full' : 'hidden'} lg:flex lg:w-auto`}>
        <SettingSidebar />
      </div>

      {/* Content: hidden on mobile until a section is picked, always visible on lg+ */}
      <main
        className={`${isIndex ? 'hidden' : 'flex'} lg:flex flex-1 h-full min-h-0 overflow-y-auto
                    scrollbar-hide flex-col bg-slate-50 dark:bg-black`}
      >
        {isIndex ? (
          // Desktop only (mobile never reaches this — main is hidden until a section is picked)
          <div className="flex-1 flex items-center justify-center text-center">
            <div>
              <IoSettingsOutline className="mx-auto h-50 w-50 text-sky-400 dark:text-slate-700 mb-3" />
              <p className="text-sm text-sky-400 dark:text-slate-500">
                Select a setting from the list to get started
              </p>
            </div>
          </div>
        ) : (
          <div className="flex-1 w-full mx-auto py-8 px-4 sm:px-6 lg:px-8">
            {/* Back to the settings list — mobile only, desktop always has the sidebar visible */}
            <Link
              to="/settings"
              className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600
                         dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 transition-colors lg:hidden"
            >
              <HiArrowLeft className="h-4 w-4" />
              Settings
            </Link>

            <Outlet />
          </div>
        )}
        <Footer />
      </main>
    </div>
  );
}

export default Setting;