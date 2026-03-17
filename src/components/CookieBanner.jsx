import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

export const CookieBanner = () => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem('cookieConsent');
        if (!consent) {
            setVisible(true);
        }
    }, []);

    const handleAccept = (type) => {
        localStorage.setItem(
            'cookieConsent',
            JSON.stringify({ type, date: new Date().toISOString() })
        );
        setVisible(false);
    };

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="fixed bottom-6 left-6 z-[9998] max-w-md"
                >
                    <div className="glass-panel rounded-2xl p-6 space-y-4 shadow-2xl">
                        <div className="flex items-start gap-3">
                            <Shield size={20} className="text-champagne mt-0.5 flex-shrink-0" />
                            <p className="text-sm text-ivory/70 leading-relaxed">
                                Usiamo cookie tecnici necessari e, previo tuo consenso, cookie analitici
                                per migliorare la tua esperienza. Consulta la nostra{' '}
                                <Link to="/privacy-policy" className="text-champagne underline hover:text-champagne/80">
                                    Privacy Policy
                                </Link>.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => handleAccept('all')}
                                className="flex-1 bg-champagne text-obsidian py-2.5 px-4 rounded-xl text-sm font-bold hover:scale-105 transition-transform"
                            >
                                Accetta tutto
                            </button>
                            <button
                                onClick={() => handleAccept('essential')}
                                className="flex-1 bg-white/10 text-ivory py-2.5 px-4 rounded-xl text-sm font-bold hover:bg-white/20 transition-colors"
                            >
                                Solo tecnici
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
