/** Data karakter Bram (Tank, Earth): stat, skill, pasif, talent, dan growth. Format sama dengan nia.js. */
var BRAM_ST = [
  ['HP', 1300],
  ['MP', 100],
  ['ATK', 60],
  ['DEF', 100],
  ['Crit DMG', '50%'],
  ['Crit Rate', '5%'],
  ['SPD', 90],
  ['ATK SPD', 100],
  ['MP Regen', 2],
  ['Healing', '0%'],
  ['Cooldown Reduction', '0%'],
  ['HP Regen', 0],
  ['Lifesteal', '0%'],
];
var BRAM_SK = [
  {
    k: 'U',
    n: 'Mountain\'s Bastion',
    t: 'Semua musuh terprovokasi 4 detik. Bram mendapat perisai 250% DEF dan memberi DMG 200% DEF ke semua musuh. Butuh 100 MP.',
  },
  {
    k: '1',
    n: 'Stone Slam',
    t: 'Membanting tanah di depan. DMG 150% DEF dan provokasi 2 detik. Cooldown 6 detik.',
  },
  {
    k: '2',
    n: 'Granite Skin',
    t: 'DEF +30% selama 5 detik. Cooldown 12 detik.',
  },
];
var BRAM_TL = [
  { n: 'Earth Affinity', t: 'Earth DMG Bonus +8% dan DEF +5%.' },
  { n: 'Unbreakable', t: 'Pengalihan Aegis Link naik dari 20% menjadi 30% dan HP +8%.' },
  { n: 'Titan\'s Will', t: 'HP tidak bisa turun di bawah 1 selama 3 detik, sekali tiap 60 detik. Damage yang dialihkan ke Bram dikurangi 30%.' },
];
/* Skala skill sama seperti Nia (linear dari Lv.1): damage maks = 2x Lv.1; cooldown maks = -20% dari Lv.1.
   dmg = nilai utama skill dalam persen (skala ke stat di teks skill); indeks sama dengan BRAM_SK: 0 Ultimate, 1 Skill 1, 2 Skill 2 */
var BRAM_SK_BASE = [
  { dmg: 200, max: 5 },
  { dmg: 150, cd: 6, max: 10 },
  { dmg: 30, cd: 12, max: 10 },
];
/* Growth Rate per stat (urutan sama dengan BRAM_ST), pola sama seperti Nia */
var CHDEF = {
  bram: {
    aff: 'ERT',
    base: [1300, 100, 60, 100, 50, 5, 90, 100, 2, 0, 0, 0, 0],
    unit: ['', '', '', '', '%', '%', '', '', '', '%', '%', '', '%'],
    growth: [130, 0, 6, 10, 0.3, 0.1, 0.5, 0, 0, 0, 0, 0, 0],
  },
};
var BRAM_PAS = {
  n: 'Aegis Link',
  t: 'Pasif: 20% damage yang diterima sekutu dialihkan ke Bram.',
};

export { CHDEF, BRAM_PAS, BRAM_SK, BRAM_SK_BASE, BRAM_ST, BRAM_TL };
