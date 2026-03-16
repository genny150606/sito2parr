import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const location = useLocation();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const isHome = location.pathname === '/';

    const navItems = [
        { name: 'Servizi', path: '/servizi' },
        { name: 'Team', path: '/team' },
        { name: 'Protocollo', path: '/#protocollo' },
        { name: 'Contatti', path: '/contatti' }
    ];

    return (
        <nav className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
            <motion.div
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className={cn(
                    "flex items-center gap-8 px-6 py-3 rounded-full transition-all duration-500 pointer-events-auto",
                    isScrolled ? "glass-panel py-2" : "bg-transparent"
                )}
            >
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-champagne rounded-full flex items-center justify-center font-playfair text-obsidian font-bold">H</div>
                    <span className="font-playfair font-bold text-xl tracking-tight hidden sm:block">Hair Love</span>
                </div>

                <div className="hidden md:flex items-center gap-6">
                    {navItems.map((item) => (
                        item.path.startsWith('#') ? (
                            <a
                                key={item.name}
                                href={item.path}
                                className="text-sm font-medium hover:text-champagne transition-colors"
                            >
                                {item.name}
                            </a>
                        ) : (
                            <Link
                                key={item.name}
                                to={item.path}
                                className="text-sm font-medium hover:text-champagne transition-colors"
                            >
                                {item.name}
                            </Link>
                        )
                    ))}
                </div>

                <Link
                    to="/prenotazioni"
                    className="btn-magnetic bg-champagne text-obsidian text-sm flex items-center gap-2"
                >
                    <Calendar size={16} />
                    <span className="hidden sm:inline">Prenota Ora</span>
                </Link>

                <button
                    className="md:hidden p-2 text-ivory"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    {isMobileMenuOpen ? <X /> : <Menu />}
                </button>
            </motion.div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="fixed inset-0 top-24 px-4 pointer-events-none flex flex-col items-center"
                    >
                        <div className="glass-panel w-full max-w-sm rounded-[2rem] p-8 space-y-6 pointer-events-auto">
                            {['Servizi', 'Team', 'Protocollo', 'Contatti'].map((item) => (
                                <a
                                    key={item}
                                    href={`#${item.toLowerCase()}`}
                                    className="block text-2xl font-playfair hover:text-champagne transition-colors"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    {item}
                                </a>
                            ))}
                            <hr className="border-white/10" />
                            <button className="w-full btn-magnetic bg-champagne text-obsidian flex items-center justify-center gap-2 py-4">
                                <Calendar size={20} />
                                Prenota Ora
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};
