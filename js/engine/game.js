/* 4-Seat Mahjong Practice Table Engine (All 4 Rulesets + Beginner AI Bots) */
import {
  baseCode,
  buildWall,
  getTileMeta,
  isBonusTile,
  isJokerTile,
  isSuitTile,
  sortTileCodes
} from '../tiles/catalog.js';
import {
  checkFuriten,
  evaluateWinningHand,
  findTenpaiWaits,
  suggestBestDiscard
} from './evaluator.js';

const SEAT_WINDS = ['we', 'ws', 'ww', 'wn'];
const SEAT_NAMES = ['You', 'Bot Mei', 'Bot Kenji', 'Bot Lin'];

/**
 * Create a new round state for the given ruleset.
 * @param {object} ruleset
 * @param {object} [opts]
 * @param {boolean} [opts.nearWinMode=false] - deals a beginner-friendly 1-away preset hand to the player!
 */
export function createGame(ruleset, opts = {}) {
  const wall = buildWall(ruleset.deckConfig);
  const doraIndicator = ruleset.id === 'riichi' ? wall.pop() : null;

  const players = SEAT_NAMES.map((name, idx) => ({
    id: idx,
    name,
    isHuman: idx === 0,
    wind: SEAT_WINDS[idx],
    hand: [],
    melds: [],
    bonuses: [],
    discards: [],
    isRiichi: false
  }));

  // Helper to pull a non-bonus tile or automatically reveal bonus tiles (for HK / Singaporean)
  const drawForSeat = (seatIdx) => {
    const p = players[seatIdx];
    while (wall.length > 0) {
      const tile = wall.pop();
      if ((ruleset.id === 'classic-hk' || ruleset.id === 'singapore') && isBonusTile(tile)) {
        p.bonuses.push(tile);
        continue;
      }
      p.hand.push(tile);
      return tile;
    }
    return null;
  };

  if (opts.nearWinMode && ruleset.nearWinPreset) {
    // Remove preset tiles from the wall so counts stay realistic
    for (const code of ruleset.nearWinPreset.hand) {
      const wIdx = wall.indexOf(code);
      if (wIdx !== -1) wall.splice(wIdx, 1);
      players[0].hand.push(code);
    }
    // Give bots normal 13-tile hands
    for (let s = 1; s < 4; s++) {
      for (let k = 0; k < 13; k++) drawForSeat(s);
      players[s].hand = sortTileCodes(players[s].hand);
    }
  } else {
    for (let s = 0; s < 4; s++) {
      for (let k = 0; k < 13; k++) drawForSeat(s);
      players[s].hand = sortTileCodes(players[s].hand);
    }
  }

  players[0].hand = sortTileCodes(players[0].hand);

  const game = {
    ruleset,
    wall,
    doraIndicator,
    roundWind: 'we',
    players,
    turn: 0, // Player (East) starts!
    phase: ruleset.id === 'american' && !opts.nearWinMode ? 'charleston' : 'player-turn',
    lastDrawnTile: null,
    lastDiscard: null, // { seat, tile }
    pendingClaims: null, // { discarder, tile, options: [...] }
    winner: null, // { seat, result, winningTile, fromSeat }
    isDrawGame: false,
    log: [],
    undoStack: [],
    nearWinNote: opts.nearWinMode ? ruleset.nearWinPreset?.note || null : null
  };

  if (game.phase === 'player-turn') {
    const drawn = drawTileInternal(game, 0);
    game.lastDrawnTile = drawn;
    game.log.unshift(
      opts.nearWinMode
        ? 'Near-Win Practice started! You drew your 14th tile.'
        : `Round started (${ruleset.shortName}). You drew ${getTileMeta(drawn)?.name || drawn}.`
    );
  } else {
    game.log.unshift('American Mahjong Charleston: select up to 3 unwanted tiles to swap with the table, or Skip to begin playing.');
  }

  return game;
}

function cloneSnapshot(game) {
  return {
    wall: [...game.wall],
    players: game.players.map((p) => ({
      ...p,
      hand: [...p.hand],
      melds: p.melds.map((m) => ({ ...m, tiles: [...m.tiles] })),
      bonuses: [...p.bonuses],
      discards: [...p.discards]
    })),
    turn: game.turn,
    phase: game.phase,
    lastDrawnTile: game.lastDrawnTile,
    lastDiscard: game.lastDiscard ? { ...game.lastDiscard } : null,
    pendingClaims: null,
    log: [...game.log]
  };
}

export function saveUndoSnapshot(game) {
  game.undoStack.push(cloneSnapshot(game));
  if (game.undoStack.length > 10) game.undoStack.shift();
}

