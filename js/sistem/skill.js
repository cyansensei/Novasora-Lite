/** Rumus dan teks skill. */
import { UPC } from '../data/upgrade.js';
import { Char } from './karakter.js';

function sk1(x) {
  return String(Math.round(x * 10) / 10).replace('.', ',');
}
var SKALA = { d: 2, b: 2, s: 1.5, r: 1.5 }; /* pengali di level maks (linear dari Lv.1) */
function skNilai(v, jenis, lv, max) {
  return v * (1 + ((SKALA[jenis] - 1) * (lv - 1)) / (max - 1));
}
function skCd(i, lv, id) {
  var b = Char.data(id).skBase[i];
  return b.cd * (1 - (0.2 * (lv - 1)) / (b.max - 1));
}
function pvn(cur, nxt, suf) {
  return sk1(cur) + suf + (nxt == null ? '' : '<span class="pvg"> &gt; ' + sk1(nxt) + suf + '</span>');
}
function pvc(cur, nxt) {
  return sk1(cur) + (nxt == null ? '' : '<span class="pvg"> &gt; ' + sk1(nxt) + '</span>') + ' detik';
}
/* pv = true: tampilkan nilai level berikutnya (hijau) tepat di samping angkanya */
function skTxt(i, lv, pv, id) {
  var d = Char.data(id),
    s = d.sk[i],
    b = d.skBase[i],
    n = pv && lv < b.max ? lv + 1 : 0,
    t = s.t.replace(/\{([dbsr])([\d.]+)\}/g, function (m, j, v) {
      return pvn(skNilai(+v, j, lv, b.max), n ? skNilai(+v, j, n, b.max) : null, '');
    });
  if (!i) return t + ' Memakai 100% energi Ulti.';
  return (
    t +
    ' Cooldown ' +
    pvc(skCd(i, lv, id), n ? skCd(i, n, id) : null) +
    '. Biaya ' +
    s.mp +
    ' MP, energi Ulti +' +
    s.en +
    '%.'
  );
}
/* Pasif tanpa `skala` tampil apa adanya. Yang punya `skala` (Nia) angkanya ikut level pasif dan Star. */
function paPct(skala, lv) {
  return skala.pct + (lv - 1) * skala.naik;
}
function paMark(skala, id) {
  return Char.prog(id).uniqueWeaponStars >= 2 ? skala.markStar2 : skala.mark;
}
function paTxt(lv, pv, id) {
  var pas = Char.data(id).pas,
    s = pas.skala;
  if (!s) return pas.t;
  var next = pv && lv < UPC.pas.max ? paPct(s, lv + 1) : null;
  return pas.t.replace('{mark}', paMark(s, id)).replace('{pct}%', pvn(paPct(s, lv), next, '%'));
}
function talTxt(i, id) {
  var d = Char.data(id),
    t = d.tl[i].t,
    s = d.pas.skala;
  return s ? t.replace('{total}', sk1(s.markStar2 * paPct(s, Char.prog(id).passiveLevel))) : t;
}
var SK_KEY = ['ultimateLevel', 'skill1Level', 'skill2Level'];
function ndSkLv(i, id) {
  return Char.prog(id)[SK_KEY[i]];
}

export { SK_KEY, ndSkLv, paTxt, skTxt, talTxt };
