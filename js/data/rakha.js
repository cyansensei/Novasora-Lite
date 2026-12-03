/** Data karakter Rakha (Fighter, Fire): stat, skill, pasif, talent, dan growth. Format sama dengan nia.js. */
var RAKHA_ST = [
  ['HP', 1000],
  ['MP', 100],
  ['ATK', 120],
  ['DEF', 70],
  ['Crit DMG', '55%'],
  ['Crit Rate', '8%'],
  ['SPD', 100],
  ['ATK SPD', 100],
  ['MP Regen', 2],
  ['Healing', '0%'],
  ['Cooldown Reduction', '0%'],
  ['HP Regen', 0],
  ['Lifesteal', '0%'],
];
var RAKHA_SK = [
  {
    k: 'U',
    n: 'Inferno Fist',
    t: 'Pukulan api ke musuh terdekat. DMG 380% ATK, ditambah ledakan 150% ATK ke musuh di sekitarnya. Butuh 100 MP.',
  },
  {
    k: '1',
    n: 'Flame Rush',
    t: 'Menerjang lurus ke depan. DMG 160% ATK. Cooldown 6 detik.',
  },
  {
    k: '2',
    n: 'Burning Guard',
    t: 'Perisai api 3 detik: damage diterima -25% dan memantulkan 60% ATK ke penyerang. Cooldown 10 detik.',
  },
];
var RAKHA_TL = [
  { n: 'Fire Affinity', t: 'Fire DMG Bonus +8% dan ATK +5%.' },
  { n: 'Blazing Spirit', t: 'Bonus Berserker maksimal naik dari 30% menjadi 45% dan HP +8%.' },
  { n: 'Phoenix Fury', t: 'Sekali per pertarungan, saat terkena damage mematikan Rakha bangkit dengan 30% HP dan langsung mengaktifkan Burning Guard. Fire DMG Bonus +8%.' },
];
/* Skala skill sama seperti Nia (linear dari Lv.1): damage maks = 2x Lv.1; cooldown maks = -20% dari Lv.1.
   dmg = nilai utama skill dalam persen (skala ke stat di teks skill); indeks sama dengan RAKHA_SK: 0 Ultimate, 1 Skill 1, 2 Skill 2 */
var RAKHA_SK_BASE = [
  { dmg: 380, max: 5 },
  { dmg: 160, cd: 6, max: 10 },
  { dmg: 60, cd: 10, max: 10 },
];
/* Growth Rate per stat (urutan sama dengan RAKHA_ST), pola sama seperti Nia */
var CHDEF = {
  rakha: {
    aff: 'FIR',
    base: [1000, 100, 120, 70, 55, 8, 100, 100, 2, 0, 0, 0, 0],
    unit: ['', '', '', '', '%', '%', '', '', '', '%', '%', '', '%'],
    growth: [100, 0, 12, 7, 0.3, 0.1, 0.5, 0, 0, 0, 0, 0, 0],
  },
};
var RAKHA_PAS = {
  n: 'Berserker',
  t: 'Pasif: ATK +1% untuk setiap 2% HP yang hilang, maksimal +30%.',
};

export { CHDEF, RAKHA_PAS, RAKHA_SK, RAKHA_SK_BASE, RAKHA_ST, RAKHA_TL };
