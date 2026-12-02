/** Karakter yang bisa dipasang di Formation.
    Selain Nia, stat tetap (urutan sama dengan NIA_ST), tanpa level, weapon, dan skill.
    Stat Vex, Rakha, Lyra, Bram, dan Selene diambil dari nilai dasar di file datanya masing-masing. */
import { CHDEF as BRAM_CHDEF } from './bram.js';
import { CHDEF as LYRA_CHDEF } from './lyra.js';
import { CHDEF as RAKHA_CHDEF } from './rakha.js';
import { CHDEF as SELENE_CHDEF } from './selene.js';
import { CHDEF as VEX_CHDEF } from './vex.js';

var KARAKTER = [
  { id: 'nia', nama: 'Nia', warna: '#3f8fd8' },
  { id: 'vex', nama: 'Vex', warna: '#5b4a8a', elemen: 'Dark', peran: 'Assassin', stat: VEX_CHDEF.vex.base },
  { id: 'rakha', nama: 'Rakha', warna: '#e0603a', elemen: 'Fire', peran: 'Fighter', stat: RAKHA_CHDEF.rakha.base },
  { id: 'lyra', nama: 'Lyra', warna: '#3fb894', elemen: 'Wind', peran: 'Marksman', stat: LYRA_CHDEF.lyra.base },
  { id: 'bram', nama: 'Bram', warna: '#9a7a48', elemen: 'Earth', peran: 'Tank', stat: BRAM_CHDEF.bram.base },
  { id: 'selene', nama: 'Selene', warna: '#d9b63c', elemen: 'Light', peran: 'Support', stat: SELENE_CHDEF.selene.base },
];

export { KARAKTER };
