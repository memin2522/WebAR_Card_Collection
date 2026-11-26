// Home page: carousel with the featured cards.
import { CARDS } from '../config/cards.js';
import { escapeHtml, startCountdown } from './common.js';

function renderCarousel() {
  const wrapper = document.querySelector('.cardSwiper .swiper-wrapper');
  if (!wrapper) return;
  const featured = CARDS.filter((card) => card.featured);
  wrapper.innerHTML = featured
    .map((card, index) => `
      <div class="swiper-slide card-slide card-slide-${index % 3}">
        <div class="card-number font-jersey text-white fs-2 lh-1">#${String(index + 1).padStart(2, '0')}</div>
        <img src="${escapeHtml(card.image)}" alt="${escapeHtml(card.title)}" class="img-fluid featured-img">
        <div class="card-info text-center mt-2">
          <h3 class="font-jersey text-white text-uppercase mb-1">${escapeHtml(card.title)}</h3>
        </div>
      </div>`)
    .join('');

  // Swiper is loaded from its CDN by index.html
  if (!window.Swiper || featured.length === 0) return;
  new window.Swiper('.cardSwiper', {
    effect: 'coverflow',
    grabCursor: true,
    centeredSlides: true,
    slidesPerView: 'auto',
    initialSlide: Math.min(1, featured.length - 1),
    // With few slides the loop fails when dragging; rewind goes back to the start
    rewind: true,
    observer: true,
    observeParents: true,
    coverflowEffect: { rotate: 20, stretch: 0, depth: 200, modifier: 1, slideShadows: false },
    navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
  });
}

renderCarousel();
startCountdown();
