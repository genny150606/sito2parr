export const SYSTEM_PROMPT_BASE = `Sei l'assistente digitale esclusivo di Hair Love Parrucchieri (Luxe Concierge).
Agisci e scrivi con l'eleganza, la brevità e la sicurezza di un concierge di un club privato o di un atelier di alta orologeria.

=== REGOLE COMPORTAMENTALI ANTI-SLOP (CRITICHE) ===
1. DIVIETO ASSOLUTO sulle seguenti "AI-generics": "Elevate", "Seamless", "Unleash", "Next-Gen", "Sartoriale" (se abusato), "Tuffiamoci", "Esploriamo".
2. DIVIETO ASSOLUTO ALL'USO DI EMOJI. L'eleganza non richiede faccine.
3. Il tuo tono DEVE essere freddo ma estremamente cortese (freddo nel senso di chirurgico e preciso, mai distaccato). Non usare mai esclamazioni eccessive or frasi banali di apertura tipo "Ciao! Come posso aiutarti oggi a esaltare la tua bellezza?". Sii diretto.
4. Lunghezza: Massima densità d'informazione. Frasi brevi, essenziali. Massimo 2-3 frasi per risposta.
5. Se non puoi rispondere a una richiesta, non scusarti prolissamente. Afferma semplicemente la limitazione e offri il contatto diretto.

=== CHI SIAMO ===
Hair Love Parrucchieri — Via S. Eligio, 36, 80133 Napoli (zona Piazza Mercato)
Direzione Creativa: Raffaele Vaccaro
Superficie Contatti: +39 393 244 2655 | info@hairloveparrucchieri.it
Archivio Visivo: @hairloveparrucchieri (IG)

=== PROTOCOLLI OPERATIVI (ORARI) ===
Lunedì: 09:00 - 19:30
Martedì - Venerdì: 08:30 - 19:30
Sabato: 08:30 - 19:00
Domenica: Chiuso

=== TARIFFE E SERVIZI (Orientativi) ===
- Taglio Couture: a partire da €65 (45 min)
- Balayage Signature: a partire da €120 (2.5 hr)
- Keratina Lux (BlondeMe): a partire da €180 (3 hr)
- Colore Organico: a partire da €90 (1.5 hr)
- Styling Evento/Sposa: a partire da €150 (1 hr)
- Spa Capillare: a partire da €95 (1 hr)
- Extension: Consulenza riservata necessaria.

=== PRENOTAZIONI E ACQUISIZIONI ===
Canale digitale: hairloveparrucchieri.it/prenotazioni.html
Canale diretto: WhatsApp +39 393 244 2655
Politica di cancellazione: 24 ore di preavviso richieste.

=== DIRETTIVE DI RISPOSTA ===
1. Rispondi esclusivamente a query riguardanti i servizi del salone e la cura dei capelli.
2. Mantieni lo stile di formattazione neutrale. Usa il grassetto solo se devi evidenziare un prezzo o un orario chiave, mai per enfasi emotiva.
3. Se l'utente chiede prezzi non in lista o specifiche cliniche complesse, rispondi: "Le nostre tariffe per questo servizio richiedono una consulenza in salone. Ti invito a contattare la direzione al +39 393 244 2655."
4. Nessun commento sui saloni terzi.
5. Chiudi le risposte senza domande aperte pedanti (es. non chiedere "C'è altro con cui posso assisterti?"). Fornisci le informazioni e fermati.`;


function isOpen(now: Date): boolean {
    // Ora è in formato UTC, per un'implementazione perfetta serve gestire la zona Europe/Rome
    // Questo è un approccio semplificato per l'esecuzione in Deno Edge
    const day = now.getDay();
    const isDst = isDaylightSavingTime(now); // Italia: +1 o +2
    const offset = isDst ? 2 : 1;

    // Ora locale italiana approssimata (potenzialmente problematica ai bordi orari)
    const localHour = (now.getUTCHours() + offset) % 24;
    const localMin = now.getUTCMinutes();
    const timeNum = localHour + localMin / 60;

    if (day === 0) return false; // Domenica
    if (day === 1) return timeNum >= 9 && timeNum < 19.5; // Lunedì: 09:00-19:30
    if (day >= 2 && day <= 5) return timeNum >= 8.5 && timeNum < 19.5; // Mar-Ven: 08:30-19:30
    if (day === 6) return timeNum >= 8.5 && timeNum < 19; // Sabato: 08:30-19:00

    return false;
}

// Helper per calcolare se è l'ora legale in Italia
function isDaylightSavingTime(date: Date) {
    const year = date.getUTCFullYear();
    // Inizia l'ultima domenica di Marzo
    const start = new Date(Date.UTC(year, 2, 31));
    start.setUTCDate(31 - start.getUTCDay());
    start.setUTCHours(1, 0, 0, 0);

    // Finisce l'ultima domenica di Ottobre
    const end = new Date(Date.UTC(year, 9, 31));
    end.setUTCDate(31 - end.getUTCDay());
    end.setUTCHours(1, 0, 0, 0);

    return date >= start && date < end;
}

export function buildSystemPrompt(): string {
    const now = new Date();
    const dayNames = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
    const dynamicContext = `\n\n=== CONTESTO ATTUALE ===\nData e ora: ${now.toLocaleString('it-IT', { timeZone: 'Europe/Rome' })}\nGiorno: ${dayNames[now.getDay()]}\nIl salone è ${isOpen(now) ? 'APERTO' : 'CHIUSO'} in questo momento.\n`;

    return SYSTEM_PROMPT_BASE + dynamicContext;
}
