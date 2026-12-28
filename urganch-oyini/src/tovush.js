// Tovushlar: tugma, pul, dvigatel, shina. Hammasi kod bilan yasaladi. Ovozli chat balandligi bunga bog'liq emas
import { S, once, clamp, lerp, max, min, abs, random } from './umumiy.js';
let AC = null, bosh, eng, sg0 = null;
export const kontekst = () => AC;
/** Umumiy chiqish va oq shovqin (musiqa.js uchun) */
export const chiqish = () => bosh, shovqinB = () => shB; let shB = null;
const kuch = () => S.soz.mute ? 0 : S.soz.ov ?? .8;
export const kuchQoy = () => { if (bosh) bosh.gain.value = kuch(); };
export function tovushOch() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return AC; } AC = once(() => new AudioContext()); if (!AC) return null; bosh = AC.createGain(); bosh.gain.value = kuch(); bosh.connect(AC.destination);
  const o1 = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(), g2 = AC.createGain(); o1.type = 'sawtooth'; o2.type = 'square'; g2.gain.value = .35; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = 0; o1.connect(f); o2.connect(g2).connect(f); f.connect(g).connect(bosh); o1.start(); o2.start();
  const n = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; shB = n; const s = AC.createBufferSource(), bf = AC.createBiquadFilter(), sg = AC.createGain(); s.buffer = n; s.loop = true; bf.type = 'bandpass'; bf.frequency.value = 900; bf.Q.value = 1.4; sg.gain.value = 0; s.connect(bf).connect(sg).connect(bosh); s.start(); eng = { o1, o2, f, g, bf, sg }; return AC;
}
export const sound = (f = 660, d = .12, t = 'sine', v = .12, to) => { if (!AC || S.soz.mute) return; const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime; o.type = t; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g).connect(bosh); o.start(); o.stop(n + d); };
/** Mashina signali: ikki ohangli, bosib turguncha */
export function signal(on, kuchi = 1) {
  if (!AC || S.soz.mute) on = 0; if (!on) { if (sg0) { const { g, o } = sg0, n = AC.currentTime; g.gain.setTargetAtTime(0, n, .025); for (const q of o) q.stop(n + .2); sg0 = null; } return; } if (sg0) return; sg0 = gudok(kuchi);
}
/** Boshqa mashinaning qisqa signali: d - davomiyligi */
export function gudokQisqa(d = .35, v = .4) { if (!AC || S.soz.mute) return; const { g, o } = gudok(v), n = AC.currentTime; g.gain.setTargetAtTime(0, n + d, .03); for (const q of o) q.stop(n + d + .25); }
const gudok = v => { const g = AC.createGain(), f = AC.createBiquadFilter(), n = AC.currentTime; f.type = 'bandpass'; f.frequency.value = 1150; f.Q.value = .55; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.2 * v, n + .02); f.connect(g).connect(bosh); return { g, o: [[415, 'sawtooth'], [523, 'sawtooth'], [416.500, 'square']].map(([h, t]) => { const o = AC.createOscillator(); o.type = t; o.frequency.setValueAtTime(h * .96, n); o.frequency.linearRampToValueAtTime(h, n + .05); o.connect(f); o.start(); return o; }) }; };
export const coin = () => { sound(880, .1); setTimeout(() => sound(1320, .18), 80); };
export const xato = () => sound(160, .2, 'square', .06);
/** on: dvigatel yoniq, rpm 0..1, gas 0..1, v tezlik (m/s), sir: shina sirpanishi 0..1 */
export function dvigatel(on, rpm = 0, gas = 0, v = 0, sir = 0) { if (!eng) return; const q = (p, x, k = .12) => p.value = lerp(p.value, x, k); q(eng.g.gain, on ? .022 + gas * .03 + rpm * .012 : 0); const f = 34 + rpm * 118; q(eng.o1.frequency, f, .3); q(eng.o2.frequency, f * .5, .3); q(eng.f.frequency, 170 + rpm * 520 + gas * 260, .2); q(eng.sg.gain, on ? min(.05, v * .0011) + sir * .16 : 0, .2); q(eng.bf.frequency, 420 + v * 16 + sir * 900, .2); }
void clamp; void max; void abs;

const shuv = (d, v, f, tur = 'lowpass', at = 0) => { if (!AC || S.soz.mute) return; const s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(), n = AC.currentTime + at; s.buffer = shB; b.type = tur; b.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); s.connect(b).connect(g).connect(bosh); s.start(n, random()); s.stop(n + d); };
/** Momaqaldiroq: uzoqdan guldurash */
export const momaqaldiroq = (v = 1) => { shuv(.6, 1.1 * v, 520); shuv(2.6, 2 * v, 150, 'lowpass', .08); shuv(1.7, 1.3 * v, 230, 'lowpass', .5); };
export const hushtak = () => { sound(2350, .42, 'sine', .1, 2600); setTimeout(() => sound(2350, .3, 'sine', .09, 2550), 480); }, bagajT = () => { sound(120, .16, 'triangle', .14, 70); setTimeout(() => sound(85, .2, 'square', .05, 50), 220); }, kameraT = () => { shuv(.05, .2, 5000, 'highpass'); shuv(.06, .16, 4000, 'highpass', .09); }, eshikT = () => { shuv(.06, .25, 1900); shuv(.14, .4, 420, 'lowpass', .03); }, qadamT = v => shuv(.07, v, 620), zakazT = () => [523, 659, 784].forEach((f, i) => setTimeout(() => sound(f, .16, 'triangle', .11), i * 90)), yutuqT = () => [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => sound(f, .32, 'triangle', .1), i * 100));
