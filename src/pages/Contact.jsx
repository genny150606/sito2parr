import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Instagram, Facebook } from 'lucide-react';

export const Contact = () => (
    <div className="min-h-screen bg-obsidian pt-32 pb-20 px-6">
        <div className="max-w-[1200px] mx-auto space-y-20">
            <header className="text-center space-y-4">
                <span className="text-champagne font-mono tracking-widest">[ CONTACT_PROTOCOL ]</span>
                <h1 className="text-6xl font-bold font-playfair italic">Vieni a <span className="text-ivory/40">Trovarci.</span></h1>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    className="glass-panel p-10 rounded-[3rem] space-y-10"
                >
                    <div className="space-y-6">
                        <h2 className="text-3xl font-bold">Informazioni</h2>
                        <div className="space-y-4">
                            <div className="flex gap-4 items-start">
                                <div className="p-3 bg-white/5 rounded-2xl text-champagne"><MapPin size={24} /></div>
                                <div>
                                    <div className="font-bold">Indirizzo</div>
                                    <div className="text-ivory/60">Via Napoli 123, 80100 Napoli (NA)</div>
                                </div>
                            </div>
                            <div className="flex gap-4 items-start">
                                <div className="p-3 bg-white/5 rounded-2xl text-champagne"><Phone size={24} /></div>
                                <div>
                                    <div className="font-bold">Telefono</div>
                                    <div className="text-ivory/60">+39 081 123 4567</div>
                                </div>
                            </div>
                            <div className="flex gap-4 items-start">
                                <div className="p-3 bg-white/5 rounded-2xl text-champagne"><Mail size={24} /></div>
                                <div>
                                    <div className="font-bold">Email</div>
                                    <div className="text-ivory/60">info@hairlovenapoli.it</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <h2 className="text-3xl font-bold">Social</h2>
                        <div className="flex gap-4">
                            <a href="#" className="p-4 bg-white/5 rounded-2xl hover:bg-champagne hover:text-obsidian transition-all"><Instagram /></a>
                            <a href="#" className="p-4 bg-white/5 rounded-2xl hover:bg-champagne hover:text-obsidian transition-all"><Facebook /></a>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    className="rounded-[3rem] overflow-hidden grayscale contrast-125 border border-white/10"
                >
                    <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d48263.4005892558!2d14.2201888!3d40.8517746!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x133b084534f9a04f%3A0xe5a3c6181b83d97c!2sNapoli%20NA!5e0!3m2!1sit!2sit!4v1710000000000!5m2!1sit!2sit"
                        width="100%"
                        height="100%"
                        style={{ border: 0, minHeight: '500px' }}
                        allowFullScreen=""
                        loading="lazy"
                    ></iframe>
                </motion.div>
            </div>
        </div>
    </div>
);
