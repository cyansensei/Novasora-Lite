/** Data karakter Vex (Assassin, Physical): stat, skill, pasif, talent, dan growth. Format sama dengan nia.js. */
var VEX_ST = [
  ['HP', 700],
  ['MP', 100],
  ['ATK', 150],
  ['DEF', 50],
  ['Crit DMG', '70%'],
  ['Crit Rate', '15%'],
  ['SPD', 125],
  ['ATK SPD', 100],
  ['MP Regen', 2],
  ['Healing', '0%'],
  ['Cooldown Reduction', '0%'],
  ['HP Regen', 0],
  ['Lifesteal', '0%'],
];
var VEX_SK = [
  {
    k: 'U',
    n: 'Umbral Execution',
    t: 'Menyerang musuh dengan HP terendah. DMG 400% ATK, menjadi 600% ATK jika HP target di bawah 30%. Butuh 100 MP.',
  },
  {
    k: '1',
    n: 'Shadow Step',
    t: 'Menerjang musuh terdekat dari sisi samping. DMG 170% ATK. Cooldown 5 detik.',
  },
  {
    k: '2',
    n: 'Night Blades',
    t: 'Melempar 3 bilah ke musuh acak. DMG 70% ATK per bilah. Cooldown 8 detik.',
  },
];
var VEX_TL = [
  { n: 'Predator Instinct', t: 'ATK +5% dan Crit Rate +4%.' },
  { n: 'Silent Edge', t: 'Bonus Flank Strike naik dari 20% menjadi 30% dan cooldown Shadow Step -1 detik.' },
  { n: 'Eclipse Mastery', t: 'Membunuh musuh mereset cooldown Shadow Step dan membuat Vex tidak bisa ditarget 2 detik. Crit DMG +20% ke musuh dengan HP di bawah 30%.' },
];
/* Skala skill sama seperti Nia (linear dari Lv.1): damage maks = 2x Lv.1; cooldown maks = -20% dari Lv.1.
   dmg = nilai utama skill dalam persen (skala ke stat di teks skill); indeks sama dengan VEX_SK: 0 Ultimate, 1 Skill 1, 2 Skill 2 */
var VEX_SK_BASE = [
  { dmg: 400, max: 5 },
  { dmg: 170, cd: 5, max: 10 },
  { dmg: 70, cd: 8, max: 10 },
];
/* Growth Rate per stat (urutan sama dengan VEX_ST), pola sama seperti Nia */
var CHDEF = {
  vex: {
    aff: 'PHY',
    base: [700, 100, 150, 50, 70, 15, 125, 100, 2, 0, 0, 0, 0],
    unit: ['', '', '', '', '%', '%', '', '', '', '%', '%', '', '%'],
    growth: [70, 0, 15, 5, 0.3, 0.1, 0.5, 0, 0, 0, 0, 0, 0],
  },
};
var VEX_PAS = {
  n: 'Flank Strike',
  t: 'Pasif: Damage Vex +20% ke musuh yang sedang menargetkan sekutu lain.',
};

export { CHDEF, VEX_PAS, VEX_SK, VEX_SK_BASE, VEX_ST, VEX_TL };
