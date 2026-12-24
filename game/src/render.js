// All painting: layered terrain, tall landmarks with horizon silhouettes,
// depth-sorted actors, juice particles. Camera is a soft-follow zoom.
import { WORLD, coastX, LAKE, ROADS, HOUSES, LANDMARKS } from "./config.js";
import { isWater } from "./world.js";

export const view = { x: 980, y: 2240, zoom: 0.85, shake: 0 };
export function cameraFor(canvas, state) {
  const t = state.player;
  view.x += (t.x - view.x) * 0.08; view.y += (t.y - view.y) * 0.08;
  if (state.shot) { view.x = state.camX ?? t.x; view.y = state.camY ?? t.y; }
  const vw = canvas.width / view.zoom, vh = canvas.height / view.zoom;
  view.x = Math.max(vw / 2 - 500, Math.min(WORLD.w - vw / 2 + 500, view.x));
  view.y = Math.max(vh / 2 - 420, Math.min(WORLD.h - vh / 2 + 420, view.y));
  return { ox: canvas.width / 2 - view.x * view.zoom, oy: canvas.height / 2 - view.y * view.zoom, vw, vh };
}
const inView = (x, y, cam, m = 260) =>
  x > view.x - cam.vw / 2 - m && x < view.x + cam.vw / 2 + m &&
  y > view.y - cam.vh / 2 - m && y < view.y + cam.vh / 2 + m;

