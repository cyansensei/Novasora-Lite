/** Ukuran layar. Di HP yang berdiri, tampilan diputar ke landscape. */

import { camera, renderer } from './inti.js';

/* Paksa landscape di HP: kalau layar portrait, tampilan diputar lewat CSS */
var forced = false;
function applyForce() {
  var t = (navigator.maxTouchPoints || 0) > 0 && !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var f = t && window.innerHeight > window.innerWidth;
  var r = document.documentElement;
  r.style.setProperty('--fw', window.innerWidth + 'px');
  r.style.setProperty('--fh', window.innerHeight + 'px');
  if (f !== forced) { forced = f; r.classList.toggle('force', f); }
  r.classList.toggle('pendek', (f ? window.innerWidth : window.innerHeight) < 350);
}
/* Ubah koordinat layar ke koordinat tampilan landscape */
function pt(x, y) { return forced ? { x: y, y: window.innerWidth - x } : { x: x, y: y }; }
function resize() {
  applyForce();
  var w = forced ? window.innerHeight : window.innerWidth, h = forced ? window.innerWidth : window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

export { pt, resize };
