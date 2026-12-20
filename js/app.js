/* Mahjong Dojo — App Entry Point, Router, Modals & PWA Lifecycle */
import { RULESETS, getRuleset } from './rulesets/index.js';
import {
  getState,
  setRuleset,
  subscribe,
  toggleLabels,
  toggleSound
} from './state.js';
import { playTileClick } from './audio.js';
import { renderLearnView, resetLearnView } from './views/learn.js';
import { renderDrillsView, resetDrillsView } from './views/drills.js';
import { clearPlayTimers, renderPlayView } from './views/play.js';
import { renderReferenceView } from './views/reference.js';

const ROUTES = ['learn', 'drills', 'play', 'reference'];
let currentRoute = parseHashRoute();
let deferredInstallPrompt = null;

const appMain = document.getElementById('app-main');
const viewRoot = document.getElementById('view-root');
const headerRulesetLabel = document.getElementById('header-ruleset-label');
const labelsToggleBtn = document.getElementById('labels-toggle-btn');
const soundToggleBtn = document.getElementById('sound-toggle-btn');
const soundToggleIcon = document.getElementById('sound-toggle-icon');
const rulesetDialog = document.getElementById('ruleset-dialog');
const rulesetDialogBody = document.getElementById('ruleset-dialog-body');
const detailDialog = document.getElementById('detail-dialog');
const detailDialogTitle = document.getElementById('detail-dialog-title');
const detailDialogBody = document.getElementById('detail-dialog-body');
const toastRegion = document.getElementById('toast-region');
const installBanner = document.getElementById('install-banner');

function parseHashRoute() {
  const hash = (window.location.hash || '').replace(/^#\/?/, '').trim();
  return ROUTES.includes(hash) ? hash : 'learn';
}

function toast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  toastRegion.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 2600);
}

function openModal(title, htmlContent) {
  detailDialogTitle.textContent = title;
  detailDialogBody.innerHTML = htmlContent;
  if (!detailDialog.open) detailDialog.showModal();
}

function closeModal() {
  if (detailDialog.open) detailDialog.close();
}

function syncHeaderAndBody() {
  const st = getState();
  const ruleset = getRuleset(st.rulesetId);

  headerRulesetLabel.textContent = ruleset.shortName;
  document.body.classList.toggle('labels-off', !st.showLabels);

  labelsToggleBtn.setAttribute('aria-pressed', String(st.showLabels));
  soundToggleBtn.setAttribute('aria-pressed', String(st.soundEnabled));
  soundToggleIcon.textContent = st.soundEnabled ? '🔊' : '🔇';
}

function syncBottomNav() {
  document.querySelectorAll('.nav-item[data-route]').forEach((btn) => {
    if (btn.dataset.route === currentRoute) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
  appMain.classList.toggle('play-mode', currentRoute === 'play');
}

function renderActiveView() {
  if (currentRoute !== 'play') {
    clearPlayTimers();
  }
  const st = getState();
  const ruleset = getRuleset(st.rulesetId);
  const ctx = {
    ruleset,
    navigate,
    toast,
    openModal,
    closeModal
  };

  syncHeaderAndBody();
  syncBottomNav();

  switch (currentRoute) {
    case 'learn':
      renderLearnView(viewRoot, ctx);
      break;
    case 'drills':
      renderDrillsView(viewRoot, ctx);
      break;
    case 'play':
      renderPlayView(viewRoot, ctx);
      break;
    case 'reference':
      renderReferenceView(viewRoot, ctx);
      break;
    default:
      renderLearnView(viewRoot, ctx);
  }
}

function navigate(route) {
  if (!ROUTES.includes(route)) return;
  currentRoute = route;
  if (window.location.hash !== `#${route}`) {
    history.replaceState(null, '', `#${route}`);
  }
  renderActiveView();
  window.scrollTo({ top: 0 });
}

function openRulesetPicker() {
  const activeId = getState().rulesetId;
  rulesetDialogBody.innerHTML = `
    <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:12px;">
      Choose which Mahjong ruleset to learn and practice. Lessons, drills, tile sets, and the AI table adapt instantly!
    </p>
    <div class="ruleset-list">
      ${RULESETS.map((r) => {
        const isActive = r.id === activeId;
        const doneCount = (getState().completedLessons[r.id] || []).length;
        return `
          <button type="button" class="ruleset-option ${isActive ? 'is-active' : ''}" data-pick-ruleset="${r.id}">
            <div class="ruleset-option-head">
              <span class="ruleset-option-name">${r.name}</span>
              <span class="badge ${isActive ? 'badge-jade' : 'badge-gold'}">${isActive ? 'Active' : r.badge}</span>
            </div>
            <p class="ruleset-option-desc">${r.tagline}</p>
            <div style="margin-top:6px;font-size:0.74rem;color:var(--text-muted);">
              ${r.difficulty} · ${doneCount}/6 Units Done
            </div>
          </button>
        `;
      }).join('')}
    </div>
  `;

  rulesetDialogBody.querySelectorAll('[data-pick-ruleset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.pickRuleset;
      playTileClick();
      setRuleset(id);
      rulesetDialog.close();
      toast(`Switched to ${getRuleset(id).name}`);
    });
  });

  if (!rulesetDialog.open) rulesetDialog.showModal();
}

/* ============================================================
   Wire Global Controls & Events
   ============================================================ */

document.getElementById('brand-home-btn')?.addEventListener('click', () => {
  playTileClick();
  resetLearnView();
  navigate('learn');
});

document.getElementById('ruleset-switcher-btn')?.addEventListener('click', () => {
  playTileClick();
  openRulesetPicker();
});

labelsToggleBtn?.addEventListener('click', () => {
  toggleLabels();
  playTileClick();
  syncHeaderAndBody();
  toast(getState().showLabels ? 'Beginner tile labels ON' : 'Beginner tile labels OFF — pro mode!');
});

soundToggleBtn?.addEventListener('click', () => {
  toggleSound();
  syncHeaderAndBody();
  if (getState().soundEnabled) playTileClick();
});

document.querySelectorAll('.nav-item[data-route]').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTileClick();
    navigate(btn.dataset.route);
  });
});

// Close buttons & light-dismiss backdrop click for native <dialog>
for (const dlg of [rulesetDialog, detailDialog]) {
  dlg.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => dlg.close());
  });
  dlg.addEventListener('click', (e) => {
    const rect = dlg.getBoundingClientRect();
    const inside =
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom;
    if (!inside) dlg.close();
  });
}

window.addEventListener('hashchange', () => {
  currentRoute = parseHashRoute();
  renderActiveView();
});

subscribe((_st, change) => {
  if (change.type === 'ruleset') {
    resetLearnView();
    resetDrillsView();
    renderActiveView();
  } else if (change.type === 'labels' || change.type === 'sound') {
    syncHeaderAndBody();
  }
});

/* ============================================================
   PWA Install Prompt & Service Worker Registration
   ============================================================ */

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  installBanner.hidden = false;
});

document.getElementById('install-app-btn')?.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installBanner.hidden = true;
});

document.getElementById('dismiss-install-btn')?.addEventListener('click', () => {
  installBanner.hidden = true;
});

if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Initial Render
renderActiveView();
