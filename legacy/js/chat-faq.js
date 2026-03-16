// js/chat-faq.js — FAQ database locale
const FAQ_DATABASE = [
    {
        id: 'orari',
        keywords: ['orari', 'aperto', 'chiuso', 'quando', 'ore', 'aprite', 'chiudete', 'domenica', 'lunedì', 'sabato'],
        category: 'info',
        response: 'Siamo aperti dal **martedì al sabato** (08:30-19:30) e il **lunedì** dalle 09:00 alle 19:30. La domenica siamo chiusi. Per prenotare: <a href="prenotazioni.html" style="color:var(--chat-accent);text-decoration:underline;">clicca qui</a> o scrivici su WhatsApp.'
    },
    {
        id: 'indirizzo',
        keywords: ['dove', 'indirizzo', 'trovate', 'napoli', 'come arrivare', 'parcheggio', 'ubicazione', 'via', 'zona'],
        category: 'info',
        response: 'Ci trovi in **Via S. Eligio, 36** — zona Piazza Mercato, Napoli (80133). Per il percorso: <a href="https://maps.google.com/?q=Via+S.+Eligio+36+Napoli" target="_blank" style="color:var(--chat-accent);text-decoration:underline;">Google Maps</a>.'
    },
    {
        id: 'prezzo_taglio',
        keywords: ['taglio', 'quanto costa taglio', 'prezzo taglio', 'costo taglio'],
        category: 'prezzi',
        response: 'Il **Taglio Couture** parte da €65 e include una consulenza personalizzata sulla tua morfologia del viso. Dura circa 45 minuti. <a href="prenotazioni.html?service=taglio" style="color:var(--chat-accent);text-decoration:underline;">Prenota ora</a>.'
    },
    {
        id: 'balayage',
        keywords: ['balayage', 'biondo', 'schiariture', 'mèches', 'highlights', 'colpi di sole'],
        category: 'servizi',
        response: 'Il nostro **Balayage Signature** parte da €120 e richiede circa 2h30. Siamo specialisti nella tecnica BlondeMe per risultati naturali e luminosi. Vuoi prenotare una consulenza gratuita?'
    },
    {
        id: 'keratina',
        keywords: ['keratina', 'liscio', 'lisciatura', 'frizz', 'crespo', 'disciplinante'],
        category: 'servizi',
        response: 'La **Keratina Lux** parte da €180, dura circa 3 ore e il risultato persiste per 3-5 mesi. Utilizziamo prodotti certificati BlondeMe. Ti consigliamo una consulenza preliminare per valutare i tuoi capelli.'
    },
    {
        id: 'sposa',
        keywords: ['sposa', 'matrimonio', 'wedding', 'acconciatura sposa', 'cerimonia', 'nuziale'],
        category: 'servizi',
        response: 'Siamo specialisti in **acconciature sposa** e cerimonie. Offriamo una consulenza dedicata (gratuita) per definire lo stile perfetto. Ti consigliamo di prenotare con 2-3 mesi di anticipo. Scrivici su WhatsApp per un appuntamento.'
    },
    {
        id: 'prenotazione',
        keywords: ['prenotare', 'prenotazione', 'appuntamento', 'slot', 'disponibile', 'libro', 'fissare'],
        category: 'booking',
        response: 'Puoi prenotare direttamente online ➜',
        isBookingIntent: true
    },
    {
        id: 'contatti',
        keywords: ['telefono', 'numero', 'chiamare', 'whatsapp', 'email', 'contatto', 'contattare'],
        category: 'info',
        response: 'Puoi contattarci al **+39 393 244 2655** (anche WhatsApp) oppure via email a info@hairloveparrucchieri.it. Siamo disponibili durante gli orari di apertura.'
    },
    {
        id: 'prodotti',
        keywords: ['prodotti', 'biologici', 'naturali', 'wella', 'blondeme', 'marca', 'ingredienti', 'cruelty'],
        category: 'info',
        response: 'Utilizziamo esclusivamente prodotti **Wella** e **BlondeMe**, con linee biologiche certificate per la colorazione organica. Nessun prodotto testato su animali. Per allergie specifiche, comunicacelo.'
    },
    {
        id: 'parcheggio',
        keywords: ['parcheggio', 'macchina', 'auto', 'bus', 'metro', 'trasporti'],
        category: 'info',
        response: 'La zona di Piazza Mercato è servita dalle linee ANM. Il parcheggio in strada è disponibile nelle vie limitrofe. Usa <a href="https://maps.google.com/?q=Via+S.+Eligio+36+Napoli" target="_blank" style="color:var(--chat-accent);text-decoration:underline;">Google Maps</a>.'
    },
];

