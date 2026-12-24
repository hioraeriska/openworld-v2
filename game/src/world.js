// Deterministic world dressing: seeded scatter so every visit (and every
// screenshot) shows the same Aurelia. Terrain queries live here too.
import { WORLD, coastX, LAKE, HOUSES, LANDMARKS } from "./config.js";

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function isWater(x, y) {
  if (x < coastX(y)) {
    // Starfall rock: a small island the lighthouse stands on.
    if (Math.hypot(x - 300, y - 1180) < 150) return false;
    return true;
  }
  const dx = (x - LAKE.x) / LAKE.rx, dy = (y - LAKE.y) / LAKE.ry;
  if (dx * dx + dy * dy < 1) return true;
  // River from the lake's west shore down to the harbour.
  if (x > 2350 && x < 2920 && Math.abs(y - (2280 - (x - 2350) * 0.28)) < 46) return true;
  return false;
}
export function isSand(x, y) {
  return Math.abs(x - coastX(y)) < 95 || (x > 3000 && y > 2380);
}
export function nearLandmark(x, y, r) {
  return LANDMARKS.some((l) => Math.hypot(x - l.x, y - l.y) < r);
}

export function scatterWorld() {
  const rnd = seededRandom(20261224);
  const trees = [], pines = [], rocks = [], flowers = [], grass = [], palms = [], lamps = [], fences = [];
  const clear = (x, y) => !isWater(x, y) && !LANDMARKS.some((l) => Math.hypot(x - l.x, y - l.y) < (l.kind === 'castle' ? 470 : l.kind === 'town' ? 330 : 260)) &&
    !HOUSES.some((h) => Math.abs(x - h.x) < h.w && Math.abs(y - h.y) < h.h);
  for (let i = 0; i < 900 && trees.length < 340; i++) {
    const x = 620 + rnd() * (WORLD.w - 700), y = 120 + rnd() * (WORLD.h - 240);
    if (!clear(x, y) || isSand(x, y)) continue;
    const forest = Math.hypot(x - 1500, y - 820) < 620;
    (forest || y < 900 ? pines : trees).push({ x, y, s: 0.75 + rnd() * 0.7, tone: rnd() });
  }
  for (let i = 0; i < 95; i++) {
    const y = 140 + rnd() * (WORLD.h - 280), x = coastX(y) + 30 + rnd() * 90;
    if (!isWater(x, y)) palms.push({ x, y, s: 0.8 + rnd() * 0.5, lean: rnd() * 0.5 - 0.25 });
  }
  for (let i = 0; i < 420; i++) {
    const x = 640 + rnd() * (WORLD.w - 720), y = 100 + rnd() * (WORLD.h - 200);
    if (!clear(x, y)) continue;
    if (rnd() < 0.4) rocks.push({ x, y, s: 0.5 + rnd(), tone: rnd() });
    else if (rnd() < 0.55) flowers.push({ x, y, hue: ["#e86a92", "#f2c14e", "#ffffff", "#9b7ede"][i % 4] });
    else grass.push({ x, y, tone: rnd() });
  }
  // Lantern posts line the harbour and market streets.
  for (const [cx, cy] of [[980, 2240], [1560, 1900]]) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      lamps.push({ x: cx + Math.cos(a) * 230, y: cy + Math.sin(a) * 170 });
    }
  }
  for (let i = 0; i < 26; i++) fences.push({ x: 1240 + i * 34, y: 2320 + Math.sin(i) * 6 });
  return { trees, pines, rocks, flowers, grass, palms, lamps, fences };
}

export const colliders = () => HOUSES.map((h) => ({ x: h.x - h.w / 2, y: h.y - h.h / 2, w: h.w, h: h.h }));
