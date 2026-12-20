/* Canonical Mahjong Tile Catalog & Deck Helpers */

export const SUIT_ORDER = {
  dots: 1,
  bamboo: 2,
  characters: 3,
  winds: 4,
  dragons: 5,
  bonus: 6,
  joker: 7
};

const CHINESE_NUMS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

export const TILES = {};

// 1-9 Dots (Circles / Tong / Pin)
for (let n = 1; n <= 9; n++) {
  TILES[`${n}d`] = {
    code: `${n}d`,
    base: `${n}d`,
    suit: 'dots',
    rank: n,
    shortLabel: `${n}D`,
    name: `${n} Dots`,
    altName: `${n} Circle / ${n} Pin`,
    readingTip: n === 1
      ? '1 Dot is a large ornate flower-coin circle.'
      : `Count the ${n} circular coins on the tile.`
  };
}

// 1-9 Bamboo (Sticks / Tiao / Sou)
for (let n = 1; n <= 9; n++) {
  TILES[`${n}b`] = {
    code: `${n}b`,
    base: `${n}b`,
    suit: 'bamboo',
    rank: n,
    shortLabel: `${n}B`,
    name: `${n} Bamboo`,
    altName: `${n} Bam / ${n} Sou`,
    readingTip: n === 1
      ? '1 Bamboo is traditionally drawn as a little bird (sparrow/peacock) instead of a single stick!'
      : `Count the ${n} green, red, or blue bamboo stalks.`
  };
}

// 1-9 Characters (Craks / Wan / Man)
for (let n = 1; n <= 9; n++) {
  TILES[`${n}c`] = {
    code: `${n}c`,
    base: `${n}c`,
    suit: 'characters',
    rank: n,
    shortLabel: `${n}C`,
    name: `${n} Characters`,
    altName: `${n} Crak / ${n} Man (${CHINESE_NUMS[n]}萬)`,
    hanzi: CHINESE_NUMS[n],
    readingTip: `Top character "${CHINESE_NUMS[n]}" means ${n}; bottom red "萬" means 10,000.`
  };
}

// Riichi Red Fives (Akadora)
for (const [suitKey, suitName, letter] of [
  ['d', 'Dots', 'D'],
  ['b', 'Bamboo', 'B'],
  ['c', 'Characters', 'C']
]) {
  const code = `5${suitKey}r`;
  const base = `5${suitKey}`;
  TILES[code] = {
    ...TILES[base],
    code,
    base,
    isRedFive: true,
    shortLabel: `5${letter}★`,
    name: `Red 5 ${suitName}`,
    altName: `Akadora 5 ${suitName}`,
    readingTip: `Acts as a normal 5 ${suitName}, plus adds +1 bonus Dora point in Riichi Mahjong!`
  };
}

// Winds
const WINDS = [
  { code: 'we', rank: 1, shortLabel: 'E', name: 'East Wind', hanzi: '東', tip: 'East (東) is the dealer wind and starts every round.' },
  { code: 'ws', rank: 2, shortLabel: 'S', name: 'South Wind', hanzi: '南', tip: 'South (南) follows East counter-clockwise.' },
  { code: 'ww', rank: 3, shortLabel: 'W', name: 'West Wind', hanzi: '西', tip: 'West (西) looks like a boxed table with two legs inside.' },
  { code: 'wn', rank: 4, shortLabel: 'N', name: 'North Wind', hanzi: '北', tip: 'North (北) looks like two figures sitting back-to-back.' }
];
for (const w of WINDS) {
  TILES[w.code] = {
    code: w.code,
    base: w.code,
    suit: 'winds',
    rank: w.rank,
    isHonor: true,
    shortLabel: w.shortLabel,
    name: w.name,
    altName: `${w.hanzi} Wind`,
    hanzi: w.hanzi,
    readingTip: w.tip
  };
}

// Dragons
const DRAGONS = [
  { code: 'dr', rank: 1, shortLabel: 'RD', name: 'Red Dragon', hanzi: '中', tip: 'Red Dragon (中, "Center") — a vertical line piercing a crimson box.' },
  { code: 'dg', rank: 2, shortLabel: 'GD', name: 'Green Dragon', hanzi: '發', tip: 'Green Dragon (發, "Prosperity") — bright emerald calligraphy.' },
  { code: 'dw', rank: 3, shortLabel: 'WD', name: 'White Dragon', hanzi: '白', tip: 'White Dragon (白, "Soap") — an ornate empty blue frame.' }
];
for (const d of DRAGONS) {
  TILES[d.code] = {
    code: d.code,
    base: d.code,
    suit: 'dragons',
    rank: d.rank,
    isHonor: true,
    shortLabel: d.shortLabel,
    name: d.name,
    altName: `${d.hanzi} Dragon`,
    hanzi: d.hanzi,
    readingTip: d.tip
  };
}

