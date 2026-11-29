/** Aturan Unique Weapon. */
import { STAR_CAP, WP_BONUS } from '../data/upgrade.js';
import { Char } from './karakter.js';

/* --- Talent (Unique Weapon): sistem upgrade sama seperti tab Status; nilai Prism terkumpul jadi progres, sisa nilai disimpan --- */

function wNeed(l) {
  return 4 * l;
}
function wCoin(l) {
  return 1500 + 500 * l;
}
function wExp() {
  return Char.prog().uniqueWeaponExp || 0;
}
function wCap() {
  var n = Char.prog().uniqueWeaponStars;
  return n ? STAR_CAP[n - 1] : 0;
}
function wCapMsg() {
  var n = Char.prog().uniqueWeaponStars;
  return n >= 3 ? 'Level sudah maksimum' : 'Batas Lv. ' + wCap() + ' tercapai - buka Star ' + (n + 1) + ' dulu';
}
function wRem() {
  var p = Char.prog(),
    t = -wExp();
  for (var l = p.uniqueWeaponLevel; l < wCap(); l++) t += wNeed(l);
  return t;
}
function wSim(t) {
  var p = Char.prog(),
    cap = wCap(),
    l = p.uniqueWeaponLevel,
    e = wExp() + t,
    coin = 0;
  while (l < cap && e >= wNeed(l)) {
    e -= wNeed(l);
    coin += wCoin(l);
    l++;
  }
  if (l >= cap) e = 0;
  return { l: l, e: e, coin: coin };
}
function wBonusOf(r) {
  var p = Char.prog();
  if (!p.uniqueWeaponUnlocked || p.uniqueWeaponLevel < 1) return 0;
  return Math.round((r.base + (p.uniqueWeaponLevel - 1) * r.g) * 100) / 100;
}
function wBonus(i) {
  for (var k = 0; k < WP_BONUS.length; k++) if (WP_BONUS[k].i === i) return wBonusOf(WP_BONUS[k]);
  return 0;
}

export { wBonus, wBonusOf, wCap, wCapMsg, wCoin, wExp, wNeed, wRem, wSim };
