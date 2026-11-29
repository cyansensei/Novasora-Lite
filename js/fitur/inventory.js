/** Halaman Inventory. */
import { EQ_DEF } from '../data/equipment.js';
import { IV_ITEMS, IV_TABS } from '../data/item.js';
import { closeChar } from './formasi.js';
import { closePage } from './halaman.js';
import { bukaMenu } from './menu.js';
import { closeShop } from './shop.js';
import { $, esc, fmt } from '../inti/dom.js';
import { DATA, saveGame } from '../inti/simpanan.js';
import { go } from '../inti/transisi.js';
import { Eq } from '../sistem/equipment.js';
import { Inv } from '../sistem/inventory.js';
import { IV_SVG, ivIcon } from '../ui/ikon.js';
import { closeAll, pasangSegera } from '../ui/popup.js';
import { updRes } from '../ui/profil.js';
import { toast } from '../ui/toast.js';

/* ===== INVENTORY: 3 tab, grid slot, detail item (kiri), jual (konfirmasi) ===== */

var ivOv = $('#ivOv'),
  ivTab = 0,
  ivSel = [null, null, null, null],
  ivCb = null,
  ivT0 = 0;
var IV_PRICE = {}; /* harga jual per ID item: belum ditentukan. Isi nanti, mis. IV_PRICE.WAT_SKART_01 = 50 */
function eqCur() {
  var inst = Eq.cari(ivSel[3]);
  if (!inst) return null;
  var d = EQ_DEF[inst.id];
  return {
    id: inst.uid,
    name: d.name,
    g: d.grade,
    ic: 'eq_' + d.id,
    fam: d.category,
    desc: d.description,
    eq: true,
    inst: inst,
    def: d,
    use: false,
  };
}
function eqListHtml() {
  var h = '',
    last = '';
  Eq.urut().forEach(function (e) {
    var d = EQ_DEF[e.id];
    if (d.category !== last) {
      last = d.category;
      h += '<div class="ivgh">' + esc(last) + '</div>';
    }
    h +=
      '<button class="ivs g' +
      d.grade +
      (e.uid === ivSel[3] ? ' sel' : '') +
      '" data-id="' +
      esc(e.uid) +
      '" aria-label="' +
      esc(d.name) +
      ' Lv ' +
      e.lv +
      '">' +
      ivIcon('eq_' + d.id) +
      '<b class="ivq">Lv ' +
      e.lv +
      '</b></button>';
  });
  return h;
}
function eqDescHtml(it) {
  var d = it.def;
  return (
    '<span class="own">Lv ' +
    it.inst.lv +
    '/' +
    d.max_level +
    '</span><h4>' +
    esc(d.name) +
    '</h4><div class="chs"><span class="ch gr">Grade ' +
    d.grade +
    '</span><span class="ch">' +
    esc(d.category) +
    '</span><span class="ch">' +
    esc(d.subtype) +
    '</span></div><p>' +
    esc(d.description) +
    '</p>'
  );
}
function ivCur() {
  if (ivTab === 3) return eqCur();
  var id = ivSel[ivTab];
  for (var i = 0; i < IV_ITEMS.length; i++) if (IV_ITEMS[i].id === id) return IV_ITEMS[i];
  return null;
}
function ivList() {
  var h = '',
    last = -1,
    L = $('#ivList'),
    st = L.scrollTop;
  if (ivTab === 3) {
    L.innerHTML = eqListHtml();
    L.scrollTop = st;
    return;
  }
  IV_ITEMS.forEach(function (it) {
    if (it.tab !== ivTab) return;
    if (it.fi !== last) {
      last = it.fi;
      h += '<div class="ivgh">' + esc(it.fam) + (it.aff ? '<small>' + esc(it.aff) + '</small>' : '') + '</div>';
    }
    var q = Inv.jml(it.id);
    h +=
      '<button class="ivs g' +
      it.g +
      (q ? '' : ' zero') +
      (it.id === ivSel[ivTab] ? ' sel' : '') +
      '" data-id="' +
      it.id +
      '" aria-label="' +
      esc(it.name) +
      '">' +
      ivIcon(it.ic) +
      '<b class="ivq">' +
      fmt(q) +
      '</b></button>';
  });
  L.innerHTML = h;
  L.scrollTop = st;
}
function ivSide() {
  var it = ivCur(),
    q = it ? Inv.jml(it.id) : 0;
  $('#ivBig').className = 'ivbig' + (it ? ' g' + it.g : '');
  $('#ivBig').innerHTML = it ? ivIcon(it.ic) : '';
  $('#ivDesc').className = 'ivdesc' + (it ? ' g' + it.g : '');
  $('#ivDesc').innerHTML =
    it && it.eq
      ? eqDescHtml(it)
      : it
        ? '<span class="own">x' +
          fmt(q) +
          '</span><h4>' +
          esc(it.name) +
          '</h4><div class="chs"><span class="ch gr">' +
          (it.g ? 'Grade ' + it.g : 'Tanpa Grade') +
          '</span><span class="ch">' +
          esc(it.fam) +
          '</span><span class="ch">' +
          (it.aff ? esc(it.aff) : it.eq ? 'Equipment' : 'Universal') +
          '</span></div><p>' +
          esc(it.desc) +
          '</p>'
        : '';
  $('#ivUse').hidden = !(it && it.use);
}
function ivTabSet(t) {
  ivTab = t;
  Array.prototype.forEach.call(ivOv.querySelectorAll('.ivt'), function (b) {
    var i = Number(b.getAttribute('data-t'));
    b.classList.toggle('on', i === t);
    if (!b.firstChild)
      b.innerHTML =
        '<svg viewBox="0 0 48 48" fill="#5d86a6" stroke="#33557f" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">' +
        IV_SVG[IV_TABS[i].ic] +
        '</svg>';
  });
  $('#ivH').textContent = IV_TABS[t].n;
  if (t === 3) {
    var o = Eq.urut();
    if (
      !o.some(function (e) {
        return e.uid === ivSel[3];
      })
    )
      ivSel[3] = o.length ? o[0].uid : null;
  }
  if (!ivSel[t])
    for (var i = 0; i < IV_ITEMS.length; i++)
      if (IV_ITEMS[i].tab === t) {
        ivSel[t] = IV_ITEMS[i].id;
        break;
      }
  $('#ivList').scrollTop = 0;
  ivList();
  ivSide();
}
function openInv() {
  closeAll();
  closeShop();
  closeChar();
  closePage();
  updRes();
  ivTabSet(ivTab);
  ivOv.classList.add('on');
}
function closeInv() {
  ivCloseDlg();
  ivOv.classList.remove('on');
}
function ivAsk(t, x, ok, danger, cb, only) {
  $('#ivDT').textContent = t;
  $('#ivDX').textContent = x;
  var y = $('#ivDYes');
  y.textContent = ok;
  y.classList.toggle('danger', !!danger);
  $('#ivDNo').style.display = only ? 'none' : '';
  ivCb = cb;
  ivT0 = Date.now();
  $('#ivDlg').classList.add('on');
}
function ivCloseDlg() {
  $('#ivDlg').classList.remove('on');
  ivCb = null;
}
function pasangInventory() {
  Array.prototype.forEach.call(ivOv.querySelectorAll('.ivt'), function (b) {
    b.addEventListener('click', function () {
      ivTabSet(Number(b.getAttribute('data-t')));
    });
  });
  $('#ivList').addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.ivs');
    if (!b) return;
    ivSel[ivTab] = b.getAttribute('data-id');
    Array.prototype.forEach.call($('#ivList').querySelectorAll('.ivs'), function (x) {
      x.classList.toggle('sel', x === b);
    });
    ivSide();
  });
  $('#ivHelp').addEventListener('click', function () {
    var it = ivCur();
    if (!it) return;
    ivAsk(
      'Cara mendapatkan',
      it.name + ': informasi cara mendapatkan item ini belum tersedia.',
      'OK',
      false,
      null,
      true,
    );
  });
  $('#ivDel').addEventListener('click', function () {
    var it = ivCur();
    if (!it) return;
    if (!it.eq && !(Inv.jml(it.id) > 0)) {
      toast('Item ini belum dimiliki');
      return;
    }
    var p = IV_PRICE[it.id];
    ivAsk(
      'Jual item?',
      'Jual 1x ' + it.name + '? Harga jual: ' + (p ? fmt(p) + ' Coin' : 'belum ditentukan') + '.',
      'Jual',
      true,
      function () {
        if (!p) {
          toast('Harga jual belum ditentukan, penjualan belum aktif');
          return;
        }
        Inv.kurangi(it.id, 1);
        DATA.credit += p;
        saveGame();
        updRes();
        ivList();
        ivSide();
        toast('Terjual +' + fmt(p) + ' Coin');
      },
    );
  });
  $('#ivDNo').addEventListener('click', ivCloseDlg);
  $('#ivDYes').addEventListener('click', function () {
    if (Date.now() - ivT0 < 250) return;
    var f = ivCb;
    ivCloseDlg();
    if (f) f();
  });
  $('#ivDlg').addEventListener('click', function (e) {
    if (e.target === this) ivCloseDlg();
  });
  pasangSegera(ivOv);
  $('#ivBack').addEventListener('click', function () {
    go(closeInv);
  });
  $('#ivHome').addEventListener('click', function () {
    go(function () {
      closeInv();
      closePage();
    });
  });
  $('#ivGear').addEventListener('click', bukaMenu);
  window.addEventListener(
    'keydown',
    function (e) {
      if (e.key !== 'Escape' || !ivOv.classList.contains('on')) return;
      if ($('#ivDlg').classList.contains('on')) {
        ivCloseDlg();
        return;
      }
      go(closeInv);
    },
    true,
  );
}

export { closeInv, openInv, pasangInventory };
