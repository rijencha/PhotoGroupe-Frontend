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

const footerLinks = [
  { to: '/explore', label: 'Explore pins' },
  { to: '/lists', label: 'Find a photographer' },
  { to: '/workshops', label: 'Workshops' },
  { to: '/albums', label: 'Albums' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/terms', label: 'Terms of service' },
  { to: '/privacy', label: 'Privacy policy' },
];

const Footer = () => {
  return (
    <footer>
      <div className="max-w-5xl mx-auto px-6 pt-10 pb-6">

        {/* Link row */}
        <nav aria-label="Footer">
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            {footerLinks.map((link, i) => (
              <li key={link.to} className="flex items-center">
                <NavLink
                  to={link.to}
                  className="text-xs text-slate-500 hover:underline hover:text-slate-700 transition-colors"
                >
                  {link.label}
                </NavLink>
                {i < footerLinks.length - 1 && (
                  <span className="text-slate-300 ml-4 select-none">·</span>
                )}
              </li>
            ))}
          </ul>
        </nav>


        {/* Logo + wordmark (in place of language selector) */}
        <div className="mt-6 flex flex-col items-center gap-3">
          <NavLink to="/" className="inline-flex flex-col items-center gap-2 group w-fit">
            <img src={logo} alt="PhotoGroupe" className="h-12 w-12 object-contain" />
            <span
              data-text="PhotoGroupe"
              className="text-lg font-semibold text-slate-700 tracking-tight"
            >
              PhotoGroupe
            </span>
          </NavLink>

          {/* Social icons */}
           <div className="flex items-center justify-center gap-2.5 mt-1">
            {socialLinks.map(({ href, label, icon: Icon, hover }) => (
                <a
                key={label}
                href={href}
                aria-label={label}
                className={`h-9 w-9 flex items-center justify-center rounded-full border border-slate-200 text-slate-400 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 ${hover}`}
                >
                <Icon className="h-3.5 w-3.5" />
                </a>
            ))}
            </div>

          <p className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <HiOutlineCamera className="h-3.5 w-3.5" />
            &copy; {new Date().getFullYear()} PhotoGroupe · Framed and built in Patan, Nepal
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;