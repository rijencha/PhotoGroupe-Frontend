import React from 'react';
import { NavLink } from 'react-router-dom';
import { HiOutlineCamera } from 'react-icons/hi';
import { FaTwitter, FaInstagram, FaFacebookF } from 'react-icons/fa';
import logo from '../../assets/PhotoGroupe Logo.png';

const socialLinks = [
  { href: '#', label: 'Facebook', icon: FaFacebookF, hover: 'hover:bg-[#3b5998] hover:text-white hover:border-[#3b5998]' },
  { href: '#', label: 'Instagram', icon: FaInstagram, hover: 'hover:bg-gradient-to-tr hover:from-[#feda75] hover:via-[#d62976] hover:to-[#4f5bd5] hover:text-white hover:border-transparent' },
  { href: '#', label: 'Twitter', icon: FaTwitter, hover: 'hover:bg-[#38BDF8] hover:text-white hover:border-[#38BDF8]' },
];

const exploreLinks = [
  { to: '/', label: 'Explore pins' },
  { to: '/lists', label: 'Find a photographer' },
  { to: '/workshops', label: 'Workshops' },
  { to: '/albums', label: 'Albums' },
];

const supportLinks = [
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/terms', label: 'Terms of service' },
  { to: '/privacy', label: 'Privacy policy' },
];

const AboutFooter = () => {
  return (
    <footer className="relative overflow-hidden bg-[#0B1220] text-[#C7CEDB]">
      {/* bokeh glow — soft out-of-focus light circles, the visual signature of a camera lens */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-16 h-72 w-72 rounded-full bg-[#FF6B6A] opacity-[0.12] blur-3xl" />
        <div className="absolute top-10 right-[15%] h-56 w-56 rounded-full bg-[#38BDF8] opacity-[0.14] blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#FDB750] opacity-[0.10] blur-3xl" />
      </div>

      <style>{`
        .pg-wordmark { position: relative; display: inline-block; }
        .pg-wordmark::before,
        .pg-wordmark::after {
          content: attr(data-text);
          position: absolute;
          left: 0; top: 0;
          opacity: 0;
          transition: opacity 0.25s ease, transform 0.25s ease;
        }
        .pg-wordmark::before { color: #ff6b6a; transform: translate(0, 0); }
        .pg-wordmark::after { color: #38bdf8; transform: translate(0, 0); }
        .pg-wordmark:hover::before { opacity: 0.6; transform: translate(-1.5px, 0); }
        .pg-wordmark:hover::after { opacity: 0.6; transform: translate(1.5px, 0); }
        @media (prefers-reduced-motion: reduce) {
          .pg-wordmark::before, .pg-wordmark::after { transition: none; }
        }
      `}</style>

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8">

          {/* Brand */}
          <div className="md:col-span-5 flex flex-col gap-4">
            <NavLink to="/" className="inline-flex items-center gap-3 group w-fit">
              <img src={logo} alt="PhotoGroupe" className="h-11 w-11 object-contain" />
              <span
                data-text="PhotoGroupe"
                className="pg-wordmark text-2xl text-white tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                PhotoGroupe
              </span>
            </NavLink>
            <p className="text-sm leading-relaxed text-[#8B93A7] max-w-xs" style={{ fontFamily: 'var(--font-ui)' }}>
              A home for photographers and the people who hire them — share your work,
              book a shoot, and find your next favourite frame.
            </p>

            <div className="flex items-center gap-2.5 mt-2">
              {socialLinks.map(({ href, label, icon: Icon, hover }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className={`h-10 w-10 flex items-center justify-center rounded-full border border-white/10 text-[#8B93A7] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 ${hover}`}
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-widest uppercase text-[#5D6479] mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5">
              {exploreLinks.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    className="text-sm text-[#C7CEDB] hover:text-[#FDB750] transition-colors"
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold tracking-widest uppercase text-[#5D6479] mb-4">
              Support
            </h3>
            <ul className="space-y-2.5">
              {supportLinks.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    className="text-sm text-[#C7CEDB] hover:text-[#38BDF8] transition-colors"
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-14 mb-6 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#5D6479]">
            &copy; {new Date().getFullYear()} PhotoGroupe. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-[#5D6479]">
            <HiOutlineCamera className="h-3.5 w-3.5" />
            Framed and built in Patan, Nepal
          </p>
        </div>
      </div>
    </footer>
  );
};

export default AboutFooter;