// Fuzzy FAQ Matcher — L1
function findFAQ(userMessage) {
    const msg = userMessage.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    let bestMatch = null;
    let bestScore = 0;

    for (const faq of FAQ_DATABASE) {
        let score = 0;
        for (const keyword of faq.keywords) {
            if (msg.includes(keyword.toLowerCase())) {
                // Peso maggiore per match su keyword più lunghe (più specifiche)
                score += keyword.length > 6 ? 3 : keyword.length > 3 ? 2 : 1;
            }
        }
        if (score > bestScore) {
            bestScore = score;
            bestMatch = faq;
        }
    }

    // Soglia minima di confidenza: score ≥ 2
    return bestScore >= 2 ? bestMatch : null;
}

// Booking Intent Detector — L2
const BOOKING_KEYWORDS = [
    'prenotare', 'prenoto', 'prenotazione', 'appuntamento', 'disponibile',
    'libro', 'fissare', 'quando posso venire', 'posso venire', 'slot',
    'mi faccio', 'voglio fare', 'vorrei fare', 'mi prenoto'
];

const SERVICE_KEYWORDS = {
    taglio: ['taglio', 'capelli', 'trim'],
    balayage: ['balayage', 'biondo', 'schiariture', 'mèches'],
    keratina: ['keratina', 'liscio', 'lisciatura'],
    colore: ['colore', 'tinta', 'colorazione'],
    sposa: ['sposa', 'matrimonio', 'wedding', 'cerimonia'],
    styling: ['styling', 'piega', 'evento', 'festa'],
    spa: ['spa', 'trattamento', 'maschera', 'cura'],
};

function detectBookingIntent(msg) {
    const lower = msg.toLowerCase();
    const hasBookingKeyword = BOOKING_KEYWORDS.some(k => lower.includes(k));
    if (!hasBookingKeyword) return null;

    // Rilevare il servizio menzionato
    let detectedService = null;
    for (const [service, keywords] of Object.entries(SERVICE_KEYWORDS)) {
        if (keywords.some(k => lower.includes(k))) {
            detectedService = service;
            break;
        }
    }

    return { hasIntent: true, service: detectedService };
}

// Booking Card Renderer
function renderBookingCard(service = null) {
    const serviceParam = service ? `?service=${service}` : '';

    // Per il frontend mockiamo i prossimi slot disponibili based on time
    const now = new Date();
    const getSlot = (addDays, hour, min) => {
        const d = new Date(now);
        d.setDate(d.getDate() + addDays);
        const dayName = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'][d.getDay()];
        return `${dayName} ${hour}:${min}`;
    };

    const slots = [
        getSlot(1, '10', '00'),
        getSlot(1, '14', '30'),
        getSlot(2, '11', '00')
    ].filter(s => !s.startsWith('Dom')).slice(0, 3);

    const slotsHtml = slots.map(s => `<span class='slot-badge'>${s}</span>`).join('');

    return `
    <div class='chat-booking-card'>
      <div class='booking-card-header'>
        <span class='booking-card-icon'>📅</span>
        <div>
          <strong>Prenota il tuo appuntamento</strong>
          <p>Online in meno di 2 minuti</p>
        </div>
      </div>
      <div class='booking-card-slots'>
        ${slotsHtml}
      </div>
      <a href='prenotazioni.html${serviceParam}' class='booking-card-cta'>
        Scegli il tuo orario &rarr;
      </a>
      <a href='https://wa.me/393932442655' target='_blank' class='booking-card-wa'>
        Oppure scrivi su WhatsApp
      </a>
    </div>
  `;
}
