/* Crisp Custom SVG Renderer for Every Mahjong Tile */
import { getTileMeta } from './catalog.js';

const RED = '#c52a2a';
const GREEN = '#147a47';
const BLUE = '#1b4d89';
const DARK = '#1c2522';
const GOLD = '#c68b1f';
const PURPLE = '#6b21a8';

const svgCache = new Map();

function dotCircle(cx, cy, r, color) {
  return `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>
    <circle cx="${cx}" cy="${cy}" r="${(r * 0.62).toFixed(1)}" fill="none" stroke="#fffdf8" stroke-width="${Math.max(1.2, r * 0.16).toFixed(1)}"/>
    <circle cx="${cx}" cy="${cy}" r="${(r * 0.22).toFixed(1)}" fill="#fffdf8"/>
  `;
}

function renderDots(rank, isRedFive) {
  if (rank === 1) {
    return `
      <circle cx="30" cy="43" r="20" fill="${GREEN}" stroke="${BLUE}" stroke-width="2.5"/>
      <circle cx="30" cy="43" r="14.5" fill="none" stroke="#fffdf8" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="30" cy="43" r="9" fill="${RED}"/>
      <circle cx="30" cy="43" r="4" fill="#fffdf8"/>
    `;
  }

  const c = (col) => (isRedFive ? RED : col);
  const layouts = {
    2: [[30, 25, 10, GREEN], [30, 59, 10, BLUE]],
    3: [[17, 21, 8.5, BLUE], [30, 42, 8.5, RED], [43, 63, 8.5, GREEN]],
    4: [[19, 25, 9, BLUE], [41, 25, 9, GREEN], [19, 59, 9, GREEN], [41, 59, 9, BLUE]],
    5: [[17, 23, 8, c(BLUE)], [43, 23, 8, c(GREEN)], [30, 42, 8, RED], [17, 61, 8, c(GREEN)], [43, 61, 8, c(BLUE)]],
    6: [[19, 21, 7.6, GREEN], [41, 21, 7.6, GREEN], [19, 44, 7.6, RED], [41, 44, 7.6, RED], [19, 63, 7.6, RED], [41, 63, 7.6, RED]],
    7: [[16, 19, 6.8, GREEN], [30, 24, 6.8, GREEN], [44, 29, 6.8, GREEN], [19, 46, 7.2, RED], [41, 46, 7.2, RED], [19, 64, 7.2, RED], [41, 64, 7.2, RED]],
    8: [[19, 18, 6.8, BLUE], [41, 18, 6.8, BLUE], [19, 34, 6.8, BLUE], [41, 34, 6.8, BLUE], [19, 50, 6.8, BLUE], [41, 50, 6.8, BLUE], [19, 66, 6.8, BLUE], [41, 66, 6.8, BLUE]],
    9: [
      [15, 20, 6.5, GREEN], [30, 20, 6.5, GREEN], [45, 20, 6.5, GREEN],
      [15, 42, 6.5, RED], [30, 42, 6.5, RED], [45, 42, 6.5, RED],
      [15, 64, 6.5, BLUE], [30, 64, 6.5, BLUE], [45, 64, 6.5, BLUE]
    ]
  };
  return (layouts[rank] || []).map(([x, y, r, col]) => dotCircle(x, y, r, col)).join('');
}

function bamStick(x, y, h, color, angle = 0) {
  const w = 6.2;
  const rx = 2.8;
  const midY = y + h / 2;
  const transform = angle ? ` transform="rotate(${angle} ${x} ${midY})"` : '';
  return `
    <g${transform}>
      <rect x="${(x - w / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h.toFixed(1)}" rx="${rx}" fill="${color}"/>
      <line x1="${(x - w / 2 - 0.6).toFixed(1)}" y1="${midY.toFixed(1)}" x2="${(x + w / 2 + 0.6).toFixed(1)}" y2="${midY.toFixed(1)}" stroke="#fffdf8" stroke-width="1.6"/>
      <line x1="${x.toFixed(1)}" y1="${(y + 3).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(midY - 2).toFixed(1)}" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
      <line x1="${x.toFixed(1)}" y1="${(midY + 2).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + h - 3).toFixed(1)}" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
    </g>
  `;
}

