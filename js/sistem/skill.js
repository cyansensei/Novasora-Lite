/** Rumus dan teks skill. */
import { NIA_TL, SK_BASE } from '../data/nia.js';
import { Char } from './karakter.js';

function sk1(x) {
  return String(Math.round(x * 10) / 10).replace('.', ',');
}
function skDmg(i, lv) {
  var b = SK_BASE[i];
  return b.dmg * (1 + (lv - 1) / (b.max - 1));
}
function skCd(i, lv) {
  var b = SK_BASE[i];
  return b.cd * (1 - (0.2 * (lv - 1)) / (b.max - 1));
}
function paPct(lv) {
  return 3 + (lv - 1) * 0.5;
}
function paMax() {
  return Char.prog().uniqueWeaponStars >= 2 ? 6 : 5;
}
function pvn(cur, nxt, suf) {
  return sk1(cur) + suf + (nxt == null ? '' : '<span class="pvg"> &gt; ' + sk1(nxt) + suf + '</span>');
}
function pvc(cur, nxt) {
  return sk1(cur) + (nxt == null ? '' : '<span class="pvg"> &gt; ' + sk1(nxt) + '</span>') + ' detik';
}
function skTxt(i, lv, pv) {
  /* pv = true: tampilkan nilai level berikutnya (hijau) tepat di samping angkanya */
  var n = pv && lv < SK_BASE[i].max ? lv + 1 : 0,
    D = pvn(skDmg(i, lv), n ? skDmg(i, n) : null, '%');
  if (i === 0) return 'Pusaran air besar menghantam semua musuh. DMG ' + D + ' MATK dan +2 Aqua Mark. Butuh 100 MP.';
  var C = pvc(skCd(i, lv), n ? skCd(i, n) : null);
  if (i === 1)
    return 'Menembakkan tombak air ke 3 musuh terdekat. DMG ' + D + ' MATK dan +1 Aqua Mark. Cooldown ' + C + '.';
  return (
    'Gelombang air mengenai semua musuh. DMG ' +
    D +
    ' MATK, +1 Aqua Mark, Slow 20% selama 2 detik, dan knockback ringan. Cooldown ' +
    C +
    '.'
  );
}
function paTxt(lv, pv) {
  return (
    'Pasif: Skill memberi +1 Aqua Mark (Ultimate +2) ke tiap musuh yang terkena, maks ' +
    paMax() +
    ' Mark. Tiap Mark menambah ' +
    pvn(paPct(lv), pv && lv < 5 ? paPct(lv + 1) : null, '%') +
    ' damage Nia ke musuh itu selama 5 detik. Basic Attack tidak memberi Mark.'
  );
}
/* bonus persen Talent (Star 1 +5%, Star 2 +5% = total +10%) dihitung dari MATK dasar pada level saat ini (tanpa equipment & Unique Weapon) */

function talMatk(v0) {
  return v0 * 0.05 * Math.min(Char.prog().uniqueWeaponStars, 2);
}
function talTxt(i) {
  if (i === 1)
    return (
      'Batas Aqua Mark naik dari 5 menjadi 6 dan MATK +5%. Dengan 6 Mark, damage Nia hingga +' +
      sk1(6 * paPct(Char.prog().passiveLevel)) +
      '% ke musuh itu.'
    );
  return NIA_TL[i].t;
}
var SK_KEY = ['ultimateLevel', 'skill1Level', 'skill2Level'];
function ndSkLv(i) {
  return Char.prog()[SK_KEY[i]];
}

export { SK_KEY, ndSkLv, paTxt, skTxt, talMatk, talTxt };
