/** Tiga slot equipment karakter. */
import { EQ_DEF, EQ_ORDER } from '../../data/equipment.js';
import { ndOv, ndRefresh } from './detail.js';
import { $, esc } from '../../inti/dom.js';
import { saveGame } from '../../inti/simpanan.js';
import { Eq, eqStat } from '../../sistem/equipment.js';
import { Char } from '../../sistem/karakter.js';
import { ivIcon } from '../../ui/ikon.js';
import { toast } from '../../ui/toast.js';

var eqcSlot = -1,
  eqcSel = null;
function eqcSlots() {
  Array.prototype.forEach.call(ndOv.querySelectorAll('.ndeq .dm'), function (d, i) {
    var u = Eq.slot(Char.aktif())[i],
      it = u && Eq.cari(u),
      df = it && EQ_DEF[it.id];
    d.setAttribute('data-s', i);
    d.className = 'dm' + (df ? ' eqf g' + df.grade : '') + (eqcSlot === i ? ' sel' : '');
    d.innerHTML = df
      ? '<span class="eqd">' + ivIcon('eq_' + df.id) + '<b>Lv ' + it.lv + '</b></span>'
      : '<span>+</span>';
  });
}
function eqcRender() {
  var cur = Eq.slot(Char.aktif())[eqcSlot],
    L = Eq.semua()
      .slice()
      .sort(function (a, b) {
        var ma = Eq.pemilik(a.uid),
          mb = Eq.pemilik(b.uid),
          fa = ma && ma.c === Char.aktif() ? 0 : 1,
          fb = mb && mb.c === Char.aktif() ? 0 : 1,
          da = EQ_DEF[a.id],
          db = EQ_DEF[b.id];
        return fa - fb || db.grade - da.grade || EQ_ORDER.indexOf(a.id) - EQ_ORDER.indexOf(b.id) || b.lv - a.lv;
      });
  if (!Eq.cari(eqcSel)) eqcSel = cur || (L[0] && L[0].uid);
  var eqcKeep = $('#eqcList').scrollTop;
  $('#eqcList').innerHTML = L.map(function (e) {
    var d = EQ_DEF[e.id],
      o = Eq.pemilik(e.uid);
    return (
      '<button class="ivs eqs g' +
      d.grade +
      (e.uid === eqcSel ? ' sel' : '') +
      '" data-id="' +
      esc(e.uid) +
      '" aria-label="' +
      esc(d.name) +
      '">' +
      ivIcon('eq_' + d.id) +
      '<b class="eqg">G' +
      d.grade +
      '</b><b class="eqv">Lv ' +
      e.lv +
      '</b>' +
      (o ? '<b class="eqo' + (o.c === Char.aktif() ? ' me' : '') + '">' + esc(Char.nama(o.c)) + '</b>' : '') +
      '</button>'
    );
  }).join('');
  $('#eqcList').scrollTop = eqcKeep;
  var it = Eq.cari(eqcSel),
    d = it && EQ_DEF[it.id];
  if (!d) {
    $('#eqcDet').innerHTML = '';
    return;
  }
  var keys = Object.keys(d.base_stats);
  var st = keys
    .map(function (k) {
      var v = eqStat(it, k),
        u = k === 'CRT_RATE' || k === 'CRT_DMG' ? '%' : '';
      return (
        '<div><small>' +
        esc(k === 'CRT_RATE' ? 'Crit Rate' : k === 'CRT_DMG' ? 'Crit DMG' : k) +
        '</small><b>' +
        v +
        u +
        '</b></div>'
      );
    })
    .join('');
  $('#eqcDet').className = 'eqcd g' + d.grade;
  $('#eqcDet').innerHTML =
    '<div class="eqcic" role="button" aria-label="Buka di halaman Equipment">' +
    ivIcon('eq_' + d.id) +
    '</div><div class="eqcin"><div class="eqcnm">' +
    esc(d.name) +
    '<span class="ch">Grade ' +
    d.grade +
    '</span><small>Lv ' +
    it.lv +
    '/' +
    d.max_level +
    '</small></div><div class="ndst eqcst">' +
    st +
    '</div><p>' +
    esc(d.description) +
    '</p><span class="eqcua">Unique Ability · segera hadir</span></div>';
  var o = Eq.pemilik(it.uid);
  $('#eqcUse').textContent = o && o.c === Char.aktif() && o.i === eqcSlot ? 'Lepas' : 'Use';
}
function eqcOpen(i) {
  if (eqcSlot === i) return; /* tap slot yang sama: panel tetap terbuka, hanya tombol silang yang menutup */
  eqcSlot = i;
  eqcSel = Eq.slot(Char.aktif())[i] || null;
  ['ndP0', 'ndP1', 'ndP2', 'ndP3'].forEach(function (id) {
    $('#' + id).classList.remove('on');
  });
  $('#ndP4').classList.add('on');
  eqcRender();
  eqcSlots();
  $('#eqcList').scrollTop = 0;
}
function eqcClose() {
  if (eqcSlot < 0) return;
  eqcSlot = -1;
  $('#ndP4').classList.remove('on');
  $('#ndP0').classList.add('on');
  $('#eqcDlg').classList.remove('on');
  eqcSlots();
}
function eqcDo(u) {
  Eq.pasang(Char.aktif(), eqcSlot, u);
  saveGame();
  ndRefresh();
  eqcRender();
  toast('Equipment dipakai');
}
/* dipanggil saat ganti tab karakter: lepas pilihan slot equipment */
function eqcBatal() {
  if (eqcSlot >= 0) {
    eqcSlot = -1;
    $('#ndP4').classList.remove('on');
    eqcSlots();
  }
}
function pasangEquipmentKarakter() {
  $('.ndeq').addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.dm');
    if (b) eqcOpen(Number(b.getAttribute('data-s')));
  });
  $('#eqcList').addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.eqs');
    if (!b) return;
    eqcSel = b.getAttribute('data-id');
    eqcRender();
  });
  $('#eqcX').addEventListener('click', eqcClose);
  /* panel equipment hanya ditutup lewat tombol silang (#eqcX): tap di luar panel atau di dalam daftar tidak menutupnya */

  $('#eqcUse').addEventListener('click', function () {
    var it = Eq.cari(eqcSel);
    if (!it) return;
    var o = Eq.pemilik(it.uid),
      d = EQ_DEF[it.id];
    if (o && o.c === Char.aktif() && o.i === eqcSlot) {
      Eq.lepas(Char.aktif(), eqcSlot);
      saveGame();
      ndRefresh();
      eqcRender();
      toast('Equipment dilepas');
      return;
    }
    if (o && o.c !== Char.aktif()) {
      $('#eqcDT').textContent = 'Pindahkan Equipment';
      $('#eqcDX').textContent =
        d.name +
        ' sedang dipakai ' +
        Char.nama(o.c) +
        '. Lepas dari ' +
        Char.nama(o.c) +
        ' dan pakai di ' +
        Char.nama(Char.aktif()) +
        '?';
      $('#eqcDlg').classList.add('on');
      return;
    }
    eqcDo(it.uid);
  });
  $('#eqcNo').addEventListener('click', function () {
    $('#eqcDlg').classList.remove('on');
  });
  $('#eqcYes').addEventListener('click', function () {
    $('#eqcDlg').classList.remove('on');
    if (Eq.cari(eqcSel)) eqcDo(eqcSel);
  });
}

export { eqcBatal, eqcRender, eqcSel, eqcSlot, eqcSlots, pasangEquipmentKarakter };
