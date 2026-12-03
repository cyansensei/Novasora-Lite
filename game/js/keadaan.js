/** Angka dasar dan nilai yang diubah oleh lebih dari satu modul gameplay. */

var START_Z = 9; /* titik mulai pemain */
var SPEED = 5.2;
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

var atk = { t: 0, total: 0.32, combo: 0, win: 0, buf: false, held: false };
var dash = { t: 0, cd: 0, dx: 0, dz: 0, trail: 0 };

export { atk, dash, DASH_SPEED, SPEED, START_Z, status, vel };
