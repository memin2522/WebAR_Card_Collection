// Site texts and identifiers. Change them here to rebrand the experience.
const env = (typeof window !== 'undefined' && window.APP_ENV) || {};

export const SITE = {
  brand: ['GAME', 'DEV'],
  name: 'Colección de cartas',
  // Prefix of the localStorage / sessionStorage keys.
  storagePrefix: 'card-collection',
  footer: {
    title: 'Semillero de investigación Gamedev',
    subtitle: 'Experiencias interactivas',
  },
};

export const COUNTDOWN = {
  date: env.COUNTDOWN_DATE || '',
  pendingText: 'Próximamente',
  doneText: '¡ACTUALIZADO!',
};

export const ANALYTICS = {
  url: env.ANALYTICS_URL || '',
  project: env.ANALYTICS_PROJECT || 'card-collection',
};

// Browser events shared by the AR engine, the collection and the analytics.
export const EVENTS = {
  arStarted: 'cards:ar-started',
  cardDetected: 'cards:detected',
};
