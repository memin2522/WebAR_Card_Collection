/*
 * Cards of the collection. One entry per printed card.
 *
 * id          Identifier stored in the collection (unique).
 * title       Name shown on the cards page, the AR panel and the notices.
 * image       Picture shown on the cards page.
 * targetIndex Position of the card image inside assets/targets/targets.mind.
 *             Do not change the order without recompiling the .mind file.
 *             null = the card is shown in the collection but cannot be scanned.
 * model       3D model shown over the card (.glb).
 * scale       Uniform scale of the model.
 * rotation    Rotation of the model in radians.
 * featured    true = the card also appears in the carousel of the home page.
 * stats       Lines of the information panel shown over the card in AR.
 */
const TILT = { x: 0, y: Math.PI / 10, z: 0 };

const card = (n, scale, extra = {}) => {
  const nn = String(n).padStart(2, '0');
  return {
    id: `carta-${nn}`,
    title: `Carta ${nn}`,
    image: `assets/cards/carta-${nn}.webp`,
    targetIndex: n - 1,
    model: `assets/models/modelo-${nn}.glb`,
    scale,
    rotation: TILT,
    featured: false,
    stats: [
      { label: 'Serie', value: '1' },
      { label: 'Número', value: `${nn}/12` },
    ],
    ...extra,
  };
};

export const CARDS = [
  card(1, 0.43, { featured: true }),
  card(2, 1.9, { rotation: { x: 0, y: Math.PI / 12, z: 0 }, featured: true }),
  card(3, 0.5, { featured: true }),
  card(4, 0.22),
  card(5, 0.19),
  card(6, 0.024),
  card(7, 0.013),
  card(8, 0.015),
  card(9, 3.4),
  card(10, 0.15),
  card(11, 2),
  card(12, 0.5),
];
