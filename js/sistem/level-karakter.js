/** Aturan level dan ascension karakter. */
import { UPC } from '../data/upgrade.js';
import { Char } from './karakter.js';

function upNeed(l) {
  return 100 + 50 * (l - 1);
}
function upCap(id) {
  return UPC.caps[Char.prog(id).ascensionStage];
}
function upRem(id) {
  var p = Char.prog(id),
    t = -p.currentExp;
  for (var l = p.level; l < upCap(id); l++) t += upNeed(l);
  return t;
}
function chExp(x, id) {
  var p = Char.prog(id),
    cap = upCap(id);
  p.currentExp += x;
  while (p.level < cap && p.currentExp >= upNeed(p.level)) {
    p.currentExp -= upNeed(p.level);
    p.level++;
  }
  if (p.level >= cap) p.currentExp = 0;
}
function ascOn(id) {
  var p = Char.prog(id);
  return p.level >= upCap(id) && p.ascensionStage < UPC.asc.length;
}
function ascNeed(id) {
  return UPC.asc[Char.prog(id).ascensionStage][0];
}
function ascCoin(id) {
  return UPC.asc[Char.prog(id).ascensionStage][1];
}

export { ascCoin, ascNeed, ascOn, chExp, upCap, upNeed, upRem };
