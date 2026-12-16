// render.js — all canvas drawing for RUMAH BERUBAH.
// Bright layered interiors: light walls, saturated furniture, shelves
// full of objects. The right panel applies every active change; found
// changes keep a green ring on both panels. The next-revert countdown,
// room timer, remaining counter and streak multiplier stay in frame.

import { PANEL_W, PANEL_H, activeChanges, nextRevertIn, changeForObject } from './world.js';
import { drawObject } from './painters.js';
import { SCENES, DIFFICULTIES, KEY_KINDS, buildRooms } from './data-rooms.js';
import { makeRng } from './random.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const LEFT_X = 30;
export const RIGHT_X = 690;
export const PANEL_Y = 118;

const INK = '#263238';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = (weight || 'bold') + ' ' + size + 'px Verdana, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

export function drawSceneBackground(ctx, scene, ox, oy, seedText) {
  const rng = makeRng(seedText + '-bg');
  // wall + band + floor
  ctx.fillStyle = scene.wall;
  ctx.fillRect(ox, oy, PANEL_W, PANEL_H * 0.62);
  ctx.fillStyle = scene.wallBand;
  ctx.fillRect(ox, oy + PANEL_H * 0.62 - 14, PANEL_W, 14);
  ctx.fillStyle = scene.floor;
  ctx.fillRect(ox, oy + PANEL_H * 0.62, PANEL_W, PANEL_H * 0.38);
  ctx.strokeStyle = 'rgba(90,55,20,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(ox, oy + PANEL_H * 0.62 + i * 28);
    ctx.lineTo(ox + PANEL_W, oy + PANEL_H * 0.62 + i * 28);
    ctx.stroke();
  }
  // wallpaper dots (bright texture)
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 46; i++) {
    ctx.beginPath();
    ctx.arc(ox + rng() * PANEL_W, oy + rng() * PANEL_H * 0.55, 3.2, 0, 7);
    ctx.fill();
  }
  // bunting flags across the top
  const flagCols = ['#e05b4f', '#f2a541', '#f7d154', '#7fb069', '#4fa8e0', '#e05b8a'];
  ctx.strokeStyle = 'rgba(38,50,56,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ox + 6, oy + 8);
  ctx.quadraticCurveTo(ox + PANEL_W / 2, oy + 30, ox + PANEL_W - 6, oy + 8);
  ctx.stroke();
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const fx = ox + 14 + t * (PANEL_W - 28);
    const fy = oy + 10 + Math.sin(t * Math.PI) * 14;
    ctx.fillStyle = flagCols[i % flagCols.length];
    ctx.beginPath();
    ctx.moveTo(fx - 11, fy); ctx.lineTo(fx + 11, fy); ctx.lineTo(fx, fy + 20);
    ctx.closePath(); ctx.fill();
  }
  // window with sun + curtains
  if (scene.window) {
    const wx = ox + 196, wy = oy + 34, ww = 150, wh = 118;
    ctx.fillStyle = '#8a5a2b'; rr(ctx, wx - 6, wy - 6, ww + 12, wh + 12, 6); ctx.fill();
    ctx.fillStyle = '#bfe9ff'; ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(wx + 34, wy + 30, 17, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(wx + 96, wy + 34, 26, 11, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(wx + 60, wy + 78, 20, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7fb069'; ctx.fillRect(wx, wy + wh - 22, ww, 22);
    ctx.fillStyle = scene.accent;
    ctx.fillRect(wx - 6, wy - 6, 22, wh + 12);
    ctx.fillRect(wx + ww - 16, wy - 6, 22, wh + 12);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
  }
  // shelves with brackets + jars between objects
  for (let s = 0; s < scene.shelves; s++) {
    const sy = oy + 120 + s * 78;
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(ox + 20, sy, PANEL_W - 40, 9);
    ctx.fillStyle = '#6e451f';
    ctx.fillRect(ox + 44, sy + 9, 10, 14);
    ctx.fillRect(ox + PANEL_W - 54, sy + 9, 10, 14);
  }
  // rug with rings
  ctx.fillStyle = scene.rug;
  ctx.beginPath(); ctx.ellipse(ox + PANEL_W / 2, oy + PANEL_H - 34, 210, 30, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(ox + PANEL_W / 2, oy + PANEL_H - 34, 150, 19, 0, 0, 7); ctx.stroke();
  // hanging lamp
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(ox + PANEL_W - 70, oy); ctx.lineTo(ox + PANEL_W - 70, oy + 26); ctx.stroke();
  ctx.fillStyle = '#f7d154';
  ctx.beginPath(); ctx.arc(ox + PANEL_W - 70, oy + 36, 13, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,180,0.4)';
  ctx.beginPath(); ctx.arc(ox + PANEL_W - 70, oy + 36, 30, 0, 7); ctx.fill();
}

function drawPanelObjects(ctx, game, ox, oy, isRight, now) {
  for (const o of game.objects) {
    let { x, y, w, h, color } = o;
    let rot = 0, alpha = 1, visible = true;
    if (isRight) {
      const ch = changeForObject(game, o.id);
      if (ch) {
        if (ch.kind === 'warna') color = ch.altColor;
        else if (ch.kind === 'hilang') visible = false;
        else if (ch.kind === 'muncul') { /* drawn normally; left panel hides it */ }
        else if (ch.kind === 'geser') { x += ch.dx; y += ch.dy; }
        else if (ch.kind === 'putar') rot = ch.rotDeg;
        else if (ch.kind === 'tumbuh') { w *= ch.scale; h *= ch.scale; x -= (w - o.w) / 2; y -= (h - o.h) / 2; }
      }
      const decoy = game.decoys.find((d) => d.objectId === o.id);
      if (decoy) {
        const phase = (now - decoy.bornAt) * 14;
        alpha = 0.35 + 0.65 * Math.abs(Math.sin(phase));
        x += Math.sin(phase * 2) * 3;
      }
    } else {
      const ch = changeForObject(game, o.id);
      if (ch && ch.kind === 'muncul') visible = false;
    }
    if (!visible) continue;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (rot) {
      ctx.translate(ox + x + w / 2, oy + y + h / 2);
      ctx.rotate((rot * Math.PI) / 180);
      drawObject(ctx, o.kind, -w / 2, -h / 2, w, h, color);
    } else {
      drawObject(ctx, o.kind, ox + x, oy + y, w, h, color);
    }
    ctx.restore();
  }
}

function drawMarkers(ctx, game, ox, oy, now) {
  for (const m of game.markers) {
    const o = game.objects[m.objectId];
    const cx = ox + o.x + o.w / 2, cy = oy + o.y + o.h / 2;
    const pop = Math.min(1, (now - m.at) * 4);
    const r = 30 * (0.6 + 0.4 * pop);
    ctx.strokeStyle = '#1db954';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r - 4, 0, 7); ctx.stroke();
    ctx.fillStyle = '#1db954';
    ctx.beginPath(); ctx.arc(cx + r * 0.72, cy - r * 0.72, 8, 0, 7); ctx.fill();
    text(ctx, '✓', cx + r * 0.72, cy - r * 0.7, 11, '#ffffff', 'center');
  }
}

function drawChangeWarnings(ctx, game, ox, oy, now) {
  // last-3-seconds mercy ring on the right panel: the change is about
  // to revert — visible time pressure, still must be spotted.
  for (const c of activeChanges(game)) {
    const left = c.bornAt + c.lifeSec - now;
    if (left > 3) continue;
    const o = game.objects[c.objectId];
    const cx = ox + o.x + o.w / 2, cy = oy + o.y + o.h / 2;
    ctx.strokeStyle = '#e05b4f';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#e05b4f';
    rr(ctx, cx - 26, cy - 58, 52, 20, 6); ctx.fill();
    text(ctx, left.toFixed(1) + 's', cx, cy - 48, 13, '#ffffff', 'center');
  }
  // hint pulse
  if (now < game.hintPulseUntil && game.hintObjectId >= 0) {
    const o = game.objects[game.hintObjectId];
    const cx = ox + o.x + o.w / 2, cy = oy + o.y + o.h / 2;
    const r = 36 + Math.sin(now * 10) * 6;
    ctx.strokeStyle = '#f2a541';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  }
}

export function drawHunt(ctx, game, now) {
  ctx.fillStyle = '#2b3a4a';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // top HUD
  ctx.fillStyle = '#1d2a38';
  ctx.fillRect(0, 0, VIEW_W, 64);
  text(ctx, 'RUMAH BERUBAH', 24, 22, 24, '#ffd94d', 'left');
  text(ctx, game.scene.nameId + ' (' + game.scene.nameEn + ') — ' + game.diff.nameId, 24, 48, 14, '#cfe3f5', 'left');
  // timer
  ctx.fillStyle = game.timeLeft < 20 ? '#e05b4f' : '#ffd94d';
  rr(ctx, 520, 8, 150, 48, 10); ctx.fill();
  text(ctx, '⏰ ' + fmtTime(game.timeLeft), 595, 32, 26, INK, 'center');
  // score + streak
  text(ctx, 'SKOR / SCORE ' + game.score, 700, 22, 18, '#ffffff', 'left');
  ctx.fillStyle = game.multiplier > 1 ? '#1db954' : '#546e7a';
  rr(ctx, 700, 34, 190, 24, 8); ctx.fill();
  text(ctx, 'RANTAI x' + game.multiplier + ' / STREAK', 795, 46, 14, '#ffffff', 'center');
  // chain pips
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < game.streak ? '#ffd94d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(910 + i * 22, 46, 8, 0, 7); ctx.fill();
  }
  text(ctx, game.mode === 'endless' ? 'ENDLESS' : game.mode === 'daily' ? 'DAILY BERUBAH' : 'KAMPANYE / CAMPAIGN', 1256, 22, 15, '#cfe3f5', 'right');
  text(ctx, 'Kunci / Keys ' + game.keysEarned.length + '/3', 1256, 46, 14, '#ffd94d', 'right');

  // next-revert countdown banner (the BERUBAH pressure, always visible)
  const revertIn = nextRevertIn(game, now);
  const urgent = revertIn <= 3;
  ctx.fillStyle = urgent ? '#e05b4f' : '#f2a541';
  rr(ctx, 390, 66, 500, 34, 10); ctx.fill();
  text(ctx, 'BERUBAH DALAM ' + revertIn.toFixed(1) + 's — temukan sebelum kembali!', 640, 80, 17, INK, 'center');
  // countdown bar
  const frac = Math.max(0, Math.min(1, revertIn / game.diff.lifeSec));
  ctx.fillStyle = 'rgba(38,50,56,0.25)';
  rr(ctx, 410, 92, 460, 5, 3); ctx.fill();
  ctx.fillStyle = INK;
  rr(ctx, 410, 92, 460 * frac, 5, 3); ctx.fill();

  // panel labels
  text(ctx, 'RUMAH ASLI / ORIGINAL', LEFT_X + PANEL_W / 2, PANEL_Y - 8, 15, '#cfe3f5', 'center');
  text(ctx, 'RUMAH BERUBAH / CHANGED', RIGHT_X + PANEL_W / 2, PANEL_Y - 8, 15, '#ffd94d', 'center');

  // panels
  for (const [ox, isRight] of [[LEFT_X, false], [RIGHT_X, true]]) {
    ctx.save();
    rr(ctx, ox, PANEL_Y, PANEL_W, PANEL_H, 10);
    ctx.clip();
    drawSceneBackground(ctx, game.scene, ox, PANEL_Y, game.room.seedText);
    drawPanelObjects(ctx, game, ox, PANEL_Y, isRight, now);
    ctx.restore();
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    rr(ctx, ox, PANEL_Y, PANEL_W, PANEL_H, 10); ctx.stroke();
  }
  drawMarkers(ctx, game, LEFT_X, PANEL_Y, now);
  drawMarkers(ctx, game, RIGHT_X, PANEL_Y, now);
  drawChangeWarnings(ctx, game, RIGHT_X, PANEL_Y, now);

  // bottom bar: counter, progress, hints, buttons, message
  ctx.fillStyle = '#1d2a38';
  ctx.fillRect(0, 592, VIEW_W, VIEW_H - 592);
  const remaining = game.total - game.found;
  ctx.fillStyle = '#ffd94d';
  rr(ctx, 24, 604, 250, 52, 10); ctx.fill();
  text(ctx, 'SISA ' + remaining + '/' + game.total + ' PERUBAHAN', 149, 622, 18, INK, 'center');
  text(ctx, 'LEFT ' + remaining + ' CHANGES', 149, 644, 12, INK, 'center');
  // progress segments
  for (let i = 0; i < game.total; i++) {
    ctx.fillStyle = i < game.found ? '#1db954' : 'rgba(255,255,255,0.22)';
    rr(ctx, 292 + i * 22, 614, 17, 30, 4); ctx.fill();
  }
  text(ctx, 'KETEMU / FOUND ' + game.found, 292, 662, 14, '#cfe3f5', 'left');
  text(ctx, 'Kembali / Reverted ' + game.expired, 292, 686, 13, '#ffb3ab', 'left');
  // active changes readout
  text(ctx, 'Aktif sekarang / Active now: ' + activeChanges(game).length, 520, 662, 14, '#ffffff', 'left');
  text(ctx, 'Klik perubahan di panel kanan / Click changes on the right panel', 520, 686, 12, '#9fb8cc', 'left');
  // hints
  ctx.fillStyle = '#4fa8e0';
  rr(ctx, 880, 604, 170, 52, 10); ctx.fill();
  text(ctx, '💡 PETUNJUK ' + game.hintsLeft, 965, 622, 16, '#ffffff', 'center');
  text(ctx, 'HINT (H)', 965, 644, 12, '#ffffff', 'center');
  ctx.fillStyle = '#546e7a';
  rr(ctx, 1064, 604, 92, 52, 10); ctx.fill();
  text(ctx, 'JEDA', 1110, 622, 15, '#ffffff', 'center');
  text(ctx, 'PAUSE (P)', 1110, 644, 11, '#ffffff', 'center');
  ctx.fillStyle = '#546e7a';
  rr(ctx, 1168, 604, 92, 52, 10); ctx.fill();
  text(ctx, 'MENU', 1214, 622, 15, '#ffffff', 'center');
  text(ctx, 'ESC', 1214, 644, 11, '#ffffff', 'center');

  if (now < game.messageUntil && game.message) {
    ctx.fillStyle = 'rgba(29,42,56,0.95)';
    rr(ctx, 390, 580, 500, 30, 10); ctx.fill();
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2;
    rr(ctx, 390, 580, 500, 30, 10); ctx.stroke();
    text(ctx, game.message, 640, 595, 16, '#ffd94d', 'center');
  }
  if (game.room.boss) {
    ctx.fillStyle = '#d1495b';
    rr(ctx, 1030, 66, 220, 34, 10); ctx.fill();
    text(ctx, '★ RUMAH TERAKHIR ★', 1140, 83, 16, '#ffffff', 'center');
  }
}

export function drawMenu(ctx, progress, now) {
  ctx.fillStyle = '#2b3a4a';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawSceneBackground(ctx, SCENES[0], 360, 150, 'menu');
  ctx.fillStyle = 'rgba(29,42,56,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'RUMAH BERUBAH', 640, 110, 56, '#ffd94d', 'center');
  text(ctx, 'Rumahnya berubah sendiri — temukan perubahannya sebelum kembali!', 640, 152, 20, '#ffffff', 'center');
  text(ctx, 'The house changes itself — spot each change before it reverts!', 640, 180, 16, '#cfe3f5', 'center');
  text(ctx, '36 ruangan • 540 perubahan • 108 kunci', 640, 216, 22, '#ffd94d', 'center');
  const buttons = [
    ['KAMPANYE / CAMPAIGN', '36 ruangan, 3 tingkat kesulitan'],
    ['DAILY BERUBAH', 'Ruangan hari ini, sama untuk semua'],
    ['ENDLESS BERUBAH', 'Tanpa henti — berapa lama bertahan?'],
    ['KUNCI / KEYS', 'Lemari 108 kunci rumah'],
  ];
  buttons.forEach((b, i) => {
    const y = 270 + i * 86;
    ctx.fillStyle = i === 0 ? '#1db954' : '#37506b';
    rr(ctx, 440, y, 400, 68, 12); ctx.fill();
    text(ctx, b[0], 640, y + 24, 22, '#ffffff', 'center');
    text(ctx, b[1], 640, y + 48, 13, '#cfe3f5', 'center');
  });
  text(ctx, 'Kemajuan: ' + progress.roomsDone + '/36 ruangan • ' + progress.keys + '/108 kunci', 640, 648, 16, '#ffd94d', 'center');
  text(ctx, 'Mouse: klik perubahan • Keyboard: panah+Enter, H petunjuk, P jeda', 640, 680, 14, '#9fb8cc', 'center');
}

export function drawCampaign(ctx, progress, now) {
  ctx.fillStyle = '#2b3a4a';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'PETA KAMPANYE / CAMPAIGN MAP', 640, 42, 30, '#ffd94d', 'center');
  text(ctx, '36 ruangan — setiap rumah berubah dengan caranya sendiri', 640, 72, 15, '#cfe3f5', 'center');
  const rooms = buildRooms();
  rooms.forEach((room, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 70 + col * 196, y = 100 + row * 88;
    const done = progress.done[room.index];
    ctx.fillStyle = room.boss ? '#d1495b' : done ? '#1db954' : '#37506b';
    rr(ctx, x, y, 176, 72, 10); ctx.fill();
    const scene = SCENES[room.sceneIndex];
    text(ctx, (i + 1) + '. ' + scene.nameId, x + 88, y + 20, 14, '#ffffff', 'center');
    text(ctx, DIFFICULTIES[room.diffIndex].nameId + ' • ' + room.changes + ' perubahan', x + 88, y + 42, 12, '#e8f4ff', 'center');
    const keys = progress.keysByRoom[room.index] || 0;
    text(ctx, '🔑'.repeat(Math.max(0, keys)) + '·'.repeat(3 - Math.max(0, keys)), x + 88, y + 60, 13, '#ffd94d', 'center');
  });
  text(ctx, 'Kunci terkumpul / Keys: ' + progress.keys + '/108 • Ruangan selesai: ' + progress.roomsDone + '/36', 640, 652, 17, '#ffd94d', 'center');
  text(ctx, 'Klik ruangan untuk bermain • ESC kembali', 640, 682, 14, '#9fb8cc', 'center');
}