function renderBamboo(rank, isRedFive) {
  if (rank === 1) {
    // Iconic 1-Bamboo Sparrow / Peacock Motif
    return `
      <g>
        <!-- Tail feathers -->
        <path d="M29 53 C20 62 17 70 22 72 C26 73 29 66 30 60 C31 66 35 73 39 72 C43 70 40 62 31 53 Z" fill="${GREEN}"/>
        <circle cx="24" cy="68" r="2.2" fill="${RED}"/>
        <circle cx="36" cy="68" r="2.2" fill="${RED}"/>
        <!-- Body -->
        <ellipse cx="30" cy="44" rx="11" ry="13" fill="${GREEN}"/>
        <ellipse cx="30" cy="47" rx="6.5" ry="7.5" fill="${RED}"/>
        <!-- Wing accents -->
        <path d="M19 42 Q14 36 22 33 Q23 41 19 42 Z" fill="${BLUE}"/>
        <path d="M41 42 Q46 36 38 33 Q37 41 41 42 Z" fill="${BLUE}"/>
        <!-- Head & Crest -->
        <circle cx="30" cy="26" r="7.5" fill="${GREEN}"/>
        <path d="M26 19 Q30 12 34 19" fill="none" stroke="${RED}" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="32.5" cy="24.5" r="1.7" fill="#fffdf8"/>
        <circle cx="33" cy="24.5" r="0.9" fill="${DARK}"/>
        <!-- Beak -->
        <polygon points="37,25 44,27.5 37,29.5" fill="${GOLD}"/>
      </g>
    `;
  }

  const c = (col) => (isRedFive ? RED : col);
  const layouts = {
    2: [[30, 17, 22, BLUE], [30, 45, 22, GREEN]],
    3: [[30, 17, 21, BLUE], [20, 45, 21, GREEN], [40, 45, 21, GREEN]],
    4: [[20, 17, 22, BLUE], [40, 17, 22, GREEN], [20, 45, 22, GREEN], [40, 45, 22, BLUE]],
    5: [[17, 17, 21, c(GREEN)], [43, 17, 21, c(BLUE)], [30, 31, 21, RED], [17, 46, 21, c(BLUE)], [43, 46, 21, c(GREEN)]],
    6: [[17, 17, 21, GREEN], [30, 17, 21, GREEN], [43, 17, 21, GREEN], [17, 45, 21, BLUE], [30, 45, 21, BLUE], [43, 45, 21, BLUE]],
    7: [[30, 13, 16, RED], [17, 33, 16, GREEN], [30, 33, 16, BLUE], [43, 33, 16, GREEN], [17, 53, 16, GREEN], [30, 53, 16, BLUE], [43, 53, 16, GREEN]],
    8: [
      [15, 16, 21, GREEN, 0], [25, 17, 20, GREEN, -28], [35, 17, 20, GREEN, 28], [45, 16, 21, GREEN, 0],
      [15, 46, 21, BLUE, 0], [25, 45, 20, BLUE, 28], [35, 45, 20, BLUE, -28], [45, 46, 21, BLUE, 0]
    ],
    9: [
      [17, 13, 17, RED], [30, 13, 17, BLUE], [43, 13, 17, GREEN],
      [17, 34, 17, RED], [30, 34, 17, BLUE], [43, 34, 17, GREEN],
      [17, 55, 17, RED], [30, 55, 17, BLUE], [43, 55, 17, GREEN]
    ]
  };

  return (layouts[rank] || []).map(([x, y, h, col, ang = 0]) => bamStick(x, y, h, col, ang)).join('');
}

function renderCharacters(meta) {
  const topColor = meta.isRedFive ? RED : DARK;
  return `
    <text x="30" y="37" text-anchor="middle" font-family="Georgia, 'Noto Serif SC', serif" font-size="26" font-weight="800" fill="${topColor}">${meta.hanzi}</text>
    <text x="30" y="69" text-anchor="middle" font-family="Georgia, 'Noto Serif SC', serif" font-size="25" font-weight="800" fill="${RED}">萬</text>
  `;
}

