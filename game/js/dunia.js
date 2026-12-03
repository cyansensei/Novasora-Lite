/** Dunia: cahaya, langit senja, pulau, batu rintangan, rumput, dan kerikil. */

import { renderer, scene } from './inti.js';

scene.add(new THREE.HemisphereLight(0xe3d2f2, 0x3a4a3c, 0.8));
var sun = new THREE.DirectionalLight(0xffcf9a, 1.0);
sun.position.set(14, 14, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
sun.shadow.camera.left = -22; sun.shadow.camera.right = 22;
sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -22;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 50;
scene.add(sun); scene.add(sun.target);

/* Langit senja: gradasi warna, matahari, dan pendar searah cahaya (arah sama dengan lampu sun, yaitu dari sisi +x +z).
   Horizon langit disematkan ke kamera supaya langit tetap terlihat saat kamera dimiringkan rendah. */
var skyU = { uPitch: { value: 0.93 }, uSunAz: { value: Math.atan2(10, 14) } };
var skyDome = new THREE.Mesh(new THREE.SphereGeometry(320, 24, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: [
    'uniform float uPitch; uniform float uSunAz; varying vec3 vDir;',
    'void main(){',
    '  vec3 d = normalize(vDir);',
    '  float e = asin(clamp(d.y, -1.0, 1.0)) + uPitch - 0.21;',
    '  float az = atan(d.z, d.x);',
    '  vec3 fd = vec3(cos(e) * cos(az), sin(e), cos(e) * sin(az));',
    '  float se = 0.10;',
    '  vec3 sd = vec3(cos(se) * cos(uSunAz), sin(se), cos(se) * sin(uSunAz));',
    '  float c = dot(fd, sd);',
    '  vec3 hor = vec3(1.0, 0.70, 0.48); vec3 mid = vec3(0.77, 0.34, 0.56); vec3 top = vec3(0.18, 0.17, 0.40);',
    '  vec3 up = mix(hor, mid, smoothstep(0.0, 0.35, e));',
    '  up = mix(up, top, smoothstep(0.25, 1.0, e));',
    '  vec3 dn = mix(hor, vec3(0.62, 0.40, 0.62), smoothstep(0.0, 0.25, -e));',
    '  dn = mix(dn, vec3(0.23, 0.20, 0.44), smoothstep(0.2, 1.0, -e));',
    '  vec3 col = e >= 0.0 ? up : dn;',
    '  float cc = max(c, 0.0);',
    '  col += vec3(1.0, 0.78, 0.5) * (pow(cc, 14.0) * 0.5 + pow(cc, 90.0) * 0.8);',
    '  col = mix(col, vec3(1.0, 0.96, 0.85), smoothstep(cos(0.085), cos(0.075), c));',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n')
}));
skyDome.renderOrder = -10; skyDome.frustumCulled = false;
scene.add(skyDome);

var HALF = 26; /* radius medan lingkaran */

/* Rintangan: x, z, lebar, dalam, tinggi, warna */
var OBST = [
  [5, -4, 3, 3, 2.2, 0x6b7f8c], [-6, -7, 2, 5, 1.6, 0x7a6b8c], [9, 6, 4, 2, 1.2, 0x8c7a6b],
  [-9, 5, 3, 3, 2.8, 0x6b8c7a], [0, -13, 8, 1.5, 1.4, 0x8c6b6b], [-15, -2, 2, 2, 1.8, 0x6b7f8c],
  [14, -10, 3, 3, 2.4, 0x7a6b8c], [-3, 12, 2.5, 2.5, 1.5, 0x8c7a6b], [18, 2, 2, 6, 1.3, 0x6b8c7a]
];
var boxes = [];
OBST.forEach(function (o) {
  boxes.push({ x: o[0], z: o[1], hw: o[2] / 2, hd: o[3] / 2, h: o[4] });
});

/* Medan: pulau melayang berbentuk lingkaran */
var updateDunia = (function () {
  var TAU = Math.PI * 2;
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function instanced(parent, geo, mat, items, cast, recv) {
    var im = new THREE.InstancedMesh(geo, mat, items.length);
    var m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), e = new THREE.Euler(), c = new THREE.Color();
    items.forEach(function (it, i) {
      if (it.q) q.copy(it.q); else q.setFromEuler(e.set(it.rx || 0, it.ry || 0, it.rz || 0));
      m.compose(p.set(it.x, it.y, it.z), q, s.set(it.sx, it.sy, it.sz));
      im.setMatrixAt(i, m); im.setColorAt(i, c.set(it.color));
    });
    im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.frustumCulled = false;
    im.castShadow = !!cast; im.receiveShadow = !!recv;
    parent.add(im); return im;
  }
  var i;

  /* Lantai lingkaran bertekstur: gradasi hijau, bercak rumput gambar (bukan geometri), cincin tipis */
  var S = 1024, C = S / 2, fc = document.createElement('canvas');
  fc.width = fc.height = S;
  var g = fc.getContext('2d'), fr = rng(11);
  var gr = g.createRadialGradient(C, C, 0, C, C, C);
  gr.addColorStop(0, '#3f6e55'); gr.addColorStop(0.45, '#325f4a'); gr.addColorStop(0.92, '#244538'); gr.addColorStop(1, '#1b352d');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  var gp = g.createRadialGradient(C, C, 0, C, C, S * 0.13);
  gp.addColorStop(0, 'rgba(120,160,105,0.6)'); gp.addColorStop(0.6, 'rgba(95,135,95,0.3)'); gp.addColorStop(1, 'rgba(95,135,95,0)');
  g.fillStyle = gp; g.fillRect(0, 0, S, S);
  var gc = ['#5f9a6a', '#4c8560', '#6fae74', '#3a6e55', '#7fbf85'];
  for (i = 0; i < 5000; i++) {
    var fa = fr() * TAU, fd = Math.sqrt(fr()) * C * 0.97, sz = 1 + fr() * 2.5;
    g.globalAlpha = 0.12 + fr() * 0.25;
    g.fillStyle = gc[Math.floor(fr() * gc.length)];
    g.fillRect(C + Math.cos(fa) * fd, C + Math.sin(fa) * fd, sz, sz * 2.2);
  }
  g.globalAlpha = 1;
  g.strokeStyle = 'rgba(140,240,210,0.10)'; g.lineWidth = 3; g.setLineDash([14, 18]);
  [0.42, 0.7].forEach(function (f) { g.beginPath(); g.arc(C, C, C * f, 0, TAU); g.stroke(); });
  g.setLineDash([]);
  var floorTex = new THREE.CanvasTexture(fc);
  floorTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  var floor = new THREE.Mesh(new THREE.CircleGeometry(HALF, 96), new THREE.MeshLambertMaterial({ map: floorTex }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(floor);

  /* Cincin cyan di tepi (juga penanda batas), tanah di bawah pulau, dan batu pembatas */
  var ring = new THREE.Mesh(new THREE.RingGeometry(HALF - 0.35, HALF, 96), new THREE.MeshBasicMaterial({ color: 0x4fd8f0, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02;
  scene.add(ring);
  var under = new THREE.Mesh(new THREE.CylinderGeometry(HALF + 0.6, HALF - 9, 6, 40), new THREE.MeshStandardMaterial({ color: 0x2c3b3c, roughness: 1, flatShading: true }));
  under.position.y = -3.05; under.receiveShadow = true;
  scene.add(under);
  var sr = rng(23), stoneItems = [], stoneCols = ['#5f7c80', '#6b8a8c', '#52706f', '#7b9a96'];
  for (i = 0; i < 80; i++) {
    var sa = i / 80 * TAU + (sr() - 0.5) * 0.05, srad = HALF + 0.35 + (sr() - 0.5) * 0.5, ss = 0.35 + sr() * 0.55;
    stoneItems.push({ x: Math.cos(sa) * srad, y: ss * 0.35, z: Math.sin(sa) * srad, sx: ss * (1 + sr() * 0.6), sy: ss * (0.7 + sr() * 0.5), sz: ss, ry: sr() * TAU, color: stoneCols[Math.floor(sr() * stoneCols.length)] });
  }
  instanced(scene, new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), stoneItems, true, true);

  /* Batuan menggantikan balok. Tabrakan tetap memakai kotak yang sama (tinggi dan lompat tidak berubah). */
  function hash3(x, y, z, s) { var v = Math.sin(Math.round(x * 1000) * 127.1 + Math.round(y * 1000) * 311.7 + Math.round(z * 1000) * 74.7 + s * 19.19) * 43758.5453; return v - Math.floor(v); }
  function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  var mossA = new THREE.Color('#5fa05a'), mossB = new THREE.Color('#3f7a4c'), grayC = new THREE.Color('#8d9a9c');
  var rockC = new THREE.Color(), tmpC = new THREE.Color();
  var rockMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  var plr = rng(61), bushItems = [], tuftItems = [], flowerItems = [];
  var greens = ['#4f7a4f', '#5d8c55', '#6a9b5c', '#456f4b', '#79a866'], flowerCols = ['#ffc2d6', '#ff9dbd', '#ffe08a', '#ffffff'];
  function edgePt(hw, hd, out) {
    var side = Math.floor(plr() * 4), u = plr() * 2 - 1;
    if (side === 0) return [hw + out, u * hd];
    if (side === 1) return [-hw - out, u * hd];
    if (side === 2) return [u * hw, hd + out];
    return [u * hw, -hd - out];
  }
  /* Helai rumput melengkung dan runcing (bukan kerucut kaku). y = pangkal helai. */
  var grassTints = ['#ffffff', '#eaffdd', '#d8f5cf', '#f4ffd2', '#c9ecc4'];
  function addTuft(x, y, z, blades, spread) {
    for (var b = 0; b < blades; b++) {
      var h = 0.35 + plr() * 0.5;
      tuftItems.push({ x: x + (plr() - 0.5) * spread, y: y, z: z + (plr() - 0.5) * spread, sx: 0.8 + plr() * 0.7, sy: h, sz: 0.3 + plr() * 0.6, ry: plr() * TAU, rx: (plr() - 0.5) * 0.22, rz: (plr() - 0.5) * 0.22, color: grassTints[Math.floor(plr() * grassTints.length)] });
    }
  }
  OBST.forEach(function (o, idx) {
    var hw = o[2] / 2, hd = o[3] / 2, H = o[4], cx = o[0], cz = o[1], vi;
    var geo = new THREE.IcosahedronGeometry(1, 2);
    var pos = geo.attributes.position;
    for (vi = 0; vi < pos.count; vi++) {
      var ux = pos.getX(vi), uy = pos.getY(vi), uz = pos.getZ(vi);
      var rho = Math.sqrt(ux * ux + uz * uz), ang = Math.atan2(uz, ux);
      var c = Math.cos(ang), s = Math.sin(ang);
      var mx = Math.max(Math.abs(c), Math.abs(s)) || 1;
      var sq = 1 + 0.55 * (1 / mx - 1);
      var n = hash3(ux, uy, uz, idx);
      var t = Math.max(0, Math.min(1, (uy + 0.15) / 0.85));
      var side = t < 0.85 ? 1 : 0;
      var rr = Math.pow(rho, 0.35) * (1 - 0.14 * n * side);
      var y = t * H * 1.18 + (n - 0.5) * 0.1 * H * (t > 0 ? side : 0);
      y = Math.min(H, Math.max(0, y));
      pos.setXYZ(vi, c * rr * sq * hw * 0.98, y, s * rr * sq * hd * 0.98);
    }
    geo.computeVertexNormals();
    var nor = geo.attributes.normal, col = new Float32Array(pos.count * 3);
    rockC.set(o[5]).lerp(grayC, 0.55);
    for (vi = 0; vi < pos.count; vi++) {
      var py = pos.getY(vi), ny = nor.getY(vi);
      var nn = hash3(pos.getX(vi) * 1.7, py * 1.7, pos.getZ(vi) * 1.7, idx + 5);
      tmpC.copy(rockC).multiplyScalar(0.72 + 0.28 * (py / H) + (nn - 0.5) * 0.18);
      var m = Math.min(1, smooth(0.4, 0.85, ny) * (0.6 + 0.4 * nn) + (1 - smooth(0, 0.25, py / H)) * 0.4 * nn);
      tmpC.lerp(nn > 0.5 ? mossA : mossB, m);
      col[vi * 3] = tmpC.r; col[vi * 3 + 1] = tmpC.g; col[vi * 3 + 2] = tmpC.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var rock = new THREE.Mesh(geo, rockMat);
    rock.position.set(cx, 0, cz);
    rock.castShadow = true; rock.receiveShadow = true;
    scene.add(rock);

    /* Sentuhan tumbuhan: semak di kaki batu, rumput kecil, dan sedikit bunga di atas */
    var k, p;
    for (k = 0; k < 3; k++) {
      p = edgePt(hw, hd, 0.05 + plr() * 0.2);
      var bs = 0.2 + plr() * 0.2;
      bushItems.push({ x: cx + p[0], y: bs * 0.6, z: cz + p[1], sx: bs * 1.2, sy: bs, sz: bs * 1.2, rx: plr() * TAU, ry: plr() * TAU, rz: plr() * TAU, color: greens[Math.floor(plr() * greens.length)] });
    }
    for (k = 0; k < 5; k++) { p = edgePt(hw, hd, 0.1 + plr() * 0.4); addTuft(cx + p[0], 0, cz + p[1], 4, 0.3); }
    for (k = 0; k < 2; k++) {
      var tx = cx + (plr() - 0.5) * hw * 1.0, tz = cz + (plr() - 0.5) * hd * 1.0;
      addTuft(tx, H, tz, 4, 0.25);
      flowerItems.push({ x: tx, y: H + 0.4, z: tz, sx: 0.08, sy: 0.08, sz: 0.08, rx: plr() * TAU, ry: plr() * TAU, rz: plr() * TAU, color: flowerCols[Math.floor(plr() * flowerCols.length)] });
    }
    p = edgePt(hw, hd, 0.3);
    flowerItems.push({ x: cx + p[0], y: 0.3, z: cz + p[1], sx: 0.08, sy: 0.08, sz: 0.08, rx: 0, ry: plr() * TAU, rz: 0, color: flowerCols[Math.floor(plr() * 2)] });
  });
  var plantMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true });
  instanced(scene, new THREE.IcosahedronGeometry(1, 0), plantMat, bushItems, true, false);
  /* Sebaran rumput dan kerikil di seluruh lantai pulau, menghindari batu besar dan batang pohon */
  function freeSpot(minR) {
    for (var tries = 0; tries < 30; tries++) {
      var fa = plr() * TAU, fd = Math.sqrt(plr()) * (HALF - 2.2);
      if (fd < minR) continue;
      var fx = Math.cos(fa) * fd, fz = Math.sin(fa) * fd, ok = true;
      for (var bi = 0; bi < boxes.length; bi++) {
        var bx = boxes[bi];
        if (Math.abs(fx - bx.x) < bx.hw + 0.5 && Math.abs(fz - bx.z) < bx.hd + 0.5) { ok = false; break; }
      }
      if (ok) return [fx, fz];
    }
    return null;
  }
  var pebbleItems = [], pebCols = ['#7b8a8c', '#6b7a78', '#8d9a9c', '#5f6e6a', '#9a9484', '#74806f', '#a3aaa6'];
  function addPebble(x, z, big) {
    var ps0 = (0.05 + plr() * 0.15) * (big ? 1.5 : 1);
    pebbleItems.push({ x: x, y: ps0 * 0.25, z: z, sx: ps0 * (1 + plr() * 0.7), sy: ps0 * (0.55 + plr() * 0.35), sz: ps0 * (0.9 + plr() * 0.5), rx: (plr() - 0.5) * 0.4, ry: plr() * TAU, rz: (plr() - 0.5) * 0.4, color: pebCols[Math.floor(plr() * pebCols.length)] });
  }
  var gi, gj, gsp;
  for (gi = 0; gi < 150; gi++) { gsp = freeSpot(1.4); if (gsp) addPebble(gsp[0], gsp[1], plr() < 0.12); }
  for (gi = 0; gi < 22; gi++) {
    gsp = freeSpot(1.6);
    if (!gsp) continue;
    for (gj = 0; gj < 4 + Math.floor(plr() * 4); gj++) addPebble(gsp[0] + (plr() - 0.5) * 1.0, gsp[1] + (plr() - 0.5) * 1.0, plr() < 0.2);
    addTuft(gsp[0], 0, gsp[1], 8, 0.8);
  }
  for (gi = 0; gi < 230; gi++) { gsp = freeSpot(1.3); if (gsp) addTuft(gsp[0], 0, gsp[1], 6 + Math.floor(plr() * 6), 0.55); }
  instanced(scene, new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), pebbleItems, true, true);

  var grassTime = { value: 0 };
  var bladeGeo = (function () {
    var N = 6, bp = [], bc = [], bi2 = [], cb = new THREE.Color('#2c5a3d'), ct = new THREE.Color('#a8dc8e'), cc = new THREE.Color(), u, w, q;
    for (q = 0; q <= N; q++) {
      u = q / N; w = 0.04 * (1 - Math.pow(u, 1.6));
      bp.push(-w, u, 0.35 * u * u, w, u, 0.35 * u * u);
      cc.copy(cb).lerp(ct, Math.pow(u, 0.9));
      bc.push(cc.r, cc.g, cc.b, cc.r, cc.g, cc.b);
    }
    for (q = 0; q < N; q++) { var a0 = q * 2; bi2.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2); }
    var g2 = new THREE.BufferGeometry();
    g2.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3));
    g2.setAttribute('color', new THREE.Float32BufferAttribute(bc, 3));
    g2.setIndex(bi2); g2.computeVertexNormals();
    return g2;
  })();
  var grassMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  grassMat.onBeforeCompile = function (sh) {
    sh.uniforms.uTime = grassTime;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float gph = instanceMatrix[3].x * 0.6 + instanceMatrix[3].z * 0.45;\n float gsw = position.y * position.y;\n transformed.x += sin(uTime * 1.5 + gph) * 0.16 * gsw;\n transformed.z += cos(uTime * 1.2 + gph * 1.3) * 0.1 * gsw;');
  };
  instanced(scene, bladeGeo, grassMat, tuftItems, true, true); /* rumput kini bisa membuat dan menerima bayangan */
  instanced(scene, new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, flatShading: true, emissive: 0x6a2547, emissiveIntensity: 0.15 }), flowerItems, false, false);


  return function (t) {
    grassTime.value = t; /* rumput bergoyang */
  };
})();

export { boxes, HALF, OBST, skyDome, skyU, sun, updateDunia };
