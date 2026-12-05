/** Rumus dan teks skill. */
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
/* Pasif: satu-satunya bagian yang berbeda tiap karakter. Selain Nia, teks apa adanya (skala level pasif belum ditentukan). */
function paTxt(lv, pv, id) {
  if (id && id !== 'nia') return Char.data(id).pas.t;
  return (
    'Pasif: Skill memberi Aqua Mark ke tiap musuh yang terkena, maks ' +
    paMax() +
    ' Mark. Tiap Mark menambah ' +
    pvn(paPct(lv), pv && lv < 5 ? paPct(lv + 1) : null, '%') +
    ' damage Nia ke musuh itu selama 5 detik. Basic Attack tidak memberi Mark.'
  );
}
function talTxt(i, id) {
  if ((!id || id === 'nia') && i === 1)
    return (
      'Batas Aqua Mark naik dari 5 menjadi 6. Dengan 6 Mark, damage Nia +' +
      sk1(6 * paPct(Char.prog().passiveLevel)) +
      '% ke musuh itu.'
    );
  return Char.data(id).tl[i].t;
}
var SK_KEY = ['ultimateLevel', 'skill1Level', 'skill2Level'];
function ndSkLv(i, id) {
  return Char.prog(id)[SK_KEY[i]];
}

export { SK_KEY, ndSkLv, paTxt, skTxt, talTxt };
