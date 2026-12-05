/** Data karakter Garrick (id lama: bram) (Tank, Earth): stat, skill, pasif, talent, dan growth. Format sama dengan nia.js. */
var BRAM_ST = [
  ["HP", 1300],
  ["MP", 70],
  ["ATK", 60],
  ["DEF", 100],
  ["Crit DMG", "50%"],
  ["Crit Rate", "5%"],
  ["SPD", 90],
  ["ATK SPD", 90],
  ["MP Regen", 2],
  ["Healing", 10],
  ["Cooldown Reduction", "0%"],
  ["HP Regen", 2],
  ["Lifesteal", "0%"],
];
var BRAM_SK = [
  { k: "U", n: "Guardian's Call", t: "Taunt pada musuh di sekitar dan DEF +{b60}% selama {r6} detik.", mp: 0, en: 0 },
  { k: "1", n: "Earth Charge", t: "Berlari mendorong musuh di depan dengan damage {d600}% ATK.", mp: 10, en: 9 },
  { k: "2", n: "Stone Barrier", t: "Memunculkan perisai setara {b25}% HP yang memblokir seluruh serangan ke perisai selama {r7} detik.", mp: 15, en: 17 },
];
var BRAM_TL = [
  { n: "Stonehide", t: "HP +8% dan DEF +5%." },
  { n: "Fortress Pulse", t: "Saat Iron Guard aktif, sekutu di sekitar mendapat Shield 8% Max HP Garrick selama 3 detik. Cooldown 10 detik." },
  { n: "Unyielding Anchor", t: "Saat HP di bawah 30%, damage diterima -10% selama 5 detik. Cooldown 30 detik." },
];
/* Teks skill: {d..} damage 2x, {b..} buff/heal/shield 2x, {s..} debuff 1,5x, {r..} durasi 1,5x di level maks; cooldown -20% (Ulti tanpa cooldown). */
var BRAM_SK_BASE = [
  { max: 5 },
  { cd: 8, max: 10 },
  { cd: 15, max: 10 },
];
/* Growth Rate per stat (urutan sama dengan BRAM_ST), pola sama seperti Nia */
var CHDEF = {
  bram: {
    aff: 'ERT',
    base: [1300, 70, 60, 100, 50, 5, 90, 90, 2, 10, 0, 2, 0],
    unit: ['', '', '', '', '%', '%', '', '', '', '', '%', '', '%'],
    growth: [130, 0, 6, 10, 0.3, 0.1, 0.5, 0, 0, 0, 0, 0, 0],
  },
};
var BRAM_PAS = {
  n: "Iron Guard",
  t: "Pasif: Setiap terkena 5 hit, damage berikutnya berkurang 40%. Energi Ulti +1% tiap hit yang diterima (maks sekali per detik).",
};

export { CHDEF, BRAM_PAS, BRAM_SK, BRAM_SK_BASE, BRAM_ST, BRAM_TL };