export function drawKeys(ctx, progress, now) {
  ctx.fillStyle = '#2b3a4a';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'LEMARI KUNCI / KEY CABINET', 640, 42, 30, '#ffd94d', 'center');
  text(ctx, '108 kunci: Tuntas (selesai) • Cepat (sisa waktu ≥25%) • Mandiri (tanpa petunjuk)', 640, 72, 15, '#cfe3f5', 'center');
  const rooms = buildRooms();
  rooms.forEach((room, i) => {
    const col = i % 9, row = Math.floor(i / 9);
    const x = 60 + col * 132, y = 100 + row * 104;
    ctx.fillStyle = '#37506b';
    rr(ctx, x, y, 116, 88, 10); ctx.fill();
    text(ctx, SCENES[room.sceneIndex].nameId, x + 58, y + 18, 11, '#ffffff', 'center');
    text(ctx, DIFFICULTIES[room.diffIndex].nameId, x + 58, y + 34, 11, '#cfe3f5', 'center');
    KEY_KINDS.forEach((k, ki) => {
      const owned = (progress.keysByRoom[room.index] || 0) > ki;
      ctx.fillStyle = owned ? '#ffd94d' : 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.arc(x + 28 + ki * 30, y + 62, 11, 0, 7); ctx.fill();
      ctx.fillRect(x + 26 + ki * 30, y + 62, 4, 12);
    });
  });
  // scene roster strip
  text(ctx, '12 rumah: ' + SCENES.map((s) => s.nameId).join(' • '), 640, 560, 14, '#ffffff', 'center');
  text(ctx, 'Total: ' + progress.keys + '/108 kunci • Skor kampanye: ' + progress.score, 640, 596, 18, '#ffd94d', 'center');
  text(ctx, 'ESC kembali / back', 640, 640, 14, '#9fb8cc', 'center');
}

