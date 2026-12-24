// AURELIA — Crown of the Tide. An original open-world adventure:
// ride Comet the mare, sail the skiff, gather tide pearls, light the
// lighthouse and three braziers, open Castle Aurelia and restore the crown.
import { WORLD, QUESTS, NPCS, PEARLS, BRAZIERS, CHESTS, ENEMY_SPAWNS } from "./config.js";
import { scatterWorld, colliders, isWater } from "./world.js";
import { paintWorld, view } from "./render.js";
import { paintHud } from "./hud.js";
import { wakeAudio, sfx, setMuted, isMuted, cycleVolume } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
const decor = scatterWorld();
const walls = colliders();
const params = new URLSearchParams(location.search);

function freshState() {
  return {
    time: 0, quest: 0, gold: 40, potions: 2, level: 1, xp: 0,
    counters: { pearls: 0, wolves: 0, braziers: 0 },
    mode: "foot", paused: false, showMap: false, showJournal: false, won: false, dead: false,
    menu: !params.get("shot"), hasSave: false, muted: false, effects: true, weather: 0, night: 0,
    lighthouseLit: false, gateOpen: false, hasKey: false, hasCrown: false, dusk: 0,
    player: { x: 1040, y: 2240, hp: 100, maxHp: 100, stamina: 100, face: 0.4, moving: false, swing: 0, hue: "#2e6f8e" },
    horse: { x: 1210, y: 2300, moving: false },
    boat: { x: 690, y: 2240, moving: false },
    npcs: NPCS.map((n) => ({ ...n, moving: false })),
    enemies: ENEMY_SPAWNS.map((e) => ({
      ...e, hp: e.kind === "warden" ? 260 : e.kind === "crab" ? 45 : 70,
      maxHp: e.kind === "warden" ? 260 : e.kind === "crab" ? 45 : 70,
      flash: 0, biteCd: 0, homeX: e.x, homeY: e.y,
    })),
    pearls: PEARLS.map(([x, y]) => ({ x, y, taken: false })),
    braziers: BRAZIERS.map(([x, y]) => ({ x, y, lit: false })),
    chests: CHESTS.map((c) => ({ ...c, open: false })),
    particles: [], arrows: [], toast: "", toastT: 0, dialog: null, questTarget: null,
    shot: params.get("shot") || null,
  };
}
let state = freshState();
const SAVE_KEY = "aurelia-save-v1";
function saveGame(silent) {
  try {
    const d = { quest: state.quest, gold: state.gold, potions: state.potions, level: state.level,
      counters: state.counters, hasKey: state.hasKey, hasCrown: state.hasCrown,
      lighthouseLit: state.lighthouseLit, gateOpen: state.gateOpen,
      px: state.player.x, py: state.player.y, hp: state.player.hp, maxHp: state.player.maxHp,
      pearls: state.pearls.map((x) => x.taken), braziers: state.braziers.map((x) => x.lit),
      chests: state.chests.map((x) => x.open) };
    localStorage.setItem(SAVE_KEY, JSON.stringify(d)); state.hasSave = true;
    if (!silent) toast("Game saved. Continue from the main menu with C.");
  } catch { if (!silent) toast("Save unavailable in this browser."); }
}
function loadGame() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if (!d) { toast("No saved game yet."); return false; }
    const keepShot = state.shot; state = freshState(); state.shot = keepShot;
    Object.assign(state, { quest: d.quest, gold: d.gold, potions: d.potions, level: d.level,
      counters: d.counters, hasKey: d.hasKey, hasCrown: d.hasCrown,
      lighthouseLit: d.lighthouseLit, gateOpen: d.gateOpen, menu: false, hasSave: true });
    state.player.x = d.px; state.player.y = d.py; state.player.hp = d.hp; state.player.maxHp = d.maxHp;
    d.pearls.forEach((t, i) => { if (state.pearls[i]) state.pearls[i].taken = t; });
    d.braziers.forEach((t, i) => { if (state.braziers[i]) state.braziers[i].lit = t; });
    d.chests.forEach((t, i) => { if (state.chests[i]) state.chests[i].open = t; });
    view.x = state.player.x; view.y = state.player.y;
    toast("Saved game loaded. The tide remembers you."); return true;
  } catch { toast("Save data could not be read."); return false; }
}
try { state.hasSave = Boolean(localStorage.getItem(SAVE_KEY)); } catch { state.hasSave = false; }
const keys = new Set();
let lastGallop = 0;

