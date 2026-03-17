import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Mail, Clock, Database, Trash2 } from 'lucide-react';

export const PrivacyPolicy = () => (
    <div className="min-h-screen bg-obsidian pt-32 pb-20 px-6">
        <div className="max-w-[800px] mx-auto space-y-12">
            <header className="text-center space-y-4">
                <span className="text-champagne font-mono tracking-widest text-sm">[ PRIVACY_POLICY ]</span>
                <h1 className="text-5xl md:text-6xl font-bold font-playfair italic">
                    Informativa sulla <span className="text-ivory/40">Privacy.</span>
                </h1>
                <p className="text-ivory/40 text-sm">Ultimo aggiornamento: Marzo 2026</p>
            </header>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel rounded-[2rem] p-8 md:p-12 space-y-10 text-ivory/80 leading-relaxed"
            >
                {/* Titolare */}
                <section className="space-y-3">
                    <h2 className="text-2xl font-bold text-ivory flex items-center gap-3">
                        <Shield size={22} className="text-champagne" /> Titolare del Trattamento
                    </h2>
                    <p>
                        <strong className="text-ivory">Hair Love Parrucchieri</strong><br />
                        Via Napoli 123, 80100 Napoli (NA)<br />
                        Email: <a href="mailto:info@hairlovenapoli.it" className="text-champagne hover:underline">info@hairlovenapoli.it</a><br />
                        Tel: +39 081 XXXXXXX
                    </p>
                </section>

                {/* Dati raccolti */}
                <section className="space-y-3">
                    <h2 className="text-2xl font-bold text-ivory flex items-center gap-3">
                        <Database size={22} className="text-champagne" /> Dati Raccolti
                    </h2>
                    <p>Raccogliamo i seguenti dati personali durante la prenotazione di un appuntamento:</p>
                    <ul className="list-disc list-inside space-y-1 pl-2">
                        <li><strong className="text-ivory">Nome e cognome</strong> — per identificarti durante l'appuntamento</li>
                        <li><strong className="text-ivory">Indirizzo email</strong> — per inviarti conferme e promemoria</li>
                        <li><strong className="text-ivory">Numero di telefono</strong> — per contattarti in caso di variazioni</li>
                        <li><strong className="text-ivory">Note opzionali</strong> — per personalizzare il servizio</li>
                    </ul>
                    <p className="mt-4">
                        Se acconsenti ai cookie analitici, raccogliamo dati anonimi sulla navigazione
                        tramite strumenti privacy-first (es. Plausible Analytics) che non utilizzano
                        cookie di profilazione e sono conformi al GDPR senza necessità di consenso.
                    </p>
                </section>

                {/* Finalità */}
                <section className="space-y-3">
                    <h2 className="text-2xl font-bold text-ivory flex items-center gap-3">
                        <Mail size={22} className="text-champagne" /> Finalità del Trattamento
                    </h2>
                    <ul className="list-disc list-inside space-y-1 pl-2">
                        <li>Gestione e conferma degli appuntamenti</li>
                        <li>Invio di email di conferma e promemoria</li>
                        <li>Comunicazioni relative al servizio prenotato</li>
                        <li>Analisi statistica anonimizzata per migliorare il servizio</li>
                    </ul>
                    <p className="mt-2">
                        <strong className="text-ivory">Base giuridica:</strong> consenso esplicito dell'interessato
                        (art. 6, par. 1, lett. a del Regolamento UE 2016/679 — GDPR).
                    </p>
                </section>

                {/* Conservazione */}
                <section className="space-y-3">
                    <h2 className="text-2xl font-bold text-ivory flex items-center gap-3">
                        <Clock size={22} className="text-champagne" /> Conservazione dei Dati
                    </h2>
                    <p>
                        I dati di prenotazione vengono conservati per un massimo di <strong className="text-ivory">24 mesi</strong> dalla
                        data dell'appuntamento, dopodiché vengono eliminati automaticamente dal sistema.
                    </p>
                </section>

                {/* Diritti */}
                <section className="space-y-3">
                    <h2 className="text-2xl font-bold text-ivory flex items-center gap-3">
                        <Trash2 size={22} className="text-champagne" /> I Tuoi Diritti
                    </h2>
                    <p>Ai sensi degli artt. 15-22 del GDPR, hai diritto a:</p>
                    <ul className="list-disc list-inside space-y-1 pl-2">
                        <li><strong className="text-ivory">Accesso</strong> — ottenere conferma e copia dei tuoi dati</li>
                        <li><strong className="text-ivory">Rettifica</strong> — correggere dati inesatti o incompleti</li>
                        <li><strong className="text-ivory">Cancellazione</strong> — richiedere l'eliminazione dei tuoi dati ("diritto all'oblio")</li>
                        <li><strong className="text-ivory">Portabilità</strong> — ricevere i dati in formato strutturato</li>
                        <li><strong className="text-ivory">Opposizione</strong> — opporti al trattamento in qualsiasi momento</li>
                    </ul>
                    <p className="mt-2">
                        Per esercitare i tuoi diritti, scrivi a{' '}
                        <a href="mailto:info@hairlovenapoli.it" className="text-champagne hover:underline">info@hairlovenapoli.it</a>.
                    </p>
                </section>

                {/* Terze parti */}
                <section className="space-y-3">
                    <h2 className="text-2xl font-bold text-ivory">Fornitori Terzi (Sub-responsabili)</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-ivory/40 border-b border-white/10">
                                    <th className="pb-2 text-left font-bold">Fornitore</th>
                                    <th className="pb-2 text-left font-bold">Servizio</th>
                                    <th className="pb-2 text-left font-bold">Sede</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                <tr>
                                    <td className="py-3">Supabase Inc.</td>
                                    <td className="py-3">Database & Autenticazione</td>
                                    <td className="py-3">USA (SCCs)</td>
                                </tr>
                                <tr>
                                    <td className="py-3">Resend / Brevo</td>
                                    <td className="py-3">Email transazionali</td>
                                    <td className="py-3">USA / Francia</td>
                                </tr>
                                <tr>
                                    <td className="py-3">Plausible Analytics</td>
                                    <td className="py-3">Analytics (privacy-first)</td>
                                    <td className="py-3">EU</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Contatti */}
                <section className="pt-6 border-t border-white/10 text-center text-sm text-ivory/40">
                    <p>
                        Per qualsiasi domanda sulla privacy, contattaci a{' '}
                        <a href="mailto:info@hairlovenapoli.it" className="text-champagne hover:underline">info@hairlovenapoli.it</a>
                    </p>
                </section>
            </motion.div>
        </div>
    </div>
);
