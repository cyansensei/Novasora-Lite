/** Char: satu-satunya pintu ke data karakter. */
import { DATA } from '../inti/simpanan.js';

/* ===== Char: satu-satunya pintu ke data karakter (DATA.chars, DATA.prog, DATA.formSel) =====
     Fitur lain (Skill, Talent, Weapon, Equipment, halaman Char) hanya memakai fungsi di sini.
     DATA.player (akun pemain) bukan bagian dari Char dan tidak diubah.
       Char.prog()        catatan progres Nia (level, EXP, ascension, skill, weapon); dibuat & dirapikan kalau belum ada
       Char.semua()       daftar karakter koleksi {id, name, lv, color, weapon}
       Char.nama(id)      nama karakter dari id ('nia' = Nia; id tak dikenal dikembalikan apa adanya)
       Char.formAktif()   nomor form tim yang dipilih (0-3)
       Char.setForm(n)    pilih form tim
       Char.piringan(i)   karakter di piringan i pada form aktif (null = kosong)
       Char.pasangKe(i,id) pasang karakter ke piringan i (satu karakter satu piringan per form)
     Penyimpanan progres tetap lewat saveGame() di pemanggil. */

var Char = {
  prog: function () {
    var p = DATA.prog.nia;
    if (!p)
      p = DATA.prog.nia = {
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
  semua: function () {
    return DATA.chars || [];
  },
  nama: function (c) {
    if (c === 'nia') return 'Nia';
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
    return (a && a[i]) || null;
  },
  /* pasang karakter ke piringan i; satu karakter hanya boleh di satu piringan per form */
  pasangKe: function (i, id) {
    if (!DATA.pir) DATA.pir = {};
    var a = DATA.pir[DATA.formSel] || (DATA.pir[DATA.formSel] = [null, null, null]);
    for (var j = 0; j < 3; j++) if (a[j] === id) a[j] = null;
    a[i] = id;
  },
};

export { Char };
