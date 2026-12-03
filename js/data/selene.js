/** Data karakter Selene (Support, Light): stat, skill, pasif, talent, dan growth. Format sama dengan nia.js. */
var SELENE_ST = [
  ['HP', 900],
  ['MP', 100],
  ['ATK', 110],
  ['DEF', 90],
  ['Crit DMG', '50%'],
  ['Crit Rate', '5%'],
  ['SPD', 100],
  ['ATK SPD', 100],
  ['MP Regen', 2],
  ['Healing', '0%'],
  ['Cooldown Reduction', '0%'],
  ['HP Regen', 0],
  ['Lifesteal', '0%'],
];
var SELENE_SK = [
  {
    k: 'U',
    n: 'Dawn\'s Blessing',
    t: 'Menyembuhkan seluruh tim 300% ATK, menghapus debuff, dan ATK tim +15% selama 6 detik. Butuh 100 MP.',
  },
  {
    k: '1',
    n: 'Healing Light',
    t: 'Menyembuhkan sekutu dengan HP terendah 220% ATK. Cooldown 6 detik.',
  },
  {
    k: '2',
    n: 'Radiant Ward',
    t: 'Perisai 150% ATK ke semua sekutu selama 4 detik. Cooldown 11 detik.',
  },
];
var SELENE_TL = [
  { n: 'Light Affinity', t: 'Light DMG Bonus +8% dan ATK +5%.' },
  { n: 'Radiant Grace', t: 'Heal +10% dan batas perisai Overheal naik dari 15% menjadi 25%.' },
  { n: 'Divine Mastery', t: 'Sekali per pertarungan, sekutu yang kalah dihidupkan kembali dengan 30% HP. Ultimate mengurangi cooldown skill sekutu 10%.' },
];
/* Skala skill sama seperti Nia (linear dari Lv.1): damage maks = 2x Lv.1; cooldown maks = -20% dari Lv.1.
   dmg = nilai utama skill dalam persen (skala ke stat di teks skill); indeks sama dengan SELENE_SK: 0 Ultimate, 1 Skill 1, 2 Skill 2 */
var SELENE_SK_BASE = [
  { dmg: 300, max: 5 },
  { dmg: 220, cd: 6, max: 10 },
  { dmg: 150, cd: 11, max: 10 },
];
/* Growth Rate per stat (urutan sama dengan SELENE_ST), pola sama seperti Nia */
var CHDEF = {
  selene: {
    aff: 'LGT',
    base: [900, 100, 110, 90, 50, 5, 100, 100, 2, 0, 0, 0, 0],
    unit: ['', '', '', '', '%', '%', '', '', '', '%', '%', '', '%'],
    growth: [90, 0, 11, 9, 0.3, 0.1, 0.5, 0, 0, 0, 0, 0, 0],
  },
};
var SELENE_PAS = {
  n: 'Overheal',
  t: 'Pasif: Kelebihan heal berubah menjadi perisai, maksimal 15% HP maksimum target.',
};

export { CHDEF, SELENE_PAS, SELENE_SK, SELENE_SK_BASE, SELENE_ST, SELENE_TL };
