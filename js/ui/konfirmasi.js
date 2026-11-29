/** Popup konfirmasi umum. */
import { $ } from '../inti/dom.js';

/* ---- popup konfirmasi umum: askConfirm({ title, text, ok, danger }, onOk) ---- */

var cfCb = null,
  cfT0 = 0;
function closeConfirm() {
  $('#cfOv').classList.remove('on');
  cfCb = null;
}
function askConfirm(o, cb) {
  $('#cfT').textContent = o.title;
  $('#cfX').textContent = o.text || '';
  var y = $('#cfYes');
  y.textContent = o.ok || 'Ya';
  y.classList.toggle('danger', !!o.danger);
  cfCb = cb;
  cfT0 = Date.now();
  $('#cfOv').classList.add('on');
}
function pasangKonfirmasi() {
  $('#stage').insertAdjacentHTML(
    'beforeend',
    '<div id="cfOv"><div class="cfpop" role="alertdialog" aria-modal="true"><div class="cft" id="cfT"></div><div class="cfx" id="cfX"></div>' +
      '<div class="cfa"><button type="button" class="spbtn alt" id="cfNo">Batal</button><button type="button" class="spbtn" id="cfYes"></button></div></div></div>',
  );
  $('#cfNo').addEventListener('click', closeConfirm);
  $('#cfYes').addEventListener('click', function () {
    if (Date.now() - cfT0 < 350) return;
    var f = cfCb;
    closeConfirm();
    if (f) f();
  });
  $('#cfOv').addEventListener('click', function (e) {
    if (e.target === this) closeConfirm();
  });
  window.addEventListener(
    'keydown',
    function (e) {
      if (e.key === 'Escape' && $('#cfOv').classList.contains('on')) {
        e.stopImmediatePropagation();
        e.preventDefault();
        closeConfirm();
      }
    },
    true,
  );
}

export { askConfirm, pasangKonfirmasi };
