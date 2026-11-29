/** EXP akun pemain: kurva level dan pembagian EXP task harian. */
import { DATA } from '../inti/simpanan.js';

/* ===== SISTEM EXP =====
     Kurva level : level 1->2 = 400 EXP (bonus awal), level l->l+1 = 800 + 10*l EXP, maksimum level 90.
     EXP harian  : task harian berbagi kuota EXP per hari. Tiap item dapat EXP minimum,
                   sisa kuota dibagi menurut bobot kesulitan (ringan 1, sedang 2, berat 3).
                   EXP diberikan proporsional dengan progres (+1 = sebagian EXP).            */

var LV_MAX = 90,
  XP_BASE = 375,
  XP_EXTRA = 25,
  XP_FREE = 6,
  XP_MIN = 10;
var DIFF = { 1: 'Ringan', 2: 'Sedang', 3: 'Berat' };
function lvMax(l) {
  return l <= 1 ? 400 : 800 + 10 * l;
}
function dailyItems() {
  return DATA.tasks.daily;
}
function dailyBudget(n) {
  return XP_BASE + XP_EXTRA * Math.max(0, n - XP_FREE);
}
function wOf(it) {
  return it.w >= 1 && it.w <= 3 ? it.w : 2;
}
function shareExp(w, n, sumW) {
  var rem = Math.max(0, dailyBudget(n) - n * XP_MIN);
  return Math.round(XP_MIN + (rem * w) / (sumW || 1));
}
function expOf(it) {
  var L = dailyItems(),
    sw = 0;
  L.forEach(function (x) {
    sw += wOf(x);
  });
  return shareExp(wOf(it), L.length || 1, sw);
}
function addExp(x) {
  var p = DATA.player,
    up = false;
  p.exp += x;
  while (p.level < LV_MAX && p.exp >= lvMax(p.level)) {
    p.exp -= lvMax(p.level);
    p.level++;
    up = true;
  }
  if (p.level >= LV_MAX) p.exp = 0;
  return up;
}

export { DIFF, LV_MAX, addExp, dailyBudget, dailyItems, expOf, lvMax, wOf };
