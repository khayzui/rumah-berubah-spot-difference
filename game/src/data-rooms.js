// data-rooms.js — content tables for RUMAH BERUBAH.
// 12 Indonesian home scenes x 3 difficulties = 36 rooms.
// Changes per room: Santai 10, Seru 15, Gila 20 -> 12*(10+15+20) = 540.
// Keys: 3 per room (found-all, fast, no-hint) -> 108 keys.
// Every number in the title is computed from these tables.

export const DIFFICULTIES = [
  { id: 'santai', nameId: 'SANTAI', nameEn: 'Easy', changes: 10, active: 4, lifeSec: 16, roomSec: 150, hints: 4 },
  { id: 'seru', nameId: 'SERU', nameEn: 'Normal', changes: 15, active: 5, lifeSec: 12, roomSec: 160, hints: 3 },
  { id: 'gila', nameId: 'GILA', nameEn: 'Wild', changes: 20, active: 6, lifeSec: 9, roomSec: 170, hints: 3 },
];

export const CHANGE_KINDS = [
  { id: 'warna', nameId: 'GANTI WARNA', nameEn: 'recolor' },
  { id: 'hilang', nameId: 'MENGHILANG', nameEn: 'vanish' },
  { id: 'muncul', nameId: 'MUNCUL', nameEn: 'appear' },
  { id: 'geser', nameId: 'BERGESER', nameEn: 'shift' },
  { id: 'putar', nameId: 'BERPUTAR', nameEn: 'rotate' },
  { id: 'tumbuh', nameId: 'MEMBESAR', nameEn: 'grow' },
];

export const SCENES = [
  { id: 'ruang-tamu', nameId: 'Ruang Tamu', nameEn: 'Living Room', wall: '#ffe9c9', wallBand: '#ffd9a0', floor: '#c98a4b', rug: '#b8452e', accent: '#2e7d6b', window: true, shelves: 2 },
  { id: 'dapur', nameId: 'Dapur', nameEn: 'Kitchen', wall: '#e8f6d8', wallBand: '#cdeeb4', floor: '#9db8a4', rug: '#e0a458', accent: '#c4502e', window: true, shelves: 2 },
  { id: 'teras', nameId: 'Teras Pagi', nameEn: 'Morning Porch', wall: '#d8f0ff', wallBand: '#b3e0f7', floor: '#d9a05b', rug: '#7fb069', accent: '#e07a3f', window: false, shelves: 1 },
  { id: 'kamar', nameId: 'Kamar Tidur', nameEn: 'Bedroom', wall: '#f3e2ff', wallBand: '#e2c6f7', floor: '#a67c52', rug: '#6b4fa1', accent: '#e05b8a', window: true, shelves: 1 },
  { id: 'warung', nameId: 'Warung di Rumah', nameEn: 'Home Warung', wall: '#fff3b0', wallBand: '#ffe066', floor: '#b07d4f', rug: '#d1495b', accent: '#30638e', window: false, shelves: 3 },
  { id: 'ruang-makan', nameId: 'Ruang Makan', nameEn: 'Dining Room', wall: '#ffe5d4', wallBand: '#ffcfb0', floor: '#b5793f', rug: '#8c5e3c', accent: '#d1495b', window: true, shelves: 1 },
  { id: 'kamar-mandi', nameId: 'Kamar Mandi', nameEn: 'Bathroom', wall: '#d9f4f4', wallBand: '#b8e6e6', floor: '#7fb3b0', rug: '#f2c14e', accent: '#2e7d9b', window: true, shelves: 2 },
  { id: 'ruang-kerja', nameId: 'Ruang Kerja', nameEn: 'Study', wall: '#e6e2d3', wallBand: '#d5cdb4', floor: '#8a6844', rug: '#4a6b8a', accent: '#b8452e', window: true, shelves: 3 },
  { id: 'gudang', nameId: 'Gudang Ceria', nameEn: 'Cheerful Storeroom', wall: '#f0e0c8', wallBand: '#e0c9a0', floor: '#96754a', rug: '#7d5a29', accent: '#c96f2e', window: false, shelves: 3 },
  { id: 'ruang-anak', nameId: 'Kamar Anak', nameEn: 'Kids Room', wall: '#ffe0ec', wallBand: '#ffc2d9', floor: '#d9a05b', rug: '#4fa8e0', accent: '#e05b8a', window: true, shelves: 2 },
  { id: 'balkon', nameId: 'Balkon Senja', nameEn: 'Dusk Balcony', wall: '#ffd9b3', wallBand: '#ffb877', floor: '#a67c52', rug: '#c4502e', accent: '#2e7d6b', window: false, shelves: 1 },
  { id: 'rumah-terakhir', nameId: 'Rumah Terakhir', nameEn: 'The Last House', wall: '#e8e4ff', wallBand: '#c9c2f7', floor: '#6b5b95', rug: '#e0a458', accent: '#d1495b', window: true, shelves: 3, boss: true },
];

export const OBJECT_KINDS = [
  'sofa', 'lampu', 'tanaman', 'tv', 'jam', 'buku', 'vas', 'kucing',
  'ketel', 'kursi', 'meja', 'lukisan', 'bantal', 'teko', 'radio',
  'boneka', 'keranjang', 'payung', 'sepatu', 'tas', 'piring', 'gelas',
  'lilin', 'kipas',
];

export const PALETTE = [
  '#e05b4f', '#f2a541', '#f7d154', '#7fb069', '#2e9e8f', '#4fa8e0',
  '#6b4fa1', '#e05b8a', '#d1495b', '#30638e', '#8c5e3c', '#43aa8b',
];

export const KEY_KINDS = [
  { id: 'tuntas', nameId: 'Kunci Tuntas', nameEn: 'Complete Key' },
  { id: 'cepat', nameId: 'Kunci Cepat', nameEn: 'Swift Key' },
  { id: 'mandiri', nameId: 'Kunci Mandiri', nameEn: 'Solo Key' },
];

export function buildRooms() {
  const rooms = [];
  SCENES.forEach((scene, si) => {
    DIFFICULTIES.forEach((diff, di) => {
      rooms.push({
        index: rooms.length,
        sceneId: scene.id,
        sceneIndex: si,
        diffIndex: di,
        changes: diff.changes,
        boss: !!scene.boss && di === 2,
        seedText: 'rumah-' + scene.id + '-' + diff.id,
      });
    });
  });
  return rooms;
}

export function totalChanges() {
  return buildRooms().reduce((sum, r) => sum + r.changes, 0);
}

export function totalKeys() {
  return buildRooms().length * KEY_KINDS.length;
}
