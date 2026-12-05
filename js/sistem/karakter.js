/** Char: satu-satunya pintu ke data karakter. */
import { KARAKTER } from '../data/karakter.js';
import { DATA } from '../inti/simpanan.js';

/* ===== Char: satu-satunya pintu ke data karakter (DATA.chars, DATA.prog, DATA.formSel) =====
     Fitur lain (Skill, Talent, Weapon, Equipment, halaman Char) hanya memakai fungsi di sini.
     DATA.player (akun pemain) bukan bagian dari Char dan tidak diubah.
       Char.prog(id)      catatan progres karakter id (level, EXP, ascension, skill, weapon); id kosong = 'nia'; dibuat & dirapikan kalau belum ada
       Char.data(id)      data karakter id {def, sk, skBase, tl, pas, st} (disusun di data/karakter.js); id kosong = 'nia'
       Char.semua()       daftar karakter koleksi {id, name, lv, color, weapon}
       Char.info(id)      karakter yang bisa dipasang di Formation {id, nama, warna, stat?}, atau null
       Char.aktif()       id karakter yang sedang dibuka di halaman detail (awal 'nia'); Char.setAktif(id) mengubahnya
       Char.dataAktif()   Char.data(Char.aktif())
       Char.senjata(id)   nama Unique Weapon ('Unique Weapon' bila belum diberi nama di data karakter)
       Char.nama(id)      nama karakter dari id (id tak dikenal dikembalikan apa adanya)
       Char.formAktif()   nomor form tim yang dipilih (0-3)
       Char.setForm(n)    pilih form tim
       Char.piringan(i)   karakter di piringan i pada form aktif (null = kosong)
       Char.pasangKe(i,id) pasang karakter ke piringan i (satu karakter satu piringan per form)
       Char.lepasDari(i)  kosongkan piringan i pada form aktif
     Penyimpanan progres tetap lewat saveGame() di pemanggil. */

var aktifId = 'nia';

var Char = {
  prog: function (id) {
    var p = DATA.prog[id || 'nia'];
    if (!p)
      p = DATA.prog[id || 'nia'] = {
        level: 1,
        currentExp: 0,
        ascensionStage: 0,
        skill1Level: 1,
        skill2Level: 1,
        ultimateLevel: 1,
        passiveLevel: 1,
        uniqueWeaponUnlocked: false,
        uniqueWeaponLevel: 0,
        uniqueWeaponExp: 0,
        uniqueWeaponStars: 0,
      };
    if (p.uniqueWeaponStars == null)
      p.uniqueWeaponStars = p.uniqueWeaponUnlocked
        ? p.uniqueWeaponLevel > 40
          ? 3
          : p.uniqueWeaponLevel > 30
            ? 2
            : 1
        : 0;
    return p;
  },
  data: function (id) {
    var k = Char.info(id || 'nia');
    return k && k.data;
  },
  aktif: function () {
    return aktifId;
  },
  setAktif: function (id) {
    if (Char.info(id)) aktifId = id;
  },
  dataAktif: function () {
    return Char.data(aktifId);
  },
  senjata: function (id) {
    var d = Char.data(id || aktifId);
    return (d && d.tampilan.senjata) || 'Unique Weapon';
  },
  semua: function () {
    return DATA.chars || [];
  },
  info: function (c) {
    return (
      KARAKTER.find(function (x) {
        return x.id === c;
      }) || null
    );
  },
  nama: function (c) {
    var k = Char.info(c);
    if (k) return k.nama;
    var n = c;
    Char.semua().forEach(function (x) {
      if (String(x.id) === String(c)) n = x.name;
    });
    return n;
  },
  formAktif: function () {
    return DATA.formSel;
  },
  setForm: function (n) {
    DATA.formSel = n;
  },
  /* karakter yang dipasang di piringan i (0-2) pada form aktif; null = kosong */
  piringan: function (i) {
    var a = DATA.pir && DATA.pir[DATA.formSel];
    var id = a && a[i];
    return Char.info(id) ? id : null;
  },
  /* pasang karakter ke piringan i; satu karakter hanya boleh di satu piringan per form */
  pasangKe: function (i, id) {
    if (!DATA.pir) DATA.pir = {};
    var a = DATA.pir[DATA.formSel] || (DATA.pir[DATA.formSel] = [null, null, null]);
    for (var j = 0; j < 3; j++) if (a[j] === id) a[j] = null;
    a[i] = id;
  },
  lepasDari: function (i) {
    var a = DATA.pir && DATA.pir[DATA.formSel];
    if (a) a[i] = null;
  },
};

export { Char };
