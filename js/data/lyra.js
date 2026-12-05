/** Data karakter Nyra (id lama: lyra) (Marksman, Wind): stat, skill, pasif, talent, dan growth. Format sama dengan nia.js. */
var LYRA_ST = [
  ["HP", 750],
  ["MP", 80],
  ["ATK", 145],
  ["DEF", 40],
  ["Crit DMG", "65%"],
  ["Crit Rate", "14%"],
  ["SPD", 110],
  ["ATK SPD", 100],
  ["MP Regen", 2],
  ["Healing", 10],
  ["Cooldown Reduction", "0%"],
  ["HP Regen", 0],
  ["Lifesteal", "0%"],
];
var LYRA_SK = [
  { k: "U", n: "Wind Volley", t: "Basic attack menjadi tiga anak panah (dihitung satu hit), ATK SPD +{b40}% dan Crit Rate +{b20}% selama {r7} detik. Tiap panah {d75}% ATK (total {d225}% ATK per serangan).", mp: 0, en: 0 },
  { k: "1", n: "Gale Arrow", t: "Menembakkan anak panah lurus dengan damage {d300}% ATK.", mp: 7, en: 6 },
  { k: "2", n: "Arrow Rain", t: "Hujan panah pada area yang ditentukan: {d480}% ATK dan slow {s20}% selama {r3} detik.", mp: 16, en: 14 },
];
var LYRA_TL = [
  { n: "Swift Current", t: "ATK SPD +6% dan Crit Rate +4%." },
  { n: "Wind Momentum", t: "Tiap Arrow Stack juga memberi SPD +2% (maks +10%)." },
  { n: "Predator's Focus", t: "Tiap 5 basic attack beruntun ke target sama memberi 1 Focus Mark (maks 3, 5 detik). Tiap Mark damage +4% ke target itu." },
];
/* Teks skill: {d..} damage 2x, {b..} buff/heal/shield 2x, {s..} debuff 1,5x, {r..} durasi 1,5x di level maks; cooldown -20% (Ulti tanpa cooldown). */
var LYRA_SK_BASE = [
  { max: 5 },
  { cd: 5, max: 10 },
  { cd: 12, max: 10 },
];
/* Growth Rate per stat (urutan sama dengan LYRA_ST), pola sama seperti Nia */
var CHDEF = {
  lyra: {
    aff: 'WIN',
    base: [750, 80, 145, 40, 65, 14, 110, 100, 2, 10, 0, 0, 0],
    unit: ['', '', '', '', '%', '%', '', '', '', '', '%', '', '%'],
    growth: [75, 0, 14.5, 4, 0.3, 0.1, 0.5, 0, 0, 0, 0, 0, 0],
  },
};
var LYRA_PAS = {
  n: "Arrow Rhythm",
  t: "Pasif: Tiap 5 basic attack memberi 1 stack Arrow (ATK SPD +5%, maks 5 stack). Tiga anak panah tetap dihitung satu hit.",
};

export { CHDEF, LYRA_PAS, LYRA_SK, LYRA_SK_BASE, LYRA_ST, LYRA_TL };
