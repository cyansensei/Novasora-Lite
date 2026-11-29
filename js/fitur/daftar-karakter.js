/** Halaman Char: kartu karakter dan filter posisi. */
import { DROP_SVG } from '../data/nia.js';
import { animasikanHalaman, renderPage } from './halaman.js';
import { openNia } from './karakter/detail.js';
import { $ } from '../inti/dom.js';
import { go } from '../inti/transisi.js';
import { toast } from '../ui/toast.js';

/* ---- halaman Char: kartu karakter (isi kartu menyusul) + tab filter posisi barisan ---- */

var CHARS = [{ pos: 'front' }, { pos: 'mid', nia: 1 }, { pos: 'back' }],
  chFilter = 'all';
function renderDaftarKarakter(L, anim) {
  L.innerHTML = '';
  CHARS.forEach(function (c) {
    if (chFilter !== 'all' && c.pos !== chFilter) return;
    var d = document.createElement('div');
    d.className = 'chcard';
    d.setAttribute('data-pos', c.pos);
    L.appendChild(d);
    if (c.nia) {
      d.classList.add('nia');
      d.innerHTML =
        '<div class="ncs">&#9670;&#9670;&#9670;&#9670;</div>' +
        DROP_SVG +
        '<div class="ncn">Nia</div><div class="nce">Water &middot; DPS &middot; Middle</div>';
      d.addEventListener('click', function () {
        go(openNia);
      });
    }
  });
  if (anim) L.classList.add('anim-in');
}
function paintChTabs() {
  Array.prototype.forEach.call($('#chTabs').querySelectorAll('button'), function (b) {
    b.classList.toggle('on', b.getAttribute('data-f') === chFilter);
  });
}
function pasangDaftarKarakter() {
  Array.prototype.forEach.call($('#chTabs').querySelectorAll('button'), function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-f');
      if (f === chFilter) return;
      chFilter = f;
      paintChTabs();
      $('#pgList').scrollTop = 0;
      animasikanHalaman('u');
      renderPage();
    });
  });
  $('#chFlt').addEventListener('click', function () {
    toast('Filter segera hadir');
  });
}

export { pasangDaftarKarakter, renderDaftarKarakter };
