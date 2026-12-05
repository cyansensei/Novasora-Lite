/** Halaman Formation. */
import { cpeClose, cpeSlots, pasangEquipmentFormasi } from './formasi/equipment.js';
import { mainkan } from './gameplay.js';
import { closePage } from './halaman.js';
import { bukaMenu } from './menu.js';
import { closeShop } from './shop.js';
import { $ } from '../inti/dom.js';
import { saveGame } from '../inti/simpanan.js';
import { KARAKTER } from '../data/karakter.js';
import { DROP_SVG } from '../data/ikon-nia.js';
import { STAT_NAMA, STAT_UNIT } from '../data/stat.js';
import { ndSkLv, paTxt, skTxt } from '../sistem/skill.js';
import { statKarakter } from '../sistem/statistik.js';
import { go } from '../inti/transisi.js';
import { Char } from '../sistem/karakter.js';
import { closeAll, dMenu, pMail, pasangSegera } from '../ui/popup.js';
import { updRes } from '../ui/profil.js';
import { toast } from '../ui/toast.js';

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
    panel = cpEl.querySelector('.cpsum');
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cpsc'), function (b) {
    b.classList.toggle('sel', b.getAttribute('data-id') === id);
  });
  panel.classList.toggle('has', id !== null);
  panel.classList.toggle('tanpa-skill', id !== 'nia');
  cpEl.classList.toggle('lihat', id !== null);
  /* tombol di bawah piringan: Use memasang, Lepas mengosongkan piringan */
  $('#cpUse').textContent = id !== null && Char.piringan(cpSlot) === id ? 'Lepas' : 'Use';
  tutupPopSkill();
  if (id === null) {
    sb.innerHTML = '<p class="cpsh">Pilih karakter di kanan untuk dipasang ke piringan ini.</p>';
    return;
  }
  var unit = STAT_UNIT,
    kepala =
      id === 'nia'
        ? '<div class="ndh"><b>Nia</b><i>&#9670;&#9670;&#9670;&#9670;</i><div class="ndlv"><b>Lv. ' +
          Char.prog().level +
          '</b></div></div><div class="ndtl">Water Magician - &#128167; Water</div><div class="ndr"><div>&#9876; DPS</div><div>Middle</div></div>'
        : '<div class="ndh"><b>' + Char.nama(id) + '</b></div><div class="ndtl">' + (Char.info(id).elemen ? Char.info(id).elemen + ' - ' + Char.info(id).peran : 'Karakter sementara') + '</div>';
  sb.innerHTML =
    kepala +
    '<div class="ndst">' +
    [0, 1, 2, 3, 4, 5, 6, 7, 8]
      .map(function (i) {
        var s = statKarakter(id, i);
        return (
          '<div><small>' +
          STAT_NAMA[i] +
          '</small><b>' +
          s.dasar +
          unit[i] +
          (s.bonus ? '<em>+' + s.bonus + unit[i] + '</em>' : '') +
          '</b></div>'
        );
      })
      .join('') +
    '</div>';
}
/* daftar karakter di sisi kanan panel */
function buatDaftar() {
  KARAKTER.forEach(function (k) {
    var b = document.createElement('button');
    b.className = 'cpsc';
    b.setAttribute('data-id', k.id);
    b.setAttribute('aria-label', k.nama);
    b.innerHTML =
      (k.id === 'nia' ? DROP_SVG : '<i class="cpsh1" style="background:' + k.warna + '">' + k.nama.charAt(0) + '</i>') +
      '<span>' +
      k.nama +
      '</span>';
    b.addEventListener('click', function () {
      if (cpSlot === null) return;
      cpLihat = k.id;
      renderFormasi();
    });
    $('#cpSl').appendChild(b);
  });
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
    nm = k === 3 ? Char.data().pas.n : Char.data().sk[k].n;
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
      id = Char.piringan(i);
    b.classList.toggle('sel', cpSlot === i);
    b.classList.toggle('isi', id !== null);
    b.querySelector('.cpn').textContent = id ? Char.nama(id) : i + 1;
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
  buatDaftar();
  $('#cpUse').addEventListener('click', function () {
    if (cpSlot === null || cpLihat === null) return;
    if (Char.piringan(cpSlot) === cpLihat) Char.lepasDari(cpSlot);
    else Char.pasangKe(cpSlot, cpLihat);
    cpeClose(); /* panel equipment milik karakter sebelumnya tidak berlaku lagi */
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
  /* tombol Play di Formation membuka game Cyan (lihat gameplay.js); piringan 2 adalah karakter awal */
  $('#cpPlay').addEventListener('click', function () {
    if (!Char.piringan(1)) {
      toast('Pasang karakter di piringan 2 dulu');
      return;
    }
    saveGame();
    mainkan();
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

export { closeChar, openChar, pasangFormasi };
