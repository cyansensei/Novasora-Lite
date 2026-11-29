/** Inv: satu-satunya pintu ke stok item. */
import { IV_MAP } from '../data/item.js';
import { DATA } from '../inti/simpanan.js';

/* ===== Inv: satu-satunya pintu ke stok item (DATA.inv) =====
     Fitur lain (Char, Skill, Equipment, Inventory) hanya memakai fungsi di sini,
     tidak membaca/menulis DATA.inv langsung. Tampilan dan aturan game tidak berubah.
       Inv.jml(id)            jumlah stok (0 kalau belum ada)
       Inv.ada(id, n)         true kalau stok >= n (n bawaan 1)
       Inv.tambah(id, n)      tambah stok
       Inv.kurangi(id, n)     kurangi stok (tanpa batas bawah, sama seperti sebelumnya)
       Inv.kurangiAman(id, n) kurangi stok, tidak lebih rendah dari 0
       Inv.info(id)           data item: name, g (grade), ic (ikon), dst. (dari IV_MAP)
     Penyimpanan progres tetap lewat saveGame() di pemanggil. */

var Inv = {
  jml: function (id) {
    return DATA.inv[id] || 0;
  },
  ada: function (id, n) {
    return Inv.jml(id) >= (n === undefined ? 1 : n);
  },
  tambah: function (id, n) {
    DATA.inv[id] = Inv.jml(id) + n;
  },
  kurangi: function (id, n) {
    DATA.inv[id] -= n;
  },
  kurangiAman: function (id, n) {
    DATA.inv[id] = Math.max(0, Inv.jml(id) - n);
  },
  info: function (id) {
    return IV_MAP[id];
  },
};

export { Inv };