// Bonus Flowers & Seasons
const BONUSES = [
  { code: 'f1', rank: 1, shortLabel: 'F1', name: 'Plum Flower', hanzi: '梅', kind: 'flower', seatWind: 'we', tip: 'Flower #1 (East seat flower). Reveal immediately and draw a replacement tile!' },
  { code: 'f2', rank: 2, shortLabel: 'F2', name: 'Orchid Flower', hanzi: '蘭', kind: 'flower', seatWind: 'ws', tip: 'Flower #2 (South seat flower). Reveal immediately and draw a replacement tile!' },
  { code: 'f3', rank: 3, shortLabel: 'F3', name: 'Chrysanthemum', hanzi: '菊', kind: 'flower', seatWind: 'ww', tip: 'Flower #3 (West seat flower). Reveal immediately and draw a replacement tile!' },
  { code: 'f4', rank: 4, shortLabel: 'F4', name: 'Bamboo Flower', hanzi: '竹', kind: 'flower', seatWind: 'wn', tip: 'Flower #4 (North seat flower). Reveal immediately and draw a replacement tile!' },
  { code: 's1', rank: 5, shortLabel: 'S1', name: 'Spring Season', hanzi: '春', kind: 'season', seatWind: 'we', tip: 'Season #1 (East seat season). Bonus tile worth extra points.' },
  { code: 's2', rank: 6, shortLabel: 'S2', name: 'Summer Season', hanzi: '夏', kind: 'season', seatWind: 'ws', tip: 'Season #2 (South seat season). Bonus tile worth extra points.' },
  { code: 's3', rank: 7, shortLabel: 'S3', name: 'Autumn Season', hanzi: '秋', kind: 'season', seatWind: 'ww', tip: 'Season #3 (West seat season). Bonus tile worth extra points.' },
  { code: 's4', rank: 8, shortLabel: 'S4', name: 'Winter Season', hanzi: '冬', kind: 'season', seatWind: 'wn', tip: 'Season #4 (North seat season). Bonus tile worth extra points.' }
];
for (const b of BONUSES) {
  TILES[b.code] = {
    code: b.code,
    base: b.code,
    suit: 'bonus',
    bonusKind: b.kind,
    rank: b.rank,
    seatWind: b.seatWind,
    isBonus: true,
    shortLabel: b.shortLabel,
    name: b.name,
    altName: `${b.hanzi} Bonus`,
    hanzi: b.hanzi,
    readingTip: b.tip
  };
}

// Singaporean Animal Tiles
const ANIMALS = [
  { code: 'a1', rank: 9, shortLabel: 'CAT', name: 'Cat Animal', hanzi: '貓', pairWith: 'a2', tip: 'Singaporean Animal tile! Worth +1 Tai immediately; pairs with Mouse for an instant bite bonus.' },
  { code: 'a2', rank: 10, shortLabel: 'MOU', name: 'Mouse Animal', hanzi: '鼠', pairWith: 'a1', tip: 'Singaporean Animal tile! Worth +1 Tai immediately; pairs with Cat.' },
  { code: 'a3', rank: 11, shortLabel: 'ROO', name: 'Rooster Animal', hanzi: '雞', pairWith: 'a4', tip: 'Singaporean Animal tile! Worth +1 Tai immediately; pairs with Centipede.' },
  { code: 'a4', rank: 12, shortLabel: 'CEN', name: 'Centipede Animal', hanzi: '蜈', pairWith: 'a3', tip: 'Singaporean Animal tile! Worth +1 Tai immediately; pairs with Rooster.' }
];
for (const a of ANIMALS) {
  TILES[a.code] = {
    code: a.code,
    base: a.code,
    suit: 'bonus',
    bonusKind: 'animal',
    rank: a.rank,
    pairWith: a.pairWith,
    isBonus: true,
    shortLabel: a.shortLabel,
    name: a.name,
    altName: `${a.hanzi} Animal`,
    hanzi: a.hanzi,
    readingTip: a.tip
  };
}

