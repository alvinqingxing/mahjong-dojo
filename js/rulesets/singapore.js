/* Singaporean 13-Tile Mahjong Ruleset */

export const SINGAPORE = {
  id: 'singapore',
  name: 'Singaporean Mahjong',
  shortName: 'Singapore',
  badge: 'Flowers & Animals',
  difficulty: 'Beginner–Intermediate',
  tagline: 'Fast, lively 13-tile Mahjong featuring Animal tiles, instant flower payouts, Tai scoring, and Shooter rules.',
  handSize: 13,
  allowsChow: true,
  deckConfig: {
    flowers: true,
    animals: true,
    jokers: false,
    redFives: false
  },
  terminology: {
    chow: 'Chow',
    pong: 'Pong',
    kong: 'Kong',
    pair: 'Pair (Eyes)',
    win: 'Hu! (Mahjong)',
    selfDraw: 'Zi Mo (Self-Draw)',
    discardWin: 'Hu (Discard)',
    scoreUnit: 'Tai',
    ready: 'Ting (Ready)'
  },
  minScoreToWin: 1,
  referenceHands: [
    {
      name: 'Animal & Flower Bonus',
      score: '+1 Tai each',
      desc: 'Animals (Cat, Mouse, Rooster, Centipede) and your seat Flower/Season automatically award Tai and draw a replacement tile!',
      tiles: ['a1', 'a2', 'a3', 'a4', 'f1', 's1']
    },
    {
      name: 'Ping Hu (All Chows)',
      score: '1 Tai (4 Tai w/ no flowers)',
      desc: '4 sequences + a non-value pair. A staple fast hand in Singaporean games.',
      tiles: ['1d', '2d', '3d', '4b', '5b', '6b', '6c', '7c', '8c', '2b', '3b', '4b', '5d', '5d']
    },
    {
      name: 'Dragon or Seat Wind Pong',
      score: '1 Tai',
      desc: 'Triplet of any Dragon (中/發/白) or your Seat/Prevailing Wind.',
      tiles: ['dg', 'dg', 'dg', '2d', '3d', '4d', '5b', '6b', '7b', '7c', '8c', '9c', '4c', '4c']
    },
    {
      name: 'Pong Pong Hu (All Pongs)',
      score: '2 Tai',
      desc: '4 triplets/quads + 1 pair. Pairs well with Dragon Pongs or Half Flush to hit the 5-Tai limit!',
      tiles: ['3d', '3d', '3d', '5b', '5b', '5b', '8c', '8c', '8c', 'dr', 'dr', 'dr', '2d', '2d']
    },
    {
      name: 'Half Flush (Ban Se)',
      score: '2 Tai',
      desc: 'One single suit plus Honor tiles (Winds & Dragons).',
      tiles: ['2b', '3b', '4b', '5b', '6b', '7b', '8b', '8b', '8b', 'we', 'we', 'we', 'dw', 'dw']
    },
    {
      name: 'Full Flush (Qing Yi Se)',
      score: '4 Tai',
      desc: 'All tiles in one pure suit — almost hits the 5-Tai maximum by itself!',
      tiles: ['1c', '2c', '3c', '3c', '4c', '5c', '6c', '7c', '8c', '9c', '9c', '9c', '5c', '5c']
    }
  ],
  deepDiveLesson: {
    id: 'ruleset-deep-dive',
    title: 'Singaporean Animals, Tai & Shooter Rule',
    subtitle: 'Lively bonus tiles and risk-reward rules unique to Singapore.',
    sections: [
      {
        heading: '1. Four Animal Tiles (Instant Payouts!)',
        body: 'Singaporean Mahjong adds 4 unique bonus tiles: <strong>Cat (貓), Mouse (鼠), Rooster (雞), and Centipede (蜈)</strong>. Whenever you draw a Flower, Season, or Animal, you immediately place it face-up and draw a replacement tile. Collecting a matching predator-prey pair (<strong>Cat + Mouse</strong> or <strong>Rooster + Centipede</strong>) triggers an instant "Bite" bonus!',
        exampleTiles: ['a1', 'a2', 'a3', 'a4']
      },
      {
        heading: '2. Tai Scoring (1 Tai Min, 5 Tai Max)',
        body: 'Points are called <strong>Tai</strong>. Most tables require at least <strong>1 Tai</strong> to win (easily met by any Animal, your seat Flower, a Dragon Pong, or All Chows) and cap normal payouts at <strong>5 Tai (Man Tai)</strong>.'
      },
      {
        heading: '3. The Shooter (Bao) Rule',
        body: 'If you discard a dangerous tile that feeds an opponent their final winning meld for a huge hand (like a Full Flush when they already have 3 open melds of that suit), you become the <strong>Shooter (Bao)</strong> and pay the entire table\'s share of the win!',
        tip: 'Watch your opponents\' exposed melds! If someone exposes 3 Bamboo sets, avoid discarding Bamboo tiles.'
      }
    ],
    quiz: {
      prompt: 'What happens immediately when you draw the Cat (貓) Animal tile in Singaporean Mahjong?',
      options: [
        'Keep it in your hand as part of a pair',
        'Reveal it face-up as a bonus tile (+1 Tai) and draw a replacement tile',
        'Discard it right away'
      ],
      correctIndex: 1,
      explanation: 'Spot on! All Animals, Flowers, and Seasons are revealed immediately as bonus tiles and replaced from the wall.'
    }
  },
  nearWinPreset: {
    hand: ['1b', '2b', '3b', '4b', '5b', '6b', '7b', '8b', 'dg', 'dg', 'dg', '5b', '5b'],
    note: 'A Half Flush in Bamboo with a Green Dragon Pong! Waiting on 6B or 9B to shout Hu!'
  }
};
