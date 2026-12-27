// Musiqa, fon tovushlari (qush, shamol, bozor shovqini, chigirtka, kanal suvi, yomg'ir), sirena va o'zbekcha gaplar.
// Kuylar kod bilan yaratilgan (assets/ovoz/m_*), fon tovushlari shu yerda sintez qilinadi
import { S, G, P, car, mode, random, min, max, abs, hypot, clamp } from './umumiy.js';
import { kontekst, chiqish, shovqinB } from './tovush.js';
import { fayl } from './fayl.js';
import { hudud } from './dunyo.js';
const xotira = {}, kut = {};
/** Ovoz faylini yuklab, ochib beradi. Kuylar xotirada bittadan turadi */
const ol = (n, saqla = true) => { const A = kontekst(); if (!A) return Promise.resolve(null); if (xotira[n]) return Promise.resolve(xotira[n]); return kut[n] ||= fetch(fayl(`assets/ovoz/${n}.mp3`)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((k, x) => A.decodeAudioData(b, k, x))).then(b => { delete kut[n]; if (saqla) xotira[n] = b; return b; }).catch(() => { delete kut[n]; return null; }); };
const musK = () => S.soz.mute ? 0 : (S.soz.mus ?? .4) ** 1.4 * .55, fonK = () => S.soz.mute ? 0 : S.soz.fon ?? .7;

// ---------- gaplar ----------
let vo = null, voT = 0;
/** O'zbekcha gap. Aytilayotganda musiqa pasayadi */
export function gapir(n, k = 1) { const A = kontekst(); if (!A || S.soz.mute || S.soz.gp === 1) return; ol(n).then(b => { if (!b) return; try { vo?.stop(); } catch { /* tugagan */ } vo = A.createBufferSource(); const g = A.createGain(); g.gain.value = 1.5 * k; vo.buffer = b; vo.connect(g).connect(chiqish()); vo.start(); voT = A.currentTime + b.duration; }); }

// ---------- musiqa: kuy tugagach bir oz jimlik, keyin yana ----------
let mg = null, hoz = null, jim = 0;
function kuy(n) { const A = kontekst(); if (hoz?.n === n) return; if (hoz) { const o = hoz; hoz = null; if (o.g) { o.g.gain.setTargetAtTime(0, A.currentTime, .7); setTimeout(() => { try { o.s.stop(); } catch { /* tugagan */ } }, 3500); } } if (!n) return; const men = hoz = { n }; ol(n, false).then(b => { if (!b || hoz !== men) { if (hoz === men) { hoz = null; jim = 30; } return; } men.s = A.createBufferSource(); men.g = A.createGain(); men.g.gain.value = 0; men.s.buffer = b; men.s.connect(men.g).connect(mg); men.g.gain.setTargetAtTime(1, A.currentTime, .8); men.s.start(); men.s.onended = () => { if (hoz === men) { hoz = null; jim = 22 + random() * 30; } }; }); }

