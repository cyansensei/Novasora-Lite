/** Lobi: lencana, titik notifikasi, dan tombol menu utama. */
import { openEq } from './equipment.js';
import { openPage } from './halaman.js';
import { openInv } from './inventory.js';
import { $ } from '../inti/dom.js';
import { DATA } from '../inti/simpanan.js';
import { go } from '../inti/transisi.js';
import { renderProfile } from '../ui/profil.js';
import { toast } from '../ui/toast.js';

function syncLobby() {
  renderProfile();
  syncTaskBadge();
  syncDots();
}
/* titik notifikasi (Challenge & Achievement): satu titik saja.
     merah = ada yang siap di-claim (prioritas, walau masih ada yang belum dikerjakan);
     kuning = tidak ada yang bisa di-claim, tapi masih ada yang belum selesai */

function syncDots() {
  var c = { r: false, y: false },
    a = { r: false, y: false };
  [
    ['#chalRed', c.r],
    ['#chalYel', c.y],
    ['#achRed', a.r],
    ['#achYel', a.y],
  ].forEach(function (d) {
    var e = $(d[0]);
    if (e) e.hidden = !d[1];
  });
}
function syncTaskBadge() {
  var d = DATA.tasks.daily,
    c = d.filter(function (x) {
      return x.claimed;
    }).length,
    b = $('#tBadge');
  b.textContent = c + '/' + d.length;
  b.style.display = d.length ? '' : 'none';
}
function pasangLobi() {
  $('#bRecruit').addEventListener('click', function () {
    go(function () {
      openPage('chal');
    });
  });
  $('#bEvent').addEventListener('click', function () {
    toast('Event segera hadir');
  });
  $('#bNotice').addEventListener('click', function () {
    toast('Notice segera hadir');
  });
  $('#bBanner').addEventListener('click', function () {
    toast('Banner segera hadir');
  });
  $('#bBannerR').addEventListener('click', function () {
    toast('Banner segera hadir');
  });
  $('#bSocial').addEventListener('click', function () {
    go(function () {
      openPage('social');
    });
  });
  $('#bCraft').addEventListener('click', function () {
    go(function () {
      openPage('craft');
    });
  });
  document.querySelector('.nav[aria-label="Inventory"]').addEventListener('click', function () {
    go(openInv);
  });
  $('#bEquip').addEventListener('click', function () {
    go(openEq);
  });
  $('#bSkill').addEventListener('click', function () {
    go(function () {
      openPage('skill');
    });
  });
  $('#bTask').addEventListener('click', function () {
    go(function () {
      openPage('task');
    });
  });
  document.querySelector('.nav[aria-label="Char"]').addEventListener('click', function () {
    go(function () {
      openPage('char');
    });
  });
}

export { pasangLobi, syncLobby };
