/* American 14-Tile Mahjong Ruleset (Curated Beginner Practice Card) */

/**
 * Curated beginner-friendly American Mahjong practice patterns.
 * Inspired by classic American Mahjong categories (Evens, Consecutive Runs,
 * Winds & Dragons, Quints, 369) without reproducing copyrighted yearly NMJL cards.
 */
export const AMERICAN_PATTERNS = [
  {
    id: 'am-consec-1',
    category: 'Consecutive Run',
    name: '1-2-3-4 Run (1 Suit)',
    points: 25,
    formula: '11 222 3333 444 + any Pair (or 11 2222 3333 4444)',
    desc: 'Pair of 1s, Pung of 2s, Kong of 3s, Kong of 4s, plus a single matching Flower (14 tiles) — here simplified to: 111 222 333 444 + 55 in ONE suit.',
    groups: [
      { kind: 'pung', suitVar: 'A', rank: 1 },
      { kind: 'pung', suitVar: 'A', rank: 2 },
      { kind: 'pung', suitVar: 'A', rank: 3 },
      { kind: 'pung', suitVar: 'A', rank: 4 },
      { kind: 'pair', suitVar: 'A', rank: 5 }
    ],
    exampleTiles: ['1d', '1d', '1d', '2d', '2d', '2d', '3d', '3d', '3d', '4d', '4d', '4d', '5d', '5d']
  },
  {
    id: 'am-consec-2',
    category: 'Consecutive Run',
    name: 'Middle Run 5-6-7-8-9',
    points: 25,
    formula: '555 666 777 888 99 (same suit)',
    desc: 'Four Pungs of 5, 6, 7, 8 plus a Pair of 9s in any single suit. Jokers allowed in any Pung!',
    groups: [
      { kind: 'pung', suitVar: 'A', rank: 5 },
      { kind: 'pung', suitVar: 'A', rank: 6 },
      { kind: 'pung', suitVar: 'A', rank: 7 },
      { kind: 'pung', suitVar: 'A', rank: 8 },
      { kind: 'pair', suitVar: 'A', rank: 9 }
    ],
    exampleTiles: ['5b', '5b', '5b', '6b', '6b', '6b', '7b', '7b', 'jk', '8b', '8b', '8b', '9b', '9b']
  },
  {
    id: 'am-evens',
    category: '2468 (All Evens)',
    name: '2-4-6-8 Classic Evens',
    points: 25,
    formula: '222 444 666 888 + FF (Flowers)',
    desc: 'Pungs of 2, 4, 6, and 8 in one suit plus a Pair of Flowers (or any Dragon pair).',
    groups: [
      { kind: 'pung', suitVar: 'A', rank: 2 },
      { kind: 'pung', suitVar: 'A', rank: 4 },
      { kind: 'pung', suitVar: 'A', rank: 6 },
      { kind: 'pung', suitVar: 'A', rank: 8 },
      { kind: 'pair', fixedAny: ['f1', 'f2', 'f3', 'f4', 's1', 's2', 's3', 's4', 'dr', 'dg', 'dw'] }
    ],
    exampleTiles: ['2c', '2c', '2c', '4c', '4c', 'jk', '6c', '6c', '6c', '8c', '8c', '8c', 'f1', 'f2']
  },
  {
    id: 'am-369',
    category: '369',
    name: '3-6-9 Power Trio',
    points: 30,
    formula: '3333 6666 9999 + DD (Dragon Pair)',
    desc: 'Kongs (4 of a kind) of 3, 6, and 9 in one suit plus any matching Dragon pair. Jokers shine here!',
    groups: [
      { kind: 'kong', suitVar: 'A', rank: 3 },
      { kind: 'kong', suitVar: 'A', rank: 6 },
      { kind: 'kong', suitVar: 'A', rank: 9 },
      { kind: 'pair', fixedSame: ['dr', 'dg', 'dw'] }
    ],
    exampleTiles: ['3b', '3b', '3b', 'jk', '6b', '6b', '6b', '6b', '9b', '9b', '9b', 'jk', 'dr', 'dr']
  },
  {
    id: 'am-winds-dragons',
    category: 'Winds & Dragons',
    name: 'Four Winds & Red Dragon',
    points: 30,
    formula: 'EEE SSS WWW NNN + 中中',
    desc: 'A Pung of each Wind (East, South, West, North) plus a Pair of any Dragon.',
    groups: [
      { kind: 'pung', fixed: 'we' },
      { kind: 'pung', fixed: 'ws' },
      { kind: 'pung', fixed: 'ww' },
      { kind: 'pung', fixed: 'wn' },
      { kind: 'pair', fixedSame: ['dr', 'dg', 'dw'] }
    ],
    exampleTiles: ['we', 'we', 'we', 'ws', 'ws', 'jk', 'ww', 'ww', 'ww', 'wn', 'wn', 'wn', 'dr', 'dr']
  },
  {
    id: 'am-like-numbers',
    category: 'Any Like Numbers',
    name: 'Three-Suit Matching Numbers',
    points: 30,
    formula: 'NNNN (Dots) NNNN (Bam) NNNN (Crak) + FF',
    desc: 'Pick ANY number 1–9 and build a Kong of that number in all 3 suits + a pair of Flowers/Dragons!',
    dynamicLikeNumber: true,
    exampleTiles: ['7d', '7d', '7d', 'jk', '7b', '7b', '7b', '7b', '7c', '7c', '7c', 'jk', 'dg', 'dg']
  },
  {
    id: 'am-quint',
    category: 'Quints',
    name: 'Dragon Quint & Twin Kongs',
    points: 40,
    formula: 'DDDDD (5 Dragons w/ Joker) + 1111 + 999 + 55',
    desc: 'A Quint (5 of a kind — requires at least 1 Joker!) of any Dragon, a Kong of 1s, a Pung of 9s, and a Pair of 5s in one suit.',
    groups: [
      { kind: 'quint', fixedSame: ['dr', 'dg', 'dw'] },
      { kind: 'kong', suitVar: 'A', rank: 1 },
      { kind: 'pung', suitVar: 'A', rank: 9 },
      { kind: 'pair', suitVar: 'A', rank: 5 }
    ],
    exampleTiles: ['dr', 'dr', 'dr', 'jk', 'jk', '1d', '1d', '1d', '1d', '9d', '9d', '9d', '5d', '5d']
  }
];

