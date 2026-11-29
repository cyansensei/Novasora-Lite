/** Layar hadiah beserta animasinya. */
import { RWSTAR, RWX, RW_TITLE } from '../data/hadiah.js';
import { $, fmt } from '../inti/dom.js';
import { DATA } from '../inti/simpanan.js';
import { addExp } from '../sistem/exp.js';

var RWQ = { c: 0, d: 0, x: 0, lv: 0 },
  rwTm = null,
  rwOpen = false,
  rwAt = 0,
  rwEl = null,
  rwHideT;
function queueReward(r, lv) {
  RWQ.c += Number(r.c) || 0;
  RWQ.d += Number(r.d) || 0;
  RWQ.x += Number(r.x) || 0;
  if (lv) RWQ.lv = lv;
  if (!rwTm) rwTm = setTimeout(flushReward, 0);
}
function flushReward() {
  rwTm = null;
  if (rwOpen) return; /* akan diputar setelah ditutup */
  var q = RWQ,
    items = [];
  RWQ = { c: 0, d: 0, x: 0, lv: 0 };
  if (q.c) items.push({ t: 'Credit', ic: '<svg><use href="#i-credit"/></svg>', n: q.c });
  if (q.d) items.push({ t: 'Diamond', ic: '<svg><use href="#i-gem"/></svg>', n: q.d });
  if (q.x) items.push({ t: 'EXP', ic: '<em>EXP</em>', n: q.x });
  if (!items.length) return;
  showReward(items, q.lv);
}
function rwKf(fr, T) {
  /* lengkapi tiap keyframe: sifat yang tidak disebut ikut nilai keyframe sebelumnya (dan yang baru muncul belakangan diisi mundur) */
  var o = fr.map(function (f) {
      var k = { offset: Math.max(0, Math.min(1, f[0] / T)) };
      for (var p in f[1]) k[p] = f[1][p];
      return k;
    }),
    props = {},
    cur = {},
    first = {};
  o.forEach(function (k) {
    for (var p in k)
      if (p !== 'offset') {
        props[p] = 1;
        if (!(p in first)) first[p] = k[p];
      }
  });
  o.forEach(function (k) {
    for (var p in props) {
      if (p in k) cur[p] = k[p];
      else k[p] = p in cur ? cur[p] : first[p];
    }
  });
  if (o[0].offset > 0) {
    var c = {};
    for (var p in o[0]) c[p] = o[0][p];
    c.offset = 0;
    o.unshift(c);
  }
  var l = o[o.length - 1];
  if (l.offset < 1) {
    var d = {};
    for (var q in l) d[q] = l[q];
    d.offset = 1;
    o.push(d);
  }
  return o;
}
/* jalankan animasi: fr = [[detik, {css}], ...]; T = total detik; loop = ulangi tiap RWX.P setelah RWX.L */

