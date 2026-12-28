import { W, H, clr } from './u.js'; import { aqua, popup, glass, fire, pencil } from './a.js'; import { manual, metro, picto, pixel, neon } from './b.js';
const G = document.getElementById('c').getContext('2d'), D = 7;
const ALL = [[aqua, 'Akvarel'], [popup, 'Ochiladigan kitob'], [glass, 'Vitraj'], [fire, 'Yorug‘ nuqtalar'], [pencil, 'Tibbiy rasm'], [manual, 'Yo‘riqnoma'], [metro, 'Metro xaritasi'], [picto, 'Belgilar harakati'], [pixel, 'Piksel o‘yin'], [neon, 'Neon']];
window.DUR = D * ALL.length;
window.render = T => { const i = Math.min(ALL.length - 1, Math.floor(T / D + 1e-6)), t = T - i * D; clr(G); G.save(); ALL[i][0](G, t); G.restore(); G.setTransform(1, 0, 0, 1, 0, 0); G.globalAlpha = 1; G.globalCompositeOperation = 'source-over'; G.filter = 'none'; G.setLineDash([]); G.textAlign = 'left'; G.font = '40px Jost'; const s = `${i + 7}. ${ALL[i][1]}`, w = G.measureText(s).width; G.fillStyle = 'rgba(20,20,28,.82)'; G.beginPath(); G.roundRect(36, 34, w + 48, 66, 33); G.fill(); G.fillStyle = '#fff'; G.fillText(s, 60, 81); };
window.READY = true;