function renderWind(meta) {
  return `
    <rect x="8" y="13" width="44" height="58" rx="6" fill="none" stroke="rgba(27,77,137,0.16)" stroke-width="1.5"/>
    <text x="30" y="54" text-anchor="middle" font-family="Georgia, 'Noto Serif SC', serif" font-size="35" font-weight="800" fill="${DARK}">${meta.hanzi}</text>
  `;
}

function renderDragon(meta) {
  if (meta.code === 'dr') {
    return `
      <text x="30" y="56" text-anchor="middle" font-family="Georgia, 'Noto Serif SC', serif" font-size="38" font-weight="800" fill="${RED}">中</text>
    `;
  }
  if (meta.code === 'dg') {
    return `
      <text x="30" y="55" text-anchor="middle" font-family="Georgia, 'Noto Serif SC', serif" font-size="35" font-weight="800" fill="${GREEN}">發</text>
    `;
  }
  // White Dragon — classic blue ornamental frame
  return `
    <rect x="11" y="15" width="38" height="54" rx="5" fill="none" stroke="${BLUE}" stroke-width="3.2"/>
    <rect x="16" y="20" width="28" height="44" rx="2" fill="none" stroke="${BLUE}" stroke-width="1.4" stroke-dasharray="4 3"/>
    <circle cx="11" cy="15" r="2.2" fill="${BLUE}"/>
    <circle cx="49" cy="15" r="2.2" fill="${BLUE}"/>
    <circle cx="11" cy="69" r="2.2" fill="${BLUE}"/>
    <circle cx="49" cy="69" r="2.2" fill="${BLUE}"/>
  `;
}

function renderBonus(meta) {
  if (meta.bonusKind === 'animal') {
    const colors = { a1: '#c87020', a2: '#4e5d6c', a3: RED, a4: GREEN };
    const col = colors[meta.code] || GOLD;
    let icon = '';
    if (meta.code === 'a1') {
      // Stylized Cat face
      icon = `<polygon points="18,34 22,22 27,31" fill="${col}"/><polygon points="42,34 38,22 33,31" fill="${col}"/><circle cx="30" cy="40" r="12" fill="${col}"/><circle cx="26" cy="38" r="1.8" fill="#fff"/><circle cx="34" cy="38" r="1.8" fill="#fff"/><polygon points="28,42 32,42 30,45" fill="#fff"/>`;
    } else if (meta.code === 'a2') {
      // Stylized Mouse
      icon = `<circle cx="20" cy="30" r="6" fill="${col}"/><circle cx="40" cy="30" r="6" fill="${col}"/><ellipse cx="30" cy="41" rx="11" ry="9" fill="${col}"/><circle cx="26" cy="39" r="1.7" fill="#fff"/><circle cx="34" cy="39" r="1.7" fill="#fff"/><circle cx="30" cy="45" r="2" fill="#f29b9b"/>`;
    } else if (meta.code === 'a3') {
      // Stylized Rooster
      icon = `<path d="M24 27 Q26 19 30 24 Q34 19 36 27" fill="${RED}"/><circle cx="30" cy="37" r="10" fill="${GOLD}"/><circle cx="33" cy="35" r="1.7" fill="${DARK}"/><polygon points="39,36 46,38 39,40" fill="${RED}"/>`;
    } else {
      // Stylized Centipede
      icon = `<path d="M18 48 Q24 30 30 38 Q36 46 42 28" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round"/><circle cx="42" cy="28" r="4" fill="${RED}"/>`;
    }
    return `
      <rect x="7" y="11" width="46" height="62" rx="6" fill="rgba(198,139,31,0.1)" stroke="${GOLD}" stroke-width="1.5"/>
      ${icon}
      <text x="30" y="67" text-anchor="middle" font-family="Georgia, 'Noto Serif SC', serif" font-size="14" font-weight="800" fill="${col}">${meta.hanzi}</text>
    `;
  }

  const isFlower = meta.bonusKind === 'flower';
  const accent = isFlower ? RED : BLUE;
  const motif = isFlower
    ? `<circle cx="30" cy="32" r="5" fill="${GOLD}"/><circle cx="30" cy="23" r="5.5" fill="${RED}" opacity="0.88"/><circle cx="38" cy="29" r="5.5" fill="${RED}" opacity="0.88"/><circle cx="35" cy="38" r="5.5" fill="${RED}" opacity="0.88"/><circle cx="25" cy="38" r="5.5" fill="${RED}" opacity="0.88"/><circle cx="22" cy="29" r="5.5" fill="${RED}" opacity="0.88"/><circle cx="30" cy="32" r="3.5" fill="#fffdf8"/>`
    : `<circle cx="30" cy="32" r="12" fill="rgba(27,77,137,0.14)" stroke="${BLUE}" stroke-width="2"/><path d="M30 22 L33 29 L40 32 L33 35 L30 42 L27 35 L20 32 L27 29 Z" fill="${BLUE}"/>`;

  return `
    <rect x="7" y="11" width="46" height="62" rx="6" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="1.5"/>
    ${motif}
    <text x="30" y="64" text-anchor="middle" font-family="Georgia, 'Noto Serif SC', serif" font-size="18" font-weight="800" fill="${accent}">${meta.hanzi}</text>
  `;
}

