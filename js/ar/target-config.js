// Converts the cards of config/cards.js into the targets of the AR engine.
export function buildTargetConfigs(cards) {
  return cards
    .filter((card) => card.targetIndex !== null && card.targetIndex !== undefined)
    .map((card) => ({
      targetIndex: card.targetIndex,
      title: card.title,
      cardId: card.id,
      statusLabel: card.title,
      scale: card.scale,
      rotation: card.rotation,
      models: [card.model],
      // The silhouette shown while the model loads uses the same model
      skeletonPath: card.model,
      stats: card.stats,
    }));
}

// List of problems in the card configuration (empty = valid).
export function validateCards(cards) {
  const problems = [];
  const ids = new Set();
  const indexes = new Set();
  cards.forEach((card, i) => {
    const where = card.id || `#${i}`;
    if (!card.id) problems.push(`${where}: falta id`);
    if (ids.has(card.id)) problems.push(`${where}: id repetido`);
    ids.add(card.id);
    if (!card.title) problems.push(`${where}: falta title`);
    if (!card.image) problems.push(`${where}: falta image`);
    if (card.targetIndex !== null && card.targetIndex !== undefined) {
      if (!Number.isInteger(card.targetIndex) || card.targetIndex < 0) problems.push(`${where}: targetIndex inválido`);
      if (indexes.has(card.targetIndex)) problems.push(`${where}: targetIndex repetido`);
      indexes.add(card.targetIndex);
      if (!card.model) problems.push(`${where}: falta model`);
      if (!(card.scale > 0)) problems.push(`${where}: scale debe ser mayor que 0`);
    }
  });
  return problems;
}
