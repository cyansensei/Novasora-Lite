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

/* titik tujuan kamera (koordinat sama dengan halaman Char) */
var KAMERA = { x: 360, y: 483, lebar: 340, slotX: 96, slotY: 130 };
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
  cpEl.classList.toggle('focus', cpSlot !== null);
  arahkanKamera();
  geserBelahKetupat();
}
/* belah ketupat piringan terpilih pindah ke letak slot di halaman Char dan membesar ke ukuran aslinya (2x) */
function geserBelahKetupat() {
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cpslot'), function (g) {
    var pilih = cpSlot === Number(g.getAttribute('data-i'));
    g.classList.toggle('sel', pilih);
    g.style.transform = pilih
      ? 'translate(calc(' +
        (KAMERA.slotX - g.offsetLeft) +
        'px - var(--exh, 0px)), ' +
        (KAMERA.slotY - g.offsetTop) +
        'px) scale(2)'
      : '';
  });
}
/* geser & perbesar panggung sampai piringan terpilih menempati posisi dudukan di halaman Char */
function arahkanKamera() {
  var panggung = cpEl.querySelector('.cpstage'),
    b = panggung.querySelector('.cps.sel');
  if (!b) {
    panggung.style.transform = '';
    return;
  }
  /* ukuran mengikuti SVG piringan (260x110): lebar cakram 240, pusat permukaan atas di (130, 48) */
  var k = KAMERA.lebar / ((b.offsetWidth * 240) / 260),
    x = KAMERA.x - (b.offsetLeft + b.offsetWidth / 2) * k,
    y = KAMERA.y - (b.offsetTop + (b.offsetHeight * 48) / 110) * k;
  panggung.style.transform =
    'translate(calc(' + x + 'px - var(--exh, 0px)), calc(' + y + 'px - var(--eyh, 0px))) scale(' + k + ')';
}
function lepasFokus() {
  cpSlot = null;
  renderFormasi();
}
function openChar(dariPlay) {
  closeAll();
  closeShop();
  closePage();
  /* tombol Play di Formation hanya ada kalau dibuka lewat tombol Play di lobi */
  cpEl.classList.toggle('dari-play', dariPlay === true);
  cpEl.classList.add('diam');
  lepasFokus();
  void cpEl.offsetWidth;
  cpEl.classList.remove('diam');
  cpEl.classList.add('on');
}
function closeChar() {
  cpEl.classList.remove('on');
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
    if (cpSlot !== null) lepasFokus();
    else go(closeChar);
  });
  $('#cHome').addEventListener('click', function () {
    go(closeChar);
  });
  $('#cGear').addEventListener('click', bukaMenu);
  pasangSegera(cpEl);
  /* menu Formation: tanpa tombol Play; tombol Play di lobi: dengan tombol Play */
  Array.prototype.forEach.call(document.querySelectorAll('.nav[aria-label="Formation"]'), function (b) {
    b.addEventListener('click', function () {
      go(function () {
        openChar(false);
      });
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('.play'), function (b) {
    b.addEventListener('click', function () {
      go(function () {
        openChar(true);
      });
    });
  });
  /* tombol Play di Formation membuka game Cyan (halaman terpisah) */
  $('#cpPlay').addEventListener('click', function () {
    saveGame();
    window.location.href = 'game/cyan.html';
  });
  window.addEventListener(
    'keydown',
    function (e) {
      if (e.key !== 'Escape' || !cpEl.classList.contains('on')) return;
      if (dMenu.classList.contains('open') || pMail.classList.contains('open')) return;
      if (cpSlot !== null) lepasFokus();
      else go(closeChar);
    },
    true,
  );
}

export { closeChar, pasangFormasi };