function renderJoker() {
  return `
    <rect x="7" y="11" width="46" height="62" rx="6" fill="rgba(107,33,168,0.08)" stroke="${PURPLE}" stroke-width="1.8"/>
    <polygon points="30,19 33.8,28.5 44,29.3 36.2,36 38.6,46 30,40.6 21.4,46 23.8,36 16,29.3 26.2,28.5" fill="${GOLD}" stroke="${PURPLE}" stroke-width="1.4"/>
    <text x="30" y="63" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" font-weight="900" letter-spacing="0.5" fill="${PURPLE}">JOKER</text>
  `;
}

export function getTileSVG(code) {
  if (svgCache.has(code)) return svgCache.get(code);
  const meta = getTileMeta(code);
  if (!meta) return '';

  let inner = '';
  switch (meta.suit) {
    case 'dots':
      inner = renderDots(meta.rank, meta.isRedFive);
      break;
    case 'bamboo':
      inner = renderBamboo(meta.rank, meta.isRedFive);
      break;
    case 'characters':
      inner = renderCharacters(meta);
      break;
    case 'winds':
      inner = renderWind(meta);
      break;
    case 'dragons':
      inner = renderDragon(meta);
      break;
    case 'bonus':
      inner = renderBonus(meta);
      break;
    case 'joker':
      inner = renderJoker();
      break;
    default:
      inner = '';
  }

  const svg = `<svg viewBox="0 0 60 84" aria-hidden="true" focusable="false">${inner}</svg>`;
  svgCache.set(code, svg);
  return svg;
}

/**
 * Render an HTML string or DOM element for a tile.
 * @param {string} code - Tile code (e.g. '1b', '5dr', 'we', 'jk')
 * @param {object} opts
 * @param {'xs'|'sm'|'md'|'lg'|'xl'} [opts.size='md']
 * @param {boolean} [opts.interactive=false] - renders <button> if true, <span> if false
 * @param {string} [opts.extraClass='']
 * @param {object} [opts.dataset={}]
 * @param {boolean} [opts.faceDown=false]
 */
export function renderTileHTML(code, opts = {}) {
  const {
    size = 'md',
    interactive = false,
    extraClass = '',
    dataset = {},
    faceDown = false
  } = opts;

  if (faceDown) {
    return `<span class="mj-tile mj-tile--${size} mj-tile--back ${extraClass}" aria-label="Hidden tile"></span>`;
  }

  const meta = getTileMeta(code);
  if (!meta) return '';

  const tag = interactive ? 'button' : 'span';
  const typeAttr = interactive ? ' type="button"' : '';
  const redClass = meta.isRedFive ? ' is-red-five' : '';
  const dataAttrs = Object.entries(dataset)
    .map(([k, v]) => {
      const attr = k.replace(/([A-Z])/g, '-$1').toLowerCase();
      return ` data-${attr}="${String(v).replace(/"/g, '&quot;')}"`;
    })
    .join('');

  return `<${tag}${typeAttr} class="mj-tile mj-tile--${size}${redClass} ${extraClass}" aria-label="${meta.name}" title="${meta.name}"${dataAttrs}>
    <span class="mj-tile-label" data-suit="${meta.suit}" aria-hidden="true">${meta.shortLabel}</span>
    ${getTileSVG(code)}
  </${tag}>`;
}
