/** Masukan gerak: keyboard dan joystick virtual. */

import { setZoom, zoomT } from './kamera.js';
import { pt } from './layar.js';

var keys = {};
var joy = { x: 0, y: 0 };
window.addEventListener('keydown', function (e) {
  keys[e.code] = true;
  if (e.code === 'Equal' || e.code === 'NumpadAdd') setZoom(zoomT / 1.15);
  if (e.code === 'Minus' || e.code === 'NumpadSubtract') setZoom(zoomT * 1.15);
});
window.addEventListener('keyup', function (e) { keys[e.code] = false; });
window.addEventListener('blur', function () { keys = {}; });

var stick = document.getElementById('stick'), knob = document.getElementById('knob');
var stickId = null, SR = 50, DEAD = 0.12;
function setStick(e) {
  var r = stick.getBoundingClientRect();
  var pc = pt(r.left + r.width / 2, r.top + r.height / 2), pp = pt(e.clientX, e.clientY);
  var dx = pp.x - pc.x, dy = pp.y - pc.y;
  var d = Math.sqrt(dx * dx + dy * dy);
  if (d > SR) { dx = dx / d * SR; dy = dy / d * SR; d = SR; }
  knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  var m = d / SR;
  if (m < DEAD) { joy.x = 0; joy.y = 0; return; }
  joy.x = dx / SR; joy.y = -dy / SR;
}
stick.addEventListener('pointerdown', function (e) {
  if (stickId !== null) return; /* jari kedua di joystick diabaikan, jari lain tetap bebas menekan tombol */
  stickId = e.pointerId;
  try { stick.setPointerCapture(e.pointerId); } catch (x) {}
  setStick(e);
});
stick.addEventListener('pointermove', function (e) { if (e.pointerId === stickId) setStick(e); });
function endStick(e) {
  if (e.pointerId !== stickId) return;
  stickId = null; joy.x = 0; joy.y = 0;
  knob.style.transform = 'translate(0,0)';
}
stick.addEventListener('pointerup', endStick);
stick.addEventListener('pointercancel', endStick);

function readInput() {
  var kx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  var ky = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  var x = joy.x + kx, y = joy.y + ky;
  var m = Math.sqrt(x * x + y * y);
  if (m > 1) { x /= m; y /= m; }
  return { x: x, y: y, m: Math.min(m, 1) };
}

/* lepaskan semua masukan (dipakai saat jeda) */
function lepasInput() {
  joy.x = 0;
  joy.y = 0;
  keys = {};
  knob.style.transform = 'translate(0,0)';
  stickId = null;
}

export { keys, lepasInput, readInput };
