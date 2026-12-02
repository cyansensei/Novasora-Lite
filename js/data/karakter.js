/** Karakter yang bisa dipasang di Formation.
    Selain Nia, stat tetap (urutan sama dengan NIA_ST), tanpa level, weapon, dan skill.
    Stat Vex, Rakha, Lyra, Bram, dan Selene diambil dari nilai dasar di file datanya masing-masing. */
import { BRAM_DEF } from './bram.js';
import { LYRA_DEF } from './lyra.js';
import { RAKHA_DEF } from './rakha.js';
import { SELENE_DEF } from './selene.js';
import { VEX_DEF } from './vex.js';

var KARAKTER = [
  { id: 'nia', nama: 'Nia', warna: '#3f8fd8' },
  { id: 'vex', nama: 'Vex', warna: '#5b4a8a', elemen: 'Dark', peran: 'Assassin', stat: VEX_DEF.base },
  { id: 'rakha', nama: 'Rakha', warna: '#e0603a', elemen: 'Fire', peran: 'Fighter', stat: RAKHA_DEF.base },
  { id: 'lyra', nama: 'Lyra', warna: '#3fb894', elemen: 'Wind', peran: 'Marksman', stat: LYRA_DEF.base },
  { id: 'bram', nama: 'Bram', warna: '#9a7a48', elemen: 'Earth', peran: 'Tank', stat: BRAM_DEF.base },
  { id: 'selene', nama: 'Selene', warna: '#d9b63c', elemen: 'Light', peran: 'Support', stat: SELENE_DEF.base },
];

export { KARAKTER };
