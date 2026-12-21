// Barcha tovushlar WebAudio bilan sintez qilinadi - tashqi fayl yo'q
let ac, master, eng, engG, eng2, filt, radioG, timer, step = 0, next = 0, note = 4;
export const opts = { sound: true, radio: true };
export function start() {
  if (ac) { if (ac.state !== 'running') ac.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  ac = new A(); master = ac.createGain(); master.gain.value = opts.sound ? .8 : 0; master.connect(ac.destination);
  eng = ac.createOscillator(); eng.type = 'sawtooth'; eng2 = ac.createOscillator(); eng2.type = 'square';
  filt = ac.createBiquadFilter(); filt.type = 'lowpass'; engG = ac.createGain(); engG.gain.value = 0;
  eng.connect(filt); eng2.connect(filt); filt.connect(engG); engG.connect(master); eng.start(); eng2.start();
  radioG = ac.createGain(); radioG.gain.value = 0; radioG.connect(master);
  timer = setInterval(radio, 90); ac.resume();
}
export function suspend(on) { if (ac) on ? ac.suspend() : ac.resume(); }
export function apply(playing) { if (!ac) return; master.gain.setTargetAtTime(opts.sound ? .8 : 0, ac.currentTime, .05); radioG.gain.setTargetAtTime(opts.radio && playing ? .32 : 0, ac.currentTime, .3); }
export function engine(speed, gas, on, electric) {
  if (!ac) return; const t = ac.currentTime, gear = speed < 8 ? 0 : speed < 16 ? 1 : speed < 25 ? 2 : 3, lo = [0, 8, 16, 25][gear], hi = [8, 16, 25, 42][gear];
  const f = electric ? 90 + speed * 14 : 42 + (speed - lo) / (hi - lo) * 55 + gear * 9 + gas * 8;
  eng.frequency.setTargetAtTime(f, t, .06); eng2.frequency.setTargetAtTime(f / 2, t, .06); filt.frequency.setTargetAtTime(180 + gas * 420 + speed * 9, t, .08);
  engG.gain.setTargetAtTime(on ? (electric ? .025 : .055) + gas * .045 : 0, t, .08);
}
function tone(f, d, type = 'sine', v = .2, at = 0, out = master, slide) {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02);
}
function noise(d, v, freq, at = 0, out = master) {
  if (!ac) return; const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = v; s.connect(f); f.connect(g); g.connect(out); s.start(ac.currentTime + at);
}
export const sfx = {
  horn() { tone(392, .35, 'square', .09); tone(494, .35, 'square', .09); },
  far() { tone(330, .3, 'square', .025); },
  crash(k) { noise(.45, Math.min(.9, .25 + k * .05), 900); tone(90, .2, 'triangle', .3, 0, master, 40); },
  tap() { tone(620, .06, 'triangle', .1); },
  order() { [523, 659, 784].forEach((f, i) => tone(f, .16, 'triangle', .14, i * .09)); },
  cash() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .2, 'triangle', .14, i * .07)); },
  door() { noise(.12, .5, 500); }, bad() { tone(260, .3, 'sawtooth', .09, 0, master, 150); },
};
// Radio: tasodifiy yuradigan original kuy va doira usuli
const SC = [220, 233.1, 277.2, 293.7, 329.6, 349.2, 392, 440, 466.2, 554.4, 587.3];
function radio() {
  if (!ac || ac.state !== 'running' || !opts.radio) { next = 0; return; }
  if (next < ac.currentTime) next = ac.currentTime + .05;
  while (next < ac.currentTime + .25) {
    const at = next - ac.currentTime, s = step % 16;
    if ([0, 6, 10].includes(s)) tone(95, .22, 'sine', .5, at, radioG, 55);
    if ([3, 4, 8, 12, 14].includes(s)) noise(.05, .22, 5200, at, radioG);
    if (s % 2 === 0 && Math.random() < .74) { note = Math.max(0, Math.min(SC.length - 1, note + (Math.random() * 5 | 0) - 2)); if (s === 0 && step % 64 === 0) note = 0; tone(SC[note], .42, 'triangle', .22, at, radioG); tone(SC[note] * 2, .16, 'sine', .07, at, radioG); }
    if (s === 0 || s === 8) tone(SC[step % 64 < 32 ? 0 : 3] / 2, .7, 'triangle', .2, at, radioG);
    next += .15; step++;
  }
}
