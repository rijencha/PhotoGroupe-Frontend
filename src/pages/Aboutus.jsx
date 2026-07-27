import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  HiOutlineCamera,
  HiOutlineSearch,
  HiOutlineCalendar,
  HiOutlineBadgeCheck,
  HiOutlineUserGroup,
  HiOutlineShieldCheck,
  HiOutlineCollection,
  HiOutlineCreditCard,
} from 'react-icons/hi';
import AboutFooter from '../components/user/AboutFooter';
import AboutHeader from '../components/aboutus/AboutHeader';
import Footer from '../components/user/Footer';


// ─── Signature element ──────────────────────────────────────────────────────
const Aperture = ({ size = 160, petals = 9, className = '', spin = false }) => (
  <svg
    viewBox="0 0 120 120"
    width={size}
    height={size}
    className={`${className} ${spin ? 'pg-aperture-spin' : ''}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="pgApertureGrad" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#FF6B6A" />
        <stop offset="100%" stopColor="#FDB750" />
      </linearGradient>
    </defs>
    {Array.from({ length: petals }).map((_, i) => (
      <path
        key={i}
        d="M60,60 Q78,42 60,10 Q42,42 60,60 Z"
        fill="url(#pgApertureGrad)"
        opacity={0.16}
        transform={`rotate(${(360 / petals) * i} 60 60)`}
      />
    ))}
    <circle cx="60" cy="60" r="5" fill="#38BDF8" opacity="0.85" />
  </svg>
);

const FocusDivider = () => (
  <div className="flex items-center justify-center gap-4 my-2" aria-hidden="true">
    <span className="h-px flex-1 max-w-[140px] bg-slate-200" />
    <Aperture size={28} petals={7} />
    <span className="h-px flex-1 max-w-[140px] bg-slate-200" />
  </div>
);

const problemRows = [
  { elsewhere: 'A portfolio that ends at "nice shot."', here: 'A portfolio with a Book Now button attached to it.' },
  { elsewhere: 'Client requests scattered across DMs, texts, and email.', here: 'One inbox, one booking thread, one place it can\u2019t get lost.' },
  { elsewhere: 'Anyone can claim to be a professional.', here: 'Verified badges clients can actually trust.' },
  { elsewhere: 'Get paid, chase invoices, hope it clears.', here: 'Payment handled inside the platform, on the record.' },
];

const steps = [
  { icon: HiOutlineCollection, label: 'Showcase', body: 'Upload your work into pins and albums, organized the way you actually shoot — by style, by shoot, by client.' },
  { icon: HiOutlineSearch, label: 'Get discovered', body: 'Verification badges and search filters put your profile in front of people looking for exactly what you do.' },
  { icon: HiOutlineCalendar, label: 'Book & manage', body: 'Clients request a date, you accept or counter, and the whole back-and-forth stays in one thread.' },
  { icon: HiOutlineCreditCard, label: 'Get paid', body: 'Payment is collected and released through the platform — no invoice chasing after the shoot.' },
];

const roles = [
  { icon: HiOutlineCamera, title: 'Photographers', body: 'Build a verified profile, manage your availability, host workshops, and get booked without leaving the tab.' },
  { icon: HiOutlineUserGroup, title: 'Clients', body: 'Browse real portfolios, message photographers directly, and book a date knowing who you\u2019re hiring.' },
  { icon: HiOutlineShieldCheck, title: 'Trust & safety', body: 'Every verification request, report, and dispute is reviewed by a real admin before anything goes live.' },
];

const values = [
  { title: 'Trust, verified', body: 'A badge on Photogroupe means an admin actually checked. It\u2019s not a checkbox photographers tick themselves.' },
  { title: 'Craft comes first', body: 'The portfolio is the front door, not an afterthought bolted onto a booking form.' },
  { title: 'One roof', body: 'Discovery, messaging, bookings, workshops, and payment — under a single login, not five separate tools.' },
];

const AboutUs = () => {
  return (
    <div className="bg-white">
      <style>{`
        @keyframes pg-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .pg-aperture-spin { animation: pg-spin 90s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .pg-aperture-spin { animation: none; }
        }
      `}</style>

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[#0B1220] text-white">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -left-16 h-72 w-72 rounded-full bg-[#FF6B6A] opacity-[0.12] blur-3xl" />
          <div className="absolute top-10 right-[15%] h-56 w-56 rounded-full bg-[#38BDF8] opacity-[0.14] blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#FDB750] opacity-[0.10] blur-3xl" />
          <Aperture size={520} petals={11} spin className="absolute -right-32 top-1/2 -translate-y-1/2 opacity-40" />
        </div>

        <AboutHeader />

        <div className="relative max-w-4xl mx-auto px-6 sm:px-8 pt-16 pb-24 text-center">
          <span className="inline-block text-xs font-semibold tracking-widest uppercase text-[#8B93A7] mb-6" style={{ fontFamily: 'var(--font-ui)' }}>
            About Photogroupe
          </span>
          <h1 className="text-4xl sm:text-6xl leading-[1.1] text-white" style={{ fontFamily: 'var(--font-display)' }}>
            We build the business
            <br />
            <span className="italic bg-gradient-to-r from-[#FF6B6A] to-[#FDB750] bg-clip-text text-transparent">
              photographers deserve.
            </span>
          </h1>
          <p className="mt-6 text-lg text-[#C7CEDB] max-w-2xl mx-auto leading-relaxed">
            Portfolios, bookings, workshops, and payments, in one place — so the
            work of getting hired takes less time than the work itself.
          </p>
        </div>
      </section>

      {/* ── The problem ──────────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 sm:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-semibold tracking-widest uppercase text-slate-400" style={{ fontFamily: 'var(--font-ui)' }}>
            The problem
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl text-slate-800" style={{ fontFamily: 'var(--font-display)' }}>
            Great photographers still juggle five apps just to get hired.
          </h2>
          <p className="mt-4 text-slate-500 leading-relaxed">
            Social platforms are built for browsing, not booking. So the actual
            business — quotes, dates, deposits, contracts — ends up scattered
            across whatever tool happened to be open.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-100 overflow-hidden">
          <div className="grid grid-cols-2 bg-slate-50 text-xs font-semibold tracking-widest uppercase text-slate-400">
            <div className="px-6 py-3 border-r border-slate-100">Elsewhere</div>
            <div className="px-6 py-3">On Photogroupe</div>
          </div>
          {problemRows.map((row, i) => (
            <div key={i} className={`grid grid-cols-2 ${i !== 0 ? 'border-t border-slate-100' : ''}`}>
              <div className="px-6 py-5 border-r border-slate-100 text-sm text-slate-400">{row.elsewhere}</div>
              <div className="px-6 py-5 text-sm text-slate-700 font-medium">{row.here}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6 sm:px-8">
        <FocusDivider />
      </div>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 sm:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-semibold tracking-widest uppercase text-slate-400" style={{ fontFamily: 'var(--font-ui)' }}>
            How it works
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl text-slate-800" style={{ fontFamily: 'var(--font-display)' }}>
            From portfolio to paid, in order.
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={step.label} className="relative">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B6A] to-[#FDB750]" style={{ fontFamily: 'var(--font-ui)' }}>
                    0{i + 1}
                  </span>
                  <span className="h-px flex-1 bg-slate-100" />
                </div>
                <div className="h-10 w-10 rounded-xl bg-sky-50 flex items-center justify-center mb-3">
                  <Icon className="h-5 w-5 text-sky-500" />
                </div>
                <h3 className="text-sm font-semibold text-slate-800 mb-1.5">{step.label}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{step.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Built for everyone in the frame ─────────────────────────────── */}
      <section className="bg-slate-50 py-20">
        <div className="max-w-5xl mx-auto px-6 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold tracking-widest uppercase text-slate-400" style={{ fontFamily: 'var(--font-ui)' }}>
              Who it's for
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl text-slate-800" style={{ fontFamily: 'var(--font-display)' }}>
              Built for everyone in the frame.
            </h2>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {roles.map((role) => {
              const Icon = role.icon;
              return (
                <div key={role.title} className="bg-white rounded-2xl border border-slate-100 p-6">
                  <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#FF6B6A]/10 to-[#FDB750]/10 flex items-center justify-center mb-4">
                    <Icon className="h-5 w-5 text-[#FF6B6A]" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-800 mb-1.5">{role.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{role.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── What we stand for ───────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 sm:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-semibold tracking-widest uppercase text-slate-400" style={{ fontFamily: 'var(--font-ui)' }}>
            What we stand for
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl text-slate-800" style={{ fontFamily: 'var(--font-display)' }}>
            A few things we won't compromise on.
          </h2>
        </div>

        <div className="grid sm:grid-cols-3 gap-8">
          {values.map((value) => (
            <div key={value.title}>
              <HiOutlineBadgeCheck className="h-6 w-6 text-[#FDB750] mb-3" />
              <h3 className="text-base font-semibold text-slate-800 mb-1.5">{value.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{value.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Closing CTA ──────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[#0B1220] text-white">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <Aperture size={420} petals={9} className="opacity-30" />
          </div>
        </div>
        <div className="relative max-w-2xl mx-auto px-6 sm:px-8 py-24 text-center">
          <h2 className="text-3xl sm:text-4xl leading-tight text-white" style={{ fontFamily: 'var(--font-display)' }}>
            Ready to see who's{' '}
            <span className="italic bg-gradient-to-r from-[#FF6B6A] to-[#FDB750] bg-clip-text text-transparent">
              behind the lens?
            </span>
          </h2>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <NavLink to="/lists" className="w-full sm:w-auto px-6 py-3 rounded-full bg-white text-slate-800 text-sm font-semibold hover:bg-slate-100 transition">
              Find a photographer
            </NavLink>
            <NavLink to="/auth" className="w-full sm:w-auto px-6 py-3 rounded-full border border-white/20 text-white text-sm font-semibold hover:bg-white/10 transition">
              Join as a photographer
            </NavLink>
          </div>
        </div>
      </section>

      <AboutFooter />
    </div>
  );
};

export default AboutUs;