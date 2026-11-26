const twoDigits = (n) => String(n).padStart(2, '0');

// Text of the countdown for the remaining milliseconds; null when it is over.
export function formatRemaining(ms) {
  if (!(ms > 0)) return null;
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const time = `${twoDigits(hours)}:${twoDigits(minutes)}:${twoDigits(seconds)}`;
  return days > 0 ? `${days}d ${time}` : time;
}

// Parses the configured date; null when it is empty or invalid.
export function parseTarget(date) {
  if (!date) return null;
  const time = new Date(date).getTime();
  return Number.isNaN(time) ? null : time;
}
