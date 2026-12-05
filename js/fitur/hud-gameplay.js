/** HUD gameplay (game/cyan.html): menampilkan tim dari formasi aktif di lobi.
    Hanya membaca simpanan, tidak mengubahnya. Data tim dikirim ke game lewat event 'tim-siap'.
    Dua tombol bulat di kanan = anggota yang sedang tidak dipakai; mengetuknya menukar karakter aktif ('tim-ganti'). */
import { EQC_KEYS } from '../data/stat.js';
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
  var p = Char.prog(id),
    level = { ultimate: p.ultimateLevel, skill1: p.skill1Level, skill2: p.skill2Level, pasif: p.passiveLevel };
  return { id: id, nama: Char.nama(id), warna: Char.info(id).warna, stat: stat, level: level };
}
function isiFoto(el, k) {
  el.textContent = k ? k.nama.charAt(0) : '';
  el.style.background = k ? k.warna : '';
}
function isiBar(el, nama, nilai, maks) {
  var teks = nilai === null ? '-' : Math.round(nilai) + '/' + Math.round(maks);
  el.querySelector('b').textContent = teks;
  el.querySelector('i').style.width = nilai === null || !maks ? '0' : (nilai / maks) * 100 + '%';
  el.setAttribute('aria-label', nama + ' ' + teks);
}
var keadaan = []; /* HP/MP terkini per piringan, dikirim game lewat 'status-tim' */
function tumbang(i) {
  return !!keadaan[i] && keadaan[i].hp <= 0;
}
function tampilkan(tim) {
  var k = tim[aktif];
  $('#cname').textContent = k ? k.nama : 'Belum ada karakter';
  isiFoto($('#portrait'), k);
  var s = keadaan[aktif];
  isiBar($('#hpBar'), 'HP', k ? (s ? s.hp : k.stat.HP) : null, k ? (s ? s.hpMax : k.stat.HP) : 0);
  isiBar($('#mpBar'), 'MP', k ? (s ? s.mp : k.stat.MP) : null, k ? (s ? s.mpMax : k.stat.MP) : 0);
  /* dua tombol bulat: anggota tim yang tidak aktif; disembunyikan kalau kosong */
  ['#side1', '#side2'].forEach(function (s, n) {
    var b = $(s),
      a = tim[sisi[n]];
    b.hidden = !a;
    b.disabled = tumbang(sisi[n]);
    b.style.opacity = b.disabled ? '0.35' : '';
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
  if (!tim[j] || tumbang(j)) return;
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
document.addEventListener('status-tim', function (e) {
  keadaan = e.detail;
  tampilkan(tim);
});
/* karakter aktif tumbang: pindah ke anggota yang masih hidup */
document.addEventListener('tim-tumbang', function (e) {
  tukar(sisi.indexOf(e.detail));
});
kirim('tim-siap', tim);
