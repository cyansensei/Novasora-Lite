/** Tampilan profil, energi, credit, dan diamond. */
import { $, fmt } from '../inti/dom.js';
import { DATA } from '../inti/simpanan.js';
import { lvMax } from '../sistem/exp.js';

function renderProfile() {
  var p = DATA.player,
    mx = p.level >= 90;
  $('#pLv').textContent = p.level;
  $('#pName').textContent = p.name;
  $('#pExpTxt').textContent = mx ? 'MAX' : p.exp + '/' + lvMax(p.level);
  $('#pExp').style.width = (mx ? 100 : (p.exp / lvMax(p.level)) * 100) + '%';
}
function updRes() {
  ['Credit', 'Diamond'].forEach(function (nm) {
    var v = fmt(DATA[nm.toLowerCase()]);
    ['#v', '#s', '#p', '#c', '#n', '#i', '#q'].forEach(function (pre) {
      var e = $(pre + nm);
      if (e) e.textContent = v;
    });
  });
  var en = DATA.energy[0] + '/' + DATA.energy[1];
  ['#vEnergy', '#sEnergy', '#pEnergy', '#cEnergy', '#nEnergy', '#iEnergy', '#qEnergy'].forEach(function (i) {
    var e = $(i);
    if (e) e.textContent = en;
  });
}

export { renderProfile, updRes };
