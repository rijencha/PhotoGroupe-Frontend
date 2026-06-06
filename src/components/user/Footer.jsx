import React from 'react';
import { NavLink } from 'react-router-dom';
import { HiOutlinePhotograph } from 'react-icons/hi';
import { FaTwitter, FaInstagram, FaFacebookF } from 'react-icons/fa';
import logo from '../../assets/PhotoGroupe Logo.png'; // ← your logo image

const Footer = () => {
    const socialLinks = [
        { href: '#', 'aria-label': 'Facebook', icon: FaFacebookF },
        { href: '#', 'aria-label': 'Instagram', icon: FaInstagram },
        { href: '#', 'aria-label': 'Twitter', icon: FaTwitter },
    ];

    return (
        <footer className="bg-slate-800 text-slate-300">
            <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                <div className="flex justify-center mb-8">
                    <NavLink to="/" className="flex items-center gap-2 text-2xl font-bold text-white">
                        <img src={logo} alt="PhotoGroupe" className="h-10 w-10 object-contain" />
                        <span>PhotoGroupe</span>
                    </NavLink>
                </div>

                <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-8" aria-label="Footer">
                    <NavLink to="/about" className="text-sm hover:text-sky-400 transition-colors">About</NavLink>
                    <NavLink to="/terms" className="text-sm hover:text-sky-400 transition-colors">Terms of Service</NavLink>
                    <NavLink to="/privacy" className="text-sm hover:text-sky-400 transition-colors">Privacy Policy</NavLink>
                    <NavLink to="/contact" className="text-sm hover:text-sky-400 transition-colors">Contact</NavLink>
                </nav>

                <div className="flex justify-center space-x-6 mb-8">
                    {socialLinks.map((link) => (
                        <a key={link['aria-label']} href={link.href} className="text-slate-400 hover:text-sky-400">
                            <span className="sr-only">{link['aria-label']}</span>
                            <link.icon className="h-5 w-5" />
                        </a>
                    ))}
                </div>

                <p className="text-center text-sm text-slate-500">
                    &copy; {new Date().getFullYear()} PhotoGroupe. All rights reserved.
                </p>
            </div>
        </footer>
    );
};

export default Footer;