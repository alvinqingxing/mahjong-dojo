/* Learn View — 6 Bite-Sized Interactive Units Adapting to the Active Ruleset */
import { getTileMeta } from '../tiles/catalog.js';
import { renderTileHTML } from '../tiles/renderer.js';
import { classifyMeld } from '../engine/evaluator.js';
import { isLessonComplete, markLessonComplete } from '../state.js';
import { playErrorTone, playSuccessChime, playTileClick } from '../audio.js';

function getUnitsForRuleset(ruleset) {
  const t = ruleset.terminology;

  const specialTiles = [];
  if (ruleset.deckConfig.flowers) specialTiles.push('f1', 'f2', 's1', 's2');
  if (ruleset.deckConfig.animals) specialTiles.push('a1', 'a2', 'a3', 'a4');
  if (ruleset.deckConfig.redFives) specialTiles.push('5dr', '5br', '5cr');
  if (ruleset.deckConfig.jokers) specialTiles.push('jk');

  const unit1 = {
    id: 'unit-1-tiles',
    num: 1,
    title: 'Meet the Tiles',
    subtitle: 'Suits, Winds, Dragons & special tiles — tap any tile to inspect.',
    time: '2 min',
    renderBody: () => `
      <div class="lesson-section">
        <h2>The 3 Numbered Suits (1 to 9)</h2>
        <p>Most Mahjong tiles belong to three numbered suits, just like cards — each tile appears <strong>4 times</strong> in the wall. Tap any tile below to read its name and memory trick!</p>
        <div class="interactive-box">
          <div class="interactive-box-title">Interactive Tile Explorer — Tap Any Tile</div>
          <p style="font-size:0.8rem;margin:0 0 6px;color:var(--text-muted);">Dots (Circles)</p>
          <div class="tile-row" style="margin-bottom:10px;">
            ${['1d', '2d', '3d', '5d', '9d'].map((c) => renderTileHTML(c, { size: 'sm', interactive: true, dataset: { inspectTile: c } })).join('')}
          </div>
          <p style="font-size:0.8rem;margin:0 0 6px;color:var(--text-muted);">Bamboo (Sticks — watch out for the 1-Bamboo bird!)</p>
          <div class="tile-row" style="margin-bottom:10px;">
            ${['1b', '2b', '5b', '8b', '9b'].map((c) => renderTileHTML(c, { size: 'sm', interactive: true, dataset: { inspectTile: c } })).join('')}
          </div>
          <p style="font-size:0.8rem;margin:0 0 6px;color:var(--text-muted);">Characters (Chinese numbers 1–9 + 萬)</p>
          <div class="tile-row" style="margin-bottom:10px;">
            ${['1c', '2c', '3c', '5c', '9c'].map((c) => renderTileHTML(c, { size: 'sm', interactive: true, dataset: { inspectTile: c } })).join('')}
          </div>
          <p style="font-size:0.8rem;margin:0 0 6px;color:var(--text-muted);">Honors: 4 Winds & 3 Dragons</p>
          <div class="tile-row" style="margin-bottom:10px;">
            ${['we', 'ws', 'ww', 'wn', 'dr', 'dg', 'dw'].map((c) => renderTileHTML(c, { size: 'sm', interactive: true, dataset: { inspectTile: c } })).join('')}
          </div>
          ${specialTiles.length ? `
            <p style="font-size:0.8rem;margin:0 0 6px;color:var(--gold-bright);">Special Tiles in ${ruleset.shortName}</p>
            <div class="tile-row">
              ${specialTiles.map((c) => renderTileHTML(c, { size: 'sm', interactive: true, dataset: { inspectTile: c } })).join('')}
            </div>
          ` : ''}
          <div class="tile-inspector-bar" id="lesson-tile-inspector">
            <span>👆 Tap any tile above to inspect its name & reading tip. Tip: use the <strong>Labels</strong> toggle in the top bar anytime!</span>
          </div>
        </div>
      </div>
    `,
    quiz: {
      prompt: 'Which tile is traditionally drawn as a little bird instead of a single stick?',
      options: ['1 Dots', '1 Bamboo', 'Green Dragon'],
      correctIndex: 1,
      explanation: 'Yes! 1 Bamboo is drawn as a sparrow or peacock — one of the most iconic Mahjong tiles.'
    }
  };

  const unit2 = {
    id: 'unit-2-sets',
    num: 2,
    title: 'Building Sets (Melds & Eyes)',
    subtitle: `Learn ${ruleset.allowsChow ? `${t.chow}, ` : ''}${t.pong}, ${t.kong}, and ${t.pair}.`,
    time: '2 min',
    renderBody: () => `
      <div class="lesson-section">
        <h2>The Building Blocks of Every Hand</h2>
        <ul>
          ${ruleset.allowsChow
            ? `<li><strong>${t.chow} (Sequence):</strong> 3 consecutive numbers of the <em>same suit</em> (like 4-5-6 Bamboo). Winds & Dragons cannot form sequences!</li>`
            : `<li><strong>Note for American Mahjong:</strong> You do <em>not</em> build sequences (${t.chow}); you build identical groups (Pungs, Kongs, Quints) matching the Card!</li>`
          }
          <li><strong>${t.pong} (Triplet):</strong> 3 identical tiles of any kind (e.g., three Red Dragons).</li>
          <li><strong>${t.kong} (Quad):</strong> 4 identical tiles — acts like a super-charged triplet.</li>
          <li><strong>${t.pair}:</strong> 2 identical tiles. Almost every winning hand needs a pair!</li>
        </ul>
        <div class="tile-row" style="margin-top:12px;gap:10px;">
          ${ruleset.allowsChow ? `<div class="tile-group">${['3b', '4b', '5b'].map((c) => renderTileHTML(c, { size: 'sm' })).join('')}</div>` : ''}
          <div class="tile-group">${['dr', 'dr', 'dr'].map((c) => renderTileHTML(c, { size: 'sm' })).join('')}</div>
          <div class="tile-group">${['8d', '8d'].map((c) => renderTileHTML(c, { size: 'sm' })).join('')}</div>
        </div>
      </div>

      <div class="lesson-section">
        <h2>Try It: Build a Valid Set!</h2>
        <p>Tap <strong>3 tiles</strong> below to form either a valid <strong>${ruleset.allowsChow ? `${t.chow} (sequence) or ${t.pong} (triplet)` : `${t.pong} (3 identical tiles)`}</strong>.</p>
        <div class="interactive-box" id="meld-sandbox">
          <div class="interactive-box-title">Meld Sandbox — Pick 3 Matching Tiles</div>
          <div class="tile-row" id="sandbox-tiles" style="justify-content:center;">
            ${(ruleset.allowsChow
              ? ['2d', '3d', '4d', '7b', 'dr', 'dr', 'dr']
              : ['6b', '6b', '6b', '2d', '9c', 'dr', 'dr']
            ).map((c, idx) => renderTileHTML(c, { size: 'md', interactive: true, dataset: { sandboxIdx: idx, sandboxCode: c } })).join('')}
          </div>
          <div id="sandbox-feedback" class="tile-inspector-bar" style="justify-content:center;">
            Selected: 0 / 3 tiles
          </div>
        </div>
      </div>
    `,
    quiz: {
      prompt: 'Can you make a 3-tile sequence (Chow) out of East + South + West Winds?',
      options: [
        'Yes, because Winds are in order',
        'No — sequences ONLY work with numbered suit tiles (1–9)',
        'Only if you have a Flower tile'
      ],
      correctIndex: 1,
      explanation: 'Right! Winds and Dragons (Honors) can only form Pairs, Pongs, or Kongs — never sequences.'
    }
  };

  const unit3 = {
    id: 'unit-3-winning',
    num: 3,
    title: 'The Winning Hand',
    subtitle: ruleset.id === 'american'
      ? 'Matching 14-tile Card Patterns with Jokers.'
      : 'The golden 4 Sets + 1 Pair = 14 tiles formula.',
    time: '2 min',
    renderBody: () => {
      if (ruleset.id === 'american') {
        return `
          <div class="lesson-section">
            <h2>14 Tiles Matching a Card Pattern</h2>
            <p>In American Mahjong, you win by assembling <strong>14 tiles</strong> that match one of the patterns on the Hand Card (such as <em>2-4-6-8 Classic Evens</em> or <em>3-6-9 Power Trio</em>).</p>
            <div class="tile-row" style="gap:8px;margin-top:12px;">
              <div class="tile-group">${['2c', '2c', '2c'].map((c) => renderTileHTML(c, { size: 'xs' })).join('')}</div>
              <div class="tile-group">${['4c', '4c', 'jk'].map((c) => renderTileHTML(c, { size: 'xs' })).join('')}</div>
              <div class="tile-group">${['6c', '6c', '6c'].map((c) => renderTileHTML(c, { size: 'xs' })).join('')}</div>
              <div class="tile-group">${['8c', '8c', '8c'].map((c) => renderTileHTML(c, { size: 'xs' })).join('')}</div>
              <div class="tile-group">${['f1', 'f2'].map((c) => renderTileHTML(c, { size: 'xs' })).join('')}</div>
            </div>
            <div class="callout-tip">
              <strong>Remember:</strong> Jokers (★) can help complete any Pung, Kong, or Quint, but can never be used inside the Pair!
            </div>
          </div>
        `;
      }
      return `
        <div class="lesson-section">
          <h2>The Magic Formula: 4 Sets + 1 Pair = 14 Tiles</h2>
          <p>During the game you hold <strong>13 tiles</strong>. When you draw (or claim) a <strong>14th tile</strong> that completes <strong>4 Sets</strong> (any mix of ${t.chow}s and ${t.pong}s) plus <strong>1 ${t.pair}</strong>, you declare <strong>${t.win}</strong>!</p>
          <div class="tile-row" style="gap:8px;margin-top:12px;">
            <div class="tile-group">${['2d', '3d', '4d'].map((c) => renderTileHTML(c, { size: 'xs' })).join('')}</div>
            <div class="tile-group">${['5b', '6b', '7b'].map((c) => renderTileHTML(c, { size: 'xs' })).join('')}</div>
            <div class="tile-group">${['dr', 'dr', 'dr'].map((c) => renderTileHTML(c, { size: 'xs' })).join('')}</div>
            <div class="tile-group">${['6c', '7c', '8c'].map((c) => renderTileHTML(c, { size: 'xs' })).join('')}</div>
            <div class="tile-group">${['9d', '9d'].map((c) => renderTileHTML(c, { size: 'xs' })).join('')}</div>
          </div>
          <div class="callout-tip">
            <strong>What is "${t.ready}"?</strong> When your 13 tiles are just <strong>1 tile away</strong> from winning, you are Ready (Tenpai)! Our Practice Table automatically shows your waiting tiles in Guided Mode.
          </div>
        </div>
      `;
    },
    quiz: {
      prompt: 'How many total tiles make a standard winning Mahjong hand (excluding extra Kong/bonus replacements)?',
      options: ['12 tiles (4 sets)', '13 tiles', '14 tiles (4 sets + 1 pair)'],
      correctIndex: 2,
      explanation: 'Correct! You hold 13 tiles between turns, and the 14th tile completes your winning hand.'
    }
  };

  const unit4 = {
    id: 'unit-4-flow',
    num: 4,
    title: 'Turn Flow & Calling Tiles',
    subtitle: 'Drawing, discarding, and when to claim an opponent’s discard.',
    time: '2 min',
    renderBody: () => `
      <div class="lesson-section">
        <h2>Every Turn Has Two Simple Steps</h2>
        <ol style="padding-left:20px;color:var(--text-secondary);font-size:0.92rem;">
          <li style="margin-bottom:6px;"><strong>Draw 1 tile</strong> from the wall (bringing your hand from 13 to 14 tiles).</li>
          <li><strong>Discard 1 tile</strong> face-up into the center pond (returning to 13 tiles).</li>
        </ol>
        <p style="margin-top:10px;">Play moves <strong>counter-clockwise</strong> (to the right: East → South → West → North).</p>
      </div>

      <div class="lesson-section">
        <h2>Calling Discards Out of Turn</h2>
        <ul>
          <li><strong>${t.win}:</strong> If ANY player discards the exact tile you need to win, claim it immediately! (Highest priority.)</li>
          <li><strong>${t.pong} / ${t.kong}:</strong> Claim from <em>any</em> opponent if you already hold 2 (or 3) matching tiles. You reveal the set face-up and discard 1 tile.</li>
          ${ruleset.allowsChow
            ? `<li><strong>${t.chow}:</strong> You may ONLY call ${t.chow} from the player immediately to your <strong>left</strong> (the seat right before your turn).</li>`
            : `<li><strong>No Chows in American:</strong> You only call Pungs, Kongs, Quints, or Mahjong!</li>`
          }
        </ul>
        <div class="callout-tip">
          <strong>Beginner Caution:</strong> Calling tiles speeds up your hand, but exposes your melds publicly and reduces flexibility${ruleset.id === 'riichi' ? ' (and disables closed-only Riichi Yaku!)' : ''}. Sometimes clicking <strong>Skip</strong> is smarter!
        </div>
      </div>
    `,
    quiz: {
      prompt: ruleset.allowsChow
        ? `Which opponent's discard are you allowed to claim for a ${t.chow} (sequence)?`
        : 'What happens to your set after you call a Pung on an opponent’s discard?',
      options: ruleset.allowsChow
        ? [
          'Any of the 3 opponents',
          'Only the player immediately to your left (right before your turn)',
          'Only the player across from you'
        ]
        : [
          'It stays hidden in your hand',
          'You expose the set face-up on your rack and discard 1 tile',
          'You immediately draw 3 extra tiles'
        ],
      correctIndex: 1,
      explanation: ruleset.allowsChow
        ? `Exactly! ${t.pong} and ${t.win} can be called from anyone, but ${t.chow} can only be claimed from the player to your left.`
        : 'Correct! Called sets are placed face-up so the table can see them, and you discard 1 tile to keep your hand count balanced.'
    }
  };

  const dd = ruleset.deepDiveLesson;
  const unit5 = {
    id: `unit-5-${ruleset.id}`,
    num: 5,
    title: dd.title,
    subtitle: dd.subtitle,
    badge: ruleset.shortName,
    time: '3 min',
    renderBody: () => dd.sections.map((sec) => `
      <div class="lesson-section">
        <h2>${sec.heading}</h2>
        ${sec.body ? `<p>${sec.body}</p>` : ''}
        ${sec.bullets ? `<ul>${sec.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>` : ''}
        ${sec.exampleTiles ? `
          <div class="tile-row" style="margin-top:10px;">
            ${sec.exampleTiles.map((c) => renderTileHTML(c, { size: 'sm' })).join('')}
          </div>
        ` : ''}
        ${sec.tip ? `<div class="callout-tip">${sec.tip}</div>` : ''}
      </div>
    `).join(''),
    quiz: dd.quiz
  };

  const unit6 = {
    id: 'unit-6-strategy',
    num: 6,
    title: 'Beginner Strategy & Tile Efficiency',
    subtitle: 'Which tile to discard first so you win faster.',
    time: '2 min',
    renderBody: () => `
      <div class="lesson-section">
        <h2>The 3 Golden Rules of Discarding</h2>
        <ul>
          <li><strong>1. Let go of isolated Honors & Terminals first:</strong> A lone Wind, Dragon, 1, or 9 has fewer ways to connect into sets than middle numbers (3–7).</li>
          <li><strong>2. Love "Open-Ended" Waits:</strong> Holding <strong>4–5 Bamboo</strong> lets you complete a sequence with EITHER a 3B or a 6B (8 winning tiles left in the wall!), twice as good as holding 1–2 Bamboo (only 3B works).</li>
          <li><strong>3. Watch the Discard Pond:</strong> Tiles already discarded by opponents are generally much safer to throw late in the hand!</li>
        </ul>
        <div class="tile-row" style="margin-top:12px;gap:10px;">
          <div class="tile-group" title="Strong two-sided connector">
            ${['4b', '5b'].map((c) => renderTileHTML(c, { size: 'sm', extraClass: 'is-correct' })).join('')}
          </div>
          <div class="tile-group" title="Isolated honor — usually discard early">
            ${['wn'].map((c) => renderTileHTML(c, { size: 'sm', extraClass: 'is-wrong' })).join('')}
          </div>
        </div>
      </div>
    `,
    quiz: {
      prompt: 'Early in a hand, you hold a single North Wind, a 4-5 Bamboo pair of neighbors, and a 6-7 Dots pair. Which tile is usually best to discard first?',
      options: [
        '4 Bamboo',
        'North Wind (isolated Honor tile)',
        '6 Dots'
      ],
      correctIndex: 1,
      explanation: 'Great instinct! An isolated Wind cannot form sequences, while 4–5 and 6–7 are super-efficient two-sided sequence builders.'
    }
  };

  return [unit1, unit2, unit3, unit4, unit5, unit6];
}

let activeUnitId = null;

export function resetLearnView() {
  activeUnitId = null;
}

export function renderLearnView(container, ctx) {
  const { ruleset, navigate, toast } = ctx;
  const units = getUnitsForRuleset(ruleset);

  // If activeUnitId was for another ruleset's unit 5, return to hub cleanly
  const activeUnit = activeUnitId ? units.find((u) => u.id === activeUnitId) : null;

  if (!activeUnit) {
    const doneCount = units.filter((u) => isLessonComplete(ruleset.id, u.id)).length;
    const pct = Math.round((doneCount / units.length) * 100);

    container.innerHTML = `
      <section class="hero-banner">
        <div class="hero-top">
          <div>
            <span class="badge badge-gold">${ruleset.name}</span>
            <h1 style="margin-top:8px;">Learn Mahjong Step-by-Step</h1>
            <p class="hero-sub">${ruleset.tagline}</p>
          </div>
        </div>
        <div class="progress-bar-wrap">
          <div class="progress-meta">
            <span>Curriculum Progress</span>
            <strong>${doneCount} / ${units.length} Units (${pct}%)</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
          <button type="button" class="btn btn-primary btn-sm" id="hero-start-lesson">
            ${doneCount === 0 ? 'Start Unit 1' : doneCount === units.length ? 'Review Units' : `Continue Unit ${Math.min(units.length, doneCount + 1)}`}
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="hero-jump-play">Practice Table →</button>
        </div>
      </section>

      <div class="unit-list" role="list">
        ${units.map((u) => {
          const done = isLessonComplete(ruleset.id, u.id);
          return `
            <button type="button" class="unit-card ${done ? 'is-done' : ''}" data-open-unit="${u.id}">
              <div class="unit-num">${done ? '✓' : u.num}</div>
              <div class="unit-info">
                <div class="unit-title">
                  <span>${u.title}</span>
                  ${u.badge ? `<span class="badge badge-sky">${u.badge}</span>` : ''}
                  ${done ? `<span class="badge badge-jade">Done</span>` : `<span style="font-size:0.74rem;color:var(--text-muted);font-weight:600;">${u.time}</span>`}
                </div>
                <p class="unit-desc">${u.subtitle}</p>
              </div>
              <span class="unit-chevron" aria-hidden="true">›</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    container.querySelector('#hero-start-lesson')?.addEventListener('click', () => {
      const next = units.find((u) => !isLessonComplete(ruleset.id, u.id)) || units[0];
      activeUnitId = next.id;
      playTileClick();
      renderLearnView(container, ctx);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    container.querySelector('#hero-jump-play')?.addEventListener('click', () => {
      playTileClick();
      navigate('play');
    });

    container.querySelectorAll('[data-open-unit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeUnitId = btn.dataset.openUnit;
        playTileClick();
        renderLearnView(container, ctx);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
    return;
  }

  // Render Active Lesson Detail
  const unitIdx = units.findIndex((u) => u.id === activeUnit.id);
  const alreadyDone = isLessonComplete(ruleset.id, activeUnit.id);
  const nextUnit = units[unitIdx + 1] || null;

  container.innerHTML = `
    <div class="lesson-nav">
      <button type="button" class="btn btn-secondary btn-sm" id="lesson-back-btn">← All Units</button>
      <span class="badge badge-gold">Unit ${activeUnit.num} of ${units.length}</span>
    </div>

    <header class="lesson-header">
      <h1>${activeUnit.title}</h1>
      <p class="hero-sub">${activeUnit.subtitle}</p>
    </header>

    ${activeUnit.renderBody()}

    <section class="lesson-section" id="lesson-quiz-section">
      <h2>Quick Check-In</h2>
      <p style="color:var(--text-primary);font-weight:600;">${activeUnit.quiz.prompt}</p>
      <div class="quiz-options">
        ${activeUnit.quiz.options.map((opt, idx) => `
          <button type="button" class="quiz-option" data-quiz-idx="${idx}">${opt}</button>
        `).join('')}
      </div>
      <div id="lesson-quiz-feedback"></div>
    </section>

    <div class="lesson-footer">
      <button type="button" class="btn btn-secondary btn-sm" id="lesson-mark-done">
        ${alreadyDone ? '✓ Completed' : 'Mark Unit Complete'}
      </button>
      ${nextUnit
        ? `<button type="button" class="btn btn-primary btn-sm" id="lesson-next-btn">Next: ${nextUnit.title} →</button>`
        : `<button type="button" class="btn btn-primary btn-sm" id="lesson-finish-btn">Try Drills & Table →</button>`
      }
    </div>
  `;

  // Back button
  container.querySelector('#lesson-back-btn')?.addEventListener('click', () => {
    activeUnitId = null;
    playTileClick();
    renderLearnView(container, ctx);
  });

  // Unit 1: Interactive Tile Explorer
  const inspector = container.querySelector('#lesson-tile-inspector');
  if (inspector) {
    container.querySelectorAll('[data-inspect-tile]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playTileClick();
        container.querySelectorAll('[data-inspect-tile]').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        const meta = getTileMeta(btn.dataset.inspectTile);
        if (meta) {
          inspector.innerHTML = `
            <div>
              <strong style="color:var(--gold-bright);">${meta.name}</strong>
              <span style="color:var(--text-muted);font-size:0.8rem;"> (${meta.altName})</span><br>
              <span style="color:var(--text-secondary);">${meta.readingTip}</span>
            </div>
          `;
        }
      });
    });
  }

  // Unit 2: Interactive Meld Sandbox
  const sandbox = container.querySelector('#meld-sandbox');
  if (sandbox) {
    const selectedIndices = new Set();
    const feedback = sandbox.querySelector('#sandbox-feedback');
    const btns = Array.from(sandbox.querySelectorAll('[data-sandbox-idx]'));

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.sandboxIdx);
        playTileClick();
        if (selectedIndices.has(idx)) {
          selectedIndices.delete(idx);
          btn.classList.remove('is-selected');
        } else {
          if (selectedIndices.size >= 3) return;
          selectedIndices.add(idx);
          btn.classList.add('is-selected');
        }

        if (selectedIndices.size < 3) {
          feedback.innerHTML = `Selected: ${selectedIndices.size} / 3 tiles`;
          return;
        }

        const picked = Array.from(selectedIndices).map((i) => btns[i].dataset.sandboxCode);
        const res = classifyMeld(picked);
        const allowed = res.valid && (ruleset.allowsChow || res.type === 'pong');
        if (allowed) {
          playSuccessChime();
          feedback.innerHTML = `<span style="color:#9bf2c9;font-weight:700;">✓ Nice! You built a valid ${res.label}!</span>`;
          btns.forEach((b, i) => {
            b.classList.remove('is-wrong');
            if (selectedIndices.has(i)) b.classList.add('is-correct');
          });
        } else {
          playErrorTone();
          feedback.innerHTML = `<span style="color:#ffb0b0;font-weight:600;">Not quite — ${res.reason || 'pick 3 identical tiles for a Pung!'} Tap a tile to try again.</span>`;
        }
      });
    });
  }

  // Quiz Interaction
  const quizButtons = Array.from(container.querySelectorAll('[data-quiz-idx]'));
  const quizFeedback = container.querySelector('#lesson-quiz-feedback');
  quizButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.quizIdx);
      const isCorrect = idx === activeUnit.quiz.correctIndex;
      quizButtons.forEach((b, i) => {
        b.disabled = true;
        if (i === activeUnit.quiz.correctIndex) b.classList.add('is-correct');
        else if (i === idx && !isCorrect) b.classList.add('is-wrong');
      });

      if (isCorrect) {
        playSuccessChime();
        markLessonComplete(ruleset.id, activeUnit.id);
        quizFeedback.innerHTML = `<div class="feedback-box is-success">✓ ${activeUnit.quiz.explanation}</div>`;
        const markBtn = container.querySelector('#lesson-mark-done');
        if (markBtn) markBtn.textContent = '✓ Completed';
        toast(`Unit ${activeUnit.num} completed!`);
      } else {
        playErrorTone();
        quizFeedback.innerHTML = `
          <div class="feedback-box is-error">Not quite! ${activeUnit.quiz.explanation}</div>
          <button type="button" class="btn btn-secondary btn-sm" style="margin-top:8px;" id="retry-quiz-btn">Try Again</button>
        `;
        quizFeedback.querySelector('#retry-quiz-btn')?.addEventListener('click', () => {
          quizButtons.forEach((b) => {
            b.disabled = false;
            b.classList.remove('is-correct', 'is-wrong');
          });
          quizFeedback.innerHTML = '';
        });
      }
    });
  });

  container.querySelector('#lesson-mark-done')?.addEventListener('click', () => {
    markLessonComplete(ruleset.id, activeUnit.id);
    playSuccessChime();
    toast(`Unit ${activeUnit.num} marked complete!`);
    renderLearnView(container, ctx);
  });

  container.querySelector('#lesson-next-btn')?.addEventListener('click', () => {
    markLessonComplete(ruleset.id, activeUnit.id);
    activeUnitId = nextUnit.id;
    playTileClick();
    renderLearnView(container, ctx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  container.querySelector('#lesson-finish-btn')?.addEventListener('click', () => {
    markLessonComplete(ruleset.id, activeUnit.id);
    activeUnitId = null;
    playSuccessChime();
    navigate('drills');
  });
}
