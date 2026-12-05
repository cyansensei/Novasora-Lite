/** Halaman Char: kartu semua karakter. */
import { KARAKTER } from '../data/karakter.js';
import { openNia } from './karakter/detail.js';
import { esc } from '../inti/dom.js';
import { go } from '../inti/transisi.js';

/* ---- halaman Char: satu kartu untuk tiap karakter; klik membuka halaman detail karakter itu ---- */

function renderDaftarKarakter(L, anim) {
  L.innerHTML = '';
  KARAKTER.forEach(function (k) {
    var v = k.data.tampilan,
      d = document.createElement('div');
    /* karakter dengan ikon sendiri memakai gaya kartu .nia, sisanya .baru (huruf awal) */
    d.className = 'chcard ' + (v.ikon ? 'nia' : 'baru');
    d.innerHTML =
      (v.ikon
        ? '<div class="ncs">&#9670;&#9670;&#9670;&#9670;</div>' + v.ikon
        : '<i class="ncp" style="background:' + esc(k.warna) + '">' + esc(k.nama.charAt(0)) + '</i>') +
      '<div class="ncn">' +
      esc(k.nama) +
      '</div><div class="nce">' +
      esc([k.elemen, v.peran || k.peran, v.posisi].filter(Boolean).join(' · ')) +
      '</div>';
    d.addEventListener('click', function () {
      go(function () {
        openNia(k.id);
      });
    });
    L.appendChild(d);
  });
  if (anim) L.classList.add('anim-in');
}
function pasangDaftarKarakter() {}

export { pasangDaftarKarakter, renderDaftarKarakter };
