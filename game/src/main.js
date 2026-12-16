// main.js — input, screen flow and the animation loop for RUMAH BERUBAH.
// Mouse: click changes on the right panel (left panel clicks count too).
// Keyboard: arrows move a cursor ring, Enter clicks, H hint, P pause,
// Esc back. ?shot=hunt|campaign|keys|boss stages screenshot states;
// ?test=1 runs the autotest in-page.

import { createGame, updateGame, clickPanel, useHint, dailyRoom, endlessRoom, PANEL_W, PANEL_H } from './world.js';
import { drawHunt, drawMenu, drawCampaign, drawKeys, drawEnd, drawPause, VIEW_W, VIEW_H, LEFT_X, RIGHT_X, PANEL_Y } from './render.js';
import { buildRooms } from './data-rooms.js';
import { stageShot, runAutotest } from './shots.js';
import { sfx } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const rooms = buildRooms();

let progress = { done: {}, keysByRoom: {}, roomsDone: 0, keys: 0, score: 0 };
try {
  const saved = localStorage.getItem('rumah-berubah-progress');
  if (saved) progress = JSON.parse(saved);
} catch (e) { /* fresh progress */ }

function saveProgress() {
  progress.roomsDone = Object.keys(progress.done).length;
  progress.keys = Object.values(progress.keysByRoom).reduce((a, b) => a + b, 0);
  try { localStorage.setItem('rumah-berubah-progress', JSON.stringify(progress)); } catch (e) { /* ignore */ }
}

let screen = 'menu';
let game = null;
let paused = false;
let cursor = { x: PANEL_W / 2, y: PANEL_H / 2 };
let endlessRound = 0;
let lastTs = 0;
let prevExpired = 0;

function startRoom(room, mode) {
  game = createGame(room, mode);
  prevExpired = 0;
  paused = false;
  screen = 'hunt';
}

function finishRoom() {
  if (!game || game.mode !== 'campaign') return;
  if (game.status === 'won') {
    progress.done[game.room.index] = true;
    const prev = progress.keysByRoom[game.room.index] || 0;
    progress.keysByRoom[game.room.index] = Math.max(prev, game.keysEarned.length);
    progress.score += game.score;
    saveProgress();
  }
}

function panelClick(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * VIEW_W;
  const y = ((clientY - rect.top) / rect.height) * VIEW_H;
  handleClick(x, y);
}

function handleClick(x, y) {
  if (screen === 'menu') {
    const buttons = [
      () => { screen = 'campaign'; },
      () => startRoom(dailyRoom(new Date().toISOString().slice(0, 10)), 'daily'),
      () => { endlessRound = 0; startRoom(endlessRoom(endlessRound), 'endless'); },
      () => { screen = 'keys'; },
    ];
    for (let i = 0; i < 4; i++) {
      const by = 270 + i * 86;
      if (x >= 440 && x <= 840 && y >= by && y <= by + 68) { sfx.click(); buttons[i](); return; }
    }
    return;
  }
  if (screen === 'campaign') {
    for (let i = 0; i < rooms.length; i++) {
      const col = i % 6, row = Math.floor(i / 6);
      const bx = 70 + col * 196, by = 100 + row * 88;
      if (x >= bx && x <= bx + 176 && y >= by && y <= by + 72) { sfx.click(); startRoom(rooms[i], 'campaign'); return; }
    }
    return;
  }
  if (screen === 'hunt' && game && !paused) {
    // bottom buttons
    if (y >= 604 && y <= 656) {
      if (x >= 880 && x <= 1050) { if (useHint(game)) sfx.hint(); return; }
      if (x >= 1064 && x <= 1156) { paused = true; return; }
      if (x >= 1168 && x <= 1260) { screen = 'menu'; return; }
    }
    let px = -1, py = y - PANEL_Y;
    if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) px = x - RIGHT_X;
    else if (x >= LEFT_X && x <= LEFT_X + PANEL_W) px = x - LEFT_X;
    if (px >= 0 && py >= 0 && py <= PANEL_H) {
      const res = clickPanel(game, px, py);
      if (res === 'found') sfx.found(game.multiplier);
      else if (res === 'decoy') sfx.decoy();
      else if (res === 'wrong' || res === 'miss') sfx.wrong();
      if (game.status === 'won') { sfx.win(); finishRoom(); screen = 'end'; }
      else if (game.status === 'lost' || game.status === 'over') { sfx.lose(); screen = 'end'; }
    }
    return;
  }
  if (screen === 'end') { screen = 'menu'; }
}

