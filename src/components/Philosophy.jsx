import React from 'react';
import stylistImg from '../assets/stylist.png';

export const Philosophy = () => {
    return (
        <section className="section bg-ivory text-obsidian py-32 rounded-[4rem] mx-4 relative overflow-hidden">
            <div className="max-w-[1400px] mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
                    <div className="relative group overflow-hidden rounded-[3rem]">
                        <img
                            src={stylistImg}
                            alt="Master Stylist at Work"
                            className="w-full h-[600px] object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/40 to-transparent" />
                    </div>

                    <div className="space-y-12">
                        <div className="space-y-4">
                            <span className="text-champagne font-mono text-sm tracking-widest">[ MANIFESTO_CORE ]</span>
                            <h2 className="text-5xl md:text-7xl font-bold leading-tight font-playfair">
                                La Bellezza <br />
                                <span className="italic text-slate">È Un Dovere.</span>
                            </h2>
                        </div>

                        <p className="text-xl leading-relaxed text-slate/80 font-medium">
                            "Hair Love non è solo un salone, è un tempio dedicato all'individualità.
                            Dal 2014, trasformiamo ogni seduta in un'opera d'arte,
                            unendo la tecnica suprema alla cura meticolosa dell'anima."
                        </p>

                        <div className="pt-8 border-t border-slate/10 flex items-center gap-6">
                            <div className="w-20 h-20 rounded-full bg-slate flex items-center justify-center font-playfair text-ivory text-3xl font-bold">RV</div>
                            <div>
                                <h4 className="text-2xl font-bold">Raffaele Vaccaro</h4>
                                <p className="text-sm uppercase tracking-widest text-slate/40">Founder • Master Stylist</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
