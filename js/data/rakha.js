/** Data karakter Raven (id lama: rakha) (Fighter, Fire): stat, skill, pasif, talent, dan growth. Format sama dengan nia.js. */
var RAKHA_ST = [
  ["HP", 1000],
  ["MP", 60],
  ["ATK", 120],
  ["DEF", 70],
  ["Crit DMG", "55%"],
  ["Crit Rate", "8%"],
  ["SPD", 100],
  ["ATK SPD", 100],
  ["MP Regen", 2],
  ["Healing", 10],
  ["Cooldown Reduction", "0%"],
  ["HP Regen", 0],
  ["Lifesteal", "0%"],
];
var RAKHA_SK = [
  { k: "U", n: "Inferno Field", t: "Menghantamkan pedang ke tanah, menciptakan area bara api: {d900}% ATK, slow {s30}% selama {r2} detik, dan burning {d100}% ATK per detik selama {r5} detik.", mp: 0, en: 0 },
  { k: "1", n: "Ember Slash", t: "Mengayunkan pedang dengan damage {d300}% ATK.", mp: 5, en: 5 },
  { k: "2", n: "Flame Leap", t: "Melompat ke area yang ditentukan ({d175}% ATK, slow {s10}% selama {r3} detik), lalu tebasan melingkar {d225}% ATK (total {d400}% ATK).", mp: 14, en: 12 },
];
var RAKHA_TL = [
  { n: "Cinder Heart", t: "ATK +5% dan HP +8%." },
  { n: "Scorching Resolve", t: "Menyerang musuh ber-Burning memberi 1 Resolve Stack 5 detik (maks 5). Tiap stack Lifesteal +2%." },
  { n: "Unyielding Flame", t: "Saat Last Stand aktif, memulihkan 3% Max HP tiap 2 detik." },
];
/* Teks skill: {d..} damage 2x, {b..} buff/heal/shield 2x, {s..} debuff 1,5x, {r..} durasi 1,5x di level maks; cooldown -20% (Ulti tanpa cooldown). */
var RAKHA_SK_BASE = [
  { max: 5 },
  { cd: 4, max: 10 },
  { cd: 10, max: 10 },
];
/* Growth Rate per stat (urutan sama dengan RAKHA_ST), pola sama seperti Nia */
var CHDEF = {
  rakha: {
    aff: 'FIR',
    base: [1000, 60, 120, 70, 55, 8, 100, 100, 2, 10, 0, 0, 0],
    unit: ['', '', '', '', '%', '%', '', '', '', '', '%', '', '%'],
    growth: [100, 0, 12, 7, 0.3, 0.1, 0.5, 0, 0, 0, 0, 0, 0],
  },
};
var RAKHA_PAS = {
  n: "Last Stand",
  t: "Pasif: Damage mematikan menyisakan HP 1% dan Raven kebal 10 detik; ATK SPD +25%, ATK +30%, Crit DMG +30%, Lifesteal +15%. Jika HP tidak pulih sampai 50% sebelum waktu habis, ia pingsan. 1x per battle.",
};

export { CHDEF, RAKHA_PAS, RAKHA_SK, RAKHA_SK_BASE, RAKHA_ST, RAKHA_TL };
