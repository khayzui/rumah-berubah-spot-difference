// world.js — RUMAH BERUBAH game state and rules.
// The house changes in real time: each difference is BORN with a visible
// countdown and REVERTS when the countdown ends. Find it before it
// reverts; a reverted change is replaced by a fresh one elsewhere.
// Chained finds (within 4s) raise the streak multiplier to x5.
// Decoy flickers look like changes for a split second — clicking one
// costs 5 seconds. Wrong clicks cost 3 seconds and break the chain.

import { makeRng, rngInt, rngPick, rngShuffle } from './random.js';
import { SCENES, DIFFICULTIES, OBJECT_KINDS, PALETTE, CHANGE_KINDS, buildRooms } from './data-rooms.js';

export const PANEL_W = 560;
export const PANEL_H = 460;
export const CHAIN_WINDOW_SEC = 4;
export const DECOY_PENALTY_SEC = 5;
export const WRONG_PENALTY_SEC = 3;
export const EXPIRE_PENALTY_SEC = 2;

export function layoutRoom(room) {
  const scene = SCENES[room.sceneIndex];
  const rng = makeRng(room.seedText);
  const objects = [];
  const kinds = rngShuffle(rng, OBJECT_KINDS.slice());
  let ki = 0;
  const nextKind = () => kinds[ki++ % kinds.length];

  // shelf rows: small objects on 2-3 shelves (v2: larger objects,
  // wider separation so changes read at thumbnail size)
  const shelfRows = scene.shelves;
  for (let s = 0; s < shelfRows; s++) {
    const y = 120 + s * 78;
    const count = 5;
    for (let i = 0; i < count; i++) {
      objects.push({
        id: objects.length, kind: nextKind(), zone: 'shelf',
        x: 32 + i * 106 + rngInt(rng, -4, 4), y: y - 50,
        w: 68, h: 50, color: rngPick(rng, PALETTE),
      });
    }
  }
  // mid row: standing objects on a sideboard (2-shelf scenes) or under
  // the third shelf (3-shelf scenes), clear of the floor furniture
  const midY = shelfRows >= 3 ? 284 : 252;
  const midH = shelfRows >= 3 ? 38 : 44;
  for (let i = 0; i < 6; i++) {
    objects.push({
      id: objects.length, kind: nextKind(), zone: 'mid',
      x: 30 + i * 88 + rngInt(rng, -3, 3), y: midY,
      w: 70, h: midH, color: rngPick(rng, PALETTE),
    });
  }
  // floor row: furniture
  const floorKinds = ['sofa', 'kursi', 'meja', 'tanaman', 'lampu', 'tv'];
  const shuffledFloor = rngShuffle(rng, floorKinds.slice());
  for (let i = 0; i < 4; i++) {
    objects.push({
      id: objects.length, kind: shuffledFloor[i], zone: 'floor',
      x: 30 + i * 132, y: 322, w: 104, h: 88, color: rngPick(rng, PALETTE),
    });
  }
  // wall items + rug items
  objects.push({ id: objects.length, kind: 'jam', zone: 'wall', x: 452, y: 12, w: 58, h: 58, color: rngPick(rng, PALETTE) });
  objects.push({ id: objects.length, kind: 'lukisan', zone: 'wall', x: 36, y: 16, w: 92, h: 54, color: rngPick(rng, PALETTE) });
  objects.push({ id: objects.length, kind: 'kucing', zone: 'rug', x: 234, y: 396, w: 84, h: 56, color: rngPick(rng, PALETTE) });
  objects.push({ id: objects.length, kind: nextKind(), zone: 'rug', x: 356, y: 400, w: 62, h: 48, color: rngPick(rng, PALETTE) });
  objects.push({ id: objects.length, kind: 'lukisan', zone: 'wall', x: 370, y: 16, w: 72, h: 50, color: rngPick(rng, PALETTE) });
  objects.push({ id: objects.length, kind: nextKind(), zone: 'wall', x: 130, y: 14, w: 52, h: 52, color: rngPick(rng, PALETTE) });
  objects.push({ id: objects.length, kind: nextKind(), zone: 'rug', x: 116, y: 402, w: 60, h: 46, color: rngPick(rng, PALETTE) });
  return { scene, objects };
}

