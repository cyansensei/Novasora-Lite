/** Angka dasar dan nilai yang diubah oleh lebih dari satu modul gameplay. */

import { DUNIA } from './data/dunia/index.js';

var START_Z = DUNIA.mulaiZ;
var SPEED = 5.2; /* kecepatan gerak pada SPD 100 */
var DASH_SPEED = 22;

var status = {
  started: true,
  paused: true,
  yaw: 0 /* arah hadap pemain */,
  targetYaw: 0,
  airborne: false,
  vy: 0,
  shake: 0 /* getar kamera */,
  camPrev: null,
  camYaw: 0,
  camYawT: 0,
  camPitchT: 0,
};
var vel = new THREE.Vector3();

var atk = { t: 0, total: 0.32, combo: 0, win: 0, buf: false, held: false, kena: false };
var dash = { t: 0, dx: 0, dz: 0, trail: 0 };

export { atk, dash, DASH_SPEED, SPEED, START_Z, status, vel };
