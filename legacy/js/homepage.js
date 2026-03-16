/* ═══════════════════════════════════════════
   HAIR LOVE PARRUCCHIERI — Homepage JS
   Counter-up, Parallax, Carousel, Floating Bar, Services Fallback
   ═══════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
    initCounterUp();
    initHeroParallax();
    initScrollIndicator();
    initReviewsCarousel();
    initFloatingBar();
    initServicesHomeFallback();
    initNavOverlay();
});

/* ─── 1. Counter-Up Animation ─── */
function initCounterUp() {
    const counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;

    function animateCounter(el) {
        const target = parseInt(el.dataset.target);
        const suffix = el.dataset.suffix || '';
        const duration = 1500;
        const start = performance.now();

        const step = (timestamp) => {
            const progress = Math.min((timestamp - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
            el.textContent = Math.floor(eased * target) + suffix;
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting && !e.target.dataset.animated) {
                e.target.dataset.animated = 'true';
                animateCounter(e.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(el => observer.observe(el));
}

/* ─── 2. Hero Parallax ─── */
function initHeroParallax() {
    const heroBg = document.getElementById('heroBgImg');
    if (!heroBg) return;

    // Set initial scale for parallax container
    heroBg.style.transform = 'scale(1.1)';

    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        if (y < window.innerHeight) {
            heroBg.style.transform = `translateY(${y * 0.15}px) scale(1.1)`;
        }
    }, { passive: true });
}

/* ─── 3. Scroll Indicator ─── */
function initScrollIndicator() {
    const indicator = document.getElementById('scrollIndicator');
    if (!indicator) return;

    let hidden = false;
    window.addEventListener('scroll', () => {
        if (!hidden && window.scrollY > 80) {
            indicator.classList.add('hidden');
            hidden = true;
        }
    }, { passive: true });

    indicator.addEventListener('click', () => {
        const statsBar = document.getElementById('statsBar');
        if (statsBar) statsBar.scrollIntoView({ behavior: 'smooth' });
    });
}

/* ─── 4. Reviews Carousel ─── */
function initReviewsCarousel() {
    const track = document.getElementById('carouselTrack');
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    const dotsContainer = document.getElementById('carouselDots');
    if (!track || !prevBtn || !nextBtn || !dotsContainer) return;

    const cards = track.querySelectorAll('.review-card');
    const totalCards = cards.length;
    if (totalCards === 0) return;

    let currentIndex = 0;
    let autoPlayTimer = null;
    let cardsPerView = getCardsPerView();

    function getCardsPerView() {
        if (window.innerWidth <= 768) return 1;
        if (window.innerWidth <= 1100) return 2;
        return 3;
    }

    const maxIndex = Math.max(0, totalCards - cardsPerView);

    // Build dots
    function buildDots() {
        dotsContainer.innerHTML = '';
        const dots = maxIndex + 1;
        for (let i = 0; i < dots; i++) {
            const dot = document.createElement('div');
            dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
            dot.addEventListener('click', () => goTo(i));
            dotsContainer.appendChild(dot);
        }
    }

    function updateDots() {
        dotsContainer.querySelectorAll('.carousel-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === currentIndex);
        });
    }

    function goTo(index) {
        currentIndex = Math.max(0, Math.min(index, maxIndex));
        const cardWidth = cards[0].offsetWidth + 19.2; // gap: 1.2rem = 19.2px
        track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;
        updateDots();
    }

    function next() { goTo(currentIndex >= maxIndex ? 0 : currentIndex + 1); }
    function prev() { goTo(currentIndex <= 0 ? maxIndex : currentIndex - 1); }

    prevBtn.addEventListener('click', () => { prev(); resetAutoPlay(); });
    nextBtn.addEventListener('click', () => { next(); resetAutoPlay(); });

    // Auto-play
    function startAutoPlay() {
        autoPlayTimer = setInterval(next, 5000);
    }
    function resetAutoPlay() {
        clearInterval(autoPlayTimer);
        startAutoPlay();
    }

    // Pause on hover
    track.addEventListener('mouseenter', () => clearInterval(autoPlayTimer));
    track.addEventListener('mouseleave', startAutoPlay);

    // Responsive
    window.addEventListener('resize', () => {
        cardsPerView = getCardsPerView();
        buildDots();
        goTo(Math.min(currentIndex, Math.max(0, totalCards - cardsPerView)));
    });

    buildDots();
    startAutoPlay();
}

/* ─── 5. Floating Booking Bar ─── */
function initFloatingBar() {
    const bar = document.getElementById('floating-booking-bar');
    const closeBtn = document.getElementById('closeFloatingBar');
    const textEl = document.getElementById('floatingBarText');
    if (!bar || !closeBtn) return;

    // Don't show if already closed this session
    if (sessionStorage.getItem('bar_closed')) return;

    // Time-of-day dynamic text
    if (textEl) {
        const hour = new Date().getHours();
        let msg;
        if (hour >= 9 && hour < 13) {
            msg = '<strong>Buongiorno!</strong> Hai già prenotato per questo mese?';
        } else if (hour >= 13 && hour < 18) {
            msg = 'Ancora <strong>slot liberi</strong> per oggi pomeriggio';
        } else if (hour >= 18 && hour < 20) {
            msg = 'Prenota per <strong>domani mattina</strong> — prossimo slot: 09:00';
        } else {
            msg = 'Riserva il tuo <strong>posto</strong> per questa settimana';
        }
        textEl.innerHTML = msg;
    }

    // Show after 3 seconds
    setTimeout(() => {
        bar.classList.add('visible');
    }, 3000);

    // Close button
    closeBtn.addEventListener('click', () => {
        bar.classList.remove('visible');
        sessionStorage.setItem('bar_closed', '1');
    });

    // Hide when hero is not in view (user scrolled past) — but ALSO hide when
    // the CTA section is visible to avoid duplication
    const ctaSection = document.getElementById('ctaFinal');
    if (ctaSection) {
        const obs = new IntersectionObserver(([e]) => {
            bar.classList.toggle('bar-hidden', e.isIntersecting);
        }, { threshold: 0.1 });
        obs.observe(ctaSection);
    }
}

/* ─── 6. Services Homepage Fallback (3s timeout) ─── */
function initServicesHomeFallback() {
    const grid = document.getElementById('servicesGridHome');
    if (!grid) return;

    const FALLBACK_SERVICES = [
        {
            name: 'Taglio Couture', price: 65, duration_minutes: 45, icon: 'content_cut',
            description: 'Taglio personalizzato studiato per la tua morfologia.'
        },
        {
            name: 'Balayage Signature', price: 120, duration_minutes: 150, icon: 'brush',
            description: 'Schiariture naturali, effetto sole perfetto e duraturo.'
        },
        {
            name: 'Keratina Lux', price: 180, duration_minutes: 180, icon: 'spa',
            description: 'Lisciatura professionale a lunga durata con cheratina.'
        },
        {
            name: 'Colore Organico', price: 90, duration_minutes: 90, icon: 'palette',
            description: 'Colorazione con prodotti biologici certificati.'
        },
        {
            name: 'Styling Evento', price: 150, duration_minutes: 60, icon: 'diamond',
            description: 'Acconciatura su misura per ogni occasione speciale.'
        },
        {
            name: 'Spa Capillare', price: 95, duration_minutes: 60, icon: 'self_improvement',
            description: 'Trattamento rigenerante in profondità per i tuoi capelli.'
        },
    ];

    function renderServices(services) {
        grid.innerHTML = '';
        const items = services.slice(0, 6);
        items.forEach(service => {
            const card = document.createElement('div');
            card.className = 'service-card reveal fade-up';
            const dur = service.duration_minutes >= 60
                ? `${Math.floor(service.duration_minutes / 60)}h${service.duration_minutes % 60 ? ` ${service.duration_minutes % 60}min` : ''}`
                : `${service.duration_minutes} min`;
            card.innerHTML = `
        <div class="service-icon">
          <span class="material-symbols-outlined">${service.icon || 'spa'}</span>
        </div>
        <h3 class="service-name">${service.name}</h3>
        <p class="service-description">${service.description || ''}</p>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:auto; padding-top:0.8rem; border-top:1px solid var(--color-border-subtle);">
          <span style="font-size:1.15rem; font-weight:800; color:var(--color-accent);">€${service.price}</span>
          <span style="font-size:0.78rem; color:var(--color-text-dim); display:flex; align-items:center; gap:0.3rem;">
            <span class="material-symbols-outlined" style="font-size:0.85rem">schedule</span>${dur}
          </span>
        </div>
        <a href="prenotazioni.html" style="display:inline-flex; align-items:center; gap:0.3rem; margin-top:0.8rem; font-size:0.78rem; font-weight:700; color:var(--color-accent); text-decoration:none; text-transform:uppercase; letter-spacing:0.04em;">
          Prenota <span class="material-symbols-outlined" style="font-size:0.8rem">arrow_forward</span>
        </a>
      `;
            grid.appendChild(card);
        });
    }

    // Try Supabase with 3s timeout
    if (typeof supabaseClient !== 'undefined') {
        const timeout = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('timeout')), 3000)
        );

        Promise.race([
            supabaseClient.from('products_services').select('*').order('id').limit(6),
            timeout
        ])
            .then(({ data, error }) => {
                if (error || !data || data.length === 0) throw new Error('no data');
                renderServices(data);
            })
            .catch(() => {
                renderServices(FALLBACK_SERVICES);
            });
    } else {
        renderServices(FALLBACK_SERVICES);
    }
}

/* ─── 7. Mobile Nav Overlay ─── */
function initNavOverlay() {
    const overlay = document.getElementById('navOverlay');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    if (!overlay || !hamburger || !navLinks) return;

    // Watch for nav open/close
    const observer = new MutationObserver(() => {
        const isOpen = navLinks.classList.contains('active');
        overlay.classList.toggle('active', isOpen);
    });
    observer.observe(navLinks, { attributes: true, attributeFilter: ['class'] });

    // Close nav when overlay is clicked
    overlay.addEventListener('click', () => {
        navLinks.classList.remove('active');
        hamburger.classList.remove('active');
        overlay.classList.remove('active');
    });
}
