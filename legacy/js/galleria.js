document.addEventListener('DOMContentLoaded', () => {
    /* ─── Category Filtering ─── */
    const filterBtns = document.querySelectorAll('.sf-filter-btn');
    const masonryItems = document.querySelectorAll('.masonry-item');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active to clicked
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            masonryItems.forEach(item => {
                // To allow masonry to re-layout, we toggle display. Add a fade transition.
                item.style.transition = 'transform 0.4s, opacity 0.4s';

                if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.classList.remove('fade-out');
                    }, 10);
                } else {
                    item.classList.add('fade-out');
                    setTimeout(() => {
                        if (item.classList.contains('fade-out')) {
                            item.style.display = 'none';
                        }
                    }, 400); // match transition
                }
            });
        });
    });

    /* ─── Before/After Slider Logic ─── */
    const baSliders = document.querySelectorAll('.ba-slider');

    baSliders.forEach(slider => {
        const input = slider.querySelector('.ba-slider-input');
        const beforeImg = slider.querySelector('.ba-before');
        const handle = slider.querySelector('.ba-handle');

        input.addEventListener('input', (e) => {
            const val = e.target.value;
            // Update width of the before image container
            beforeImg.style.width = `${val}%`;
            // Move handle
            handle.style.left = `${val}%`;
        });
    });

    /* ─── Reviews Carousel Logic ─── */
    initReviewsCarousel();
});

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