export function undoLastTurn(game) {
  if (!game.undoStack.length) return false;
  const snap = game.undoStack.pop();
  game.wall = snap.wall;
  game.players = snap.players;
  game.turn = snap.turn;
  game.phase = snap.phase;
  game.lastDrawnTile = snap.lastDrawnTile;
  game.lastDiscard = snap.lastDiscard;
  game.pendingClaims = null;
  game.winner = null;
  game.isDrawGame = false;
  game.log = snap.log;
  return true;
}

function drawTileInternal(game, seatIdx) {
  const p = game.players[seatIdx];
  while (game.wall.length > 0) {
    const tile = game.wall.pop();
    if ((game.ruleset.id === 'classic-hk' || game.ruleset.id === 'singapore') && isBonusTile(tile)) {
      p.bonuses.push(tile);
      const bMeta = getTileMeta(tile);
      if (seatIdx === 0) {
        game.log.unshift(`Bonus! You revealed ${bMeta?.name} and drew a replacement tile.`);
      }
      continue;
    }
    p.hand.push(tile);
    return tile;
  }
  return null;
}

/**
 * American Mahjong optional 1-step Charleston swap (player selects 0–3 tiles).
 */
export function completeCharleston(game, selectedIndices = []) {
  if (game.phase !== 'charleston') return;
  const human = game.players[0];

  if (selectedIndices.length > 0) {
    const sortedDesc = [...selectedIndices].sort((a, b) => b - a);
    const passed = [];
    for (const idx of sortedDesc) {
      if (idx >= 0 && idx < human.hand.length) {
        passed.push(human.hand.splice(idx, 1)[0]);
      }
    }
    // Exchange with Bot Mei (seat 1)
    const bot = game.players[1];
    for (let i = 0; i < passed.length; i++) {
      const give = bot.hand.pop();
      if (give) human.hand.push(give);
      bot.hand.push(passed[i]);
    }
    human.hand = sortTileCodes(human.hand);
    bot.hand = sortTileCodes(bot.hand);
    game.log.unshift(`Charleston complete! You swapped ${passed.length} tile${passed.length === 1 ? '' : 's'} with Bot Mei.`);
  } else {
    game.log.unshift('Skipped Charleston. Let the round begin!');
  }

  game.phase = 'player-turn';
  const drawn = drawTileInternal(game, 0);
  game.lastDrawnTile = drawn;
}

export function getPlayerContext(game, seatIdx, isSelfDraw = true) {
  const p = game.players[seatIdx];
  const baseWaits = findTenpaiWaits(
    p.hand.length === 14 ? p.hand.slice(0, 13) : p.hand,
    p.melds,
    game.ruleset,
    {
      seatWind: p.wind,
      roundWind: game.roundWind,
      bonusTiles: p.bonuses,
      doraIndicator: game.doraIndicator,
      isRiichi: p.isRiichi
    }
  );
  const isFuriten = game.ruleset.id === 'riichi' && checkFuriten(baseWaits.waits, p.discards);

  return {
    isSelfDraw,
    seatWind: p.wind,
    roundWind: game.roundWind,
    bonusTiles: p.bonuses,
    doraIndicator: game.doraIndicator,
    isRiichi: p.isRiichi,
    isFuriten,
    ownDiscards: p.discards
  };
}

/**
 * Check self-turn special actions for human player (Self-Draw Win, Concealed Kong, Riichi).
 */
export function getSelfTurnActions(game) {
  if (game.phase !== 'player-turn') return { canWin: false, canRiichi: false, winResult: null };
  const p = game.players[0];
  const ctx = getPlayerContext(game, 0, true);
  const winResult = evaluateWinningHand(p.hand, p.melds, game.ruleset, ctx);

  let canRiichi = false;
  if (game.ruleset.id === 'riichi' && !p.isRiichi && p.melds.length === 0 && !winResult.isWin) {
    // Can declare Riichi if discarding at least one tile leads to Tenpai!
    for (let i = 0; i < p.hand.length; i++) {
      const rem = p.hand.filter((_, idx) => idx !== i);
      const t = findTenpaiWaits(rem, p.melds, game.ruleset, { ...ctx, isRiichi: true });
      if (t.isTenpai) {
        canRiichi = true;
        break;
      }
    }
  }

  return {
    canWin: winResult.isWin,
    winResult,
    canRiichi
  };
}

export function declareSelfWin(game) {
  const { canWin, winResult } = getSelfTurnActions(game);
  if (!canWin) return false;
  game.phase = 'finished';
  game.winner = {
    seat: 0,
    fromSeat: 0,
    winningTile: game.lastDrawnTile || game.players[0].hand[game.players[0].hand.length - 1],
    result: winResult
  };
  game.log.unshift(`You declared ${game.ruleset.terminology.selfDraw} (${winResult.scoreLabel})!`);
  return true;
}

