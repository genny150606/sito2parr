import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ProtocolStep = ({ number, title, text, color }) => (
    <div className="protocol-card min-h-[60vh] flex items-center justify-center sticky top-24">
        <div className="glass-panel w-full max-w-4xl p-12 rounded-[3rem] shadow-2xl flex flex-col md:flex-row gap-12 items-center">
            <div className={`w-32 h-32 rounded-full flex items-center justify-center text-4xl font-bold ${color}`}>
                {number}
            </div>
            <div className="flex-1 space-y-6 text-center md:text-left">
                <h3 className="text-4xl font-bold">{title}</h3>
                <p className="text-xl text-ivory/60 leading-relaxed">{text}</p>
            </div>
        </div>
    </div>
);

export const Protocol = () => {
    const containerRef = useRef(null);

    return (
        <section id="protcollo" ref={containerRef} className="py-32 px-6">
            <div className="max-w-[1400px] mx-auto space-y-24">
                <div className="text-center space-y-4">
                    <span className="text-champagne font-mono text-sm tracking-widest">[ BOOKING_PROTOCOL ]</span>
                    <h2 className="text-5xl md:text-7xl font-bold font-playfair italic">Il Tuo Percorso.</h2>
                </div>

                <div className="space-y-4">
                    <ProtocolStep
                        number="01"
                        title="Scegli l'Esperienza"
                        text="Sfoglia il nostro menu di trattamenti esclusivi. Dal Balayage Signature alla Keratina Lux."
                        color="bg-champagne text-obsidian"
                    />
                    <ProtocolStep
                        number="02"
                        title="Sincronizza lo Slot"
                        text="Trova il momento perfetto nel nostro calendario digitale. Senza attriti, senza attese."
                        color="bg-white/10 text-ivory"
                    />
                    <ProtocolStep
                        number="03"
                        title="Protocollo di Benvenuto"
                        text="Ricevi la conferma istantanea e preparati a essere trasformata in un capolavoro."
                        color="bg-champagne/40 text-ivory"
                    />
                </div>
            </div>
        </section>
    );
};
