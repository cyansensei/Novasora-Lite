/** Detail karakter: buka/tutup, ganti tab, dan penyegaran tampilan. */
import { CHDEF, NIA_SK, NIA_ST } from '../../data/nia.js';
import { W_MAX } from '../../data/upgrade.js';
import { closePage } from '../halaman.js';
import { eqcBatal, eqcSlots } from './equipment.js';
import { kosongkanExp, ndItems, ndPrev, ndSimLv } from './level.js';
import { ndSkCur, pilihSkillPertama, skRender, tutupPopSkill } from './skill.js';
import { kosongkanPrism, ndStarBtn, ndTalent, ndWBonusUI, ndWItems, ndWPrev } from './talent.js';
import { bukaMenu } from '../menu.js';
import { $, fmt } from '../../inti/dom.js';
import { go } from '../../inti/transisi.js';
import { eqcBonus } from '../../sistem/equipment.js';
import { Char } from '../../sistem/karakter.js';
import { ndSkLv, skTxt, talMatk } from '../../sistem/skill.js';
import { ndStatLv } from '../../sistem/statistik.js';
import { wBonus, wCap, wCoin, wExp, wNeed } from '../../sistem/weapon.js';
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
function openNia() {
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
  var p = Char.prog(),
    d = CHDEF.nia,
    w = p.uniqueWeaponLevel;
  ndPrev();
  ndItems();
  var pl = ndSimLv();
  $('#ndSt').innerHTML = NIA_ST.map(function (x, i) {
    var v0 = ndStatLv(d, i, p.level),
      b = Math.round((wBonus(i) + eqcBonus(i) + (i === 3 ? talMatk(v0) : 0)) * 100) / 100,
      tot = Math.round((v0 + b) * 100) / 100,
      v1 = ndStatLv(d, i, pl),
      nx = Math.round((v1 + wBonus(i) + eqcBonus(i) + (i === 3 ? talMatk(v1) : 0)) * 100) / 100;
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
    e.textContent = 'Lv ' + ndSkLv(i);
  });
  $('#ndPasLv').textContent = 'Lv ' + p.passiveLevel;
  if (ndSkCur >= 0) {
    $('#ndSkN').innerHTML = NIA_SK[ndSkCur].n + ' <span class="ndlvl">Lv ' + ndSkLv(ndSkCur) + '</span>';
    $('#ndSkT').textContent = skTxt(ndSkCur, ndSkLv(ndSkCur));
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
      (w >= wCap()
        ? w >= W_MAX
          ? 'Level maksimum'
          : 'Batas Lv. ' + wCap() + ' - buka Star ' + (p.uniqueWeaponStars + 1)
        : 'Progres: ' + wExp() + ' / ' + wNeed(w) + ' &middot; Coin ' + fmt(wCoin(w))) +
      '</small><small>Batas Lv. ' +
      wCap() +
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
  $('#ndSt').innerHTML = NIA_ST.map(function (x) {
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
