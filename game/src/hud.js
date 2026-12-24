// HUD, minimap, full parchment map, dialogue and end screens.
// Slim panels: the world, not the chrome, fills the cover screenshot.
import { WORLD, coastX, LAKE, ROADS, LANDMARKS, QUESTS } from "./config.js";

function panel(ctx, x, y, w, h, r = 16) {
  ctx.fillStyle = "rgba(18,30,34,0.82)";
  ctx.strokeStyle = "rgba(242,193,78,0.85)"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.stroke();
}
function text(ctx, s, x, y, size, color = "#fff8e1", align = "left", weight = 700) {
  ctx.font = `${weight} ${size}px Georgia, serif`; ctx.textAlign = align;
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function bar(ctx, x, y, w, frac, color, labelText) {
  ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.beginPath(); ctx.roundRect(x, y, w, 17, 8); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, Math.max(0, (w - 4) * Math.min(1, frac)), 13, 6); ctx.fill();
  text(ctx, labelText, x + w / 2, y + 14, 12, "#ffffff", "center", 800);
}

export function paintHud(ctx, canvas, state) {
  const W = canvas.width, H = canvas.height, p = state.player;
  // Identity + vitals, top-left, compact.
  panel(ctx, 14, 14, 308, 104);
  text(ctx, "AURELIA", 30, 48, 31, "#ffd76a");
  text(ctx, "Crown of the Tide · open world", 30, 70, 14.5, "#d8e6da", "left", 400);
  text(ctx, `Lv ${state.level}`, 306, 48, 22, "#ffd76a", "right");
  bar(ctx, 30, 80, 190, p.hp / p.maxHp, "#e85d2a", `HP ${Math.ceil(p.hp)} / ${p.maxHp}`);
  bar(ctx, 228, 80, 78, p.stamina / 100, "#35a3b8", "SPRINT");
  // Quest tracker, top-centre, one slim banner.
  const q = QUESTS[state.quest];
  if (q && !state.won) {
    const w = 560; panel(ctx, W / 2 - w / 2, 14, w, 78);
    text(ctx, `✦ QUEST ${state.quest + 1}/8 — ${q.title}`, W / 2, 44, 23, "#ffd76a", "center");
    const prog = q.need ? `  ·  ${Math.min(state.counters[q.key], q.need)}/${q.need}` : "";
    const dist = state.questTarget
      ? `  ·  ${Math.round(Math.hypot(p.x - state.questTarget.x, p.y - state.questTarget.y) / 10)}m` : "";
    text(ctx, q.goal + prog + dist, W / 2, 72, 16.5, "#eaf4ea", "center", 400);
  }
  paintMinimap(ctx, W - 244, 14, 230, 196, state);
  paintCompass(ctx, W, state);
  // Wallet + mode, bottom-right.
  panel(ctx, W - 300, H - 92, 286, 78);
  text(ctx, `◉ ${state.gold} gold   ◆ ${state.counters.pearls} pearls   ⚗ ${state.potions}`, W - 157, H - 58, 19, "#ffd76a", "center");
  const mode = state.mode === "horse" ? "Riding Comet — E dismount"
    : state.mode === "boat" ? "Sailing the Skiff — E dock" : "On foot — E ride / sail / talk";
  text(ctx, mode, W - 157, H - 30, 15.5, "#d8e6da", "center", 400);
  // Controls, bottom-left, two quiet lines.
  panel(ctx, 14, H - 92, 430, 78);
  text(ctx, "WASD move · Shift sprint · Space sword · F bow", 30, H - 58, 16.5, "#fff8e1", "left", 400);
  text(ctx, "E talk/ride/sail · Q potion · M map · J journal · P pause/settings", 30, H - 30, 16.5, "#fff8e1", "left", 400);
  if (state.toast && state.toastT > 0) {
    const w = Math.min(760, 60 + state.toast.length * 11);
    panel(ctx, W / 2 - w / 2, H - 168, w, 54, 27);
    text(ctx, state.toast, W / 2, H - 133, 22, "#ffe9a8", "center");
  }
  if (state.dialog) {
    panel(ctx, W / 2 - 430, H - 300, 860, 118, 20);
    text(ctx, `${state.dialog.name} — ${state.dialog.role}`, W / 2 - 398, H - 262, 22, "#ffd76a");
    text(ctx, `“${state.dialog.line}”`, W / 2 - 398, H - 226, 19, "#fff8e1", "left", 400);
    text(ctx, "E to close", W / 2 + 398, H - 200, 15, "#b9cdbd", "right", 400);
  }
  if (state.showJournal) paintJournal(ctx, canvas, state);
  if (state.menu) paintMenu(ctx, canvas, state);
  else if (state.paused) overlay(ctx, canvas, "Paused — Settings",
    `P resume · M map · N sound ${state.muted ? "OFF" : "ON"} · V volume · G effects ${state.effects ? "ON" : "OFF"} · S save`);
  if (state.won) overlay(ctx, canvas, "👑 Crown of the Tide restored",
    `Aurelia is whole again · ${state.gold} gold · level ${state.level} · R to play again`);
  if (state.dead) overlay(ctx, canvas, "The tide takes you…", "R to wake at Tidehaven Harbour");
  if (state.showMap) paintFullMap(ctx, canvas, state);
}

