// Kanal rasmi 1080×1080 (doira ichiga sig‘adi)
import { person } from './rig.js'; import { bigHeart, glow } from './props.js';
const cv = document.getElementById('c'), g = cv.getContext('2d');
window.DUR = 1; window.render = () => {
  g.setTransform(1, 0, 0, 1, 0, 0); let q = g.createRadialGradient(540, 430, 60, 540, 540, 780); q.addColorStop(0, '#ffe3a6'); q.addColorStop(.5, '#4fa79b'); q.addColorStop(1, '#174a50'); g.fillStyle = q; g.fillRect(0, 0, 1080, 1080);
  g.save(); g.translate(540, 470); g.globalAlpha = .16; g.fillStyle = '#fff6d8'; for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(-46, -900); g.lineTo(46, -900); g.fill(); } g.restore(); glow(g, 540, 430, 520, .5);
  const P = (w, x, y, s, o) => { g.save(); g.translate(x, y); g.scale(s, s); person(g, w, { t: 1, ...o }); g.restore(); };
  P('doktor', 540, 560, 1.12, { yaw: .04, smile: .75 }); P('hamshira', 318, 750, 1.12, { yaw: .24, smile: .85, gx: -.1, nobadge: 1 }); P('bemor', 768, 760, 1.1, { yaw: -.24, smile: .8, gx: .1, braid: 1 });
  q = g.createLinearGradient(0, 760, 0, 1080); q.addColorStop(0, 'rgba(20,6,16,0)'); q.addColorStop(1, 'rgba(20,6,16,.55)'); g.fillStyle = q; g.fillRect(0, 760, 1080, 320);
  glow(g, 540, 925, 190, .7); bigHeart(g, 540, 930, 88, 0);
};
window.READY = true;
