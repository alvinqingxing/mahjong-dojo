/* Guided Practice Table View — Mobile-First Emerald Table vs 3 AI Bots */
import { getTileMeta, nextDoraCode } from '../tiles/catalog.js';
import { renderTileHTML } from '../tiles/renderer.js';
import {
  checkFuriten,
  findClosestAmericanPattern,
  findTenpaiWaits,
  suggestBestDiscard
} from '../engine/evaluator.js';
import {
  completeCharleston,
  createGame,
  declareRiichi,
  declareSelfWin,
  getPlayerContext,
  getSelfTurnActions,
  humanDiscard,
  resolveHumanClaim,
  stepBotTurn,
  undoLastTurn
} from '../engine/game.js';
import { getState, recordGameOutcome, toggleGuidedMode } from '../state.js';
import {
  playFanfare,
  playSuccessChime,
  playTileClick,
  playTileDiscard
} from '../audio.js';

const WIND_SHORT = { we: 'E', ws: 'S', ww: 'W', wn: 'N' };

let game = null;
let selectedIndex = null;
let charlestonSelected = new Set();
let coachHint = null;
let botTimer = null;
let outcomeRecorded = false;

export function clearPlayTimers() {
  if (botTimer) {
    clearTimeout(botTimer);
    botTimer = null;
  }
}

export function resetGameForRuleset(ruleset, nearWinMode = false) {
  clearPlayTimers();
  game = createGame(ruleset, { nearWinMode });
  selectedIndex = null;
  charlestonSelected.clear();
  coachHint = game.nearWinNote ? { index: -1, reason: game.nearWinNote } : null;
  outcomeRecorded = false;
}

function scheduleBotStep(container, ctx) {
  clearPlayTimers();
  if (!game || game.phase !== 'bot-turn') return;
  botTimer = setTimeout(() => {
    botTimer = null;
    if (!game || game.phase !== 'bot-turn') return;
    stepBotTurn(game);
    playTileDiscard();
    renderPlayView(container, ctx);
  }, 520);
}

function showRoundEndModal(ctx) {
  if (!game) return;
  if (!outcomeRecorded) {
    outcomeRecorded = true;
    const humanWon = Boolean(game.winner && game.winner.seat === 0);
    recordGameOutcome(humanWon);
    if (humanWon) playFanfare();
    else playSuccessChime();
  }

  if (game.isDrawGame) {
    ctx.openModal('Exhaustive Draw', `
      <p style="color:var(--text-secondary);">The wall ran out of tiles before anyone completed a winning hand — this happens often in real Mahjong!</p>
      <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" id="modal-new-hand">Deal New Hand</button>
        <button type="button" class="btn btn-secondary" id="modal-near-win">Try Near-Win Hand</button>
      </div>
    `);
  } else if (game.winner) {
    const w = game.winner;
    const winnerPlayer = game.players[w.seat];
    const isHuman = w.seat === 0;
    const groups = w.result.groups || [];

    ctx.openModal(
      isHuman ? `🎉 ${game.ruleset.terminology.win} You Won!` : `${winnerPlayer.name} Won the Hand`,
      `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;">
          <span class="badge ${isHuman ? 'badge-jade' : 'badge-gold'}">${w.fromSeat === w.seat ? game.ruleset.terminology.selfDraw : game.ruleset.terminology.discardWin}</span>
          <strong style="font-size:1.1rem;color:var(--gold-bright);">${w.result.scoreLabel}</strong>
        </div>

        <div class="tile-row" style="gap:6px;margin-bottom:14px;">
          ${groups.map((g) => `
            <div class="tile-group">
              ${g.tiles.map((c) => renderTileHTML(c, { size: 'xs' })).join('')}
            </div>
          `).join('')}
        </div>

        <div class="card" style="padding:10px 12px;margin-bottom:14px;">
          <div style="font-size:0.78rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">Score Breakdown</div>
          ${w.result.breakdown.map((b) => `
            <div style="display:flex;justify-content:space-between;font-size:0.86rem;padding:3px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
              <span>${b.name}</span>
              <strong style="color:var(--gold-bright);">${b.points}</strong>
            </div>
          `).join('')}
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="modal-new-hand">Play Another Hand</button>
          <button type="button" class="btn btn-secondary" id="modal-near-win">Near-Win Practice</button>
        </div>
      `
    );
  }

  document.getElementById('modal-new-hand')?.addEventListener('click', () => {
    ctx.closeModal();
    resetGameForRuleset(ctx.ruleset, false);
    renderPlayView(document.getElementById('view-root'), ctx);
  });
  document.getElementById('modal-near-win')?.addEventListener('click', () => {
    ctx.closeModal();
    resetGameForRuleset(ctx.ruleset, true);
    renderPlayView(document.getElementById('view-root'), ctx);
  });
}