function overlay(ctx, canvas, title, sub) {
  ctx.fillStyle = "rgba(10,20,28,0.55)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  panel(ctx, canvas.width / 2 - 430, canvas.height / 2 - 96, 860, 192, 24);
  text(ctx, title, canvas.width / 2, canvas.height / 2 - 14, 44, "#ffd76a", "center");
  text(ctx, sub, canvas.width / 2, canvas.height / 2 + 42, 21, "#fff8e1", "center", 400);
}

function mapBase(ctx, x, y, w, h) {
  const sx = (wx) => x + (wx / WORLD.w) * w, sy = (wy) => y + (wy / WORLD.h) * h;
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.clip();
  ctx.fillStyle = "#1d7a9e"; ctx.fillRect(x, y, w, h);
  ctx.beginPath(); ctx.moveTo(sx(coastX(0)), y);
  for (let wy = 0; wy <= WORLD.h; wy += 120) ctx.lineTo(sx(coastX(wy)), sy(wy));
  ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y); ctx.closePath();
  ctx.fillStyle = "#7fbf5e"; ctx.fill();
  ctx.fillStyle = "#e8c87e"; ctx.beginPath();
  ctx.ellipse(sx(3500), sy(2680), w * 0.15, h * 0.14, -0.4, 0, 7); ctx.fill();
  ctx.fillStyle = "#2e8fb5"; ctx.beginPath();
  ctx.ellipse(sx(LAKE.x), sy(LAKE.y), (LAKE.rx / WORLD.w) * w, (LAKE.ry / WORLD.h) * h, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#d9b878"; ctx.lineWidth = Math.max(2, w / 90); ctx.lineJoin = "round";
  for (const road of ROADS) { ctx.beginPath();
    road.forEach(([wx, wy], i) => i ? ctx.lineTo(sx(wx), sy(wy)) : ctx.moveTo(sx(wx), sy(wy))); ctx.stroke(); }
  ctx.restore();
  return { sx, sy };
}

export function paintMinimap(ctx, x, y, w, h, state) {
  panel(ctx, x - 8, y - 8, w + 16, h + 44);
  const { sx, sy } = mapBase(ctx, x, y, w, h);
  for (const l of LANDMARKS) {
    ctx.fillStyle = "#fff8e1"; ctx.beginPath(); ctx.arc(sx(l.x), sy(l.y), 4.5, 0, 7); ctx.fill();
    ctx.strokeStyle = "#7a4a1e"; ctx.lineWidth = 1.6; ctx.stroke();
  }
  if (state.questTarget) {
    ctx.strokeStyle = "#ffcd40"; ctx.lineWidth = 2.6; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(sx(state.player.x), sy(state.player.y));
    ctx.lineTo(sx(state.questTarget.x), sy(state.questTarget.y)); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, "!", sx(state.questTarget.x), sy(state.questTarget.y) - 8, 20, "#ffcd40", "center", 900);
  }
  ctx.fillStyle = "#e85d2a"; ctx.beginPath();
  ctx.arc(sx(state.player.x), sy(state.player.y), 7, 0, 7); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, "AURELIA MAP · M", x + w / 2, y + h + 28, 16, "#ffd76a", "center");
}

export function paintFullMap(ctx, canvas, state) {
  const W = canvas.width, H = canvas.height;
  ctx.fillStyle = "rgba(10,20,28,0.62)"; ctx.fillRect(0, 0, W, H);
  const w = Math.min(W - 140, 1080), h = Math.min(H - 150, 640);
  const x = (W - w) / 2, y = (H - h) / 2 - 16;
  panel(ctx, x - 18, y - 58, w + 36, h + 118, 22);
  text(ctx, "✦  THE MAP OF AURELIA  ✦", W / 2, y - 20, 34, "#ffd76a", "center");
  const { sx, sy } = mapBase(ctx, x, y, w, h);
  for (const l of LANDMARKS) {
    ctx.fillStyle = "#b84a39"; ctx.beginPath(); ctx.arc(sx(l.x), sy(l.y), 7, 0, 7); ctx.fill();
    ctx.strokeStyle = "#fff8e1"; ctx.lineWidth = 2.4; ctx.stroke();
    text(ctx, `${l.icon} ${l.name}`, sx(l.x), sy(l.y) - 14, 19, "#17301f", "center");
  }
  if (state.questTarget) {
    ctx.strokeStyle = "#e8a812"; ctx.lineWidth = 4; ctx.setLineDash([9, 8]);
    ctx.beginPath(); ctx.moveTo(sx(state.player.x), sy(state.player.y));
    ctx.quadraticCurveTo((sx(state.player.x) + sx(state.questTarget.x)) / 2,
      Math.min(sy(state.player.y), sy(state.questTarget.y)) - 60,
      sx(state.questTarget.x), sy(state.questTarget.y));
    ctx.stroke(); ctx.setLineDash([]);
    text(ctx, "!", sx(state.questTarget.x), sy(state.questTarget.y) - 18, 34, "#e8a812", "center", 900);
  }
  ctx.fillStyle = "#e85d2a"; ctx.beginPath();
  ctx.arc(sx(state.player.x), sy(state.player.y), 10, 0, 7); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, "You are here", sx(state.player.x), sy(state.player.y) + 32, 18, "#17301f", "center");
  const q = QUESTS[state.quest];
  text(ctx, q ? `Quest ${state.quest + 1}/8 — ${q.title}: ${q.goal}   ·   M to close` : "M to close",
    W / 2, y + h + 42, 20, "#ffe9a8", "center", 400);
}

