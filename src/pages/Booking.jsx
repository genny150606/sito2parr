import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, User, Clock, CheckCircle, ChevronRight, ChevronLeft, MapPin, Phone, Mail, AlertCircle } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import Flatpickr from 'react-flatpickr';
import 'flatpickr/dist/themes/dark.css';
import { Italian } from 'flatpickr/dist/l10n/it.js';
import toast from 'react-hot-toast';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const ALL_TIME_SLOTS = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00',
    '17:30', '18:00', '18:30', '19:00'
];

export const Booking = () => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [services, setServices] = useState([]);
    const [staff, setStaff] = useState([]);
    const [bookedTimes, setBookedTimes] = useState([]);

    const [searchParams] = useSearchParams();
    const [errors, setErrors] = useState({});

    const [bookingData, setBookingData] = useState({
        service: null,
        staff: null,
        date: '',
        time: '',
        name: '',
        phone: '',
        email: '',
        notes: '',
        gdpr_consent: false
    });

    useEffect(() => {
        const fetchData = async () => {
            const { data: sData } = await supabase.from('products_services').select('*').eq('is_active', true).order('name');
            const { data: stData } = await supabase.from('staff').select('*').eq('is_active', true).order('name');

            const fetchedServices = sData || [
                { id: 1, name: 'Taglio Couture', price: 65, duration_minutes: 60, category: 'Taglio' },
                { id: 2, name: 'Balayage Signature', price: 120, duration_minutes: 120, category: 'Colore' },
                { id: 3, name: 'Keratina Lux', price: 180, duration_minutes: 120, category: 'Trattamento' }
            ];
            const fetchedStaff = stData || [
                { id: 1, name: 'Raffaele', role: 'Master Stylist' },
                { id: 2, name: 'Genny', role: 'Colorista' },
                { id: 3, name: 'Sara', role: 'Stylist' }
            ];
            setServices(fetchedServices);
            setStaff(fetchedStaff);

            // Pre-select from query params
            const serviceId = searchParams.get('service');
            const staffId = searchParams.get('staff');
            if (serviceId) {
                const found = fetchedServices.find(s => s.id === serviceId);
                if (found) setBookingData(prev => ({ ...prev, service: found }));
            }
            if (staffId) {
                const found = fetchedStaff.find(s => s.id === staffId);
                if (found) setBookingData(prev => ({ ...prev, staff: found }));
            }
        };
        fetchData();
    }, [searchParams]);

    useEffect(() => {
        if (bookingData.staff && bookingData.date) {
            updateAvailability();
        }
    }, [bookingData.staff, bookingData.date]);

    const updateAvailability = async () => {
        const { data, error } = await supabase.rpc('get_booked_times', {
            p_date: bookingData.date,
            p_staff_id: bookingData.staff.id
        });
        if (!error && data) {
            setBookedTimes(data.map(b => b.booked_time.substring(0, 5)));
        }
    };

    const validateStep3 = () => {
        const newErrors = {};
        if (!bookingData.name || bookingData.name.trim().length < 2) newErrors.name = 'Inserisci il tuo nome (almeno 2 caratteri)';
        if (!bookingData.phone || !/^[+]?[0-9 ()-]{7,20}$/.test(bookingData.phone)) newErrors.phone = 'Inserisci un numero di telefono valido';
        if (!bookingData.email || !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(bookingData.email)) newErrors.email = 'Inserisci un indirizzo email valido';
        if (!bookingData.gdpr_consent) newErrors.gdpr = 'Devi acconsentire al trattamento dei dati';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleConfirm = async () => {
        if (!validateStep3()) return;
        setLoading(true);
        try {
            const { data, error } = await supabase.from('bookings').insert([{
                customer_name: bookingData.name.trim(),
                customer_phone: bookingData.phone.trim(),
                customer_email: bookingData.email.trim().toLowerCase(),
                service_id: bookingData.service.id,
                staff_id: bookingData.staff.id,
                booking_date: bookingData.date,
                booking_time: `${bookingData.time}:00`,
                notes: bookingData.notes?.substring(0, 500) || '',
                status: 'pending',
                gdpr_consent: true,
                gdpr_consent_date: new Date().toISOString()
            }]).select('confirmation_token').single();

            if (error) throw error;
            setStep('success');
            toast.success('Prenotazione inviata con successo!');
        } catch (err) {
            toast.error('Errore nella prenotazione. Riprova.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-obsidian pt-32 pb-20 px-6">
            <div className="max-w-[1400px] mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Progress & Sidebar */}
                    <div className="lg:col-span-1 space-y-8">
                        <div className="space-y-4">
                            <span className="text-champagne font-mono text-sm tracking-widest">[ SYSTEM_BOOKING_v2 ]</span>
                            <h1 className="text-5xl font-bold">Riserva Il Tuo <br /><span className="italic font-playfair text-ivory/40">Momento.</span></h1>
                        </div>

                        <div className="glass-panel p-8 rounded-[2rem] space-y-8">
                            <div className="flex flex-col gap-6">
                                {[1, 2, 3].map((s) => (
                                    <div key={s} className={cn(
                                        "flex items-center gap-4 transition-opacity",
                                        step < s && "opacity-30",
                                        step === s && "text-champagne"
                                    )}>
                                        <div className={cn(
                                            "w-10 h-10 rounded-full border flex items-center justify-center font-bold",
                                            step === s ? "border-champagne bg-champagne text-obsidian" : "border-white/10"
                                        )}>{s}</div>
                                        <span className="font-medium uppercase tracking-widest text-xs">
                                            {s === 1 ? 'Servizio' : s === 2 ? 'Data & Stylist' : 'Conferma'}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-8 border-t border-white/5 space-y-4">
                                <h3 className="text-sm font-bold text-champagne uppercase tracking-widest">Riepilogo</h3>
                                {bookingData.service && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-ivory/40">Servizio</span>
                                        <span>{bookingData.service.name}</span>
                                    </div>
                                )}
                                {bookingData.staff && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-ivory/40">Stylist</span>
                                        <span>{bookingData.staff.name}</span>
                                    </div>
                                )}
                                {bookingData.date && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-ivory/40">Data</span>
                                        <span>{bookingData.date}</span>
                                    </div>
                                )}
                                {bookingData.time && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-ivory/40">Ora</span>
                                        <span>{bookingData.time}</span>
                                    </div>
                                )}
                                {bookingData.service && (
                                    <div className="pt-4 border-t border-white/5 flex justify-between font-bold">
                                        <span>Totale</span>
                                        <span className="text-champagne">€{bookingData.service.price}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Main Wizard */}
                    <div className="lg:col-span-2">
                        <AnimatePresence mode="wait">
                            {step === 1 && (
                                <motion.div
                                    key="step1"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-8"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {services.map(s => (
                                            <button
                                                key={s.id}
                                                onClick={() => setBookingData({ ...bookingData, service: s })}
                                                className={cn(
                                                    "glass-panel p-6 rounded-3xl text-left transition-all hover:scale-[1.02]",
                                                    bookingData.service?.id === s.id ? "border-champagne bg-champagne/10" : "border-white/5"
                                                )}
                                            >
                                                <div className="text-xs text-champagne font-mono mb-2">{s.category}</div>
                                                <div className="text-xl font-bold mb-1">{s.name}</div>
                                                <div className="flex justify-between items-center mt-4">
                                                    <span className="font-bold text-lg">€{s.price}</span>
                                                    <span className="text-xs text-ivory/40 flex items-center gap-1">
                                                        <Clock size={12} /> {s.duration_minutes} min
                                                    </span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                    <div className="flex justify-end">
                                        <button
                                            disabled={!bookingData.service}
                                            onClick={() => setStep(2)}
                                            className="btn-magnetic bg-champagne text-obsidian px-8 py-4 rounded-full font-bold flex items-center gap-2 disabled:opacity-50"
                                        >
                                            Avanti <ChevronRight size={20} />
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 2 && (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-12"
                                >
                                    <div className="space-y-6">
                                        <h3 className="text-xl font-bold flex items-center gap-2">
                                            <User className="text-champagne" /> Scegli il tuo Stylist
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            {staff.map(st => (
                                                <button
                                                    key={st.id}
                                                    onClick={() => setBookingData({ ...bookingData, staff: st })}
                                                    className={cn(
                                                        "glass-panel p-6 rounded-2xl text-center transition-all",
                                                        bookingData.staff?.id === st.id ? "border-champagne bg-champagne/10" : "border-white/5"
                                                    )}
                                                >
                                                    <div className="text-lg font-bold">{st.name}</div>
                                                    <div className="text-xs text-ivory/40 uppercase tracking-widest">{st.role}</div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                        <div className="space-y-6">
                                            <h3 className="text-xl font-bold flex items-center gap-2">
                                                <Calendar className="text-champagne" /> Seleziona Data
                                            </h3>
                                            <Flatpickr
                                                options={{
                                                    locale: Italian,
                                                    minDate: 'today',
                                                    dateFormat: 'Y-m-d',
                                                    disable: [date => date.getDay() === 0]
                                                }}
                                                className="w-full bg-white/5 border border-white/10 p-4 rounded-xl focus:outline-none focus:border-champagne"
                                                placeholder="Clicca per scegliere"
                                                onChange={([d]) => setBookingData({ ...bookingData, date: d.toISOString().split('T')[0] })}
                                            />
                                        </div>

                                        <div className="space-y-6">
                                            <h3 className="text-xl font-bold flex items-center gap-2">
                                                <Clock className="text-champagne" /> Orari Disponibili
                                            </h3>
                                            <div className="grid grid-cols-4 gap-2">
                                                {ALL_TIME_SLOTS.map(t => {
                                                    const isBooked = bookedTimes.includes(t);
                                                    return (
                                                        <button
                                                            key={t}
                                                            disabled={isBooked}
                                                            onClick={() => setBookingData({ ...bookingData, time: t })}
                                                            className={cn(
                                                                "p-2 text-xs rounded-lg transition-all",
                                                                isBooked ? "bg-white/5 opacity-20 cursor-not-allowed" :
                                                                    bookingData.time === t ? "bg-champagne text-obsidian font-bold" : "bg-white/5 hover:bg-white/10"
                                                            )}
                                                        >
                                                            {t}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-between mt-12">
                                        <button onClick={() => setStep(1)} className="flex items-center gap-2 text-ivory/60 hover:text-champagne transition-colors">
                                            <ChevronLeft size={20} /> Indietro
                                        </button>
                                        <button
                                            disabled={!bookingData.staff || !bookingData.date || !bookingData.time}
                                            onClick={() => setStep(3)}
                                            className="btn-magnetic bg-champagne text-obsidian px-8 py-4 rounded-full font-bold flex items-center gap-2 disabled:opacity-50"
                                        >
                                            Avanti <ChevronRight size={20} />
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 3 && (
                                <motion.div
                                    key="step3"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-8"
                                >
                                    <div className="glass-panel p-8 rounded-[2rem] space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs uppercase tracking-widest text-ivory/40">Nome Completo</label>
                                                <input
                                                    type="text"
                                                    value={bookingData.name}
                                                    onChange={e => setBookingData({ ...bookingData, name: e.target.value })}
                                                    className="w-full bg-white/5 border border-white/10 p-4 rounded-xl focus:outline-none focus:border-champagne"
                                                    placeholder="Mario Rossi"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs uppercase tracking-widest text-ivory/40">Telefono</label>
                                                <input
                                                    type="tel"
                                                    value={bookingData.phone}
                                                    onChange={e => setBookingData({ ...bookingData, phone: e.target.value })}
                                                    className="w-full bg-white/5 border border-white/10 p-4 rounded-xl focus:outline-none focus:border-champagne"
                                                    placeholder="+39 333 1234567"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs uppercase tracking-widest text-ivory/40">Email</label>
                                            <input
                                                type="email"
                                                value={bookingData.email}
                                                onChange={e => setBookingData({ ...bookingData, email: e.target.value })}
                                                className="w-full bg-white/5 border border-white/10 p-4 rounded-xl focus:outline-none focus:border-champagne"
                                                placeholder="mario@esempio.com"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label htmlFor="notes" className="text-xs uppercase tracking-widest text-ivory/40">Note per lo Stylist</label>
                                            <textarea
                                                id="notes"
                                                value={bookingData.notes}
                                                onChange={e => setBookingData({ ...bookingData, notes: e.target.value })}
                                                maxLength={500}
                                                className="w-full bg-white/5 border border-white/10 p-4 rounded-xl h-32 focus:outline-none focus:border-champagne"
                                                placeholder="Preferenze o richieste particolari..."
                                            />
                                            <div className="text-right text-[10px] text-ivory/20">{(bookingData.notes || '').length}/500</div>
                                        </div>

                                        {/* GDPR Consent */}
                                        <div className="space-y-2 pt-4 border-t border-white/10">
                                            <label className="flex items-start gap-3 cursor-pointer group">
                                                <input
                                                    type="checkbox"
                                                    checked={bookingData.gdpr_consent}
                                                    onChange={e => {
                                                        setBookingData({ ...bookingData, gdpr_consent: e.target.checked });
                                                        if (e.target.checked) setErrors(prev => ({ ...prev, gdpr: undefined }));
                                                    }}
                                                    className="mt-1 w-5 h-5 accent-champagne rounded flex-shrink-0"
                                                />
                                                <span className="text-sm text-ivory/60 group-hover:text-ivory/80 transition-colors">
                                                    Acconsento al trattamento dei miei dati personali per la gestione dell'appuntamento.{' '}
                                                    <Link to="/privacy-policy" target="_blank" className="text-champagne underline hover:text-champagne/80">
                                                        Leggi l'informativa
                                                    </Link>
                                                </span>
                                            </label>
                                            {errors.gdpr && (
                                                <p className="text-red-400 text-xs flex items-center gap-1" role="alert">
                                                    <AlertCircle size={12} /> {errors.gdpr}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex justify-between mt-12">
                                        <button onClick={() => setStep(2)} className="flex items-center gap-2 text-ivory/60 hover:text-champagne transition-colors">
                                            <ChevronLeft size={20} /> Indietro
                                        </button>
                                        <button
                                            disabled={loading || !bookingData.name || !bookingData.phone || !bookingData.email || !bookingData.gdpr_consent}
                                            onClick={handleConfirm}
                                            className="btn-magnetic bg-champagne text-obsidian px-12 py-5 rounded-full font-bold flex items-center gap-3 disabled:opacity-50"
                                        >
                                            {loading ? 'Elaborazione...' : 'Conferma Prenotazione'} <CheckCircle size={22} />
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 'success' && (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="glass-panel p-16 rounded-[4rem] text-center space-y-8"
                                >
                                    <div className="w-24 h-24 bg-champagne/20 rounded-full flex items-center justify-center mx-auto">
                                        <CheckCircle size={48} className="text-champagne" />
                                    </div>
                                    <div className="space-y-4">
                                        <h2 className="text-5xl font-bold italic font-playfair">Grazie.</h2>
                                        <p className="text-xl text-ivory/60 max-w-md mx-auto">
                                            La tua richiesta è in stato di approvazione. Riceverai una conferma via email a breve.
                                        </p>
                                    </div>
                                    <a href="/" className="btn-magnetic border border-white/10 px-10 py-4 inline-block font-bold">
                                        Torna alla Home
                                    </a>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
};
