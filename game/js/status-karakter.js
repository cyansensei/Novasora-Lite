/** Catatan tempur tiap karakter yang ikut ke medan, disimpan per id karakter.
    Semua yang berubah selama bertarung dan milik satu karakter ditaruh di sini, bukan di variabel modul. */

var EMAX = 5, EREGEN = 0.5;
var catatan = {}; /* id -> catatan */

function buat(a) {
  var hp = a && a.stat.HP > 0 ? a.stat.HP : 1, mp = a && a.stat.MP > 0 ? a.stat.MP : 0;
  return {
    id: a ? a.id : null,
    stat: a ? a.stat : null,
    level: a ? a.level : null /* level ultimate, skill1, skill2, pasif */,
    hp: hp, hpMax: hp,
    mp: mp, mpMax: mp,
    energy: EMAX, elocked: false, dashCd: 0,
    skillCd: { 1: 0, 2: 0 } /* diisi saat skill dibuat */,
    ulti: 0 /* muatan ultimate */,
    pasif: {} /* tanda / tumpukan khusus pasif karakter */,
  };
}
/* dipakai bila piringan aktif kosong */
var cadangan = buat(null);

function statusDari(a) {
  if (!a) return cadangan;
  if (!catatan[a.id]) catatan[a.id] = buat(a);
  return catatan[a.id];
}
/* pengisian berjalan untuk semua karakter, termasuk yang sedang tidak dikendalikan */
/* HP_REGEN dan MP_REGEN = poin per detik; yang tumbang tidak pulih.
   Hasilnya true bila angka HP/MP yang tampil berubah. */
function isiUlang(dt) {
  var berubah = false;
  Object.keys(catatan).map(function (id) { return catatan[id]; }).concat(cadangan).forEach(function (s) {
    s.dashCd = Math.max(0, s.dashCd - dt);
    s.skillCd[1] = Math.max(0, s.skillCd[1] - dt);
    s.skillCd[2] = Math.max(0, s.skillCd[2] - dt);
    s.energy = Math.min(EMAX, s.energy + EREGEN * dt);
    if (s.elocked && s.energy >= EMAX) s.elocked = false;
    if (!s.stat || s.hp <= 0) return;
    var hp = Math.round(s.hp), mp = Math.round(s.mp);
    s.hp = Math.min(s.hpMax, s.hp + (s.stat.HP_REGEN || 0) * dt);
    s.mp = Math.min(s.mpMax, s.mp + (s.stat.MP_REGEN || 0) * dt);
    if (Math.round(s.hp) !== hp || Math.round(s.mp) !== mp) berubah = true;
  });
  return berubah;
}

export { EMAX, isiUlang, statusDari };
