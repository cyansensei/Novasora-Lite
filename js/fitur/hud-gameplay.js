/** HUD gameplay (game/cyan.html): menampilkan tim dari formasi aktif di lobi.
    Hanya membaca simpanan, tidak mengubahnya. Data tim dikirim ke game lewat event 'tim-siap'.
    Dua tombol bulat di kanan = anggota yang sedang tidak dipakai; mengetuknya menukar karakter aktif ('tim-ganti'). */
import { EQC_KEYS } from '../data/nia.js';
import { $ } from '../inti/dom.js';
import { muatSimpanan } from '../inti/simpanan.js';
import { Char } from '../sistem/karakter.js';
import { statKarakter } from '../sistem/statistik.js';

var aktif = 1; /* karakter awal = piringan 2 */
var sisi = [0, 2]; /* piringan yang tampil di tombol kanan (atas, bawah) */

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
  var k = tim[aktif];
  $('#cname').textContent = k ? k.nama : 'Belum ada karakter';
  isiFoto($('#portrait'), k);
  isiBar($('#hpBar'), 'HP', k ? k.stat.HP : null);
  isiBar($('#mpBar'), 'MP', k ? k.stat.MP : null);
  /* dua tombol bulat: anggota tim yang tidak aktif; disembunyikan kalau kosong */
  ['#side1', '#side2'].forEach(function (s, n) {
    var b = $(s),
      a = tim[sisi[n]];
    b.hidden = !a;
    isiFoto(b, a);
    if (a) b.setAttribute('aria-label', 'Ganti ke ' + a.nama);
  });
}
function kirim(nama, tim) {
  document.dispatchEvent(new CustomEvent(nama, { detail: { tim: tim, aktif: aktif } }));
}

muatSimpanan();
var tim = [0, 1, 2].map(anggota);
tampilkan(tim);
/* ketuk tombol kanan: karakter itu menjadi aktif, karakter yang tadi aktif menempati tombolnya.
   Pakai pointerdown (seperti tombol skill) supaya tetap bisa dipakai sambil jari lain menahan joystick;
   'click' di HP tidak muncul untuk jari kedua. 'click' tanpa ketukan (detail 0) = keyboard. */
function tukar(n) {
  var j = sisi[n];
  if (!tim[j]) return;
  sisi[n] = aktif;
  aktif = j;
  tampilkan(tim);
  kirim('tim-ganti', tim);
}
['#side1', '#side2'].forEach(function (s, n) {
  var b = $(s);
  b.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    tukar(n);
  });
  b.addEventListener('click', function (e) {
    if (e.detail === 0) tukar(n);
  });
});
kirim('tim-siap', tim);
