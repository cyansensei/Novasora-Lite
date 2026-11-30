/** Eq: satu-satunya pintu ke data equipment, plus hitungan statnya. */
import { EQ_DEF, EQ_ORDER } from '../data/equipment.js';
import { EQC_ID, EQC_KEYS } from '../data/nia.js';
import { DATA } from '../inti/simpanan.js';

function eqStat(inst, key) {
  var def = EQ_DEF[inst.id],
    b = def.base_stats[key] || 0,
    g = def.growth_per_level[key] || 0;
  return Math.round((b + g * (inst.lv - 1)) * 100) / 100;
} /* base + growth x (level - 1); dipakai nanti di tab Eq */
/* ===== Eq: satu-satunya pintu ke data equipment (DATA.eq = daftar instance, DATA.eqSlots = slot per karakter) =====
     Fitur lain (Char, Inventory, halaman Equipment) hanya memakai fungsi di sini.
     Definisi statis (EQ_DEF, EQ_ORDER) dan hitungan stat (eqStat) tetap fungsi biasa.
       Eq.semua()              daftar semua instance equipment {uid, id, lv, xp}
       Eq.cari(uid)            instance dengan uid itu, atau null
       Eq.urut()               salinan daftar, urut kategori > grade > urutan > level (untuk tab Inventory & halaman Equipment)
       Eq.slot(char)           array 3 slot milik karakter (uid atau null); dibuat kalau belum ada
       Eq.pemilik(uid)         {c, i} karakter & slot yang memakai uid itu, atau null
       Eq.pasang(char, i, uid) pakai uid di slot i; kalau sedang dipakai di slot lain, dilepas dulu
       Eq.lepas(char, i)       kosongkan slot i
       Eq.setLv(inst, lv, xp)  simpan hasil upgrade
     Penyimpanan progres tetap lewat saveGame() di pemanggil. */

var Eq = {
  semua: function () {
    return DATA.eq || [];
  },
  cari: function (uid) {
    var r = null;
    Eq.semua().forEach(function (e) {
      if (e.uid === uid) r = e;
    });
    return r;
  },
  urut: function () {
    var cs = ['Weapon', 'Armor', 'Accessory'];
    return Eq.semua()
      .slice()
      .sort(function (a, b) {
        var da = EQ_DEF[a.id],
          db = EQ_DEF[b.id];
        return (
          cs.indexOf(da.category) - cs.indexOf(db.category) ||
          da.grade - db.grade ||
          EQ_ORDER.indexOf(a.id) - EQ_ORDER.indexOf(b.id) ||
          a.lv - b.lv ||
          (a.uid < b.uid ? -1 : 1)
        );
      });
  },
  slot: function (c) {
    var a = DATA.eqSlots[c];
    if (!Array.isArray(a)) a = DATA.eqSlots[c] = [null, null, null];
    return a;
  },
  pemilik: function (uid) {
    var r = null;
    Object.keys(DATA.eqSlots).forEach(function (c) {
      Eq.slot(c).forEach(function (x, i) {
        if (x === uid) r = { c: c, i: i };
      });
    });
    return r;
  },
  pasang: function (c, i, uid) {
    var o = Eq.pemilik(uid);
    if (o) Eq.slot(o.c)[o.i] = null;
    Eq.slot(c)[i] = uid;
  },
  lepas: function (c, i) {
    Eq.slot(c)[i] = null;
  },
  setLv: function (inst, lv, xp) {
    inst.lv = lv;
    inst.xp = xp;
  },
};
/* jumlah stat ke-i dari equipment yang dipakai karakter (bawaan: Nia) */
function eqcBonus(i, c) {
  var k = EQC_KEYS[i],
    v = 0;
  Eq.slot(c || EQC_ID).forEach(function (u) {
    var it = u && Eq.cari(u);
    if (it) v += eqStat(it, k);
  });
  return Math.round(v * 100) / 100;
}

export { Eq, eqStat, eqcBonus };
