/** Progres pemain (DATA): muat, migrasi data lama, dan simpan ke localStorage. */
import { defGame } from '../data/awal.js';
import { EQ_DEF } from '../data/equipment.js';
import { IV_ITEMS } from '../data/item.js';

var DATA = { energy: [19, 240] }; /* sisanya diisi muatSimpanan() */
var sv;
var base0;
function saveGame() {
  try {
    var o = {};
    Object.keys(base0).forEach(function (k) {
      o[k] = DATA[k];
    });
    localStorage.setItem('rpg_game', JSON.stringify(o));
  } catch (e) {}
}
function muatSimpanan() {
  sv = null;
  try {
    sv = JSON.parse(localStorage.getItem('rpg_game'));
  } catch (e) {}
  base0 = defGame();
  Object.keys(base0).forEach(function (k) {
    DATA[k] = sv && sv[k] !== undefined ? sv[k] : base0[k];
  });
  if (!DATA.chars || !DATA.chars.length) DATA.chars = base0.chars;
  if (!Array.isArray(DATA.forms) || DATA.forms.length !== 4) DATA.forms = base0.forms;
  DATA.forms = DATA.forms.map(function (f) {
    var r = [];
    for (var i = 0; i < 4; i++) {
      var id = f && f[i];
      r.push(
        DATA.chars.some(function (c) {
          return c.id === id;
        })
          ? id
          : null,
      );
    }
    return r;
  });
  if (!(DATA.formSel >= 0 && DATA.formSel <= 3)) DATA.formSel = 0;
  if (!DATA.prog || typeof DATA.prog !== 'object') DATA.prog = {};
  if (!DATA.inv || typeof DATA.inv !== 'object') DATA.inv = base0.inv;
  Object.keys(DATA.inv).forEach(function (k) {
    if (k.indexOf('EQ_') === 0) delete DATA.inv[k];
  }); /* sisa versi lama: equipment tidak lagi memakai jumlah */
  IV_ITEMS.forEach(function (it) {
    if (DATA.inv[it.id] === undefined) DATA.inv[it.id] = base0.inv[it.id];
  });
  if (!Array.isArray(DATA.eq)) DATA.eq = base0.eq;
  (function () {
    var seen = {},
      n = 0;
    DATA.eq = DATA.eq
      .filter(function (e) {
        return e && EQ_DEF[e.id];
      })
      .map(function (e) {
        var mx = EQ_DEF[e.id].max_level,
          lv = Math.floor(Number(e.lv));
        if (!(lv >= 1)) lv = 1;
        if (lv > mx) lv = mx;
        var uid =
          typeof e.uid === 'string' && e.uid && !seen[e.uid] ? e.uid : 'e' + (++n + 1000 + (Date.now() % 100000));
        seen[uid] = 1;
        return { uid: uid, id: e.id, lv: lv, xp: lv < mx && Number(e.xp) > 0 ? Math.floor(Number(e.xp)) : 0 };
      });
  })();
  (function () {
    /* slot equipment per karakter: 3 slot bebas, tiap equipment hanya boleh dipakai satu slot */
    var es = DATA.eqSlots;
    if (!es || typeof es !== 'object' || Array.isArray(es)) es = DATA.eqSlots = {};
    var used = {};
    Object.keys(es).forEach(function (c) {
      var a = Array.isArray(es[c]) ? es[c] : [];
      es[c] = [0, 1, 2].map(function (i) {
        var u = a[i];
        if (
          typeof u === 'string' &&
          !used[u] &&
          DATA.eq.some(function (e) {
            return e.uid === u;
          })
        ) {
          used[u] = 1;
          return u;
        }
        return null;
      });
    });
  })();
  Object.keys(base0.inv).forEach(function (k) {
    if (typeof DATA.inv[k] !== 'number') DATA.inv[k] = base0.inv[k];
  });
  ['UNI_EXP_01', 'UNI_ASC_01', 'UNI_TALENT_01'].forEach(function (k) {
    delete DATA.inv[k];
  }); /* grade terbawah sudah dihapus */
  if (!DATA.credit1m) {
    DATA.credit = 1000000;
    DATA.credit1m = true;
    saveGame();
  } /* sekali saja: atur Coin ke 1.000.000 */
  DATA.achs = []; /* halaman Formation: dikosongkan dulu */
  DATA.chals = []; /* halaman Recruit (dulu Challenge): dikosongkan dulu */
  delete DATA.targets;
  (DATA.chals || []).forEach(function (x) {
    if (x.name === 'Selesaikan 10 Target') x.name = 'Selesaikan 10 Task';
  });
  DATA.stats = DATA.stats || { done: 0, buys: 0, tasks: 0 };
  DATA.stats.tasks = DATA.stats.tasks || 0;
  if (!DATA.tasks || !DATA.tasks.daily || !DATA.tasks.weekly) DATA.tasks = base0.tasks;
  /* Task dibuat sederhana: hanya sudah / belum (tanpa hitungan "x kali") */

  ['daily', 'weekly'].forEach(function (k) {
    (DATA.tasks[k] || []).forEach(function (x) {
      x.goal = 1;
      x.done = x.claimed ? 1 : 0;
    });
  });
  /* Bonus diamond task = satu pengaturan terpisah per daftar (harian / mingguan), tidak lagi diisi per task.
     Data lama: nilai awal = jumlah diamond semua task, jadi besar bonus tidak berubah. */

  ['daily', 'weekly'].forEach(function (k) {
    var list = DATA.tasks[k] || [];
    if (!DATA.taskDia || typeof DATA.taskDia !== 'object') DATA.taskDia = {};
    if (typeof DATA.taskDia[k] !== 'number') {
      var sum0 = 0;
      list.forEach(function (x) {
        sum0 += (x.reward && x.reward.d) || 0;
      });
      DATA.taskDia[k] = sum0;
    }
    list.forEach(function (x) {
      if (x.reward) x.reward.d = 0;
    });
  });
  /* Challenge & Achievement: hadiah hanya diamond (tanpa credit dan EXP) */

  ['chals', 'achs'].forEach(function (k) {
    (DATA[k] || []).forEach(function (x) {
      if (x.reward) {
        x.reward.c = 0;
        x.reward.x = 0;
      }
      x.prog = x.claimed ? x.goal : Math.min(x.goal, x.prog || 0);
    });
  });
}

export { DATA, muatSimpanan, saveGame };
