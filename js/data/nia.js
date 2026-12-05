/** Nia.
    Urutan: stat, skill, pasif, talent. Cara mengedit ada di karakter.js. */
var NIA = {
  aff: 'WAT', /* awalan bahan upgrade */
  /* stat Lv.1 */
  stat: {
    HP: 700,
    MP: 100,
    ATK: 160,
    DEF: 35,
    CRT_DMG: 55,
    CRT_RATE: 8,
    SPD: 105,
    ATK_SPD: 100,
    MP_REGEN: 3,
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
      n: 'Ocean\'s Wrath',
      t: 'Masuk mode fokus: Nia menjatuhkan maksimal 5 meteor, masing-masing memberikan damage {d300}% ATK (total {d1500}% ATK) ke area yang ditentukan. Atau menggabungkan meteor dengan menahan area. Tiap meteor memberi +1 Aqua Mark ke musuh yang terkena. Selama mode fokus, tidak ada energi yang masuk.',
      max: 5,
    },
    {
      k: '1',
      n: 'Aqua Lance',
      t: 'Menembakkan 3 tombak air, masing-masing {d150}% ATK (total {d450}% ATK) pada target. +1 Aqua Mark per tembakan.',
      cd: 6, mp: 12, en: 8, max: 10,
    },
    {
      k: '2',
      n: 'Tidal Burst',
      t: 'Gelombang air di area sekitar: {d350}% ATK, +1 Aqua Mark, Slow {s20}% selama {r2} detik, dan knockback.',
      cd: 10, mp: 20, en: 10, max: 10,
    },
  ],
  pasif: {
    n: 'Aqua Mark',
    t: 'Pasif: Skill memberi Aqua Mark ke tiap musuh yang terkena, maks 5 Mark. Tiap Mark menambah 3% damage Nia ke musuh itu selama 5 detik. Basic Attack tidak memberi Mark.',
  },
  talent: [
    { n: 'Water Affinity', t: 'ATK Bonus +8% dan ATK +5%.' },
    { n: 'Enhanced Resonance', t: 'Batas Aqua Mark naik dari 5 menjadi 6. Dengan 6 Mark, damage Nia +18% ke musuh itu.' },
    { n: 'Oceanic Mastery', t: 'Saat menyerang musuh dengan 6 Aqua Mark, Crit Rate +10% dan Crit DMG +15%.' },
  ],
  /* bonus stat tetap dari Star 1 */
  bonusStar1: {
    persen: { ATK: 5 },
    atkBonus: 8,
  },
};

export { NIA };
