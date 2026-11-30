/** Gameplay (game/cyan.html) dibuka di dalam halaman lobi lewat bingkai, supaya layar penuh tidak lepas.
    Layar loading menutup sampai layar tujuan siap, baik saat masuk maupun keluar. */
import { closeChar, openChar } from './formasi.js';
import { go } from '../inti/transisi.js';
import { toast } from '../ui/toast.js';

var ALAMAT = 'game/cyan.html',
  BATAS = 45000; /* pengaman supaya loading tidak berputar selamanya */
var bingkai = null,
  selesaiMuat = null /* terisi selama game masih disiapkan */,
  batasT,
  diminta = false /* tombol keluar sudah ditekan */,
  tujuan = 'formation';

/* hentikan penantian loading */
function beres() {
  clearTimeout(batasT);
  if (selesaiMuat) selesaiMuat();
  selesaiMuat = null;
}
function buang() {
  if (bingkai) bingkai.remove();
  bingkai = null;
  document.body.classList.remove('main-game');
  beres();
}
function gagal() {
  if (!bingkai) return;
  buang();
  window.history.back();
  toast('Gameplay gagal dimuat. Periksa koneksi lalu coba lagi');
}
function mainkan() {
  go(function () {
    return new Promise(function (selesai) {
      selesaiMuat = selesai;
      tujuan = 'formation';
      diminta = false;
      bingkai = document.createElement('iframe');
      bingkai.id = 'gp';
      bingkai.title = 'Gameplay';
      bingkai.allow = 'fullscreen';
      bingkai.addEventListener('load', function () {
        /* kalau server melarang halaman di dalam bingkai, buka dengan cara biasa */
        var ada = false;
        try {
          ada = !!bingkai.contentDocument.getElementById('c');
        } catch (e) {}
        if (!ada) window.location.href = ALAMAT;
      });
      bingkai.src = ALAMAT;
      /* tombol kembali di HP menutup game, bukan meninggalkan halaman */
      window.history.pushState({ game: true }, '');
      document.body.appendChild(bingkai);
      batasT = setTimeout(gagal, BATAS);
    });
  });
}
/* tutup game lalu siapkan Formation atau lobi di balik layar loading */
function tutup() {
  if (!bingkai) return;
  if (selesaiMuat) {
    buang(); /* kembali ditekan saat masih loading */
    return;
  }
  var mulai = go(function () {
    buang();
    if (tujuan === 'lobi') closeChar();
    else openChar(true);
    window.dispatchEvent(new Event('resize'));
  });
  if (!mulai) setTimeout(tutup, 150);
}
function pasangGameplay() {
  window.addEventListener('message', function (e) {
    if (!bingkai || e.source !== bingkai.contentWindow || e.origin !== window.location.origin) return;
    var pesan = e.data && e.data.novasora;
    if (pesan === 'siap' && selesaiMuat) {
      document.body.classList.add('main-game');
      bingkai.contentWindow.focus();
      beres();
    } else if (pesan === 'gagal') gagal();
    else if (pesan === 'keluar' && !diminta) {
      diminta = true; /* ketukan ganda tidak boleh mundur dua langkah */
      tujuan = e.data.tujuan;
      window.history.back();
    }
  });
  window.addEventListener('popstate', tutup);
}

export { mainkan, pasangGameplay };
