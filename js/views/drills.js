/* Interactive Drills View — 5 Replayable Practice Drills */
import {
  ANIMAL_CODES,
  CORE_34_CODES,
  FLOWER_CODES,
  baseCode,
  getTileMeta,
  sortTileCodes
} from '../tiles/catalog.js';
import { renderTileHTML } from '../tiles/renderer.js';
import {
  classifyMeld,
  evaluateWinningHand,
  findTenpaiWaits,
  suggestBestDiscard
} from '../engine/evaluator.js';
import { getState, recordDrillResult } from '../state.js';
import { playErrorTone, playSuccessChime, playTileClick } from '../audio.js';

const DRILLS = [
  {
    id: 'spotter',
    title: 'Tile Spotter',
    badge: 'Recognition',
    desc: 'Identify Mahjong tiles by sight. Tip: toggle Labels OFF in the header for a real test!'
  },
  {
    id: 'meld',
    title: 'Meld Builder',
    badge: 'Sets',
    desc: 'Tap 3 tiles from a mini rack to assemble a valid set (Chow / Pong).'
  },
  {
    id: 'win',
    title: 'Win or Not?',
    badge: 'Hand Reading',
    desc: 'Inspect a 14-tile hand and decide whether it is a valid win under your active ruleset.'
  },
  {
    id: 'wait',
    title: 'Find the Wait',
    badge: 'Tenpai',
    desc: 'Given a ready 13-tile hand, spot the exact tile that completes the win!'
  },
  {
    id: 'discard',
    title: 'Best Discard',
    badge: 'Strategy',
    desc: 'Choose the highest-efficiency discard from a beginner hand with instant coach feedback.'
  }
];

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* ============================================================
   Question Generators
   ============================================================ */

function genSpotterQuestion(ruleset) {
  const pool = [...CORE_34_CODES];
  if (ruleset.deckConfig.flowers) pool.push(...FLOWER_CODES.slice(0, 4));
  if (ruleset.deckConfig.animals) pool.push(...ANIMAL_CODES);
  if (ruleset.deckConfig.redFives) pool.push('5dr', '5br', '5cr');
  if (ruleset.deckConfig.jokers) pool.push('jk');

  const target = pickRandom(pool);
  const distractors = shuffle(pool.filter((c) => c !== target)).slice(0, 3);
  const choices = shuffle([target, ...distractors]);
  return { type: 'spotter', target, choices };
}

function genMeldQuestion(ruleset) {
  const suit = pickRandom(['d', 'b', 'c']);
  const makeChow = ruleset.allowsChow && Math.random() < 0.55;
  let solution;
  if (makeChow) {
    const start = 1 + Math.floor(Math.random() * 7);
    solution = [`${start}${suit}`, `${start + 1}${suit}`, `${start + 2}${suit}`];
  } else {
    const code = pickRandom(CORE_34_CODES);
    solution = [code, code, code];
  }

  // Add 4 non-interfering distractors
  const usedBases = new Set(solution.map(baseCode));
  const otherPool = CORE_34_CODES.filter((c) => !usedBases.has(c));
  const distractors = shuffle(otherPool).slice(0, 4);
  const rack = shuffle([...solution, ...distractors]);

  return {
    type: 'meld',
    rack,
    targetKind: makeChow ? ruleset.terminology.chow : ruleset.terminology.pong,
    hint: makeChow
      ? `Find 3 consecutive numbers of the same suit (${ruleset.terminology.chow}).`
      : `Find 3 identical tiles (${ruleset.terminology.pong}).`
  };
}

