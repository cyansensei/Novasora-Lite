/** Aksi pemain: serang, dash, lompat, dan tombol skill (isi skill belum ada). */

import { groundAt } from './fisika.js';
import { scene } from './inti.js';
import { readInput } from './input.js';
import { atk, dash, status, vel } from './keadaan.js';
import { seranganKena } from './turret.js';
import { EMAX, isiUlang } from './status-karakter.js';
import { kabari, statusAktif } from './tim.js';
import { arc, arcMat, capsule, player, swordPivot } from './pemain.js';

var atkBtn = document.getElementById('atkBtn'), blkBtn = document.getElementById('blkBtn');
var DASH_DUR = 0.16, DASH_CD = 0.5;
var JUMP_V = 8.5, GRAV = 22;
var ATK_DUR = 1, ATK_DUR_3 = 1.4; /* detik per ayunan pada ATK SPD 100; ayunan ke-3 sedikit lebih lama */
var effects = [];

function startAttack() {
  atk.combo = atk.win > 0 ? (atk.combo % 3) + 1 : 1;
  atk.win = 0; atk.buf = false; atk.kena = false;
  var st = statusAktif().stat, cepat = st && st.ATK_SPD > 0 ? st.ATK_SPD / 100 : 1; /* tanpa batas */
  atk.total = atk.t = (atk.combo === 3 ? ATK_DUR_3 : ATK_DUR) / cepat;
  vel.x += Math.sin(status.yaw) * 5; vel.z += Math.cos(status.yaw) * 5;
  swordPivot.visible = true;
  arc.scale.setScalar(atk.combo === 3 ? 1.25 : 1);
}
function tryAttack() {
  if (status.paused || !status.started) return;
  if (atk.t > 0) { atk.buf = true; return; }
  startAttack();
}

function addGhost(x, z, ry) {
  var m = new THREE.Mesh(capsule.geometry, new THREE.MeshBasicMaterial({ color: 0x4fd8f0, transparent: true, opacity: 0.6, depthWrite: false }));
  m.position.set(x, 0.85 + player.position.y, z); m.rotation.y = ry;
  scene.add(m);
  effects.push({ mesh: m, life: 0.45, max: 0.45, op: 0.6, kind: 'ghost' });
}
/* tombol Dash selalu menampilkan energi dan jeda milik karakter aktif */
function setEnergy() {
  var s = statusAktif();
  blkBtn.style.setProperty('--e', Math.max(0, Math.min(1, s.energy / EMAX)));
  blkBtn.style.setProperty('--cd', s.dashCd / DASH_CD);
  blkBtn.classList.toggle('empty', s.elocked);
}
function doDash() {
  var s = statusAktif();
  if (status.paused || !status.started || s.dashCd > 0 || dash.t > 0 || s.elocked || s.energy < 1) return;
  var inp = readInput(), dx, dz;
  if (inp.m > 0.2) { dx = Math.cos(status.camYaw) * inp.x - Math.sin(status.camYaw) * inp.y; dz = -Math.sin(status.camYaw) * inp.x - Math.cos(status.camYaw) * inp.y; var n = Math.sqrt(dx * dx + dz * dz) || 1; dx /= n; dz /= n; }
  else { dx = Math.sin(status.yaw); dz = Math.cos(status.yaw); }
  s.energy -= 1;
  if (s.energy < 1) s.elocked = true;
  s.dashCd = DASH_CD;
  setEnergy();
  dash.t = DASH_DUR; dash.dx = dx; dash.dz = dz; dash.trail = 0;
  status.yaw = status.targetYaw = Math.atan2(dx, dz);
  atk.t = 0; atk.win = 0; swordPivot.visible = false; arcMat.opacity = 0;
  status.shake = Math.max(status.shake, 0.08);
}
function vertStep(dt) {
  var p = player.position, g = groundAt(p.x, p.z, p.y);
  if (!status.airborne && p.y > g + 0.01) status.airborne = true;
  if (status.airborne) {
    status.vy -= GRAV * dt;
    var ny = p.y + status.vy * dt;
    if (status.vy <= 0 && ny <= g) { ny = g; status.vy = 0; status.airborne = false; }
    p.y = ny;
  } else { p.y = g; }
}
function doJump() {
  if (status.paused || !status.started || status.airborne) return;
  status.airborne = true; status.vy = JUMP_V;
}

function actionStep(dt) {
  if (isiUlang(dt)) kabari(); /* HP/MP pulih: perbarui HUD */
  setEnergy();
  if (dash.t > 0) {
    dash.t -= dt; dash.trail -= dt;
    if (dash.trail <= 0) { addGhost(player.position.x, player.position.z, status.yaw); dash.trail = 0.04; }
    if (dash.t <= 0) { vel.x *= 0.3; vel.z *= 0.3; }
  }
  if (atk.t > 0) {
    atk.t -= dt;
    var pr = Math.min(1, 1 - Math.max(0, atk.t) / atk.total);
    var a0 = atk.combo % 2 ? -1.3 : 1.3;
    swordPivot.rotation.y = a0 * (1 - 2 * pr);
    if (!atk.kena && pr >= 0.3) { atk.kena = true; seranganKena(atk.combo); }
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
    try { btn.setPointerCapture(e.pointerId); } catch (x) {} down();
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { btn.addEventListener(t, function () { if (up) up(); }); });
}
bindBtn(atkBtn, function () { atk.held = true; tryAttack(); }, function () { atk.held = false; });
bindBtn(blkBtn, doDash);
bindBtn(document.getElementById('jmpBtn'), doJump);
/* Skill 1, Skill 2, dan Ulti: tombolnya sudah ada, isinya belum. Taruh logika skill di useSkill nanti (slot: 1, 2, atau 'ult'). */
function useSkill(slot) {
  if (status.paused || !status.started) return;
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

export { actionStep, vertStep };
