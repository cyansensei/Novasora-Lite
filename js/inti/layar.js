/** Menyesuaikan ukuran stage 1280x576 ke layar apa pun (portrait diputar 90 derajat). */
/* ---------- Auto-fit stage (landscape normal, portrait diputar 90 derajat) ---------- */

var W = 1280,
  H = 576,
  fit = document.getElementById('fit'),
  rotated = null;
var Z;
var probe;
function layout() {
  var vw = window.innerWidth || document.documentElement.clientWidth,
    vh = window.innerHeight || document.documentElement.clientHeight;
  var iT = 0,
    iR = 0,
    iB = 0,
    iL = 0; // inset notch/safe-area diabaikan: stage selalu penuh sampai tepi fisik layar (tidak ada batas yang bergeser saat layar penuh)
  var aw = Math.max(1, vw - iL - iR),
    ah = Math.max(1, vh - iT - iB); // area aman (di luar notch / sudut layar)
  var rot = vh > vw,
    s;
  if (rotated !== null && rot !== rotated) {
    Z.z = 1;
    Z.px = 0;
    Z.py = 0;
  } // ganti orientasi: zoom/geser di-reset
  rotated = rot;
  s = rot ? Math.min(ah / W, aw / H) : Math.min(aw / W, ah / H);
  // stage dibuat selebar/setinggi area aman (dalam satuan desain) -> tidak ada celah di sisi mana pun
  var sw = (rot ? ah : aw) / s,
    sh = (rot ? aw : ah) / s;
  fit.style.width = sw + 'px';
  fit.style.height = sh + 'px';
  var ex = Math.max(0, sw - W),
    ey = Math.max(0, sh - H);
  fit.style.setProperty('--ex', ex + 'px');
  fit.style.setProperty('--exh', ex / 2 + 'px');
  fit.style.setProperty('--ey', ey + 'px');
  fit.style.setProperty('--eyh', ey / 2 + 'px');
  var cx = iL + aw / 2,
    cy = iT + ah / 2;
  fit.style.left = cx + 'px';
  fit.style.top = cy + 'px';
  fit.style.transform =
    'translate(' +
    Z.px +
    'px,' +
    Z.py +
    'px) translate(-50%,-50%)' +
    (rot ? ' rotate(90deg)' : '') +
    ' scale(' +
    s * Z.z +
    ')';
  window.__fitInfo = { rotated: rot, scale: s * Z.z, cx: cx, cy: cy };
}
function pasangLayar() {
  Z = window.__Z = { z: 1, px: 0, py: 0 };
  probe = document.createElement('div');
  probe.id = 'saProbe';
  document.body.appendChild(probe);
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', layout);
  window.__layout = layout;
  layout();
}

export { pasangLayar };
