/** Raven (id simpanan: rakha, jangan diubah).
    Urutan: stat, skill, pasif, talent. Cara mengedit ada di karakter.js. */
var RAVEN = {
  aff: 'FIR', /* awalan bahan upgrade */
  /* stat Lv.1 */
  stat: {
    HP: 1000,
    MP: 60,
    ATK: 120,
    DEF: 70,
    CRT_DMG: 55,
    CRT_RATE: 8,
    SPD: 100,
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
      n: 'Inferno Field',
      t: 'Menghantamkan pedang ke tanah, menciptakan area bara api: {d900}% ATK, slow {s30}% selama {r2} detik, dan burning {d100}% ATK per detik selama {r5} detik.',
      max: 5,
    },
    {
      k: '1',
      n: 'Ember Slash',
      t: 'Mengayunkan pedang dengan damage {d300}% ATK.',
      cd: 4, mp: 5, en: 5, max: 10,
    },
    {
      k: '2',
      n: 'Flame Leap',
      t: 'Melompat ke area yang ditentukan ({d175}% ATK, slow {s10}% selama {r3} detik), lalu tebasan melingkar {d225}% ATK (total {d400}% ATK).',
      cd: 10, mp: 14, en: 12, max: 10,
    },
  ],
  pasif: {
    n: 'Last Stand',
    t: 'Pasif: Damage mematikan menyisakan HP 1% dan Raven kebal 10 detik; ATK SPD +25%, ATK +30%, Crit DMG +30%, Lifesteal +15%. Jika HP tidak pulih sampai 50% sebelum waktu habis, ia pingsan. 1x per battle.',
  },
  talent: [
    { n: 'Cinder Heart', t: 'ATK +5% dan HP +8%.' },
    { n: 'Scorching Resolve', t: 'Menyerang musuh ber-Burning memberi 1 Resolve Stack 5 detik (maks 5). Tiap stack Lifesteal +2%.' },
    { n: 'Unyielding Flame', t: 'Saat Last Stand aktif, memulihkan 3% Max HP tiap 2 detik.' },
  ],
  /* bonus stat tetap dari Star 1 */
  bonusStar1: {
    persen: { HP: 8, ATK: 5 },
  },
};

export { RAVEN };