export function drawEnd(ctx, game, now) {
  drawHunt(ctx, game, now);
  ctx.fillStyle = 'rgba(29,42,56,0.88)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (game.status === 'won') {
    text(ctx, 'RUMAH TENANG LAGI! / HOUSE SETTLED!', 640, 200, 40, '#1db954', 'center');
    text(ctx, 'Semua ' + game.total + ' perubahan ketemu sebelum kembali.', 640, 244, 19, '#ffffff', 'center');
    game.keysEarned.forEach((k, i) => {
      const kind = KEY_KINDS.find((kk) => kk.id === k);
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath(); ctx.arc(560 + i * 80, 310, 24, 0, 7); ctx.fill();
      ctx.fillRect(556 + i * 80, 310, 8, 26);
      text(ctx, kind.nameId, 560 + i * 80, 356, 13, '#ffd94d', 'center');
    });
  } else {
    text(ctx, 'RUMAHNYA MENANG / THE HOUSE WINS', 640, 200, 40, '#e05b4f', 'center');
    text(ctx, 'Ketemu ' + game.found + '/' + game.total + ' — ' + game.expired + ' perubahan sempat kembali.', 640, 244, 19, '#ffffff', 'center');
  }
  text(ctx, 'SKOR / SCORE ' + game.score, 640, 410, 26, '#ffd94d', 'center');
  text(ctx, 'Enter: ruangan berikut • R: ulang • ESC: menu', 640, 470, 17, '#cfe3f5', 'center');
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(29,42,56,0.88)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'JEDA / PAUSED', 640, 300, 42, '#ffd94d', 'center');
  text(ctx, 'Rumahnya ikut berhenti berubah. P: lanjut • ESC: menu', 640, 348, 18, '#ffffff', 'center');
}
