/** Task harian & mingguan: kartu, klaim, bonus, dan streak. */
import { give, queueReward } from './hadiah.js';
import { afterChange, pgSub } from './halaman.js';
import { $, esc, fmt } from '../inti/dom.js';
import { DATA } from '../inti/simpanan.js';
import { ago, today, weekKey } from '../inti/waktu.js';
import { DIFF, addExp, expOf, wOf } from '../sistem/exp.js';
import { askConfirm } from '../ui/konfirmasi.js';
import { toast } from '../ui/toast.js';

function grantProgress(it) {
  var tgt = Math.round((expOf(it) * Math.min(it.done, it.goal)) / it.goal),
    d = tgt - (it.xg || 0);
  if (d > 0) {
    it.xg = (it.xg || 0) + d;
    DATA.xpToday = (DATA.xpToday || 0) + d;
    var up = addExp(d);
    toast('+' + d + ' EXP' + (up ? ' · Level ' + DATA.player.level + '!' : ''));
  }
}
function chipsOf(r, dx, w, mode) {
  var h = '';
  if (mode !== 'dia') h += '<span class="chip"><svg><use href="#i-credit"/></svg>' + fmt(r.c) + '</span>';
  if (mode !== 'bonus') h += '<span class="chip"><svg><use href="#i-gem"/></svg>' + fmt(r.d) + '</span>';
  if (mode !== 'dia')
    h += '<span class="chip">EXP ' + fmt(dx != null ? dx : r.x) + (dx != null ? ' · ' + DIFF[w] : '') + '</span>';
  return h;
}
function dailyStreak() {
  var L = DATA.tasks.daily;
  if (
    !L.length ||
    DATA.lastComplete === today() ||
    !L.every(function (x) {
      return x.claimed;
    })
  )
    return;
  DATA.streak = DATA.lastComplete === ago() ? DATA.streak + 1 : 1;
  DATA.lastComplete = today();
  DATA.best = Math.max(DATA.best, DATA.streak);
  setTimeout(function () {
    toast('Semua task harian selesai! Streak ' + DATA.streak + ' hari');
  }, 3700);
}
function completeTask(it) {
  if (it.claimed) return;
  var xp = it.reward.x;
  if (pgSub === 'daily') {
    xp = Math.max(0, expOf(it) - (it.xg || 0));
    it.xg = (it.xg || 0) + xp;
    DATA.xpToday = (DATA.xpToday || 0) + xp;
  }
  it.done = 1;
  it.claimed = true;
  DATA.stats.tasks = (DATA.stats.tasks || 0) + 1;
  give({ c: it.reward.c, d: 0, x: xp });
  if (pgSub === 'daily') dailyStreak();
  afterChange();
}
function bonusInfo() {
  var daily = pgSub === 'daily',
    list = DATA.tasks[pgSub],
    key = daily ? 'dailyDia' : 'weeklyDia',
    stamp = daily ? today() : weekKey();
  var n = list.length,
    c = list.filter(function (x) {
      return x.claimed;
    }).length,
    allDone = n > 0 && c === n,
    got = allDone && DATA[key] === stamp;
  return {
    daily: daily,
    list: list,
    key: key,
    stamp: stamp,
    n: n,
    c: c,
    allDone: allDone,
    got: got,
    ready: allDone && !got,
  };
}
function claimBonus() {
  var S = bonusInfo();
  if (!S.ready) return;
  var sum = Math.max(0, Math.floor(Number(DATA.taskDia[pgSub])) || 0);
  DATA[S.key] = S.stamp;
  DATA.diamond += sum;
  queueReward({ c: 0, d: sum, x: 0 }, 0);
  afterChange();
}
function claimAll() {
  var S = bonusInfo(),
    pend = S.list.filter(function (x) {
      return !x.claimed;
    });
  if (!pend.length) {
    claimBonus();
    return;
  }
  askConfirm(
    {
      title: 'Claim All?',
      text:
        pend.length +
        ' task yang belum selesai akan ditandai selesai dan hadiahnya langsung diberikan. Bonus diamond diambil dengan klik lagi. Tidak bisa dibatalkan.',
      ok: 'Claim All',
    },
    function () {
      pend.forEach(function (it) {
        completeTask(it);
      });
      /* diamond bonus baru bisa diklaim setelah semua task selesai, jadi harus diklik lagi */
    },
  );
}
function ibox(ic, txt) {
  return '<span class="ib">' + ic + '<i class="ibx">x' + txt + '</i></span>';
}
function taskCard(it) {
  var daily = pgSub === 'daily',
    r = it.reward;
  var xp = daily ? expOf(it) : r.x,
    v = it.claimed ? 1 : 0,
    info = [];
  info.push(daily ? DIFF[wOf(it)] : 'Minggu ini');
  return (
    '<div class="tkb"><div class="tkt"><span class="tkn">' +
    esc(it.name) +
    '</span></div>' +
    '<div class="tkp"><div class="tkc"><span>Count</span><b>' +
    v +
    ' / 1</b></div><div class="tkbar"><i style="width:' +
    v * 100 +
    '%"></i></div></div>' +
    '<div class="tkrw">' +
    (r.c ? ibox('<svg><use href="#i-credit"/></svg>', fmt(r.c)) : '') +
    (xp ? ibox('<em>EXP</em>', fmt(xp)) : '') +
    '</div></div>'
  );
}
function renderTaskBar() {
  var S = bonusInfo(),
    bot = $('#pgBot'),
    pend = S.n - S.c,
    all = S.got;
  bot.classList.toggle('done', all);
  bot.innerHTML =
    '<div class="bpanel"><div class="bm"><div class="bl"><b>Complete at least ' +
    S.n +
    ' ' +
    (S.daily ? 'Daily' : 'Weekly') +
    ' Task(s)</b><span>Count <b>' +
    S.c +
    ' / ' +
    S.n +
    '</b></span></div>' +
    '<div class="bbar' +
    (S.allDone ? ' full' : '') +
    '"><i style="width:' +
    (S.n ? Math.round((S.c / S.n) * 100) : 0) +
    '%"></i></div></div>' +
    '<span class="btile"><svg><use href="#i-gem"/></svg><em>x' +
    fmt(DATA.taskDia[pgSub] || 0) +
    '</em></span>' +
    '<button class="bclaim' +
    (S.got ? ' got' : '') +
    '" id="bBonus"' +
    (S.ready ? '' : ' disabled') +
    '>' +
    (S.got ? 'Complete' : 'Claim') +
    '</button></div>' +
    '<button class="bbig" id="bAll"' +
    (pend > 0 || S.ready ? '' : ' disabled') +
    '>Claim All</button>';
}
function pasangTask() {
  $('#pgBot').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.id === 'bBonus') claimBonus();
    else if (b.id === 'bAll') claimAll();
  });
}

export { chipsOf, completeTask, grantProgress, pasangTask, renderTaskBar, taskCard };