export function renderPlayView(container, ctx) {
  const { ruleset, toast } = ctx;
  const guided = getState().guidedMode;

  if (!game || game.ruleset.id !== ruleset.id) {
    resetGameForRuleset(ruleset, false);
  }

  const human = game.players[0];
  const selfActions = getSelfTurnActions(game);

  // Gather chronological discards across table for clean pond display
  const allDiscards = [];
  for (const p of game.players) {
    for (const tile of p.discards) {
      allDiscards.push({ seat: p.id, tile });
    }
  }
  // Highlight the latest discard nicely
  const latest = game.lastDiscard;

  // Compute live Tenpai wait indicator in Guided Mode
  let tenpaiInfo = null;
  let isFuriten = false;
  let americanTracker = null;
  if (guided && game.phase !== 'finished') {
    const pCtx = getPlayerContext(game, 0, true);
    if (ruleset.id === 'american') {
      americanTracker = findClosestAmericanPattern(human.hand, human.melds);
    }
    if (human.hand.length === 13 - human.melds.length * 3) {
      tenpaiInfo = findTenpaiWaits(human.hand, human.melds, ruleset, pCtx);
      if (ruleset.id === 'riichi' && tenpaiInfo.isTenpai) {
        isFuriten = checkFuriten(tenpaiInfo.waits, human.discards);
      }
    }
  }

  const turnLabel =
    game.phase === 'charleston' ? 'Charleston Pass (Optional)'
      : game.phase === 'player-turn' ? 'Your Turn — Pick a Discard'
        : game.phase === 'claim-prompt' ? `Claim ${getTileMeta(game.pendingClaims?.tile)?.name}?`
          : game.phase === 'bot-turn' ? `${game.players[game.turn].name} is thinking…`
            : game.isDrawGame ? 'Exhaustive Draw' : `${game.players[game.winner?.seat ?? 0].name} Won!`;

  // Separate newly drawn tile visually at the right end of player's hand
  let drawnIdx = -1;
  if (game.phase === 'player-turn' && game.lastDrawnTile) {
    drawnIdx = human.hand.lastIndexOf(game.lastDrawnTile);
  }

  const selectedCode = selectedIndex !== null ? human.hand[selectedIndex] : null;
  const selectedMeta = selectedCode ? getTileMeta(selectedCode) : null;

  container.innerHTML = `
    <div class="table-shell">
      <!-- Top Controls -->
      <div class="table-toolbar">
        <div class="table-meta-group">
          <span>Wall: <strong style="color:var(--gold-bright);">${game.wall.length}</strong></span>
          <span class="badge badge-sky">${ruleset.shortName}</span>
        </div>
        <div class="table-toolbar-actions">
          <button type="button" class="icon-toggle" id="play-guided-btn" aria-pressed="${guided}" title="Toggle Guided Coach features">
            Coach ${guided ? 'ON' : 'OFF'}
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="play-undo-btn" ${game.undoStack.length === 0 ? 'disabled' : ''}>Undo</button>
          <button type="button" class="btn btn-secondary btn-sm" id="play-near-win-btn" title="Deal a hand 1 tile away from winning">Near-Win</button>
          <button type="button" class="btn btn-secondary btn-sm" id="play-new-btn">New</button>
        </div>
      </div>

      <!-- Opponents Strip -->
      <div class="opponents-row">
        ${[1, 2, 3].map((seatIdx) => {
          const bot = game.players[seatIdx];
          return `
            <div class="seat-card ${game.turn === seatIdx && game.phase === 'bot-turn' ? 'is-turn' : ''}">
              <div class="seat-header">
                <span class="seat-name">${bot.name}</span>
                <span class="seat-wind">${WIND_SHORT[bot.wind]}</span>
              </div>
              <div style="font-size:0.7rem;color:var(--text-muted);margin-bottom:3px;">
                ${bot.hand.length} tiles${bot.bonuses.length ? ` · 🌸${bot.bonuses.length}` : ''}
              </div>
              <div class="seat-melds">
                ${bot.discards.length
                  ? renderTileHTML(bot.discards[bot.discards.length - 1], { size: 'xs' })
                  : '<span style="color:var(--text-muted);font-size:0.68rem;">No discards</span>'
                }
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Center Felt Table & Discard Pond -->
      <div class="table-center">
        <div class="table-status-row">
          <span class="turn-pill">${turnLabel}</span>
          ${game.doraIndicator ? `
            <div class="dora-indicator" title="Next tile after indicator is Dora (+1 Han)">
              <span>Dora Ind:</span>
              ${renderTileHTML(game.doraIndicator, { size: 'xs' })}
              <span style="color:var(--text-secondary);">→ ${getTileMeta(nextDoraCode(game.doraIndicator))?.shortLabel}</span>
            </div>
          ` : ''}
        </div>

        <div class="discard-pond" id="discard-pond">
          ${allDiscards.length === 0
            ? `<div class="discard-pond-empty">Discarded tiles appear here. Tap a tile in your rack to inspect & discard.</div>`
            : allDiscards.map((item, idx) => {
                const isLatest = latest && idx === allDiscards.length - 1 && latest.tile === item.tile;
                return `<div class="discard-tile-wrap ${isLatest ? 'is-latest' : ''}">${renderTileHTML(item.tile, { size: 'xs' })}</div>`;
              }).join('')
          }
        </div>

        <div style="font-size:0.76rem;color:var(--text-secondary);border-top:1px solid rgba(255,255,255,0.08);padding-top:6px;">
          ${game.log[0] || ''}
        </div>
      </div>

      <!-- Guided Tenpai / American Pattern / Coach Banner -->
      ${tenpaiInfo?.isTenpai ? `
        <div class="tenpai-strip">
          <span>✨ ${ruleset.terminology.ready}! Waiting on:</span>
          ${tenpaiInfo.waits.slice(0, 6).map((w) => renderTileHTML(w, { size: 'xs' })).join('')}
          ${isFuriten ? `<span class="badge badge-crimson">FURITEN (Tsumo only)</span>` : ''}
        </div>
      ` : ''}

      ${guided && americanTracker && !tenpaiInfo?.isTenpai ? `
        <div class="tenpai-strip" style="background:var(--sky-soft);border-color:rgba(107,196,240,0.4);color:#d7f1ff;">
          <span>🃏 Closest Pattern: <strong>${americanTracker.spec.label}</strong> (${americanTracker.missing} tile${americanTracker.missing === 1 ? '' : 's'} away)</span>
        </div>
      ` : ''}

      ${coachHint ? `
        <div class="coach-banner">
          <span aria-hidden="true">💡</span>
          <span>${coachHint.reason}</span>
        </div>
      ` : ''}

      <!-- Contextual Action Bar (Claims / Win / Riichi / Charleston / Hint) -->
      <div class="action-bar">
        ${game.phase === 'charleston' ? `
          <button type="button" class="btn btn-primary btn-sm" id="charleston-pass-btn">
            Swap Selected (${charlestonSelected.size}/3)
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="charleston-skip-btn">Skip Charleston</button>
        ` : ''}

        ${game.phase === 'claim-prompt' && game.pendingClaims ? `
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;">
            ${renderTileHTML(game.pendingClaims.tile, { size: 'sm', extraClass: 'is-hinted' })}
            ${game.pendingClaims.options.map((opt, idx) => `
              <button type="button" class="btn ${opt.type === 'win' ? 'btn-primary' : 'btn-jade'} btn-sm" data-claim-idx="${idx}">
                ${opt.label}
              </button>
            `).join('')}
            <button type="button" class="btn btn-secondary btn-sm" data-claim-idx="-1">Skip</button>
          </div>
        ` : ''}

        ${game.phase === 'player-turn' ? `
          ${selfActions.canWin ? `
            <button type="button" class="btn btn-primary" id="btn-declare-win">🎉 Declare ${ruleset.terminology.win}</button>
          ` : ''}
          ${selfActions.canRiichi ? `
            <button type="button" class="btn btn-jade btn-sm" id="btn-declare-riichi">Declare Riichi (1 Han)</button>
          ` : ''}
          <button type="button" class="btn btn-secondary btn-sm" id="btn-coach-hint">💡 Coach Hint</button>
        ` : ''}

        ${game.phase === 'finished' ? `
          <button type="button" class="btn btn-primary btn-sm" id="btn-show-summary">View Hand Summary</button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-play-again">Deal New Hand</button>
        ` : ''}
      </div>

      <!-- Player Rack Zone -->
      <section class="player-zone" aria-label="Your Mahjong Hand">
        <div class="player-meta-row">
          <div style="display:flex;align-items:center;gap:6px;">
            <strong>Your Hand</strong>
            <span class="seat-wind">${WIND_SHORT[human.wind]}</span>
            ${human.isRiichi ? `<span class="badge badge-gold">RIICHI</span>` : ''}
          </div>
          ${human.bonuses.length ? `
            <div style="display:flex;align-items:center;gap:3px;">
              <span style="color:var(--text-muted);font-size:0.72rem;">Bonus:</span>
              ${human.bonuses.map((b) => renderTileHTML(b, { size: 'xs' })).join('')}
            </div>
          ` : `<span style="color:var(--text-muted);font-size:0.74rem;">${human.hand.length} tiles</span>`}
        </div>

        ${human.melds.length ? `
          <div class="player-melds-row">
            ${human.melds.map((m) => `
              <div class="tile-group">
                ${m.tiles.map((c) => renderTileHTML(c, { size: 'xs' })).join('')}
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div class="player-rack" id="player-rack">
          ${human.hand.map((code, idx) => {
            const classes = [];
            if (game.phase === 'charleston' && charlestonSelected.has(idx)) classes.push('is-selected');
            else if (selectedIndex === idx) classes.push('is-selected');
            if (coachHint && coachHint.index === idx) classes.push('is-hinted');
            if (idx === drawnIdx) classes.push('is-drawn');
            return renderTileHTML(code, {
              size: 'md',
              interactive: game.phase === 'player-turn' || game.phase === 'charleston',
              extraClass: classes.join(' '),
              dataset: { handIdx: idx }
            });
          }).join('')}
        </div>

        ${game.phase === 'player-turn' ? `
          <div class="selected-tile-bar">
            <div style="min-width:0;">
              ${selectedMeta
                ? `<strong style="color:var(--gold-bright);">${selectedMeta.name}</strong> <span style="color:var(--text-muted);font-size:0.76rem;">— tap again or press Discard</span>`
                : `<span style="color:var(--text-muted);">Tap a tile to select & inspect it</span>`
              }
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-confirm-discard" ${selectedIndex === null ? 'disabled' : ''}>
              Discard
            </button>
          </div>
        ` : ''}
      </section>
    </div>
  `;

  // Auto-scroll discard pond to newest tile
  const pond = container.querySelector('#discard-pond');
  if (pond) pond.scrollTop = pond.scrollHeight;

  // Toolbar Listeners
  container.querySelector('#play-guided-btn')?.addEventListener('click', () => {
    toggleGuidedMode();
    playTileClick();
    renderPlayView(container, ctx);
  });

  container.querySelector('#play-undo-btn')?.addEventListener('click', () => {
    if (undoLastTurn(game)) {
      selectedIndex = null;
      coachHint = null;
      playTileClick();
      toast('Reverted to your previous turn.');
      renderPlayView(container, ctx);
    }
  });

  container.querySelector('#play-new-btn')?.addEventListener('click', () => {
    playTileClick();
    resetGameForRuleset(ruleset, false);
    renderPlayView(container, ctx);
  });

  container.querySelector('#play-near-win-btn')?.addEventListener('click', () => {
    playTileClick();
    resetGameForRuleset(ruleset, true);
    toast('Dealt a Near-Win practice hand!');
    renderPlayView(container, ctx);
  });

  // Charleston Listeners (American)
  container.querySelector('#charleston-pass-btn')?.addEventListener('click', () => {
    playTileDiscard();
    completeCharleston(game, Array.from(charlestonSelected));
    charlestonSelected.clear();
    renderPlayView(container, ctx);
  });

  container.querySelector('#charleston-skip-btn')?.addEventListener('click', () => {
    playTileClick();
    charlestonSelected.clear();
    completeCharleston(game, []);
    renderPlayView(container, ctx);
  });

  // Self-turn Action Listeners
  container.querySelector('#btn-declare-win')?.addEventListener('click', () => {
    if (declareSelfWin(game)) {
      selectedIndex = null;
      coachHint = null;
      renderPlayView(container, ctx);
      showRoundEndModal(ctx);
    }
  });

  container.querySelector('#btn-declare-riichi')?.addEventListener('click', () => {
    if (declareRiichi(game)) {
      playSuccessChime();
      const advice = suggestBestDiscard(human.hand, human.melds, ruleset, getPlayerContext(game, 0, true));
      coachHint = advice;
      toast('Riichi declared! Discard a Tenpai tile.');
      renderPlayView(container, ctx);
    }
  });

  container.querySelector('#btn-coach-hint')?.addEventListener('click', () => {
    playTileClick();
    if (selfActions.canWin) {
      coachHint = { index: -1, reason: `You already have a winning hand! Tap "Declare ${ruleset.terminology.win}" to win!` };
    } else {
      coachHint = suggestBestDiscard(human.hand, human.melds, ruleset, getPlayerContext(game, 0, true));
    }
    renderPlayView(container, ctx);
  });

  // Claim Buttons
  container.querySelectorAll('[data-claim-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.claimIdx);
      coachHint = null;
      selectedIndex = null;
      resolveHumanClaim(game, idx);
      playTileClick();
      renderPlayView(container, ctx);
      if (game.phase === 'finished') showRoundEndModal(ctx);
    });
  });

  // Finished Buttons
  container.querySelector('#btn-show-summary')?.addEventListener('click', () => {
    showRoundEndModal(ctx);
  });
  container.querySelector('#btn-play-again')?.addEventListener('click', () => {
    playTileClick();
    resetGameForRuleset(ruleset, false);
    renderPlayView(container, ctx);
  });

  // Player Rack Tile Clicks (Two-Tap Discard or Charleston Multi-Select)
  const doDiscard = (idx) => {
    if (humanDiscard(game, idx)) {
      playTileDiscard();
      selectedIndex = null;
      coachHint = null;
      renderPlayView(container, ctx);
      if (game.phase === 'finished') showRoundEndModal(ctx);
    }
  };

  container.querySelectorAll('#player-rack [data-hand-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.handIdx);
      playTileClick();

      if (game.phase === 'charleston') {
        if (charlestonSelected.has(idx)) {
          charlestonSelected.delete(idx);
        } else if (charlestonSelected.size < 3) {
          charlestonSelected.add(idx);
        } else {
          toast('Select up to 3 tiles to swap.');
        }
        renderPlayView(container, ctx);
        return;
      }

      if (game.phase !== 'player-turn') return;
      if (selectedIndex === idx) {
        doDiscard(idx);
      } else {
        selectedIndex = idx;
        renderPlayView(container, ctx);
      }
    });
  });

  container.querySelector('#btn-confirm-discard')?.addEventListener('click', () => {
    if (selectedIndex !== null) {
      doDiscard(selectedIndex);
    }
  });

  // Kick off bot turn timer if it's currently a bot's turn
  if (game.phase === 'bot-turn') {
    scheduleBotStep(container, ctx);
  } else if (game.phase === 'finished' && !outcomeRecorded) {
    showRoundEndModal(ctx);
  }
}
