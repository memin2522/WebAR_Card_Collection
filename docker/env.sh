#!/bin/sh
# Writes js/config/env.js from environment variables when the container starts.
set -eu
escape() { printf '%s' "$1" | sed 's/\\/\\\\/g; s/'"'"'/\\'"'"'/g'; }
cat > "${APP_ENV_FILE:-/usr/share/nginx/html/js/config/env.js}" <<JS
window.APP_ENV = {
  ANALYTICS_URL: '$(escape "${ANALYTICS_URL:-}")',
  ANALYTICS_PROJECT: '$(escape "${ANALYTICS_PROJECT:-card-collection}")',
  COUNTDOWN_DATE: '$(escape "${COUNTDOWN_DATE:-}")',
};
JS