export function declareRiichi(game) {
  const p = game.players[0];
  if (game.ruleset.id !== 'riichi' || p.isRiichi || p.melds.length > 0) return false;
  p.isRiichi = true;
  game.log.unshift('You declared RIICHI! Now discard a tile that keeps your hand in Tenpai.');
  return true;
}

/**
 * Compute claim options available to human player (seat 0) after a bot discards `tile`.
 */
function computeHumanClaims(game, discarderSeat, tile) {
  const p = game.players[0];
  const b = baseCode(tile);
  const options = [];

  // 1. Claim Win (Ron / Mahjong)
  const ctx = getPlayerContext(game, 0, false);
  const winTest = evaluateWinningHand([...p.hand, tile], p.melds, game.ruleset, ctx);
  if (winTest.isWin) {
    options.push({ type: 'win', label: game.ruleset.terminology.win, tile, result: winTest });
  }

  // If Riichi is locked, player cannot Pong/Chow/Kong a discard (except Win)
  if (p.isRiichi) return options;

  // 2. Pong / Pung (and Kong)
  const matching = p.hand.filter((c) => baseCode(c) === b);
  const jokers = game.ruleset.id === 'american' ? p.hand.filter(isJokerTile) : [];

  if (matching.length >= 3) {
    options.push({ type: 'kong', label: game.ruleset.terminology.kong, tile, consume: matching.slice(0, 3) });
  }
  if (matching.length >= 2) {
    options.push({ type: 'pong', label: game.ruleset.terminology.pong, tile, consume: matching.slice(0, 2) });
  } else if (game.ruleset.id === 'american' && matching.length === 1 && jokers.length >= 1) {
    options.push({ type: 'pong', label: `${game.ruleset.terminology.pong} (w/ Joker)`, tile, consume: [matching[0], jokers[0]] });
  }

  // 3. Chow / Chi (ONLY from left player = seat 3, and ONLY if ruleset allows Chow!)
  if (game.ruleset.allowsChow && discarderSeat === 3 && isSuitTile(b)) {
    const m = getTileMeta(b);
    const s = b[1];
    const combos = [
      [m.rank - 2, m.rank - 1],
      [m.rank - 1, m.rank + 1],
      [m.rank + 1, m.rank + 2]
    ];
    for (const [r1, r2] of combos) {
      if (r1 < 1 || r2 > 9) continue;
      const t1 = p.hand.find((c) => baseCode(c) === `${r1}${s}`);
      const t2 = p.hand.find((c) => baseCode(c) === `${r2}${s}`);
      if (t1 && t2) {
        options.push({
          type: 'chow',
          label: `${game.ruleset.terminology.chow} (${r1}-${m.rank}-${r2})`,
          tile,
          consume: [t1, t2]
        });
        break; // Keep UI clean for beginners: offer first valid Chow
      }
    }
  }

  return options;
}

/**
 * Human discards a tile at index `handIndex`.
 */
export function humanDiscard(game, handIndex) {
  if (game.phase !== 'player-turn') return false;
  const p = game.players[0];
  if (handIndex < 0 || handIndex >= p.hand.length) return false;

  saveUndoSnapshot(game);

  const [discarded] = p.hand.splice(handIndex, 1);
  p.hand = sortTileCodes(p.hand);
  p.discards.push(discarded);
  game.lastDiscard = { seat: 0, tile: discarded };
  game.lastDrawnTile = null;
  game.log.unshift(`You discarded ${getTileMeta(discarded)?.name || discarded}.`);

  // Check if any bot can win on human discard (gentle probability so beginners aren't crushed instantly)
  for (let s = 1; s < 4; s++) {
    const bot = game.players[s];
    const res = evaluateWinningHand([...bot.hand, discarded], bot.melds, game.ruleset, getPlayerContext(game, s, false));
    if (res.isWin) {
      bot.hand.push(discarded);
      game.phase = 'finished';
      game.winner = { seat: s, fromSeat: 0, winningTile: discarded, result: res };
      game.log.unshift(`${bot.name} called ${game.ruleset.terminology.win} on your ${getTileMeta(discarded)?.name}!`);
      return true;
    }
  }

  game.turn = 1;
  game.phase = 'bot-turn';
  return true;
}

/**
 * Execute a human claim option (Win, Pong, Kong, Chow) or Skip.
 */
