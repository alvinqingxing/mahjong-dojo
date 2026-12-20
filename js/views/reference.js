/* Pocket Reference & Guide View — Tile Chart, Winning Hands, Comparison & Glossary */
import {
  ANIMAL_CODES,
  FLOWER_CODES,
  getTileMeta
} from '../tiles/catalog.js';
import { renderTileHTML } from '../tiles/renderer.js';
import { RULESETS } from '../rulesets/index.js';
import { setRuleset } from '../state.js';
import { playTileClick } from '../audio.js';

const GLOSSARY = [
  { term: 'Chow / Chi', desc: 'A 3-tile sequence of consecutive numbers in the same suit (e.g., 4-5-6 Bamboo). Can only be claimed from the player to your left. Not used in American Mahjong.' },
  { term: 'Pong / Pon / Pung', desc: 'A set of 3 identical tiles. Can be claimed from any opponent’s discard.' },
  { term: 'Kong / Kan', desc: 'A set of 4 identical tiles. When declared, you draw a replacement tile from the wall.' },
  { term: 'Eyes / Pair (Jantou)', desc: '2 identical tiles. Standard winning hands require 4 sets + 1 pair.' },
  { term: 'Tenpai / Ready / Ting', desc: 'Being exactly 1 tile away from completing a winning hand.' },
  { term: 'Wait', desc: 'The specific tile(s) that complete your Tenpai hand.' },
  { term: 'Self-Draw (Zimo / Tsumo)', desc: 'Drawing your own winning tile from the wall rather than claiming an opponent’s discard.' },
  { term: 'Ron / Hu / Mahjong', desc: 'Winning by claiming another player’s discarded tile (or declaring a completed hand).' },
  { term: 'Fan / Han / Tai', desc: 'Scoring units used in Classic/HK (Fan), Japanese Riichi (Han), and Singaporean (Tai) Mahjong.' },
  { term: 'Yaku (Riichi)', desc: 'A required valid hand pattern in Japanese Riichi Mahjong (e.g., Tanyao, Pinfu, Riichi, Yakuhai). You cannot win without at least 1 Yaku.' },
  { term: 'Dora & Red 5 (Riichi)', desc: 'Bonus point tiles indicated by the face-up Dora Indicator (next tile in sequence) plus crimson 5s. They boost Han after you already have a Yaku.' },
  { term: 'Furiten (Riichi)', desc: 'A rule preventing you from winning by Ron if ANY of your winning wait tiles is in your own discard pile (you may still win by self-draw Tsumo).' },
  { term: 'Shooter / Bao (Singapore)', desc: 'Penalty rule where discarding the final tile that feeds a huge exposed hand makes the discarder pay the full payout for the whole table.' },
  { term: 'Charleston (American)', desc: 'Pre-game tile passing ritual in American Mahjong where players pass unwanted tiles right, across, and left to sculpt their Card hand.' },
  { term: 'Joker (American)', desc: 'Wild tile usable inside identical groups of 3+ tiles (Pung, Kong, Quint) — never inside a single tile or a Pair.' }
];

let activeSubtab = 'hands';
let glossaryFilter = '';

