import { person } from './rig.js';
const g = document.getElementById('c').getContext('2d');
window.DUR = 9; window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#c9a27a'; g.fillRect(0, 0, 1080, 1920);
  const L = [['doktor', { yaw: .32, open: 0, smile: .5 }], ['hamshira', { yaw: -.3, smile: .7, open: .5 }], ['bemor', { yaw: .1, worry: 1, smile: -.2, gx: .3 }]];
  if (t < 1) L.forEach(([w, s], i) => { g.save(); g.translate(300 + (i % 2) * 480, 420 + Math.floor(i / 2) * 900); g.scale(1.15, 1.15); g.beginPath(); g.rect(-205, -400, 410, 760); g.clip(); person(g, w, s); g.restore(); });
  else if (t < 2) { g.translate(540, 900); g.scale(1.5, 1.5); person(g, 'doktor', { yaw: .2, arms: [{ side: 1, to: [230, 190], pose: 'ochiq', ha: .5 }, { side: -1, to: [-90, 420], pose: 'tinch' }] }); }
  else if (t < 3) { g.translate(540, 700); g.scale(1.5, 1.5); person(g, 'bemor', { yaw: -.35, worry: .7, arms: [{ side: 1, to: [60, 470], pose: 'tinch', ha: -1.6 }, { side: -1, to: [-60, 560], pose: 'tinch', ha: 1.5 }] }); }
  else { g.translate(540, 900); g.scale(1.5, 1.5); person(g, 'hamshira', { yaw: 0, smile: .8, arms: [{ side: -1, to: [-250, 60], pose: 'ochiq', ha: -.1 }, { side: 1, to: [40, 300], pose: 'tinch' }] }); } };
window.READY = true;
