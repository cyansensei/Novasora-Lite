/** Kurva stat dan stat total karakter. */
import { EQC_KEYS } from '../data/stat.js';
import { CURVE_MAX_MUL, CURVE_POW, CURVE_STATS } from '../data/upgrade.js';
import { eqcBonus } from './equipment.js';
import { LV_MAX } from './exp.js';
import { Char } from './karakter.js';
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
   dasar (putih) = stat sesuai level + talent Star 1.
   bonus (hijau) = equipment + Unique Weapon; khusus ATK diperbesar ATK Bonus %. */
function statKarakter(id, i, level) {
  var p = Char.prog(id),
    polos = ndStatLv(Char.data(id).def, i, level || p.level),
    tl = (p.uniqueWeaponStars > 0 && Char.data(id).bonusStar1) || {},
    k = EQC_KEYS[i],
    dasar = dua(polos * (1 + ((tl.persen || {})[k] || 0) / 100) + ((tl.tambah || {})[k] || 0)),
    bonus = eqcBonus(i, id) + wBonus(i, id);
  if (i === 2) bonus *= 1 + (tl.atkBonus || 0) / 100;
  bonus = dua(bonus);
  return { dasar: dasar, bonus: bonus, total: dua(dasar + bonus) };
}

export { ndStatLv, statKarakter };