export function renderReferenceView(container, ctx) {
  const { ruleset, openModal, toast } = ctx;

  container.innerHTML = `
    <section class="hero-banner" style="padding:14px 16px;">
      <span class="badge badge-gold">${ruleset.name}</span>
      <h1 style="margin-top:6px;font-size:1.2rem;">Pocket Mahjong Guide</h1>
      <p class="hero-sub">Quick rules, winning hands, tile chart, and glossary — works 100% offline.</p>
    </section>

    <div class="subtabs" role="tablist" aria-label="Guide sections">
      <button type="button" class="subtab-btn" role="tab" data-subtab="hands" aria-selected="${activeSubtab === 'hands'}">Winning Hands</button>
      <button type="button" class="subtab-btn" role="tab" data-subtab="tiles" aria-selected="${activeSubtab === 'tiles'}">Tile Chart</button>
      <button type="button" class="subtab-btn" role="tab" data-subtab="compare" aria-selected="${activeSubtab === 'compare'}">Compare Rules</button>
      <button type="button" class="subtab-btn" role="tab" data-subtab="glossary" aria-selected="${activeSubtab === 'glossary'}">Glossary</button>
    </div>

    <div id="reference-panel"></div>
  `;

  container.querySelectorAll('[data-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSubtab = btn.dataset.subtab;
      playTileClick();
      renderReferenceView(container, ctx);
    });
  });

  const panel = container.querySelector('#reference-panel');

  if (activeSubtab === 'hands') {
    panel.innerHTML = `
      ${ruleset.referenceHands.map((h) => `
        <article class="hand-example-card">
          <div class="hand-example-top">
            <h3>${h.name}</h3>
            <span class="badge badge-gold">${h.score}</span>
          </div>
          <p class="hand-example-desc">${h.desc}</p>
          <div class="tile-row tile-row--tight">
            ${h.tiles.map((c) => renderTileHTML(c, { size: 'xs' })).join('')}
          </div>
        </article>
      `).join('')}
    `;
    return;
  }

  if (activeSubtab === 'tiles') {
    const groups = [
      { title: 'Dots (Circles / Pin)', codes: ['1d', '2d', '3d', '4d', '5d', '6d', '7d', '8d', '9d'] },
      { title: 'Bamboo (Sticks / Sou)', codes: ['1b', '2b', '3b', '4b', '5b', '6b', '7b', '8b', '9b'] },
      { title: 'Characters (Craks / Man)', codes: ['1c', '2c', '3c', '4c', '5c', '6c', '7c', '8c', '9c'] },
      { title: 'Winds & Dragons (Honors)', codes: ['we', 'ws', 'ww', 'wn', 'dr', 'dg', 'dw'] }
    ];
    if (ruleset.deckConfig.redFives) {
      groups.push({ title: 'Riichi Red Fives (Akadora)', codes: ['5dr', '5br', '5cr'] });
    }
    if (ruleset.deckConfig.flowers) {
      groups.push({ title: 'Flowers & Seasons (Bonus)', codes: FLOWER_CODES });
    }
    if (ruleset.deckConfig.animals) {
      groups.push({ title: 'Singaporean Animals (Bonus)', codes: ANIMAL_CODES });
    }
    if (ruleset.deckConfig.jokers) {
      groups.push({ title: 'American Wild Tile', codes: ['jk'] });
    }

    panel.innerHTML = `
      <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:12px;">Tap any tile to see its full name and beginner reading tip.</p>
      ${groups.map((g) => `
        <div class="lesson-section">
          <h2>${g.title}</h2>
          <div class="tile-row">
            ${g.codes.map((c) => renderTileHTML(c, { size: 'sm', interactive: true, dataset: { tileInfo: c } })).join('')}
          </div>
        </div>
      `).join('')}
    `;

    panel.querySelectorAll('[data-tile-info]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playTileClick();
        const m = getTileMeta(btn.dataset.tileInfo);
        if (!m) return;
        openModal(m.name, `
          <div style="display:flex;align-items:center;gap:16px;margin-bottom:12px;">
            ${renderTileHTML(m.code, { size: 'xl' })}
            <div>
              <span class="badge badge-gold">${m.suit.toUpperCase()}</span>
              <p style="margin:8px 0 4px;font-weight:700;">${m.altName}</p>
              <p style="margin:0;color:var(--text-secondary);font-size:0.88rem;">${m.readingTip}</p>
            </div>
          </div>
        `);
      });
    });
    return;
  }

  if (activeSubtab === 'compare') {
    panel.innerHTML = `
      <div class="comparison-table-wrap card" style="padding:0;">
        <table class="comparison-table">
          <thead>
            <tr>
              <th>Ruleset</th>
              <th>Special Tiles</th>
              <th>Winning Requirement</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${RULESETS.map((r) => `
              <tr>
                <td>
                  <strong>${r.shortName}</strong><br>
                  <span style="color:var(--text-muted);font-size:0.76rem;">${r.difficulty}</span>
                </td>
                <td>${[
                  r.deckConfig.flowers ? 'Flowers/Seasons' : '',
                  r.deckConfig.animals ? '4 Animals' : '',
                  r.deckConfig.redFives ? 'Red 5s + Dora' : '',
                  r.deckConfig.jokers ? '8 Jokers' : ''
                ].filter(Boolean).join(', ') || 'Standard 136'}</td>
                <td>${r.id === 'american'
                  ? 'Match 14-tile Card Pattern (no Chows)'
                  : r.id === 'riichi'
                    ? '4 sets + 1 pair + ≥1 Yaku (watch Furiten!)'
                    : r.id === 'singapore'
                      ? '4 sets + 1 pair + ≥1 Tai (max 5 Tai)'
                      : '4 sets + 1 pair (Fan scoring)'
                }</td>
                <td>
                  ${r.id === ruleset.id
                    ? `<span class="badge badge-jade">Active</span>`
                    : `<button type="button" class="btn btn-secondary btn-sm" data-switch-rs="${r.id}">Switch</button>`
                  }
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    panel.querySelectorAll('[data-switch-rs]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playTileClick();
        setRuleset(btn.dataset.switchRs);
        toast(`Switched ruleset!`);
      });
    });
    return;
  }

  // Glossary
  const renderGlossaryItems = () => {
    const q = glossaryFilter.trim().toLowerCase();
    const filtered = GLOSSARY.filter((item) =>
      !q || item.term.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q)
    );
    if (!filtered.length) {
      return `<p style="color:var(--text-muted);text-align:center;">No glossary terms match "${glossaryFilter}".</p>`;
    }
    return filtered.map((item) => `
      <div class="hand-example-card" style="margin-bottom:8px;">
        <h3 style="margin:0 0 4px;font-size:0.95rem;color:var(--gold-bright);">${item.term}</h3>
        <p style="margin:0;font-size:0.84rem;color:var(--text-secondary);">${item.desc}</p>
      </div>
    `).join('');
  };

  panel.innerHTML = `
    <input type="search" class="search-input" id="glossary-search" placeholder="Search Mahjong terms (e.g., Tenpai, Chow, Furiten, Joker)..." value="${glossaryFilter}">
    <div id="glossary-list">${renderGlossaryItems()}</div>
  `;

  const input = panel.querySelector('#glossary-search');
  const listEl = panel.querySelector('#glossary-list');
  input?.addEventListener('input', (e) => {
    glossaryFilter = e.target.value;
    listEl.innerHTML = renderGlossaryItems();
  });
}
