import { useState, useEffect, useCallback, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { HiPlus, HiPhotograph, HiCollection, HiPencilAlt, HiX } from 'react-icons/hi';

import Header from '../../components/user/Header';
import Footer from '../../components/user/Footer';
import UserSidebar from '../../components/user/UserSidebar';
import CreatePinModal from '../../components/user/pins/CreatePinsModal';
import { useAuth } from '../../context/AuthContext';
import LayoutSkeleton from '../../ui/LayoutSkeleton';
import EventCreate from '../../components/user/events/eventCreate';
import { useUnreadMessages } from '../../hooks/useUnreadMessages';
import AlbumForm from '../../components/user/pins/AlbumForm';
import { ROLES } from '../../constants/roles';
import { useBookingBadge } from '../../hooks/useBookingBadge';
import { useWorkshopBadge } from '../../hooks/useWorkshopBadge';
import { HomeRefreshProvider } from '../../context/HomeRefreshContext';

const SIDEBAR_OPEN_WIDTH   = 200;
const SIDEBAR_CLOSED_WIDTH = 72;

const useHeaderHeight = () => {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const el = document.querySelector('header');
    if (!el) return;
    const update = () => setHeight(el.offsetHeight);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return height;
};

const useScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
};

// ── Arc items config ──────────────────────────────────────────────────────────
const RADIUS = 100; // distance from FAB center to each item center
const FAB_ITEMS = [
  { id: 'pin',   icon: HiPhotograph, label: 'Pin' },
  { id: 'album', icon: HiCollection, label: 'Album' },
  { id: 'post',  icon: HiPencilAlt, label: 'Post' },
];

function getArcPos(index, total) {
  const startAngle = 180; // left
  const endAngle   = 90;  // up
  const step = total === 1 ? 0 : (startAngle - endAngle) / (total - 1);
  const angleDeg = startAngle - index * step;
  const rad = angleDeg * (Math.PI / 180);
  return {
    x: Math.cos(rad) * RADIUS,   // negative = leftward
    y: -Math.sin(rad) * RADIUS,  // negative = upward
  };
}

// ── SpeedDial ─────────────────────────────────────────────────────────────────
const SpeedDial = ({ onSelect, onOpenChange }) => {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState([]);
  const rootRef = useRef(null);

  const openDial = () => {
    setOpen(true);
    onOpenChange?.(true);
    FAB_ITEMS.forEach((_, i) => {
      setTimeout(() => setVisible((v) => [...v, i]), i * 50);
    });
  };

  const closeDial = () => {
    setOpen(false);
    onOpenChange?.(false);
    setVisible([]);
  };

  const toggle = () => (open ? closeDial() : openDial());

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) closeDial();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSelect = (id) => {
    closeDial();
    onSelect(id);
  };

  const FAB_CENTER = 28; // half of FAB size (56/2)
  return (
    <div ref={rootRef} className="fixed bottom-8 right-8 z-50" style={{ width: 56, height: 56 }}>

      {/* Arc items */}
      {FAB_ITEMS.map((item, i) => {
        const Icon = item.icon;
        const { x, y} = getArcPos(i, FAB_ITEMS.length);
        const isVisible = visible.includes(i);

        const itemBottom = FAB_CENTER - 30 - y; // 30 = half of item size (60/2)
        const itemRight  = FAB_CENTER - 30 - x; // negative x means left, so subtract
        return (
          <div key={item.id} style={{ position: 'absolute', bottom: 0, right: 0 }}>
            <button
              onClick={() => handleSelect(item.id)}
              aria-label={item.label}
               className={`
                    group
                    absolute
                    w-[60px] h-[60px]
                    rounded-full
                    flex items-center justify-center
                    cursor-pointer
                    shadow-[0_2px_8px_rgba(0,0,0,0.10)]
                    border border-slate-200
                    bg-white
                    dark:bg-neutral-950
                    transition-all duration-300
                    hover:bg-sky-400
                    ease-[cubic-bezier(0.34,1.56,0.64,1)]
                    ${isVisible ? 'opacity-100 pointer-events-auto scale-100 translate-x-0 translate-y-0' : 'opacity-0 pointer-events-none scale-50'}
                `}
                style={{
                    bottom: itemBottom,
                    right: itemRight,
                    transform: isVisible
                    ? 'translate(0,0) scale(1)'
                    : `translate(${-x * 0.3}px, ${-y * 0.3}px) scale(0.4)`,
                }}
            >
              <div className="flex flex-col items-center justify-center">
                <Icon className="h-5 w-5 text-sky-500 group-hover:text-white transition dark:text-slate-100" />
                <span className="text-[10px] text-sky-600 mt-0.5 group-hover:text-white transition dark:text-slate-100">
                    {item.label}
                </span>
              </div>
            </button>

            {/* Label tooltip */}
              <span
                className="
                    absolute
                    opacity-0
                    group-hover:opacity-100
                    transition-opacity
                    duration-200
                    pointer-events-none
                    whitespace-nowrap
                    text-xs font-medium
                    text-slate-800
                    bg-white border border-slate-200
                    rounded-lg px-2 py-1
                    shadow-sm"
                style={{right: 'calc(100% + 8px)',
                  top: '50%',
                  transform: 'translateY(-50%)',}}
              >
                {item.label}
              </span>
          </div>
        );
      })}

      {/* Main FAB */}
      <button
        onClick={toggle}
        aria-label={open ? 'Close menu' : 'Create'}
        className={`
            absolute bottom-0 right-0
            w-16 h-16
            rounded-full
            bg-sky-500
            text-white
            dark:bg-neutral-950
            flex items-center justify-center
            cursor-pointer
            z-20
            shadow-lg
            transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]
            ${open ? 'rotate-45' : 'rotate-0'}`
        }
      >
        <HiPlus className="h-6 w-6" />
      </button>
    </div>
  );
};

