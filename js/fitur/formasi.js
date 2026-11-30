/** Halaman Formation. */
import { cpeClose, cpeSlots, pasangEquipmentFormasi } from './formasi/equipment.js';
import { closePage } from './halaman.js';
import { bukaMenu } from './menu.js';
import { closeShop } from './shop.js';
import { $ } from '../inti/dom.js';
import { saveGame } from '../inti/simpanan.js';
import { CHDEF, DROP_SVG, NIA_PAS, NIA_SK, NIA_ST } from '../data/nia.js';
import { eqcBonus } from '../sistem/equipment.js';
import { ndSkLv, paTxt, skTxt, talMatk } from '../sistem/skill.js';
import { ndStatLv } from '../sistem/statistik.js';
import { wBonus } from '../sistem/weapon.js';
import { go } from '../inti/transisi.js';
import { Char } from '../sistem/karakter.js';
import { closeAll, dMenu, pMail, pasangSegera } from '../ui/popup.js';
import { updRes } from '../ui/profil.js';

/* ---- Char: halaman formasi (tampilan karakter & daftar karakter dihapus dulu) ---- */

/* titik tujuan kamera (koordinat sama dengan halaman Char) */
var KAMERA = { x: 360, y: 483, lebar: 340, slotX: 96, slotY: 130 };
var cpEl = $('#cp'),
  cpSlot = null,
  cpSkill = -1,
  cpLihat = null,
  cpTab = 0; /* tab panel: 0 = Ringkasan, 1 = Skill */
