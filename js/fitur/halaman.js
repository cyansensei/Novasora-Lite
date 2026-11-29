/** Kerangka halaman bersama (Task, Recruit, Char, Craft, Skill, Social). */
import { KIND } from '../data/halaman.js';
import { renderDaftarKarakter } from './daftar-karakter.js';
import { closeChar } from './formasi.js';
import { give } from './hadiah.js';
import { syncLobby } from './lobi.js';
import { bukaMenu } from './menu.js';
import { closePop, openProg } from './progres.js';
import { closeShop, shopEl } from './shop.js';
import { chipsOf, completeTask, grantProgress, renderTaskBar, taskCard } from './task.js';
import { $, esc } from '../inti/dom.js';
import { DATA, saveGame } from '../inti/simpanan.js';
import { go } from '../inti/transisi.js';
import { dailyBudget, dailyItems, expOf, wOf } from '../sistem/exp.js';
import { askConfirm } from '../ui/konfirmasi.js';
import { closeAll, dMenu, pMail, pasangSegera } from '../ui/popup.js';
import { updRes } from '../ui/profil.js';

function isDay(it, k) {
  return k === 'task' && pgSub === 'daily';
}
/* ---- halaman Challenge / Achievement / Task ---- */

var pgBar;
var pgT;
var pg;
function setDir(root, d) {
  var m = { u: ['0px', '14px'], d: ['0px', '-14px'], r: ['26px', '0px'], l: ['-26px', '0px'] }[d] || ['0px', '14px'];
  root.style.setProperty('--dx', m[0]);
  root.style.setProperty('--dy', m[1]);
}
var pgKind = 'task',
  pgSub = 'daily',
  pgAnim = false,
  pgDir = 'u';
