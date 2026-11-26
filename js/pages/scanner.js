/*
 * Scanner page: opens the AR camera full screen and lets the user go back to
 * the site. The AR engine (Three.js + MindAR) is downloaded only when needed.
 */
import { EVENTS } from '../config/site.js';
import { UI_TEXT } from '../ar/config.js';
import { collection } from './common.js';

const overlay = document.getElementById('ar-overlay');
const scanButton = document.getElementById('btn-escanear');
const backButton = document.getElementById('ar-back');
const cardsLink = document.getElementById('ar-cards');
const startButton = document.getElementById('start-ar');
const statusText = document.getElementById('status-text');
const toast = document.getElementById('ar-toast');
const toastText = document.getElementById('ar-toast-text');

let engine = null;
let loading = null;
let open = false;
let toastTimer = null;

function loadEngine() {
  if (!loading) {
    loading = import('../ar/main.js')
      .then((module) => (engine = module))
      .catch((error) => {
        loading = null;
        throw error;
      });
  }
  return loading;
}

function showLoadError() {
  statusText.textContent = UI_TEXT.engineLoadError;
}

function requestFullscreen() {
  try {
    if (overlay.requestFullscreen) {
      overlay.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    } else if (overlay.webkitRequestFullscreen) {
      overlay.webkitRequestFullscreen();
    }
  } catch (error) {
    /* no native fullscreen: the overlay already covers the window */
  }
}

function exitFullscreen() {
  try {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  } catch (error) {
    /* nothing to close */
  }
}

async function openScanner() {
  if (open) return;
  open = true;

  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('ar-open');
  requestFullscreen();
  // With a history entry, the phone's back button closes the camera
  history.pushState({ arOpen: true }, '');
  backButton.focus();

  try {
    const ar = await loadEngine();
    if (open) await ar.startAR();
  } catch (error) {
    console.error(error);
    showLoadError();
  }
}

async function closeScanner(fromHistory) {
  if (!open) return;
  open = false;

  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('ar-open');
  hideToast();
  exitFullscreen();
  if (!fromHistory && history.state && history.state.arOpen) history.back();
  scanButton.focus();

  if (engine) {
    await engine.closeAR();
    // Opened again while it was closing: resume
    if (open) engine.startAR();
  }
}

function showToast(title) {
  toastText.textContent = UI_TEXT.cardUnlocked(title);
  toast.hidden = false;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 7000);
}

function hideToast() {
  clearTimeout(toastTimer);
  toast.classList.remove('is-visible');
  toast.hidden = true;
}

// The AR engine notifies every detected card
window.addEventListener(EVENTS.cardDetected, (event) => {
  const { cardId, title } = event.detail;
  if (collection.unlock(cardId)) showToast(title);
});

scanButton.addEventListener('click', openScanner);
backButton.addEventListener('click', () => closeScanner(false));
cardsLink.addEventListener('click', () => {
  if (engine) engine.closeAR();
});
window.addEventListener('popstate', () => closeScanner(true));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeScanner(false);
});

// If the engine could not be loaded, the main button of the overlay retries
startButton.addEventListener('click', () => {
  if (engine || !open) return;
  loadEngine()
    .then((ar) => ar.startAR())
    .catch(showLoadError);
});

// Preloaded in the background so the camera opens quickly
const whenIdle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
whenIdle(() => loadEngine().catch(() => {}));