function genWinQuestion(ruleset) {
  if (ruleset.id === 'american') {
    const cases = [
      {
        hand: ['2c', '2c', '2c', '4c', '4c', 'jk', '6c', '6c', '6c', '8c', '8c', '8c', 'f1', 'f2'],
        answer: true,
        reason: 'Valid! Matches "2-4-6-8 Classic Evens" — Joker is legally used inside a Pung of 4s.'
      },
      {
        hand: ['2c', '2c', '2c', '4c', '4c', '4c', '6c', '6c', '6c', '8c', '8c', '8c', 'f1', 'jk'],
        answer: false,
        reason: 'Invalid! You can NEVER use a Joker inside a Pair (the Flower pair at the end).'
      },
      {
        hand: ['3b', '3b', '3b', 'jk', '6b', '6b', '6b', '6b', '9b', '9b', '9b', 'jk', 'dr', 'dr'],
        answer: true,
        reason: 'Valid! Matches "3-6-9 Power Trio" — Kongs of 3, 6, 9 (with Jokers) + Red Dragon Pair.'
      },
      {
        hand: ['1d', '2d', '3d', '4b', '5b', '6b', '7c', '8c', '9c', 'dr', 'dr', 'dr', 'we', 'we'],
        answer: false,
        reason: 'Invalid in American Mahjong! Classic 4-sets + 1-pair with Chows does not match an American Card Pattern.'
      }
    ];
    return { type: 'win', ...pickRandom(cases) };
  }

  const cases = [
    {
      hand: ['2d', '3d', '4d', '5b', '6b', '7b', '3c', '4c', '5c', '6d', '7d', '8d', '5c', '5c'],
      exposed: [],
      isSelfDraw: true,
      note: 'Concealed hand (Self-Draw)'
    },
    {
      hand: ['dr', 'dr', 'dr', '1b', '2b', '3b', '5d', '6d', '7d', '7c', '8c', '9c', '4b', '4b'],
      exposed: [],
      isSelfDraw: false,
      note: 'Won on opponent discard'
    },
    {
      // Broken pair (only 13 + mismatch)
      hand: ['2d', '3d', '4d', '5b', '6b', '7b', '3c', '4c', '5c', '6d', '7d', '8d', '1b', '9c'],
      exposed: [],
      isSelfDraw: true,
      note: 'Inspect the last two tiles carefully!'
    },
    {
      // Broken sequence (2-4-5)
      hand: ['2d', '4d', '5d', '5b', '6b', '7b', 'dr', 'dr', 'dr', '6c', '7c', '8c', '3b', '3b'],
      exposed: [],
      isSelfDraw: true,
      note: 'Check every 3-tile group closely!'
    },
    {
      // Riichi No-Yaku trap (open hand with terminal + no Dragon/Wind/Tanyao)!
      hand: ['1d', '2d', '3d', '5b', '6b', '7b', '6c', '7c', '8c', 'we', 'we'],
      exposed: [{ type: 'chow', tiles: ['7d', '8d', '9d'] }],
      isSelfDraw: false,
      note: 'Open hand (called 7-8-9 Dots earlier) — claimed discard'
    },
    {
      // Seven Pairs!
      hand: ['2d', '2d', '5d', '5d', '3b', '3b', '7b', '7b', '4c', '4c', '8c', '8c', 'dr', 'dr'],
      exposed: [],
      isSelfDraw: true,
      note: 'Concealed hand — look for a special pattern!'
    }
  ];

  const chosen = pickRandom(cases);
  const evalRes = evaluateWinningHand(chosen.hand, chosen.exposed, ruleset, {
    isSelfDraw: chosen.isSelfDraw,
    seatWind: 'ws',
    roundWind: 'we'
  });

  return {
    type: 'win',
    hand: sortTileCodes(chosen.hand),
    exposed: chosen.exposed,
    note: chosen.note,
    answer: evalRes.isWin,
    evalRes
  };
}

function genWaitQuestion(ruleset) {
  if (ruleset.id === 'american') {
    const cases = [
      {
        hand: ['2c', '2c', '2c', '4c', '4c', 'jk', '6c', '6c', '6c', '8c', '8c', 'f1', 'f2'],
        correct: '8c',
        distractors: ['7c', '5c', '2b'],
        patternHint: 'Pattern: 2-4-6-8 Classic Evens (Characters)'
      },
      {
        hand: ['we', 'we', 'we', 'ws', 'ws', 'jk', 'ww', 'ww', 'ww', 'wn', 'wn', 'wn', 'dr'],
        correct: 'dr',
        distractors: ['dg', 'jk', '5d'],
        patternHint: 'Pattern: Four Winds & Red Dragon (Remember: no Jokers in a pair!)'
      }
    ];
    const c = pickRandom(cases);
    return {
      type: 'wait',
      hand: c.hand,
      validWaits: [c.correct],
      choices: shuffle([c.correct, ...c.distractors]),
      hint: c.patternHint
    };
  }

  const readyHands = [
    ['2d', '3d', '4d', '5b', '6b', '7b', '3c', '4c', '5c', '6d', '7d', '8c', '8c'], // waits 5d, 8d
    ['2b', '3b', '4b', 'dr', 'dr', 'dr', '5d', '6d', '7d', '4c', '6c', '8b', '8b'], // waits 5c (closed wait)
    ['3d', '3d', '3d', '5b', '5b', '5b', '7c', '7c', '7c', '2d', '3d', '4d', 'dg'], // waits dg (pair wait)
    ['2c', '3c', '4c', '4b', '5b', '6b', '6d', '7d', '8d', '3b', '4b', '5b', '6c'], // waits 6c
    ['2d', '2d', '2d', '4b', '5b', '6b', '3c', '4c', '5c', '7d', '7d', '6b', '6b']  // shanpon wait 7d, 6b
  ];

  const hand = sortTileCodes(pickRandom(readyHands));
  const { waits } = findTenpaiWaits(hand, [], ruleset, { isSelfDraw: true, seatWind: 'we', roundWind: 'we' });
  const correct = pickRandom(waits);
  const nonWaits = shuffle(CORE_34_CODES.filter((c) => !waits.includes(c))).slice(0, 3);

  return {
    type: 'wait',
    hand,
    validWaits: waits,
    choices: shuffle([correct, ...nonWaits]),
    hint: `Find a tile that completes 4 sets + 1 pair (${waits.length} winning tile${waits.length > 1 ? 's' : ''} exist!).`
  };
}

