// shots.js — deterministic screenshot staging + the autotest suite.
// ?shot=hunt|campaign|keys|boss builds a real mid-game state through
// the same click rules a player uses, so screenshots are honest renders.
// runAutotest() is executed by a Node runner and in the browser (?test=1).

import {
  createGame, updateGame, clickPanel, useHint, activeChanges,
  nextRevertIn, dailyRoom, layoutRoom, DECOY_PENALTY_SEC, WRONG_PENALTY_SEC,
} from './world.js';
import { buildRooms, totalChanges, totalKeys, SCENES, CHANGE_KINDS } from './data-rooms.js';

function clickChange(game, change) {
  const o = game.objects[change.objectId];
  return clickPanel(game, o.x + o.w / 2, o.y + o.h / 2);
}

function playFinds(game, count, stepSec) {
  let found = 0;
  let guard = 0;
  while (found < count && guard++ < 200) {
    const act = activeChanges(game);
    if (!act.length) break;
    const res = clickChange(game, act[0]);
    if (res === 'found') found++;
    updateGame(game, stepSec);
    if (game.status !== 'playing') break;
  }
  return found;
}

export function stageShot(name) {
  const rooms = buildRooms();
  if (name === 'campaign') {
    const progress = { done: {}, keysByRoom: {}, roomsDone: 16, keys: 47, score: 12450 };
    for (let i = 0; i < 16; i++) {
      progress.done[i] = true;
      progress.keysByRoom[i] = i % 4 === 3 ? 2 : 3;
    }
    progress.keys = Object.values(progress.keysByRoom).reduce((a, b) => a + b, 0);
    return { screen: 'campaign', progress, now: 0 };
  }
  if (name === 'keys') {
    const progress = { done: {}, keysByRoom: {}, roomsDone: 16, keys: 47, score: 12450 };
    for (let i = 0; i < 16; i++) {
      progress.done[i] = true;
      progress.keysByRoom[i] = i % 4 === 3 ? 2 : 3;
    }
    progress.keys = Object.values(progress.keysByRoom).reduce((a, b) => a + b, 0);
    return { screen: 'keys', progress, now: 0 };
  }
  if (name === 'boss') {
    const game = createGame(rooms[35], 'campaign'); // Rumah Terakhir, GILA
    playFinds(game, 11, 1.1);
    // one change about to revert + a live decoy for the frame
    const act = activeChanges(game);
    if (act.length) act[0].bornAt = game.elapsed - (act[0].lifeSec - 2.2);
    const used = new Set(act.map((c) => c.objectId));
    const free = game.objects.find((o) => !used.has(o.id));
    if (free) game.decoys.push({ objectId: free.id, bornAt: game.elapsed, until: game.elapsed + 0.9 });
    game.message = 'Ketemu! +' + 100 * game.multiplier + ' (x' + game.multiplier + ') / Found!';
    game.messageUntil = game.elapsed + 99;
    return { screen: 'hunt', game, now: game.elapsed };
  }
  // default: hunt — Ruang Tamu SERU, 8 found, 7 left, streak running
  const game = createGame(rooms[1], 'campaign');
  playFinds(game, 8, 1.0);
  const act = activeChanges(game);
  if (act.length) act[0].bornAt = game.elapsed - (act[0].lifeSec - 2.6);
  const used = new Set(act.map((c) => c.objectId));
  const free = game.objects.find((o) => !used.has(o.id));
  if (free) game.decoys.push({ objectId: free.id, bornAt: game.elapsed, until: game.elapsed + 0.9 });
  game.message = 'Ketemu! +' + 100 * game.multiplier + ' (x' + game.multiplier + ') / Found!';
  game.messageUntil = game.elapsed + 99;
  return { screen: 'hunt', game, now: game.elapsed };
}

