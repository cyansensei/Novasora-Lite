/** Detail karakter: buka/tutup, ganti tab, dan penyegaran tampilan. */
import { W_MAX } from '../../data/upgrade.js';
import { closePage } from '../halaman.js';
import { eqcBatal, eqcSlots } from './equipment.js';
import { kosongkanExp, ndItems, ndPrev, ndSimLv } from './level.js';
import { ndSkCur, pilihSkillPertama, skRender, tutupPopSkill } from './skill.js';
import { kosongkanPrism, ndStarBtn, ndTalent, ndWBonusUI, ndWItems, ndWPrev } from './talent.js';
import { bukaMenu } from '../menu.js';
import { $, fmt } from '../../inti/dom.js';
import { go } from '../../inti/transisi.js';
import { Char } from '../../sistem/karakter.js';
import { ndSkLv, skTxt } from '../../sistem/skill.js';
import { statKarakter } from '../../sistem/statistik.js';
import { wCap, wCoin, wExp, wNeed } from '../../sistem/weapon.js';
import { pasangSegera } from '../../ui/popup.js';
import { updRes } from '../../ui/profil.js';

var ndOv = $('#ndOv');
function ndPage(p) {
  eqcBatal();
  Array.prototype.forEach.call(ndOv.querySelectorAll('.ndt'), function (b) {
    b.classList.toggle('on', b.getAttribute('data-p') === String(p));
  });
  ['ndP0', 'ndP1', 'ndP2', 'ndP3'].forEach(function (id, i) {
    $('#' + id).classList.toggle('on', p === i);
  });
  ndOv.querySelector('.ndeq').style.display = p === 0 ? 'block' : 'none';
  ndOv.classList.toggle('tal', p === 1);
  var wasSk = ndOv.classList.contains('skl');
  ndOv.classList.toggle('skl', p === 3);
  if (p === 3 && !wasSk) pilihSkillPertama();
  skRender();
}
/* Teks dan warna di halaman detail yang tertulis untuk Nia di index.html; disimpan sekali, lalu diisi ulang tiap membuka karakter */
var idAwal = null;
function campurPutih(hex, t) {
  var n = parseInt(hex.slice(1), 16);
  return (
    '#' +
    [n >> 16, (n >> 8) & 255, n & 255]
      .map(function (v) {
        var h = Math.round(v + (255 - v) * t).toString(16);
        return h.length < 2 ? '0' + h : h;
      })
      .join('')
  );
}
function ndIdentitas() {
  var k = Char.info(Char.aktif()),
    q = function (s) {
      return ndOv.querySelector(s);
    },
    tl = q('.ndtl'),
    ro = q('.ndr').children,
    st = q('#ndga').children;
  if (!idAwal)
    idAwal = {
      label: ndOv.getAttribute('aria-label'),
      nama: q('.ndh b').textContent,
      tl: tl.firstChild.nodeValue,
      peran: ro[0].innerHTML,
      pos: ro[1].innerHTML,
      sn: q('.ndwn').textContent,
      sy: q('.ndwy span').innerHTML,
      sp: q('.ndwp').textContent,
      wh: q('#wpOv h4').textContent,
      a: st[0].getAttribute('stop-color'),
      b: st[1].getAttribute('stop-color'),
    };
  var nia = k.id === 'nia';
  ndOv.setAttribute('aria-label', nia ? idAwal.label : 'Detail karakter ' + k.nama);
  q('.ndh b').textContent = nia ? idAwal.nama : k.nama;
  tl.firstChild.nodeValue = nia ? idAwal.tl : k.peran + ' - ' + k.elemen;
  ro[0].innerHTML = nia ? idAwal.peran : '&#9876; ' + k.peran;
  ro[1].innerHTML = nia ? idAwal.pos : k.elemen;
  q('.ndwn').textContent = nia ? idAwal.sn : Char.senjata(k.id);
  q('.ndwy span').innerHTML = nia ? idAwal.sy : 'Unique Weapon &middot; ' + k.elemen;
  q('.ndwp').textContent = nia ? idAwal.sp : '';
  q('#wpOv h4').textContent = nia ? idAwal.wh : Char.senjata(k.id) + ': Upgrade';
  st[0].setAttribute('stop-color', nia ? idAwal.a : campurPutih(k.warna, 0.55));
  st[1].setAttribute('stop-color', nia ? idAwal.b : k.warna);
}
/* stat indeks 9 ke atas tersembunyi; tombol Detail menukar daftar yang tampil */
function aturStatDetail(buka) {
  $('#ndSt').classList.toggle('detail', buka);
  $('#ndStMore').setAttribute('aria-label', buka ? 'Kembali ke stat utama' : 'Detail stat');
  $('#ndStMore').setAttribute('aria-pressed', String(buka));
}
function openNia(id) {
  aturStatDetail(false);
  Char.setAktif(id || 'nia');
  ndIdentitas();
  updRes();
  kosongkanExp();
  kosongkanPrism();
  ndRefresh();
  tutupPopSkill();
  ndTalent(0);
  ndPage(0);
  ndOv.classList.add('on');
}
function closeNia() {
  $('#wpOv').classList.remove('on');
  $('#stOv').classList.remove('on');
  kosongkanPrism();
  tutupPopSkill();
  ndOv.classList.remove('on');
}
function ndRefresh() {
  var p = Char.prog(Char.aktif()),
    d = Char.dataAktif().def,
    w = p.uniqueWeaponLevel;
  ndPrev();
  ndItems();
  var pl = ndSimLv();
  $('#ndSt').innerHTML = Char.dataAktif().st.map(function (x, i) {
    var st = statKarakter(Char.aktif(), i, p.level),
      b = st.bonus,
      tot = st.dasar,
      nx = statKarakter(Char.aktif(), i, pl).dasar;
    return (
      '<div><small>' +
      x[0] +
      '</small><b>' +
      tot +
      d.unit[i] +
      (nx !== tot ? '<span class="pvg"> &gt; ' + nx + d.unit[i] + '</span>' : '') +
      (b ? '<em>+' + b + d.unit[i] + '</em>' : '') +
      '</b></div>'
    );
  }).join('');
  Array.prototype.forEach.call($('#ndRcl').querySelectorAll('small'), function (e, i) {
    e.textContent = 'Lv ' + ndSkLv(i, Char.aktif());
  });
  $('#ndPasLv').textContent = 'Lv ' + p.passiveLevel;
  if (ndSkCur >= 0) {
    $('#ndSkN').innerHTML = Char.dataAktif().sk[ndSkCur].n + ' <span class="ndlvl">Lv ' + ndSkLv(ndSkCur, Char.aktif()) + '</span>';
    $('#ndSkT').textContent = skTxt(ndSkCur, ndSkLv(ndSkCur, Char.aktif()), false, Char.aktif());
  }
  var un = p.uniqueWeaponUnlocked;
  $('#ndWl').innerHTML = un
    ? 'Lv. ' +
      w +
      '/' +
      W_MAX +
      '<div class="nd2b"><i style="width:' +
      (w / W_MAX) * 100 +
      '%"></i></div><small>' +
      (w >= wCap(Char.aktif())
        ? w >= W_MAX
          ? 'Level maksimum'
          : 'Batas Lv. ' + wCap(Char.aktif()) + ' - buka Star ' + (p.uniqueWeaponStars + 1)
        : 'Progres: ' + wExp(Char.aktif()) + ' / ' + wNeed(w) + ' &middot; Coin ' + fmt(wCoin(w))) +
      '</small><small>Batas Lv. ' +
      wCap(Char.aktif()) +
      '</small>'
    : 'Belum terbuka<small>Butuh 1 Talent Insignia</small>';
  ndWPrev();
  ndWItems();
  ndStarBtn();
  ndWBonusUI();
  skRender();
  eqcSlots();
  Array.prototype.forEach.call($('#ndNodes').children, function (b, j) {
    b.classList.toggle('lk', !(un && j < p.uniqueWeaponStars));
  });
}
function pasangDetail() {
  $('#ndStMore').addEventListener('click', function () {
    aturStatDetail(!$('#ndSt').classList.contains('detail'));
  });
  $('#ndSt').innerHTML = Char.dataAktif().st.map(function (x) {
    return '<div><small>' + x[0] + '</small><b>' + x[1] + '</b></div>';
  }).join('');
  Array.prototype.forEach.call(ndOv.querySelectorAll('.ndt'), function (b) {
    b.addEventListener('click', function () {
      ndPage(Number(b.getAttribute('data-p')));
    });
  });
  pasangSegera(ndOv);
  $('#ndBack').addEventListener('click', function () {
    go(closeNia);
  });
  $('#ndHome').addEventListener('click', function () {
    go(function () {
      closeNia();
      closePage();
    });
  });
  $('#ndGear').addEventListener('click', bukaMenu);
}

export { closeNia, ndOv, ndRefresh, openNia, pasangDetail };
