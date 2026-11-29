/** Aturan level dan ascension karakter. */
import { UPC } from '../data/upgrade.js';
import { Char } from './karakter.js';

function upNeed(l) {
  return 100 + 50 * (l - 1);
}
function upCap() {
  return UPC.caps[Char.prog().ascensionStage];
}
function upRem() {
  var p = Char.prog(),
    t = -p.currentExp;
  for (var l = p.level; l < upCap(); l++) t += upNeed(l);
  return t;
}
function chExp(x) {
  var p = Char.prog(),
    cap = upCap();
  p.currentExp += x;
  while (p.level < cap && p.currentExp >= upNeed(p.level)) {
    p.currentExp -= upNeed(p.level);
    p.level++;
  }
  if (p.level >= cap) p.currentExp = 0;
}
function ascOn() {
  var p = Char.prog();
  return p.level >= upCap() && p.ascensionStage < UPC.asc.length;
}
function ascNeed() {
  return UPC.asc[Char.prog().ascensionStage][0];
}
function ascCoin() {
  return UPC.asc[Char.prog().ascensionStage][1];
}

export { ascCoin, ascNeed, ascOn, chExp, upCap, upNeed, upRem };
