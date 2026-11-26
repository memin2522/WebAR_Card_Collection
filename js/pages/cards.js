/*
 * Cards page: shows every card of the collection. Locked cards show their
 * back; a card unlocked with the scanner flips the first time it is seen and
 * then stays revealed.
 */
import { CARDS } from '../config/cards.js';
import { collection, escapeHtml, startCountdown } from './common.js';

function renderGrid() {
  const grid = document.getElementById('cards-grid');
  grid.innerHTML = CARDS.map((card) => `
    <div class="col-6 col-sm-4 col-lg-3 d-flex flex-column align-items-center">
      <div class="holo-border mb-2">
        <img src="${escapeHtml(card.image)}" width="600" height="840" loading="lazy" decoding="async"
          class="tcg-card" data-card="${escapeHtml(card.id)}" alt="${escapeHtml(card.title)}">
      </div>
      <div class="name-pill font-title mb-2">???</div>
    </div>`).join('');
}

function prepareBack(frame) {
  if (frame.querySelector('.carta-dorso')) return;
  const back = document.createElement('div');
  back.className = 'carta-dorso';
  back.setAttribute('aria-hidden', 'true');
  back.innerHTML = '<span class="carta-dorso-signo">?</span><span class="carta-dorso-marca">GAME DEV</span>';
  frame.appendChild(back);
}

function show(img, revealed) {
  const frame = img.closest('.holo-border');
  const name = frame.parentElement.querySelector('.name-pill');
  frame.classList.toggle('revelada', revealed);
  if (name) name.textContent = revealed ? img.alt : '???';
}

function flip(frame) {
  const img = frame.querySelector('.tcg-card');
  frame.classList.add('volteando');
  frame.addEventListener('animationend', () => frame.classList.remove('volteando'), { once: true });
  setTimeout(() => show(img, true), 400);
  collection.markSeen(img.dataset.card);
}

const observer = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      flip(entry.target);
    });
  }, { threshold: 0.6 })
  : null;

function apply() {
  document.querySelectorAll('.tcg-card[data-card]').forEach((img) => {
    const id = img.dataset.card;
    const frame = img.closest('.holo-border');
    const unlocked = collection.isUnlocked(id);
    img.classList.toggle('unlocked', unlocked);
    prepareBack(frame);
    if (!unlocked) {
      if (observer) observer.unobserve(frame);
      show(img, false);
      return;
    }
    if (frame.classList.contains('revelada')) return;
    if (collection.wasSeen(id) || !observer) {
      show(img, true);
      return;
    }
    observer.observe(frame);
  });
}

renderGrid();
apply();
startCountdown();
// Another tab (the scanner) unlocked a card
window.addEventListener('storage', apply);

// From the browser console: cardCollection.reset() locks every card again.
window.cardCollection = collection;
