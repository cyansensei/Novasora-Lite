/** Data karakter Bram (Tank, Earth): stat, skill, pasif, talent, dan growth. Format sama dengan nia.js. */
var BRAM_ST = [
  ['HP', 1300],
  ['ATK', 60],
  ['DEF', 100],
  ['MATK', 30],
  ['MDEF', 90],
  ['SPD', 90],
  ['Crit Rate', '5%'],
  ['Crit DMG', '50%'],
  ['MP', 100],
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
    t: 'DEF dan MDEF +30% selama 5 detik. Cooldown 12 detik.',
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
    base: [1300, 60, 100, 30, 90, 90, 5, 50, 100],
    unit: ['', '', '', '', '', '', '%', '%', ''],
    growth: [130, 6, 10, 3, 9, 0.5, 0.1, 0.3, 0],
  },
};
var BRAM_PAS = {
  n: 'Aegis Link',
  t: 'Pasif: 20% damage yang diterima sekutu dialihkan ke Bram.',
};

export { CHDEF, BRAM_PAS, BRAM_SK, BRAM_SK_BASE, BRAM_ST, BRAM_TL };
