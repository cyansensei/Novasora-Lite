/** Menu jeda, keluar ke lobi, dan layar penuh. */

import { induk, keInduk } from './inti.js';
import { lepasInput } from './input.js';
import { status } from './keadaan.js';
import { resize } from './layar.js';

var userPaused = false;
/* Di dalam lobi, layar penuh dipasang pada halaman lobi supaya tetap bertahan saat game ditutup */
var fsWin = induk || window, fsDoc = fsWin.document, docEl = fsDoc.documentElement;
var fsSupported = !!(fsDoc.fullscreenEnabled || fsDoc.webkitFullscreenEnabled);
function enterFs() {
  var p = null;
  try { p = docEl.requestFullscreen ? docEl.requestFullscreen() : (docEl.webkitRequestFullscreen ? docEl.webkitRequestFullscreen() : null); } catch (e) {}
  Promise.resolve(p).then(function () {
    var so = fsWin.screen.orientation;
    if (so && so.lock) return so.lock('landscape');
  }).catch(function () {});
}
function syncState() {
  resize();
  status.paused = !status.started || userPaused;
  if (status.paused) lepasInput();
}
/* Tombol jeda: pause game dan tampilkan menu di tengah layar. Ketuk area gelap atau tekan Esc untuk lanjut. */
var pauseMenu = document.getElementById('pauseMenu'), pauseBtn = document.getElementById('pauseBtn');
function setPause(v) { userPaused = v; pauseMenu.hidden = !v; syncState(); }
/* Ketukan lewat pointerup, bukan click, supaya tetap terbaca saat jari lain menahan joystick. Click dengan detail 0 (keyboard) tetap jalan. */
function onTap(el, fn) {
  el.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse' && e.button !== 0) return; fn(e); });
  el.addEventListener('click', function (e) { if (e.detail === 0) fn(e); });
}
onTap(pauseBtn, function () { setPause(true); pauseBtn.blur(); });
onTap(document.getElementById('resumeBtn'), function () { setPause(false); });
onTap(pauseMenu, function (e) { if (e.target === pauseMenu) setPause(false); });
window.addEventListener('keydown', function (e) { if (e.code === 'Escape' && !e.repeat) setPause(!userPaused); });
/* Lobby kembali ke Formation, Keluar kembali ke lobi. Setting belum diisi.
   Kalau game dibuka sebagai halaman sendiri, replace() supaya tombol kembali tidak membuka game lagi. */
function pergi(tujuan, alamat) { if (induk) keInduk('keluar', tujuan); else window.location.replace(alamat); }
onTap(document.getElementById('lobbyBtn'), function () { pergi('formation', '../index.html#formation'); });
onTap(document.getElementById('exitBtn'), function () { pergi('lobi', '../index.html'); });
function syncSoon() { syncState(); setTimeout(syncState, 250); setTimeout(syncState, 800); }
/* Tanpa tombol mulai: sentuhan atau klik pertama di mana saja langsung masuk layar penuh landscape.
   Jika pemain keluar dari layar penuh, sentuhan berikutnya memasukkannya lagi. */
function gestureFs() {
  if (!fsSupported || fsDoc.fullscreenElement || fsDoc.webkitFullscreenElement) return;
  enterFs();
  syncSoon();
}
['pointerup', 'click', 'touchend', 'keydown'].forEach(function (t) { window.addEventListener(t, gestureFs, true); });
window.addEventListener('resize', syncState);
window.addEventListener('orientationchange', syncSoon);
document.addEventListener('fullscreenchange', syncSoon);
document.addEventListener('webkitfullscreenchange', syncSoon);
syncState();

export { onTap };
