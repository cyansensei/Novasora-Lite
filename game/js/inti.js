/** Renderer, scene, dan kamera 3D. THREE adalah global dari <script> CDN di cyan.html.
    Kalau THREE atau WebGL tidak ada: tampilkan pesan, lalu lempar error supaya modul lain tidak jalan. */

import { DUNIA } from './data/dunia/index.js';

var errBox = document.getElementById('err');
var renderer, canvas = document.getElementById('c');
/* induk = halaman lobi, kalau game dibuka di dalam bingkainya (js/fitur/gameplay.js) */
var induk = null;
try { if (window.parent !== window && window.parent.location.origin === window.location.origin) induk = window.parent; } catch (e) {}
function keInduk(pesan, tujuan) { induk.postMessage({ novasora: pesan, tujuan: tujuan }, window.location.origin); }

try {
  if (typeof THREE === 'undefined') throw new Error('no three');
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
} catch (e) { errBox.hidden = false; if (induk) keInduk('gagal'); throw e;
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

var scene = new THREE.Scene();
scene.background = new THREE.Color(DUNIA.kabut.warna);
scene.fog = new THREE.Fog(DUNIA.kabut.warna, DUNIA.kabut.dekat, DUNIA.kabut.jauh);

var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 450);

export { camera, canvas, induk, keInduk, renderer, scene };
