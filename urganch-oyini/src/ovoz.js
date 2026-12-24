// Ovozli chat: mikrofon -> Opus -> o'yin serveri -> yaqindagilar. Masofaga qarab pasayadi va gapirgan tomondan eshitiladi.
// Mikrofonni faqat o'yinchining o'zi yoqadi; o'chirilganda yoki o'yin yopilganda mikrofon butunlay bo'shatiladi
import { $, S, G, P, mode, min, max, clamp, sqrt, sin, cos, tugma } from './umumiy.js';
import { N, yubor, yuborB, nomi } from './aloqa.js';
import { kontekst, tovushOch } from './tovush.js';
import { toast, open, bt, row, bajar } from './ekran.js';
import { odamlar, gapir } from './odamlar.js';
import { tos } from './yurish.js';
import { fayl } from './fayl.js';
const HZ = 48000, KADR = 2880, MASOFA = 33, B = $('mic'), soz = (k, d) => S.soz[k] ?? d, ochiq = () => N.on && !S.soz.ovc, bosibG = () => (S.soz.mikr | 0) === 1;

/** Opus kodeki faqat ovozli chat kerak bo'lganda yuklanadi (assets/kodek.js) */
let kod = null; const kodek = () => kod ||= new Promise((ok, xato) => { const s = document.createElement('script'); s.src = fayl('assets/kodek.js'); s.onload = () => window.OpusKodek ? ok(window.OpusKodek) : xato(new Error('kodek')); s.onerror = () => { kod = null; xato(new Error('kodek yuklanmadi')); }; document.head.append(s); });

