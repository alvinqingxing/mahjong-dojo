/* Persistent App State & LocalStorage Store */
const STORAGE_KEY = 'mahjong_dojo_state_v1';

const DEFAULT_STATE = {
  rulesetId: 'classic-hk',
  showLabels: true,
  soundEnabled: true,
  guidedMode: true,
  completedLessons: {
    'classic-hk': [],
    riichi: [],
    singapore: [],
    american: []
  },
  drillStats: {
    spotter: { played: 0, correct: 0, bestStreak: 0 },
    meld: { played: 0, correct: 0, bestStreak: 0 },
    win: { played: 0, correct: 0, bestStreak: 0 },
    wait: { played: 0, correct: 0, bestStreak: 0 },
    discard: { played: 0, correct: 0, bestStreak: 0 }
  },
  gamesPlayed: 0,
  gamesWon: 0
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      completedLessons: {
        ...structuredClone(DEFAULT_STATE.completedLessons),
        ...(parsed.completedLessons || {})
      },
      drillStats: {
        ...structuredClone(DEFAULT_STATE.drillStats),
        ...(parsed.drillStats || {})
      }
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

let state = loadState();
const listeners = new Set();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or private mode; ignore gracefully
  }
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify(change = {}) {
  persist();
  for (const fn of listeners) {
    fn(state, change);
  }
}

export function setRuleset(rulesetId) {
  if (state.rulesetId === rulesetId) return;
  state.rulesetId = rulesetId;
  notify({ type: 'ruleset', rulesetId });
}

export function toggleLabels(force) {
  state.showLabels = typeof force === 'boolean' ? force : !state.showLabels;
  notify({ type: 'labels', showLabels: state.showLabels });
}

export function toggleSound(force) {
  state.soundEnabled = typeof force === 'boolean' ? force : !state.soundEnabled;
  notify({ type: 'sound', soundEnabled: state.soundEnabled });
}

export function toggleGuidedMode(force) {
  state.guidedMode = typeof force === 'boolean' ? force : !state.guidedMode;
  notify({ type: 'guided', guidedMode: state.guidedMode });
}

export function markLessonComplete(rulesetId, lessonId) {
  if (!state.completedLessons[rulesetId]) {
    state.completedLessons[rulesetId] = [];
  }
  if (!state.completedLessons[rulesetId].includes(lessonId)) {
    state.completedLessons[rulesetId].push(lessonId);
    notify({ type: 'lesson', rulesetId, lessonId });
  }
}

export function isLessonComplete(rulesetId, lessonId) {
  return Boolean(state.completedLessons[rulesetId]?.includes(lessonId));
}

export function recordDrillResult(drillId, isCorrect, currentStreak) {
  const entry = state.drillStats[drillId] || { played: 0, correct: 0, bestStreak: 0 };
  entry.played += 1;
  if (isCorrect) entry.correct += 1;
  if (currentStreak > entry.bestStreak) entry.bestStreak = currentStreak;
  state.drillStats[drillId] = entry;
  notify({ type: 'drill', drillId });
}

export function recordGameOutcome(won) {
  state.gamesPlayed += 1;
  if (won) state.gamesWon += 1;
  notify({ type: 'game', won });
}
