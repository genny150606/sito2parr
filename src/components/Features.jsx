import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Zap, ShieldCheck, ArrowRight } from 'lucide-react';

const CardShuffler = () => {
    const cards = [
        { id: 1, title: "Wella BlondeMe", text: "Stilisti Certificati Master Colorist.", icon: <ShieldCheck className="text-champagne" /> },
        { id: 2, title: "Balayage Art", text: "Tecniche signature per sfumature naturali.", icon: <Sparkles className="text-champagne" /> },
        { id: 3, title: "Sposa Napoli", text: "L'authority locale per il giorno più bello.", icon: <Zap className="text-champagne" /> }
    ];

    const [index, setIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setIndex((prev) => (prev + 1) % cards.length);
        }, 3000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="relative h-64 w-full max-w-sm">
            <AnimatePresence mode="wait">
                <motion.div
                    key={cards[index].id}
                    initial={{ x: 50, opacity: 0, scale: 0.9 }}
                    animate={{ x: 0, opacity: 1, scale: 1 }}
                    exit={{ x: -50, opacity: 0, scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 100, damping: 15 }}
                    className="absolute inset-0 glass-panel rounded-3xl p-8 flex flex-col justify-between"
                >
                    <div className="p-3 bg-white/5 w-fit rounded-2xl">
                        {cards[index].icon}
                    </div>
                    <div>
                        <h4 className="text-2xl font-bold mb-2">{cards[index].title}</h4>
                        <p className="text-ivory/60 text-sm">{cards[index].text}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono text-champagne">
                        <span>DIAGNOSTIC_ACTIVE</span>
                        <div className="flex gap-1">
                            {[1, 2, 3].map(i => (
                                <div key={i} className={`w-1 h-1 rounded-full ${i - 1 === index ? 'bg-champagne' : 'bg-white/20'}`} />
                            ))}
                        </div>
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export const Features = () => {
    return (
        <section id="servizi" className="section bg-obsidian py-32 overflow-hidden">
            <div className="max-w-[1400px] mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
                    <div className="space-y-12">
                        <div className="space-y-4">
                            <span className="text-champagne font-mono text-sm tracking-widest">[ SYSTEM_CAPABILITIES ]</span>
                            <h2 className="text-5xl md:text-7xl font-bold leading-tight">
                                Oltre il Semplice <br />
                                <span className="italic font-playfair text-ivory/40">Hairstyling.</span>
                            </h2>
                        </div>

                        <div className="space-y-8">
                            <div className="flex gap-6 group">
                                <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-champagne group-hover:text-obsidian transition-all duration-500">
                                    <ArrowRight size={20} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold mb-2">Protocollo BlondeMe</h3>
                                    <p className="text-ivory/60 leading-relaxed max-w-md">Utilizziamo esclusivamente biondi certificati Wella per garantire la salute del capello e una luminosità senza compromessi.</p>
                                </div>
                            </div>
                            <div className="flex gap-6 group">
                                <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-champagne group-hover:text-obsidian transition-all duration-500">
                                    <ArrowRight size={20} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold mb-2">Trattamenti Organici</h3>
                                    <p className="text-ivory/60 leading-relaxed max-w-md">L'eccellenza della chimica naturale. Prodotti biologici certificati per un'esperienza spa rigenerante.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="absolute -top-24 -left-24 w-96 h-96 bg-champagne/10 blur-[120px] rounded-full" />
                        <div className="flex flex-col gap-6 items-center">
                            <CardShuffler />
                            <div className="glass-panel w-full max-w-[400px] rounded-3xl p-6 font-mono text-[10px] space-y-2 opacity-60">
                                <div className="flex justify-between">
                                    <span>TELEMETRY_FEED_LIVE</span>
                                    <span className="text-champagne">STABLE</span>
                                </div>
                                <div className="h-[1px] bg-white/10 w-full" />
                                <p>MATCHING_PRECISION: 98.4%</p>
                                <p>COLOR_CALIBRATION: ACTIVE</p>
                                <p>HYDRATION_INDEX: OPTIMAL</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
