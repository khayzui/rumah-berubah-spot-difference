// painters.js — procedural object painters for the home scenes.
// Each painter draws one object inside the box (x, y, w, h) with a main
// color; the change system recolors / moves / rotates / scales / hides
// these, so painters stay pure functions of their arguments.

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

export const PAINTERS = {
  sofa(ctx, x, y, w, h, c) {
    ctx.fillStyle = shade(c, 0.8); rr(ctx, x, y + h * 0.35, w, h * 0.55, 8); ctx.fill();
    ctx.fillStyle = c; rr(ctx, x + w * 0.06, y + h * 0.1, w * 0.88, h * 0.42, 8); ctx.fill();
    ctx.fillStyle = shade(c, 1.18); rr(ctx, x + w * 0.14, y + h * 0.44, w * 0.3, h * 0.3, 5); ctx.fill();
    rr(ctx, x + w * 0.56, y + h * 0.44, w * 0.3, h * 0.3, 5); ctx.fill();
    ctx.fillStyle = '#5b3a1e'; ctx.fillRect(x + w * 0.08, y + h * 0.9, w * 0.08, h * 0.1);
    ctx.fillRect(x + w * 0.84, y + h * 0.9, w * 0.08, h * 0.1);
  },
  lampu(ctx, x, y, w, h, c) {
    ctx.fillStyle = '#5b3a1e'; ctx.fillRect(x + w * 0.46, y + h * 0.45, w * 0.08, h * 0.5);
    ctx.fillRect(x + w * 0.28, y + h * 0.93, w * 0.44, h * 0.07);
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x + w * 0.22, y + h * 0.48); ctx.lineTo(x + w * 0.36, y + h * 0.05);
    ctx.lineTo(x + w * 0.64, y + h * 0.05); ctx.lineTo(x + w * 0.78, y + h * 0.48);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,236,170,0.30)';
    ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.5, w * 0.34, 0, 7); ctx.fill();
  },
  tanaman(ctx, x, y, w, h, c) {
    ctx.fillStyle = shade(c, 0.75); ctx.beginPath();
    ctx.moveTo(x + w * 0.25, y + h * 0.62); ctx.lineTo(x + w * 0.75, y + h * 0.62);
    ctx.lineTo(x + w * 0.66, y + h); ctx.lineTo(x + w * 0.34, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3f9e4d';
    for (let i = 0; i < 5; i++) {
      const a = -0.9 + i * 0.45;
      ctx.beginPath();
      ctx.ellipse(x + w * 0.5 + Math.sin(a) * w * 0.3, y + h * 0.34 - Math.cos(a) * h * 0.12, w * 0.1, h * 0.3, a, 0, 7);
      ctx.fill();
    }
  },
  tv(ctx, x, y, w, h, c) {
    ctx.fillStyle = '#263238'; rr(ctx, x, y, w, h * 0.78, 5); ctx.fill();
    ctx.fillStyle = c; rr(ctx, x + w * 0.05, y + h * 0.06, w * 0.9, h * 0.66, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath();
    ctx.moveTo(x + w * 0.15, y + h * 0.7); ctx.lineTo(x + w * 0.45, y + h * 0.08);
    ctx.lineTo(x + w * 0.62, y + h * 0.08); ctx.lineTo(x + w * 0.32, y + h * 0.7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#263238'; ctx.fillRect(x + w * 0.42, y + h * 0.78, w * 0.16, h * 0.12);
    ctx.fillRect(x + w * 0.24, y + h * 0.9, w * 0.52, h * 0.08);
  },
  jam(ctx, x, y, w, h, c) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, 7); ctx.fill();
    ctx.fillStyle = '#fffdf5'; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#263238'; ctx.lineWidth = Math.max(2, w * 0.05); ctx.beginPath();
    ctx.moveTo(x + w / 2, y + h / 2); ctx.lineTo(x + w * 0.5, y + h * 0.24);
    ctx.moveTo(x + w / 2, y + h / 2); ctx.lineTo(x + w * 0.68, y + h * 0.58); ctx.stroke();
  },
  buku(ctx, x, y, w, h, c) {
    const cols = [c, shade(c, 1.25), shade(c, 0.7), '#f7d154'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = cols[i % 4];
      ctx.fillRect(x + w * (0.08 + i * 0.22), y + h * (0.12 + (i % 2) * 0.08), w * 0.18, h * (0.82 - (i % 2) * 0.08));
    }
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(x + w * 0.08, y + h * 0.3, w * 0.84, h * 0.07);
  },
  vas(ctx, x, y, w, h, c) {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x + w * 0.38, y + h * 0.3); ctx.lineTo(x + w * 0.62, y + h * 0.3);
    ctx.lineTo(x + w * 0.78, y + h * 0.62); ctx.lineTo(x + w * 0.7, y + h);
    ctx.lineTo(x + w * 0.3, y + h); ctx.lineTo(x + w * 0.22, y + h * 0.62); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3f9e4d'; ctx.lineWidth = Math.max(2, w * 0.05); ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y + h * 0.3); ctx.lineTo(x + w * 0.34, y + h * 0.06);
    ctx.moveTo(x + w * 0.5, y + h * 0.3); ctx.lineTo(x + w * 0.66, y + h * 0.06); ctx.stroke();
    ctx.fillStyle = '#e05b8a';
    ctx.beginPath(); ctx.arc(x + w * 0.32, y + h * 0.07, w * 0.11, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w * 0.68, y + h * 0.07, w * 0.11, 0, 7); ctx.fill();
  },
  kucing(ctx, x, y, w, h, c) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + h * 0.68, w * 0.42, h * 0.3, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w * 0.32, y + h * 0.42, w * 0.24, 0, 7); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w * 0.14, y + h * 0.3); ctx.lineTo(x + w * 0.18, y + h * 0.08); ctx.lineTo(x + w * 0.32, y + h * 0.22);
    ctx.moveTo(x + w * 0.5, y + h * 0.3); ctx.lineTo(x + w * 0.46, y + h * 0.08); ctx.lineTo(x + w * 0.34, y + h * 0.22);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(c, 0.75); ctx.lineWidth = Math.max(2, w * 0.07); ctx.beginPath();
    ctx.moveTo(x + w * 0.88, y + h * 0.72); ctx.quadraticCurveTo(x + w * 1.02, y + h * 0.4, x + w * 0.84, y + h * 0.3); ctx.stroke();
    ctx.fillStyle = '#263238';
    ctx.beginPath(); ctx.arc(x + w * 0.26, y + h * 0.42, w * 0.035, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w * 0.4, y + h * 0.42, w * 0.035, 0, 7); ctx.fill();
  },
  ketel(ctx, x, y, w, h, c) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + h * 0.62, w * 0.38, h * 0.36, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + w * 0.16, y + h * 0.52); ctx.lineTo(x - w * 0.04, y + h * 0.3);
    ctx.lineTo(x + w * 0.22, y + h * 0.36); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(c, 0.7); ctx.lineWidth = Math.max(2, w * 0.06); ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.34, w * 0.24, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = shade(c, 0.7); ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.28, w * 0.07, 0, 7); ctx.fill();
  },
  kursi(ctx, x, y, w, h, c) {
    ctx.fillStyle = c; rr(ctx, x + w * 0.12, y, w * 0.76, h * 0.5, 6); ctx.fill();
    ctx.fillStyle = shade(c, 0.8); rr(ctx, x + w * 0.05, y + h * 0.52, w * 0.9, h * 0.16, 4); ctx.fill();
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(x + w * 0.12, y + h * 0.68, w * 0.1, h * 0.32);
    ctx.fillRect(x + w * 0.78, y + h * 0.68, w * 0.1, h * 0.32);
  },
  meja(ctx, x, y, w, h, c) {
    ctx.fillStyle = shade(c, 0.85); rr(ctx, x, y + h * 0.28, w, h * 0.14, 4); ctx.fill();
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(x + w * 0.08, y + h * 0.42, w * 0.09, h * 0.58);
    ctx.fillRect(x + w * 0.83, y + h * 0.42, w * 0.09, h * 0.58);
    ctx.fillStyle = c; rr(ctx, x + w * 0.3, y + h * 0.06, w * 0.4, h * 0.22, 3); ctx.fill();
  },
  lukisan(ctx, x, y, w, h, c) {
    ctx.fillStyle = '#5b3a1e'; rr(ctx, x, y, w, h, 3); ctx.fill();
    ctx.fillStyle = c; ctx.fillRect(x + w * 0.08, y + h * 0.08, w * 0.84, h * 0.84);
    ctx.fillStyle = '#f7d154'; ctx.beginPath(); ctx.arc(x + w * 0.68, y + h * 0.32, w * 0.13, 0, 7); ctx.fill();
    ctx.fillStyle = '#3f9e4d'; ctx.beginPath();
    ctx.moveTo(x + w * 0.08, y + h * 0.92); ctx.lineTo(x + w * 0.4, y + h * 0.45);
    ctx.lineTo(x + w * 0.62, y + h * 0.92); ctx.closePath(); ctx.fill();
  },
  bantal(ctx, x, y, w, h, c) {
    ctx.fillStyle = c; rr(ctx, x + w * 0.06, y + h * 0.14, w * 0.88, h * 0.72, 14); ctx.fill();
    ctx.fillStyle = shade(c, 1.2); rr(ctx, x + w * 0.2, y + h * 0.3, w * 0.6, h * 0.4, 10); ctx.fill();
    ctx.fillStyle = shade(c, 0.75); ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.5, w * 0.06, 0, 7); ctx.fill();
  },
  teko(ctx, x, y, w, h, c) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x + w * 0.52, y + h * 0.6, w * 0.36, h * 0.38, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + w * 0.2, y + h * 0.5); ctx.lineTo(x, y + h * 0.28); ctx.lineTo(x + w * 0.26, y + h * 0.34); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(c, 0.7); ctx.lineWidth = Math.max(2, w * 0.06); ctx.beginPath();
    ctx.arc(x + w * 0.86, y + h * 0.58, w * 0.14, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = shade(c, 0.7); ctx.fillRect(x + w * 0.42, y + h * 0.16, w * 0.2, h * 0.1);
  },
  radio(ctx, x, y, w, h, c) {
    ctx.fillStyle = c; rr(ctx, x, y + h * 0.25, w, h * 0.7, 6); ctx.fill();
    ctx.strokeStyle = '#263238'; ctx.lineWidth = Math.max(2, w * 0.04); ctx.beginPath();
    ctx.moveTo(x + w * 0.2, y + h * 0.25); ctx.lineTo(x + w * 0.78, y - h * 0.05); ctx.stroke();
    ctx.fillStyle = shade(c, 0.7); ctx.beginPath(); ctx.arc(x + w * 0.3, y + h * 0.6, w * 0.16, 0, 7); ctx.fill();
    ctx.fillStyle = '#fffdf5'; ctx.fillRect(x + w * 0.56, y + h * 0.42, w * 0.34, h * 0.16);
    ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.arc(x + w * 0.72, y + h * 0.78, w * 0.07, 0, 7); ctx.fill();
  },
  boneka(ctx, x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.3, w * 0.26, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + h * 0.72, w * 0.3, h * 0.28, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w * 0.28, y + h * 0.1, w * 0.11, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w * 0.72, y + h * 0.1, w * 0.11, 0, 7); ctx.fill();
    ctx.fillStyle = shade(c, 1.25); ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + h * 0.74, w * 0.16, h * 0.16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#263238';
    ctx.beginPath(); ctx.arc(x + w * 0.42, y + h * 0.3, w * 0.035, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w * 0.58, y + h * 0.3, w * 0.035, 0, 7); ctx.fill();
  },
  keranjang(ctx, x, y, w, h, c) {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x + w * 0.08, y + h * 0.34); ctx.lineTo(x + w * 0.92, y + h * 0.34);
    ctx.lineTo(x + w * 0.8, y + h); ctx.lineTo(x + w * 0.2, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(c, 0.7); ctx.lineWidth = Math.max(2, w * 0.04); ctx.beginPath();
    ctx.moveTo(x + w * 0.14, y + h * 0.56); ctx.lineTo(x + w * 0.86, y + h * 0.56);
    ctx.moveTo(x + w * 0.17, y + h * 0.78); ctx.lineTo(x + w * 0.83, y + h * 0.78); ctx.stroke();
    ctx.fillStyle = '#e05b4f'; ctx.beginPath(); ctx.arc(x + w * 0.34, y + h * 0.28, w * 0.12, 0, 7); ctx.fill();
    ctx.fillStyle = '#f7d154'; ctx.beginPath(); ctx.arc(x + w * 0.62, y + h * 0.26, w * 0.12, 0, 7); ctx.fill();
  },
  payung(ctx, x, y, w, h, c) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.42, w * 0.48, Math.PI, 0); ctx.fill();
    ctx.fillStyle = shade(c, 1.2); ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.42, w * 0.3, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = Math.max(2, w * 0.05); ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y + h * 0.42); ctx.lineTo(x + w * 0.5, y + h * 0.88);
    ctx.arc(x + w * 0.56, y + h * 0.88, w * 0.07, Math.PI, 0, true); ctx.stroke();
  },
  sepatu(ctx, x, y, w, h, c) {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x + w * 0.06, y + h * 0.82); ctx.lineTo(x + w * 0.06, y + h * 0.4);
    ctx.lineTo(x + w * 0.34, y + h * 0.4); ctx.quadraticCurveTo(x + w * 0.7, y + h * 0.55, x + w * 0.94, y + h * 0.72);
    ctx.lineTo(x + w * 0.94, y + h * 0.82); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fffdf5'; ctx.fillRect(x + w * 0.04, y + h * 0.82, w * 0.92, h * 0.12);
    ctx.strokeStyle = '#fffdf5'; ctx.lineWidth = Math.max(2, w * 0.04); ctx.beginPath();
    ctx.moveTo(x + w * 0.2, y + h * 0.5); ctx.lineTo(x + w * 0.36, y + h * 0.58);
    ctx.moveTo(x + w * 0.24, y + h * 0.62); ctx.lineTo(x + w * 0.42, y + h * 0.68); ctx.stroke();
  },
  tas(ctx, x, y, w, h, c) {
    ctx.fillStyle = c; rr(ctx, x + w * 0.1, y + h * 0.3, w * 0.8, h * 0.66, 8); ctx.fill();
    ctx.strokeStyle = shade(c, 0.7); ctx.lineWidth = Math.max(2, w * 0.05); ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.32, w * 0.2, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = shade(c, 1.2); rr(ctx, x + w * 0.3, y + h * 0.55, w * 0.4, h * 0.26, 5); ctx.fill();
    ctx.fillStyle = '#f7d154'; ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.68, w * 0.05, 0, 7); ctx.fill();
  },
  piring(ctx, x, y, w, h, c) {
    ctx.fillStyle = 'rgba(70,45,15,0.22)'; ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + h * 0.82, w * 0.42, h * 0.1, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fffdf5'; ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + h * 0.55, w * 0.46, h * 0.3, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = shade(c, 0.75); ctx.lineWidth = Math.max(2, w * 0.045); ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h * 0.55, w * 0.46, h * 0.3, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = c; ctx.lineWidth = Math.max(2, w * 0.05); ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h * 0.55, w * 0.34, h * 0.2, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + w * 0.42, y + h * 0.5, w * 0.09, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w * 0.6, y + h * 0.6, w * 0.07, 0, 7); ctx.fill();
  },
  gelas(ctx, x, y, w, h, c) {
    ctx.fillStyle = 'rgba(220,245,255,0.85)'; ctx.beginPath();
    ctx.moveTo(x + w * 0.24, y + h * 0.1); ctx.lineTo(x + w * 0.76, y + h * 0.1);
    ctx.lineTo(x + w * 0.68, y + h * 0.95); ctx.lineTo(x + w * 0.32, y + h * 0.95); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x + w * 0.28, y + h * 0.4); ctx.lineTo(x + w * 0.72, y + h * 0.4);
    ctx.lineTo(x + w * 0.68, y + h * 0.92); ctx.lineTo(x + w * 0.32, y + h * 0.92); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(38,50,56,0.40)'; ctx.lineWidth = Math.max(2, w * 0.04); ctx.beginPath();
    ctx.moveTo(x + w * 0.24, y + h * 0.1); ctx.lineTo(x + w * 0.76, y + h * 0.1);
    ctx.lineTo(x + w * 0.68, y + h * 0.95); ctx.lineTo(x + w * 0.32, y + h * 0.95); ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = '#e05b8a'; ctx.lineWidth = Math.max(2, w * 0.05); ctx.beginPath();
    ctx.moveTo(x + w * 0.56, y + h * 0.42); ctx.lineTo(x + w * 0.72, y); ctx.stroke();
  },
  lilin(ctx, x, y, w, h, c) {
    ctx.fillStyle = c; rr(ctx, x + w * 0.32, y + h * 0.34, w * 0.36, h * 0.62, 4); ctx.fill();
    ctx.fillStyle = '#f7d154'; ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h * 0.2, w * 0.09, h * 0.16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(247,209,84,0.35)'; ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.22, w * 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = shade(c, 0.7); ctx.fillRect(x + w * 0.2, y + h * 0.94, w * 0.6, h * 0.06);
  },
  kipas(ctx, x, y, w, h, c) {
    ctx.fillStyle = shade(c, 0.8); ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.42, w * 0.42, 0, 7); ctx.fill();
    ctx.fillStyle = c;
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.4;
      ctx.beginPath();
      ctx.ellipse(x + w * 0.5 + Math.cos(a) * w * 0.2, y + h * 0.42 + Math.sin(a) * h * 0.18, w * 0.16, h * 0.1, a, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.42, w * 0.07, 0, 7); ctx.fill();
    ctx.fillRect(x + w * 0.46, y + h * 0.8, w * 0.08, h * 0.14);
    ctx.fillRect(x + w * 0.3, y + h * 0.93, w * 0.4, h * 0.07);
  },
};

export function drawObject(ctx, kind, x, y, w, h, color) {
  const painter = PAINTERS[kind];
  if (painter) painter(ctx, x, y, w, h, color);
}