function genDiscardQuestion(ruleset) {
  const starterHands = [
    ['2d', '3d', '4d', '4b', '5b', '6c', '7c', '8c', '5d', '5d', '3b', '4b', '6b', 'wn'],
    ['3d', '4d', '5d', '2b', '3b', '6b', '7b', '8b', '4c', '5c', '6c', '7d', '7d', '1c'],
    ['2d', '3d', '4d', '5b', '6b', '7b', 'dr', 'dr', 'dr', '4c', '5c', '8d', '8d', 'ww'],
    ['2c', '3c', '4c', '5c', '6c', '4b', '5b', '6b', '7d', '8d', '6d', '5d', '5d', '9b']
  ];
  const hand = sortTileCodes(pickRandom(starterHands));
  const advice = suggestBestDiscard(hand, [], ruleset, { seatWind: 'we', roundWind: 'we' });
  return {
    type: 'discard',
    hand,
    advice
  };
}

/* ============================================================
   Drill Runner State & Renderer
   ============================================================ */

let activeDrillId = null;
let currentStreak = 0;
let currentQuestion = null;

export function resetDrillsView() {
  activeDrillId = null;
  currentStreak = 0;
  currentQuestion = null;
}

function nextQuestion(drillId, ruleset) {
  switch (drillId) {
    case 'spotter': return genSpotterQuestion(ruleset);
    case 'meld': return genMeldQuestion(ruleset);
    case 'win': return genWinQuestion(ruleset);
    case 'wait': return genWaitQuestion(ruleset);
    case 'discard': return genDiscardQuestion(ruleset);
    default: return genSpotterQuestion(ruleset);
  }
}

