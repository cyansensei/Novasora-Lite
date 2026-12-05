/** Garrick (id simpanan: bram, jangan diubah).
    Urutan: stat, skill, pasif, talent. Cara mengedit ada di karakter.js. */
var GARRICK = {
  aff: 'ERT', /* awalan bahan upgrade */
  /* stat Lv.1 */
  stat: {
    HP: 1300,
    MP: 70,
    ATK: 60,
    DEF: 100,
    CRT_DMG: 50,
    CRT_RATE: 5,
    SPD: 90,
    ATK_SPD: 90,
    MP_REGEN: 2,
    HEALING: 10,
    CDR: 0,
    HP_REGEN: 2,
    LIFESTEAL: 0,
  },
  /* kenaikan per level (HP, ATK, DEF memakai kurva, tidak ditulis di sini) */
  growth: { CRT_DMG: 0.3, CRT_RATE: 0.1, SPD: 0.5 },
  skill: [
    {
      k: 'U',
      n: 'Guardian\'s Call',
      t: 'Taunt pada musuh di sekitar dan DEF +{b60}% selama {r6} detik.',
      max: 5,
    },
    {
      k: '1',
      n: 'Earth Charge',
      t: 'Berlari mendorong musuh di depan dengan damage {d600}% ATK.',
      cd: 8, mp: 10, en: 9, max: 10,
    },
    {
      k: '2',
      n: 'Stone Barrier',
      t: 'Memunculkan perisai setara {b25}% HP yang memblokir seluruh serangan ke perisai selama {r7} detik.',
      cd: 15, mp: 15, en: 17, max: 10,
    },
  ],
  pasif: {
    n: 'Iron Guard',
    t: 'Pasif: Setiap terkena 5 hit, damage berikutnya berkurang 40%. Energi Ulti +1% tiap hit yang diterima (maks sekali per detik).',
  },
  talent: [
    { n: 'Stonehide', t: 'HP +8% dan DEF +5%.' },
    { n: 'Fortress Pulse', t: 'Saat Iron Guard aktif, sekutu di sekitar mendapat Shield 8% Max HP Garrick selama 3 detik. Cooldown 10 detik.' },
    { n: 'Unyielding Anchor', t: 'Saat HP di bawah 30%, damage diterima -10% selama 5 detik. Cooldown 30 detik.' },
  ],
  /* bonus stat tetap dari Star 1 */
  bonusStar1: {
    persen: { HP: 8, DEF: 5 },
  },
};

export { GARRICK };
