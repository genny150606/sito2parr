import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import heroImg from '../assets/hero.png';

gsap.registerPlugin(ScrollTrigger);

export const Hero = () => {
    const containerRef = useRef(null);
    const titleRef = useRef(null);
    const badgeRef = useRef(null);
    const imgRef = useRef(null);

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            // Background Image Parallax
            gsap.fromTo(imgRef.current,
                { scale: 1.1, y: 0 },
                {
                    scale: 1,
                    y: 100,
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: "top top",
                        end: "bottom top",
                        scrub: true
                    }
                }
            );

            // Text Entrance
            const tl = gsap.timeline();
            tl.from(badgeRef.current, { y: 20, opacity: 0, duration: 1, ease: "power4.out" })
                .from(titleRef.current.children, {
                    y: 40,
                    opacity: 0,
                    stagger: 0.1,
                    duration: 1,
                    ease: "power4.out"
                }, "-=0.6")
                .from(".hero-cta", { y: 20, opacity: 0, duration: 0.8, ease: "power4.out" }, "-=0.4");
        }, containerRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            ref={containerRef}
            className="relative min-h-[100dvh] flex flex-col justify-center px-6 md:px-24 overflow-hidden pt-24"
        >
            {/* Background */}
            <div className="absolute inset-0 -z-10 bg-obsidian overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/80 to-transparent z-10" />
                <img
                    ref={imgRef}
                    src={heroImg}
                    alt="Luxury Salon Interior"
                    className="w-full h-full object-cover opacity-60"
                />
            </div>

            <div className="max-w-4xl relative z-20">
                <div ref={badgeRef} className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-[1px] bg-champagne" />
                    <span className="text-sm font-medium tracking-[0.2em] uppercase text-champagne">Napoli • Est. 2014</span>
                </div>

                <h1 ref={titleRef} className="text-6xl md:text-8xl lg:text-[10rem] font-bold leading-[0.9] mb-8">
                    <span className="block italic font-playfair text-ivory">L'Arte</span>
                    <span className="block text-champagne ml-12 md:ml-32">Della Bellezza</span>
                </h1>

                <p className="text-lg md:text-xl text-ivory/60 max-w-xl mb-12 leading-relaxed">
                    Sperimenta il lusso dell'hairstyling nel cuore di Napoli.
                    Specialisti in <span className="text-ivory font-semibold">BlondeMe</span>,
                    colorazioni signature e trattamenti spa esclusivi.
                </p>

                <div className="hero-cta flex flex-wrap gap-6">
                    <a href="#prenota" className="btn-magnetic bg-champagne text-obsidian px-10 py-5 text-lg font-semibold shadow-2xl shadow-champagne/20">
                        Prenota il tuo appuntamento
                    </a>
                    <a href="#servizi" className="btn-magnetic border border-white/20 text-ivory px-10 py-5 text-lg flex items-center gap-3">
                        I nostri servizi
                        <div className="w-8 h-[1px] bg-white/40" />
                    </a>
                </div>
            </div>

            {/* Stats Floating */}
            <div className="absolute bottom-12 right-6 md:right-24 flex gap-12 text-ivory/40">
                <div className="flex flex-col">
                    <span className="text-4xl font-playfair text-ivory">10+</span>
                    <span className="text-[10px] uppercase tracking-widest mt-1">Anni di Arte</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-4xl font-playfair text-ivory">4.9</span>
                    <span className="text-[10px] uppercase tracking-widest mt-1">Google Rating</span>
                </div>
            </div>
        </section>
    );
};
