/** Kurva stat dan stat total karakter. */
import { CHDEF } from '../data/nia.js';
import { CURVE_MAX_MUL, CURVE_POW, CURVE_STATS } from '../data/upgrade.js';
import { eqcBonus } from './equipment.js';
import { LV_MAX } from './exp.js';
import { Char } from './karakter.js';
import { talMatk } from './skill.js';
import { wBonus } from './weapon.js';

function ndStatLv(d, i, L) {
  var g = d.growth[i];
  if (g == null) return d.base[i];
  if (i < CURVE_STATS)
    return Math.round(d.base[i] * (1 + (CURVE_MAX_MUL - 1) * Math.pow((L - 1) / (LV_MAX - 1), CURVE_POW)));
  return d.base[i] + (L - 1) * g;
}
function dua(v) {
  return Math.round(v * 100) / 100;
}
/* Satu-satunya hitungan stat total (halaman Char, Formation, dan gameplay).
   i = urutan stat di EQC_KEYS. level hanya berlaku untuk Nia; kosong = level sekarang.
   Nia: dasar sesuai level + Unique Weapon + equipment + Talent (MATK). Karakter lain: stat tetap + equipment. */
function statKarakter(id, i, level) {
  var nia = id === 'nia',
    dasar = nia ? ndStatLv(CHDEF.nia, i, level || Char.prog().level) : Char.info(id).stat[i],
    bonus = eqcBonus(i, id);
  if (nia) bonus += wBonus(i) + (i === 3 ? talMatk(dasar) : 0);
  bonus = dua(bonus);
  return { bonus: bonus, total: dua(dasar + bonus) };
}

export { ndStatLv, statKarakter };