// ---------- mikrofon ----------
let mik = null, kut = false, yoniq = false, bosib = false, seq = 0, osma = 0, shov = .002, oldin = null, gapT = 0, bT = 0, tashla = 0, oxV = '';
const ISH = 'registerProcessor("mik",class extends AudioWorkletProcessor{constructor(o){super();this.k=o.processorOptions.k;this.b=new Float32Array(this.k);this.n=0;this.t=0;this.port.onmessage=()=>{this.t=1}}process(i){const c=i[0][0];if(this.t)return false;if(!c)return true;let q=0;while(q<c.length){const m=Math.min(c.length-q,this.k-this.n);this.b.set(c.subarray(q,q+m),this.n);this.n+=m;q+=m;if(this.n===this.k){this.port.postMessage(this.b,[this.b.buffer]);this.b=new Float32Array(this.k);this.n=0}}return true}})';
/** Boshqa chastotadagi kadrni 48 kHz ga o'tkazadi */
const mosla = f => { const o = new Float32Array(KADR), k = f.length / KADR; if (k > 1.01) for (let i = 0; i < KADR; i++) { let a = 0, n = 0; for (let j = i * k | 0; j < min(f.length, (i + 1) * k); j++) { a += f[j]; n++; } o[i] = n ? a / n : 0; } else for (let i = 0; i < KADR; i++) { const x = min(f.length - 1.001, i * k), a = x | 0, t = x - a; o[i] = f[a] * (1 - t) + f[a + 1] * t; } return o; };
/** Internet tezligiga qarab sifat: sekundiga bit */
const tezlik = () => { const s = S.soz.ovs | 0, c = navigator.connection; if (s === 1 || c?.saveData) return 10000; const past = tashla > 0 || (N.ws?.bufferedAmount || 0) > 1500 || N.rtt > 600 || /2g/.test(c?.effectiveType || ''); return past ? 10000 : s === 2 ? 28000 : c?.effectiveType === '3g' || N.rtt > 300 ? 14000 : 20000; };
async function mikOch() {
  if (mik) return true; if (kut) return false; if (!N.on) return toast('Ovozli chat onlayn shaharda ishlaydi'), false; if (S.soz.ovc) return toast('Ovozli chat o‘chirilgan. Telefon, Sozlamalar bo‘limidan yoqing'), false; if (N.me?.mute > Date.now() + N.skew) return toast('Ovozingiz vaqtincha yopilgan'), false;
  if (!navigator.mediaDevices?.getUserMedia) return toast('Bu qurilmada mikrofon ishlamaydi'), false; kut = true; let oqim = null;
  try {
    const AC = tovushOch(); if (navigator.audioSession) try { navigator.audioSession.type = 'play-and-record'; } catch { /* eski iOS */ }
    oqim = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); const K = await kodek(), enc = await K.createEncoder({ channels: 1, sampleRate: HZ, frameSize: KADR, application: 2048, bitrate: tezlik(), complexity: 5, signal: 3001 });
    const src = AC.createMediaStreamSource(oqim), k = Math.round(AC.sampleRate * .06), m = { oqim, src, enc, tur: 0 }; let node;
    if (AC.audioWorklet) { if (!mikOch.bor) { const u = URL.createObjectURL(new Blob([ISH], { type: 'text/javascript' })); await AC.audioWorklet.addModule(u); mikOch.bor = 1; } node = new AudioWorkletNode(AC, 'mik', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit', processorOptions: { k } }); node.port.onmessage = e => mik === m && kadr(e.data); }
    else { node = AC.createScriptProcessor(2048, 1, 1); let b = new Float32Array(k), n = 0; node.onaudioprocess = e => { const c = e.inputBuffer.getChannelData(0); let q = 0; while (q < c.length) { const l = min(c.length - q, k - n); b.set(c.subarray(q, q + l), n); n += l; q += l; if (n === k) { if (mik === m) kadr(b); b = new Float32Array(k); n = 0; } } }; } // eski brauzer
    const jim = AC.createGain(); jim.gain.value = 0; src.connect(node); node.connect(jim).connect(AC.destination); Object.assign(m, { node, jim }); oqim.getAudioTracks()[0].onended = () => { if (mik === m) { mikYop(); toast('Mikrofon uzildi'); } }; mik = m; osma = 0; oldin = null; return true;
  } catch (e) { oqim?.getTracks().forEach(t => t.stop()); toast(e?.name === 'NotAllowedError' || e?.name === 'SecurityError' ? 'Mikrofonga ruxsat berilmadi. Telefon sozlamalarida o‘yinga mikrofon ruxsatini bering' : e?.name === 'NotFoundError' ? 'Mikrofon topilmadi' : 'Mikrofon ochilmadi, qayta urinib ko‘ring'); return false; } finally { kut = false; }
}
function mikYop() { yoniq = bosib = false; const m = mik; mik = null; if (m) { m.node.port?.postMessage(0); m.src.disconnect(); m.node.disconnect(); m.jim.disconnect(); m.oqim.getTracks().forEach(t => t.stop()); setTimeout(() => m.enc.free(), 100); if (navigator.audioSession) try { navigator.audioSession.type = 'auto'; } catch { /* eski iOS */ } } korin(); }
const joL = f => { if (N.ws?.bufferedAmount > 6000) { tashla = 40; return; } const q = mik.enc.encodeFloat(f), b = new Uint8Array(q.length + 2); if (q.length > 470) return; b[0] = 1; b[1] = seq = seq + 1 & 255; b.set(q, 2); yuborB(b.buffer); };
/** Mikrofondan 60 ms lik kadr keldi. Jim turganda hech narsa yuborilmaydi: trafik ketmaydi */
function kadr(f) {
  if (f.length !== KADR) f = mosla(f); const g = soz('mikk', 1); let e = 0; for (let i = 0; i < KADR; i++) { const v = clamp(f[i] * g, -1, 1); f[i] = v; e += v * v; } const r = sqrt(e / KADR); shov += (r - shov) * (r < shov ? .25 : .008); if (tashla) tashla--; if (--bT < 0) { bT = 30; mik.enc.setBitrate(tezlik()); }
  const boshqa = [...O.values()].some(s => s.gap), gap = bosibG() ? bosib : yoniq && r > clamp(shov * 2.8, .005, .05) * (boshqa ? 1.8 : 1); if (gap) { if (!osma && oldin) joL(oldin); osma = bosibG() ? 2 : 7; } else if (osma) osma--; if (osma && N.ok) { joL(f); gapT = performance.now(); } oldin = f;
}

// ---------- eshitish ----------
const O = new Map; let bosh = null;
function yangi(no) {
  const AC = kontekst(), s = { dec: null, navbat: [], keyin: 0, zax: .12, ox: 0, seq: -1, gap: false, dT: 0, fil: AC.createBiquadFilter(), kuch: AC.createGain(), pan: AC.createPanner() }; if (!bosh) { bosh = AC.createGain(); const c = AC.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 6; bosh.connect(c).connect(AC.destination); bosh.gain.value = soz('ovv', 1); }
  s.fil.type = 'lowpass'; s.fil.frequency.value = 18000; Object.assign(s.pan, { panningModel: 'equalpower', distanceModel: 'linear', refDistance: 2.5, maxDistance: MASOFA, rolloffFactor: 1 }); s.fil.connect(s.kuch).connect(s.pan).connect(bosh); O.set(no, s); joyla(no, s, 0);
  kodek().then(K => K.createDecoder({ channels: 1, sampleRate: HZ })).then(d => { if (O.get(no) !== s) return d.free(); s.dec = d; for (const b of s.navbat.splice(0)) chal(no, s, b); }).catch(() => O.delete(no)); return s;
}
const qoy = (p, v) => { p.value = v; };
/** Men bilan bitta mashinadami: haydovchim yoki mening (haydovchimning) yo'lovchisi */
const mashinada = o => !!mode.yol && o.p === mode.yol || (!!mode.in || !!mode.yol) && o.m === 6 && Math.hypot(o.x - P.x, o.z - P.z) < 9;
/** Gapirayotgan odamning o'rni; orada devor bo'lsa bo'g'iq eshitiladi. Bitta mashinada masofa ta'sir qilmaydi */
function joyla(no, s, dt) {
  const o = odamlar.get(no); if (!o || o.x === null) return; const y = o.y + 1.5, bir = mashinada(o), X = bir ? P.x + sin(G.camY) * .6 : o.x, Y = bir ? P.y + 1.5 : y, Z = bir ? P.z + cos(G.camY) * .6 : o.z; if (s.pan.positionX) { qoy(s.pan.positionX, X); qoy(s.pan.positionY, Y); qoy(s.pan.positionZ, Z); } else s.pan.setPosition(X, Y, Z);
  if ((s.dT -= dt) > 0) return; s.dT = .4; const d = !mode.sahna && !bir && Math.hypot(o.x - P.x, o.z - P.z) > 2 && tos().nur(P.x, P.y + 1.5, P.z, o.x, y, o.z, .02) < .96, t = kontekst().currentTime; s.fil.frequency.setTargetAtTime(d ? 850 : 18000, t, .12); s.kuch.gain.setTargetAtTime(d ? .6 : 1, t, .12);
}
function chal(no, s, b) {
  const AC = kontekst(), u = new Uint8Array(b), q = u[3], now = AC.currentTime, yan = now - s.ox > .4, f = (q - s.seq + 256) % 256; if (!yan && f > 1 && f < 4) for (let i = 1; i < f; i++) qo(AC, s, s.dec.decodePacketLossFloat(KADR)); s.seq = q; s.ox = now; if (yan && s.keyin < now) s.zax = max(.1, s.zax - .02);
  let p; try { p = s.dec.decodeFloat(u.subarray(4)); } catch { return; } qo(AC, s, p); if (!s.gap) { s.gap = true; gapir(no, true); }
}
function qo(AC, s, p) {
  const now = AC.currentTime; if (s.keyin < now + .008) { if (s.keyin > now - .3 && s.keyin) s.zax = min(.3, s.zax + .05); s.keyin = now + s.zax; } if (s.keyin - now > .6) { s.kes = 1; } if (s.kes) { if (s.keyin - now > .3) return; s.kes = 0; } // kechikib to'planib qolgani tashlanadi
  const b = AC.createBuffer(1, p.length, HZ), n = AC.createBufferSource(); b.copyToChannel(p, 0); n.buffer = b; n.connect(s.fil); n.start(s.keyin); s.keyin += p.length / HZ;
}
/** Serverdan ovoz paketi: u8 1, u16 raqam, u8 tartib, Opus */
export function ovozKeldi(b) { if (!ochiq() || b.byteLength < 6) return; const AC = kontekst(); if (!AC || AC.state !== 'running') return; const no = new DataView(b).getUint16(1), s = O.get(no) || yangi(no); if (s.dec) chal(no, s, b); else if (s.navbat.push(b) > 12) s.navbat.shift(); }
const uz = no => { const s = O.get(no); if (!s) return; O.delete(no); gapir(no, false); s.dec?.free(); s.fil.disconnect(); s.kuch.disconnect(); s.pan.disconnect(); };
/** Har kadrda: tinglovchi va gapirayotganlar joyi */
export function ovozQadam(dt) {
  const g = performance.now() - gapT < 200; if (B.classList.contains('gap') !== g) B.classList.toggle('gap', g); if (!O.size) return; const AC = kontekst(), t = AC.currentTime, l = AC.listener, y = P.y + 1.5, fx = sin(G.camY), fz = cos(G.camY); if (l.positionX) { qoy(l.positionX, P.x); qoy(l.positionY, y); qoy(l.positionZ, P.z); qoy(l.forwardX, fx); qoy(l.forwardY, 0); qoy(l.forwardZ, fz); qoy(l.upX, 0); qoy(l.upY, 1); qoy(l.upZ, 0); } else { l.setPosition(P.x, y, P.z); l.setOrientation(fx, 0, fz, 0, 1, 0); }
  for (const [no, s] of O) { if (s.gap) joyla(no, s, dt); if (s.gap && t > s.keyin + .12) { s.gap = false; gapir(no, false); } if (t - s.ox > 40 || !odamlar.has(no)) uz(no); }
}

// ---------- tugma, sozlama ----------
const korin = () => { B.hidden = $('chatb').hidden = !N.on; B.classList.toggle('on', !!mik && (bosibG() ? bosib : yoniq)); B.classList.toggle('och', !!S.soz.ovc); xabar(); };
/** Serverga: eshitamanmi, mikrofonim yoniqmi */
const xabar = () => { const v = JSON.stringify({ t: 'v', e: ochiq() ? 1 : 0, m: mik && ochiq() ? 1 : 0 }); if (v !== oxV && N.ok && yubor(JSON.parse(v))) oxV = v; };
async function almash() { if (yoniq) return mikYop(); if (await mikOch()) { yoniq = true; toast('Mikrofon yoniq: yaqindagilar sizni eshitadi'); } korin(); }
async function bos(v) { if (!bosibG()) { if (v) almash(); return; } if (!v) { bosib = false; return korin(); } bosib = true; const bor = !!mik; if (!await mikOch()) bosib = false; else if (!bor) toast('Bosib turib gapiring'); korin(); }
B.onclick = () => { if (!bosibG()) almash(); }; B.onpointerdown = e => { if (bosibG()) { e.preventDefault(); try { B.setPointerCapture(e.pointerId); } catch { /* sichqoncha */ } bos(1); } }; B.onpointerup = B.onpointercancel = () => { if (bosibG()) bos(0); };
document.addEventListener('visibilitychange', () => { if (document.hidden) mikYop(); }); addEventListener('pagehide', mikYop); addEventListener('pointerdown', () => { const a = kontekst(); if (a && a.state !== 'running') a.resume().catch(() => { }); }, { passive: true });
const jimlar = () => open('Ovozi o‘chirilganlar', S.jim.map(p => row(nomi(p).replace(/[&<>"]/g, ''), 'ovozi sizga eshitilmaydi', bt('jimOch', 'Yoqish', p))).join('') || '<p>Hech kimning ovozi o‘chirilmagan.</p>');
Object.assign(tugma, { jimlar, jimOch(p) { bajar({ t: 'jim', p, v: 0 }); jimlar(); } });
export const ovoz = {
  bos, uz, get holat() { return { mik: !!mik, yoniq, bosib, eshit: O.size, kont: kontekst()?.state, gap: performance.now() - gapT < 200 }; },
  /** Sozlama o'zgarganda va qayta ulanganda */
  yangila(ulandi) { if (ulandi) oxV = ''; if (S.soz.ovc && mik) mikYop(); if (S.soz.ovc) for (const n of [...O.keys()]) uz(n); if (bosibG() && yoniq) mikYop(); if (bosh) bosh.gain.value = soz('ovv', 1); korin(); },
  sozlama: (tanlov, surgich) => tanlov('ovc', 'Ovozli chat', 0, ['Yoqilgan', 'O‘chiq']) + (S.soz.ovc ? '' : tanlov('mikr', 'Mikrofon', 0, ['Yoqib qo‘yish', 'Bosib gapirish']) + surgich('mikk', 'Mikrofon kuchi', 1, .3, 2.5) + surgich('ovv', 'Boshqalar ovozi', 1, 0, 2) + tanlov('ovs', 'Sifat', 0, ['Avto', 'Tejamkor', 'Yuqori']) + (S.jim.length ? row('Ovozi o‘chirilganlar', `${S.jim.length} kishi`, bt('jimlar', 'Ko‘rish')) : '')),
};
