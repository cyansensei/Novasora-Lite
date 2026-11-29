/** Kurva stat karakter. */
import { CURVE_MAX_MUL, CURVE_POW, CURVE_STATS } from '../data/upgrade.js';
import { LV_MAX } from './exp.js';

function ndStatLv(d, i, L) {
  var g = d.growth[i];
  if (g == null) return d.base[i];
  if (i < CURVE_STATS)
    return Math.round(d.base[i] * (1 + (CURVE_MAX_MUL - 1) * Math.pow((L - 1) / (LV_MAX - 1), CURVE_POW)));
  return d.base[i] + (L - 1) * g;
}

export { ndStatLv };
