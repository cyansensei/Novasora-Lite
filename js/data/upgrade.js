/** Biaya, batas level, dan konstanta upgrade. */
var STAR_COST = [1, 1, 1]; /* Talent Insignia untuk membuka Star 1 / 2 / 3 */
var STAR_CAP = [30, 40, 50],
  W_MAX = 50; /* batas level Unique Weapon per Star terbuka */
var UPC = {
  caps: [20, 30, 40, 50, 60, 70, 80, 90],
  asc: [
    [20, 2000],
    [40, 4000],
    [80, 7000],
    [160, 11000],
    [256, 16000],
    [384, 23000],
    [512, 32000],
  ],
  skill: {
    max: 10,
    rec: [
      [[1, 2]],
      [[1, 3]],
      [
        [2, 2],
        [1, 4],
      ],
      [
        [2, 3],
        [1, 6],
      ],
      [
        [3, 2],
        [2, 4],
        [1, 8],
      ],
      [
        [3, 3],
        [2, 6],
        [1, 12],
      ],
      [
        [4, 2],
        [3, 4],
        [2, 8],
      ],
      [
        [4, 3],
        [3, 6],
        [2, 12],
      ],
      [
        [5, 4],
        [4, 8],
        [3, 16],
      ],
    ],
    coin: [1000, 1500, 2500, 4000, 6000, 9000, 13000, 18000, 25000],
  },
  ult: {
    max: 5,
    rec: [
      [[1, 2]],
      [
        [2, 2],
        [1, 4],
      ],
      [
        [3, 3],
        [2, 6],
        [1, 12],
      ],
      [
        [5, 4],
        [4, 8],
        [3, 16],
      ],
    ],
    coin: [2000, 5000, 10000, 20000],
  },
  pas: {
    max: 5,
    rec: [
      [[1, 2]],
      [
        [2, 3],
        [1, 6],
      ],
      [
        [3, 4],
        [2, 8],
        [1, 16],
      ],
      [
        [4, 4],
        [3, 8],
        [2, 16],
      ],
    ],
    coin: [1500, 3000, 6000, 12000],
    core: [4, 16, 64, 256],
  },
};
/* Kurva stat (aturan universal): HP, ATK, DEF naik 12,5x di Lv.90 dengan kurva pangkat 1,3 (melonjak sedikit di level tinggi).
     Stat lain (SPD, Crit Rate, Crit DMG, MP) tetap linear. Rumus: dasar x (1 + (12,5 - 1) x ((Lv - 1) / (90 - 1)) ^ 1,3) */

var CURVE_MAX_MUL = 12.5,
  CURVE_POW = 1.3,
  CURVE_STATS = [0, 2, 3]; /* indeks HP, ATK, DEF */
/* tombol buka Star: Star dibuka terpisah dari level (boleh meski level masih rendah), berurutan */
/* Bonus stat Unique Weapon (naik tiap level). i = indeks stat di NIA_ST: 0 HP, 2 ATK, 3 DEF, 5 Crit Rate. Nilai = base + (Lv-1) x g */

var WP_BONUS = [
  { i: 2, base: 10, g: 2 },
  { i: 0, base: 60, g: 8 },
  { i: 3, base: 5, g: 0.8 },
  { i: 5, base: 0.5, g: 0.1 },
];

export { CURVE_MAX_MUL, CURVE_POW, CURVE_STATS, STAR_CAP, STAR_COST, UPC, WP_BONUS, W_MAX };
