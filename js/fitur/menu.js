/** Menu Tab, pengaturan, dan reset progres. */
import { $ } from '../inti/dom.js';
import { askConfirm } from '../ui/konfirmasi.js';
import { closeAll, dMenu, ov, pasangSegera, scrim } from '../ui/popup.js';

/* --- Tab Menu popup mengambang (pengaturan ada di dalamnya) --- */

var curView = 'menu';
var VT = { menu: 'Menu Tab', set: 'Pengaturan' };
var VID = { menu: 'vMenu', set: 'vSet' };
var BACK = { set: 'menu' };
function showView(v) {
  curView = v;
  Object.keys(VID).forEach(function (n) {
    $('#' + VID[n]).classList.toggle('on', n === v);
  });
  $('#dTitle').textContent = VT[v];
  $('#dBack').hidden = v === 'menu';
}
function bukaMenu() {
  closeAll();
  showView('menu');
  dMenu.classList.add('open');
  scrim.classList.add('on', 'lite');
}
function pasangResetProgres() {
  /* ---- reset progres ---- */

  $('#rReset').addEventListener('click', function () {
    askConfirm(
      {
        title: 'Reset progres?',
        text: 'Semua progres, task, dan pengaturan kembali ke awal. Tidak bisa dibatalkan.',
        ok: 'Reset',
        danger: true,
      },
      function () {
        try {
          localStorage.removeItem('rpg_game');
        } catch (e) {}
        location.reload();
      },
    );
  });
}
function pasangMenu() {
  $('#bMenu').addEventListener('click', function () {
    bukaMenu();
  });
  $('#rSet').addEventListener('click', function () {
    showView('set');
  });
  $('#dBack').addEventListener('click', function () {
    showView(BACK[curView] || 'menu');
  });
  pasangSegera(ov);
  Array.prototype.forEach.call(ov.querySelectorAll('[data-sw]'), function (b) {
    b.addEventListener('click', function () {
      b.querySelector('.sw').classList.toggle('on');
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closeAll();
  });
}

export { bukaMenu, pasangMenu, pasangResetProgres };
