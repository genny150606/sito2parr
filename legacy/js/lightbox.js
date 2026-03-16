// Lightbox Logic
document.addEventListener('DOMContentLoaded', () => {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const closeBtn = lightbox.querySelector('.lightbox-close');
    const prevBtn = lightbox.querySelector('.lightbox-prev');
    const nextBtn = lightbox.querySelector('.lightbox-next');

    // We only open items that are not before-after sliders
    const galleryItems = Array.from(document.querySelectorAll('.masonry-item:not(.before-after-container)'));
    let currentIndex = 0;

    // Filter out hidden items for navigation
    const getVisibleItems = () => {
        return galleryItems.filter(item => item.style.display !== 'none');
    };

    const openLightbox = (index, items) => {
        if (items.length === 0) return;
        currentIndex = index;
        const item = items[currentIndex];
        const img = item.querySelector('img');
        const caption = item.querySelector('.masonry-tag');

        lightboxImg.src = img.src;
        lightboxCaption.textContent = caption ? caption.textContent : '';
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        setTimeout(() => { lightboxImg.src = ''; }, 300); // clear after transition
    };

    const navigate = (direction) => {
        const items = getVisibleItems();
        if (items.length <= 1) return;

        currentIndex += direction;
        if (currentIndex < 0) currentIndex = items.length - 1;
        if (currentIndex >= items.length) currentIndex = 0;

        openLightbox(currentIndex, items);
    };

    // Attach click events to gallery items
    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const items = getVisibleItems();
            const index = items.indexOf(item);
            if (index !== -1) openLightbox(index, items);
        });
    });

    // Sub-events
    closeBtn.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', (e) => { e.stopPropagation(); navigate(-1); });
    nextBtn.addEventListener('click', (e) => { e.stopPropagation(); navigate(1); });

    // Click outside to close
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
            closeLightbox();
        }
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') navigate(-1);
        if (e.key === 'ArrowRight') navigate(1);
    });

    // Touch Swipe Logic
    let touchStartX = 0;
    let touchEndX = 0;

    lightbox.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', e => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        if (touchEndX < touchStartX - swipeThreshold) navigate(1); // Swipe left = next
        if (touchEndX > touchStartX + swipeThreshold) navigate(-1); // Swipe right = prev
    }
});