export function renderDrillsView(container, ctx) {
  const { ruleset } = ctx;
  const stats = getState().drillStats;

  if (!activeDrillId) {
    container.innerHTML = `
      <section class="hero-banner">
        <span class="badge badge-gold">${ruleset.shortName} Drills</span>
        <h1 style="margin-top:8px;">Interactive Practice Drills</h1>
        <p class="hero-sub">Build muscle memory in 60-second bursts before hitting the live table.</p>
      </section>

      <div class="drill-grid">
        ${DRILLS.map((d) => {
          const s = stats[d.id] || { played: 0, correct: 0, bestStreak: 0 };
          const acc = s.played ? `${Math.round((s.correct / s.played) * 100)}% acc` : 'New';
          return `
            <button type="button" class="drill-card" data-start-drill="${d.id}">
              <div>
                <span class="badge badge-jade" style="margin-bottom:8px;">${d.badge}</span>
                <h3>${d.title}</h3>
                <p>${d.desc}</p>
              </div>
              <div class="drill-stats">
                <span>${acc}</span>
                <span>Best streak: <strong>${s.bestStreak}</strong></span>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    `;

    container.querySelectorAll('[data-start-drill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDrillId = btn.dataset.startDrill;
        currentStreak = 0;
        currentQuestion = nextQuestion(activeDrillId, ruleset);
        playTileClick();
        renderDrillsView(container, ctx);
      });
    });
    return;
  }

  const drillMeta = DRILLS.find((d) => d.id === activeDrillId);
  if (!currentQuestion || currentQuestion.type !== activeDrillId) {
    currentQuestion = nextQuestion(activeDrillId, ruleset);
  }

  container.innerHTML = `
    <div class="drill-stage">
      <div class="drill-topbar">
        <button type="button" class="btn btn-secondary btn-sm" id="drill-back-btn">← All Drills</button>
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="badge badge-gold">🔥 Streak: ${currentStreak}</span>
          <span class="badge badge-sky">${drillMeta.title}</span>
        </div>
      </div>

      <div class="drill-prompt-card" id="drill-card-body"></div>
    </div>
  `;

  container.querySelector('#drill-back-btn')?.addEventListener('click', () => {
    activeDrillId = null;
    currentQuestion = null;
    playTileClick();
    renderDrillsView(container, ctx);
  });

  const body = container.querySelector('#drill-card-body');
  const q = currentQuestion;

  const finishQuestion = (isCorrect, message) => {
    if (isCorrect) {
      currentStreak += 1;
      playSuccessChime();
    } else {
      currentStreak = 0;
      playErrorTone();
    }
    recordDrillResult(activeDrillId, isCorrect, currentStreak);

    const fb = body.querySelector('#drill-feedback');
    if (fb) {
      fb.innerHTML = `
        <div class="feedback-box ${isCorrect ? 'is-success' : 'is-error'}" style="text-align:left;">
          ${isCorrect ? '✓ ' : '✕ '}${message}
        </div>
        <button type="button" class="btn btn-primary" style="margin-top:12px;width:100%;" id="drill-next-btn">Next Question →</button>
      `;
      fb.querySelector('#drill-next-btn')?.addEventListener('click', () => {
        currentQuestion = nextQuestion(activeDrillId, ruleset);
        playTileClick();
        renderDrillsView(container, ctx);
      });
    }
  };

  // --- 1. Tile Spotter ---
  if (q.type === 'spotter') {
    const meta = getTileMeta(q.target);
    body.innerHTML = `
      <p style="color:var(--text-secondary);margin-bottom:6px;">What tile is this?</p>
      <div class="drill-tile-showcase">
        ${renderTileHTML(q.target, { size: 'xl' })}
      </div>
      <div class="quiz-options">
        ${q.choices.map((c) => `
          <button type="button" class="quiz-option" data-choice="${c}">${getTileMeta(c)?.name || c}</button>
        `).join('')}
      </div>
      <div id="drill-feedback"></div>
    `;

    const btns = Array.from(body.querySelectorAll('[data-choice]'));
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const ok = btn.dataset.choice === q.target;
        btns.forEach((b) => {
          b.disabled = true;
          if (b.dataset.choice === q.target) b.classList.add('is-correct');
          else if (b === btn && !ok) b.classList.add('is-wrong');
        });
        finishQuestion(ok, `<strong>${meta.name}</strong> — ${meta.readingTip}`);
      });
    });
    return;
  }

  // --- 2. Meld Builder ---
  if (q.type === 'meld') {
    body.innerHTML = `
      <p style="color:var(--text-primary);font-weight:700;margin-bottom:4px;">Tap 3 tiles to build a valid set</p>
      <p style="color:var(--text-secondary);font-size:0.84rem;margin-bottom:10px;">${q.hint}</p>
      <div class="drill-tile-showcase" id="meld-rack">
        ${q.rack.map((c, idx) => renderTileHTML(c, { size: 'md', interactive: true, dataset: { idx, code: c } })).join('')}
      </div>
      <p id="meld-count" style="font-size:0.82rem;color:var(--text-muted);margin:0;">Selected: 0 / 3</p>
      <div id="drill-feedback"></div>
    `;

    const selected = new Set();
    const btns = Array.from(body.querySelectorAll('#meld-rack [data-idx]'));
    const countEl = body.querySelector('#meld-count');
    let locked = false;

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const idx = Number(btn.dataset.idx);
        playTileClick();
        if (selected.has(idx)) {
          selected.delete(idx);
          btn.classList.remove('is-selected');
        } else if (selected.size < 3) {
          selected.add(idx);
          btn.classList.add('is-selected');
        }
        countEl.textContent = `Selected: ${selected.size} / 3`;

        if (selected.size === 3) {
          locked = true;
          const picked = Array.from(selected).map((i) => q.rack[i]);
          const res = classifyMeld(picked);
          const ok = res.valid && (ruleset.allowsChow || res.type === 'pong');
          btns.forEach((b, i) => {
            if (selected.has(i)) b.classList.add(ok ? 'is-correct' : 'is-wrong');
          });
          finishQuestion(
            ok,
            ok
              ? `Awesome! That's a valid ${res.label}.`
              : `${res.reason || 'Not a valid set in this ruleset.'}`
          );
        }
      });
    });
    return;
  }

  // --- 3. Win or Not? ---
  if (q.type === 'win') {
    body.innerHTML = `
      <p style="color:var(--text-primary);font-weight:700;margin-bottom:4px;">Is this a valid winning hand in ${ruleset.shortName}?</p>
      ${q.note ? `<p style="color:var(--gold-bright);font-size:0.8rem;margin-bottom:8px;">${q.note}</p>` : ''}
      <div class="drill-tile-showcase">
        ${q.hand.map((c) => renderTileHTML(c, { size: 'sm' })).join('')}
        ${(q.exposed || []).map((m) => `<span class="tile-group">${m.tiles.map((c) => renderTileHTML(c, { size: 'sm' })).join('')}</span>`).join('')}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;">
        <button type="button" class="btn btn-jade" data-win-ans="true">✓ Valid Win</button>
        <button type="button" class="btn btn-danger" data-win-ans="false">✕ Not a Win</button>
      </div>
      <div id="drill-feedback"></div>
    `;

    const btns = Array.from(body.querySelectorAll('[data-win-ans]'));
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const pick = btn.dataset.winAns === 'true';
        const ok = pick === q.answer;
        btns.forEach((b) => (b.disabled = true));
        const detail = q.reason || (
          q.evalRes?.isWin
            ? `Valid Win! ${q.evalRes.patternName} (${q.evalRes.scoreLabel}).`
            : q.evalRes?.missingRequirement || 'Not a complete winning hand.'
        );
        finishQuestion(ok, detail);
      });
    });
    return;
  }

  // --- 4. Find the Wait (Tenpai) ---
  if (q.type === 'wait') {
    body.innerHTML = `
      <p style="color:var(--text-primary);font-weight:700;margin-bottom:4px;">Which tile completes this winning hand?</p>
      <p style="color:var(--text-secondary);font-size:0.82rem;margin-bottom:10px;">${q.hint}</p>
      <div class="drill-tile-showcase">
        ${q.hand.map((c) => renderTileHTML(c, { size: 'sm' })).join('')}
      </div>
      <p style="font-size:0.8rem;color:var(--text-muted);margin:8px 0;">Tap the winning tile:</p>
      <div class="drill-tile-showcase" id="wait-choices">
        ${q.choices.map((c) => renderTileHTML(c, { size: 'lg', interactive: true, dataset: { waitChoice: c } })).join('')}
      </div>
      <div id="drill-feedback"></div>
    `;

    const btns = Array.from(body.querySelectorAll('[data-wait-choice]'));
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = btn.dataset.waitChoice;
        const ok = q.validWaits.includes(picked);
        btns.forEach((b) => {
          b.disabled = true;
          if (q.validWaits.includes(b.dataset.waitChoice)) b.classList.add('is-correct');
          else if (b === btn && !ok) b.classList.add('is-wrong');
        });
        const waitList = q.validWaits.map((w) => getTileMeta(w)?.name || w).join(', ');
        finishQuestion(ok, `Winning wait${q.validWaits.length > 1 ? 's' : ''}: <strong>${waitList}</strong>.`);
      });
    });
    return;
  }

  // --- 5. Best Discard ---
  if (q.type === 'discard') {
    body.innerHTML = `
      <p style="color:var(--text-primary);font-weight:700;margin-bottom:4px;">Tap the smartest tile to discard</p>
      <p style="color:var(--text-secondary);font-size:0.82rem;margin-bottom:10px;">Keep your pairs and connected sequences; drop the weakest tile.</p>
      <div class="drill-tile-showcase" id="discard-rack">
        ${q.hand.map((c, idx) => renderTileHTML(c, { size: 'sm', interactive: true, dataset: { idx, code: c } })).join('')}
      </div>
      <div id="drill-feedback"></div>
    `;

    const btns = Array.from(body.querySelectorAll('#discard-rack [data-idx]'));
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const pickedCode = btn.dataset.code;
        const ok = baseCode(pickedCode) === baseCode(q.advice.code);
        btns.forEach((b) => {
          b.disabled = true;
          if (baseCode(b.dataset.code) === baseCode(q.advice.code)) b.classList.add('is-correct');
          else if (b === btn && !ok) b.classList.add('is-wrong');
        });
        finishQuestion(ok, q.advice.reason);
      });
    });
  }
}