function glist(k) {
  if (k === 'skill' || k === 'craft' || k === 'inv' || k === 'char' || k === 'social') return [];
  return k === 'task' ? DATA.tasks[pgSub] : k === 'chal' ? DATA.chals : DATA.achs;
}
function mval(m) {
  return Math.min(m.goal, m.prog || 0);
}
function afterChange() {
  saveGame();
  updRes();
  syncLobby();
  renderPage();
}
function renderPage() {
  var anim = pgAnim,
    bot = $('#pgBot');
  pgAnim = false;
  if (anim) setDir(pg, pgDir);
  pgDir = 'u';
  var L = $('#pgList'),
    k = pgKind,
    list = glist(k),
    sc = anim ? 0 : L.scrollTop,
    claimed = 0;
  L.innerHTML = '';
  L.classList.remove('anim-in');
  bot.classList.remove('anim-bot');
  if (anim && k === 'task') bot.classList.add('anim-bot');
  list.forEach(function (it) {
    if (it.claimed || it.fin) claimed++;
  });
  $('#pgSum').textContent =
    k === 'task'
      ? (pgSub === 'daily' ? 'Hari ini ' : 'Minggu ini ') + claimed + '/' + list.length + ' task selesai'
      : k === 'ach' || k === 'chal' || k === 'skill' || k === 'craft' || k === 'inv' || k === 'char' || k === 'social'
        ? ''
        : 'Diklaim ' + claimed + '/' + list.length;
  if (k === 'task' && pgSub === 'daily')
    $('#pgSum').textContent += ' · EXP ' + (DATA.xpToday || 0) + '/' + dailyBudget(dailyItems().length);
  if (k === 'task') renderTaskBar();
  if (k === 'char') {
    renderDaftarKarakter(L, anim);
    return;
  }
  if (!list.length) {
    L.innerHTML =
      '<div class="pgempty">' +
      (k === 'ach'
        ? 'Halaman Formation masih kosong.'
        : k === 'chal' || k === 'skill' || k === 'craft' || k === 'inv' || k === 'char' || k === 'social'
          ? 'Halaman ' + KIND[k].n + ' masih kosong.'
          : 'Belum ada ' + KIND[k].n + '.') +
      '</div>';
    if (anim) L.classList.add('anim-in');
    return;
  }
  list.forEach(function (it) {
    var cnt = k === 'task',
      v = cnt ? it.done : mval(it, k),
      g = it.goal,
      ready = v >= g && !it.claimed,
      c = document.createElement('div');
    c.className = (k === 'task' ? 'tk' : 'pc') + (it.claimed || it.fin ? ' ok' : '');
    c.innerHTML =
      k === 'task'
        ? taskCard(it)
        : '<span class="pci"><svg><use href="#' +
          KIND[k].ic +
          '"/></svg></span><div class="pcm"><div class="pcn">' +
          esc(it.name) +
          '</div>' +
          (k === 'task'
            ? '<div class="pcb"><span>' + (it.claimed ? 'Sudah selesai' : 'Belum selesai') + '</span></div>'
            : '<div class="pcb"><div class="b2"><i style="width:' +
              Math.min(100, Math.round((v / g) * 100)) +
              '%"></i></div><span>' +
              Math.min(v, g) +
              '/' +
              g +
              '</span></div>') +
          '<div class="pcr">' +
          chipsOf(
            it.reward,
            isDay(it, k) ? expOf(it) : null,
            wOf(it),
            k === 'chal' || k === 'ach' ? 'dia' : k === 'task' ? 'bonus' : '',
          ) +
          '</div></div>';
    var act = function (label, cls, fn, dis) {
      var b = document.createElement('button');
      b.className = (k === 'task' ? 'tkbtn ' : 'pbt ') + cls;
      b.textContent = label;
      b.disabled = !!dis;
      if (fn)
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          fn(e);
        });
      (k === 'task' ? c.querySelector('.tkb') : c).appendChild(b);
      return b;
    };
    if (it.claimed) act('Selesai ✓', '', null, true);
    else if (k === 'task') {
      act('Selesai', 'gold', function () {
        askConfirm(
          {
            title: 'Selesaikan task?',
            text: '“' + it.name + '” ditandai selesai dan hadiahnya langsung diberikan. Tidak bisa dibatalkan.',
            ok: 'Selesai',
          },
          function () {
            completeTask(it);
          },
        );
      });
    } else if (ready)
      act('Klaim', 'gold', function () {
        {
          it.claimed = true;
          if (k === 'task') {
            DATA.stats.tasks = (DATA.stats.tasks || 0) + 1;
            give({ c: it.reward.c, d: 0, x: isDay(it, k) ? 0 : it.reward.x });
          } else give({ c: 0, d: it.reward.d, x: 0 });
          afterChange();
        }
      });
    else if (cnt) {
      if (it.done > 0)
        act('−', 'sm', function () {
          it.done--;
          afterChange();
        });
      act('+1', '', function () {
        it.done++;
        if (isDay(it, k)) grantProgress(it);
        afterChange();
      });
    } else
      act('Progres', '', function () {
        openProg(it, k);
      });
    if ((k === 'chal' || k === 'ach') && !it.claimed) {
      c.classList.add('tap');
      c.addEventListener('click', function () {
        openProg(it, k);
      });
    }
    L.appendChild(c);
  });
  L.scrollTop = sc;
  if (anim) L.classList.add('anim-in');
}
function paintSeg() {
  var sg = $('#pgSeg');
  sg.style.display = pgKind === 'task' ? 'flex' : 'none';
  pg.classList.toggle('hasseg', pgKind === 'task');
  pg.classList.toggle('istask', pgKind === 'task');
  pg.classList.toggle('ischar', pgKind === 'char');
  Array.prototype.forEach.call(sg.querySelectorAll('button'), function (b) {
    b.classList.toggle('on', b.getAttribute('data-s') === pgSub);
  });
}
function openPage(k) {
  closeAll();
  closeShop();
  closeChar();
  pgKind = k;
  pgT.textContent = KIND[k].n;
  updRes();
  paintSeg();
  pgAnim = true;
  renderPage();
  pg.classList.add('on');
}
function closePage() {
  closePop();
  pg.classList.remove('on');
}
function animasikanHalaman(arah) {
  pgAnim = true;
  pgDir = arah;
}
function pasangHalaman() {
  pgBar = $('#shop .sbar').cloneNode(true);
  Array.prototype.forEach.call(pgBar.querySelectorAll('[id]'), function (e) {
    e.id = 'p' + e.id.slice(1);
  });
  pgT = pgBar.querySelector('.stitle');
  pgT.id = 'pTitle';
  pgT.innerHTML = '';
  pg = document.createElement('section');
  pg.id = 'pg';
  pg.innerHTML =
    '<div class="pgsum" id="pgSum"></div><div class="pgseg" id="pgSeg"><button data-s="daily">Harian</button><button data-s="weekly">Mingguan</button></div><div class="chbar" id="chBar"><span class="chsp"></span><div class="chtabs" id="chTabs"><button data-f="all" class="on">Semua</button><button data-f="front">Front</button><button data-f="mid">Middle</button><button data-f="back">Back</button></div><button class="chflt" id="chFlt" aria-label="Filter"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4-2v-4z"/></svg>Filter</button></div><div class="pglist" id="pgList"></div><div class="pgbot" id="pgBot"></div>';
  pg.insertBefore(pgBar, pg.firstChild);
  shopEl.parentNode.insertBefore(pg, $('#ov'));
  pg.insertAdjacentHTML(
    'beforeend',
    '<div id="pgOv"><div class="pgpop" id="pgPop" role="dialog" aria-label="Progres"></div></div>',
  );
  Array.prototype.forEach.call($('#pgSeg').querySelectorAll('button'), function (b) {
    b.addEventListener('click', function () {
      if (pgSub === b.getAttribute('data-s')) return;
      pgDir = b.getAttribute('data-s') === 'weekly' ? 'r' : 'l';
      pgSub = b.getAttribute('data-s');
      $('#pgList').scrollTop = 0;
      paintSeg();
      pgAnim = true;
      renderPage();
    });
  });
  $('#pBack').addEventListener('click', function () {
    go(closePage);
  });
  $('#pHome').addEventListener('click', function () {
    go(closePage);
  });
  $('#pGear').addEventListener('click', bukaMenu);
  pasangSegera(pg);
  window.addEventListener(
    'keydown',
    function (e) {
      if (e.key !== 'Escape' || !pg.classList.contains('on')) return;
      if ($('#pgOv').classList.contains('on')) {
        closePop();
        return;
      }
      if (!(dMenu.classList.contains('open') || pMail.classList.contains('open'))) go(closePage);
    },
    true,
  );
}

export { afterChange, animasikanHalaman, closePage, openPage, pasangHalaman, pgSub, renderPage };
