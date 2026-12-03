(function () {
  var errBox = document.getElementById('err');
  var renderer, canvas = document.getElementById('c');
  /* induk = halaman lobi, kalau game dibuka di dalam bingkainya (js/fitur/gameplay.js) */
  var induk = null;
  try { if (window.parent !== window && window.parent.location.origin === window.location.origin) induk = window.parent; } catch (e) {}
  function keInduk(pesan, tujuan) { induk.postMessage({ novasora: pesan, tujuan: tujuan }, window.location.origin); }
  try {
    if (typeof THREE === 'undefined') throw new Error('no three');
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  } catch (e) { errBox.hidden = false; if (induk) keInduk('gagal'); return; }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc4809a);
  scene.fog = new THREE.Fog(0xc4809a, 45, 170); /* jarak pandang diperluas */

  var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 450);
  var CAM_OFF = new THREE.Vector3(0, 12, 9);
  /* Kamera orbit: putar 360° dan atur kemiringan lewat geser jari (atau mouse). Q/E memutar di komputer. */
  var CAM_DIST = CAM_OFF.length();
  var CAM_PITCH0 = Math.atan2(CAM_OFF.y, Math.sqrt(CAM_OFF.x * CAM_OFF.x + CAM_OFF.z * CAM_OFF.z));
  var CAM_PMIN = 0.62 - 25 * Math.PI / 180, CAM_PMAX = 1.15 - 5 * Math.PI / 180; /* batas kemiringan: sekitar 10,5° sampai 61° (batas bawah diturunkan 15°) */
  var ZOOM_MIN = 0.45, ZOOM_MAX = 1.9, zoomT = 1, zoomK = 1; /* zoom pengguna: pengali jarak kamera */
  function setZoom(z) { zoomT = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z)); }
  var camYaw = 0, camYawT = 0, camPitch = CAM_PITCH0, camPitchT = CAM_PITCH0;
  var lead = { x: 0, z: 0 }, camZoom = 0, camPrev = null;
  var turnDir = 0, turnUsed = 0, TURN_MAX = 0.15; /* putaran kamera dari joystick: maksimal sekitar 9° per belokan */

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
  var skyDir = new THREE.Vector3();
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

  /* Medan: pulau melayang berbentuk lingkaran. Pohon Senja tumbuh di tengah (tanpa rumput supaya ringan). */
  var TREE_S = 1.2; /* skala pohon (sebelumnya 0.85, lalu 1.8 terlalu besar) */
  var updatePetals = (function () {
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

    /* Pohon Senja prosedural (dari file Pohon_Senja.html) */
    var tree = new THREE.Group(); tree.scale.setScalar(TREE_S); /* pohon dihapus: grup tidak ditambahkan ke scene */
    var R = rng(7), branches = [], tips = [], UP = new THREE.Vector3(0, 1, 0);
    function tilt(dir, ang) {
      var ax = new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).cross(dir).normalize();
      return dir.clone().applyAxisAngle(ax, ang);
    }
    var LEN = [1.2, 2.5, 1.8, 1.25, 0.85], RAD = [0.42, 0.2, 0.1, 0.052, 0.026];
    function grow(start, dir, depth) {
      var len = LEN[depth] * (0.85 + R() * 0.3);
      var end = start.clone().addScaledVector(dir, len);
      branches.push({ a: start, b: end, r: RAD[depth] });
      if (depth === 4) { tips.push(end); return; }
      var kids = depth === 1 ? 3 : (depth === 2 ? 3 : 2);
      for (var k = 0; k < kids; k++) {
        var d = tilt(dir, 0.5 + R() * 0.55);
        d.y += 0.18; d.normalize();
        grow(end.clone().addScaledVector(dir, -len * (0.1 + R() * 0.25)), d, depth + 1);
      }
      if (depth >= 2) grow(end, tilt(dir, 0.15 + R() * 0.3), depth + 1);
    }
    (function () {
      var pos = new THREE.Vector3(0, 0.2, 0), dir = new THREE.Vector3(0.05, 1, 0.03).normalize();
      for (var n0 = 0; n0 < 4; n0++) {
        var end = pos.clone().addScaledVector(dir, LEN[0]);
        branches.push({ a: pos.clone(), b: end, r: RAD[0] * (1 - n0 * 0.14) });
        if (n0 >= 1) {
          var n = n0 === 1 ? 3 : 2;
          for (var k = 0; k < n; k++) {
            var d = tilt(dir, 0.75 + R() * 0.5); d.y = Math.max(d.y, 0.15); d.normalize();
            grow(end.clone(), d, 1);
          }
        }
        pos = end; dir = tilt(dir, 0.22 + R() * 0.12); dir.y = Math.abs(dir.y) + 0.7; dir.normalize();
      }
      grow(pos.clone(), new THREE.Vector3(0.1, 1, 0.05).normalize(), 1);
      for (var j = 0; j < 6; j++) {
        var a = j / 6 * TAU + R() * 0.4, dd = new THREE.Vector3(Math.cos(a), -0.12, Math.sin(a)).normalize();
        var s0 = new THREE.Vector3(Math.cos(a) * 0.12, 0.5, Math.sin(a) * 0.12);
        branches.push({ a: s0, b: s0.clone().addScaledVector(dd, 1.5), r: 0.26 });
      }
    })();
    var barkCols = ['#4a3329', '#54392d', '#3f2c24'], barkItems = [];
    branches.forEach(function (br) {
      var dv = br.b.clone().sub(br.a), len = dv.length();
      var q = new THREE.Quaternion().setFromUnitVectors(UP, dv.normalize());
      var mid = br.a.clone().add(br.b).multiplyScalar(0.5);
      barkItems.push({ x: mid.x, y: mid.y, z: mid.z, sx: br.r, sy: len * 1.04, sz: br.r, q: q, color: barkCols[Math.floor(R() * barkCols.length)] });
    });
    instanced(tree, new THREE.CylinderGeometry(0.62, 1, 1, 7, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), barkItems, true, true);

    /* Bunga: jumlah dibatasi 1700 agar tetap ringan di HP */
    var BLOOM = 1700, bloomCols = ['#ffc2d6', '#ffb0cb', '#ff9dbd', '#ffd9e4', '#f7a8c4', '#ffe6ee'], bloomItems = [];
    var order = tips.slice();
    for (i = order.length - 1; i > 0; i--) { var j2 = Math.floor(R() * (i + 1)); var tmp = order[i]; order[i] = order[j2]; order[j2] = tmp; }
    var guard = 0;
    while (bloomItems.length < BLOOM && guard < BLOOM * 3) {
      for (var oi = 0; oi < order.length; oi++) {
        if (bloomItems.length >= BLOOM) break;
        var t = order[oi]; guard++;
        var ba = R() * TAU, bb = Math.acos(2 * R() - 1), brr = Math.cbrt(R()) * 0.85, bs = 0.2 + R() * 0.22;
        bloomItems.push({ x: t.x + Math.sin(bb) * Math.cos(ba) * brr, y: t.y + Math.cos(bb) * brr * 0.75, z: t.z + Math.sin(bb) * Math.sin(ba) * brr, sx: bs, sy: bs * 0.85, sz: bs, rx: R() * TAU, ry: R() * TAU, rz: R() * TAU, color: bloomCols[Math.floor(R() * bloomCols.length)] });
      }
    }
    instanced(tree, new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65, flatShading: true, emissive: 0x6a2547, emissiveIntensity: 0.35 }), bloomItems, true, true);

    var treeTime = { value: 0 }; /* tidak dipakai pohon lama, dijaga agar kode update tetap valid */

    /* Kelopak di tanah */
    var pr = rng(41), petalItems = [], petalCols = ['#ffc2d6', '#ffb0cb', '#ffd9e4', '#ff9dbd'];
    for (i = 0; i < 350; i++) {
      var pa = pr() * TAU, pd = 1.5 + Math.pow(pr(), 0.8) * 8 * TREE_S * 0.7;
      petalItems.push({ x: Math.cos(pa) * pd, y: 0.03, z: Math.sin(pa) * pd, sx: 1, sy: 1, sz: 1, rx: -Math.PI / 2, rz: pr() * TAU, color: petalCols[Math.floor(pr() * petalCols.length)] });
    }
    /* kelopak di tanah dihapus bersama pohon */

    /* Kelopak jatuh (120 saja) */
    var PET = 200;
    var petalMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.15, 0.1), new THREE.MeshBasicMaterial({ color: 0xffd0de, side: THREE.DoubleSide }), PET);
    petalMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    petalMesh.frustumCulled = false; /* kelopak jatuh tidak ditampilkan tanpa pohon */
    var pet = [];
    for (i = 0; i < PET; i++) {
      var fa2 = R() * TAU, fd2 = Math.sqrt(R()) * 5.5;
      pet.push({ x: Math.cos(fa2) * fd2, y: 0.5 + R() * 10, z: Math.sin(fa2) * fd2, v: 0.35 + R() * 0.4, ph: R() * TAU, sp: 0.8 + R() * 1.6, rx: R() * TAU, ry: R() * TAU, rs: 1 + R() * 3 });
    }
    var pm = new THREE.Matrix4(), pq = new THREE.Quaternion(), pp = new THREE.Vector3(), ps = new THREE.Vector3(1, 1, 1), pe = new THREE.Euler();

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

    /* Batang pohon menghalangi pemain */
    /* Batang pohon dihapus: tidak ada tabrakan di tengah pulau */

    return function (t, dt) {
      grassTime.value = t; treeTime.value = t;
      for (var n = 0; n < PET; n++) {
        var p = pet[n];
        p.y -= p.v * dt;
        if (p.y < 0.05) { var a = R() * TAU, d = Math.sqrt(R()) * 5.5; p.x = Math.cos(a) * d; p.z = Math.sin(a) * d; p.y = 6 + R() * 5; }
        var x = p.x + Math.sin(t * p.sp + p.ph) * 0.6, z = p.z + Math.cos(t * p.sp * 0.8 + p.ph) * 0.5;
        pq.setFromEuler(pe.set(p.rx + t * p.rs, p.ry + t * p.rs * 0.7, 0));
        pm.compose(pp.set(x, p.y, z), pq, ps);
        petalMesh.setMatrixAt(n, pm);
      }
      petalMesh.instanceMatrix.needsUpdate = true;
    };
  })();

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

  /* Input */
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
    hideHint();
  });
  stick.addEventListener('pointermove', function (e) { if (e.pointerId === stickId) setStick(e); });
  function endStick(e) {
    if (e.pointerId !== stickId) return;
    stickId = null; joy.x = 0; joy.y = 0;
    knob.style.transform = 'translate(0,0)';
  }
  stick.addEventListener('pointerup', endStick);
  stick.addEventListener('pointercancel', endStick);

  function hideHint() {}

  /* Geser di area kosong layar: kiri-kanan memutar kamera, atas-bawah mengatur kemiringan. Joystick dan tombol tidak terpengaruh. */
  var camPtr = null, camLX = 0, camLY = 0;
  canvas.addEventListener('pointerdown', function (e) {
    if (paused || !started || camPtr !== null) return;
    camPtr = e.pointerId; var q0 = pt(e.clientX, e.clientY); camLX = q0.x; camLY = q0.y;
    try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
    hideHint();
  });
  canvas.addEventListener('pointermove', function (e) {
    if (e.pointerId !== camPtr) return;
    var q1 = pt(e.clientX, e.clientY);
    var dx = q1.x - camLX, dy = q1.y - camLY;
    camLX = q1.x; camLY = q1.y;
    camYawT -= dx * 0.008;
    camPitchT = Math.max(CAM_PMIN, Math.min(CAM_PMAX, camPitchT + dy * 0.005));
  });
  function endCam(e) { if (e.pointerId === camPtr) camPtr = null; }
  canvas.addEventListener('pointerup', endCam);
  canvas.addEventListener('pointercancel', endCam);
  /* Zoom: roda mouse atau cubit dua jari (tombol + dan - di keyboard juga bisa) */
  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    setZoom(zoomT * Math.exp(e.deltaY * 0.001));
  }, { passive: false });
  var pts = {}, pinchD = 0;
  function pinchDist() {
    var k = Object.keys(pts), a = pts[k[0]], b = pts[k[1]];
    return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)) || 1;
  }
  canvas.addEventListener('pointerdown', function (e) {
    pts[e.pointerId] = pt(e.clientX, e.clientY);
    if (Object.keys(pts).length === 2) { pinchD = pinchDist(); camPtr = null; }
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId]) return;
    var q2 = pt(e.clientX, e.clientY); pts[e.pointerId].x = q2.x; pts[e.pointerId].y = q2.y;
    if (Object.keys(pts).length === 2) {
      var d = pinchDist();
      setZoom(zoomT * pinchD / d);
      pinchD = d;
    }
  });
  function endPts(e) { delete pts[e.pointerId]; if (Object.keys(pts).length < 2) pinchD = 0; }
  canvas.addEventListener('pointerup', endPts);
  canvas.addEventListener('pointercancel', endPts);

  function readInput() {
    var kx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
    var ky = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
    if (kx || ky) hideHint();
    var x = joy.x + kx, y = joy.y + ky;
    var m = Math.sqrt(x * x + y * y);
    if (m > 1) { x /= m; y /= m; }
    return { x: x, y: y, m: Math.min(m, 1) };
  }

  /* Gerak dan tabrakan */
  var SPEED = 5.2, vel = new THREE.Vector3(), yaw = 0, targetYaw = 0;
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

  /* Ukuran layar */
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

  var START_Z = 9; /* mulai di selatan pohon */
  player.position.set(0, 0, START_Z);
  camera.position.set(CAM_OFF.x, CAM_OFF.y, START_Z + CAM_OFF.z);
  var look = new THREE.Vector3(0, 0.8, START_Z);
  camera.lookAt(look);

  /* Mulai, layar penuh, dan hanya landscape */
  var rotEl = document.getElementById('rotate');
  var started = true, paused = true, userPaused = false;
  /* Di dalam lobi, layar penuh dipasang pada halaman lobi supaya tetap bertahan saat game ditutup */
  var fsWin = induk || window, fsDoc = fsWin.document, docEl = fsDoc.documentElement;
  var fsSupported = !!(fsDoc.fullscreenEnabled || fsDoc.webkitFullscreenEnabled);
  function enterFs() {
    var p = null;
    try { p = docEl.requestFullscreen ? docEl.requestFullscreen() : (docEl.webkitRequestFullscreen ? docEl.webkitRequestFullscreen() : null); } catch (e) {}
    Promise.resolve(p).then(function () {
      var so = fsWin.screen.orientation;
      if (so && so.lock) return so.lock('landscape');
    }).catch(function () {});
  }
  /* Wajib landscape hanya di HP atau tablet sentuh yang membuka halaman ini langsung. Di komputer, atau di dalam pratinjau (iframe), game tetap jalan. */
  var isTouch = (navigator.maxTouchPoints || 0) > 0 && !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var embedded = false;
  try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
  var ignoreRot = false;
  function isPortrait() { return false; } /* tidak pernah dijeda: portrait diputar ke landscape */
  function syncState() {
    resize();
    var portrait = isPortrait();
    rotEl.hidden = !portrait;
    paused = !started || portrait || userPaused;
    if (paused) { joy.x = 0; joy.y = 0; keys = {}; knob.style.transform = 'translate(0,0)'; stickId = null; }
  }
  /* Tombol jeda: pause game dan tampilkan menu di tengah layar. Ketuk area gelap atau tekan Esc untuk lanjut. */
  var pauseMenu = document.getElementById('pauseMenu'), pauseBtn = document.getElementById('pauseBtn');
  function setPause(v) { userPaused = v; pauseMenu.hidden = !v; syncState(); }
  /* Ketukan lewat pointerup, bukan click, supaya tetap terbaca saat jari lain menahan joystick. Click dengan detail 0 (keyboard) tetap jalan. */
  function onTap(el, fn) {
    el.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse' && e.button !== 0) return; fn(e); });
    el.addEventListener('click', function (e) { if (e.detail === 0) fn(e); });
  }
  onTap(pauseBtn, function () { setPause(true); pauseBtn.blur(); });
  onTap(document.getElementById('resumeBtn'), function () { setPause(false); });
  onTap(pauseMenu, function (e) { if (e.target === pauseMenu) setPause(false); });
  window.addEventListener('keydown', function (e) { if (e.code === 'Escape' && !e.repeat) setPause(!userPaused); });
  /* Lobby kembali ke Formation, Keluar kembali ke lobi. Setting belum diisi.
     Kalau game dibuka sebagai halaman sendiri, replace() supaya tombol kembali tidak membuka game lagi. */
  function pergi(tujuan, alamat) { if (induk) keInduk('keluar', tujuan); else window.location.replace(alamat); }
  onTap(document.getElementById('lobbyBtn'), function () { pergi('formation', '../index.html#formation'); });
  onTap(document.getElementById('exitBtn'), function () { pergi('lobi', '../index.html'); });
  function syncSoon() { syncState(); setTimeout(syncState, 250); setTimeout(syncState, 800); }
  /* Tanpa tombol mulai: sentuhan atau klik pertama di mana saja langsung masuk layar penuh landscape.
     Jika pemain keluar dari layar penuh, sentuhan berikutnya memasukkannya lagi. */
  function gestureFs() {
    if (!fsSupported || fsDoc.fullscreenElement || fsDoc.webkitFullscreenElement) return;
    enterFs();
    syncSoon();
  }
  ['pointerup', 'click', 'touchend', 'keydown'].forEach(function (t) { window.addEventListener(t, gestureFs, true); });
  window.addEventListener('resize', syncState);
  window.addEventListener('orientationchange', syncSoon);
  document.addEventListener('fullscreenchange', syncSoon);
  document.addEventListener('webkitfullscreenchange', syncSoon);
  syncState();

  /* Data tim dari lobi (dikirim js/fitur/hud-gameplay.js, lagi tiap kali karakter bertukar). pemain.stat dipakai nanti untuk damage dan pertahanan.
     Tiga karakter formasi berdiri di arena, masing-masing mandiri: hanya yang aktif (kapsul pemain) bergerak, yang lain diam di tempatnya
     dan jadi penghalang. Saat bertukar, kendali dan kamera pindah ke tempat karakter yang dipilih; yang tadi aktif tetap diam di tempat terakhirnya. */
  var pemain = null, labelPemain = null, aktifIdx = -1;
  var rekan = [null, null, null]; /* badan diam tiap piringan; null = kosong / sedang dikendalikan */
  var posisi = [null, null, null]; /* tempat berdiri tiap piringan {x, z, y, yaw} */
  var AWAL_TIM = [[-1.7, 0.9], [0, -1.2], [1.7, 0.9]]; /* segitiga di sekitar titik mulai (x, z relatif START_Z) */
  var R_TIM = 0.45;
  function labelNama(nama) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 64;
    var g = c.getContext('2d');
    g.font = '700 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,0.65)'; g.fillStyle = '#fff';
    g.strokeText(nama, 128, 32); g.fillText(nama, 128, 32);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sp.scale.set(1.6, 0.4, 1); sp.position.y = 2.05; sp.renderOrder = 6;
    return sp;
  }
  function buangLabel(sp) { if (!sp) return; sp.parent.remove(sp); sp.material.map.dispose(); sp.material.dispose(); }
  function buatRekan(k) {
    var g = new THREE.Group();
    var cap = new THREE.Mesh(capsule.geometry, new THREE.MeshLambertMaterial({ color: k.warna }));
    cap.position.y = 0.85; cap.castShadow = true;
    var hidung = new THREE.Mesh(nose.geometry, nose.material);
    hidung.position.copy(nose.position);
    g.add(cap); g.add(hidung);
    g.add(labelNama(k.nama));
    scene.add(g);
    return g;
  }
  /* letakkan badan diam karakter piringan i di tempat berdiri terakhirnya */
  function dirikan(i, k) {
    if (!k) return;
    if (!rekan[i]) rekan[i] = buatRekan(k);
    var q = posisi[i];
    rekan[i].position.set(q.x, q.y, q.z);
    rekan[i].rotation.y = q.yaw;
    rekan[i].visible = true;
  }
  function terapkanTim(d) {
    var a = d.tim[d.aktif], p = player.position, awal = aktifIdx < 0;
    if (awal) {
      d.tim.forEach(function (k, i) { posisi[i] = { x: AWAL_TIM[i][0], z: START_Z + AWAL_TIM[i][1], y: 0, yaw: yaw }; });
    } else if (d.aktif !== aktifIdx) {
      /* karakter yang tadi aktif berhenti di tempatnya */
      posisi[aktifIdx] = { x: p.x, z: p.z, y: groundAt(p.x, p.z, p.y + 0.1), yaw: yaw };
      dirikan(aktifIdx, d.tim[aktifIdx]);
    }
    aktifIdx = d.aktif;
    d.tim.forEach(function (k, i) {
      if (i === d.aktif) return;
      if (awal) dirikan(i, k);
    });
    if (rekan[d.aktif]) rekan[d.aktif].visible = false;
    /* kendali pindah ke tempat karakter yang dipilih */
    if (a) {
      var q = posisi[d.aktif];
      p.set(q.x, q.y, q.z);
      yaw = targetYaw = q.yaw; player.rotation.y = yaw;
    }
    vel.set(0, 0, 0); airborne = false; vy = 0;
    dash.t = 0; atk.t = 0; atk.win = 0; atk.buf = false; swordPivot.visible = false; arcMat.opacity = 0;
    camPrev = null; lead.x = lead.z = 0;
    if (awal) { camBase.set(p.x, 0, p.z); look.set(p.x, 0.8, p.z); } /* kamera meluncur halus ke karakter baru lewat lerp di tick */
    pemain = a;
    capsule.material.color.set(a ? a.warna : 0x2fbfd9);
    buangLabel(labelPemain);
    labelPemain = a ? labelNama(a.nama) : null;
    if (labelPemain) player.add(labelPemain);
  }
  document.addEventListener('tim-siap', function (e) { terapkanTim(e.detail); });
  document.addEventListener('tim-ganti', function (e) { terapkanTim(e.detail); });
  /* karakter yang berdiri diam jadi penghalang bagi karakter yang dikendalikan */
  function tabrakTim(p) {
    for (var i = 0; i < 3; i++) {
      var r = rekan[i];
      if (!r || !r.visible) continue;
      var dx = p.x - r.position.x, dz = p.z - r.position.z, m = R_TIM * 2, d2 = dx * dx + dz * dz;
      if (d2 >= m * m) continue;
      if (d2 > 1e-6) { var d = Math.sqrt(d2), push = (m - d) / d; p.x += dx * push; p.z += dz * push; }
      else p.x += m;
    }
  }

  /* Aksi Cyan: serang, dash, lompat */
  var camBase = new THREE.Vector3(0, 0, START_Z), shake = 0; /* titik pusat kamera, mengikuti pemain */
  var atkBtn = document.getElementById('atkBtn'), blkBtn = document.getElementById('blkBtn');
  var atk = { t: 0, total: 0.32, combo: 0, win: 0, buf: false, held: false };
  var dash = { t: 0, cd: 0, dx: 0, dz: 0, trail: 0 };
  var DASH_SPEED = 22, DASH_DUR = 0.16, DASH_CD = 0.5;
  var EMAX = 5, EREGEN = 0.5, energy = EMAX, elocked = false;
  var airborne = false, vy = 0, JUMP_V = 8.5, GRAV = 22;
  var effects = [];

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

  function startAttack() {
    atk.combo = atk.win > 0 ? (atk.combo % 3) + 1 : 1;
    atk.win = 0; atk.buf = false;
    atk.total = atk.t = atk.combo === 3 ? 0.45 : 0.32;
    vel.x += Math.sin(yaw) * 5; vel.z += Math.cos(yaw) * 5;
    swordPivot.visible = true;
    arc.scale.setScalar(atk.combo === 3 ? 1.25 : 1);
  }
  function tryAttack() {
    if (paused || !started) return;
    if (atk.t > 0) { atk.buf = true; return; }
    startAttack();
  }

  function addGhost(x, z, ry) {
    var m = new THREE.Mesh(capsule.geometry, new THREE.MeshBasicMaterial({ color: 0x4fd8f0, transparent: true, opacity: 0.6, depthWrite: false }));
    m.position.set(x, 0.85 + player.position.y, z); m.rotation.y = ry;
    scene.add(m);
    effects.push({ mesh: m, life: 0.45, max: 0.45, op: 0.6, kind: 'ghost' });
  }
  function setEnergy() {
    blkBtn.style.setProperty('--e', Math.max(0, Math.min(1, energy / EMAX)));
    blkBtn.classList.toggle('empty', elocked);
  }
  function doDash() {
    if (paused || !started || dash.cd > 0 || dash.t > 0 || elocked || energy < 1) return;
    var inp = readInput(), dx, dz;
    if (inp.m > 0.2) { dx = Math.cos(camYaw) * inp.x - Math.sin(camYaw) * inp.y; dz = -Math.sin(camYaw) * inp.x - Math.cos(camYaw) * inp.y; var n = Math.sqrt(dx * dx + dz * dz) || 1; dx /= n; dz /= n; }
    else { dx = Math.sin(yaw); dz = Math.cos(yaw); }
    energy -= 1;
    if (energy < 1) elocked = true;
    setEnergy();
    dash.t = DASH_DUR; dash.cd = DASH_CD; dash.dx = dx; dash.dz = dz; dash.trail = 0;
    yaw = targetYaw = Math.atan2(dx, dz);
    atk.t = 0; atk.win = 0; swordPivot.visible = false; arcMat.opacity = 0;
    shake = Math.max(shake, 0.08);
  }
  function groundAt(x, z, y) {
    var g = 0;
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      if (Math.abs(x - b.x) <= b.hw + 0.25 && Math.abs(z - b.z) <= b.hd + 0.25 && y >= b.h - 0.05) g = Math.max(g, b.h);
    }
    return g;
  }
  function vertStep(dt) {
    var p = player.position, g = groundAt(p.x, p.z, p.y);
    if (!airborne && p.y > g + 0.01) airborne = true;
    if (airborne) {
      vy -= GRAV * dt;
      var ny = p.y + vy * dt;
      if (vy <= 0 && ny <= g) { ny = g; vy = 0; airborne = false; }
      p.y = ny;
    } else { p.y = g; }
  }
  function doJump() {
    if (paused || !started || airborne) return;
    airborne = true; vy = JUMP_V;
  }

  function actionStep(dt) {
    if (dash.cd > 0) { dash.cd = Math.max(0, dash.cd - dt); blkBtn.style.setProperty('--cd', dash.cd / DASH_CD); }
    if (dash.t > 0) {
      dash.t -= dt; dash.trail -= dt;
      if (dash.trail <= 0) { addGhost(player.position.x, player.position.z, yaw); dash.trail = 0.04; }
      if (dash.t <= 0) { vel.x *= 0.3; vel.z *= 0.3; }
    }
    if (energy < EMAX) {
      energy = Math.min(EMAX, energy + EREGEN * dt);
      if (elocked && energy >= EMAX) elocked = false;
      setEnergy();
    }
    if (atk.t > 0) {
      atk.t -= dt;
      var pr = Math.min(1, 1 - Math.max(0, atk.t) / atk.total);
      var a0 = atk.combo % 2 ? -1.3 : 1.3;
      swordPivot.rotation.y = a0 * (1 - 2 * pr);
      arcMat.opacity = pr > 0.25 ? 0.65 * Math.max(0, 1 - (pr - 0.25) / 0.75) : 0;
      if (atk.t <= 0) {
        swordPivot.visible = false; arcMat.opacity = 0; atk.win = 0.5;
        if (atk.buf || atk.held) startAttack();
      }
    } else if (atk.win > 0) {
      atk.win -= dt;
      if (atk.held) startAttack();
    }
    for (var i = effects.length - 1; i >= 0; i--) {
      var fxo = effects[i];
      fxo.life -= dt;
      var k = Math.max(0, fxo.life / fxo.max);
      fxo.mesh.material.opacity = fxo.op * k;
      if (fxo.life <= 0) { scene.remove(fxo.mesh); fxo.mesh.material.dispose(); effects.splice(i, 1); }
    }
  }

  window.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  function bindBtn(btn, down, up) {
    btn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      try { btn.setPointerCapture(e.pointerId); } catch (x) {}
      hideHint(); down();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { btn.addEventListener(t, function () { if (up) up(); }); });
  }
  bindBtn(atkBtn, function () { atk.held = true; tryAttack(); }, function () { atk.held = false; });
  bindBtn(blkBtn, doDash);
  bindBtn(document.getElementById('jmpBtn'), doJump);
  /* Skill 1, Skill 2, dan Ulti: tombolnya sudah ada, isinya belum. Taruh logika skill di useSkill nanti (slot: 1, 2, atau 'ult'). */
  function useSkill(slot) {
    if (paused || !started) return;
    hideHint();
  }
  bindBtn(document.getElementById('sk1Btn'), function () { useSkill(1); });
  bindBtn(document.getElementById('sk2Btn'), function () { useSkill(2); });
  bindBtn(document.getElementById('ultBtn'), function () { useSkill('ult'); });

  /* Pintasan keyboard untuk komputer. Tombol di layar ikut menyala singkat. */
  var sk1Btn = document.getElementById('sk1Btn'), sk2Btn = document.getElementById('sk2Btn');
  var ultBtn = document.getElementById('ultBtn'), jmpBtn = document.getElementById('jmpBtn');
  function flashBtn(b) { b.classList.add('kbd'); setTimeout(function () { b.classList.remove('kbd'); }, 120); }
  window.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var c = e.code;
    if ((c === 'Space' || c === 'KeyJ') && document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (c === 'KeyJ') { e.preventDefault(); atk.held = true; if (!e.repeat) { tryAttack(); flashBtn(atkBtn); } }
    else if (c === 'Space') { e.preventDefault(); if (!e.repeat) { doJump(); flashBtn(jmpBtn); } }
    else if ((c === 'KeyK' || c === 'KeyL' || c === 'ShiftLeft' || c === 'ShiftRight') && !e.repeat) { doDash(); flashBtn(blkBtn); }
    else if ((c === 'Digit1' || c === 'Numpad1') && !e.repeat) { useSkill(1); flashBtn(sk1Btn); }
    else if ((c === 'Digit2' || c === 'Numpad2') && !e.repeat) { useSkill(2); flashBtn(sk2Btn); }
    else if (c === 'KeyU' && !e.repeat) { useSkill('ult'); flashBtn(ultBtn); }
  });
  window.addEventListener('keyup', function (e) { if (e.code === 'KeyJ') atk.held = false; });
  window.addEventListener('blur', function () { atk.held = false; });
  setEnergy();

  /* Peta: seluruh area uji dari atas. Atas peta = arah kamera (sumbu -z). Ketuk atau tekan M untuk memperbesar. */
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
    mctx.translate(S / 2, S / 2); mctx.rotate(camYaw); mctx.translate(-S / 2, -S / 2);
    mctx.fillStyle = 'rgba(43,74,63,0.6)';
    mctx.fillRect(0, 0, S, S);
    for (i = 0; i < OBST.length; i++) {
      var o = OBST[i];
      mctx.fillStyle = hexCss(o[5]);
      mctx.fillRect((o[0] - o[2] / 2 + HALF) * k, (o[1] - o[3] / 2 + HALF) * k, o[2] * k, o[3] * k);
    }
    mctx.fillStyle = '#ff9dbd';
    mctx.beginPath(); mctx.arc(S / 2, S / 2, Math.max(3, 2.4 * k), 0, Math.PI * 2); mctx.fill();
    mctx.save();
    mctx.translate((player.position.x + HALF) * k, (player.position.z + HALF) * k);
    mctx.rotate(Math.PI - yaw);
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

  var clock = new THREE.Clock(), time = 0;
  function tick() {
    var dt = Math.min(clock.getDelta(), 0.05);
    if (paused) { renderer.render(scene, camera); requestAnimationFrame(tick); return; }
    time += dt;
    updatePetals(time, dt);

    var inp = readInput();
    var mv = atk.t > 0 ? 0.35 : 1;
    /* Arah joystick mengikuti arah kamera */
    var cwx = Math.cos(camYaw) * inp.x - Math.sin(camYaw) * inp.y, cwz = -Math.sin(camYaw) * inp.x - Math.cos(camYaw) * inp.y;
    var tx = cwx * SPEED * mv, tz = cwz * SPEED * mv;
    var k = 1 - Math.exp(-12 * dt);
    vel.x += (tx - vel.x) * k;
    vel.z += (tz - vel.z) * k;
    if (dash.t > 0) { vel.x = dash.dx * DASH_SPEED; vel.z = dash.dz * DASH_SPEED; }
    player.position.x += vel.x * dt;
    player.position.z += vel.z * dt;
    collide(player.position);
    tabrakTim(player.position);
    collide(player.position);
    vertStep(dt);
    xray.visible = (player.position.x * player.position.x + player.position.z * player.position.z) < 64;

    var speed = Math.sqrt(vel.x * vel.x + vel.z * vel.z);
    if (speed > 0.4 && atk.t <= 0) targetYaw = Math.atan2(vel.x, vel.z);
    yaw += angDiff(yaw, targetYaw) * (1 - Math.exp(-14 * dt));
    player.rotation.y = yaw;
    actionStep(dt);

    placeholder.position.y = speed > 0.6 ? Math.abs(Math.sin(time * 12)) * 0.06 : 0;

    var p = player.position;
    /* Dorong joystick ke samping: kamera ikut berputar pelan. Geser layar atau dash menonaktifkannya. */
    if (camPtr === null && dash.t <= 0 && Math.abs(inp.x) > 0.35) {
      var ts = inp.x > 0 ? 1 : -1;
      if (ts !== turnDir) { turnDir = ts; turnUsed = 0; }
      var tstep = ts * ((Math.abs(inp.x) - 0.35) / 0.65) * 0.6 * Math.max(0, 1 - turnUsed / TURN_MAX) * dt;
      camYawT -= tstep; turnUsed += Math.abs(tstep);
    } else if (Math.abs(inp.x) < 0.2) { turnDir = 0; turnUsed = 0; }
    if (keys.KeyQ) camYawT += 1.8 * dt;
    if (keys.KeyE) camYawT -= 1.8 * dt;
    camYaw += angDiff(camYaw, camYawT) * (1 - Math.exp(-16 * dt));
    camPitch += (camPitchT - camPitch) * (1 - Math.exp(-12 * dt));
    /* Kamera hidup: menengok ke arah jalan, sedikit mundur saat berlari, terdorong ke depan saat menebas, melebar saat dash */
    if (!camPrev) camPrev = { x: p.x, z: p.z };
    var avx = (p.x - camPrev.x) / Math.max(dt, 0.001), avz = (p.z - camPrev.z) / Math.max(dt, 0.001);
    camPrev.x = p.x; camPrev.z = p.z;
    var lx = avx * 0.12, lz = avz * 0.12;
    if (atk.t > 0) { lx += Math.sin(yaw) * 0.25; lz += Math.cos(yaw) * 0.25; }
    var ll = Math.sqrt(lx * lx + lz * lz);
    if (ll > 0.9) { lx *= 0.9 / ll; lz *= 0.9 / ll; }
    var lk = 1 - Math.exp(-3 * dt);
    if (dash.t <= 0) { lead.x += (lx - lead.x) * lk; lead.z += (lz - lead.z) * lk; } /* dash tidak memengaruhi kamera */
    camBase.lerp(new THREE.Vector3(p.x + lead.x, 0, p.z + lead.z), 1 - Math.exp(-7 * dt));
    var spd = Math.sqrt(avx * avx + avz * avz);
    if (dash.t <= 0) camZoom += (Math.min(1, spd / SPEED) * 0.025 - camZoom) * (1 - Math.exp(-3 * dt));
    shake *= Math.exp(-9 * dt);
    var cpc = Math.cos(camPitch);
    zoomK += (zoomT - zoomK) * (1 - Math.exp(-8 * dt));
    var cd = CAM_DIST * (1 + camZoom) * zoomK;
    camera.position.set(camBase.x + Math.sin(camYaw) * cpc * cd, Math.sin(camPitch) * cd, camBase.z + Math.cos(camYaw) * cpc * cd);
    if (shake > 0.002) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake; }
    look.lerp(new THREE.Vector3(p.x + lead.x, 0.8, p.z + lead.z), 1 - Math.exp(-7 * dt));
    camera.lookAt(look);
    camera.getWorldDirection(skyDir);
    skyU.uPitch.value = Math.asin(Math.max(-1, Math.min(1, -skyDir.y)));
    skyDome.position.copy(camera.position);
    sun.position.set(p.x + 14, 14, p.z + 10);
    sun.target.position.set(p.x, 0, p.z);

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
})();
