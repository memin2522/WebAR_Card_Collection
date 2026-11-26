// Shared by every page: anonymous usage events.
import { SITE, ANALYTICS, EVENTS, COUNTDOWN } from '../config/site.js';
import { CARDS } from '../config/cards.js';
import { createCollection } from '../lib/collection.js';
import { formatRemaining, parseTarget } from '../lib/countdown.js';
import { createAnalytics, deviceDetails, sessionMarks, storedId } from '../lib/analytics.js';

const prefix = SITE.storagePrefix;

// Some browsers throw when storage is blocked; the helpers then use memory.
const storage = (name) => {
  try {
    return window[name];
  } catch (error) {
    return null;
  }
};

export const track = createAnalytics({
  url: ANALYTICS.url,
  project: ANALYTICS.project,
  page: location.pathname.split('/').pop() || 'index.html',
  deviceId: storedId(storage('localStorage'), `${prefix}:device`),
  sessionId: storedId(storage('sessionStorage'), `${prefix}:session`),
  details: deviceDetails(navigator),
  sent: sessionMarks(storage('sessionStorage'), `${prefix}:events`),
  fetchFn: (...args) => fetch(...args),
});

track('visita', 'visita');
window.addEventListener(EVENTS.arStarted, () => track('inicio_ar', 'inicio_ar'));
window.addEventListener(EVENTS.cardDetected, (event) => {
  const { cardId } = event.detail;
  track('carta_detectada', `carta:${cardId}`, cardId);
});

// Collection of unlocked cards, shared by the cards page and the scanner.
export const collection = createCollection({
  storage: storage('localStorage'),
  prefix,
  ids: CARDS.map((card) => card.id),
});

// Countdown, on the pages that have #countdown-timer.
export function startCountdown() {
  const timer = document.getElementById('countdown-timer');
  if (!timer) return;
  const target = parseTarget(COUNTDOWN.date);
  if (target === null) {
    timer.textContent = COUNTDOWN.pendingText;
    return;
  }
  const update = () => {
    const text = formatRemaining(target - Date.now());
    if (text === null) {
      clearInterval(interval);
      timer.textContent = COUNTDOWN.doneText;
      timer.classList.add('is-done');
      return;
    }
    timer.textContent = text;
  };
  const interval = setInterval(update, 1000);
  update();
}

// Brand of the navigation bar and footer texts, from config/site.js.
export function applySiteTexts() {
  document.querySelectorAll('[data-site="brand"]').forEach((el) => {
    el.innerHTML = SITE.brand.map((part) => escapeHtml(part)).join('<br>');
  });
  document.querySelectorAll('[data-site="footer-title"]').forEach((el) => (el.textContent = SITE.footer.title));
  document.querySelectorAll('[data-site="footer-subtitle"]').forEach((el) => (el.textContent = SITE.footer.subtitle));
}

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

applySiteTexts();