canvas.addEventListener('click', (e) => panelClick(e.clientX, e.clientY));

document.addEventListener('keydown', (e) => {
  const k = e.key;
  if (k === 'Escape') {
    if (screen === 'hunt' && paused) paused = false;
    else screen = 'menu';
    return;
  }
  if (screen === 'hunt' && game) {
    if (k === 'p' || k === 'P') { paused = !paused; return; }
    if (paused) return;
    if (k === 'h' || k === 'H') { if (useHint(game)) sfx.hint(); return; }
    const step = 26;
    if (k === 'ArrowLeft') cursor.x = Math.max(10, cursor.x - step);
    else if (k === 'ArrowRight') cursor.x = Math.min(PANEL_W - 10, cursor.x + step);
    else if (k === 'ArrowUp') cursor.y = Math.max(10, cursor.y - step);
    else if (k === 'ArrowDown') cursor.y = Math.min(PANEL_H - 10, cursor.y + step);
    else if (k === 'Enter') {
      const res = clickPanel(game, cursor.x, cursor.y);
      if (res === 'found') sfx.found(game.multiplier);
      else if (res === 'decoy') sfx.decoy();
      else if (res === 'wrong' || res === 'miss') sfx.wrong();
      if (game.status === 'won') { sfx.win(); finishRoom(); screen = 'end'; }
      else if (game.status === 'lost' || game.status === 'over') { sfx.lose(); screen = 'end'; }
    }
    return;
  }
  if (screen === 'end' && game) {
    if (k === 'Enter') {
      if (game.mode === 'endless') { endlessRound++; startRoom(endlessRoom(endlessRound), 'endless'); }
      else startRoom(rooms[(game.room.index + 1) % rooms.length], game.mode);
    } else if (k === 'r' || k === 'R') startRoom(game.room, game.mode);
  }
});

function drawCursor() {
  if (screen !== 'hunt' || paused) return;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(RIGHT_X + cursor.x, PANEL_Y + cursor.y, 16, 0, 7);
  ctx.stroke();
  ctx.strokeStyle = '#e05b4f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(RIGHT_X + cursor.x, PANEL_Y + cursor.y, 10, 0, 7);
  ctx.stroke();
}

function frame(ts) {
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  if (screen === 'hunt' && game && !paused) {
    updateGame(game, dt);
    if (game.expired > prevExpired) { sfx.revert(); prevExpired = game.expired; }
    if (game.status === 'won') { sfx.win(); finishRoom(); screen = 'end'; }
    else if (game.status === 'lost' || game.status === 'over') { sfx.lose(); screen = 'end'; }
  }
  const now = game ? game.elapsed : ts / 1000;
  if (screen === 'menu') drawMenu(ctx, progress, now);
  else if (screen === 'campaign') drawCampaign(ctx, progress, now);
  else if (screen === 'keys') drawKeys(ctx, progress, now);
  else if (screen === 'hunt' && game) { drawHunt(ctx, game, now); drawCursor(); if (paused) drawPause(ctx); }
  else if (screen === 'end' && game) drawEnd(ctx, game, now);
  requestAnimationFrame(frame);
}

// screenshot staging / autotest hooks
if (params.has('shot')) {
  const staged = stageShot(params.get('shot') || 'hunt');
  if (staged.screen === 'hunt') {
    game = staged.game;
    screen = 'hunt';
    drawHunt(ctx, game, staged.now);
  } else if (staged.screen === 'campaign') {
    drawCampaign(ctx, staged.progress, 0);
  } else if (staged.screen === 'keys') {
    drawKeys(ctx, staged.progress, 0);
  }
  window.__shotReady = true;
} else if (params.has('test')) {
  const results = runAutotest();
  window.__autotest = results;
  document.title = 'autotest ' + results.filter((r) => r.ok).length + '/' + results.length;
  drawMenu(ctx, progress, 0);
} else {
  requestAnimationFrame(frame);
}