/* ---- Ringkasan: daftar char (kanan), data char (kiri), 4 ikon skill (bawah, klik buka popup) ---- */
function renderRingkasan() {
  var id = cpSlot === null ? null : cpLihat,
    sb = $('#cpSb'),
    niaBtn = $('#cpNia');
  if (!niaBtn.innerHTML) niaBtn.innerHTML = DROP_SVG + '<span>Nia</span>';
  niaBtn.classList.toggle('sel', id === 'nia');
  cpEl.querySelector('.cpsum').classList.toggle('has', id === 'nia');
  cpEl.classList.toggle('lihat', id !== null);
  var pakai = $('#cpUse'),
    dipakai = id !== null && Char.piringan(cpSlot) === id;
  pakai.disabled = dipakai;
  pakai.textContent = dipakai ? 'Used' : 'Use';
  tutupPopSkill();
  if (id !== 'nia') {
    sb.innerHTML = '<p class="cpsh">Pilih karakter di kanan untuk dipasang ke piringan ini.</p>';
    return;
  }
  var p = Char.prog(),
    d = CHDEF.nia;
  sb.innerHTML =
    '<div class="ndh"><b>Nia</b><i>&#9670;&#9670;&#9670;&#9670;</i><div class="ndlv"><b>Lv. ' +
    p.level +
    '</b></div></div><div class="ndtl">Water Magician - &#128167; Water</div><div class="ndr"><div>&#9876; DPS</div><div>Middle</div></div><div class="ndst">' +
    [0, 1, 3, 4, 6, 7, 2, 8]
      .map(function (i) {
        var v0 = ndStatLv(d, i, p.level),
          bn = Math.round((wBonus(i) + eqcBonus(i) + (i === 3 ? talMatk(v0) : 0)) * 100) / 100,
          tot = Math.round((v0 + bn) * 100) / 100;
        return (
          '<div><small>' + NIA_ST[i][0] + '</small><b>' + tot + d.unit[i] + (bn ? '<em>+' + bn + d.unit[i] + '</em>' : '') + '</b></div>'
        );
      })
      .join('') +
    '</div>';
}
function tutupPopSkill() {
  cpSkill = -1;
  $('#cpSp').classList.remove('on');
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cpk'), function (b) {
    b.classList.remove('on');
  });
}
function bukaPopSkill(k, btn) {
  if (k === cpSkill) {
    tutupPopSkill();
    return;
  }
  tutupPopSkill();
  cpSkill = k;
  btn.classList.add('on');
  var pop = $('#cpSp'),
    lv = k === 3 ? Char.prog().passiveLevel : ndSkLv(k),
    nm = k === 3 ? NIA_PAS.n : NIA_SK[k].n;
  pop.innerHTML =
    '<b>' + nm + '</b><span class="ndlvl">Lv ' + lv + '</span><p>' + (k === 3 ? paTxt(lv) : skTxt(k, lv)) + '</p>';
  pop.classList.add('on');
  var sum = cpEl.querySelector('.cpsum'),
    cx = btn.offsetLeft + btn.offsetWidth / 2 + $('#cpSk').offsetLeft;
  pop.style.left = Math.max(10, Math.min(cx - 150, sum.offsetWidth - 310)) + 'px';
  pop.style.setProperty('--ax', cx - parseFloat(pop.style.left) - 8 + 'px');
}
/* tab bertumpuk di sisi kiri panel; halaman Skill masih kosong */
function renderTab() {
  cpEl.querySelector('.cpsum').classList.toggle('tskill', cpTab === 1);
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cpt'), function (b) {
    var on = Number(b.getAttribute('data-t')) === cpTab;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
  });
}
function renderFormasi() {
  updRes();
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cpfb'), function (b) {
    b.classList.toggle('sel', Number(b.getAttribute('data-f')) === Char.formAktif());
  });
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cps'), function (b) {
    var i = Number(b.getAttribute('data-i')),
      nia = Char.piringan(i) === 'nia';
    b.classList.toggle('sel', cpSlot === i);
    b.classList.toggle('isi', nia);
    b.querySelector('.cpn').textContent = nia ? 'Nia' : i + 1;
  });
  renderRingkasan();
  renderTab();
  cpEl.classList.toggle('focus', cpSlot !== null);
  arahkanKamera();
  geserBelahKetupat();
  if (cpSlot === null) cpeClose();
  cpeSlots();
}
/* belah ketupat piringan terpilih pindah ke letak slot di halaman Char dan membesar ke ukuran aslinya (2x) */
function geserBelahKetupat() {
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cpslot'), function (g) {
    var pilih = cpSlot === Number(g.getAttribute('data-i'));
    g.classList.toggle('sel', pilih);
    g.style.transform = pilih
      ? 'translate(calc(' +
        (KAMERA.slotX - g.offsetLeft) +
        'px - var(--exh, 0px)), ' +
        (KAMERA.slotY - g.offsetTop) +
        'px) scale(2)'
      : '';
  });
}
/* geser & perbesar panggung sampai piringan terpilih menempati posisi dudukan di halaman Char */
function arahkanKamera() {
  var panggung = cpEl.querySelector('.cpstage'),
    b = panggung.querySelector('.cps.sel');
  if (!b) {
    panggung.style.transform = '';
    return;
  }
  /* ukuran mengikuti SVG piringan (260x110): lebar cakram 240, pusat permukaan atas di (130, 48) */
  var k = KAMERA.lebar / ((b.offsetWidth * 240) / 260),
    x = KAMERA.x - (b.offsetLeft + b.offsetWidth / 2) * k,
    y = KAMERA.y - (b.offsetTop + (b.offsetHeight * 48) / 110) * k;
  panggung.style.transform =
    'translate(calc(' + x + 'px - var(--exh, 0px)), calc(' + y + 'px - var(--eyh, 0px))) scale(' + k + ')';
}
function lepasFokus() {
  cpSlot = null;
  cpLihat = null;
  cpTab = 0;
  renderFormasi();
}
function openChar(dariPlay) {
  closeAll();
  closeShop();
  closePage();
  /* tombol Play di Formation hanya ada kalau dibuka lewat tombol Play di lobi */
  cpEl.classList.toggle('dari-play', dariPlay === true);
  cpEl.classList.add('diam');
  lepasFokus();
  void cpEl.offsetWidth;
  cpEl.classList.remove('diam');
  cpEl.classList.add('on');
}
function closeChar() {
  cpEl.classList.remove('on');
}
function pasangFormasi() {
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cpfb'), function (b) {
    b.addEventListener('click', function () {
      var n = Number(b.getAttribute('data-f'));
      if (n === Char.formAktif()) return;
      Char.setForm(n);
      saveGame();
      cpSlot = null;
      cpLihat = null;
      renderFormasi();
    });
  });
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cps'), function (b) {
    b.addEventListener('click', function () {
      var i = Number(b.getAttribute('data-i'));
      cpSlot = cpSlot === i ? null : i;
      cpTab = 0;
      cpLihat = cpSlot === null ? null : Char.piringan(cpSlot);
      renderFormasi();
    });
  });
  /* ganti tab: panel equipment ikut ditutup, sama seperti tab di halaman Char */
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cpt'), function (b) {
    b.addEventListener('click', function () {
      if (cpSlot === null) return;
      cpTab = Number(b.getAttribute('data-t'));
      cpeClose();
      renderFormasi();
    });
  });
  $('#cpNia').addEventListener('click', function () {
    if (cpSlot === null) return;
    cpLihat = 'nia';
    renderFormasi();
  });
  $('#cpUse').addEventListener('click', function () {
    if (cpSlot === null || cpLihat === null) return;
    Char.pasangKe(cpSlot, cpLihat);
    saveGame();
    renderFormasi();
  });
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cpk'), function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      bukaPopSkill(Number(b.getAttribute('data-k')), b);
    });
  });
  cpEl.querySelector('.cpsum').addEventListener('click', tutupPopSkill);
  $('#cBack').addEventListener('click', function () {
    if (cpSlot !== null) lepasFokus();
    else go(closeChar);
  });
  $('#cHome').addEventListener('click', function () {
    go(closeChar);
  });
  $('#cGear').addEventListener('click', bukaMenu);
  pasangSegera(cpEl);
  pasangEquipmentFormasi(renderFormasi);
  /* menu Formation: tanpa tombol Play; tombol Play di lobi: dengan tombol Play */
  Array.prototype.forEach.call(document.querySelectorAll('.nav[aria-label="Formation"]'), function (b) {
    b.addEventListener('click', function () {
      go(function () {
        openChar(false);
      });
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('.play'), function (b) {
    b.addEventListener('click', function () {
      go(function () {
        openChar(true);
      });
    });
  });
  /* tombol Play di Formation membuka game Cyan (halaman terpisah) */
  $('#cpPlay').addEventListener('click', function () {
    saveGame();
    window.location.href = 'game/cyan.html';
  });
  window.addEventListener(
    'keydown',
    function (e) {
      if (e.key !== 'Escape' || !cpEl.classList.contains('on')) return;
      if (dMenu.classList.contains('open') || pMail.classList.contains('open')) return;
      if ($('#eqOv').classList.contains('on')) return; /* halaman Equipment sedang terbuka di atas Formation */
      if (cpSlot !== null) lepasFokus();
      else go(closeChar);
    },
    true,
  );
}

export { closeChar, pasangFormasi };
