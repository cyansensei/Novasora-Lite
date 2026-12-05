/** Titik masuk gameplay: memasang modul, menjalankan putaran frame, dan mengabari lobi saat siap. */

import { camera, induk, keInduk, renderer, scene } from './inti.js';
import { updateDunia } from './dunia.js';
import { keys, readInput } from './input.js';
import { ikutiPemain } from './kamera.js';
import './jeda.js';
import { statusAktif, tabrakTim } from './tim.js';
import { actionStep, vertStep } from './aksi.js';
import { musuhStep, tabrakMusuh } from './turret.js';
import { drawMap } from './peta.js';
import { angDiff, collide } from './fisika.js';
import { atk, dash, DASH_SPEED, SPEED, status, vel } from './keadaan.js';
import { placeholder, player, xray } from './pemain.js';

var clock = new THREE.Clock(), time = 0;
function tick() {
  var dt = Math.min(clock.getDelta(), 0.05);
  if (status.paused) { renderer.render(scene, camera); requestAnimationFrame(tick); return; }
  time += dt;
  updateDunia(time);

  var inp = readInput();
  var mv = atk.t > 0 ? 0.35 : 1;
  /* Arah joystick mengikuti arah kamera */
  var cwx = Math.cos(status.camYaw) * inp.x - Math.sin(status.camYaw) * inp.y, cwz = -Math.sin(status.camYaw) * inp.x - Math.cos(status.camYaw) * inp.y;
  var st = statusAktif().stat, laju = SPEED * (st && st.SPD > 0 ? st.SPD / 100 : 1); /* SPD 100 = standar */
  var tx = cwx * laju * mv, tz = cwz * laju * mv;
  var k = 1 - Math.exp(-12 * dt);
  vel.x += (tx - vel.x) * k;
  vel.z += (tz - vel.z) * k;
  if (dash.t > 0) { vel.x = dash.dx * DASH_SPEED; vel.z = dash.dz * DASH_SPEED; }
  player.position.x += vel.x * dt;
  player.position.z += vel.z * dt;
  collide(player.position);
  tabrakTim(player.position);
  tabrakMusuh(player.position);
  collide(player.position);
  vertStep(dt);
  xray.visible = (player.position.x * player.position.x + player.position.z * player.position.z) < 64;

  var speed = Math.sqrt(vel.x * vel.x + vel.z * vel.z);
  if (speed > 0.4 && atk.t <= 0) status.targetYaw = Math.atan2(vel.x, vel.z);
  status.yaw += angDiff(status.yaw, status.targetYaw) * (1 - Math.exp(-14 * dt));
  player.rotation.y = status.yaw;
  actionStep(dt);
  musuhStep(dt);

  placeholder.position.y = speed > 0.6 ? Math.abs(Math.sin(time * 12)) * 0.06 : 0;
  ikutiPemain(dt, inp, keys);

  drawMap();
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
tick();

/* Kabari lobi saat game siap tampil: halaman dan font termuat, shader sudah disusun, dan jarak antar frame sudah rata.
   Lamanya mengikuti perangkat; paling lama 8 detik menunggu frame rata. */
if (induk) {
  window.addEventListener('load', function () {
    var font = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.race([font, new Promise(function (r) { setTimeout(r, 4000); })]).then(function () {
      renderer.compile(scene, camera);
      var mulai = performance.now(), lalu = 0, jarak = [];
      requestAnimationFrame(function cek(t) {
        if (lalu) jarak.push(t - lalu);
        lalu = t;
        if (jarak.length > 12) jarak.shift();
        var rata = jarak.length === 12 && Math.max.apply(null, jarak) <= Math.min.apply(null, jarak) * 1.6 + 8;
        if (rata || t - mulai > 8000) keInduk('siap');
        else requestAnimationFrame(cek);
      });
    });
  });
  /* lepaskan memori grafis saat bingkai game dibuang, supaya main berulang kali tetap ringan */
  window.addEventListener('pagehide', function () { renderer.forceContextLoss(); });
}
