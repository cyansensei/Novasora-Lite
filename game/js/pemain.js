/** Model karakter yang dikendalikan: kapsul sementara, siluet tembus, dan pedang. */

import { scene } from './inti.js';
import { START_Z } from './keadaan.js';

/* Cyan: kapsul sementara */
var player = new THREE.Group();
var visual = new THREE.Group();
player.add(visual);
scene.add(player);
var placeholder = new THREE.Group();
var capsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 0.9, 4, 12), new THREE.MeshLambertMaterial({ color: 0x2fbfd9 }));
capsule.position.y = 0.85;
capsule.castShadow = true;
var nose = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.3), new THREE.MeshLambertMaterial({ color: 0xffffff }));
nose.position.set(0, 1.25, 0.38);
placeholder.add(capsule); placeholder.add(nose);
/* Siluet tembus: tampil hanya saat Cyan tertutup kanopi pohon atau rintangan */
var xray = new THREE.Mesh(capsule.geometry, new THREE.MeshBasicMaterial({ color: 0x4fd8f0, transparent: true, opacity: 0.35, depthWrite: false, depthFunc: THREE.GreaterDepth }));
xray.position.y = 0.85; xray.renderOrder = 5;
placeholder.add(xray);
visual.add(placeholder);

var swordPivot = new THREE.Group();
swordPivot.position.y = 1.0; swordPivot.visible = false;
var sword = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.3), new THREE.MeshLambertMaterial({ color: 0xdff6ff, emissive: 0x2a7a8c }));
sword.position.z = 0.95; sword.castShadow = true;
swordPivot.add(sword); player.add(swordPivot);
var arcMat = new THREE.MeshBasicMaterial({ color: 0x8ff0ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
var arc = new THREE.Mesh(new THREE.RingGeometry(0.9, 2.5, 28, 1, -Math.PI / 2 - Math.PI * 0.4, Math.PI * 0.8), arcMat);
arc.rotation.x = -Math.PI / 2; arc.position.y = 0.2;
player.add(arc);
var ringGeo = new THREE.RingGeometry(0.5, 0.75, 32);

player.position.set(0, 0, START_Z);

export { arc, arcMat, capsule, nose, placeholder, player, ringGeo, swordPivot, visual, xray };
