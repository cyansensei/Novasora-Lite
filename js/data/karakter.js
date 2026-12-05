/** Karakter yang bisa dipasang di Formation. Data tiap karakter ada di file bernama sama.
    id dipakai di simpanan, jadi jangan diubah.

    Cara mengedit file karakter:
    - tampilan (opsional): ikon, warna, judul, dan senjata khusus. Lihat contoh di nia.js.
    - Teks skill: {d..} damage 2x, {b..} buff/heal/shield 2x, {s..} debuff 1,5x, {r..} durasi 1,5x di level maks.
    - cd (detik, turun 20% di level maks), mp (biaya), en (energi Ulti %). Ulti tidak punya ketiganya.
    - bonusStar1: persen = % dari stat dasar; tambah = angka langsung;
      atkBonus = % pengali ATK equipment + Unique Weapon. Efek bersyarat cukup ditulis di teks. */
import { NIA } from './nia.js';
import { CYAN } from './cyan.js';
import { RAVEN } from './raven.js';
import { NYRA } from './nyra.js';
import { GARRICK } from './garrick.js';
import { ELYSIA } from './elysia.js';
import { EQC_KEYS, STAT_NAMA, STAT_UNIT } from './stat.js';

/* ubah isi file karakter ke bentuk {def, sk, skBase, tl, pas, st} yang dipakai game */
function susun(c) {
  var base = EQC_KEYS.map(function (k) {
    return c.stat[k];
  });
  return {
    def: {
      aff: c.aff,
      base: base,
      unit: STAT_UNIT,
      growth: EQC_KEYS.map(function (k) {
        return c.growth[k] || 0;
      }),
    },
    sk: c.skill,
    skBase: c.skill,
    tl: c.talent,
    pas: c.pasif,
    st: STAT_NAMA.map(function (n, i) {
      return [n, base[i] + (STAT_UNIT[i] || '')];
    }),
    bonusStar1: c.bonusStar1,
    tampilan: c.tampilan || {},
  };
}

var KARAKTER = [
  { id: 'nia', nama: 'Nia', warna: '#3f8fd8', elemen: 'Water', peran: 'Mage', data: susun(NIA) },
  { id: 'vex', nama: 'Cyan', warna: '#5b4a8a', elemen: 'Physical', peran: 'Assassin', data: susun(CYAN) },
  { id: 'rakha', nama: 'Raven', warna: '#e0603a', elemen: 'Fire', peran: 'Fighter', data: susun(RAVEN) },
  { id: 'lyra', nama: 'Nyra', warna: '#3fb894', elemen: 'Wind', peran: 'Marksman', data: susun(NYRA) },
  { id: 'bram', nama: 'Garrick', warna: '#9a7a48', elemen: 'Earth', peran: 'Tank', data: susun(GARRICK) },
  { id: 'selene', nama: 'Elysia', warna: '#d9b63c', elemen: 'Light', peran: 'Support', data: susun(ELYSIA) },
];

export { KARAKTER };