// ---------- fon ----------
let F = null, t = 0, qush = 2, chig = 1, sir = null;
function fonOch(A) {
  const q = (tur, f, Q = .7) => { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = shovqinB(); s.loop = true; s.loopStart = random() * .3; b.type = tur; b.frequency.value = f; b.Q.value = Q; g.gain.value = 0; s.connect(b).connect(g).connect(chiqish()); s.start(); return { g, b }; };
  F = { shamol: q('lowpass', 320), shahar: q('lowpass', 150), odam: q('bandpass', 520, 1.1), odam2: q('bandpass', 950, 2.4), suv: q('bandpass', 1500, .5), yom: q('highpass', 1900), yom2: q('lowpass', 700) };
  const L = A.createOscillator(), lg = A.createGain(); L.frequency.value = .13; lg.gain.value = 130; L.connect(lg).connect(F.shamol.b.frequency); L.start(); mg = A.createGain(); mg.gain.value = 0; mg.connect(A.destination);
}
const chiyilla = (f, d, v, n) => { const A = kontekst(), o = A.createOscillator(), g = A.createGain(), s = A.currentTime + random() * .1; o.type = 'sine'; g.gain.value = 0; for (let i = 0; i < n; i++) { const a = s + i * (d + .05 + random() * .05), h = f * (.88 + random() * .3); o.frequency.setValueAtTime(h, a); o.frequency.exponentialRampToValueAtTime(h * (random() < .5 ? 1.28 : .76), a + d); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + d * .25); g.gain.linearRampToValueAtTime(0, a + d); } o.connect(g).connect(chiqish()); o.start(s); o.stop(s + n * (d + .11) + .1); };
const chigirtka = v => { const A = kontekst(), o = A.createOscillator(), g = A.createGain(), s = A.currentTime, f = 3900 + random() * 700; o.type = 'triangle'; o.frequency.value = f; g.gain.value = 0; for (let i = 0; i < 9; i++) { g.gain.setValueAtTime(0, s + i * .055); g.gain.linearRampToValueAtTime(v, s + i * .055 + .012); g.gain.linearRampToValueAtTime(0, s + i * .055 + .042); } o.connect(g).connect(chiqish()); o.start(s); o.stop(s + .6); };
/** Har kadrda: qayerda va soat nechaligiga qarab */
export function musiqaQadam(dt) {
  const A = kontekst(); if (!A || A.state !== 'running') return; if (!F) fonOch(A); if ((t -= dt) > 0) return; const ot = .25; t = ot; const n = A.currentTime, gap = n < voT ? .3 : 1; mg.gain.setTargetAtTime(musK() * gap, n, .25);
  jim -= ot; const h = S.hour, tun = h < 6 || h > 21.5; if (musK() < .003) kuy(null); else if (!G.playing) kuy('m_menu'); else if (!hoz && jim <= 0) kuy(tun ? 'm_tun' : 'm_kun'); else if (hoz?.n === 'm_menu') { kuy(null); jim = 4; }
  const k = fonK() * (G.playing ? 1 : .5), q = mode.in ? car : P, joy = hudud(q.x, q.z), ich = G.ich ? .3 : mode.in ? .42 : 1, W = G.havo || { yom: 0, shamol: 0 }, sv = !mode.sahna, z = (o, v) => o.g.gain.setTargetAtTime(v * k * ich, n, .5), bz = sv ? max(0, 1 - hypot(q.x + 60, q.z - 165) / 95) : 0, kun = clamp((h - 6.5) / 1.5, 0, 1) * clamp((21 - h) / 1.5, 0, 1);
  z(F.shamol, .05 + (W.shamol || 0) * .12 + (joy === 'shahar' ? 0 : .03)); z(F.shahar, joy === 'shahar' && sv ? .07 + kun * .1 : .015); z(F.odam, bz * kun * (.05 + random() * .05)); z(F.odam2, bz * kun * (.012 + random() * .024)); z(F.suv, joy === 'shahar' && sv ? max(0, 1 - abs(q.z - 60) / 26) * .022 : 0); z(F.yom, (W.yom || 0) * .06); z(F.yom2, (W.yom || 0) * .12);
  if (!sv || k < .02) return; const yv = k * ich * (W.yom > .2 ? .15 : 1);
  if ((qush -= ot) < 0 && h > 5 && h < 20) { qush = 1.5 + random() * 6; chiyilla(2600 + random() * 1900, .05 + random() * .06, .011 * yv, 2 + (random() * 5 | 0)); } if ((chig -= ot) < 0 && (h > 20.3 || h < 5)) { chig = .7 + random() * 1.4; chigirtka(.007 * yv); }
}
/** YPX sirenasi: k 0..1 - balandligi */
export function sirena(k) { const A = kontekst(); if (!A) return; if (!sir) { if (k <= 0) return; const o = A.createOscillator(), l = A.createOscillator(), lg = A.createGain(), g = A.createGain(), f = A.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 900; l.type = 'triangle'; l.frequency.value = .42; lg.gain.value = 380; f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = .8; g.gain.value = 0; l.connect(lg).connect(o.frequency); o.connect(f).connect(g).connect(chiqish()); o.start(); l.start(); sir = { g, o, l }; } sir.g.gain.setTargetAtTime(clamp(k, 0, 1) * .055, A.currentTime, .12); if (k <= 0) { const s = sir; sir = null; setTimeout(() => { s.o.stop(); s.l.stop(); }, 900); } }
void min;
