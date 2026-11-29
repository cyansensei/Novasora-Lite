/** Popup lobi (surat, menu) dan tombol "segera hadir". */
import { $ } from '../inti/dom.js';
import { toast } from './toast.js';

/* ======================================================================
     KANAN ATAS: pilih karakter / surat / menu / layar penuh
     ====================================================================== */

var ov = $('#ov'),
  scrim = $('#scrim');
var pMail = $('#pMail'),
  dMenu = $('#dMenu');
function closeAll() {
  pMail.classList.remove('open');
  dMenu.classList.remove('open');
  scrim.classList.remove('on');
  scrim.classList.remove('lite');
}
/* tombol bertanda data-soon di dalam `root` menampilkan pesan "segera hadir" */
function pasangSegera(root) {
  Array.prototype.forEach.call(root.querySelectorAll('[data-soon]'), function (b) {
    b.addEventListener('click', function () {
      toast(b.getAttribute('data-soon') + ' segera hadir');
    });
  });
}
function pasangPopup() {
  scrim.addEventListener('click', closeAll);
  Array.prototype.forEach.call(ov.querySelectorAll('[data-close]'), function (b) {
    b.addEventListener('click', closeAll);
  });
}

export { closeAll, dMenu, ov, pMail, pasangPopup, pasangSegera, scrim };
