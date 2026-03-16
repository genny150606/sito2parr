import React from 'react';
import { Hero } from '../components/Hero';
import { Features } from '../components/Features';
import { Philosophy } from '../components/Philosophy';
import { Protocol } from '../components/Protocol';
import { motion } from 'framer-motion';

export const Home = () => {
    return (
        <main>
            <Hero />
            <Features />
            <Philosophy />
            <Protocol />

            {/* Final CTA */}
            <section id="prenota" className="py-32 px-6 text-center bg-obsidian relative overflow-hidden">
                <div className="absolute inset-0 bg-champagne/5 blur-[120px] rounded-full scale-150" />
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="max-w-4xl mx-auto space-y-12 relative z-10"
                >
                    <h2 className="text-6xl md:text-8xl font-bold leading-tight">
                        Pronti Per La <br />
                        <span className="shimmer-text">Trasformazione?</span>
                    </h2>
                    <p className="text-xl text-ivory/60 max-w-2xl mx-auto">
                        Prenota ora il tuo appuntamento. Il lusso dell'hairstyling ti aspetta a Napoli.
                    </p>
                    <a href="/prenotazioni" className="btn-magnetic bg-champagne text-obsidian px-16 py-6 text-2xl inline-block font-bold shadow-2xl shadow-champagne/30 hover:scale-105 active:scale-95">
                        Prenota il tuo Slot
                    </a>
                </motion.div>
            </section>
        </main>
    );
};
