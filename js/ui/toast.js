/** Pesan singkat di bawah layar. */
import { $ } from '../inti/dom.js';

var toastEl = $('#toast'),
  toastT;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(function () {
    toastEl.classList.remove('show');
  }, 1900);
}

export { toast };
