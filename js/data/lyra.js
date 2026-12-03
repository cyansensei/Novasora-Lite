/** Data karakter Lyra (Marksman, Wind): stat, skill, pasif, talent, dan growth. Format sama dengan nia.js. */
var LYRA_ST = [
  ['HP', 750],
  ['MP', 100],
  ['ATK', 140],
  ['DEF', 50],
  ['Crit DMG', '60%'],
  ['Crit Rate', '12%'],
  ['SPD', 110],
  ['ATK SPD', 100],
  ['MP Regen', 2],
  ['Healing', '0%'],
  ['Cooldown Reduction', '0%'],
  ['HP Regen', 0],
  ['Lifesteal', '0%'],
];
var LYRA_SK = [
  {
    k: 'U',
    n: 'Tempest Volley',
    t: 'Menembakkan 8 panah angin ke semua musuh. DMG 60% ATK per panah. Butuh 100 MP.',
  },
  {
    k: '1',
    n: 'Piercing Gale',
    t: 'Panah menembus semua musuh dalam satu garis. DMG 175% ATK. Cooldown 6 detik.',
  },
  {
    k: '2',
    n: 'Wind Step',
    t: 'Mundur cepat, SPD +15% selama 3 detik, dan serangan berikutnya mengenai 2 target. Cooldown 9 detik.',
  },
];
var LYRA_TL = [
  { n: 'Wind Affinity', t: 'Wind DMG Bonus +8% dan ATK +5%.' },
  { n: 'Swift Draw', t: 'Bonus Long Shot maksimal naik dari 20% menjadi 30% dan SPD +5%.' },
  { n: 'Hurricane Mastery', t: 'Ultimate menjadi 12 panah. Serangan pada jarak maksimum Long Shot selalu kritis.' },
];
/* Skala skill sama seperti Nia (linear dari Lv.1): damage maks = 2x Lv.1; cooldown maks = -20% dari Lv.1.
   dmg = nilai utama skill dalam persen (skala ke stat di teks skill); indeks sama dengan LYRA_SK: 0 Ultimate, 1 Skill 1, 2 Skill 2 */
var LYRA_SK_BASE = [
  { dmg: 60, max: 5 },
  { dmg: 175, cd: 6, max: 10 },
  { dmg: 15, cd: 9, max: 10 },
];
/* Growth Rate per stat (urutan sama dengan LYRA_ST), pola sama seperti Nia */
var CHDEF = {
  lyra: {
    aff: 'WIN',
    base: [750, 100, 140, 50, 60, 12, 110, 100, 2, 0, 0, 0, 0],
    unit: ['', '', '', '', '%', '%', '', '', '', '%', '%', '', '%'],
    growth: [75, 0, 14, 5, 0.3, 0.1, 0.5, 0, 0, 0, 0, 0, 0],
  },
};
var LYRA_PAS = {
  n: 'Long Shot',
  t: 'Pasif: Damage Lyra +1% per meter jarak ke target, maksimal +20%.',
};

export { CHDEF, LYRA_PAS, LYRA_SK, LYRA_SK_BASE, LYRA_ST, LYRA_TL };
