/** Data karakter Cyan (id lama: vex) (Assassin, Physical): stat, skill, pasif, talent, dan growth. Format sama dengan nia.js. */
var VEX_ST = [
  ["HP", 700],
  ["MP", 60],
  ["ATK", 150],
  ["DEF", 40],
  ["Crit DMG", "70%"],
  ["Crit Rate", "15%"],
  ["SPD", 125],
  ["ATK SPD", 110],
  ["MP Regen", 2],
  ["Healing", 10],
  ["Cooldown Reduction", "0%"],
  ["HP Regen", 0],
  ["Lifesteal", "0%"],
];
var VEX_SK = [
  { k: "U", n: "Phantom Edge", t: "Melemparkan pedang lurus dan memberikan damage {d900}% - {d1600}% ATK berdasarkan jarak; makin jauh makin besar.", mp: 0, en: 0 },
  { k: "1", n: "Shadow Dash", t: "Bergerak menembus target ({d225}% ATK), lalu menebas dari belakang ({d175}% ATK), total {d400}% ATK.", mp: 8, en: 9 },
  { k: "2", n: "Flying Blade", t: "Menerbangkan pedang ke target selama {r3} detik dengan damage {d425}% ATK.", mp: 12, en: 14 },
];
var VEX_TL = [
  { n: "Lethal Precision", t: "Crit Rate +5% dan Crit DMG +10%." },
  { n: "Phantom Trace", t: "Saat Counter Dash memantulkan damage atau Shadow Dash menembus musuh, musuh mendapat Phantom Trace 5 detik. Damage Cyan +6% ke musuh itu." },
  { n: "Perfect Execution", t: "Mengalahkan musuh ber-Phantom Trace memulihkan 10% MP dan SPD +10% selama 4 detik." },
];
/* Teks skill: {d..} damage 2x, {b..} buff/heal/shield 2x, {s..} debuff 1,5x, {r..} durasi 1,5x di level maks; cooldown -20% (Ulti tanpa cooldown). */
var VEX_SK_BASE = [
  { max: 5 },
  { cd: 6, max: 10 },
  { cd: 10, max: 10 },
];
/* Growth Rate per stat (urutan sama dengan VEX_ST), pola sama seperti Nia */
var CHDEF = {
  vex: {
    aff: 'PHY',
    base: [700, 60, 150, 40, 70, 15, 125, 110, 2, 10, 0, 0, 0],
    unit: ['', '', '', '', '%', '%', '', '', '', '', '%', '', '%'],
    growth: [70, 0, 15, 4, 0.3, 0.1, 0.5, 0, 0, 0, 0, 0, 0],
  },
};
var VEX_PAS = {
  n: "Counter Dash",
  t: "Pasif: Saat Dash, damage yang diterima berkurang 25% dan 25% damage dipantulkan ke penyerang.",
};

export { CHDEF, VEX_PAS, VEX_SK, VEX_SK_BASE, VEX_ST, VEX_TL };
