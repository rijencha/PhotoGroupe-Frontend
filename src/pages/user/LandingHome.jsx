import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  HiOutlineChatAlt2,
  HiOutlineShieldCheck,
  HiOutlineSparkles,
  HiArrowRight,
} from 'react-icons/hi';
import AboutFooter from '../../components/user/AboutFooter';

// ── Placeholder content — swap for real pin/photographer data later ────────

const HERO_COLUMNS = [
  [12, 34, 56, 78, 91],
  [23, 45, 67, 89, 101],
  [34, 56, 78, 90, 112],
  [45, 67, 89, 100, 123],
];

const CATEGORIES = [
  'For You', 'Lifestyle', 'Technology', 'Cars', 'Foods',
  'Arts and Craft', 'Black & White', 'Wildlife', 'Anime', 'Wedding', 'Travel',
];

const STEPS = [
  {
    n: '01',
    title: 'Discover & save',
    body: "Browse pins from working photographers, sorted to what you're actually into — not a generic feed.",
  },
  {
    n: '02',
    title: 'Message & book',
    body: 'Chat directly, negotiate a package, and lock in a date — no phone tag, no guesswork on price.',
  },
  {
    n: '03',
    title: 'Shoot, then pay',
    body: 'Payment sits in escrow until the shoot is done and you confirm. Photographers get paid, you get your photos.',
  },
];

const SPOTLIGHT = [
  { name: 'Anish Shrestha', focus: 'Weddings · Kathmandu', img: 'https://i.pravatar.cc/200?img=12', cover: 'https://picsum.photos/seed/pg-a/500/600' },
  { name: 'Roshani Gurung', focus: 'Portraits · Pokhara', img: 'https://i.pravatar.cc/200?img=32', cover: 'https://picsum.photos/seed/pg-b/500/600' },
  { name: 'Bikash Rai', focus: 'Events · Lalitpur', img: 'https://i.pravatar.cc/200?img=51', cover: 'https://picsum.photos/seed/pg-c/500/600' },
];

// ── Small building blocks ───────────────────────────────────────────────────

const ViewfinderCard = ({ src, className = '' }) => (
  <div className={`group relative overflow-hidden rounded-2xl bg-[#131B2E] ${className}`}>
    <img
      src={src}
      alt=""
      loading="lazy"
      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
    />
    {/* Viewfinder corner brackets */}
    {['-top-0 -left-0 border-t-2 border-l-2 rounded-tl-lg',
      '-top-0 -right-0 border-t-2 border-r-2 rounded-tr-lg',
      '-bottom-0 -left-0 border-b-2 border-l-2 rounded-bl-lg',
      '-bottom-0 -right-0 border-b-2 border-r-2 rounded-br-lg'].map((pos, i) => (
      <span
        key={i}
        className={`pg-bracket absolute h-5 w-5 m-2 border-[#FDB750]/0 transition-all duration-300 ${pos}`}
      />
    ))}
  </div>
);

const MasonryColumn = ({ seeds, duration, reverse }) => {
  const doubled = [...seeds, ...seeds];
  return (
    <div className="relative h-full overflow-hidden">
      <div
        className="pg-marquee flex flex-col gap-3"
        style={{
          animationDuration: `${duration}s`,
          animationDirection: reverse ? 'reverse' : 'normal',
        }}
      >
        {doubled.map((seed, i) => (
          <ViewfinderCard
            key={i}
            src={`https://picsum.photos/seed/pg${seed}/400/${520 + (seed % 3) * 60}`}
            className="w-full shrink-0"
          />
        ))}
      </div>
    </div>
  );
};

// ── Main ─────────────────────────────────────────────────────────────────────

