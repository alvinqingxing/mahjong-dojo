/* Classic / Hong Kong 13-Tile Mahjong Ruleset (Default) */

export const CLASSIC_HK = {
  id: 'classic-hk',
  name: 'Classic / Hong Kong',
  shortName: 'Classic / HK',
  badge: 'Recommended',
  difficulty: 'Beginner Friendly',
  tagline: 'The classic 13-tile game: build 4 sets + 1 pair with intuitive Fan scoring.',
  handSize: 13,
  allowsChow: true,
  deckConfig: {
    flowers: true,
    animals: false,
    jokers: false,
    redFives: false
  },
  terminology: {
    chow: 'Chow',
    pong: 'Pong',
    kong: 'Kong',
    pair: 'Eyes (Pair)',
    win: 'Mahjong!',
    selfDraw: 'Self-Draw (Zimo)',
    discardWin: 'Claim Win (Chut Cung)',
    scoreUnit: 'Fan',
    ready: 'Waiting (Tenpai)'
  },
  minScoreToWin: 0, // Beginner friendly (0-fan Chicken Hand allowed; 3-fan table norm noted in lessons)
  referenceHands: [
    {
      name: 'Common Hand (Ping Hu)',
      score: '1 Fan',
      desc: 'All 4 sets are Chows (sequences) plus any pair. Clean, fast, and easy to build.',
      tiles: ['2d', '3d', '4d', '5b', '6b', '7b', '3c', '4c', '5c', '6d', '7d', '8d', '5c', '5c']
    },
    {
      name: 'Dragon Pong',
      score: '1 Fan',
      desc: 'Include a triplet (Pong) of Red, Green, or White Dragons — instant scoring!',
      tiles: ['dr', 'dr', 'dr', '2b', '3b', '4b', '6c', '7c', '8c', '4d', '5d', '6d', 'ws', 'ws']
    },
    {
      name: 'All Pongs (Dui Dui Hu)',
      score: '3 Fan',
      desc: 'All 4 sets are triplets (Pongs) or quads (Kongs) plus a pair.',
      tiles: ['2d', '2d', '2d', '6b', '6b', '6b', '9c', '9c', '9c', 'we', 'we', 'we', '4c', '4c']
    },
    {
      name: 'Half Flush (Hun Yi Se)',
      score: '3 Fan',
      desc: 'Every tile belongs to ONE suit (Dots, Bamboo, or Characters) plus Honors (Winds/Dragons).',
      tiles: ['1b', '2b', '3b', '4b', '5b', '6b', '7b', '8b', '9b', 'dg', 'dg', 'dg', 'we', 'we']
    },
    {
      name: 'Full Flush (Qing Yi Se)',
      score: '7 Fan',
      desc: 'All 14 tiles come from a single suit with zero Honor tiles. High risk, huge reward!',
      tiles: ['1d', '2d', '3d', '3d', '4d', '5d', '6d', '6d', '6d', '7d', '8d', '9d', '5d', '5d']
    },
    {
      name: 'Seven Pairs',
      score: '4 Fan (House Variant)',
      desc: 'Special hand made of 7 separate pairs instead of 4 sets + 1 pair.',
      tiles: ['2d', '2d', '5d', '5d', '3b', '3b', '8b', '8b', '4c', '4c', 'we', 'we', 'dr', 'dr']
    }
  ],
  deepDiveLesson: {
    id: 'ruleset-deep-dive',
    title: 'Hong Kong Scoring & Fan Basics',
    subtitle: 'How classic tables reward cleaner, rarer hands.',
    sections: [
      {
        heading: 'What is Fan (Faan)?',
        body: 'In Classic Hong Kong Mahjong, winning hands earn points called <strong>Fan</strong>. Many casual tables play with a <strong>3-Fan minimum</strong> so players aim for themed hands rather than random "Chicken Hands" (0 Fan). In our practice table, 0-Fan hands can win too so you can learn comfortably while seeing your Fan breakdown!'
      },
      {
        heading: '3 Easy Ways Beginners Score Fan',
        bullets: [
          '<strong>Dragon Pong (+1 Fan):</strong> Collect 3 matching Red (中), Green (發), or White (白) Dragons.',
          '<strong>All Pongs (+3 Fan):</strong> Build 4 triplets instead of sequences — already meets a 3-Fan minimum!',
          '<strong>Half Flush (+3 Fan):</strong> Stick to one suit (like Bamboo) plus Winds/Dragons.'
        ],
        exampleTiles: ['2b', '3b', '4b', '6b', '7b', '8b', '9b', '9b', '9b', 'dg', 'dg', 'dg', 'we', 'we'],
        tip: 'Flowers & Seasons are bonus tiles: if you draw one, place it aside face-up and immediately draw a replacement tile!'
      }
    ],
    quiz: {
      prompt: 'Which hand earns +3 Fan in Classic Hong Kong Mahjong?',
      options: [
        'A hand with 1 Dragon Pong and 3 Chows',
        'A Half Flush (one suit + Honors)',
        'A single pair of East Winds'
      ],
      correctIndex: 1,
      explanation: 'A Half Flush (one suit combined with Winds/Dragons) is worth 3 Fan — a classic beginner target!'
    }
  },
  nearWinPreset: {
    hand: ['2d', '3d', '4d', '5b', '6b', '7b', '3c', '4c', 'dr', 'dr', 'dr', '8d', '8d'],
    note: 'You already have 3 completed sets + a pair of 8 Dots! Complete your 3-4 Characters sequence with a 2C or 5C to declare Mahjong.'
  }
};
