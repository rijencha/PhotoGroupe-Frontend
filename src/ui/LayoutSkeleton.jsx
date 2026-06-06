import { useState, useEffect } from 'react';

const SIDEBAR_OPEN_WIDTH   = 200;
const SIDEBAR_CLOSED_WIDTH = 72;

// Matches the shimmer used across the skeleton
const shimmerClass = `
  @keyframes shimmer {
    0%   { background-position: -600px 0; }
    100% { background-position:  600px 0; }
  }
  .sk-shimmer {
    background: linear-gradient(
      90deg,
      #f0f0f0 25%,
      #e0e0e0 50%,
      #f0f0f0 75%
    );
    background-size: 600px 100%;
    animation: shimmer 1.6s infinite linear;
    border-radius: 6px;
  }
  .dark .sk-shimmer {
    background: linear-gradient(
      90deg,
      #1e293b 25%,
      #334155 50%,
      #1e293b 75%
    );
    background-size: 600px 100%;
  }
`;

// Reusable bone
const Bone = ({ className = '', style = {} }) => (
  <div className={`sk-shimmer ${className}`} style={style} />
);

// ── Sidebar skeleton ──────────────────────────────────────────────────────────
const SidebarSkeleton = ({ sidebarOpen }) => {
  const width = sidebarOpen ? SIDEBAR_OPEN_WIDTH : SIDEBAR_CLOSED_WIDTH;

  return (
    <aside
      className="fixed left-0 z-30 bg-white border-r border-slate-200 overflow-hidden flex flex-col gap-3 p-3"
      style={{
        top: 57,                             // matches a typical header height
        height: 'calc(100vh - 57px)',
        width,
        transition: 'width 380ms cubic-bezier(0.4,0,0.2,1)',
      }}
    >
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className="flex items-center gap-3">
          <Bone style={{ width: 22, height: 22, borderRadius: 5, flexShrink: 0 }} />
          {sidebarOpen && (
            <Bone style={{ flex: 1, height: 13, width: `${50 + i * 8}%` }} />
          )}
        </div>
      ))}

      <div style={{ flex: 1 }} />

      {/* User profile row */}
      <div className="flex items-center gap-2">
        <Bone style={{ width: 28, height: 28, borderRadius: '50%', flexShrink: 0 }} />
        {sidebarOpen && (
          <div className="flex flex-col gap-1" style={{ flex: 1 }}>
            <Bone style={{ height: 11, width: '90%' }} />
            <Bone style={{ height: 10, width: '60%' }} />
          </div>
        )}
      </div>
    </aside>
  );
};

// ── Header skeleton ───────────────────────────────────────────────────────────
const HeaderSkeleton = () => (
  <header className="sticky top-0 z-40 bg-white border-b border-slate-200 flex items-center gap-3 px-5 py-3">
    <Bone style={{ width: 32, height: 32, borderRadius: '50%' }} />
    <Bone style={{ width: 100, height: 14 }} />
    <div style={{ flex: 1 }} />
    <Bone style={{ width: 180, height: 30, borderRadius: 20 }} />
    <Bone style={{ width: 32, height: 32, borderRadius: '50%' }} />
  </header>
);

// ── Pin card skeleton ─────────────────────────────────────────────────────────
const PinSkeleton = ({ imageHeight }) => (
  <div className="flex flex-col gap-2">
    <Bone style={{ height: imageHeight, borderRadius: 10 }} />
    <Bone style={{ height: 12 }} />
    <Bone style={{ height: 11, width: '65%' }} />
  </div>
);

// ── Main content skeleton ─────────────────────────────────────────────────────
const ContentSkeleton = () => {
  // Vary image heights to mimic a masonry/pin layout
  const heights = [170, 130, 200, 150, 120, 180, 160, 140];

  return (
    <div className="flex flex-col gap-5 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
      {/* Page title */}
      <div className="flex items-center gap-3">
        <Bone style={{ width: 160, height: 22, borderRadius: 8 }} />
        <Bone style={{ width: 70,  height: 20, borderRadius: 12 }} />
      </div>

      {/* Pin grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
          gap: 14,
        }}
      >
        {heights.map((h, i) => (
          <PinSkeleton key={i} imageHeight={h} />
        ))}
      </div>
    </div>
  );
};

// ── FAB skeleton ──────────────────────────────────────────────────────────────
const FABSkeleton = () => (
  <Bone
    className="fixed bottom-8 right-8 z-40"
    style={{ width: 56, height: 56, borderRadius: '50%' }}
  />
);

// ── Full layout skeleton ──────────────────────────────────────────────────────
const LayoutSkeleton = ({ sidebarOpen = true }) => {
  const sidebarWidth  = sidebarOpen ? SIDEBAR_OPEN_WIDTH : SIDEBAR_CLOSED_WIDTH;
  const contentMargin = sidebarWidth;

  return (
    <>
      {/* Inject shimmer keyframes once */}
      <style>{shimmerClass}</style>

      <div className="flex flex-col min-h-screen bg-slate-50">
        <HeaderSkeleton />

        <div className="flex flex-grow relative">
          <SidebarSkeleton sidebarOpen={sidebarOpen} />

          <main
            className="flex-grow min-w-0 flex flex-col"
            style={{
              marginLeft: contentMargin,
              transition: 'margin-left 380ms cubic-bezier(0.4,0,0.2,1)',
            }}
          >
            <ContentSkeleton />
          </main>
        </div>

        <FABSkeleton />
      </div>
    </>
  );
};

export default LayoutSkeleton;