function paintTerrain(ctx, state, cam) {
  const t = state.time;
  // Sea with moving light bands.
  const sea = ctx.createLinearGradient(0, 0, 900, 0);
  sea.addColorStop(0, "#14506e"); sea.addColorStop(0.7, "#1d7a9e"); sea.addColorStop(1, "#35a3b8");
  ctx.fillStyle = sea; ctx.fillRect(-600, -500, WORLD.w + 1200, WORLD.h + 1000);
  ctx.strokeStyle = "rgba(255,255,255,0.20)"; ctx.lineWidth = 3;
  for (let i = 0; i < 46; i++) {
    const y = ((i * 173 + t * 22) % (WORLD.h + 200)) - 100;
    const x = ((i * 389) % 620) - 80 + Math.sin(t + i) * 14;
    if (!inView(x, y, cam, 420)) continue;
    ctx.beginPath(); ctx.arc(x, y, 34 + (i % 5) * 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  // Landmass east of the shoreline.
  ctx.beginPath(); ctx.moveTo(coastX(-500), -500);
  for (let y = -500; y <= WORLD.h + 500; y += 60) ctx.lineTo(coastX(y), y);
  ctx.lineTo(WORLD.w + 600, WORLD.h + 500); ctx.lineTo(WORLD.w + 600, -500); ctx.closePath();
  const land = ctx.createLinearGradient(600, 0, WORLD.w, WORLD.h);
  land.addColorStop(0, "#8fce6a"); land.addColorStop(0.45, "#6fbc57");
  land.addColorStop(0.8, "#57a04e"); land.addColorStop(1, "#e3c07a");
  ctx.fillStyle = land; ctx.fill();
  // Sand rim + foam edge.
  ctx.beginPath();
  for (let y = -500; y <= WORLD.h + 500; y += 60) { const x = coastX(y); y === -500 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  ctx.strokeStyle = "#f0d9a0"; ctx.lineWidth = 110; ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 7; ctx.stroke();
  // Meadow patches, dune field, pinewood floor, crop rows.
  ctx.fillStyle = "rgba(255,255,190,0.16)";
  for (let i = 0; i < 60; i++) {
    const x = 800 + ((i * 613) % 3200), y = 160 + ((i * 397) % 2700);
    if (inView(x, y, cam, 500)) { ctx.beginPath(); ctx.ellipse(x, y, 190, 90, i, 0, 7); ctx.fill(); }
  }
  ctx.fillStyle = "rgba(46,94,52,0.35)";
  ctx.beginPath(); ctx.ellipse(1500, 820, 660, 520, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#e8c87e"; ctx.beginPath(); ctx.ellipse(3500, 2680, 620, 420, -0.4, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(180,130,60,0.5)"; ctx.lineWidth = 5;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(3500, 2680, 90 + i * 58, 0.4, 2.6); ctx.stroke(); }
  for (let r = 0; r < 6; r++) {
    ctx.fillStyle = r % 2 ? "#d9a94f" : "#c99a3f";
    ctx.fillRect(1980, 1560 + r * 34, 380, 26);
  }
  // Mirror Lake + river.
  ctx.fillStyle = "#2e8fb5"; ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.beginPath();
  ctx.ellipse(LAKE.x - 90, LAKE.y - 70, LAKE.rx * 0.55, LAKE.ry * 0.4, -0.3, 0, 7); ctx.fill();
  ctx.strokeStyle = "#2e8fb5"; ctx.lineWidth = 84; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(2880, 2140); ctx.quadraticCurveTo(2620, 2220, 2380, 2280); ctx.stroke();
  // Roads.
  for (const road of ROADS) {
    ctx.strokeStyle = "#d9b878"; ctx.lineWidth = 54; ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.beginPath(); road.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    ctx.strokeStyle = "rgba(160,120,70,0.55)"; ctx.lineWidth = 4; ctx.setLineDash([26, 30]);
    ctx.beginPath(); road.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    ctx.setLineDash([]);
  }
  // Harbour dock planks reaching into the sea.
  ctx.fillStyle = "#8a5a2b"; ctx.fillRect(600, 2196, 300, 26); ctx.fillRect(600, 2286, 300, 26);
  ctx.fillStyle = "#6e4520";
  for (let x = 612; x < 900; x += 36) { ctx.fillRect(x, 2196, 5, 26); ctx.fillRect(x, 2286, 5, 26); }
}

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = "rgba(20,40,25,0.25)"; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
}
function tree(ctx, t, pine, time) {
  shadow(ctx, t.x + 14, t.y + 16, 34 * t.s, 12 * t.s);
  ctx.fillStyle = "#6e4520"; ctx.fillRect(t.x - 5 * t.s, t.y - 8 * t.s, 10 * t.s, 26 * t.s);
  const sway = Math.sin(time * 1.3 + t.x * 0.01) * 3;
  if (pine) {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ["#2c6e3e", "#35824a", "#41965a"][i];
      const w = (52 - i * 13) * t.s, y = t.y - (18 + i * 30) * t.s;
      ctx.beginPath(); ctx.moveTo(t.x - w + sway * i * 0.4, y);
      ctx.lineTo(t.x + w + sway * i * 0.4, y); ctx.lineTo(t.x + sway * i * 0.4, y - 52 * t.s);
      ctx.closePath(); ctx.fill();
    }
  } else {
    const greens = ["#4d9e4a", "#5cb457", "#71c465", "#8fd07a"];
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + t.tone * 3;
      ctx.fillStyle = greens[(i + Math.floor(t.tone * 4)) % 4];
      ctx.beginPath();
      ctx.arc(t.x + Math.cos(a) * 24 * t.s + sway, t.y - 42 * t.s + Math.sin(a) * 15 * t.s, 30 * t.s, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,220,0.5)";
    ctx.beginPath(); ctx.arc(t.x - 14 * t.s, t.y - 58 * t.s, 13 * t.s, 0, 7); ctx.fill();
  }
}
function house(ctx, h) {
  shadow(ctx, h.x + 18, h.y + h.h / 2 + 10, h.w * 0.62, 18);
  ctx.fillStyle = h.wall; ctx.fillRect(h.x - h.w / 2, h.y - h.h / 2, h.w, h.h);
  ctx.fillStyle = "rgba(0,0,0,0.10)"; ctx.fillRect(h.x, h.y - h.h / 2, h.w / 2, h.h);
  // Tall pitched roof with ridge, chimney and lit windows: reads as a home.
  ctx.fillStyle = h.roof; ctx.beginPath();
  ctx.moveTo(h.x - h.w / 2 - 16, h.y - h.h / 2 + 8);
  ctx.lineTo(h.x, h.y - h.h / 2 - 58); ctx.lineTo(h.x + h.w / 2 + 16, h.y - h.h / 2 + 8);
  ctx.lineTo(h.x + h.w / 2 - 6, h.y - h.h / 2 + 30); ctx.lineTo(h.x - h.w / 2 + 6, h.y - h.h / 2 + 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.beginPath();
  ctx.moveTo(h.x - h.w / 2 - 16, h.y - h.h / 2 + 8); ctx.lineTo(h.x, h.y - h.h / 2 - 58);
  ctx.lineTo(h.x, h.y - h.h / 2 + 30); ctx.lineTo(h.x - h.w / 2 + 6, h.y - h.h / 2 + 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a8f98"; ctx.fillRect(h.x + h.w / 4, h.y - h.h / 2 - 52, 18, 34);
  ctx.fillStyle = "#5a3a1e"; ctx.fillRect(h.x - 15, h.y + h.h / 2 - 52, 30, 52);
  ctx.fillStyle = "#ffd76a";
  ctx.fillRect(h.x - h.w / 2 + 16, h.y - 12, 24, 24); ctx.fillRect(h.x + h.w / 2 - 40, h.y - 12, 24, 24);
  ctx.strokeStyle = "#5a3a1e"; ctx.lineWidth = 3;
  ctx.strokeRect(h.x - h.w / 2 + 16, h.y - 12, 24, 24); ctx.strokeRect(h.x + h.w / 2 - 40, h.y - 12, 24, 24);
  label(ctx, h.label, h.x, h.y - h.h / 2 - 70, 19, "rgba(255,248,225,0.95)");
}
export function label(ctx, text, x, y, size = 21, color = "#fff8e1") {
  ctx.font = `700 ${size}px Georgia, serif`; ctx.textAlign = "center";
  ctx.lineWidth = 5; ctx.strokeStyle = "rgba(24,34,28,0.75)";
  ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y);
}

function landmark(ctx, l, state) {
  const { x, y } = l, t = state.time;
  if (l.kind === "castle") {
    shadow(ctx, x, y + 150, 300, 42);
    ctx.fillStyle = "#7d8aa0"; ctx.fillRect(x - 230, y - 60, 460, 220);
    ctx.fillStyle = "#93a3ba"; ctx.fillRect(x - 230, y - 60, 230, 220);
    for (const dx of [-230, 150]) {
      ctx.fillStyle = "#8595ad"; ctx.fillRect(x + dx, y - 240, 80, 400);
      ctx.fillStyle = "#b84a39"; ctx.beginPath();
      ctx.moveTo(x + dx - 14, y - 240); ctx.lineTo(x + dx + 40, y - 330); ctx.lineTo(x + dx + 94, y - 240);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd76a"; ctx.fillRect(x + dx + 26, y - 190, 28, 40);
    }
    ctx.fillStyle = "#6b7a92"; ctx.fillRect(x - 70, y - 300, 140, 460);
    ctx.fillStyle = "#8e3b2c"; ctx.beginPath();
    ctx.moveTo(x - 92, y - 300); ctx.lineTo(x, y - 430); ctx.lineTo(x + 92, y - 300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f2c14e"; ctx.beginPath();
    ctx.moveTo(x, y - 430); ctx.lineTo(x + 74, y - 408 + Math.sin(t * 4) * 5); ctx.lineTo(x, y - 386);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd76a";
    for (let i = 0; i < 4; i++) ctx.fillRect(x - 38 + (i % 2) * 52, y - 240 + Math.floor(i / 2) * 90, 26, 38);
    ctx.fillStyle = state.gateOpen ? "#2c2118" : "#4a3220";
    ctx.beginPath(); ctx.arc(x, y + 160, 62, Math.PI, 0); ctx.lineTo(x + 62, y + 160); ctx.lineTo(x - 62, y + 160); ctx.fill();
    if (!state.gateOpen) { ctx.strokeStyle = "#2c2118"; ctx.lineWidth = 6;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 24, y + 104); ctx.lineTo(x + i * 24, y + 160); ctx.stroke(); } }
  } else if (l.kind === "light") {
    ctx.fillStyle = "#cbb98f"; ctx.beginPath(); ctx.ellipse(x, y + 40, 170, 90, 0, 0, 7); ctx.fill();
    shadow(ctx, x, y + 46, 90, 20);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? "#e8e2d4" : "#c94f3d";
      const w = 62 - i * 7; ctx.fillRect(x - w / 2, y - i * 62, w, 62);
    }
    ctx.fillStyle = "#33404f"; ctx.fillRect(x - 34, y - 356, 68, 48);
    ctx.fillStyle = state.lighthouseLit ? "#ffe98a" : "#9fb6c4"; ctx.fillRect(x - 22, y - 348, 44, 32);
    ctx.fillStyle = "#b84a39"; ctx.beginPath();
    ctx.moveTo(x - 46, y - 356); ctx.lineTo(x, y - 416); ctx.lineTo(x + 46, y - 356); ctx.closePath(); ctx.fill();
    if (state.lighthouseLit) {
      const a = t * 0.55;
      const g = ctx.createRadialGradient(x, y - 332, 10, x, y - 332, 620);
      g.addColorStop(0, "rgba(255,233,138,0.55)"); g.addColorStop(1, "rgba(255,233,138,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y - 332);
      ctx.arc(x, y - 332, 620, a - 0.16, a + 0.16); ctx.closePath(); ctx.fill();
    }
  } else if (l.kind === "peak") {
    shadow(ctx, x, y + 190, 340, 46);
    ctx.fillStyle = "#6e5a52"; ctx.beginPath();
    ctx.moveTo(x - 360, y + 200); ctx.lineTo(x, y - 380); ctx.lineTo(x + 360, y + 200); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#857068"; ctx.beginPath();
    ctx.moveTo(x - 360, y + 200); ctx.lineTo(x, y - 380); ctx.lineTo(x, y + 200); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f4f6f8"; ctx.beginPath();
    ctx.moveTo(x - 92, y - 232); ctx.lineTo(x, y - 380); ctx.lineTo(x + 92, y - 232);
    ctx.lineTo(x + 40, y - 262); ctx.lineTo(x, y - 226); ctx.lineTo(x - 44, y - 266); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255,${120 + Math.sin(t * 3) * 40},60,0.95)`;
    ctx.beginPath(); ctx.ellipse(x, y - 372, 34, 12, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "#e85d2a"; ctx.lineWidth = 9; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + 20, y - 360); ctx.quadraticCurveTo(x + 90, y - 160, x + 60, y + 60); ctx.stroke();
  } else if (l.kind === "mill") {
    shadow(ctx, x, y + 110, 120, 24);
    ctx.fillStyle = "#e8dcc0"; ctx.beginPath();
    ctx.moveTo(x - 62, y + 110); ctx.lineTo(x - 38, y - 150); ctx.lineTo(x + 38, y - 150); ctx.lineTo(x + 62, y + 110);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8e3b2c"; ctx.beginPath();
    ctx.moveTo(x - 58, y - 150); ctx.lineTo(x, y - 224); ctx.lineTo(x + 58, y - 150); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(x, y - 138); ctx.rotate(t * 0.7);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2); ctx.fillStyle = "#f6e8d8";
      ctx.fillRect(-9, -168, 18, 150); ctx.fillRect(9, -168, 44, 62);
    }
    ctx.restore();
    ctx.fillStyle = "#5a3a1e"; ctx.beginPath(); ctx.arc(x, y - 138, 15, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffd76a"; ctx.fillRect(x - 13, y - 40, 26, 30);
  } else if (l.kind === "shrine") {
    shadow(ctx, x, y + 90, 210, 34);
    ctx.fillStyle = "#d8cdb4"; ctx.beginPath(); ctx.ellipse(x, y + 70, 230, 66, 0, 0, 7); ctx.fill();
    for (const dx of [-150, -52, 52, 150]) {
      ctx.fillStyle = "#efe6d0"; ctx.fillRect(x + dx - 17, y - 170, 34, 240);
      ctx.fillStyle = "#c9bb98"; ctx.fillRect(x + dx - 24, y - 186, 48, 18);
    }
    ctx.fillStyle = "#efe6d0"; ctx.fillRect(x - 196, y - 222, 392, 34);
    ctx.fillStyle = "#b84a39"; ctx.beginPath();
    ctx.moveTo(x - 220, y - 222); ctx.lineTo(x, y - 318); ctx.lineTo(x + 220, y - 222); ctx.closePath(); ctx.fill();
    const glow = 0.6 + Math.sin(t * 2.4) * 0.25;
    ctx.fillStyle = `rgba(255,215,106,${glow})`;
    ctx.beginPath(); ctx.arc(x, y - 60, 30, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.arc(x, y - 60, 15, 0, 7); ctx.fill();
  }
  if (l.kind !== "town") label(ctx, `${l.icon} ${l.name}`, x, y - (l.kind === "castle" ? 470 : l.kind === "peak" ? 430 : 360), 27);
  else label(ctx, `${l.icon} ${l.name}`, x, y - 215, 30);
}

function person(ctx, p, time, isPlayer) {
  const bob = p.moving ? Math.abs(Math.sin(time * 10 + p.x * 0.02)) * 5 : Math.sin(time * 2 + p.x) * 1.5;
  shadow(ctx, p.x, p.y + 26, 24, 8);
  ctx.fillStyle = p.hue || "#2e6f8e";
  ctx.beginPath(); ctx.moveTo(p.x - 17, p.y + 24 - bob); ctx.lineTo(p.x - 11, p.y - 22 - bob);
  ctx.lineTo(p.x + 11, p.y - 22 - bob); ctx.lineTo(p.x + 17, p.y + 24 - bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f2c79b"; ctx.beginPath(); ctx.arc(p.x, p.y - 36 - bob, 15, 0, 7); ctx.fill();
  ctx.fillStyle = isPlayer ? "#f2c14e" : "#5a3a1e";
  ctx.beginPath(); ctx.arc(p.x, p.y - 42 - bob, 16, Math.PI, 0); ctx.fill();
  if (isPlayer) {
    ctx.fillStyle = "#e85d2a"; ctx.beginPath();
    ctx.moveTo(p.x - 14, p.y - 20 - bob); ctx.lineTo(p.x - 34 - Math.sin(time * 6) * 5, p.y + 16 - bob);
    ctx.lineTo(p.x - 4, p.y + 8 - bob); ctx.closePath(); ctx.fill();
    if (p.swing > 0) {
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(p.x, p.y - 8, 62, p.face - 1.2, p.face + 0.7); ctx.stroke();
    }
    ctx.strokeStyle = "#dfe6ee"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(p.x + 16, p.y - 6 - bob);
    ctx.lineTo(p.x + 16 + Math.cos(p.face) * 38, p.y - 6 - bob + Math.sin(p.face) * 38); ctx.stroke();
  }
}
function horse(ctx, h, time) {
  const gallop = h.moving ? Math.sin(time * 13) * 7 : 0;
  shadow(ctx, h.x, h.y + 34, 58, 14);
  ctx.strokeStyle = "#5a3a1e"; ctx.lineWidth = 9; ctx.lineCap = "round";
  for (const [dx, ph] of [[-34, 0], [-22, 2], [30, 1], [42, 3]]) {
    ctx.beginPath(); ctx.moveTo(h.x + dx, h.y + 8);
    ctx.lineTo(h.x + dx + Math.sin(time * 13 + ph) * (h.moving ? 15 : 0), h.y + 38); ctx.stroke();
  }
  ctx.fillStyle = "#8a5a33"; ctx.beginPath(); ctx.ellipse(h.x, h.y - 8 + gallop * 0.3, 58, 27, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#a06a3d"; ctx.beginPath(); ctx.ellipse(h.x - 6, h.y - 18 + gallop * 0.3, 44, 19, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(h.x + 52, h.y - 26 + gallop * 0.3); ctx.rotate(0.6);
  ctx.fillStyle = "#8a5a33"; ctx.fillRect(-13, -44, 26, 52);
  ctx.fillStyle = "#6e4520"; ctx.fillRect(-15, -58, 30, 22);
  ctx.restore();
  ctx.strokeStyle = "#4a2f18"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(h.x - 56, h.y - 18); ctx.quadraticCurveTo(h.x - 84, h.y + 8, h.x - 72, h.y + 34); ctx.stroke();
  ctx.fillStyle = "#b84a39"; ctx.fillRect(h.x - 24, h.y - 38 + gallop * 0.3, 46, 20);
  ctx.fillStyle = "#f2c14e"; ctx.fillRect(h.x - 24, h.y - 22 + gallop * 0.3, 46, 5);
}
function boat(ctx, b, time) {
  const rock = Math.sin(time * 1.8 + b.x * 0.01) * 4;
  ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(b.x, b.y + 30, 92 + Math.sin(time * 2) * 8, 20, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = "#6e4520"; ctx.beginPath();
  ctx.moveTo(b.x - 86, b.y + rock); ctx.lineTo(b.x + 86, b.y + rock);
  ctx.lineTo(b.x + 54, b.y + 40 + rock); ctx.lineTo(b.x - 54, b.y + 40 + rock); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a5a2b"; ctx.fillRect(b.x - 86, b.y - 8 + rock, 172, 12);
  ctx.strokeStyle = "#4a2f18"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(b.x, b.y + rock); ctx.lineTo(b.x, b.y - 168 + rock); ctx.stroke();
  ctx.fillStyle = "#fff6e0"; ctx.beginPath();
  ctx.moveTo(b.x + 6, b.y - 164 + rock); ctx.lineTo(b.x + 6, b.y - 16 + rock);
  ctx.lineTo(b.x + 82, b.y - 16 + rock); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f2c14e"; ctx.beginPath();
  ctx.moveTo(b.x + 6, b.y - 164 + rock); ctx.lineTo(b.x + 46, b.y - 100 + rock);
  ctx.lineTo(b.x + 6, b.y - 70 + rock); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#b84a39"; ctx.beginPath();
  ctx.moveTo(b.x, b.y - 168 + rock); ctx.lineTo(b.x + 52, b.y - 154 + rock + Math.sin(time * 5) * 4);
  ctx.lineTo(b.x, b.y - 140 + rock); ctx.closePath(); ctx.fill();
}
function enemy(ctx, e, time) {
  shadow(ctx, e.x, e.y + 26, e.kind === "warden" ? 52 : 36, 11);
  const flash = e.flash > 0;
  if (e.kind === "crab") {
    ctx.fillStyle = flash ? "#fff" : "#d1603d";
    ctx.beginPath(); ctx.ellipse(e.x, e.y, 34, 22, 0, 0, 7); ctx.fill();
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.arc(e.x + s * 44, e.y - 16 + Math.sin(time * 6 + s) * 5, 17, 0, 7); ctx.fill();
      ctx.strokeStyle = "#a84a2c"; ctx.lineWidth = 5;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(e.x + s * 26, e.y + 8 + i * 6);
        ctx.lineTo(e.x + s * 52, e.y + 24 + i * 7); ctx.stroke(); }
    }
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(e.x - 11, e.y - 24, 7, 0, 7); ctx.arc(e.x + 11, e.y - 24, 7, 0, 7); ctx.fill();
    ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(e.x - 11, e.y - 24, 3, 0, 7); ctx.arc(e.x + 11, e.y - 24, 3, 0, 7); ctx.fill();
  } else {
    const s = e.kind === "warden" ? 1.7 : 1;
    ctx.fillStyle = flash ? "#ffffff" : e.kind === "warden" ? "#3a3f52" : "#5d6470";
    ctx.beginPath(); ctx.ellipse(e.x, e.y, 44 * s, 24 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(e.x + 42 * s, e.y - 16 * s, 20 * s, 0, 7); ctx.fill();
    ctx.fillStyle = flash ? "#fff" : "#454b58";
    for (const dx of [-16, 6]) { ctx.beginPath();
      ctx.moveTo(e.x + (42 + dx) * s, e.y - 30 * s); ctx.lineTo(e.x + (48 + dx) * s, e.y - 52 * s);
      ctx.lineTo(e.x + (56 + dx) * s, e.y - 28 * s); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = "#ffcf4d"; ctx.beginPath(); ctx.arc(e.x + 50 * s, e.y - 18 * s, 4 * s, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 3; i++) { ctx.beginPath();
      ctx.moveTo(e.x + (56 + i * 7) * s, e.y - 6 * s); ctx.lineTo(e.x + (59 + i * 7) * s, e.y + 4 * s);
      ctx.lineTo(e.x + (62 + i * 7) * s, e.y - 6 * s); ctx.closePath(); ctx.fill(); }
    if (e.kind === "warden") {
      ctx.fillStyle = "#f2c14e";
      ctx.beginPath(); ctx.moveTo(e.x - 26, e.y - 38); ctx.lineTo(e.x - 26, e.y - 66);
      ctx.lineTo(e.x - 8, e.y - 46); ctx.lineTo(e.x + 8, e.y - 72); ctx.lineTo(e.x + 24, e.y - 46);
      ctx.lineTo(e.x + 26, e.y - 66); ctx.lineTo(e.x + 26, e.y - 38); ctx.closePath(); ctx.fill();
    }
  }
  // Health bar only once hurt, so screenshots stay clean until combat.
  if (e.hp < e.maxHp) {
    ctx.fillStyle = "rgba(20,20,20,0.65)"; ctx.fillRect(e.x - 38, e.y - 74, 76, 10);
    ctx.fillStyle = "#e85d2a"; ctx.fillRect(e.x - 36, e.y - 72, 72 * Math.max(0, e.hp / e.maxHp), 6);
  }
}

export function paintWorld(ctx, canvas, state, decor) {
  const cam = cameraFor(canvas, state);
  const shakeX = view.shake ? (Math.random() - 0.5) * view.shake : 0;
  const shakeY = view.shake ? (Math.random() - 0.5) * view.shake : 0;
  ctx.save(); ctx.translate(cam.ox + shakeX, cam.oy + shakeY); ctx.scale(view.zoom, view.zoom);
  paintTerrain(ctx, state, cam);
  // Golden route to the current quest target.
  const q = state.questTarget;
  if (q) {
    ctx.strokeStyle = "rgba(255,205,64,0.95)"; ctx.lineWidth = 7; ctx.setLineDash([4, 26]);
    ctx.lineCap = "round"; ctx.lineDashOffset = -state.time * 60;
    ctx.beginPath(); ctx.moveTo(state.player.x, state.player.y);
    ctx.quadraticCurveTo((state.player.x + q.x) / 2, Math.min(state.player.y, q.y) - 160, q.x, q.y);
    ctx.stroke(); ctx.setLineDash([]);
    const pulse = 26 + Math.sin(state.time * 4) * 7;
    ctx.strokeStyle = "#ffcd40"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(q.x, q.y, pulse, 0, 7); ctx.stroke();
    ctx.fillStyle = "#ffcd40"; ctx.font = "900 54px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("!", q.x, q.y - 52 - Math.abs(Math.sin(state.time * 3)) * 14);
  }
  // Ground dressing.
  for (const g of decor.grass) if (inView(g.x, g.y, cam, 60)) {
    ctx.strokeStyle = g.tone > 0.5 ? "#4d9e4a" : "#3f8a42"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - 5, g.y - 15);
    ctx.moveTo(g.x + 6, g.y); ctx.lineTo(g.x + 10, g.y - 13); ctx.stroke();
  }
  for (const f of decor.flowers) if (inView(f.x, f.y, cam, 60)) {
    ctx.fillStyle = f.hue; ctx.beginPath(); ctx.arc(f.x, f.y, 5, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.arc(f.x, f.y, 2, 0, 7); ctx.fill();
  }
  for (const f of decor.fences) if (inView(f.x, f.y, cam, 80)) {
    ctx.fillStyle = "#8a5a2b"; ctx.fillRect(f.x, f.y - 26, 7, 34); ctx.fillRect(f.x - 4, f.y - 18, 40, 6);
  }
  // Market stalls with striped awnings around the two towns.
  const stalls = [[1050, 2080, "#b84a39"], [880, 2240, "#2e6f8e"], [1120, 2320, "#c47b2d"],
    [1560, 1780, "#7a4a8e"], [1420, 1920, "#3f7d4e"], [1700, 1940, "#b84a39"]];
  for (const [x, y, c] of stalls) {
    if (!inView(x, y, cam)) continue;
    shadow(ctx, x, y + 34, 62, 13);
    ctx.fillStyle = "#8a5a2b"; ctx.fillRect(x - 52, y, 104, 34);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? "#fff6e0" : c;
      ctx.beginPath(); ctx.moveTo(x - 62 + i * 21, y - 6); ctx.lineTo(x - 52 + i * 21, y - 44);
      ctx.lineTo(x - 31 + i * 21, y - 44); ctx.lineTo(x - 41 + i * 21, y - 6); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = "#f2c14e";
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x - 36 + i * 18, y + 14, 7, 0, 7); ctx.fill(); }
  }
  // Collectibles, chests, braziers.
  for (const p of state.pearls) if (!p.taken && inView(p.x, p.y, cam)) {
    const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 46);
    g.addColorStop(0, "rgba(160,240,255,0.95)"); g.addColorStop(1, "rgba(160,240,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 46, 0, 7); ctx.fill();
    ctx.fillStyle = "#eafcff"; ctx.beginPath(); ctx.arc(p.x, p.y - 6 + Math.sin(state.time * 3 + p.x) * 4, 11, 0, 7); ctx.fill();
  }
  for (const c of state.chests) if (inView(c.x, c.y, cam)) {
    shadow(ctx, c.x, c.y + 22, 40, 10);
    ctx.fillStyle = c.open ? "#6e4520" : "#8a5a2b"; ctx.fillRect(c.x - 34, c.y - 16, 68, 38);
    ctx.fillStyle = c.open ? "#8a5a2b" : "#a06a3d"; ctx.fillRect(c.x - 34, c.y - (c.open ? 44 : 30), 68, 16);
    ctx.fillStyle = "#f2c14e"; ctx.fillRect(c.x - 8, c.y - 18, 16, 20);
    if (!c.open) label(ctx, "✦ chest", c.x, c.y - 48, 19);
  }
  for (const b of state.braziers) if (inView(b.x, b.y, cam)) {
    ctx.fillStyle = "#5d6470"; ctx.fillRect(b.x - 8, b.y - 30, 16, 52);
    ctx.beginPath(); ctx.ellipse(b.x, b.y - 34, 30, 12, 0, 0, 7); ctx.fill();
    if (b.lit) {
      const fl = Math.sin(state.time * 11 + b.x) * 6;
      ctx.fillStyle = "#ff9a3d"; ctx.beginPath();
      ctx.moveTo(b.x - 18, b.y - 38); ctx.quadraticCurveTo(b.x + fl, b.y - 104, b.x + 18, b.y - 38);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffe98a"; ctx.beginPath();
      ctx.moveTo(b.x - 9, b.y - 38); ctx.quadraticCurveTo(b.x + fl * 0.5, b.y - 78, b.x + 9, b.y - 38);
      ctx.closePath(); ctx.fill();
    } else label(ctx, "brazier · E", b.x, b.y - 62, 19);
  }
  // Depth-sorted tall things and actors.
  const drawables = [];
  for (const h of HOUSES) if (inView(h.x, h.y, cam, 420)) drawables.push([h.y + 60, () => house(ctx, h)]);
  for (const l of LANDMARKS) if (inView(l.x, l.y, cam, 900)) drawables.push([l.y + 120, () => landmark(ctx, l, state)]);
  for (const t of decor.trees) if (inView(t.x, t.y, cam)) drawables.push([t.y, () => tree(ctx, t, false, state.time)]);
  for (const t of decor.pines) if (inView(t.x, t.y, cam)) drawables.push([t.y, () => tree(ctx, t, true, state.time)]);
  for (const p of decor.palms) if (inView(p.x, p.y, cam)) drawables.push([p.y, () => {
    shadow(ctx, p.x + 16, p.y + 14, 36, 10);
    ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 9; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(p.x + p.lean * 36, p.y - 46 * p.s, p.x + p.lean * 66, p.y - 78 * p.s); ctx.stroke();
    const tx = p.x + p.lean * 66, ty = p.y - 78 * p.s;
    ctx.strokeStyle = "#3f9e57"; ctx.lineWidth = 5.5;
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + Math.sin(state.time * 1.6 + p.x) * 0.06;
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * 34, ty + Math.sin(a) * 17 - 15, tx + Math.cos(a) * 56, ty + Math.sin(a) * 30 + 11);
      ctx.stroke(); }
  }]);
  for (const r of decor.rocks) if (inView(r.x, r.y, cam)) drawables.push([r.y, () => {
    shadow(ctx, r.x + 8, r.y + 10, 30 * r.s, 9 * r.s);
    ctx.fillStyle = r.tone > 0.5 ? "#98a0ac" : "#7d8593";
    ctx.beginPath(); ctx.moveTo(r.x - 30 * r.s, r.y + 12 * r.s); ctx.lineTo(r.x - 12 * r.s, r.y - 26 * r.s);
    ctx.lineTo(r.x + 18 * r.s, r.y - 20 * r.s); ctx.lineTo(r.x + 32 * r.s, r.y + 12 * r.s);
    ctx.closePath(); ctx.fill();
  }]);
  for (const lamp of decor.lamps) if (inView(lamp.x, lamp.y, cam)) drawables.push([lamp.y, () => {
    ctx.strokeStyle = "#33404f"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(lamp.x, lamp.y); ctx.lineTo(lamp.x, lamp.y - 74); ctx.stroke();
    const g = ctx.createRadialGradient(lamp.x, lamp.y - 84, 2, lamp.x, lamp.y - 84, 52);
    g.addColorStop(0, "rgba(255,215,106,0.95)"); g.addColorStop(1, "rgba(255,215,106,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lamp.x, lamp.y - 84, 52, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(lamp.x, lamp.y - 84, 10, 0, 7); ctx.fill();
  }]);
  for (const n of state.npcs) if (inView(n.x, n.y, cam)) drawables.push([n.y, () => {
    person(ctx, n, state.time, false);
    label(ctx, n.name, n.x, n.y - 66, 20);
    
  }]);
  for (const e of state.enemies) if (e.hp > 0 && inView(e.x, e.y, cam)) drawables.push([e.y, () => enemy(ctx, e, state.time)]);
  if (inView(state.boat.x, state.boat.y, cam, 420)) drawables.push([state.boat.y + 30, () => boat(ctx, state.boat, state.time)]);
  if (inView(state.horse.x, state.horse.y, cam, 420)) drawables.push([state.horse.y + 20, () => {
    horse(ctx, state.horse, state.time);
    if (state.mode !== "horse") label(ctx, "Comet · E to ride", state.horse.x, state.horse.y - 84, 20);
  }]);
  drawables.push([state.player.y + 24, () => {
    if (state.mode === "foot") { person(ctx, state.player, state.time, true);
      label(ctx, "You · Tide Ranger", state.player.x, state.player.y - 78, 21); }
    else if (state.mode === "horse") {
      const p = { ...state.player, x: state.horse.x, y: state.horse.y - 52, moving: false };
      person(ctx, p, state.time, true);
      label(ctx, "You · riding Comet", state.horse.x, state.horse.y - 128, 21);
    } else {
      const p = { ...state.player, x: state.boat.x - 30, y: state.boat.y - 26, moving: false };
      person(ctx, p, state.time, true);
      label(ctx, "You · sailing the Skiff", state.boat.x, state.boat.y - 210, 21);
    }
  }]);
  drawables.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn());
  // Particles: dust, sparks, splashes, heal motes.
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Gulls over the coast, cloud shadows drifting over the land.
  ctx.strokeStyle = "rgba(255,255,255,0.95)"; ctx.lineWidth = 4; ctx.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const gx = 260 + ((i * 211 + state.time * 46) % 900), gy = 420 + i * 290 + Math.sin(state.time * 2 + i) * 26;
    if (!inView(gx, gy, cam, 200)) continue;
    const flap = Math.sin(state.time * 7 + i * 2) * 9;
    ctx.beginPath(); ctx.moveTo(gx - 20, gy + flap); ctx.quadraticCurveTo(gx, gy - 8, gx, gy);
    ctx.quadraticCurveTo(gx, gy - 8, gx + 20, gy + flap); ctx.stroke();
  }
  ctx.fillStyle = "rgba(30,50,60,0.13)";
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 977 + state.time * 34) % (WORLD.w + 800)) - 400, cy = 300 + i * 470;
    if (inView(cx, cy, cam, 700)) { ctx.beginPath(); ctx.ellipse(cx, cy, 330, 110, 0.3, 0, 7); ctx.fill(); }
  }
  ctx.restore();
  // Warm horizon vignette + day tint.
  const vg = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, canvas.height * 0.42,
    canvas.width / 2, canvas.height / 2, canvas.height * 0.95);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(16,28,38,0.34)");
  ctx.fillStyle = vg; ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (state.dusk > 0) { ctx.fillStyle = `rgba(255,140,60,${state.dusk * 0.16})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height); }
  if (state.night > 0.02) { ctx.fillStyle = `rgba(10,18,52,${state.night * 0.42})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height); }
  if (state.weather > 0.03 && state.effects !== false) {
    ctx.strokeStyle = `rgba(190,225,255,${0.25 + state.weather * 0.4})`; ctx.lineWidth = 2;
    ctx.beginPath();
    const drops = Math.floor(90 * state.weather);
    for (let i = 0; i < drops; i++) {
      const rx = ((i * 173 + state.time * 620) % (canvas.width + 120)) - 60;
      const ry = ((i * 257 + state.time * 980) % (canvas.height + 80)) - 40;
      ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 22);
    }
    ctx.stroke();
    ctx.fillStyle = `rgba(40,60,80,${state.weather * 0.14})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}
export { isWater };