function LandingHome() {
  return (
    <div className="bg-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');

        .pg-display { font-family: 'Bricolage Grotesque', sans-serif; }
        .pg-body { font-family: 'Inter', sans-serif; }

        @keyframes pg-scroll {
          from { transform: translateY(0); }
          to   { transform: translateY(-50%); }
        }
        .pg-marquee {
          animation-name: pg-scroll;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        .pg-marquee-wrap:hover .pg-marquee { animation-play-state: paused; }

        .group:hover .pg-bracket { border-color: #FDB750; }

        @media (prefers-reduced-motion: reduce) {
          .pg-marquee { animation: none !important; }
        }
      `}</style>

      {/* ── HERO — dark studio backdrop ──────────────────────────────────── */}
      <section className="relative bg-[#0B1220] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-16 lg:py-10 grid lg:grid-cols-2 gap-12 items-center">

          {/* Copy */}
          <div className="relative z-10">
            <span className="pg-body inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-widest uppercase text-[#FDB750] mb-5">
              <HiOutlineSparkles className="h-3.5 w-3.5" />
              Now booking across Nepal
            </span>

            <h1 className="pg-display text-[2.6rem] leading-[1.05] sm:text-5xl lg:text-[3.4rem] font-extrabold text-white tracking-tight">
              Explore ideas.<br />
              Save what<br />
              <span className="text-[#38BDF8]">speaks to you.</span>
            </h1>

            <p className="pg-body mt-6 text-base sm:text-lg text-[#8B93A7] max-w-md leading-relaxed">
              Browse thousands of real shoots to find your style — then message the
              photographer behind any pin and book with payment held safely in escrow
              until your shoot is done.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <NavLink
                to="/auth"
                state={{ signup: true }}
                className="pg-body inline-flex items-center gap-2 bg-[#38BDF8] hover:bg-[#22a8e6] text-[#0B1220] font-semibold px-6 py-3 rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Get started
                <HiArrowRight className="h-4 w-4" />
              </NavLink>
              <NavLink
                to="/explore"
                className="pg-body text-sm font-medium text-[#C7CEDB] hover:text-white px-4 py-3 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-full"
              >
                Explore without an account
              </NavLink>
            </div>

            <p className="pg-body mt-6 text-xs tracking-wide text-[#5D6479]">
              f/2.8 · 1/125 · ISO 200 — every shoot starts with a good frame.
            </p>
          </div>

          {/* Auto-scrolling contact sheet */}
          <div className="pg-marquee-wrap relative h-[520px] lg:h-[600px] grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((col) => (
              <MasonryColumn
                key={col}
                seeds={HERO_COLUMNS[col]}
                duration={28 + col * 6}
                reverse={col % 2 === 1}
              />
            ))}
            {/* fade edges */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#0B1220] to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0B1220] to-transparent" />
          </div>
        </div>
      </section>

      {/* ── CATEGORY RAIL ─────────────────────────────────────────────────── */}
      <section className="border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-5 overflow-x-auto">
          <div className="flex items-center gap-2.5 w-max">
            {CATEGORIES.map((c, i) => (
              <span
                key={c}
                className={`pg-body shrink-0 px-4 py-2 rounded-full text-sm font-medium cursor-default select-none transition-colors ${
                  i === 0
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS — contact sheet frames ─────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-20 lg:py-28">
        <h2 className="pg-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight max-w-lg">
          From inspiration to delivered gallery.
        </h2>
        <p className="pg-body mt-3 text-slate-500 max-w-md">
          Three steps, no back-and-forth over email.
        </p>

        <div className="mt-14 grid sm:grid-cols-3 gap-8">
          {STEPS.map((s) => (
            <div key={s.n} className="relative pl-0 border-t-2 border-slate-900 pt-5">
              <span className="pg-display text-xs font-bold tracking-widest text-[#38BDF8]">
                {s.n}
              </span>
              <h3 className="pg-display mt-3 text-xl font-bold text-slate-900">
                {s.title}
              </h3>
              <p className="pg-body mt-2 text-sm text-slate-500 leading-relaxed">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── TRUST STRIP ──────────────────────────────────────────────────── */}
      <section className="bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-14 grid sm:grid-cols-2 gap-8">
          <div className="flex items-start gap-4">
            <div className="shrink-0 h-11 w-11 rounded-xl bg-white ring-1 ring-slate-200 flex items-center justify-center">
              <HiOutlineShieldCheck className="h-5 w-5 text-[#38BDF8]" />
            </div>
            <div>
              <h4 className="pg-display font-bold text-slate-900">Escrow-protected payments</h4>
              <p className="pg-body text-sm text-slate-500 mt-1">
                Funds release only once you confirm the shoot is complete.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="shrink-0 h-11 w-11 rounded-xl bg-white ring-1 ring-slate-200 flex items-center justify-center">
              <HiOutlineChatAlt2 className="h-5 w-5 text-[#FDB750]" />
            </div>
            <div>
              <h4 className="pg-display font-bold text-slate-900">Negotiate in real time</h4>
              <p className="pg-body text-sm text-slate-500 mt-1">
                Send a package, counter the price, settle it — all in chat.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── PHOTOGRAPHER SPOTLIGHT ───────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-20 lg:py-28">
        <div className="flex items-end justify-between mb-10">
          <h2 className="pg-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Booked this week
          </h2>
          <NavLink
            to="/auth"
            state={{ signup: true }}
            className="pg-body hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-slate-900 hover:text-[#38BDF8] transition-colors"
          >
            See all photographers <HiArrowRight className="h-4 w-4" />
          </NavLink>
        </div>

        <div className="grid sm:grid-cols-3 gap-6">
          {SPOTLIGHT.map((p) => (
            <div key={p.name} className="group relative rounded-2xl overflow-hidden bg-slate-100">
              <img
                src={p.cover}
                alt=""
                className="h-72 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5 flex items-center gap-3">
                <img
                  src={p.img}
                  alt={p.name}
                  className="h-10 w-10 rounded-full ring-2 ring-white object-cover"
                />
                <div>
                  <p className="pg-body text-sm font-semibold text-white">{p.name}</p>
                  <p className="pg-body text-xs text-white/70">{p.focus}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA ─────────────────────────────────────────────────────── */}
      <section className="bg-[#0B1220]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-20 text-center">
          <h2 className="pg-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight max-w-2xl mx-auto">
            Your next shoot is one message away.
          </h2>
          <div className="mt-8">
            <NavLink
              to="/auth"
              state={{ signup: true }}
              className="pg-body inline-flex items-center gap-2 bg-white hover:bg-slate-100 text-[#0B1220] font-semibold px-7 py-3.5 rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
            >
              Create your free account
              <HiArrowRight className="h-4 w-4" />
            </NavLink>
          </div>
        </div>
      </section>
      <AboutFooter />
    </div>
  );
}

export default LandingHome;