/** Data karakter Nia: stat, skill, talent, dan growth. */
var DROP_SVG =
  '<svg class="ncf" viewBox="0 0 100 120"><defs><linearGradient id="ndgc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe0f6"/><stop offset="1" stop-color="#4f9de0"/></linearGradient></defs><path d="M50 6C50 6 14 50 14 78a36 36 0 0 0 72 0C86 50 50 6 50 6z" fill="url(#ndgc)"/></svg>';
var NIA_ST = [
  ['HP', 850],
  ['MP', 100],
  ['ATK', 160],
  ['DEF', 70],
  ['Crit DMG', '55%'],
  ['Crit Rate', '7%'],
  ['SPD', 105],
  ['ATK SPD', 100],
  ['MP Regen', 2],
  ['Healing', '0%'],
  ['Cooldown Reduction', '0%'],
  ['HP Regen', 0],
  ['Lifesteal', '0%'],
];
var NIA_SK = [
  {
    k: 'U',
    n: "Ocean's Wrath",
    t: 'Pusaran air besar menghantam semua musuh. DMG 350% ATK dan +2 Aqua Mark. Butuh 100 MP.',
  },
  {
    k: '1',
    n: 'Aqua Lance',
    t: 'Menembakkan tombak air ke 3 musuh terdekat. DMG 180% ATK dan +1 Aqua Mark. Cooldown 6 detik.',
  },
  {
    k: '2',
    n: 'Tidal Burst',
    t: 'Gelombang air mengenai semua musuh. DMG 140% ATK, +1 Aqua Mark, Slow 20% selama 2 detik, dan knockback ringan. Cooldown 10 detik.',
  },
];
var NIA_TL = [
  { n: 'Water Affinity', t: 'Water DMG Bonus +8% dan ATK +5%.' },
  {
    n: 'Enhanced Resonance',
    t: 'Batas Aqua Mark naik dari 5 menjadi 6 dan ATK +5%. Dengan 6 Mark, damage Nia hingga +18% ke musuh itu.',
  },
  {
    n: 'Oceanic Mastery',
    t: 'Ultimate DMG +15%, Water DMG Bonus +8%, dan Crit Rate +10% saat menyerang musuh dengan minimal 5 Aqua Mark.',
  },
];
/* ===== SKALA SKILL (linear dari Lv.1): damage maks = 2x Lv.1; cooldown maks = -20% dari Lv.1; pasif 3% > 5% ===== */

var SK_BASE = [
  { dmg: 350, max: 5 },
  { dmg: 180, cd: 6, max: 10 },
  { dmg: 140, cd: 10, max: 10 },
]; /* indeks sama dengan NIA_SK: 0 Ultimate, 1 Skill 1, 2 Skill 2 */
var EQC_ID = 'nia',
  EQC_KEYS = ['HP', 'MP', 'ATK', 'DEF', 'CRT_DMG', 'CRT_RATE', 'SPD', 'ATK_SPD', 'MP_REGEN', 'HEALING', 'CDR', 'HP_REGEN', 'LIFESTEAL'];
/* Growth Rate per stat (urutan sama dengan NIA_ST): null = belum diatur, stat tetap di nilai dasar. HP, ATK, dan DEF memakai kurva di ndStatLv, sisanya linear (dasar + (Lv - 1) x growth) */

var CHDEF = {
  nia: {
    aff: 'WAT',
    base: [850, 100, 160, 70, 55, 7, 105, 100, 2, 0, 0, 0, 0],
    unit: ['', '', '', '', '%', '%', '', '', '', '%', '%', '', '%'],
    growth: [85, 0, 16, 7, 0.3, 0.1, 0.5, 0, 0, 0, 0, 0, 0],
  },
};
var NIA_PAS = {
  n: 'Aqua Mark',
  t: 'Pasif: Skill memberi +1 Aqua Mark (Ultimate +2) ke tiap musuh yang terkena, maks 5 Mark. Tiap Mark menambah 3% damage Nia ke musuh itu selama 5 detik. Basic Attack tidak memberi Mark.',
};

export { CHDEF, DROP_SVG, EQC_ID, EQC_KEYS, NIA_PAS, NIA_SK, NIA_ST, NIA_TL, SK_BASE };
