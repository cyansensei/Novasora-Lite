/** Halaman Shop. */
import { DEF } from '../data/shop.js';
import { closeChar } from './formasi.js';
import { bukaMenu } from './menu.js';
import { $, esc, fmt } from '../inti/dom.js';
import { DATA, saveGame } from '../inti/simpanan.js';
import { go } from '../inti/transisi.js';
import { closeAll, dMenu, pMail, pasangSegera } from '../ui/popup.js';
import { updRes } from '../ui/profil.js';
import { toast } from '../ui/toast.js';

var SHOP = JSON.parse(JSON.stringify(DEF)),
  shopTab = 'credit';
var shopEl = $('#shop');
function nameCls(n) {
  // 13px (seperti referensi) bila muat 2 baris; kalau tidak, kecilkan
  function lines(cpl) {
    var w = String(n).split(' '),
      l = 1,
      cur = 0;
    w.forEach(function (x) {
      if (cur && cur + 1 + x.length > cpl) {
        l++;
        cur = x.length;
      } else cur += (cur ? 1 : 0) + x.length;
    });
    return l;
  }
  if (lines(15) <= 2) return '';
  if (lines(18) <= 2) return ' m';
  return ' s';
}
function renderShop() {
  $('#stCredit').classList.toggle('sel', shopTab === 'credit');
  $('#stDiamond').classList.toggle('sel', shopTab === 'diamond');
  var g = $('#sGrid'),
    list = SHOP[shopTab];
  g.innerHTML = '';
  if (!list.length) {
    g.innerHTML = '<div class="sempty">Belum ada barang.</div>';
    return;
  }
  list.forEach(function (it) {
    var c = document.createElement('div');
    c.className = 'scard';
    c.innerHTML =
      '<div class="sname' +
      nameCls(it.name) +
      '">' +
      esc(it.name) +
      '</div><div class="simg"><b class="sx">x' +
      it.qty +
      '</b></div><button class="sbuy"><span class="sbg"></span><span class="sprice"><i class="pbar"></i><svg class="' +
      (shopTab === 'credit' ? 'cr' : 'gm') +
      '"><use href="#' +
      (shopTab === 'credit' ? 'i-credit' : 'i-gem') +
      '"/></svg><b' +
      (fmt(it.price).length > 6 ? ' class="long"' : '') +
      '>' +
      fmt(it.price) +
      '</b></span><span class="sbtn">Purchase</span></button>';
    c.querySelector('.sbuy').addEventListener('click', function () {
      var k = shopTab;
      if (DATA[k] < it.price) {
        toast((k === 'credit' ? 'Credit' : 'Diamond') + ' tidak cukup');
        return;
      }
      DATA[k] -= it.price;
      DATA.stats.buys++;
      saveGame();
      updRes();
      toast('Dibeli: ' + it.name + ' x' + it.qty);
    });
    g.appendChild(c);
  });
}
function openShop() {
  closeAll();
  closeChar();
  updRes();
  renderShop();
  shopEl.classList.add('on');
}
function closeShop() {
  shopEl.classList.remove('on');
}
function pasangShop() {
  $('#bShop').addEventListener('click', function () {
    go(openShop);
  });
  $('#sBack').addEventListener('click', function () {
    go(closeShop);
  });
  $('#sHome').addEventListener('click', function () {
    go(closeShop);
  });
  $('#sGear').addEventListener('click', bukaMenu);
  $('#stCredit').addEventListener('click', function () {
    shopTab = 'credit';
    $('#sGrid').scrollTop = 0;
    renderShop();
  });
  $('#stDiamond').addEventListener('click', function () {
    shopTab = 'diamond';
    $('#sGrid').scrollTop = 0;
    renderShop();
  });
  pasangSegera(shopEl);
  window.addEventListener(
    'keydown',
    function (e) {
      if (e.key !== 'Escape' || !shopEl.classList.contains('on')) return;
      if (!(dMenu.classList.contains('open') || pMail.classList.contains('open'))) go(closeShop);
    },
    true,
  );
}

export { closeShop, pasangShop, shopEl };
