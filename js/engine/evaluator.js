/* Core Mahjong Hand Evaluator, Tenpai Wait Finder & Beginner Coach Advisor */
import {
  CORE_34_CODES,
  FLOWER_CODES,
  baseCode,
  getTileMeta,
  isHonor,
  isJokerTile,
  isRedFive,
  isSimple,
  isSuitTile,
  nextDoraCode,
  sortTileCodes
} from '../tiles/catalog.js';
import { AMERICAN_PATTERNS } from '../rulesets/american.js';

const THIRTEEN_ORPHANS = [
  '1d', '9d', '1b', '9b', '1c', '9c',
  'we', 'ws', 'ww', 'wn', 'dr', 'dg', 'dw'
];

const SUIT_LETTERS = ['d', 'b', 'c'];

function toCountMap(codes) {
  const map = Object.create(null);
  for (const code of codes) {
    const b = baseCode(code);
    map[b] = (map[b] || 0) + 1;
  }
  return map;
}

function findFirstRemaining(counts) {
  for (const code of CORE_34_CODES) {
    if (counts[code] > 0) return code;
  }
  return null;
}

function solveSets(counts, setsNeeded) {
  if (setsNeeded === 0) {
    return findFirstRemaining(counts) === null ? [] : null;
  }

  const first = findFirstRemaining(counts);
  if (!first) return null;

  // Try Triplet (Pong)
  if (counts[first] >= 3) {
    counts[first] -= 3;
    const sub = solveSets(counts, setsNeeded - 1);
    counts[first] += 3;
    if (sub !== null) {
      return [{ type: 'pong', tiles: [first, first, first] }, ...sub];
    }
  }

  // Try Sequence (Chow)
  const meta = getTileMeta(first);
  if (meta && isSuitTile(first) && meta.rank <= 7) {
    const s = first[1];
    const t2 = `${meta.rank + 1}${s}`;
    const t3 = `${meta.rank + 2}${s}`;
    if (counts[t2] > 0 && counts[t3] > 0) {
      counts[first] -= 1;
      counts[t2] -= 1;
      counts[t3] -= 1;
      const sub = solveSets(counts, setsNeeded - 1);
      counts[first] += 1;
      counts[t2] += 1;
      counts[t3] += 1;
      if (sub !== null) {
        return [{ type: 'chow', tiles: [first, t2, t3] }, ...sub];
      }
    }
  }

  return null;
}

/**
 * Check standard 4-sets + 1-pair decomposition for concealed tiles + exposed melds.
 */
export function decomposeStandardHand(concealedCodes, exposedMelds = []) {
  const setsNeeded = 4 - exposedMelds.length;
  if (setsNeeded < 0) return null;
  if (concealedCodes.length !== setsNeeded * 3 + 2) return null;
  if (concealedCodes.some((c) => !CORE_34_CODES.includes(baseCode(c)))) return null;

  const counts = toCountMap(concealedCodes);
  const candidates = CORE_34_CODES.filter((c) => counts[c] >= 2);

  for (const pairCode of candidates) {
    counts[pairCode] -= 2;
    const melds = solveSets(counts, setsNeeded);
    counts[pairCode] += 2;
    if (melds !== null) {
      return {
        valid: true,
        melds,
        pair: [pairCode, pairCode]
      };
    }
  }
  return null;
}

export function isSevenPairs(concealedCodes, exposedMelds = []) {
  if (exposedMelds.length > 0 || concealedCodes.length !== 14) return false;
  if (concealedCodes.some((c) => !CORE_34_CODES.includes(baseCode(c)))) return false;
  const counts = toCountMap(concealedCodes);
  const keys = Object.keys(counts);
  return keys.length === 7 && keys.every((k) => counts[k] === 2);
}