function paintCompass(ctx, W, state) {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const face = state.player.face;
  // Heading clockwise from north (screen y grows downward).
  const head = Math.atan2(Math.cos(face), -Math.sin(face));
  const pos = head / (Math.PI / 4);
  panel(ctx, W / 2 - 190, 100, 380, 34, 17);
  for (let i = -3; i <= 3; i++) {
    const idx = ((Math.round(pos) + i) % 8 + 8) % 8;
    const off = (Math.round(pos) + i - pos) * 52;
    text(ctx, dirs[idx], W / 2 + off, 123, i === 0 ? 19 : 14,
      i === 0 ? "#ffd76a" : "#b9cdbd", "center", 800);
  }
  if (state.questTarget) {
    const dx = state.questTarget.x - state.player.x, dy = state.questTarget.y - state.player.y;
    let rel = Math.atan2(dx, -dy) - head;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    const cx = W / 2 + Math.max(-170, Math.min(170, rel / (Math.PI / 4) * 52));
    text(ctx, "◆", cx, 96, 18, "#ffcd40", "center", 900);
  }
}
function paintMenu(ctx, canvas, state) {
  const W = canvas.width, H = canvas.height;
  ctx.fillStyle = "rgba(8,22,34,0.58)"; ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 430, H / 2 - 250, 860, 500, 28);
  text(ctx, "AURELIA", W / 2, H / 2 - 150, 92, "#ffd76a", "center", 900);
  text(ctx, "Crown of the Tide — an open-world adventure", W / 2, H / 2 - 102, 25, "#eaf4ea", "center", 400);
  text(ctx, "Ride Comet · sail the skiff · light the lighthouse · face the Crown Warden", W / 2, H / 2 - 58, 19, "#b9cdbd", "center", 400);
  text(ctx, "▶  ENTER — New Game", W / 2, H / 2 + 22, 32, "#ffffff", "center", 800);
  text(ctx, state.hasSave ? "▶  C — Continue saved game" : "C — Continue (no save yet)", W / 2, H / 2 + 76, 26,
    state.hasSave ? "#ffe9a8" : "#8aa393", "center", 700);
  text(ctx, "WASD move · Shift sprint · Space sword · F bow · E interact · M map · J journal", W / 2, H / 2 + 140, 18, "#d8e6da", "center", 400);
  text(ctx, "8 quests · 10 landmarks · horse + boat · boss fight · day, dusk, rain", W / 2, H / 2 + 178, 18, "#d8e6da", "center", 400);
}
function paintJournal(ctx, canvas, state) {
  const W = canvas.width, H = canvas.height;
  ctx.fillStyle = "rgba(10,20,28,0.62)"; ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 460, H / 2 - 300, 920, 600, 24);
  text(ctx, "✦ QUEST JOURNAL & INVENTORY ✦", W / 2, H / 2 - 248, 34, "#ffd76a", "center");
  QUESTS.forEach((q, i) => {
    const done = i < state.quest, now = i === state.quest;
    text(ctx, `${done ? "✓" : now ? "▶" : "·"} ${i + 1}. ${q.title} — ${q.goal}`, W / 2 - 420, H / 2 - 196 + i * 42, 21,
      done ? "#8fd08a" : now ? "#ffffff" : "#9db3a4", "left", now ? 800 : 400);
  });
  const inv = `Gold ${state.gold} · Pearls ${state.counters.pearls}/6 · Potions ${state.potions}` +
    `${state.hasKey ? " · Golden Key" : ""}${state.hasCrown ? " · Crown of the Tide" : ""} · Level ${state.level}`;
  text(ctx, inv, W / 2, H / 2 + 196, 22, "#ffe9a8", "center");
  text(ctx, "J to close · S save game · progress autosaves on quest complete", W / 2, H / 2 + 244, 18, "#b9cdbd", "center", 400);
}
