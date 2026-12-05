/** Data karakter Nia: stat, skill, talent, dan growth. */
var DROP_SVG =
  '<svg class="ncf" viewBox="0 0 100 120"><defs><linearGradient id="ndgc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe0f6"/><stop offset="1" stop-color="#4f9de0"/></linearGradient></defs><path d="M50 6C50 6 14 50 14 78a36 36 0 0 0 72 0C86 50 50 6 50 6z" fill="url(#ndgc)"/></svg>';
var NIA_ST = [
  ["HP", 700],
  ["MP", 100],
  ["ATK", 160],
  ["DEF", 35],
  ["Crit DMG", "55%"],
  ["Crit Rate", "8%"],
  ["SPD", 105],
  ["ATK SPD", 100],
  ["MP Regen", 3],
  ["Healing", 10],
  ["Cooldown Reduction", "0%"],
  ["HP Regen", 0],
  ["Lifesteal", "0%"],
];
var NIA_SK = [
  { k: "U", n: "Ocean's Wrath", t: "Masuk mode fokus: Nia menjatuhkan maksimal 5 meteor, masing-masing memberikan damage {d300}% ATK (total {d1500}% ATK) ke area yang ditentukan. Atau menggabungkan meteor dengan menahan area. Tiap meteor memberi +1 Aqua Mark ke musuh yang terkena. Selama mode fokus, tidak ada energi yang masuk.", mp: 0, en: 0 },
  { k: "1", n: "Aqua Lance", t: "Menembakkan 3 tombak air, masing-masing {d150}% ATK (total {d450}% ATK) pada target. +1 Aqua Mark per tembakan.", mp: 12, en: 8 },
  { k: "2", n: "Tidal Burst", t: "Gelombang air di area sekitar: {d350}% ATK, +1 Aqua Mark, Slow {s20}% selama {r2} detik, dan knockback.", mp: 20, en: 10 },
];
var NIA_TL = [
  { n: "Water Affinity", t: "ATK Bonus +8% dan ATK +5%." },
  { n: "Enhanced Resonance", t: "Batas Aqua Mark naik dari 5 menjadi 6. Dengan 6 Mark, damage Nia +18% ke musuh itu." },
  { n: "Oceanic Mastery", t: "Saat menyerang musuh dengan 6 Aqua Mark, Crit Rate +10% dan Crit DMG +15%." },
];
/* Teks skill: {d..} damage 2x, {b..} buff/heal/shield 2x, {s..} debuff 1,5x, {r..} durasi 1,5x di level maks; cooldown -20% (Ulti tanpa cooldown). */

var SK_BASE = [
  { max: 5 },
  { cd: 6, max: 10 },
  { cd: 10, max: 10 },
]; /* indeks sama dengan NIA_SK: 0 Ultimate, 1 Skill 1, 2 Skill 2 */
var EQC_ID = 'nia',
  EQC_KEYS = ['HP', 'MP', 'ATK', 'DEF', 'CRT_DMG', 'CRT_RATE', 'SPD', 'ATK_SPD', 'MP_REGEN', 'HEALING', 'CDR', 'HP_REGEN', 'LIFESTEAL'];
/* Growth Rate per stat (urutan sama dengan NIA_ST): null = belum diatur, stat tetap di nilai dasar. HP, ATK, dan DEF memakai kurva di ndStatLv, sisanya linear (dasar + (Lv - 1) x growth) */

var CHDEF = {
  nia: {
    aff: 'WAT',
    base: [700, 100, 160, 35, 55, 8, 105, 100, 3, 10, 0, 0, 0],
    unit: ['', '', '', '', '%', '%', '', '', '', '', '%', '', '%'],
    growth: [70, 0, 16, 3.5, 0.3, 0.1, 0.5, 0, 0, 0, 0, 0, 0],
  },
};
var NIA_PAS = {
  n: "Aqua Mark",
  t: "Pasif: Skill memberi Aqua Mark ke tiap musuh yang terkena, maks 5 Mark. Tiap Mark menambah 3% damage Nia ke musuh itu selama 5 detik. Basic Attack tidak memberi Mark.",
};

export { CHDEF, DROP_SVG, EQC_ID, EQC_KEYS, NIA_PAS, NIA_SK, NIA_ST, NIA_TL, SK_BASE };