// ── Layout ────────────────────────────────────────────────────────────────────
const Layout = () => {
  const { pathname }    = useLocation();
  const { currentUser } = useAuth();
  const [dialOpen, setDialOpen] = useState(false);
  const headerHeight    = useHeaderHeight();
  useScrollToTop();

  const isPhotographer = currentUser?.role === ROLES.PHOTOGRAPHER;
  const { unreadCount, refreshUnreadCount } = useUnreadMessages();
  const { bookingBadge } = useBookingBadge(currentUser, isPhotographer);
  const { workshopBadge } = useWorkshopBadge(isPhotographer);

  const [sidebarOpen, setSidebarOpen]     = useState(false);
  const [pinModalOpen, setPinModalOpen]   = useState(false);
  const [albumModalOpen, setAlbumModalOpen] = useState(false);
  const [postModalOpen, setPostModalOpen] = useState(false);

  const isLoggedIn   = !!currentUser;
  // const isHomePage = pathname === '/' || pathname === '/auth';
  const isRootPath   = pathname === '/' || pathname === '/auth';
  const isLandingPage = isRootPath && !isLoggedIn;   // LandingHome / AuthForm — logged-out root
  const isMessagesPage = pathname.startsWith('/messages');
  const isSettingsPage = pathname.startsWith('/settings');
  const isFullWidthPage = isRootPath  || isMessagesPage || isSettingsPage;
  const hasSidebar   = isLoggedIn;

  useEffect(() => {
    if (isMessagesPage) refreshUnreadCount();
  }, [isMessagesPage, refreshUnreadCount]);

  // if (currentUser === null && !isHomePage) {
  //   return <LayoutSkeleton sidebarOpen={false} />;
  // }

  const handlePinCreated = useCallback(() => {
    setPinModalOpen(false);
    window.location.reload();
  }, []);

  const handleEventCreated = useCallback(() => {
    setPostModalOpen(false);
    window.location.reload();
  }, []);

  const handleFabSelect = (id) => {
    if (id === 'pin')   setPinModalOpen(true);
    if (id === 'album') setAlbumModalOpen(true);
    if (id === 'post')  setPostModalOpen(true);
  };

  const isOwnProfile =
    pathname === `/profile/${currentUser?.id}` ||
    pathname === `/profile/${currentUser?.username}`;

  const sidebarWidth  = sidebarOpen ? SIDEBAR_OPEN_WIDTH : SIDEBAR_CLOSED_WIDTH;
  const contentMargin = hasSidebar ? sidebarWidth : 0;

  return (
    <HomeRefreshProvider>
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-black">
      <Header />

      <div className="flex flex-grow relative">
        {hasSidebar && (
          <aside
            aria-label="Navigation"
            className="fixed left-0 z-30 bg-white dark:bg-black border-r border-slate-200 dark:border-black overflow-hidden"
            style={{
              top:    headerHeight,
              height: `calc(100vh - ${headerHeight}px)`,
              width:  sidebarWidth,
              transition: 'width 380ms cubic-bezier(0.4,0,0.2,1)',
            }}
          >
            <UserSidebar
              unreadMessageCount={unreadCount}
              bookingBadge={bookingBadge}
              workshopBadge={workshopBadge}
              sidebarOpen={sidebarOpen}
              onToggle={() => setSidebarOpen((prev) => !prev)}
            />
          </aside>
        )}

        <main
          className="flex-grow min-w-0 flex flex-col"
          style={{
            marginLeft: contentMargin,
            transition: 'margin-left 380ms cubic-bezier(0.4,0,0.2,1)',
            ...(isMessagesPage && {
            height: `calc(100vh - ${headerHeight}px)`,
            overflow: 'hidden',
        }),
          }}
        >
          <div className={
            isFullWidthPage
              ? isMessagesPage
                ? 'flex-grow flex flex-col min-h-0 overflow-hidden' 
                : 'flex-grow'   
                : 'flex-grow w-full mx-auto py-8 px-4 sm:px-6 lg:px-8'
          }>
            <Outlet />
          </div>
        </main>
      </div>

      {!isMessagesPage && !isLandingPage && !isSettingsPage && (
        <div
          style={{
            marginLeft: contentMargin,
            transition: 'margin-left 380ms cubic-bezier(0.4,0,0.2,1)',
          }}
        >
          <Footer />
        </div>
      )}

      {/* ── Speed dial FAB ── */}
      {isLoggedIn && !isMessagesPage && !isSettingsPage && (
        <>
          {dialOpen && (
            <div
                className="fixed inset-0 z-40 pointer-events-auto"
                style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6), rgba(0,0,0,0.2))" }}
                onClick={() => {/* SpeedDial closes itself via outside-click handler */}}
            />
            )}

            <SpeedDial onSelect={handleFabSelect} onOpenChange={setDialOpen} />

          <CreatePinModal
            isOpen={pinModalOpen}
            onClose={() => setPinModalOpen(false)}
            onPinCreated={handlePinCreated}
          />

          {/* Album creation modal */}
          {albumModalOpen && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
              onClick={() => setAlbumModalOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              >
                <AlbumForm
                  onSuccess={() => {
                    setAlbumModalOpen(false);
                    window.location.reload();
                  }}
                  onCancel={() => setAlbumModalOpen(false)}
                />
              </div>
            </div>
          )}

          {/* Post modal — wire up when ready */}
          {postModalOpen && (
            <EventCreate
              onClose={() => setPostModalOpen(false)}
              onCreated={handleEventCreated}
            />
          )}
        </>
      )}
    </div>
    </HomeRefreshProvider>
  );
};

export default Layout;