/** Karakter yang bisa dipasang di Formation.
    Tiap karakter punya `data` {def, sk, skBase, tl, pas, st} (format sama dengan nia.js); `stat` = stat dasar Lv.1.
    Id lama (vex, rakha, lyra, bram, selene) dipertahankan agar simpanan aman. Stat selain Nia diambil dari nilai dasar di file datanya masing-masing. */
import { CHDEF as NIA_CHDEF, NIA_PAS, NIA_SK, NIA_ST, NIA_TL, SK_BASE as NIA_SK_BASE } from './nia.js';
import { CHDEF as BRAM_CHDEF, BRAM_PAS, BRAM_SK, BRAM_SK_BASE, BRAM_ST, BRAM_TL } from './bram.js';
import { CHDEF as LYRA_CHDEF, LYRA_PAS, LYRA_SK, LYRA_SK_BASE, LYRA_ST, LYRA_TL } from './lyra.js';
import { CHDEF as RAKHA_CHDEF, RAKHA_PAS, RAKHA_SK, RAKHA_SK_BASE, RAKHA_ST, RAKHA_TL } from './rakha.js';
import { CHDEF as SELENE_CHDEF, SELENE_PAS, SELENE_SK, SELENE_SK_BASE, SELENE_ST, SELENE_TL } from './selene.js';
import { CHDEF as VEX_CHDEF, VEX_PAS, VEX_SK, VEX_SK_BASE, VEX_ST, VEX_TL } from './vex.js';

var KARAKTER = [
  {
    id: 'nia',
    nama: 'Nia',
    warna: '#3f8fd8',
    data: { def: NIA_CHDEF.nia, sk: NIA_SK, skBase: NIA_SK_BASE, tl: NIA_TL, pas: NIA_PAS, st: NIA_ST },
  },
  {
    id: 'vex',
    nama: 'Cyan',
    warna: '#5b4a8a',
    elemen: 'Physical',
    peran: 'Assassin',
    stat: VEX_CHDEF.vex.base,
    data: { def: VEX_CHDEF.vex, sk: VEX_SK, skBase: VEX_SK_BASE, tl: VEX_TL, pas: VEX_PAS, st: VEX_ST },
  },
  {
    id: 'rakha',
    nama: 'Raven',
    warna: '#e0603a',
    elemen: 'Fire',
    peran: 'Fighter',
    stat: RAKHA_CHDEF.rakha.base,
    data: { def: RAKHA_CHDEF.rakha, sk: RAKHA_SK, skBase: RAKHA_SK_BASE, tl: RAKHA_TL, pas: RAKHA_PAS, st: RAKHA_ST },
  },
  {
    id: 'lyra',
    nama: 'Nyra',
    warna: '#3fb894',
    elemen: 'Wind',
    peran: 'Marksman',
    stat: LYRA_CHDEF.lyra.base,
    data: { def: LYRA_CHDEF.lyra, sk: LYRA_SK, skBase: LYRA_SK_BASE, tl: LYRA_TL, pas: LYRA_PAS, st: LYRA_ST },
  },
  {
    id: 'bram',
    nama: 'Garrick',
    warna: '#9a7a48',
    elemen: 'Earth',
    peran: 'Tank',
    stat: BRAM_CHDEF.bram.base,
    data: { def: BRAM_CHDEF.bram, sk: BRAM_SK, skBase: BRAM_SK_BASE, tl: BRAM_TL, pas: BRAM_PAS, st: BRAM_ST },
  },
  {
    id: 'selene',
    nama: 'Elysia',
    warna: '#d9b63c',
    elemen: 'Light',
    peran: 'Support',
    stat: SELENE_CHDEF.selene.base,
    data: { def: SELENE_CHDEF.selene, sk: SELENE_SK, skBase: SELENE_SK_BASE, tl: SELENE_TL, pas: SELENE_PAS, st: SELENE_ST },
  },
];

export { KARAKTER };
