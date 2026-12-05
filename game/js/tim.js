/** Tiga karakter formasi di arena dan pertukaran kendali (data dari js/fitur/hud-gameplay.js). */

import { scene } from './inti.js';
import { statusDari } from './status-karakter.js';
import { groundAt } from './fisika.js';
import { camBase, lead, look } from './kamera.js';
import { atk, dash, START_Z, status, vel } from './keadaan.js';
import { arcMat, capsule, nose, player, swordPivot } from './pemain.js';

var tim = [null, null, null];
var pemain = null, labelPemain = null, aktifIdx = -1;
var rekan = [null, null, null]; /* badan diam tiap piringan; null = kosong / sedang dikendalikan */
var posisi = [null, null, null]; /* tempat berdiri tiap piringan {x, z, y, status.yaw} */
var AWAL_TIM = [[-1.7, 0.9], [0, -1.2], [1.7, 0.9]]; /* segitiga di sekitar titik mulai (x, z relatif START_Z) */
var R_TIM = 0.45;
function labelNama(nama) {
  var c = document.createElement('canvas'); c.width = 256; c.height = 64;
  var g = c.getContext('2d');
  g.font = '700 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,0.65)'; g.fillStyle = '#fff';
  g.strokeText(nama, 128, 32); g.fillText(nama, 128, 32);
  var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
  sp.scale.set(1.6, 0.4, 1); sp.position.y = 2.05; sp.renderOrder = 6;
  return sp;
}
function buangLabel(sp) { if (!sp) return; sp.parent.remove(sp); sp.material.map.dispose(); sp.material.dispose(); }
function buatRekan(k) {
  var g = new THREE.Group();
  var cap = new THREE.Mesh(capsule.geometry, new THREE.MeshLambertMaterial({ color: k.warna }));
  cap.position.y = 0.85; cap.castShadow = true;
  var hidung = new THREE.Mesh(nose.geometry, nose.material);
  hidung.position.copy(nose.position);
  g.add(cap); g.add(hidung);
  g.add(labelNama(k.nama));
  scene.add(g);
  return g;
}
/* letakkan badan diam karakter piringan i di tempat berdiri terakhirnya */
function dirikan(i, k) {
  if (!k) return;
  if (!rekan[i]) rekan[i] = buatRekan(k);
  var q = posisi[i];
  rekan[i].position.set(q.x, q.y, q.z);
  rekan[i].rotation.y = q.yaw;
  rekan[i].visible = true;
}
function terapkanTim(d) {
  var a = d.tim[d.aktif], p = player.position, awal = aktifIdx < 0;
  if (awal) {
    d.tim.forEach(function (k, i) { posisi[i] = { x: AWAL_TIM[i][0], z: START_Z + AWAL_TIM[i][1], y: 0, yaw: status.yaw }; });
  } else if (d.aktif !== aktifIdx) {
    /* karakter yang tadi aktif berhenti di tempatnya */
    posisi[aktifIdx] = { x: p.x, z: p.z, y: groundAt(p.x, p.z, p.y + 0.1), yaw: status.yaw };
    dirikan(aktifIdx, d.tim[aktifIdx]);
  }
  aktifIdx = d.aktif;
  tim = d.tim;
  d.tim.forEach(function (k, i) {
    if (i === d.aktif) return;
    if (awal) dirikan(i, k);
  });
  if (rekan[d.aktif]) rekan[d.aktif].visible = false;
  /* kendali pindah ke tempat karakter yang dipilih */
  if (a) {
    var q = posisi[d.aktif];
    p.set(q.x, q.y, q.z);
    status.yaw = status.targetYaw = q.yaw; player.rotation.y = status.yaw;
  }
  vel.set(0, 0, 0); status.airborne = false; status.vy = 0;
  dash.t = 0; atk.t = 0; atk.win = 0; atk.buf = false; swordPivot.visible = false; arcMat.opacity = 0;
  status.camPrev = null; lead.x = lead.z = 0;
  if (awal) { camBase.set(p.x, 0, p.z); look.set(p.x, 0.8, p.z); } /* kamera meluncur halus ke karakter baru lewat lerp di tick */
  pemain = a;
  capsule.material.color.set(a ? a.warna : 0x2fbfd9);
  buangLabel(labelPemain);
  labelPemain = a ? labelNama(a.nama) : null;
  if (labelPemain) player.add(labelPemain);
}
document.addEventListener('tim-siap', function (e) { terapkanTim(e.detail); });
document.addEventListener('tim-ganti', function (e) { terapkanTim(e.detail); });
/* karakter yang berdiri diam jadi penghalang bagi karakter yang dikendalikan */
function tabrakTim(p) {
  for (var i = 0; i < 3; i++) {
    var r = rekan[i];
    if (!r || !r.visible || statusDari(tim[i]).hp <= 0) continue;
    var dx = p.x - r.position.x, dz = p.z - r.position.z, m = R_TIM * 2, d2 = dx * dx + dz * dz;
    if (d2 >= m * m) continue;
    if (d2 > 1e-6) { var d = Math.sqrt(d2), push = (m - d) / d; p.x += dx * push; p.z += dz * push; }
    else p.x += m;
  }
}

/* catatan tempur karakter yang sedang dikendalikan */
function statusAktif() { return statusDari(pemain); }

/* semua anggota yang masih hidup beserta posisinya di arena */
function anggotaHidup() {
  var hasil = [];
  tim.forEach(function (a, i) {
    if (!a || statusDari(a).hp <= 0) return;
    var p = i === aktifIdx ? player.position : rekan[i] && rekan[i].position;
    if (p) hasil.push({ i: i, pos: p, aktif: i === aktifIdx, status: statusDari(a) });
  });
  return hasil;
}
function kabari() {
  document.dispatchEvent(new CustomEvent('status-tim', {
    detail: tim.map(function (a) {
      if (!a) return null;
      var s = statusDari(a);
      return { hp: s.hp, hpMax: s.hpMax, mp: s.mp, mpMax: s.mpMax };
    }),
  }));
}
/* damage dikurangi sebagian oleh DEF: 100 / (100 + DEF) */
function lukai(sasaran, mentah) {
  var s = sasaran.status, def = (s.stat && s.stat.DEF) || 0;
  var dmg = Math.max(1, Math.round(mentah * 100 / (100 + def)));
  s.hp = Math.max(0, s.hp - dmg);
  if (s.hp <= 0 && rekan[sasaran.i]) rekan[sasaran.i].visible = false;
  return dmg;
}
/* dipanggil sesudah serangan musuh: perbarui HUD, ganti karakter yang tumbang, pulihkan bila semua tumbang */
function cekTim() {
  var hidup = anggotaHidup(), semua = !hidup.length && tim.some(Boolean);
  if (semua) {
    tim.forEach(function (a, i) {
      if (!a) return;
      var s = statusDari(a);
      s.hp = s.hpMax; s.mp = s.mpMax;
      if (i !== aktifIdx && rekan[i]) rekan[i].visible = true;
    });
  }
  kabari();
  if (!semua && pemain && statusDari(pemain).hp <= 0) {
    var tumbang = aktifIdx;
    document.dispatchEvent(new CustomEvent('tim-tumbang', { detail: hidup[0].i }));
    if (rekan[tumbang]) rekan[tumbang].visible = false;
  }
}

export { anggotaHidup, cekTim, kabari, lukai, statusAktif, tabrakTim };
