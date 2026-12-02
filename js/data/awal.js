/** Isi simpanan untuk pemain baru. */
import { EQ_ORDER } from './equipment.js';
import { IV_ITEMS } from './item.js';
import { today, weekKey } from '../inti/waktu.js';

function RW(c, d, x) {
  return { c: c, d: d, x: x };
}
function eqDefault() {
  return EQ_ORDER.map(function (id, i) {
    return { uid: 'e' + (i + 1), id: id, lv: 1 };
  });
}
function ivDefault() {
  var o = {};
  IV_ITEMS.forEach(function (it) {
    o[it.id] = it.g ? [240, 140, 80, 36, 12][it.g - 1] + it.fi * 3 : 6;
  });
  return o;
}
function defGame() {
  return {
    credit: 1000000,
    credit1m: false,
    diamond: 100,
    xpToday: 0,
    dailyDia: '',
    weeklyDia: '',
    taskDia: null,
    player: { name: 'Cyan', level: 1, exp: 0 },
    streak: 0,
    best: 0,
    stats: { done: 0, buys: 0, tasks: 0 },
    last: today(),
    lastComplete: '',
    lastWeek: weekKey(),
    tasks: {
      daily: [
        { id: 11, name: 'Rapikan Tempat Tidur', goal: 1, done: 0, w: 1, xg: 0, reward: RW(2000, 5, 0), claimed: false },
        { id: 12, name: 'Jalan Kaki 30 Menit', goal: 1, done: 0, w: 3, xg: 0, reward: RW(2000, 5, 0), claimed: false },
        { id: 13, name: 'Tulis Jurnal', goal: 1, done: 0, w: 2, xg: 0, reward: RW(2000, 5, 0), claimed: false },
      ],
      weekly: [
        { id: 21, name: 'Olahraga 3 Kali', goal: 3, done: 0, reward: RW(15000, 30, 80), claimed: false },
        { id: 22, name: 'Beres-beres Rumah', goal: 1, done: 0, reward: RW(15000, 30, 80), claimed: false },
        { id: 23, name: 'Review Mingguan', goal: 1, done: 0, reward: RW(15000, 30, 80), claimed: false },
      ],
    },
    chars: [],
    forms: [
      [null, null, null, null],
      [null, null, null, null],
      [null, null, null, null],
      [null, null, null, null],
    ],
    formSel: 0,
    pir: {} /* karakter di tiap piringan, per form */,
    chals: [],
    achs: [],
    inv: ivDefault(),
    eq: eqDefault(),
    eqSlots: {},
    prog: {},
  };
}

export { defGame };