// American Joker Tile
TILES.jk = {
  code: 'jk',
  base: 'jk',
  suit: 'joker',
  rank: 1,
  isJoker: true,
  shortLabel: 'JKR',
  name: 'Joker',
  altName: 'Wild Tile (American)',
  hanzi: '★',
  readingTip: 'Wild tile in American Mahjong! Can substitute in sets of 3 or more (Pung, Kong, Quint) — NEVER in a single or pair.'
};

export const CORE_34_CODES = [
  '1d', '2d', '3d', '4d', '5d', '6d', '7d', '8d', '9d',
  '1b', '2b', '3b', '4b', '5b', '6b', '7b', '8b', '9b',
  '1c', '2c', '3c', '4c', '5c', '6c', '7c', '8c', '9c',
  'we', 'ws', 'ww', 'wn',
  'dr', 'dg', 'dw'
];

export const FLOWER_CODES = ['f1', 'f2', 'f3', 'f4', 's1', 's2', 's3', 's4'];
export const ANIMAL_CODES = ['a1', 'a2', 'a3', 'a4'];

export function getTileMeta(code) {
  return TILES[code] || TILES[baseCode(code)] || null;
}

export function baseCode(code) {
  if (!code) return '';
  if (code.length === 3 && code.endsWith('r')) return code.slice(0, 2);
  return code;
}

export function isSuitTile(code) {
  const m = getTileMeta(code);
  return Boolean(m && (m.suit === 'dots' || m.suit === 'bamboo' || m.suit === 'characters'));
}

export function isTerminal(code) {
  const m = getTileMeta(code);
  return Boolean(m && isSuitTile(code) && (m.rank === 1 || m.rank === 9));
}

export function isSimple(code) {
  const m = getTileMeta(code);
  return Boolean(m && isSuitTile(code) && m.rank >= 2 && m.rank <= 8);
}

export function isHonor(code) {
  const m = getTileMeta(code);
  return Boolean(m && m.isHonor);
}

export function isTerminalOrHonor(code) {
  return isTerminal(code) || isHonor(code);
}

export function isBonusTile(code) {
  const m = getTileMeta(code);
  return Boolean(m && m.isBonus);
}

export function isJokerTile(code) {
  return baseCode(code) === 'jk';
}

export function isRedFive(code) {
  return Boolean(TILES[code]?.isRedFive);
}

export function sortTileCodes(codes) {
  return [...codes].sort((a, b) => {
    const ma = getTileMeta(a);
    const mb = getTileMeta(b);
    if (!ma || !mb) return 0;
    const sDiff = SUIT_ORDER[ma.suit] - SUIT_ORDER[mb.suit];
    if (sDiff !== 0) return sDiff;
    if (ma.rank !== mb.rank) return ma.rank - mb.rank;
    return (ma.isRedFive ? 1 : 0) - (mb.isRedFive ? 1 : 0);
  });
}

export function nextDoraCode(indicatorCode) {
  const base = baseCode(indicatorCode);
  const meta = getTileMeta(base);
  if (!meta) return base;
  if (isSuitTile(base)) {
    const nextRank = meta.rank === 9 ? 1 : meta.rank + 1;
    return `${nextRank}${base[1]}`;
  }
  const windCycle = ['we', 'ws', 'ww', 'wn'];
  if (meta.suit === 'winds') {
    return windCycle[(windCycle.indexOf(base) + 1) % 4];
  }
  const dragonCycle = ['dw', 'dg', 'dr'];
  if (meta.suit === 'dragons') {
    return dragonCycle[(dragonCycle.indexOf(base) + 1) % 3];
  }
  return base;
}

export function buildWall(deckConfig = {}) {
  const wall = [];
  const useRedFives = Boolean(deckConfig.redFives);

  for (const code of CORE_34_CODES) {
    if (useRedFives && (code === '5d' || code === '5b' || code === '5c')) {
      wall.push(code, code, code, `${code}r`);
    } else {
      wall.push(code, code, code, code);
    }
  }

  if (deckConfig.flowers) {
    wall.push(...FLOWER_CODES);
  }
  if (deckConfig.animals) {
    wall.push(...ANIMAL_CODES);
  }
  if (deckConfig.jokers) {
    for (let i = 0; i < deckConfig.jokers; i++) {
      wall.push('jk');
    }
  }

  // Fisher-Yates shuffle
  for (let i = wall.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wall[i], wall[j]] = [wall[j], wall[i]];
  }
  return wall;
}