export function isThirteenOrphans(concealedCodes, exposedMelds = []) {
  if (exposedMelds.length > 0 || concealedCodes.length !== 14) return false;
  const counts = toCountMap(concealedCodes);
  for (const code of THIRTEEN_ORPHANS) {
    if (!counts[code]) return false;
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const orphanTotal = THIRTEEN_ORPHANS.reduce((acc, c) => acc + (counts[c] || 0), 0);
  return total === 14 && orphanTotal === 14;
}

/**
 * Validate a 3-tile or 4-tile meld (used by drills and claim checks).
 */
export function classifyMeld(codes) {
  if (codes.length === 2) {
    if (baseCode(codes[0]) === baseCode(codes[1]) && !isJokerTile(codes[0])) {
      return { valid: true, type: 'pair', label: 'Pair (Eyes)' };
    }
    return { valid: false, reason: 'A pair needs 2 identical tiles.' };
  }
  if (codes.length === 3) {
    const sorted = sortTileCodes(codes.map(baseCode));
    if (sorted[0] === sorted[1] && sorted[1] === sorted[2]) {
      return { valid: true, type: 'pong', label: 'Pong (Triplet)' };
    }
    const m0 = getTileMeta(sorted[0]);
    const m1 = getTileMeta(sorted[1]);
    const m2 = getTileMeta(sorted[2]);
    if (
      m0 && m1 && m2 &&
      isSuitTile(sorted[0]) &&
      m0.suit === m1.suit &&
      m1.suit === m2.suit &&
      m1.rank === m0.rank + 1 &&
      m2.rank === m1.rank + 1
    ) {
      return { valid: true, type: 'chow', label: 'Chow (Sequence)' };
    }
    return { valid: false, reason: 'A 3-tile set must be either 3 identical tiles (Pong) or 3 consecutive numbers in the same suit (Chow).' };
  }
  if (codes.length === 4) {
    const b = baseCode(codes[0]);
    if (codes.every((c) => baseCode(c) === b)) {
      return { valid: true, type: 'kong', label: 'Kong (Quad)' };
    }
    return { valid: false, reason: 'A Kong needs 4 identical tiles.' };
  }
  return { valid: false, reason: 'Select 3 tiles for a Chow/Pong, or 2 for a Pair.' };
}

/* ============================================================
   American Mahjong Curated Pattern Matcher (with Jokers)
   ============================================================ */

function expandAmericanSpecs() {
  const specs = [];

  for (const pat of AMERICAN_PATTERNS) {
    if (pat.dynamicLikeNumber) {
      for (let rank = 1; rank <= 9; rank++) {
        // Kong of rank in all 3 suits + Pair of Flowers or any Dragon
        const pairTargets = ['flower', 'dr', 'dg', 'dw'];
        for (const pTarget of pairTargets) {
          specs.push({
            pattern: pat,
            label: `${pat.name} (${rank}s)`,
            slots: [
              { kind: 'kong', target: `${rank}d`, size: 4, allowsJoker: true },
              { kind: 'kong', target: `${rank}b`, size: 4, allowsJoker: true },
              { kind: 'kong', target: `${rank}c`, size: 4, allowsJoker: true },
              { kind: 'pair', target: pTarget, size: 2, allowsJoker: false }
            ]
          });
        }
      }
      continue;
    }

    const usesSuitA = pat.groups.some((g) => g.suitVar === 'A');
    const suitChoices = usesSuitA ? SUIT_LETTERS : [null];
    const sizeOf = { pair: 2, pung: 3, kong: 4, quint: 5 };

    for (const sA of suitChoices) {
      // Expand any fixedSame/fixedAny options
      let variants = [[]];
      for (const grp of pat.groups) {
        const size = sizeOf[grp.kind];
        const allowsJoker = size >= 3;
        let targets = [];
        if (grp.suitVar === 'A') {
          targets = [`${grp.rank}${sA}`];
        } else if (grp.fixed) {
          targets = [grp.fixed];
        } else if (grp.fixedSame) {
          targets = grp.fixedSame;
        } else if (grp.fixedAny) {
          targets = ['flower', 'dr', 'dg', 'dw'];
        }
        const nextVariants = [];
        for (const v of variants) {
          for (const t of targets) {
            nextVariants.push([...v, { kind: grp.kind, target: t, size, allowsJoker }]);
          }
        }
        variants = nextVariants;
      }

      for (const slots of variants) {
        specs.push({
          pattern: pat,
          label: pat.name,
          slots
        });
      }
    }
  }
  return specs;
}

const AMERICAN_SPECS = expandAmericanSpecs();

function normalizeAmericanCode(code) {
  const b = baseCode(code);
  if (FLOWER_CODES.includes(b)) return 'flower';
  return b;
}

function scoreAmericanSpec(allTiles, spec) {
  const counts = Object.create(null);
  let jokers = 0;
  for (const c of allTiles) {
    if (isJokerTile(c)) {
      jokers += 1;
    } else {
      const norm = normalizeAmericanCode(c);
      counts[norm] = (counts[norm] || 0) + 1;
    }
  }

  let missing = 0;
  let jokersLeft = jokers;
  const matchedGroups = [];
  const usedCounts = Object.create(null);

  // Satisfy non-joker slots (pairs) first!
  const orderedSlots = [...spec.slots].sort((a, b) => Number(a.allowsJoker) - Number(b.allowsJoker));

  for (const slot of orderedSlots) {
    const avail = counts[slot.target] || 0;
    const takeReal = Math.min(avail, slot.size);
    counts[slot.target] = avail - takeReal;
    usedCounts[slot.target] = (usedCounts[slot.target] || 0) + takeReal;

    let deficit = slot.size - takeReal;
    let takeJokers = 0;
    if (deficit > 0 && slot.allowsJoker && jokersLeft > 0) {
      takeJokers = Math.min(deficit, jokersLeft);
      jokersLeft -= takeJokers;
      deficit -= takeJokers;
    }
    missing += deficit;

    const groupTiles = [];
    for (let i = 0; i < takeReal; i++) groupTiles.push(slot.target === 'flower' ? 'f1' : slot.target);
    for (let i = 0; i < takeJokers; i++) groupTiles.push('jk');
    matchedGroups.push({ type: slot.kind, target: slot.target, tiles: groupTiles, deficit });
  }

  return {
    spec,
    missing,
    matchedGroups,
    usedCounts,
    jokersUsed: jokers - jokersLeft
  };
}

export function findClosestAmericanPattern(concealedCodes, exposedMelds = []) {
  const allTiles = [
    ...concealedCodes,
    ...exposedMelds.flatMap((m) => m.tiles)
  ];
  let best = null;
  for (const spec of AMERICAN_SPECS) {
    const res = scoreAmericanSpec(allTiles, spec);
    if (!best || res.missing < best.missing) {
      best = res;
      if (best.missing === 0) break;
    }
  }
  return best;
}

/* ============================================================
   Unified Ruleset-Aware Win Evaluator
   ============================================================ */

function gatherAllTiles(concealedCodes, exposedMelds) {
  return [
    ...concealedCodes,
    ...exposedMelds.flatMap((m) => m.tiles)
  ];
}

function analyzeSuits(allBaseCodes) {
  const suits = new Set();
  let hasHonors = false;
  for (const c of allBaseCodes) {
    const m = getTileMeta(c);
    if (!m) continue;
    if (m.suit === 'dots' || m.suit === 'bamboo' || m.suit === 'characters') {
      suits.add(m.suit);
    } else if (m.isHonor) {
      hasHonors = true;
    }
  }
  return { suitCount: suits.size, hasHonors };
}

export function evaluateWinningHand(concealedCodes, exposedMelds = [], ruleset, context = {}) {
  const {
    isSelfDraw = true,
    seatWind = 'we',
    roundWind = 'we',
    bonusTiles = [],
    doraIndicator = null,
    isRiichi = false,
    isFuriten = false
  } = context;

  // --- American Mahjong ---
  if (ruleset.id === 'american') {
    const allTiles = gatherAllTiles(concealedCodes, exposedMelds);
    if (allTiles.length !== 14) {
      return { isWin: false, missingRequirement: 'American Mahjong wins require 14 tiles matching a Card Pattern.' };
    }
    const closest = findClosestAmericanPattern(concealedCodes, exposedMelds);
    if (closest && closest.missing === 0) {
      return {
        isWin: true,
        patternName: closest.spec.pattern.name,
        totalScore: closest.spec.pattern.points,
        scoreLabel: `${closest.spec.pattern.points} Pts`,
        breakdown: [
          { name: `${closest.spec.pattern.category}: ${closest.spec.pattern.name}`, points: `${closest.spec.pattern.points} Pts` },
          ...(isSelfDraw ? [{ name: 'Self-Pick Bonus', points: '+5 Pts' }] : [])
        ],
        groups: closest.matchedGroups
      };
    }
    return {
      isWin: false,
      closestAmerican: closest,
      missingRequirement: closest
        ? `Not a complete Card Pattern yet (${closest.missing} tile${closest.missing === 1 ? '' : 's'} away from ${closest.spec.label}).`
        : 'Hand does not match a Card Pattern.'
    };
  }

  // --- 13-Tile Asian Rulesets (Classic/HK, Riichi, Singaporean) ---
  const decomp = decomposeStandardHand(concealedCodes, exposedMelds);
  const sevenPairs = !decomp && isSevenPairs(concealedCodes, exposedMelds);
  const thirteenOrphans = !decomp && !sevenPairs && isThirteenOrphans(concealedCodes, exposedMelds);

  if (!decomp && !sevenPairs && !thirteenOrphans) {
    return {
      isWin: false,
      missingRequirement: 'Does not form 4 complete sets + 1 pair (or a special hand like Seven Pairs).'
    };
  }

  const allRaw = gatherAllTiles(concealedCodes, exposedMelds);
  const allBase = allRaw.map(baseCode);
  const allMelds = decomp ? [...exposedMelds, ...decomp.melds] : [];
  const isConcealed = exposedMelds.length === 0;
  const { suitCount, hasHonors } = analyzeSuits(allBase);
  const allChows = decomp && allMelds.every((m) => m.type === 'chow');
  const allPongs = decomp && allMelds.every((m) => m.type === 'pong' || m.type === 'kong');
  const allSimples = allBase.every(isSimple);
  const dragonPongs = allMelds.filter((m) => (m.type === 'pong' || m.type === 'kong') && ['dr', 'dg', 'dw'].includes(baseCode(m.tiles[0])));
  const seatWindPong = allMelds.some((m) => (m.type === 'pong' || m.type === 'kong') && baseCode(m.tiles[0]) === seatWind);
  const roundWindPong = allMelds.some((m) => (m.type === 'pong' || m.type === 'kong') && baseCode(m.tiles[0]) === roundWind);

  const groups = decomp
    ? [...allMelds, { type: 'pair', tiles: decomp.pair }]
    : sevenPairs
      ? Object.keys(toCountMap(allBase)).map((k) => ({ type: 'pair', tiles: [k, k] }))
      : [{ type: 'special', tiles: sortTileCodes(allBase) }];

  // === Classic / Hong Kong ===
  if (ruleset.id === 'classic-hk') {
    const breakdown = [];
    let fan = 0;
    const add = (name, val) => { breakdown.push({ name, points: `+${val} Fan` }); fan += val; };

    if (thirteenOrphans) add('Thirteen Orphans', 13);
    else if (sevenPairs) add('Seven Pairs', 4);
    else {
      if (allChows) add('Common Hand (All Chows)', 1);
      if (allPongs) add('All Pongs (Dui Dui Hu)', 3);
      if (suitCount === 1 && !hasHonors) add('Full Flush (Qing Yi Se)', 7);
      else if (suitCount === 1 && hasHonors) add('Half Flush (Hun Yi Se)', 3);
      if (dragonPongs.length > 0) add(`Dragon Pong ×${dragonPongs.length}`, dragonPongs.length);
      if (seatWindPong) add('Seat Wind Pong', 1);
      if (roundWindPong) add('Round Wind Pong', 1);
    }

    if (isSelfDraw) add('Self-Draw (Zimo)', 1);
    if (isConcealed) add('Concealed Hand', 1);
    const flowerScore = bonusTiles.filter((b) => getTileMeta(b)?.seatWind === seatWind).length;
    if (flowerScore > 0) add(`Seat Flower/Season ×${flowerScore}`, flowerScore);
    if (breakdown.length === 0) {
      breakdown.push({ name: 'Chicken Hand (Beginner Win)', points: '0 Fan' });
    }

    return {
      isWin: true,
      patternName: breakdown[0].name,
      totalScore: fan,
      scoreLabel: `${fan} Fan`,
      breakdown,
      groups
    };
  }

  // === Japanese Riichi ===
  if (ruleset.id === 'riichi') {
    const yaku = [];
    let han = 0;
    const addYaku = (name, val) => { yaku.push({ name, points: `+${val} Han` }); han += val; };

    if (thirteenOrphans) addYaku('Kokushi Musou (13 Orphans)', 13);
    else if (sevenPairs) addYaku('Chiitoitsu (Seven Pairs)', 2);
    else {
      if (isRiichi) addYaku('Riichi', 1);
      if (isConcealed && isSelfDraw) addYaku('Menzen Tsumo (Closed Self-Draw)', 1);
      if (allSimples) addYaku('Tanyao (All Simples 2–8)', 1);
      if (isConcealed && allChows && !isHonor(decomp.pair[0])) addYaku('Pinfu (All Sequences)', 1);
      if (allPongs) addYaku('Toitoi (All Triplets)', 2);
      if (dragonPongs.length > 0) addYaku(`Yakuhai Dragon ×${dragonPongs.length}`, dragonPongs.length);
      if (seatWindPong) addYaku('Seat Wind Yakuhai', 1);
      if (roundWindPong) addYaku('Round Wind Yakuhai', 1);
      if (suitCount === 1 && !hasHonors) addYaku('Chinitsu (Full Flush)', isConcealed ? 6 : 5);
      else if (suitCount === 1 && hasHonors) addYaku('Honitsu (Half Flush)', isConcealed ? 3 : 2);
    }

    if (yaku.length === 0) {
      return {
        isWin: false,
        structureValid: true,
        missingRequirement: 'No Yaku! In Riichi Mahjong you need at least 1 Yaku (e.g., Riichi, Tanyao 2–8 only, Dragon Pon, or Closed Self-Draw).'
      };
    }

    if (!isSelfDraw && isFuriten) {
      return {
        isWin: false,
        structureValid: true,
        missingRequirement: 'Furiten! You previously discarded a winning tile, so you cannot call Ron — you can only win by Self-Draw (Tsumo).'
      };
    }

    // Dora & Red 5 bonus (only added AFTER at least 1 Yaku exists!)
    const breakdown = [...yaku];
    const redFiveCount = allRaw.filter(isRedFive).length;
    if (redFiveCount > 0) {
      breakdown.push({ name: `Red 5 (Akadora) ×${redFiveCount}`, points: `+${redFiveCount} Han` });
      han += redFiveCount;
    }
    if (doraIndicator) {
      const doraTile = nextDoraCode(doraIndicator);
      const doraCount = allBase.filter((c) => c === doraTile).length;
      if (doraCount > 0) {
        breakdown.push({ name: `Dora (${getTileMeta(doraTile)?.shortLabel || doraTile}) ×${doraCount}`, points: `+${doraCount} Han` });
        han += doraCount;
      }
    }

    return {
      isWin: true,
      patternName: yaku[0].name,
      totalScore: han,
      scoreLabel: `${han} Han`,
      breakdown,
      groups
    };
  }

  // === Singaporean ===
  if (ruleset.id === 'singapore') {
    const breakdown = [];
    let tai = 0;
    const add = (name, val) => { breakdown.push({ name, points: `+${val} Tai` }); tai += val; };

    if (thirteenOrphans) add('Thirteen Wonders', 5);
    else if (sevenPairs) add('Seven Pairs', 3);
    else {
      if (allChows) add('Ping Hu (All Chows)', bonusTiles.length === 0 ? 4 : 1);
      if (allPongs) add('Pong Pong Hu (All Pongs)', 2);
      if (suitCount === 1 && !hasHonors) add('Full Flush (Qing Yi Se)', 4);
      else if (suitCount === 1 && hasHonors) add('Half Flush (Ban Se)', 2);
      if (dragonPongs.length > 0) add(`Dragon Pong ×${dragonPongs.length}`, dragonPongs.length);
      if (seatWindPong) add('Seat Wind Pong', 1);
      if (roundWindPong) add('Round Wind Pong', 1);
    }

    const animals = bonusTiles.filter((b) => getTileMeta(b)?.bonusKind === 'animal');
    if (animals.length > 0) add(`Animal Tiles ×${animals.length}`, animals.length);
    const seatBonuses = bonusTiles.filter((b) => getTileMeta(b)?.seatWind === seatWind);
    if (seatBonuses.length > 0) add(`Seat Flower/Season ×${seatBonuses.length}`, seatBonuses.length);
    if (isSelfDraw && tai > 0) add('Self-Draw (Zi Mo)', 1);

    const cappedTai = Math.min(5, tai);
    if (tai < 1) {
      return {
        isWin: false,
        structureValid: true,
        missingRequirement: 'Needs at least 1 Tai to Hu in Singaporean Mahjong (e.g., an Animal/Seat Flower, Dragon Pong, Ping Hu, or Half Flush).'
      };
    }

    return {
      isWin: true,
      patternName: breakdown[0].name,
      totalScore: cappedTai,
      scoreLabel: `${cappedTai} Tai${tai > 5 ? ' (Max 5)' : ''}`,
      breakdown,
      groups
    };
  }

  return { isWin: false, missingRequirement: 'Unknown ruleset.' };
}

/* ============================================================
   Tenpai Wait Finder (1 Tile Away Detection)
   ============================================================ */

export function findTenpaiWaits(concealedCodes, exposedMelds = [], ruleset, context = {}) {
  const waits = [];
  const structureOnlyWaits = [];

  if (ruleset.id === 'american') {
    const candidates = [...CORE_34_CODES, 'f1', 'jk'];
    for (const cand of candidates) {
      const res = evaluateWinningHand([...concealedCodes, cand], exposedMelds, ruleset, { ...context, isSelfDraw: true });
      if (res.isWin) waits.push(cand);
    }
    return { isTenpai: waits.length > 0, waits, structureOnlyWaits };
  }

  for (const cand of CORE_34_CODES) {
    // Skip if already holding 4 copies of this tile
    const existing = gatherAllTiles(concealedCodes, exposedMelds).filter((c) => baseCode(c) === cand).length;
    if (existing >= 4) continue;

    const testConcealed = [...concealedCodes, cand];
    const res = evaluateWinningHand(testConcealed, exposedMelds, ruleset, {
      ...context,
      isSelfDraw: true,
      isFuriten: false
    });
    if (res.isWin) {
      waits.push(cand);
    } else if (res.structureValid) {
      structureOnlyWaits.push(cand);
    }
  }

  return {
    isTenpai: waits.length > 0,
    waits,
    structureOnlyWaits
  };
}

export function checkFuriten(waits, ownDiscards) {
  const discardBases = new Set(ownDiscards.map(baseCode));
  return waits.some((w) => discardBases.has(baseCode(w)));
}

/* ============================================================
   Beginner Efficiency Advisor / Live Coach
   ============================================================ */

function scoreHandShape(concealedCodes) {
  const bases = concealedCodes.map(baseCode);
  const counts = toCountMap(bases);
  let score = 0;

  for (const [code, cnt] of Object.entries(counts)) {
    const m = getTileMeta(code);
    if (!m) continue;
    if (cnt >= 3) score += 28;
    else if (cnt === 2) score += 13;

    if (isSuitTile(code)) {
      const s = code[1];
      const r = m.rank;
      const hasPrev = counts[`${r - 1}${s}`] > 0;
      const hasNext = counts[`${r + 1}${s}`] > 0;
      const hasGapPrev = counts[`${r - 2}${s}`] > 0;
      const hasGapNext = counts[`${r + 2}${s}`] > 0;

      if (hasPrev && hasNext) score += 14 * cnt; // part of complete sequence!
      else if (hasPrev || hasNext) score += 8 * cnt; // adjacent connector
      else if (hasGapPrev || hasGapNext) score += 3.5 * cnt; // gutshot connector

      // Middle tiles (3-7) connect more easily than terminals (1, 9)
      if (r >= 3 && r <= 7) score += 2.2 * cnt;
      else if (r === 2 || r === 8) score += 1 * cnt;
    } else if (m.suit === 'dragons') {
      score += cnt >= 2 ? 4 : -1;
    } else if (m.suit === 'winds') {
      score += cnt >= 2 ? 2 : -2.5;
    }
  }

  return score;
}

/**
 * Recommends the best tile to discard from a 14-tile (or active-turn) hand with a beginner explanation.
 */
export function suggestBestDiscard(concealedCodes, exposedMelds = [], ruleset, context = {}) {
  if (!concealedCodes.length) return null;

  // --- American Mahjong Coach ---
  if (ruleset.id === 'american') {
    const closest = findClosestAmericanPattern(concealedCodes, exposedMelds);
    if (closest) {
      let bestIdx = 0;
      let bestMissing = Infinity;
      for (let i = 0; i < concealedCodes.length; i++) {
        if (isJokerTile(concealedCodes[i])) continue; // Never discard a Joker!
        const nextHand = concealedCodes.filter((_, idx) => idx !== i);
        const test = findClosestAmericanPattern(nextHand, exposedMelds);
        if (test && test.missing < bestMissing) {
          bestMissing = test.missing;
          bestIdx = i;
        }
      }
      const chosen = concealedCodes[bestIdx];
      const meta = getTileMeta(chosen);
      return {
        index: bestIdx,
        code: chosen,
        reason: `Discard ${meta?.name || chosen} — it doesn't fit your closest Card Pattern (${closest.spec.label}, ${bestMissing} tile${bestMissing === 1 ? '' : 's'} away). Keep your Jokers!`
      };
    }
  }

  // --- 13-Tile Asian Rulesets ---
  // 1. Check if any discard puts us directly into Tenpai (1 away from winning)!
  let bestTenpai = null;
  const ownDiscards = context.ownDiscards || [];

  for (let i = 0; i < concealedCodes.length; i++) {
    const candidateHand = concealedCodes.filter((_, idx) => idx !== i);
    const { isTenpai, waits } = findTenpaiWaits(candidateHand, exposedMelds, ruleset, context);
    if (isTenpai) {
      const furitenPenalty = ruleset.id === 'riichi' && checkFuriten(waits, [...ownDiscards, concealedCodes[i]]) ? -50 : 0;
      const val = waits.length * 10 + furitenPenalty;
      if (!bestTenpai || val > bestTenpai.val) {
        bestTenpai = { index: i, code: concealedCodes[i], waits, val };
      }
    }
  }

  if (bestTenpai) {
    const meta = getTileMeta(bestTenpai.code);
    const waitNames = bestTenpai.waits.slice(0, 3).map((w) => getTileMeta(w)?.shortLabel || w).join(', ');
    return {
      index: bestTenpai.index,
      code: bestTenpai.code,
      reachesTenpai: true,
      waits: bestTenpai.waits,
      reason: `Discard ${meta?.name} to reach Ready (${ruleset.terminology.ready})! Waiting on: ${waitNames}${bestTenpai.waits.length > 3 ? '…' : ''}.`
    };
  }

  // 2. Otherwise maximize remaining hand shape efficiency
  let bestIdx = 0;
  let bestScore = -Infinity;
  for (let i = 0; i < concealedCodes.length; i++) {
    const code = concealedCodes[i];
    const nextHand = concealedCodes.filter((_, idx) => idx !== i);
    // Avoid discarding Red 5 if a normal 5 exists
    const redPenalty = isRedFive(code) ? -3 : 0;
    const score = scoreHandShape(nextHand) + redPenalty;
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  const chosen = concealedCodes[bestIdx];
  const meta = getTileMeta(chosen);
  const counts = toCountMap(concealedCodes);
  const cnt = counts[baseCode(chosen)] || 1;

  let reason = `Discard ${meta?.name} — it adds the least connection to your sets and pairs.`;
  if (meta?.isHonor && cnt === 1) {
    reason = `Discard ${meta.name} — an isolated Honor tile cannot form a sequence, so it's safest to let go early.`;
  } else if (isSuitTile(chosen) && (meta.rank === 1 || meta.rank === 9) && cnt === 1) {
    reason = `Discard ${meta.name} — an isolated terminal (1 or 9) only connects in one direction, whereas middle tiles (3–7) build sequences much faster.`;
  } else if (cnt === 1) {
    reason = `Discard ${meta?.name} — it is unconnected right now, keeping your stronger pairs and sequence connectors intact.`;
  }

  return {
    index: bestIdx,
    code: chosen,
    reachesTenpai: false,
    reason
  };
}