function makeChange(rng, objects, usedIds, diff, idNum) {
  const free = objects.filter((o) => !usedIds.has(o.id));
  if (!free.length) return null;
  const target = rngPick(rng, free);
  const kind = rngPick(rng, CHANGE_KINDS).id;
  const change = {
    id: idNum, objectId: target.id, kind,
    bornAt: 0, lifeSec: diff.lifeSec, state: 'active',
    altColor: rngPick(rng, PALETTE.filter((c) => c !== target.color)),
    dx: rngInt(rng, 18, 30) * (rng() < 0.5 ? -1 : 1),
    dy: rngInt(rng, 8, 16) * (rng() < 0.5 ? -1 : 1),
    rotDeg: rngInt(rng, 28, 44) * (rng() < 0.5 ? -1 : 1),
    scale: 1.35,
  };
  return change;
}

export function createGame(room, mode) {
  const diff = DIFFICULTIES[room.diffIndex];
  const { scene, objects } = layoutRoom(room);
  const rng = makeRng(room.seedText + '-changes');
  const game = {
    room, scene, diff, mode: mode || 'campaign',
    objects, rng,
    total: diff.changes,
    found: 0, expired: 0, score: 0,
    streak: 0, multiplier: 1, lastFindAt: -99,
    timeLeft: diff.roomSec, elapsed: 0,
    hintsLeft: diff.hints, hintsUsed: 0,
    changes: [], markers: [], decoys: [],
    nextChangeId: 1, nextDecoyAt: 5,
    message: '', messageUntil: 0,
    status: 'playing', hintPulseUntil: 0, hintObjectId: -1,
    keysEarned: [],
  };
  for (let i = 0; i < diff.active; i++) spawnChange(game, 0);
  return game;
}

export function spawnChange(game, now) {
  const used = new Set(game.changes.filter((c) => c.state === 'active').map((c) => c.objectId));
  const change = makeChange(game.rng, game.objects, used, game.diff, game.nextChangeId++);
  if (!change) return null;
  change.bornAt = now;
  game.changes.push(change);
  return change;
}

export function activeChanges(game) {
  return game.changes.filter((c) => c.state === 'active');
}

export function nextRevertIn(game, now) {
  const act = activeChanges(game);
  if (!act.length) return 0;
  return Math.min(...act.map((c) => c.bornAt + c.lifeSec - now));
}

export function updateGame(game, dt) {
  if (game.status !== 'playing') return;
  game.elapsed += dt;
  game.timeLeft -= dt;
  const now = game.elapsed;

  // expire changes whose countdown ended -> they revert, a fresh one is born
  for (const c of game.changes) {
    if (c.state === 'active' && now >= c.bornAt + c.lifeSec) {
      c.state = 'reverted';
      game.expired++;
      game.timeLeft -= EXPIRE_PENALTY_SEC;
      game.streak = 0; game.multiplier = 1;
      game.message = 'Berubah lagi! / It changed back! -' + EXPIRE_PENALTY_SEC + 's';
      game.messageUntil = now + 1.6;
      spawnChange(game, now);
    }
  }
  // decoy flickers
  game.decoys = game.decoys.filter((d) => now < d.until);
  if (now >= game.nextDecoyAt) {
    const used = new Set(activeChanges(game).map((c) => c.objectId));
    const free = game.objects.filter((o) => !used.has(o.id));
    if (free.length) {
      const target = rngPick(game.rng, free);
      game.decoys.push({ objectId: target.id, until: now + 0.9, bornAt: now });
    }
    game.nextDecoyAt = now + 4 + game.rng() * 4;
  }
  // chain decay
  if (now - game.lastFindAt > CHAIN_WINDOW_SEC && game.streak > 0) {
    game.streak = 0; game.multiplier = 1;
  }
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    if (game.mode === 'endless') {
      game.status = 'over';
    } else {
      game.status = game.found >= game.total ? 'won' : 'lost';
    }
  }
  if (game.mode !== 'endless' && game.found >= game.total && game.status === 'playing') {
    game.status = 'won';
    awardKeys(game);
  }
  if (game.mode === 'endless' && game.found >= game.total) {
    // endless: refill the hunt, keep going
    game.found = 0;
    game.timeLeft += 30;
    game.message = 'Putaran baru! +30s / New round! +30s';
    game.messageUntil = now + 2;
  }
}

