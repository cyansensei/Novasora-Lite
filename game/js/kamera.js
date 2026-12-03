/** Kamera orbit: geser, zoom, dan mengikuti pemain. */

import { skyDome, skyU, sun } from './dunia.js';
import { angDiff } from './fisika.js';
import { camera, canvas } from './inti.js';
import { atk, dash, SPEED, START_Z, status } from './keadaan.js';
import { pt } from './layar.js';
import { player } from './pemain.js';

var CAM_OFF = new THREE.Vector3(0, 12, 9);
/* Kamera orbit: putar 360° dan atur kemiringan lewat geser jari (atau mouse). Q/E memutar di komputer. */
var CAM_DIST = CAM_OFF.length();
var CAM_PITCH0 = Math.atan2(CAM_OFF.y, Math.sqrt(CAM_OFF.x * CAM_OFF.x + CAM_OFF.z * CAM_OFF.z));
var CAM_PMIN = 0.62 - 25 * Math.PI / 180, CAM_PMAX = 1.15 - 5 * Math.PI / 180; /* batas kemiringan: sekitar 10,5° sampai 61° (batas bawah diturunkan 15°) */
var ZOOM_MIN = 0.45, ZOOM_MAX = 1.9, zoomT = 1, zoomK = 1; /* zoom pengguna: pengali jarak kamera */
function setZoom(z) { zoomT = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z)); }
var camPitch = CAM_PITCH0;
status.camPitchT = CAM_PITCH0;
var lead = { x: 0, z: 0 }, camZoom = 0;
var camBase = new THREE.Vector3(0, 0, START_Z); /* titik pusat kamera, mengikuti pemain */
var turnDir = 0, turnUsed = 0, TURN_MAX = 0.15; /* putaran kamera dari joystick: maksimal sekitar 9° per belokan */

camera.position.set(CAM_OFF.x, CAM_OFF.y, START_Z + CAM_OFF.z);
var look = new THREE.Vector3(0, 0.8, START_Z);
camera.lookAt(look);

/* Geser di area kosong layar: kiri-kanan memutar kamera, atas-bawah mengatur kemiringan. Joystick dan tombol tidak terpengaruh. */
var camPtr = null, camLX = 0, camLY = 0;
canvas.addEventListener('pointerdown', function (e) {
  if (status.paused || !status.started || camPtr !== null) return;
  camPtr = e.pointerId; var q0 = pt(e.clientX, e.clientY); camLX = q0.x; camLY = q0.y;
  try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
});
canvas.addEventListener('pointermove', function (e) {
  if (e.pointerId !== camPtr) return;
  var q1 = pt(e.clientX, e.clientY);
  var dx = q1.x - camLX, dy = q1.y - camLY;
  camLX = q1.x; camLY = q1.y;
  status.camYawT -= dx * 0.008;
  status.camPitchT = Math.max(CAM_PMIN, Math.min(CAM_PMAX, status.camPitchT + dy * 0.005));
});
function endCam(e) { if (e.pointerId === camPtr) camPtr = null; }
canvas.addEventListener('pointerup', endCam);
canvas.addEventListener('pointercancel', endCam);
/* Zoom: roda mouse atau cubit dua jari (tombol + dan - di keyboard juga bisa) */
canvas.addEventListener('wheel', function (e) {
  e.preventDefault();
  setZoom(zoomT * Math.exp(e.deltaY * 0.001));
}, { passive: false });
var pts = {}, pinchD = 0;
function pinchDist() {
  var k = Object.keys(pts), a = pts[k[0]], b = pts[k[1]];
  return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)) || 1;
}
canvas.addEventListener('pointerdown', function (e) {
  pts[e.pointerId] = pt(e.clientX, e.clientY);
  if (Object.keys(pts).length === 2) { pinchD = pinchDist(); camPtr = null; }
});
canvas.addEventListener('pointermove', function (e) {
  if (!pts[e.pointerId]) return;
  var q2 = pt(e.clientX, e.clientY); pts[e.pointerId].x = q2.x; pts[e.pointerId].y = q2.y;
  if (Object.keys(pts).length === 2) {
    var d = pinchDist();
    setZoom(zoomT * pinchD / d);
    pinchD = d;
  }
});
function endPts(e) { delete pts[e.pointerId]; if (Object.keys(pts).length < 2) pinchD = 0; }
canvas.addEventListener('pointerup', endPts);
canvas.addEventListener('pointercancel', endPts);

