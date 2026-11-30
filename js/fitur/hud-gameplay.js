/** HUD gameplay (game/cyan.html): menampilkan tim dari formasi aktif di lobi.
    Hanya membaca simpanan, tidak mengubahnya. Data tim juga dikirim ke game lewat event 'tim-siap'. */
import { EQC_KEYS } from '../data/nia.js';
import { $ } from '../inti/dom.js';
import { muatSimpanan } from '../inti/simpanan.js';
import { Char } from '../sistem/karakter.js';
import { statKarakter } from '../sistem/statistik.js';

var AKTIF = 1; /* karakter awal = piringan 2 */

/* karakter di piringan i beserta seluruh stat totalnya (kunci stat = EQC_KEYS); null = kosong */
function anggota(i) {
  var id = Char.piringan(i);
  if (!id) return null;
  var stat = {};
  EQC_KEYS.forEach(function (k, n) {
    stat[k] = statKarakter(id, n).total;
  });
  return { id: id, nama: Char.nama(id), warna: Char.info(id).warna, stat: stat };
}
function isiFoto(el, k) {
  el.textContent = k ? k.nama.charAt(0) : '';
  el.style.background = k ? k.warna : '';
}
function isiBar(el, nama, nilai) {
  var teks = nilai === null ? '-' : nilai + '/' + nilai;
  el.querySelector('b').textContent = teks;
  el.querySelector('i').style.width = nilai === null ? '0' : '100%';
  el.setAttribute('aria-label', nama + ' ' + teks);
}
function tampilkan(tim) {
  var k = tim[AKTIF];
  $('#cname').textContent = k ? k.nama : 'Belum ada karakter';
  isiFoto($('#portrait'), k);
  isiBar($('#hpBar'), 'HP', k ? k.stat.HP : null);
  isiBar($('#mpBar'), 'MP', k ? k.stat.MP : null);
  /* dua tombol bulat: anggota tim lain (piringan 1 dan 3); disembunyikan kalau kosong */
  [
    ['#side1', tim[0]],
    ['#side2', tim[2]],
  ].forEach(function (s) {
    var b = $(s[0]),
      a = s[1];
    b.hidden = !a;
    isiFoto(b, a);
    if (a) b.setAttribute('aria-label', a.nama);
  });
}

muatSimpanan();
var tim = [0, 1, 2].map(anggota);
tampilkan(tim);
document.dispatchEvent(new CustomEvent('tim-siap', { detail: { tim: tim, aktif: AKTIF } }));
