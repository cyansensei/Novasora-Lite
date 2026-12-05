/** Turret di tengah arena: menyerang area di sekitarnya, bisa dipukul, dan muncul lagi setelah hancur.
    Sasaran diutamakan karakter aktif; kalau di luar jangkauan, anggota terdekat yang ada di jangkauan. */

import { scene } from './inti.js';
import { angDiff } from './fisika.js';
import { status } from './keadaan.js';
import { player } from './pemain.js';
import { anggotaHidup, cekTim, kabari, lukai, statusAktif } from './tim.js';

var POS = { x: 0, z: 0 }; /* tepat di tengah arena */
var HP_MAX = 3000, R_MUSUH = 0.8, JANGKAUAN = 3.0, SUDUT = 1.25, JEDA_MUNCUL = 5;
var DAMAGE = 120, JEDA_SERANG = 2, JEDA_BIDIK = 1, R_JANGKAUAN = 7, R_LEDAK = 2;
var ATK_CADANGAN = 10; /* dipakai bila stat karakter belum terbaca */
var hp = HP_MAX, mati = 0, kilat = 0;
var angka = []; /* angka damage yang sedang melayang */

var musuh = new THREE.Group();
musuh.position.set(POS.x, 0, POS.z);
var badan = new THREE.Group();
var batu = new THREE.MeshLambertMaterial({ color: 0x6d7488 });
var inti = new THREE.MeshLambertMaterial({ color: 0xff6a4d, emissive: 0x7a1f10 });
function bagian(geo, mat, y) {
  var m = new THREE.Mesh(geo, mat);
  m.position.y = y; m.castShadow = true;
  badan.add(m);
}
bagian(new THREE.CylinderGeometry(R_MUSUH, R_MUSUH + 0.15, 0.5, 8), batu, 0.25);
bagian(new THREE.CylinderGeometry(0.35, 0.55, 1.5, 8), batu, 1.25);
bagian(new THREE.CylinderGeometry(0.6, 0.4, 0.35, 8), batu, 2.15);
bagian(new THREE.OctahedronGeometry(0.4), inti, 2.8);
musuh.add(badan);
scene.add(musuh);

/* lingkaran di tanah: jangkauan turret, dan tanda tempat ledakan */
function datar(geo, warna, opacity) {
  var m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: warna, transparent: true, opacity: opacity, depthWrite: false, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.05;
  scene.add(m);
  return m;
}
var jangkauan = datar(new THREE.RingGeometry(R_JANGKAUAN - 0.12, R_JANGKAUAN, 72), 0xff6a4d, 0.55);
jangkauan.position.set(POS.x, 0.05, POS.z);
var tanda = datar(new THREE.RingGeometry(R_LEDAK - 0.18, R_LEDAK, 40), 0xff3b2f, 0.95);
var isi = datar(new THREE.CircleGeometry(R_LEDAK, 40), 0xff3b2f, 0.28);
tanda.visible = isi.visible = false;
var jeda = JEDA_SERANG, bidik = 0, ledak = 0;

/* bar HP di atas kepala */
var cBar = document.createElement('canvas'); cBar.width = 128; cBar.height = 16;
var gBar = cBar.getContext('2d');
var texBar = new THREE.CanvasTexture(cBar);
var bar = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBar, transparent: true, depthTest: false }));
bar.scale.set(1.6, 0.2, 1); bar.position.y = 3.5; bar.renderOrder = 6;
musuh.add(bar);
function gambarBar() {
  gBar.clearRect(0, 0, 128, 16);
  gBar.fillStyle = 'rgba(0,0,0,0.7)'; gBar.fillRect(0, 0, 128, 16);
  gBar.fillStyle = '#e0524f'; gBar.fillRect(2, 2, 124 * Math.max(0, hp) / HP_MAX, 12);
  texBar.needsUpdate = true;
}
gambarBar();

function munculkanAngka(n, warna, x, y, z, besar) {
  var c = document.createElement('canvas'); c.width = 128; c.height = 64;
  var g = c.getContext('2d');
  g.font = '800 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.fillStyle = warna;
  g.strokeText(String(n), 64, 32); g.fillText(String(n), 64, 32);
  var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
  sp.scale.set(1.2, 0.6, 1).multiplyScalar(besar || 1); sp.renderOrder = 7;
  sp.position.set(x + (Math.random() - 0.5) * 0.6, y, z);
  scene.add(sp);
  angka.push({ sp: sp, umur: 0.8 });
}