function awardKeys(game) {
  const keys = ['tuntas'];
  if (game.timeLeft >= game.diff.roomSec * 0.25) keys.push('cepat');
  if (game.hintsUsed === 0) keys.push('mandiri');
  game.keysEarned = keys;
  game.score += Math.round(game.timeLeft) * 5 + keys.length * 250;
}

export function objectAt(game, px, py) {
  // topmost object whose box contains the point (panel coordinates)
  let hit = null;
  for (const o of game.objects) {
    if (px >= o.x - 6 && px <= o.x + o.w + 6 && py >= o.y - 6 && py <= o.y + o.h + 6) hit = o;
  }
  return hit;
}

export function clickPanel(game, px, py) {
  if (game.status !== 'playing') return 'idle';
  const now = game.elapsed;
  const obj = objectAt(game, px, py);
  if (!obj) {
    game.timeLeft -= WRONG_PENALTY_SEC;
    game.streak = 0; game.multiplier = 1;
    game.message = 'Meleset! / Miss! -' + WRONG_PENALTY_SEC + 's';
    game.messageUntil = now + 1.4;
    return 'miss';
  }
  const decoy = game.decoys.find((d) => d.objectId === obj.id);
  if (decoy) {
    game.timeLeft -= DECOY_PENALTY_SEC;
    game.streak = 0; game.multiplier = 1;
    game.decoys = game.decoys.filter((d) => d !== decoy);
    game.message = 'Itu kedipan palsu! / Decoy flicker! -' + DECOY_PENALTY_SEC + 's';
    game.messageUntil = now + 1.8;
    return 'decoy';
  }
  const change = activeChanges(game).find((c) => c.objectId === obj.id);
  if (change) {
    change.state = 'found';
    game.found++;
    if (now - game.lastFindAt <= CHAIN_WINDOW_SEC) {
      game.streak++;
    } else {
      game.streak = 1;
    }
    game.lastFindAt = now;
    game.multiplier = Math.min(5, game.streak);
    const gained = 100 * game.multiplier;
    game.score += gained;
    game.markers.push({ objectId: obj.id, x: obj.x + obj.w / 2, y: obj.y + obj.h / 2, at: now });
    game.message = 'Ketemu! +' + gained + ' (x' + game.multiplier + ') / Found!';
    game.messageUntil = now + 1.4;
    if (game.found < game.total) spawnChange(game, now);
    if (game.mode !== 'endless' && game.found >= game.total) {
      game.status = 'won';
      awardKeys(game);
    }
    return 'found';
  }
  game.timeLeft -= WRONG_PENALTY_SEC;
  game.streak = 0; game.multiplier = 1;
  game.message = 'Bukan itu. / Not that one. -' + WRONG_PENALTY_SEC + 's';
  game.messageUntil = now + 1.4;
  return 'wrong';
}

export function useHint(game) {
  if (game.status !== 'playing' || game.hintsLeft <= 0) return false;
  const act = activeChanges(game);
  if (!act.length) return false;
  // hint points at the change closest to reverting
  const target = act.slice().sort((a, b) => (a.bornAt + a.lifeSec) - (b.bornAt + b.lifeSec))[0];
  game.hintsLeft--;
  game.hintsUsed++;
  game.hintObjectId = target.objectId;
  game.hintPulseUntil = game.elapsed + 2.2;
  return true;
}

export function changeForObject(game, objectId) {
  return activeChanges(game).find((c) => c.objectId === objectId) || null;
}

export function dailyRoom(dateText) {
  const rooms = buildRooms();
  const rng = makeRng('daily-' + dateText);
  return rooms[Math.floor(rng() * rooms.length)];
}

export function endlessRoom(round) {
  const rooms = buildRooms();
  const rng = makeRng('endless-' + round);
  return rooms[Math.floor(rng() * rooms.length)];
}
