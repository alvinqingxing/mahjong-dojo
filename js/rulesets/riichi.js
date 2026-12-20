/* Japanese Riichi 13-Tile Mahjong Ruleset */

export const RIICHI = {
  id: 'riichi',
  name: 'Japanese Riichi',
  shortName: 'Riichi (JP)',
  badge: 'Strategic',
  difficulty: 'Intermediate',
  tagline: 'Tactical 13-tile Mahjong with Yaku requirements, Riichi bets, Dora bonuses, and Furiten.',
  handSize: 13,
  allowsChow: true,
  deckConfig: {
    flowers: false,
    animals: false,
    jokers: false,
    redFives: true
  },
  terminology: {
    chow: 'Chi',
    pong: 'Pon',
    kong: 'Kan',
    pair: 'Pair (Jantou)',
    win: 'Ron / Tsumo!',
    selfDraw: 'Tsumo (Self-Draw)',
    discardWin: 'Ron (Discard Win)',
    scoreUnit: 'Han',
    ready: 'Tenpai'
  },
  minScoreToWin: 1, // Must have at least 1 Yaku!
  referenceHands: [
    {
      name: 'Riichi (Ready Bet)',
      score: '1 Han (Concealed)',
      desc: 'When concealed and 1 tile from winning (Tenpai), declare Riichi to lock your hand and guarantee 1 Yaku!',
      tiles: ['2d', '3d', '4d', '4b', '5br', '6b', '3c', '4c', '5c', '7d', '8d', '9d', '6c', '6c']
    },
    {
      name: 'Tanyao (All Simples)',
      score: '1 Han',
      desc: 'Use ONLY numbered tiles 2 through 8 — zero 1s, 9s, Winds, or Dragons. Super beginner-friendly!',
      tiles: ['2d', '3d', '4d', '5b', '6b', '7b', '3c', '4c', '5c', '6c', '6c', '6c', '8d', '8d']
    },
    {
      name: 'Yakuhai (Value Triplet)',
      score: '1 Han',
      desc: 'A triplet of any Dragon (中/發/白), Round Wind (East), or your Seat Wind.',
      tiles: ['dr', 'dr', 'dr', '1b', '2b', '3b', '5d', '6d', '7d', '7c', '8c', '9c', '4b', '4b']
    },
    {
      name: 'Pinfu (No-Points Hand)',
      score: '1 Han (Concealed)',
      desc: 'Concealed hand with 4 sequences (Chi), a non-value pair, and a two-sided wait.',
      tiles: ['1d', '2d', '3d', '4b', '5b', '6b', '6c', '7c', '8c', '3b', '4b', '5b', '7d', '7d']
    },
    {
      name: 'Honitsu (Half Flush)',
      score: '3 Han Closed / 2 Open',
      desc: 'All tiles in one suit plus Honors (Winds and Dragons).',
      tiles: ['1c', '2c', '3c', '4c', '5cr', '6c', '7c', '8c', '9c', 'we', 'we', 'we', 'dr', 'dr']
    },
    {
      name: 'Chiitoitsu (Seven Pairs)',
      score: '2 Han (Concealed)',
      desc: '7 distinct pairs, completely concealed.',
      tiles: ['1d', '1d', '4d', '4d', '2b', '2b', '6b', '6b', '3c', '3c', '9c', '9c', 'dg', 'dg']
    }
  ],
  deepDiveLesson: {
    id: 'ruleset-deep-dive',
    title: 'Riichi Essentials: Yaku, Dora & Furiten',
    subtitle: 'The three golden rules that make Japanese Riichi unique.',
    sections: [
      {
        heading: '1. You MUST Have a Yaku to Win',
        body: 'In Riichi, making 4 sets + 1 pair is not enough by itself — your hand needs at least one valid scoring pattern called a <strong>Yaku</strong>. Calling Chi/Pon opens your hand and disables concealed-only Yaku like Riichi and Pinfu, so beginners should stay closed unless aiming for <strong>Tanyao (2–8 only)</strong> or a <strong>Dragon Pon</strong>!'
      },
      {
        heading: '2. Dora & Red 5s Are Bonus Points (Not Yaku)',
        body: 'The face-up <strong>Dora Indicator</strong> on the table makes the <em>next</em> tile in order worth +1 Han (e.g., if 3 Dots is shown, 4 Dots is Dora). Red 5 tiles (★) also add +1 Han each. Remember: Dora boosts your score, but cannot substitute for a Yaku!'
      },
      {
        heading: '3. Watch Out for Furiten!',
        body: 'If ANY tile you need to win is sitting in your own discard pile, you are in <strong>Furiten</strong>. While in Furiten, you cannot call <strong>Ron</strong> on an opponent\'s discard — you can only win by self-drawing (<strong>Tsumo</strong>).',
        exampleTiles: ['2d', '3d', '4d', '5br', '6b', '7b', '3c', '4c', '5c', '6d', '7d', '8d', '5c', '5c'],
        tip: 'Notice the Red 5 Bamboo (5B★) above — that hand has Tanyao (all 2–8) + Red 5 Dora = 2 Han!'
      }
    ],
    quiz: {
      prompt: 'In Riichi Mahjong, you have 4 sets + 1 pair with two Red 5s, an open Chi, and NO Yaku. Can you win?',
      options: [
        'Yes, because Red 5s give you 2 Han',
        'No — Dora/Red 5s are bonus points and do not count as a Yaku',
        'Yes, if you win by Ron'
      ],
      correctIndex: 1,
      explanation: 'Correct! Dora and Red 5s only add points AFTER you have at least 1 real Yaku (like Tanyao, Yakuhai, or Riichi).'
    }
  },
  nearWinPreset: {
    hand: ['2d', '3d', '4d', '4b', '5br', '6b', '3c', '4c', '5c', '6d', '7d', '6c', '6c'],
    note: 'All tiles are 2–8 (Tanyao Yaku!) and your hand is closed so you can even declare Riichi! Waiting on 5D or 8D.'
  }
};
