/** Musuh dummy: diam di arena, punya HP, menerima damage dari serangan dasar, lalu muncul lagi. */

import { scene } from './inti.js';
import { angDiff } from './fisika.js';
import { status } from './keadaan.js';
import { player } from './pemain.js';
import { statAktif } from './tim.js';

var POS = { x: 2, z: 1 }; /* tempat berdiri (di luar semua rintangan world Senja) */
var HP_MAX = 500, R_MUSUH = 0.5, JANGKAUAN = 3.0, SUDUT = 1.25, JEDA_MUNCUL = 2;
var ATK_CADANGAN = 10; /* dipakai bila stat karakter belum terbaca */
var hp = HP_MAX, mati = 0, kilat = 0;
var angka = []; /* angka damage yang sedang melayang */

var badan = new THREE.Mesh(
  new THREE.CylinderGeometry(R_MUSUH, R_MUSUH, 1.7, 16),
  new THREE.MeshLambertMaterial({ color: 0xc0504d })
);
badan.position.y = 0.85; badan.castShadow = true;
var musuh = new THREE.Group();
musuh.position.set(POS.x, 0, POS.z);
musuh.add(badan);
scene.add(musuh);

/* bar HP di atas kepala */
var cBar = document.createElement('canvas'); cBar.width = 128; cBar.height = 16;
var gBar = cBar.getContext('2d');
var texBar = new THREE.CanvasTexture(cBar);
var bar = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBar, transparent: true, depthTest: false }));
bar.scale.set(1.6, 0.2, 1); bar.position.y = 2.2; bar.renderOrder = 6;
musuh.add(bar);
function gambarBar() {
  gBar.clearRect(0, 0, 128, 16);
  gBar.fillStyle = 'rgba(0,0,0,0.7)'; gBar.fillRect(0, 0, 128, 16);
  gBar.fillStyle = '#e0524f'; gBar.fillRect(2, 2, 124 * Math.max(0, hp) / HP_MAX, 12);
  texBar.needsUpdate = true;
}
gambarBar();

function munculkanAngka(n, kritis) {
  var c = document.createElement('canvas'); c.width = 128; c.height = 64;
  var g = c.getContext('2d');
  g.font = '800 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.fillStyle = kritis ? '#ffd24a' : '#ffffff';
  g.strokeText(String(n), 64, 32); g.fillText(String(n), 64, 32);
  var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
  sp.scale.set(1.2, 0.6, 1); sp.renderOrder = 7;
  sp.position.set(POS.x + (Math.random() - 0.5) * 0.6, 2.6, POS.z);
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
  var st = statAktif(), atk = st && st.ATK > 0 ? st.ATK : ATK_CADANGAN;
  var kali = combo === 3 ? 1.5 : 1; /* ayunan ketiga lebih kuat */
  var dmg = Math.max(1, Math.round(atk * kali));
  hp = Math.max(0, hp - dmg);
  kilat = 0.1;
  munculkanAngka(dmg, combo === 3);
  gambarBar();
  if (hp <= 0) { mati = JEDA_MUNCUL; bar.visible = false; }
}

function musuhStep(dt) {
  if (kilat > 0) { kilat -= dt; badan.material.emissive.setHex(kilat > 0 ? 0xffffff : 0x000000); }
  if (mati > 0) {
    mati -= dt;
    badan.visible = mati > JEDA_MUNCUL - 0.15; /* hilang sebentar lalu menunggu muncul lagi */
    if (mati <= 0) { hp = HP_MAX; badan.visible = true; bar.visible = true; gambarBar(); }
  }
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
