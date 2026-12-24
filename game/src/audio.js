// Synthesized sound: sea-and-meadow ambience, sword, bow, coin, quest chime.
// No audio files, starts on first key press (browser autoplay rules).
let ctx = null, master = null, muted = false, volume = 0.16;
export function setMuted(m){muted=m; if(master) master.gain.value=m?0:volume; return muted;}
export function isMuted(){return muted;}
export function cycleVolume(){volume=volume>=0.3?0.08:volume+0.08; if(master&&!muted)master.gain.value=volume; return Math.round(volume/0.32*100);}
export function wakeAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = muted ? 0 : volume; master.connect(ctx.destination);
    ambience();
  } catch { ctx = null; }
}
function tone(freq, dur, type = "sine", vol = 0.5, slide = 0, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain); gain.connect(master); osc.start(t0); osc.stop(t0 + dur + 0.05);
}
function ambience() {
  // Slow pentatonic plucks over a soft sea wash, looping quietly.
  const notes = [262, 330, 392, 494, 587, 494, 392, 330];
  let i = 0;
  const step = () => { if (!ctx) return;
    tone(notes[i % notes.length], 1.6, "triangle", 0.10);
    tone(notes[i % notes.length] / 2, 2.2, "sine", 0.06);
    i++; setTimeout(step, 2100); };
  step();
}
export const sfx = {
  swing: () => tone(620, 0.14, "sawtooth", 0.10, -420),
  bow: () => tone(880, 0.18, "triangle", 0.16, -520),
  hit: () => tone(150, 0.16, "square", 0.20, -70),
  hurt: () => tone(220, 0.25, "sawtooth", 0.20, -120),
  coin: () => { tone(988, 0.12, "sine", 0.24); tone(1319, 0.2, "sine", 0.22, 0, 0.09); },
  pearl: () => { tone(1175, 0.3, "sine", 0.2); tone(1568, 0.4, "sine", 0.16, 0, 0.1); },
  quest: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.42, "triangle", 0.24, 0, i * 0.13)),
  splash: () => tone(320, 0.3, "sine", 0.14, -180),
  gallop: () => tone(96, 0.09, "square", 0.07),
  level: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.5, "triangle", 0.22, 0, i * 0.11)),
};
