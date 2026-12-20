/* Ruleset Registry */
import { CLASSIC_HK } from './classic-hk.js';
import { RIICHI } from './riichi.js';
import { SINGAPORE } from './singapore.js';
import { AMERICAN } from './american.js';

export const RULESETS = [CLASSIC_HK, RIICHI, SINGAPORE, AMERICAN];

export const RULESET_MAP = Object.fromEntries(RULESETS.map((r) => [r.id, r]));

export function getRuleset(id) {
  return RULESET_MAP[id] || CLASSIC_HK;
}
