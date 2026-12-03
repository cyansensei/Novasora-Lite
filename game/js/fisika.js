/** Tabrakan dengan batu dan tepi pulau, tinggi pijakan, dan selisih sudut. */

import { boxes, HALF } from './dunia.js';

function collide(p, rr) {
  var R = rr || 0.45;
  for (var i = 0; i < boxes.length; i++) {
    var b = boxes[i];
    if (p.y >= b.h - 0.05) continue;
    var cx = Math.max(b.x - b.hw, Math.min(p.x, b.x + b.hw));
    var cz = Math.max(b.z - b.hd, Math.min(p.z, b.z + b.hd));
    var dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 < R * R) {
      if (d2 > 1e-6) {
        var d = Math.sqrt(d2), push = R - d;
        p.x += dx / d * push; p.z += dz / d * push;
      } else {
        var ox = b.hw - Math.abs(p.x - b.x), oz = b.hd - Math.abs(p.z - b.z);
        if (ox < oz) p.x += (p.x >= b.x ? 1 : -1) * (ox + R);
        else p.z += (p.z >= b.z ? 1 : -1) * (oz + R);
      }
    }
  }
  var lim = HALF - R, dist = Math.sqrt(p.x * p.x + p.z * p.z);
  if (dist > lim) { p.x *= lim / dist; p.z *= lim / dist; }
}
function angDiff(a, b) {
  var d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function groundAt(x, z, y) {
  var g = 0;
  for (var i = 0; i < boxes.length; i++) {
    var b = boxes[i];
    if (Math.abs(x - b.x) <= b.hw + 0.25 && Math.abs(z - b.z) <= b.hd + 0.25 && y >= b.h - 0.05) g = Math.max(g, b.h);
  }
  return g;
}

export { angDiff, collide, groundAt };
