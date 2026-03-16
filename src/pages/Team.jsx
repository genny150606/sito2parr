import React from 'react';
import { motion } from 'framer-motion';

const team = [
    {
        name: "Raffaele",
        role: "Creative Director",
        specialty: "Balayage & Couture Cut",
        bio: "Oltre 15 anni di esperienza nell'hair design di lusso."
    },
    {
        name: "Genny",
        role: "Master Colorist",
        specialty: "Blonde Specialist",
        bio: "Certificata Wella BlondeMe, trasforma ogni colore in un capolavoro."
    },
    {
        name: "Sara",
        role: "Stylist Specialist",
        specialty: "Hairstyle & Wedding",
        bio: "Specialista in acconciature sposa e trattamenti bio."
    }
];

export const Team = () => (
    <div className="min-h-screen bg-obsidian pt-32 pb-20 px-6">
        <div className="max-w-[1200px] mx-auto space-y-20">
            <header className="text-center space-y-4">
                <span className="text-champagne font-mono tracking-widest">[ ELITE_TEAM ]</span>
                <h1 className="text-6xl font-bold font-playfair italic">Menti <span className="text-ivory/40">Creative.</span></h1>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                {team.map((member, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="group relative"
                    >
                        <div className="aspect-[3/4] rounded-[2.5rem] overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-700 bg-white/5 border border-white/10">
                            {/* In production would have images, using stylized initials/placeholder gradient */}
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-champagne/10 to-transparent">
                                <span className="text-8xl font-playfair italic text-white/5 select-none">{member.name[0]}</span>
                            </div>
                        </div>
                        <div className="mt-8 space-y-2 text-center">
                            <h3 className="text-3xl font-bold font-playfair">{member.name}</h3>
                            <div className="text-champagne text-sm uppercase tracking-widest font-bold">{member.role}</div>
                            <div className="text-ivory/40 text-xs italic">{member.specialty}</div>
                            <p className="text-ivory/60 text-sm mt-4 max-w-[250px] mx-auto">{member.bio}</p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    </div>
);
