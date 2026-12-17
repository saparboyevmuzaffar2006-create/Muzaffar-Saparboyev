// 2D overlays composited on top of the 3D frame: titles, Uzbek subtitles, fades.
const clamp = (x) => Math.max(0, Math.min(1, x));

export function drawSubtitle(ctx, W, H, t, t0, t1, text) {
  if (t < t0 || t > t1) return;
  const a = clamp((t - t0) / 0.15) * clamp((t1 - t) / 0.15);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = `600 ${Math.round(H * 0.044)}px "DejaVu Sans", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round'; ctx.lineWidth = H * 0.008; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  ctx.strokeText(text, W / 2, H * 0.9);
  ctx.fillStyle = '#fff8e8'; ctx.fillText(text, W / 2, H * 0.9);
  ctx.restore();
}

export function drawTitle(ctx, W, H, t, t0, t1, title, subtitle) {
  if (t < t0 || t > t1) return;
  const a = clamp((t - t0) / 0.8) * clamp((t1 - t) / 0.8);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = H * 0.02;
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.round(H * 0.11)}px "DejaVu Serif", serif`;
  const spacing = (s) => s.split('').join('\u200A');
  ctx.fillText(spacing(title), W / 2, H * 0.44);
  ctx.fillStyle = '#ffe3b0';
  ctx.font = `${Math.round(H * 0.042)}px "DejaVu Serif", serif`;
  ctx.fillText(spacing(subtitle), W / 2, H * 0.52);
  ctx.restore();
}

// fade from black at the start [a0,a1] and to black at the end [b0,b1]
export function drawFade(ctx, W, H, t, a0, a1, b0, b1) {
  let k = 0;
  if (t < a1) k = 1 - clamp((t - a0) / (a1 - a0));
  if (t > b0) k = Math.max(k, clamp((t - b0) / (b1 - b0)));
  if (k <= 0) return;
  ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(0, 0, W, H);
}
