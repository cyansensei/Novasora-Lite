/** Elysia (id simpanan: selene, jangan diubah).
    Urutan: stat, skill, pasif, talent. Cara mengedit ada di karakter.js. */
var ELYSIA = {
  aff: 'LGT', /* awalan bahan upgrade */
  /* stat Lv.1 */
  stat: {
    HP: 900,
    MP: 100,
    ATK: 100,
    DEF: 65,
    CRT_DMG: 50,
    CRT_RATE: 5,
    SPD: 105,
    ATK_SPD: 95,
    MP_REGEN: 3,
    HEALING: 100,
    CDR: 0,
    HP_REGEN: 0,
    LIFESTEAL: 0,
  },
  /* kenaikan per level (HP, ATK, DEF memakai kurva, tidak ditulis di sini) */
  growth: { CRT_DMG: 0.3, CRT_RATE: 0.1, SPD: 0.5 },
  skill: [
    {
      k: 'U',
      n: 'Radiant Blessing',
      t: 'Shield {b600}% Healing dan ATK +{b20}% pada sekutu yang dituju.',
      max: 5,
    },
    {
      k: '1',
      n: 'Healing Grace',
      t: 'Memulihkan HP sekutu sebesar {b400}% Healing.',
      cd: 5, mp: 12, en: 7, max: 10,
    },
    {
      k: '2',
      n: 'Sacred Field',
      t: 'Area lingkaran selama {r5} detik: slow {s50}% dan ATK musuh -{s20}% selama di dalam. Efek hilang saat lingkaran habis atau musuh keluar (termasuk melompat).',
      cd: 14, mp: 20, en: 19, max: 10,
    },
  ],
  pasif: {
    n: 'Light\'s Protection',
    t: 'Pasif: Saat HP di bawah 20%, mendapat Shield 350% Healing selama 15 detik. Cooldown 120 detik. Energi Ulti +1% tiap 10% HP sekutu yang dipulihkan.',
  },
  talent: [
    { n: 'Sacred Wisdom', t: 'Healing +8% dan HP +5%.' },
    { n: 'Merciful Touch', t: 'Sekutu yang dipulihkan mendapat Mercy 4 detik (damage berikutnya -5%). Sekali per 6 detik tiap sekutu.' },
    { n: 'Lightbearer\'s Covenant', t: 'Saat memakai Radiant Blessing, sekutu di sekitar mendapat 30% Shield Ulti dan damage diterima -8% selama 5 detik.' },
  ],
  /* bonus stat tetap dari Star 1 */
  bonusStar1: {
    persen: { HP: 5, HEALING: 8 },
  },
};

export { ELYSIA };
