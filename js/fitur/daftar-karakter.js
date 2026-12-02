/** Halaman Char: kartu semua karakter. */
import { KARAKTER } from '../data/karakter.js';
import { DROP_SVG } from '../data/nia.js';
import { openNia } from './karakter/detail.js';
import { esc } from '../inti/dom.js';
import { go } from '../inti/transisi.js';
import { toast } from '../ui/toast.js';

/* ---- halaman Char: satu kartu untuk tiap karakter; hanya Nia yang punya halaman detail ---- */

function renderDaftarKarakter(L, anim) {
  L.innerHTML = '';
  KARAKTER.forEach(function (k) {
    var d = document.createElement('div');
    d.className = 'chcard';
    L.appendChild(d);
    if (k.id === 'nia') {
      d.classList.add('nia');
      d.innerHTML =
        '<div class="ncs">&#9670;&#9670;&#9670;&#9670;</div>' +
        DROP_SVG +
        '<div class="ncn">Nia</div><div class="nce">Water &middot; DPS &middot; Middle</div>';
      d.addEventListener('click', function () {
        go(openNia);
      });
      return;
    }
    d.classList.add('baru');
    d.innerHTML =
      '<i class="ncp" style="background:' +
      esc(k.warna) +
      '">' +
      esc(k.nama.charAt(0)) +
      '</i><div class="ncn">' +
      esc(k.nama) +
      '</div><div class="nce">' +
      (k.elemen ? esc(k.elemen) + ' &middot; ' + esc(k.peran) : 'Karakter sementara') +
      '</div>';
    d.addEventListener('click', function () {
      toast('Detail ' + k.nama + ' segera hadir');
    });
  });
  if (anim) L.classList.add('anim-in');
}
function pasangDaftarKarakter() {}

export { pasangDaftarKarakter, renderDaftarKarakter };
