/** Popup pengisian progres (Recruit / Formation). */
import { afterChange } from './halaman.js';
import { $, esc, fmt } from '../inti/dom.js';
import { toast } from '../ui/toast.js';

var popIt = null,
  popV = 0;
function updPop() {
  var g = popIt.goal,
    full = popV >= g;
  $('#pFill').style.width = Math.min(100, Math.round((popV / g) * 100)) + '%';
  $('#pCnt').textContent = popV + '/' + g;
  $('#pPlus').disabled = full;
  $('#pNote').style.display = full ? '' : 'none';
}
function openProg(it, k) {
  if (it.claimed) return;
  popIt = it;
  popV = Math.min(it.prog || 0, it.goal);
  $('#pgPop').innerHTML =
    '<div class="ptag">' +
    (k === 'chal' ? 'Recruit' : 'Formation') +
    '</div><div class="ptt">' +
    esc(it.name) +
    '</div>' +
    '<div class="prw">Hadiah: ' +
    fmt(it.reward.d) +
    ' diamond</div>' +
    '<div class="pbar"><div class="b2"><i id="pFill"></i></div><span id="pCnt"></span></div>' +
    '<button type="button" class="pplus" id="pPlus" aria-label="Tambah progres">+</button>' +
    '<div class="prw" id="pNote">Tercapai! Simpan, lalu klaim hadiahnya.</div>' +
    '<div class="pacts"><button type="button" class="spbtn alt" id="pCx">Batal</button><button type="button" class="spbtn" id="pSv">Simpan</button></div>';
  $('#pPlus').addEventListener('click', function () {
    if (popV < popIt.goal) {
      popV++;
      updPop();
    }
  });
  $('#pCx').addEventListener('click', closePop);
  $('#pSv').addEventListener('click', function () {
    var full = popV >= popIt.goal;
    popIt.prog = popV;
    closePop();
    afterChange();
    toast(full ? 'Tercapai! Klaim hadiahnya' : 'Progres disimpan');
  });
  updPop();
  $('#pgOv').classList.add('on');
}
function closePop() {
  $('#pgOv').classList.remove('on');
  popIt = null;
}
function pasangProgres() {
  $('#pgOv').addEventListener('click', function (e) {
    if (e.target === this) closePop();
  });
}

export { closePop, openProg, pasangProgres };