function rwPlay(el, fr, T, loop) {
  return el.animate(rwKf(fr, T), {
    duration: T * 1000,
    delay: loop ? RWX.L * 1000 : 0,
    iterations: loop ? Infinity : 1,
    fill: 'both',
    easing: 'linear',
  });
}
function rwFxBuild() {
  var fx = $('#rwFx');
  fx.innerHTML = '';
  function add(cls, css, html) {
    var e = document.createElement('i');
    e.className = cls;
    if (css) e.style.cssText = css;
    if (html) e.innerHTML = html;
    fx.appendChild(e);
    return e;
  }
  function tr(x, y, s, extra) {
    return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)' + (extra ? ' ' + extra : '');
  }
  /* jadwalkan satu kejadian; frames dibuat relatif terhadap awal kejadian (dt) */
  function ev(t, life, mk) {
    var loop = t >= RWX.L,
      base = loop ? t - RWX.L : t,
      T = loop ? RWX.P : t + life + 0.02,
      fr = mk(function (dt, css) {
        return [base + dt, css];
      });
    return { fr: fr, T: T, loop: loop };
  }
  function go(el, e) {
    rwPlay(el, e.fr, e.T, e.loop);
  }

  /* --- kilat putih layar penuh + redup latar (t = 0.033 .. 0.10) --- */
  var wash = $('#rwOv .rw0'),
    dim = $('#rwOv .rd');
  [wash, dim].forEach(function (e) {
    e.getAnimations().forEach(function (a) {
      a.cancel();
    });
  });
  rwPlay(
    wash,
    [
      [0, { opacity: 0 }],
      [0.033, { opacity: 1 }],
      [0.067, { opacity: 0.8 }],
      [0.1, { opacity: 0 }],
    ],
    0.1,
  );
  rwPlay(
    dim,
    [
      [0, { opacity: 0 }],
      [0.03, { opacity: 0 }],
      [0.1, { opacity: 1 }],
    ],
    0.1,
  );

  /* --- pita kuning selebar layar yang menipis jadi garis oranye --- */
  var bd = add('bd');
  rwPlay(
    bd,
    [
      [0.067, { opacity: 0, height: '58px', background: '#fffda1' }],
      [0.1, { opacity: 1, height: '58px' }],
      [0.167, { height: '46px' }],
      [0.2, { height: '16px', background: '#fdfc94' }],
      [0.267, { height: '14px', background: '#fffd93' }],
      [0.3, { height: '13px', background: '#f9d87e' }],
      [0.333, { height: '13px', background: '#f8c37b' }],
      [0.367, { height: '12px', opacity: 0.7 }],
      [0.4, { opacity: 0.63 }],
      [0.467, { height: '10px', opacity: 0.3 }],
      [0.533, { height: '6px', opacity: 0.13 }],
      [0.567, { height: '2px', opacity: 0 }],
    ],
    0.6,
  );
  var bgb = add('bg');
  rwPlay(
    bgb,
    [
      [0.55, { opacity: 0 }],
      [0.567, { opacity: 0.37 }],
      [0.633, { opacity: 0.37 }],
      [0.65, { opacity: 0 }],
    ],
    0.66,
  );

  /* --- halo kuning di belakang teks (memudar ±1.4 dtk) --- */
  var hz = add('hz');
  rwPlay(
    hz,
    [
      [0.4, { opacity: 0 }],
      [0.5, { opacity: 0.9 }],
      [0.567, { opacity: 0.74 }],
      [0.667, { opacity: 0.57 }],
      [0.733, { opacity: 0.53 }],
      [0.833, { opacity: 0.39 }],
      [0.967, { opacity: 0.3 }],
      [1.1, { opacity: 0.2 }],
      [1.233, { opacity: 0.13 }],
      [1.5, { opacity: 0.05 }],
      [1.7, { opacity: 0 }],
    ],
    1.72,
  );

  /* --- elips glow kuning yang menyusut --- */
  var gl = add('gl');
  rwPlay(
    gl,
    [
      [0.067, { opacity: 0, width: '880px', height: '205px' }],
      [0.1, { opacity: 1, width: '880px', height: '205px' }],
      [0.133, { width: '866px', height: '201px' }],
      [0.2, { width: '798px', height: '177px' }],
      [0.267, { width: '754px', height: '169px' }],
      [0.333, { width: '734px', height: '161px' }],
      [0.4, { width: '682px', height: '151px' }],
      [0.467, { width: '665px', height: '141px' }],
      [0.5, { width: '622px', height: '128px' }],
      [0.567, { opacity: 1, width: '424px', height: '118px' }],
      [0.6, { opacity: 0.7, width: '380px', height: '110px' }],
      [0.667, { opacity: 0, width: '330px', height: '100px' }],
    ],
    0.7,
  );

  /* --- judul: muncul pucat & mengecil dari 1.03x, lalu stabil --- */
  var ti = add('ti', '', RW_TITLE);
  rwPlay(
    ti,
    [
      [0.067, { opacity: 0, transform: 'scale(.92)' }],
      [0.1, { opacity: 0.4, transform: 'scale(.92)' }],
      [0.133, { opacity: 0.45, transform: 'scale(.92)' }],
      [0.167, { opacity: 0.45, transform: 'scale(.92)' }],
      [0.2, { opacity: 0.92, transform: 'scale(1.028)' }],
      [0.267, { opacity: 1, transform: 'scale(1.025)' }],
      [0.3, { transform: 'scale(1.01)' }],
      [0.367, { transform: 'scale(1)' }],
    ],
    0.4,
  );

  /* --- inti putih yang melebar lalu pecah jadi kilauan --- */
  var cr = add('cr');
  rwPlay(
    cr,
    [
      [0.067, { opacity: 0, left: '645px', width: '437px', height: '115px' }],
      [0.1, { opacity: 1, left: '645px', width: '437px', height: '115px' }],
      [0.133, { left: '644px', width: '449px', height: '113px' }],
      [0.167, { left: '644px', width: '449px', height: '113px' }],
      [0.2, { left: '646px', width: '475px', height: '109px' }],
      [0.233, { left: '650px', width: '493px', height: '109px' }],
      [0.267, { left: '651px', width: '499px', height: '109px' }],
      [0.3, { left: '651px', width: '511px', height: '107px' }],
      [0.333, { left: '652px', width: '521px', height: '105px' }],
      [0.367, { left: '653px', width: '543px', height: '105px' }],
      [0.4, { left: '652px', width: '553px', height: '105px' }],
      [0.433, { left: '653px', width: '575px', height: '105px' }],
      [0.467, { left: '655px', width: '615px', height: '100px' }],
      [0.5, { left: '682px', width: '727px', height: '73px' }],
      [0.533, { left: '682px', width: '727px', height: '73px' }],
      [0.567, { opacity: 1, left: '648px', width: '651px', height: '65px' }],
      [0.633, { opacity: 0.85, left: '648px', width: '651px', height: '65px' }],
      [0.667, { opacity: 0 }],
    ],
    0.7,
  );

  /* --- persegi biru transparan --- */
  RWX.rects.forEach(function (r) {
    var e = add('rc2', 'width:' + r[4] + 'px;height:' + r[5] + 'px;transform:translate(' + r[2] + 'px,' + r[3] + 'px)'),
      d = r[1] - r[0];
    rwPlay(
      e,
      [
        [r[0], { opacity: 0 }],
        [r[0] + d * 0.15, { opacity: 1 }],
        [r[0] + d * 0.8, { opacity: 0.9 }],
        [r[1], { opacity: 0 }],
      ],
      r[1] + 0.02,
    );
  });
  /* --- bintang & kilap --- */
  function star(t, x, y, w, h, life) {
    var e = add('st', 'width:' + w + 'px;height:' + h + 'px', RWSTAR),
      p = function (s) {
        return tr(x - w / 2, y - h / 2, 0, 'scale(' + s + ')');
      };
    go(
      e,
      ev(t, life, function (f) {
        return [
          f(0, { opacity: 0, transform: p(0.25) }),
          f(life * 0.25, { opacity: 1, transform: p(1) }),
          f(life * 0.6, { opacity: 1, transform: p(1.06) }),
          f(life, { opacity: 0, transform: p(0.4) }),
        ];
      }),
    );
  }
  RWX.stars.forEach(function (s) {
    star(s[0], s[1], s[2], s[3], s[4], s[5]);
  });
  RWX.glints.forEach(function (g) {
    star(g[0], g[1], g[2], g[3], Math.round(g[3] * 1.25), 0.16);
  });
  /* --- kotak krem --- */
  RWX.sqs.forEach(function (s) {
    var e = add('sq', 'width:' + s[3] + 'px;height:' + s[4] + 'px'),
      x = s[1] - s[3] / 2,
      y = s[2] - s[4] / 2,
      life = s[5];
    go(
      e,
      ev(s[0], life, function (f) {
        return [
          f(-0.001, { opacity: 0, transform: tr(x, y, 0, 'skewX(-12deg)') }),
          f(0, { opacity: 0.95, transform: tr(x, y, 0, 'skewX(-12deg)') }),
          f(life * 0.5, { opacity: 0.9, transform: tr(x, y - 3, 0, 'skewX(-12deg)') }),
          f(life, { opacity: 0, transform: tr(x, y - 6, 0, 'skewX(-12deg)') }),
        ];
      }),
    );
  });
  /* --- segitiga biru naik & panah kuning --- */
  function drift(cls, t0, t1, x0, y0, x1, y1, sz, w, h, top) {
    var e = add(cls, 'width:' + w + 'px;height:' + h + 'px'),
      d = t1 - t0;
    function at(u) {
      return tr(x0 + (x1 - x0) * u - w / 2, y0 + (y1 - y0) * u - h / 2, 0);
    }
    go(
      e,
      ev(t0, d, function (f) {
        return [
          f(0, { opacity: 0, transform: at(0) }),
          f(d * 0.12, { opacity: top, transform: at(0.12) }),
          f(d * 0.8, { opacity: top * 0.85, transform: at(0.8) }),
          f(d, { opacity: 0, transform: at(1) }),
        ];
      }),
    );
  }
  RWX.tris.forEach(function (s) {
    drift('tr', s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[6], Math.round(s[6] * 0.85), 0.95);
  });
  RWX.arrows.forEach(function (s) {
    drift('ar', s[0], s[1], s[2], s[3], s[4], s[5], 8, 8, 7, 0.9);
  });
}
function buildReward() {
  $('#stage').insertAdjacentHTML(
    'beforeend',
    '<div id="rwOv" role="dialog" aria-label="Hadiah diterima"><div class="rd"></div><div class="rw0"></div><div id="rwFx"></div>' +
      '<div class="rb"><div class="rbf"></div><div class="rc" id="rwCards"></div><div class="rps" id="rwPs"></div></div>' +
      '<div class="rlv" id="rwLv"></div><div class="rtc">TOUCH TO CONTINUE</div></div>',
  );
  rwEl = $('#rwOv');
  rwEl.addEventListener('click', closeReward);
  window.addEventListener(
    'keydown',
    function (e) {
      if (rwOpen && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeReward();
      }
    },
    true,
  );
}
function showReward(items, lv) {
  if (!rwEl) buildReward();
  clearTimeout(rwHideT);
  $('#rwCards').innerHTML = items
    .map(function (it, i) {
      return (
        '<div class="rcw" style="--i:' +
        i +
        '"><div class="rbeam"></div><div class="rcard"><div class="rcn">' +
        it.t +
        '</div><div class="rci">' +
        it.ic +
        '</div><div class="rcx">x' +
        fmt(it.n) +
        '</div></div></div>'
      );
    })
    .join('');
  $('#rwLv').textContent = lv ? 'LEVEL UP!  Lv. ' + lv : '';
  var ps = '';
  for (var i = 0; i < 16; i++) {
    ps +=
      '<i class="rp" style="left:' +
      (8 + Math.random() * 84).toFixed(1) +
      '%;top:' +
      (30 + Math.random() * 62).toFixed(1) +
      '%;--t:' +
      (1.1 + Math.random() * 2.4).toFixed(2) +
      's;--d:' +
      (2.6 + Math.random() * 2.4).toFixed(2) +
      's;--x:' +
      Math.round(-14 + Math.random() * 28) +
      'px"></i>';
  }
  $('#rwPs').innerHTML = ps;
  rwEl.classList.remove('go', 'out');
  rwEl.classList.add('on');
  void rwEl.offsetWidth;
  rwEl.classList.add('go');
  rwFxBuild();
  rwOpen = true;
  rwAt = Date.now();
}
function closeReward() {
  if (!rwOpen || Date.now() - rwAt < 900) return; /* "touch to continue" baru muncul ±1 dtk */
  rwOpen = false;
  rwEl.classList.add('out');
  rwHideT = setTimeout(function () {
    rwEl.classList.remove('on', 'go', 'out');
    $('#rwFx').innerHTML = '';
    if (RWQ.c || RWQ.d || RWQ.x) flushReward();
  }, 240);
}
function give(r) {
  DATA.credit += r.c;
  DATA.diamond += r.d;
  var up = addExp(r.x);
  queueReward(r, up ? DATA.player.level : 0);
}

export { give, queueReward };
