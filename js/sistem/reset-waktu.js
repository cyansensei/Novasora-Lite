/** Reset task harian dan mingguan. */
import { DATA, saveGame } from '../inti/simpanan.js';
import { ago, today, weekKey } from '../inti/waktu.js';

function rollover() {
  var t = today(),
    w = weekKey(),
    ch = false;
  if (DATA.last !== t) {
    DATA.tasks.daily.forEach(function (x) {
      x.done = 0;
      x.claimed = false;
      x.xg = 0;
    });
    DATA.xpToday = 0;
    if (DATA.lastComplete !== ago() && DATA.lastComplete !== t) DATA.streak = 0;
    DATA.last = t;
    ch = true;
  }
  if (DATA.lastWeek !== w) {
    DATA.tasks.weekly.forEach(function (x) {
      x.done = 0;
      x.claimed = false;
    });
    DATA.lastWeek = w;
    ch = true;
  }
  if (ch) saveGame();
  return ch;
}

export { rollover };
