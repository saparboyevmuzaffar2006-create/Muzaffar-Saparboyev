// Procedural textures drawn on 2D canvases (no external image assets needed).
import * as THREE from 'three';

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function woodFloorTexture() {
  const t = canvasTexture(1024, 1024, (c, w, h) => {
    const plankH = 64;
    for (let y = 0; y < h; y += plankH) {
      let x = -((y / plankH) * 173) % 400;
      while (x < w) {
        const len = 260 + ((x * 7 + y * 3) % 220);
        const shade = 150 + ((x * 13 + y * 7) % 40);
        c.fillStyle = `rgb(${shade + 40},${shade - 5},${shade - 55})`;
        c.fillRect(x, y, len, plankH);
        c.strokeStyle = 'rgba(70,40,20,0.18)'; c.lineWidth = 1.2;
        for (let k = 0; k < 6; k++) { c.beginPath(); const yy = y + 8 + k * 9 + Math.sin(x + k) * 3; c.moveTo(x, yy); c.bezierCurveTo(x + len * 0.3, yy + 4, x + len * 0.6, yy - 4, x + len, yy + 2); c.stroke(); }
        c.fillStyle = 'rgba(40,20,10,0.55)'; c.fillRect(x, y, 2, plankH);
        x += len;
      }
      c.fillStyle = 'rgba(40,20,10,0.5)'; c.fillRect(0, y, w, 2);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function bookSpineTexture(title, color) {
  return canvasTexture(512, 96, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(0, 10, w, 4); c.fillRect(0, h - 14, w, 4);
    c.fillStyle = '#f5e7c0'; c.font = 'bold 40px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(title, w / 2, h / 2 + 2);
  });
}