var skyDir = new THREE.Vector3();
/* tiap frame: kamera, langit, dan matahari mengikuti pemain (inp = arah gerak, keys = tombol keyboard) */
function ikutiPemain(dt, inp, keys) {
  var p = player.position;
  /* Dorong joystick ke samping: kamera ikut berputar pelan. Geser layar atau dash menonaktifkannya. */
  if (camPtr === null && dash.t <= 0 && Math.abs(inp.x) > 0.35) {
    var ts = inp.x > 0 ? 1 : -1;
    if (ts !== turnDir) { turnDir = ts; turnUsed = 0; }
    var tstep = ts * ((Math.abs(inp.x) - 0.35) / 0.65) * 0.6 * Math.max(0, 1 - turnUsed / TURN_MAX) * dt;
    status.camYawT -= tstep; turnUsed += Math.abs(tstep);
  } else if (Math.abs(inp.x) < 0.2) { turnDir = 0; turnUsed = 0; }
  if (keys.KeyQ) status.camYawT += 1.8 * dt;
  if (keys.KeyE) status.camYawT -= 1.8 * dt;
  status.camYaw += angDiff(status.camYaw, status.camYawT) * (1 - Math.exp(-16 * dt));
  camPitch += (status.camPitchT - camPitch) * (1 - Math.exp(-12 * dt));
  /* Kamera hidup: menengok ke arah jalan, sedikit mundur saat berlari, terdorong ke depan saat menebas, melebar saat dash */
  if (!status.camPrev) status.camPrev = { x: p.x, z: p.z };
  var avx = (p.x - status.camPrev.x) / Math.max(dt, 0.001), avz = (p.z - status.camPrev.z) / Math.max(dt, 0.001);
  status.camPrev.x = p.x; status.camPrev.z = p.z;
  var lx = avx * 0.12, lz = avz * 0.12;
  if (atk.t > 0) { lx += Math.sin(status.yaw) * 0.25; lz += Math.cos(status.yaw) * 0.25; }
  var ll = Math.sqrt(lx * lx + lz * lz);
  if (ll > 0.9) { lx *= 0.9 / ll; lz *= 0.9 / ll; }
  var lk = 1 - Math.exp(-3 * dt);
  if (dash.t <= 0) { lead.x += (lx - lead.x) * lk; lead.z += (lz - lead.z) * lk; } /* dash tidak memengaruhi kamera */
  camBase.lerp(new THREE.Vector3(p.x + lead.x, 0, p.z + lead.z), 1 - Math.exp(-7 * dt));
  var spd = Math.sqrt(avx * avx + avz * avz);
  if (dash.t <= 0) camZoom += (Math.min(1, spd / SPEED) * 0.025 - camZoom) * (1 - Math.exp(-3 * dt));
  status.shake *= Math.exp(-9 * dt);
  var cpc = Math.cos(camPitch);
  zoomK += (zoomT - zoomK) * (1 - Math.exp(-8 * dt));
  var cd = CAM_DIST * (1 + camZoom) * zoomK;
  camera.position.set(camBase.x + Math.sin(status.camYaw) * cpc * cd, Math.sin(camPitch) * cd, camBase.z + Math.cos(status.camYaw) * cpc * cd);
  if (status.shake > 0.002) { camera.position.x += (Math.random() - 0.5) * status.shake; camera.position.y += (Math.random() - 0.5) * status.shake; }
  look.lerp(new THREE.Vector3(p.x + lead.x, 0.8, p.z + lead.z), 1 - Math.exp(-7 * dt));
  camera.lookAt(look);
  camera.getWorldDirection(skyDir);
  skyU.uPitch.value = Math.asin(Math.max(-1, Math.min(1, -skyDir.y)));
  skyDome.position.copy(camera.position);
  sun.position.set(p.x + 14, 14, p.z + 10);
  sun.target.position.set(p.x, 0, p.z);
}

export { camBase, ikutiPemain, lead, look, setZoom, zoomT };