function toast(msg) { state.toast = msg; state.toastT = 4.2; status.textContent = msg; }
function burst(x, y, color, n = 16, speed = 130) {
  if (!state.effects) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = speed * (0.35 + Math.random() * 0.85);
    state.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
      life: 0.7, maxLife: 0.7, size: 3 + Math.random() * 4, color });
  }
}
function gainXp(n) {
  state.xp += n;
  if (state.xp >= state.level * 60) {
    state.xp = 0; state.level++; state.player.maxHp += 20; state.player.hp = state.player.maxHp;
    toast(`Level ${state.level}! The tide strengthens you.`); sfx.level();
    burst(state.player.x, state.player.y - 30, "#ffd76a", 30, 180);
  }
}
function completeQuest(reward) {
  const q = QUESTS[state.quest];
  state.gold += reward; sfx.quest(); gainXp(35);
  toast(`Quest complete: ${q.title} (+${reward} gold)`);
  burst(state.player.x, state.player.y - 40, "#ffcd40", 36, 200);
  state.quest++;
  if (state.quest >= QUESTS.length) state.won = true;
  saveGame(true);
}
function questTargetNow() {
  const q = QUESTS[state.quest];
  if (!q || state.won) return null;
  if (q.key === "pearls") {
    const left = state.pearls.filter((p) => !p.taken);
    return left.sort((a, b) => dist(state.player, a) - dist(state.player, b))[0] || q;
  }
  if (q.key === "wolves") {
    const left = state.enemies.filter((e) => e.kind === "wolf" && e.hp > 0);
    return left.sort((a, b) => dist(state.player, a) - dist(state.player, b))[0] || q;
  }
  if (q.key === "braziers") {
    const left = state.braziers.filter((b) => !b.lit);
    return left.sort((a, b) => dist(state.player, a) - dist(state.player, b))[0] || q;
  }
  return q;
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function blocked(x, y, onWater) {
  if (x < 40 || y < 60 || x > WORLD.w - 40 || y > WORLD.h - 40) return true;
  if (onWater) return !isWater(x, y) && Math.hypot(x - 300, y - 1180) > 170;
  if (isWater(x, y)) return true;
  return walls.some((w) => x > w.x - 16 && x < w.x + w.w + 16 && y > w.y - 10 && y < w.y + w.h + 22);
}
function moveActor(actor, dx, dy, onWater) {
  if (!blocked(actor.x + dx, actor.y, onWater)) actor.x += dx;
  if (!blocked(actor.x, actor.y + dy, onWater)) actor.y += dy;
}

function interact() {
  const p = state.player;
  if (state.dialog) { state.dialog = null; return; }
  if (state.mode === "horse") { state.mode = "foot"; p.x = state.horse.x + 46; p.y = state.horse.y + 30; toast("You dismount Comet."); return; }
  if (state.mode === "boat") {
    // Docking: step ashore wherever land is near, else stay aboard.
    for (const [dx, dy] of [[120, 0], [-120, 0], [0, 120], [0, -120], [90, 90], [-90, -90]]) {
      if (!blocked(state.boat.x + dx, state.boat.y + dy, false)) {
        state.mode = "foot"; p.x = state.boat.x + dx; p.y = state.boat.y + dy;
        toast("You dock the skiff and step ashore."); sfx.splash(); return;
      }
    }
    toast("No shore within reach — sail closer to land."); return;
  }
  const npc = state.npcs.find((n) => dist(p, n) < 96);
  if (npc) {
    state.dialog = npc; wakeAudio();
    if (npc.name === "Yara" && state.gold >= 25) {
      state.gold -= 25; state.potions++; toast("Bought a potion from Yara (-25 gold). Q to drink.");
    }
    if (state.quest === 0 && npc.name === "Mara") completeQuest(30);
    return;
  }
  if (dist(p, state.horse) < 110) { state.mode = "horse"; toast("You mount Comet. Shift to gallop!"); return; }
  if (dist(p, state.boat) < 150) { state.mode = "boat"; toast("You board the skiff. Sail the west sea!"); sfx.splash(); return; }
  const brazier = state.braziers.find((b) => !b.lit && dist(p, b) < 110);
  if (brazier) {
    brazier.lit = true; state.counters.braziers++;
    burst(brazier.x, brazier.y - 60, "#ff9a3d", 28, 170); sfx.quest();
    toast(`Brazier lit (${state.counters.braziers}/3).`);
    if (state.quest === 4 && state.counters.braziers >= 3) completeQuest(90);
    return;
  }
  const chest = state.chests.find((c) => !c.open && dist(p, c) < 100);
  if (chest) {
    chest.open = true; state.gold += chest.gold; sfx.coin();
    burst(chest.x, chest.y - 20, "#ffd76a", 26, 160);
    if (chest.key) {
      state.hasKey = true; toast(`Golden key found! (+${chest.gold} gold) Castle Aurelia awaits.`);
      if (state.quest === 5) completeQuest(70);
    } else toast(`Chest opened: +${chest.gold} gold.`);
    return;
  }
  if (state.quest === 3 && Math.hypot(p.x - 300, p.y - 1180) < 230 && !state.lighthouseLit) {
    state.lighthouseLit = true; burst(300, 850, "#ffe98a", 44, 240);
    toast("Starfall Lighthouse blazes across the sea!");
    completeQuest(80); return;
  }
  if (state.quest === 7 && Math.hypot(p.x - 2380, p.y - 420) < 240 && state.hasCrown) {
    completeQuest(200); return;
  }
  toast("Nothing here — follow the golden route.");
}

function swingSword() {
  const p = state.player;
  if (p.swing > 0 || state.mode === "boat") return;
  p.swing = 0.32; sfx.swing();
  for (const e of state.enemies) {
    if (e.hp > 0 && dist(p, e) < 118) hurtEnemy(e, 26 + state.level * 4);
  }
}
function shootBow() {
  const p = state.player;
  if (state.mode !== "foot") return;
  sfx.bow();
  state.arrows.push({ x: p.x, y: p.y - 20, vx: Math.cos(p.face) * 640, vy: Math.sin(p.face) * 640, life: 0.9 });
}
function hurtEnemy(e, dmg) {
  e.hp -= dmg; e.flash = 0.16; sfx.hit();
  burst(e.x, e.y - 16, "#e85d2a", 12, 150);
  if (e.hp <= 0) {
    burst(e.x, e.y - 10, "#ffd76a", 30, 190); sfx.coin();
    const loot = e.kind === "warden" ? 200 : e.kind === "crab" ? 18 : 26;
    state.gold += loot; gainXp(e.kind === "warden" ? 90 : 24);
    if (e.kind === "wolf") {
      state.counters.wolves++;
      toast(`Reef wolf driven off (${Math.min(state.counters.wolves, 4)}/4) · +${loot} gold`);
      if (state.quest === 2 && state.counters.wolves >= 4) completeQuest(70);
    } else if (e.kind === "warden") {
      state.hasCrown = true;
      toast("The Crown Warden falls — the Crown of the Tide is yours!");
      if (state.quest === 6) completeQuest(150);
    } else toast(`Shore crab defeated · +${loot} gold`);
  }
}

function update(dt) {
  state.time += dt;
  if (state.toastT > 0) state.toastT -= dt;
  view.shake = Math.max(0, view.shake - dt * 26);
  const p = state.player;
  p.swing = Math.max(0, p.swing - dt);
  // Living sky: slow day -> dusk -> night cycle, rain showers roll through.
  const cycle = (state.time % 240) / 240;
  state.night = Math.max(0, Math.sin(cycle * Math.PI * 2 - 1.2)) * 0.55;
  state.dusk = Math.max(state.shot ? state.dusk : 0, Math.max(0, 1 - Math.abs(cycle - 0.62) * 9) * 0.8);
  state.weather = Math.max(0, Math.sin(state.time / 47) - 0.55) * 2.2;
  if (state.menu || state.paused || state.won || state.dead || state.shot || state.showJournal) { updateFx(dt); return; }
  let dx = 0, dy = 0;
  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;
  const len = Math.hypot(dx, dy) || 1;
  const sprinting = (keys.has("shift")) && p.stamina > 1 && (dx || dy);
  p.stamina = Math.max(0, Math.min(100, p.stamina + (sprinting ? -34 : 22) * dt));
  const speed = state.mode === "horse" ? (sprinting ? 560 : 380)
    : state.mode === "boat" ? 330 : sprinting ? 330 : 215;
  const actor = state.mode === "horse" ? state.horse : state.mode === "boat" ? state.boat : p;
  actor.moving = Boolean(dx || dy);
  if (dx || dy) {
    p.face = Math.atan2(dy, dx);
    moveActor(actor, (dx / len) * speed * dt, (dy / len) * speed * dt, state.mode === "boat");
    if (state.mode !== "foot") { p.x = actor.x; p.y = actor.y; }
    if (state.mode === "horse" && state.time - lastGallop > 0.24) {
      lastGallop = state.time; sfx.gallop();
      burst(actor.x - 40, actor.y + 34, "#d9c9a0", 4, 60);
    }
    if (state.mode === "boat" && Math.random() < 0.5)
      burst(actor.x - 70, actor.y + 34, "#bfeaff", 2, 50);
  }
  // Castle gate opens with the golden key.
  if (state.hasKey && !state.gateOpen && Math.hypot(p.x - 3350, p.y - 880) < 260) {
    state.gateOpen = true; toast("The golden key turns — Castle Aurelia opens!"); sfx.quest();
  }
  // Pearls.
  for (const pearl of state.pearls) {
    if (!pearl.taken && dist(p, pearl) < 62 && state.mode === "foot") {
      pearl.taken = true; state.counters.pearls++; sfx.pearl();
      burst(pearl.x, pearl.y - 10, "#a0f0ff", 20, 140);
      toast(`Tide pearl gathered (${Math.min(state.counters.pearls, 6)}/6).`);
      if (state.quest === 1 && state.counters.pearls >= 6) completeQuest(60);
    }
  }
  // Enemies hunt, bite, and leash home.
  for (const e of state.enemies) {
    if (e.hp <= 0) continue;
    e.flash = Math.max(0, e.flash - dt); e.biteCd = Math.max(0, e.biteCd - dt);
    const d = dist(p, e), aggro = e.kind === "warden" ? 560 : 380;
    if (d < aggro && state.mode !== "boat" && !(e.kind === "warden" && !state.gateOpen)) {
      const sp = e.kind === "warden" ? 128 : e.kind === "crab" ? 88 : 152;
      if (d > 74) moveActor(e, ((p.x - e.x) / d) * sp * dt, ((p.y - e.y) / d) * sp * dt, false);
      else if (e.biteCd <= 0) {
        e.biteCd = 1.05; p.hp -= e.kind === "warden" ? 18 : 9; view.shake = 9; sfx.hurt();
        burst(p.x, p.y - 24, "#e85d2a", 10, 130);
        if (p.hp <= 0) { state.dead = true; }
      }
    } else if (dist(e, { x: e.homeX, y: e.homeY }) > 30) {
      const hd = dist(e, { x: e.homeX, y: e.homeY });
      moveActor(e, ((e.homeX - e.x) / hd) * 70 * dt, ((e.homeY - e.y) / hd) * 70 * dt, false);
    }
  }
  // Arrows.
  for (const a of state.arrows) {
    a.x += a.vx * dt; a.y += a.vy * dt; a.life -= dt;
    for (const e of state.enemies) {
      if (e.hp > 0 && Math.hypot(a.x - e.x, a.y - e.y) < 52) { hurtEnemy(e, 20 + state.level * 3); a.life = 0; }
    }
  }
  state.arrows = state.arrows.filter((a) => a.life > 0);
  updateFx(dt);
  state.questTarget = questTargetNow();
}
function updateFx(dt) {
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  state.questTarget = questTargetNow();
}

// Screenshot staging: ?shot=cover|sail|castle|map freezes a composed scene
// of the real game so the dossier shows Aurelia at its most complete.
function stageShot(name) {
  state.time = 12.4;
  if (name === "cover") {
    state.quest = 1; state.counters.pearls = 2; state.level = 3; state.gold = 165;
    state.player.x = 1075; state.player.y = 2265; state.player.face = -0.5;
    state.horse.x = 1070; state.horse.y = 2530;
    state.boat.x = 650; state.boat.y = 2330;
    view.zoom = 0.72; toast("Quest complete: The Lost Crown (+30 gold)");
  } else if (name === "sail") {
    state.quest = 3; state.level = 4; state.gold = 240; state.counters.pearls = 6;
    state.lighthouseLit = true; state.dusk = 1; state.mode = "boat";
    state.boat.x = 430; state.boat.y = 1580;
    state.player.x = 430; state.player.y = 1580;
    state.camX = 860; state.camY = 1280;
    state.horse.x = 1215; state.horse.y = 2310;
    view.zoom = 0.55; toast("Starfall Lighthouse blazes across the sea!");
  } else if (name === "castle") {
    state.quest = 6; state.level = 6; state.gold = 420; state.hasKey = true; state.gateOpen = true;
    state.counters = { pearls: 6, wolves: 4, braziers: 3 };
    state.braziers.forEach((b) => { b.lit = true; });
    state.mode = "horse"; state.horse.x = 3240; state.horse.y = 1090;
    state.camX = 2850; state.camY = 950; state.horse.moving = true;
    state.player.x = 3240; state.player.y = 1090; state.player.face = -0.7;
    const warden = state.enemies.find((e) => e.kind === "warden");
    warden.hp = 170;
    view.zoom = 0.5; toast("The golden key turns — Castle Aurelia opens!");
  } else if (name === "map") {
    state.quest = 4; state.level = 5; state.gold = 310;
    state.counters = { pearls: 6, wolves: 4, braziers: 1 };
    state.player.x = 2250; state.player.y = 1420;
    state.showMap = true; view.zoom = 0.8;
  }
  state.questTarget = questTargetNow();
  view.x = state.player.x; view.y = state.player.y;
}
if (state.shot) stageShot(state.shot);

function resize() {
  canvas.width = Math.min(1920, window.innerWidth);
  canvas.height = Math.min(1080, window.innerHeight);
}
window.addEventListener("resize", resize); resize();

window.addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  wakeAudio();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) ev.preventDefault();
  if (k === " ") { swingSword(); return; }
  if (k === "e") { interact(); return; }
  if (k === "f") { shootBow(); return; }
  if (state.menu) {
    if (k === "enter") { state.menu = false; toast("Speak with Mara at Tidehaven Harbour."); }
    else if (k === "c") loadGame();
    return;
  }
  if (k === "m") { state.showMap = !state.showMap; return; }
  if (k === "j" || k === "i") { state.showJournal = !state.showJournal; return; }
  if (k === "n") { state.muted = setMuted(!isMuted()); toast(state.muted ? "Sound off." : "Sound on."); return; }
  if (k === "v") { toast(`Volume ${cycleVolume()}%.`); return; }
  if (k === "g") { state.effects = !state.effects; toast(state.effects ? "Effects on." : "Effects off (performance mode)."); return; }
  if (k === "s" && (state.paused || state.showJournal)) { saveGame(false); return; }
  if (k === "p") { state.paused = !state.paused; return; }
  if (k === "q" && state.potions > 0 && state.player.hp < state.player.maxHp) {
    state.potions--; state.player.hp = Math.min(state.player.maxHp, state.player.hp + 55);
    burst(state.player.x, state.player.y - 30, "#7ee08a", 22, 120);
    toast("Potion drunk — health restored."); sfx.pearl(); return;
  }
  if (k === "r" && (state.won || state.dead)) { const hs = state.hasSave; state = freshState(); state.menu = false; state.hasSave = hs; view.zoom = 0.85; return; }
  keys.add(k === "shift" ? "shift" : k);
});
window.addEventListener("keyup", (ev) => keys.delete(ev.key.toLowerCase()));
canvas.addEventListener("pointerdown", (ev) => {
  wakeAudio();
  if (state.menu) { state.menu = false; toast("Speak with Mara at Tidehaven Harbour."); return; }
  const dx = ev.clientX - canvas.width / 2, dy = ev.clientY - canvas.height / 2;
  state.player.face = Math.atan2(dy, dx);
  swingSword();
});
canvas.addEventListener("wheel", (ev) => {
  ev.preventDefault();
  view.zoom = Math.max(0.5, Math.min(1.35, view.zoom - Math.sign(ev.deltaY) * 0.07));
}, { passive: false });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt);
  ctx.fillStyle = "#14506e"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  paintWorld(ctx, canvas, state, decor);
  // Arrows above the world, under the HUD.
  ctx.strokeStyle = "#fff3c4"; ctx.lineWidth = 4; ctx.lineCap = "round";
  for (const a of state.arrows) {
    const sx = canvas.width / 2 + (a.x - view.x) * view.zoom;
    const sy = canvas.height / 2 + (a.y - view.y) * view.zoom;
    ctx.beginPath(); ctx.moveTo(sx, sy);
    ctx.lineTo(sx - a.vx * 0.045 * view.zoom, sy - a.vy * 0.045 * view.zoom); ctx.stroke();
  }
  paintHud(ctx, canvas, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
status.textContent = "Aurelia loaded. Speak with Mara at Tidehaven Harbour.";
