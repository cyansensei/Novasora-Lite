/** Cyan (id simpanan: vex, jangan diubah).
    Urutan: stat, skill, pasif, talent. Cara mengedit ada di karakter.js. */
var CYAN = {
  aff: 'PHY', /* awalan bahan upgrade */
  /* stat Lv.1 */
  stat: {
    HP: 700,
    MP: 60,
    ATK: 150,
    DEF: 40,
    CRT_DMG: 70,
    CRT_RATE: 15,
    SPD: 125,
    ATK_SPD: 110,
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
      n: 'Phantom Edge',
      t: 'Melemparkan pedang lurus dan memberikan damage {d900}% - {d1600}% ATK berdasarkan jarak; makin jauh makin besar.',
      max: 5,
    },
    {
      k: '1',
      n: 'Shadow Dash',
      t: 'Bergerak menembus target ({d225}% ATK), lalu menebas dari belakang ({d175}% ATK), total {d400}% ATK.',
      cd: 6, mp: 8, en: 9, max: 10,
    },
    {
      k: '2',
      n: 'Flying Blade',
      t: 'Menerbangkan pedang ke target selama {r3} detik dengan damage {d425}% ATK.',
      cd: 10, mp: 12, en: 14, max: 10,
    },
  ],
  pasif: {
    n: 'Counter Dash',
    t: 'Pasif: Saat Dash, damage yang diterima berkurang 25% dan 25% damage dipantulkan ke penyerang.',
  },
  talent: [
    { n: 'Lethal Precision', t: 'Crit Rate +5% dan Crit DMG +10%.' },
    { n: 'Phantom Trace', t: 'Saat Counter Dash memantulkan damage atau Shadow Dash menembus musuh, musuh mendapat Phantom Trace 5 detik. Damage Cyan +6% ke musuh itu.' },
    { n: 'Perfect Execution', t: 'Mengalahkan musuh ber-Phantom Trace memulihkan 10% MP dan SPD +10% selama 4 detik.' },
  ],
  /* bonus stat tetap dari Star 1 */
  bonusStar1: {
    tambah: { CRT_DMG: 10, CRT_RATE: 5 },
  },
};

export { CYAN };