export function resolveHumanClaim(game, optionIndex) {
  if (game.phase !== 'claim-prompt' || !game.pendingClaims) return false;

  const { discarder, tile, options } = game.pendingClaims;
  game.pendingClaims = null;

  // Skip claim
  if (optionIndex === -1 || optionIndex === null || !options[optionIndex]) {
    const nextSeat = (discarder + 1) % 4;
    if (nextSeat === 0) {
      return startHumanTurn(game);
    }
    game.turn = nextSeat;
    game.phase = 'bot-turn';
    return true;
  }

  const chosen = options[optionIndex];
  const p = game.players[0];

  if (chosen.type === 'win') {
    p.hand.push(tile);
    game.phase = 'finished';
    game.winner = { seat: 0, fromSeat: discarder, winningTile: tile, result: chosen.result };
    game.log.unshift(`You claimed ${getTileMeta(tile)?.name} for ${game.ruleset.terminology.win} (${chosen.result.scoreLabel})!`);
    return true;
  }

  // Remove tile from discarder's pond visually
  const discPile = game.players[discarder].discards;
  if (discPile[discPile.length - 1] === tile) discPile.pop();

  // Remove consumed tiles from player's hand
  for (const c of chosen.consume) {
    const idx = p.hand.indexOf(c);
    if (idx !== -1) p.hand.splice(idx, 1);
  }

  const meldTiles = sortTileCodes([...chosen.consume, tile]);
  p.melds.push({ type: chosen.type, tiles: meldTiles, fromSeat: discarder });
  game.log.unshift(`You called ${chosen.label} on ${getTileMeta(tile)?.name}! Now discard 1 tile.`);

  // If Kong, draw 1 replacement tile first
  if (chosen.type === 'kong') {
    const rep = drawTileInternal(game, 0);
    game.lastDrawnTile = rep;
  } else {
    game.lastDrawnTile = null;
  }

  game.turn = 0;
  game.phase = 'player-turn';
  return true;
}

function startHumanTurn(game) {
  if (game.wall.length === 0) {
    game.phase = 'finished';
    game.isDrawGame = true;
    game.log.unshift('Wall exhausted — Exhaustive Draw! Great practice round.');
    return true;
  }
  const drawn = drawTileInternal(game, 0);
  if (!drawn) {
    game.phase = 'finished';
    game.isDrawGame = true;
    game.log.unshift('Wall exhausted — Exhaustive Draw!');
    return true;
  }
  game.turn = 0;
  game.lastDrawnTile = drawn;
  game.phase = 'player-turn';
  return true;
}

/**
 * Advance a single bot turn. Returns true if state changed.
 */
export function stepBotTurn(game) {
  if (game.phase !== 'bot-turn') return false;

  if (game.wall.length === 0) {
    game.phase = 'finished';
    game.isDrawGame = true;
    game.log.unshift('Wall exhausted — Exhaustive Draw!');
    return true;
  }

  const seat = game.turn;
  const bot = game.players[seat];

  const drawn = drawTileInternal(game, seat);
  if (!drawn) {
    game.phase = 'finished';
    game.isDrawGame = true;
    game.log.unshift('Wall exhausted — Exhaustive Draw!');
    return true;
  }

  // Check bot self-draw win
  const winCheck = evaluateWinningHand(bot.hand, bot.melds, game.ruleset, getPlayerContext(game, seat, true));
  if (winCheck.isWin) {
    game.phase = 'finished';
    game.winner = { seat, fromSeat: seat, winningTile: drawn, result: winCheck };
    game.log.unshift(`${bot.name} won by ${game.ruleset.terminology.selfDraw} (${winCheck.scoreLabel})!`);
    return true;
  }

  // Pick a sensible discard using our efficiency heuristic
  const advice = suggestBestDiscard(bot.hand, bot.melds, game.ruleset, { ownDiscards: bot.discards });
  const discIdx = advice ? advice.index : bot.hand.length - 1;
  const [discarded] = bot.hand.splice(discIdx, 1);
  bot.hand = sortTileCodes(bot.hand);
  bot.discards.push(discarded);
  game.lastDiscard = { seat, tile: discarded };

  // Check if human can claim this discard!
  const humanOptions = computeHumanClaims(game, seat, discarded);
  if (humanOptions.length > 0) {
    game.pendingClaims = { discarder: seat, tile: discarded, options: humanOptions };
    game.phase = 'claim-prompt';
    game.log.unshift(`${bot.name} discarded ${getTileMeta(discarded)?.name} — you can claim it!`);
    return true;
  }

  // Otherwise advance turn counter-clockwise
  const nextSeat = (seat + 1) % 4;
  if (nextSeat === 0) {
    return startHumanTurn(game);
  }
  game.turn = nextSeat;
  game.phase = 'bot-turn';
  return true;
}