/* dipanggil sekali per ayunan, di tengah ayunan; kena bila musuh ada di dalam busur pedang */
function seranganKena(combo) {
  if (mati > 0) return;
  var dx = POS.x - player.position.x, dz = POS.z - player.position.z;
  var jarak = Math.sqrt(dx * dx + dz * dz);
  if (jarak > JANGKAUAN + R_MUSUH) return;
  if (Math.abs(angDiff(status.yaw, Math.atan2(dx, dz))) > SUDUT) return;
  var s = statusAktif(), st = s.stat, atk = st && st.ATK > 0 ? st.ATK : ATK_CADANGAN;
  var kali = combo === 3 ? 1.5 : 1; /* ayunan ketiga lebih kuat */
  /* Crit Rate dan Crit DMG dalam persen: Crit DMG 55 = damage x 1,55 */
  var crit = !!st && Math.random() * 100 < st.CRT_RATE;
  if (crit) kali *= 1 + st.CRT_DMG / 100;
  var dmg = Math.max(1, Math.round(atk * kali));
  var masuk = Math.min(hp, dmg); /* damage yang benar-benar mengurangi HP sasaran */
  hp -= masuk;
  /* Lifesteal: persen dari damage yang masuk menjadi HP penyerang */
  if (st && st.LIFESTEAL > 0 && s.hp > 0) {
    s.hp = Math.min(s.hpMax, s.hp + (masuk * st.LIFESTEAL) / 100);
    kabari();
  }
  kilat = 0.1;
  munculkanAngka(dmg, crit ? '#ff8a1f' : combo === 3 ? '#ffd24a' : '#ffffff', POS.x, 3.2, POS.z, crit ? 1.5 : 1);
  gambarBar();
  if (hp <= 0) { mati = JEDA_MUNCUL; bar.visible = false; bidik = 0; tanda.visible = isi.visible = false; }
}

function dalam(p, x, z, r) { return (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z) <= r * r; }
function sasaran() {
  var dekat = anggotaHidup().filter(function (a) { return dalam(a.pos, POS.x, POS.z, R_JANGKAUAN); });
  dekat.sort(function (a, b) {
    return (b.aktif - a.aktif) || (a.pos.x * a.pos.x + a.pos.z * a.pos.z - b.pos.x * b.pos.x - b.pos.z * b.pos.z);
  });
  return dekat[0];
}
function serangStep(dt) {
  if (ledak > 0) { ledak -= dt; if (ledak <= 0) tanda.visible = isi.visible = false; }
  if (mati > 0) return;
  jeda = Math.max(0, jeda - dt);
  if (bidik > 0) {
    bidik -= dt;
    isi.scale.setScalar(Math.max(0.05, 1 - bidik / JEDA_BIDIK)); /* terisi penuh = meledak */
    if (bidik <= 0) {
      anggotaHidup().forEach(function (a) {
        if (!dalam(a.pos, tanda.position.x, tanda.position.z, R_LEDAK)) return;
        var x = a.pos.x, y = a.pos.y, z = a.pos.z;
        munculkanAngka(lukai(a, DAMAGE), '#ff6b6b', x, y + 2.4, z);
      });
      isi.scale.setScalar(1);
      ledak = 0.15;
      status.shake = Math.max(status.shake, 0.15);
      cekTim();
    }
    return;
  }
  if (jeda > 0) return;
  var a = sasaran();
  if (!a) return;
  /* tanda diam di tempat sasaran saat dibidik, jadi bisa dihindari */
  tanda.position.set(a.pos.x, 0.07, a.pos.z);
  isi.position.set(a.pos.x, 0.06, a.pos.z);
  isi.scale.setScalar(0.05);
  tanda.visible = isi.visible = true;
  bidik = JEDA_BIDIK; jeda = JEDA_SERANG; ledak = 0;
}

function musuhStep(dt) {
  if (kilat > 0) { kilat -= dt; batu.emissive.setHex(kilat > 0 ? 0x888888 : 0x000000); }
  if (mati > 0) {
    mati -= dt;
    badan.visible = jangkauan.visible = mati > JEDA_MUNCUL - 0.15; /* hilang lalu menunggu muncul lagi */
    if (mati <= 0) { hp = HP_MAX; jeda = JEDA_SERANG; badan.visible = jangkauan.visible = true; bar.visible = true; gambarBar(); }
  }
  serangStep(dt);
  for (var i = angka.length - 1; i >= 0; i--) {
    var a = angka[i];
    a.umur -= dt;
    a.sp.position.y += dt * 1.2;
    a.sp.material.opacity = Math.max(0, a.umur / 0.8);
    if (a.umur <= 0) { scene.remove(a.sp); a.sp.material.map.dispose(); a.sp.material.dispose(); angka.splice(i, 1); }
  }
}

/* musuh hidup jadi penghalang bagi karakter yang dikendalikan */
function tabrakMusuh(p) {
  if (mati > 0) return;
  var dx = p.x - POS.x, dz = p.z - POS.z, m = R_MUSUH + 0.45, d2 = dx * dx + dz * dz;
  if (d2 >= m * m) return;
  if (d2 > 1e-6) { var d = Math.sqrt(d2), push = (m - d) / d; p.x += dx * push; p.z += dz * push; }
  else p.x += m;
}

export { musuhStep, seranganKena, tabrakMusuh };
