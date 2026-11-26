/*
 * Cycle of the "Capturar" button over the models of a card:
 * 0 -> 1 -> ... -> last -> -1 (model hidden, button says "REINICIAR") -> 0.
 */
export function nextModelIndex(index, count) {
  const next = index + 1;
  return next >= count ? -1 : next;
}
