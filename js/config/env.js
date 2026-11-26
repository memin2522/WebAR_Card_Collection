// Runtime settings. The Docker image rewrites this file from environment
// variables (docker/env.sh). Edit it by hand when serving the files directly.
window.APP_ENV = {
  // Google Apps Script web app that stores the events (apps-script/Code.gs).
  // Empty = no events are sent.
  ANALYTICS_URL: '',
  // Project name sent with every event; it must match PROJECT in Code.gs.
  ANALYTICS_PROJECT: 'card-collection',
  // Target date of the countdown (ISO 8601, e.g. 2026-12-31T12:00:00-05:00).
  // Empty = the countdown shows "Próximamente".
  COUNTDOWN_DATE: '',
};
