/** Peta kecil. */

import { HALF, OBST } from './dunia.js';
import { onTap } from './jeda.js';
import { status } from './keadaan.js';
import { player } from './pemain.js';

var mapBox = document.getElementById('map'), mapC = document.getElementById('mapC'), mctx = mapC.getContext('2d');
var mapDpr = Math.min(window.devicePixelRatio || 1, 2);
function sizeMap() {
  var w = mapC.clientWidth || 96;
  mapC.width = mapC.height = Math.max(1, Math.round(w * mapDpr));
}
function toggleMap() { mapBox.classList.toggle('big'); sizeMap(); }
onTap(mapBox, function () { toggleMap(); mapBox.blur(); });
window.addEventListener('resize', sizeMap);
window.addEventListener('keydown', function (e) {
  if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) toggleMap();
});
function hexCss(n) { return '#' + ('000000' + n.toString(16)).slice(-6); }
function drawMap() {
  var S = mapC.width, k = S / (HALF * 2), i;
  mctx.clearRect(0, 0, S, S);
  mctx.save();
  mctx.beginPath(); mctx.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); mctx.clip();
  /* Atas peta = arah pandang kamera */
  mctx.translate(S / 2, S / 2); mctx.rotate(status.camYaw); mctx.translate(-S / 2, -S / 2);
  mctx.fillStyle = 'rgba(43,74,63,0.6)';
  mctx.fillRect(0, 0, S, S);
  for (i = 0; i < OBST.length; i++) {
    var o = OBST[i];
    mctx.fillStyle = hexCss(o[5]);
    mctx.fillRect((o[0] - o[2] / 2 + HALF) * k, (o[1] - o[3] / 2 + HALF) * k, o[2] * k, o[3] * k);
  }
  mctx.save();
  mctx.translate((player.position.x + HALF) * k, (player.position.z + HALF) * k);
  mctx.rotate(Math.PI - status.yaw);
  var a = Math.max(4, S * 0.045);
  mctx.fillStyle = '#4fd8f0';
  mctx.strokeStyle = '#06222b';
  mctx.lineWidth = 1;
  mctx.beginPath();
  mctx.moveTo(0, -a * 1.3); mctx.lineTo(a, a); mctx.lineTo(0, a * 0.4); mctx.lineTo(-a, a);
  mctx.closePath(); mctx.fill(); mctx.stroke();
  mctx.restore();
  mctx.restore();
  mctx.strokeStyle = 'rgba(79,216,240,0.35)';
  mctx.lineWidth = 1;
  mctx.beginPath(); mctx.arc(S / 2, S / 2, S / 2 - 0.5, 0, Math.PI * 2); mctx.stroke();
}
sizeMap();

export { drawMap };
