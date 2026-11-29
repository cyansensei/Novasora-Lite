/** Popup tombol Play. */
import { $ } from '../inti/dom.js';
import { closeAll, dMode, ov, scrim } from '../ui/popup.js';
import { toast } from '../ui/toast.js';

function pasangPilihMode() {
  /* --- tombol Play: popup pilih mode --- */

  document.querySelector('.play').addEventListener('click', function () {
    if (dMode.classList.contains('open')) {
      closeAll();
      return;
    }
    closeAll();
    dMode.classList.add('open');
    scrim.classList.add('on', 'lite');
  });
  $('#mClose').addEventListener('click', closeAll);
  Array.prototype.forEach.call(dMode.querySelectorAll('[data-mode]'), function (b) {
    b.addEventListener('click', function () {
      toast(b.getAttribute('data-mode') + ' segera hadir');
    });
  });
  Array.prototype.forEach.call(ov.querySelectorAll('[data-close]'), function (b) {
    b.addEventListener('click', closeAll);
  });
}

export { pasangPilihMode };
