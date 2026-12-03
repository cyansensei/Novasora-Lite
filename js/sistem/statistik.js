/** Kurva stat dan stat total karakter. */
import { CURVE_MAX_MUL, CURVE_POW, CURVE_STATS } from '../data/upgrade.js';
import { eqcBonus } from './equipment.js';
import { LV_MAX } from './exp.js';
import { Char } from './karakter.js';
import { talAtk } from './skill.js';
import { wBonus } from './weapon.js';

function ndStatLv(d, i, L) {
  var g = d.growth[i];
  if (g == null) return d.base[i];
  if (CURVE_STATS.indexOf(i) >= 0)
    return Math.round(d.base[i] * (1 + (CURVE_MAX_MUL - 1) * Math.pow((L - 1) / (LV_MAX - 1), CURVE_POW)));
  return d.base[i] + (L - 1) * g;
}
function dua(v) {
  return Math.round(v * 100) / 100;
}
/* Satu-satunya hitungan stat total (halaman Char, Formation, dan gameplay).
   i = urutan stat di EQC_KEYS; level kosong = level sekarang karakter itu.
   Semua karakter: dasar sesuai level (kurva dari data karakternya) + Unique Weapon + equipment.
   Bonus stat Talent baru ada untuk Nia (ATK). */
function statKarakter(id, i, level) {
  var dasar = ndStatLv(Char.data(id).def, i, level || Char.prog(id).level),
    bonus = eqcBonus(i, id) + wBonus(i, id);
  if (i === 2) bonus += talAtk(dasar, id);
  bonus = dua(bonus);
  return { bonus: bonus, total: dua(dasar + bonus) };
}

export { ndStatLv, statKarakter };
