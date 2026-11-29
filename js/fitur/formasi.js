/** Halaman Formation. */
import { closePage } from './halaman.js';
import { bukaMenu } from './menu.js';
import { closeShop } from './shop.js';
import { $ } from '../inti/dom.js';
import { saveGame } from '../inti/simpanan.js';
import { go } from '../inti/transisi.js';
import { Char } from '../sistem/karakter.js';
import { closeAll, dMenu, pMail, pasangSegera } from '../ui/popup.js';
import { updRes } from '../ui/profil.js';

/* ---- Char: halaman formasi (tampilan karakter & daftar karakter dihapus dulu) ---- */

var cpEl = $('#cp'),
  cpSlot = null;
function renderFormasi() {
  updRes();
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cpfb'), function (b) {
    b.classList.toggle('sel', Number(b.getAttribute('data-f')) === Char.formAktif());
  });
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cps'), function (b) {
    b.classList.toggle('sel', cpSlot === Number(b.getAttribute('data-i')));
  });
}
function openChar() {
  closeAll();
  closeShop();
  closePage();
  cpSlot = null;
  closeCpPop();
  renderFormasi();
  cpEl.classList.add('on');
}
function closeChar() {
  cpEl.classList.remove('on');
  closeCpPop();
}
function openCpPop(t) {
  $('#cpPopT').textContent = t;
  $('#cpPopB').textContent = 'Halaman ' + t + ' masih kosong.';
  $('#cpPop').classList.add('on');
  $('#cpOv').classList.add('on');
}
function closeCpPop() {
  $('#cpPop').classList.remove('on');
  $('#cpOv').classList.remove('on');
}
function pasangFormasi() {
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cpfb'), function (b) {
    b.addEventListener('click', function () {
      var n = Number(b.getAttribute('data-f'));
      if (n === Char.formAktif()) return;
      Char.setForm(n);
      saveGame();
      cpSlot = null;
      renderFormasi();
    });
  });
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cps'), function (b) {
    b.addEventListener('click', function () {
      var i = Number(b.getAttribute('data-i'));
      cpSlot = cpSlot === i ? null : i;
      renderFormasi();
    });
  });
  $('#cBack').addEventListener('click', function () {
    go(closeChar);
  });
  $('#cHome').addEventListener('click', function () {
    go(closeChar);
  });
  $('#cGear').addEventListener('click', bukaMenu);
  pasangSegera(cpEl);
  $('#cpSkill .orb').innerHTML = $('#bSkill .orb').innerHTML; /* ikon Skill sama seperti di lobi */
  $('#cpChar').addEventListener('click', function () {
    openCpPop('Char');
  });
  $('#cpSkill').addEventListener('click', function () {
    openCpPop('Skill');
  });
  $('#cpPopX').addEventListener('click', closeCpPop);
  $('#cpOv').addEventListener('click', closeCpPop);
  document.querySelector('.nav[aria-label="Formation"]').addEventListener('click', function () {
    go(openChar);
  });
  window.addEventListener(
    'keydown',
    function (e) {
      if (e.key !== 'Escape' || !cpEl.classList.contains('on')) return;
      if ($('#cpPop').classList.contains('on')) {
        closeCpPop();
        return;
      }
      if (!(dMenu.classList.contains('open') || pMail.classList.contains('open'))) go(closeChar);
    },
    true,
  );
}

export { closeChar, pasangFormasi };