export const AMERICAN = {
  id: 'american',
  name: 'American Mahjong',
  shortName: 'American',
  badge: 'Jokers & Patterns',
  difficulty: 'Pattern-Based',
  tagline: '14-tile Mahjong using Jokers, Flowers, the Charleston pass, and specific winning Card Patterns.',
  handSize: 13, // 13 dealt, 14 on draw/win (matches standard play flow; Charleston passes 3)
  allowsChow: false, // American Mahjong does NOT allow calling Chows!
  deckConfig: {
    flowers: true,
    animals: false,
    jokers: 8,
    redFives: false
  },
  terminology: {
    chow: 'No Chows',
    pong: 'Pung',
    kong: 'Kong',
    pair: 'Pair',
    win: 'Mahjong!',
    selfDraw: 'Self-Pick',
    discardWin: 'Call for Mahjong',
    scoreUnit: 'Pts',
    ready: 'Set (1 Away)'
  },
  minScoreToWin: 25,
  patterns: AMERICAN_PATTERNS,
  referenceHands: AMERICAN_PATTERNS.map((p) => ({
    name: `${p.category}: ${p.name}`,
    score: `${p.points} Pts`,
    desc: p.desc,
    tiles: p.exampleTiles
  })),
  deepDiveLesson: {
    id: 'ruleset-deep-dive',
    title: 'American Mahjong: Charleston, Jokers & The Card',
    subtitle: 'A totally different twist: match a specific pattern card!',
    sections: [
      {
        heading: '1. Match a Specific Hand Pattern (No Random Chows!)',
        body: 'Unlike Asian variants where any 4 sets + 1 pair wins, American Mahjong players match a specific pattern from a <strong>Hand Card</strong> (such as <em>2-4-6-8 Evens</em>, <em>3-6-9</em>, or <em>Any Like Numbers</em>). You can call discards for <strong>Pungs, Kongs, and Quints</strong>, but you cannot call Chows.'
      },
      {
        heading: '2. The Golden Rule of Jokers (★)',
        body: 'American sets include <strong>8 wild Joker tiles</strong>! Jokers can stand in for ANY tile in a group of 3 or more (Pung, Kong, Quint) — <strong>NEVER in a single tile or a pair!</strong>',
        exampleTiles: ['6b', '6b', 'jk', 'dr', 'dr', 'dr', 'jk']
      },
      {
        heading: '3. The Charleston Tile Pass',
        body: 'Before the first discard, players pass unwanted tiles right, across, and left in a ritual called the <strong>Charleston</strong> to sculpt their starting hand toward a pattern on the Card.',
        tip: 'In our Practice Table, you can do a quick guided Charleston swap of 3 tiles at the start of each American round, and the Coach automatically tracks your closest matching pattern!'
      }
    ],
    quiz: {
      prompt: 'Where are you ALLOWED to use a Joker (★) in American Mahjong?',
      options: [
        'In a Pair (2 matching tiles)',
        'In a Pung (3), Kong (4), or Quint (5) of matching tiles',
        'To replace a single missing tile in a 1-2-3 sequence'
      ],
      correctIndex: 1,
      explanation: 'Exactly right! Jokers can ONLY be used in identical groupings of 3 or more (Pung, Kong, Quint) — never in pairs or singles.'
    }
  },
  nearWinPreset: {
    hand: ['2c', '2c', '2c', '4c', '4c', 'jk', '6c', '6c', '6c', '8c', '8c', 'f1', 'f2'],
    note: 'Aiming for "2-4-6-8 Classic Evens" in Characters! Just draw or call one more 8 Characters (or a Joker) to complete your 8C Pung and win!'
  }
};
