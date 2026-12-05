/** Data karakter Elysia (id lama: selene) (Support, Light): stat, skill, pasif, talent, dan growth. Format sama dengan nia.js. */
var SELENE_ST = [
  ["HP", 900],
  ["MP", 100],
  ["ATK", 100],
  ["DEF", 65],
  ["Crit DMG", "50%"],
  ["Crit Rate", "5%"],
  ["SPD", 105],
  ["ATK SPD", 95],
  ["MP Regen", 3],
  ["Healing", 100],
  ["Cooldown Reduction", "0%"],
  ["HP Regen", 0],
  ["Lifesteal", "0%"],
];
var SELENE_SK = [
  { k: "U", n: "Radiant Blessing", t: "Shield {b600}% Healing dan ATK +{b20}% pada sekutu yang dituju.", mp: 0, en: 0 },
  { k: "1", n: "Healing Grace", t: "Memulihkan HP sekutu sebesar {b400}% Healing.", mp: 12, en: 7 },
  { k: "2", n: "Sacred Field", t: "Area lingkaran selama {r5} detik: slow {s50}% dan ATK musuh -{s20}% selama di dalam. Efek hilang saat lingkaran habis atau musuh keluar (termasuk melompat).", mp: 20, en: 19 },
];
var SELENE_TL = [
  { n: "Sacred Wisdom", t: "Healing +8% dan HP +5%." },
  { n: "Merciful Touch", t: "Sekutu yang dipulihkan mendapat Mercy 4 detik (damage berikutnya -5%). Sekali per 6 detik tiap sekutu." },
  { n: "Lightbearer's Covenant", t: "Saat memakai Radiant Blessing, sekutu di sekitar mendapat 30% Shield Ulti dan damage diterima -8% selama 5 detik." },
];
/* Teks skill: {d..} damage 2x, {b..} buff/heal/shield 2x, {s..} debuff 1,5x, {r..} durasi 1,5x di level maks; cooldown -20% (Ulti tanpa cooldown). */
var SELENE_SK_BASE = [
  { max: 5 },
  { cd: 5, max: 10 },
  { cd: 14, max: 10 },
];
/* Growth Rate per stat (urutan sama dengan SELENE_ST), pola sama seperti Nia */
var CHDEF = {
  selene: {
    aff: 'LGT',
    base: [900, 100, 100, 65, 50, 5, 105, 95, 3, 100, 0, 0, 0],
    unit: ['', '', '', '', '%', '%', '', '', '', '', '%', '', '%'],
    growth: [90, 0, 10, 6.5, 0.3, 0.1, 0.5, 0, 0, 0, 0, 0, 0],
  },
};
var SELENE_PAS = {
  n: "Light's Protection",
  t: "Pasif: Saat HP di bawah 20%, mendapat Shield 350% Healing selama 15 detik. Cooldown 120 detik. Energi Ulti +1% tiap 10% HP sekutu yang dipulihkan.",
};

export { CHDEF, SELENE_PAS, SELENE_SK, SELENE_SK_BASE, SELENE_ST, SELENE_TL };
