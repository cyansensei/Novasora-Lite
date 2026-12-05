/** Nyra (id simpanan: lyra, jangan diubah).
    Urutan: stat, skill, pasif, talent. Cara mengedit ada di karakter.js. */
var NYRA = {
  aff: 'WIN', /* awalan bahan upgrade */
  /* stat Lv.1 */
  stat: {
    HP: 750,
    MP: 80,
    ATK: 145,
    DEF: 40,
    CRT_DMG: 65,
    CRT_RATE: 14,
    SPD: 110,
    ATK_SPD: 100,
    MP_REGEN: 2,
    HEALING: 10,
    CDR: 0,
    HP_REGEN: 0,
    LIFESTEAL: 0,
  },
  /* kenaikan per level (HP, ATK, DEF memakai kurva, tidak ditulis di sini) */
  growth: { CRT_DMG: 0.3, CRT_RATE: 0.1, SPD: 0.5 },
  skill: [
    {
      k: 'U',
      n: 'Wind Volley',
      t: 'Basic attack menjadi tiga anak panah (dihitung satu hit), ATK SPD +{b40}% dan Crit Rate +{b20}% selama {r7} detik. Tiap panah {d75}% ATK (total {d225}% ATK per serangan).',
      max: 5,
    },
    {
      k: '1',
      n: 'Gale Arrow',
      t: 'Menembakkan anak panah lurus dengan damage {d300}% ATK.',
      cd: 5, mp: 7, en: 6, max: 10,
    },
    {
      k: '2',
      n: 'Arrow Rain',
      t: 'Hujan panah pada area yang ditentukan: {d480}% ATK dan slow {s20}% selama {r3} detik.',
      cd: 12, mp: 16, en: 14, max: 10,
    },
  ],
  pasif: {
    n: 'Arrow Rhythm',
    t: 'Pasif: Tiap 5 basic attack memberi 1 stack Arrow (ATK SPD +5%, maks 5 stack). Tiga anak panah tetap dihitung satu hit.',
  },
  talent: [
    { n: 'Swift Current', t: 'ATK SPD +6% dan Crit Rate +4%.' },
    { n: 'Wind Momentum', t: 'Tiap Arrow Stack juga memberi SPD +2% (maks +10%).' },
    { n: 'Predator\'s Focus', t: 'Tiap 5 basic attack beruntun ke target sama memberi 1 Focus Mark (maks 3, 5 detik). Tiap Mark damage +4% ke target itu.' },
  ],
  /* bonus stat tetap dari Star 1 */
  bonusStar1: {
    persen: { ATK_SPD: 6 },
    tambah: { CRT_RATE: 4 },
  },
};

export { NYRA };
