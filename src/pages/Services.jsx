import React from 'react';
import { motion } from 'framer-motion';
import { Scissors, Palette, Sparkles, Wind } from 'lucide-react';

const serviceCategories = [
    {
        title: "Signature Color",
        icon: <Palette className="text-champagne" />,
        services: [
            { name: "Balayage Signature", price: "da €120", duration: "120 min" },
            { name: "Sfumature Luxe", price: "da €90", duration: "90 min" },
            { name: "Tonificazioni", price: "€45", duration: "45 min" }
        ]
    },
    {
        title: "Couture Cut",
        icon: <Scissors className="text-champagne" />,
        services: [
            { name: "Taglio Stilistico", price: "€65", duration: "60 min" },
            { name: "Trimming & Shape", price: "€40", duration: "30 min" },
            { name: "Cambio Look Totale", price: "€80", duration: "90 min" }
        ]
    },
    {
        title: "Bio Treatments",
        icon: <Sparkles className="text-champagne" />,
        services: [
            { name: "Keratina Organica", price: "da €180", duration: "180 min" },
            { name: "Deep Repair Therapy", price: "€55", duration: "45 min" },
            { name: "Detox Scalp", price: "€35", duration: "30 min" }
        ]
    }
];

export const Services = () => (
    <div className="min-h-screen bg-obsidian pt-32 pb-20 px-6">
        <div className="max-w-[1200px] mx-auto space-y-20">
            <header className="text-center space-y-4">
                <span className="text-champagne font-mono tracking-widest">[ MENU_SERVIZI_v2 ]</span>
                <h1 className="text-6xl font-bold font-playfair italic">L'Arte della <span className="text-ivory/40">Bellezza.</span></h1>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {serviceCategories.map((cat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-panel p-8 rounded-[2rem] space-y-8 h-full flex flex-col"
                    >
                        <div className="flex items-center gap-4">
                            {cat.icon}
                            <h2 className="text-2xl font-bold uppercase tracking-tighter">{cat.title}</h2>
                        </div>
                        <div className="space-y-6 flex-grow">
                            {cat.services.map((s, j) => (
                                <div key={j} className="flex justify-between items-baseline border-b border-white/5 pb-4 last:border-0">
                                    <div className="space-y-1">
                                        <div className="font-medium text-ivory">{s.name}</div>
                                        <div className="text-xs text-ivory/30 uppercase tracking-widest">{s.duration}</div>
                                    </div>
                                    <div className="text-champagne font-bold">{s.price}</div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="text-center pt-12">
                <a href="/prenotazioni" className="btn-magnetic bg-champagne text-obsidian px-12 py-5 rounded-full font-bold text-lg inline-block">
                    Prenota il tuo Trattamento
                </a>
            </div>
        </div>
    </div>
);