export function runAutotest() {
  const results = [];
  const check = (name, ok) => results.push({ name, ok: !!ok });
  const rooms = buildRooms();

  check('36 rooms built', rooms.length === 36);
  check('540 total changes from tables', totalChanges() === 540);
  check('108 total keys from tables', totalKeys() === 108);
  check('12 scenes', SCENES.length === 12);
  check('boss room is Rumah Terakhir GILA', rooms[35].boss === true);

  const a = layoutRoom(rooms[4]);
  const b = layoutRoom(rooms[4]);
  check('layout deterministic', JSON.stringify(a.objects) === JSON.stringify(b.objects));
  check('every scene dense (>=22 objects)', rooms.every((r) => layoutRoom(r).objects.length >= 22));

  const g1 = createGame(rooms[1], 'campaign');
  check('active changes == difficulty.active', activeChanges(g1).length === g1.diff.active);
  const before = g1.found;
  const res1 = clickChange(g1, activeChanges(g1)[0]);
  check('clicking a change finds it', res1 === 'found' && g1.found === before + 1);
  check('marker recorded on find', g1.markers.length === 1);
  updateGame(g1, 1);
  clickChange(g1, activeChanges(g1)[0]);
  check('chain raises multiplier to x2', g1.multiplier === 2);
  check('score uses multiplier', g1.score === 100 + 200);

  const g2 = createGame(rooms[0], 'campaign');
  const t0 = g2.timeLeft;
  const expBefore = g2.expired;
  updateGame(g2, g2.diff.lifeSec + 0.5);
  check('changes revert after countdown', g2.expired > expBefore);
  check('revert spawns a fresh change', activeChanges(g2).length === g2.diff.active);
  check('revert costs time', g2.timeLeft < t0 - g2.diff.lifeSec);

  const g3 = createGame(rooms[2], 'campaign');
  const usedIds = new Set(activeChanges(g3).map((c) => c.objectId));
  const decoyTarget = g3.objects.find((o) => !usedIds.has(o.id));
  g3.decoys.push({ objectId: decoyTarget.id, bornAt: 0, until: 99 });
  const t3 = g3.timeLeft;
  const resDecoy = clickPanel(g3, decoyTarget.x + decoyTarget.w / 2, decoyTarget.y + decoyTarget.h / 2);
  check('decoy click detected', resDecoy === 'decoy');
  check('decoy costs 5s', Math.abs(g3.timeLeft - (t3 - DECOY_PENALTY_SEC)) < 0.001);

  const g4 = createGame(rooms[3], 'campaign');
  const t4 = g4.timeLeft;
  const resMiss = clickPanel(g4, 4, 4);
  check('empty click is a miss costing 3s', resMiss === 'miss' && Math.abs(g4.timeLeft - (t4 - WRONG_PENALTY_SEC)) < 0.001);

  const g5 = createGame(rooms[5], 'campaign');
  const hintsBefore = g5.hintsLeft;
  check('hint works and decrements', useHint(g5) === true && g5.hintsLeft === hintsBefore - 1);
  check('hint targets an active change', activeChanges(g5).some((c) => c.objectId === g5.hintObjectId));

  const g6 = createGame(rooms[0], 'campaign');
  playFinds(g6, g6.total, 0.4);
  check('finding all changes wins', g6.status === 'won');
  check('win awards Tuntas key', g6.keysEarned.includes('tuntas'));

  const g7 = createGame(rooms[0], 'campaign');
  updateGame(g7, g7.diff.roomSec + 30);
  check('timeout loses the room', g7.status === 'lost');

  const g8 = createGame(rooms[1], 'campaign');
  const r1 = nextRevertIn(g8, g8.elapsed);
  updateGame(g8, 2);
  const r2 = nextRevertIn(g8, g8.elapsed);
  check('revert countdown decreases', r2 < r1);

  check('daily room deterministic', dailyRoom('2026-12-16').index === dailyRoom('2026-12-16').index);

  const g9 = createGame(rooms[0], 'endless');
  playFinds(g9, g9.total, 0.3);
  check('endless refills after a full round', g9.status === 'playing' && g9.found === 0);

  // change-kind coverage across many spawns
  const seen = new Set();
  const g10 = createGame(rooms[8], 'campaign');
  for (let i = 0; i < 60; i++) {
    activeChanges(g10).forEach((c) => seen.add(c.kind));
    playFinds(g10, 1, 0.2);
    if (g10.status !== 'playing') break;
  }
  check('multiple change kinds appear', seen.size >= 3);
  check('all change kinds defined', CHANGE_KINDS.length === 6);

  // multiplier cap
  const g11 = createGame(rooms[2], 'campaign');
  playFinds(g11, 8, 0.5);
  check('multiplier caps at x5', g11.multiplier <= 5);

  // shot staging standards
  const hunt = stageShot('hunt');
  check('shot hunt: >=5 markers', hunt.game.markers.length >= 5);
  check('shot hunt: >=4 changes remain', hunt.game.total - hunt.game.found >= 4);
  check('shot hunt: streak visible (x>=2)', hunt.game.multiplier >= 2);
  const boss = stageShot('boss');
  check('shot boss: boss room staged', boss.game.room.boss === true);
  check('shot boss: >=5 markers', boss.game.markers.length >= 5);

  return results;
}
