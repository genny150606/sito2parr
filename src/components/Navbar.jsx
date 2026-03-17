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
            setIsScrolled(window.scrollY > 80);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navItems = [
        { name: 'Servizi', path: '/servizi' },
        { name: 'Team', path: '/team' },
        { name: 'Protocollo', path: '/#protocollo' },
        { name: 'Contatti', path: '/contatti' }
    ];

    const isActive = (path) => {
        if (path.startsWith('/#')) return location.pathname === '/' && location.hash === path.slice(1);
        return location.pathname === path;
    };

    return (
        <nav className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none" role="navigation" aria-label="Menu principale">
            <motion.div
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className={cn(
                    "flex items-center gap-8 px-6 py-3 rounded-full transition-all duration-300 pointer-events-auto",
                    isScrolled ? "glass-panel py-2" : "bg-transparent"
                )}
            >
                <Link to="/" className="flex items-center gap-2" aria-label="Hair Love - Home">
                    <div className="w-8 h-8 bg-champagne rounded-full flex items-center justify-center font-playfair text-obsidian font-bold">H</div>
                    <span className="font-playfair font-bold text-xl tracking-tight hidden sm:block">Hair Love</span>
                </Link>

                <div className="hidden md:flex items-center gap-6">
                    {navItems.map((item) => (
                        <Link
                            key={item.name}
                            to={item.path}
                            className={cn(
                                "text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne rounded-md px-1",
                                isActive(item.path) ? "text-champagne font-bold" : "hover:text-champagne"
                            )}
                            aria-current={isActive(item.path) ? 'page' : undefined}
                        >
                            {item.name}
                        </Link>
                    ))}
                </div>

                <Link
                    to="/prenotazioni"
                    className="btn-magnetic bg-champagne text-obsidian text-sm flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                    <Calendar size={16} />
                    <span className="hidden sm:inline">Prenota Ora</span>
                </Link>

                <button
                    className="md:hidden p-2 text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne rounded-lg"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    aria-expanded={isMobileMenuOpen}
                    aria-label={isMobileMenuOpen ? 'Chiudi menu' : 'Apri menu'}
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
                            {navItems.map((item) => (
                                <Link
                                    key={item.name}
                                    to={item.path}
                                    className={cn(
                                        "block text-2xl font-playfair transition-colors",
                                        isActive(item.path) ? "text-champagne font-bold" : "hover:text-champagne"
                                    )}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    aria-current={isActive(item.path) ? 'page' : undefined}
                                >
                                    {item.name}
                                </Link>
                            ))}
                            <hr className="border-white/10" />
                            <Link
                                to="/prenotazioni"
                                className="w-full btn-magnetic bg-champagne text-obsidian flex items-center justify-center gap-2 py-4"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                <Calendar size={20} />
                                Prenota Ora
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};
