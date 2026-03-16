document.addEventListener('DOMContentLoaded', async () => {
    const servicesGrid = document.getElementById('servicesGrid');
    const servicesGridHome = document.getElementById('servicesGridHome');

    if (!servicesGrid && !servicesGridHome) return;

    // Hardcoded fallback services (shown if Supabase doesn't respond in 3s)
    const fallbackServices = [
        { name: 'Taglio Couture', category: 'Taglio', description: 'Il taglio perfetto, personalizzato sulla tua fisionomia e il tuo stile di vita.', price: 65, duration_minutes: 45 },
        { name: 'Balayage Signature', category: 'Colore', description: 'Schiariture naturali e sfumate per un effetto sun-kissed luminoso e sofisticato.', price: 120, duration_minutes: 120 },
        { name: 'Keratina Lux', category: 'Trattamento', description: 'Trattamento lisciante alla cheratina per capelli setosi, lucidi e senza crespo.', price: 180, duration_minutes: 150 },
        { name: 'Styling Eventi', category: 'Styling', description: 'Acconciature eleganti per cerimonie, spose, e occasioni speciali.', price: 150, duration_minutes: 90 },
        { name: 'Colore Organico', category: 'Colore', description: 'Colorazione con prodotti biologici certificati per un risultato vibrante e naturale.', price: 90, duration_minutes: 90 },
        { name: 'Spa Capillare', category: 'Trattamento', description: 'Rituale rigenerante con oli essenziali per capelli riparati e rivitalizzati.', price: 95, duration_minutes: 60 }
    ];

    const renderServices = (services, targetGrid, showPrices) => {
        targetGrid.innerHTML = '';

        const getIcon = (category, name) => {
            const text = (category + " " + name).toLowerCase();
            if (text.includes('taglio')) return 'content_cut';
            if (text.includes('colore') || text.includes('balayage')) return 'palette';
            if (text.includes('keratina') || text.includes('lisciante')) return 'auto_awesome';
            if (text.includes('styling') || text.includes('event')) return 'celebration';
            if (text.includes('spa') || text.includes('trattamento')) return 'spa';
            return 'health_and_beauty';
        };

        services.forEach((service, index) => {
            const card = document.createElement('div');
            const delayClass = `delay-${(index % 4) * 100}`;
            card.className = `service-card reveal fade-up ${delayClass}`;

            if (window.scrollObserver) {
                window.scrollObserver.observe(card);
            } else {
                card.classList.add('visible');
            }

            card.innerHTML = `
                <div class="service-icon">
                    <span class="material-symbols-outlined">${getIcon(service.category, service.name)}</span>
                </div>
                <h3>${service.name}</h3>
                <span style="display:inline-block; font-size: 0.8rem; background: rgba(255,255,255,0.1); padding: 2px 8px; border-radius: 12px; margin-bottom: 1rem; color: var(--color-accent);">${service.category}</span>
                <p>${service.description || 'Trattamento esclusivo per la cura e la bellezza dei tuoi capelli.'}</p>
                ${showPrices ? `<div class="service-price">€${service.price} <small>/ ${service.duration_minutes} min</small></div>` : ''}
            `;
            targetGrid.appendChild(card);
        });
    };

    const targetGrid = servicesGrid || servicesGridHome;
    const showPrices = !!servicesGrid;

    // Race: Supabase fetch vs 3-second timeout
    try {
        let query = supabaseClient.from('products_services').select('*').order('category').order('name');

        if (servicesGridHome) {
            query = supabaseClient.from('products_services').select('*').order('category').order('name').limit(3);
        }

        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Supabase timeout')), 3000)
        );

        const { data: services, error } = await Promise.race([query, timeoutPromise]);

        if (error) throw error;

        if (services && services.length > 0) {
            renderServices(services, targetGrid, showPrices);
        } else {
            // DB returned empty — show fallback
            const subset = servicesGridHome ? fallbackServices.slice(0, 3) : fallbackServices;
            renderServices(subset, targetGrid, showPrices);
        }
    } catch (err) {
        console.warn("Supabase unavailable, showing fallback services:", err.message);
        const subset = servicesGridHome ? fallbackServices.slice(0, 3) : fallbackServices;
        renderServices(subset, targetGrid, showPrices);
    }
});

