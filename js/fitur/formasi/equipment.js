/** Tiga slot equipment di halaman Formation (cara kerja sama dengan js/fitur/karakter/equipment.js).
    Slot di tiap piringan milik karakter yang dipasang di piringan itu. */
import { EQ_DEF, EQ_ORDER } from '../../data/equipment.js';
import { closeChar } from '../formasi.js';
import { openEqPintas } from '../equipment.js';
import { $, esc } from '../../inti/dom.js';
import { saveGame } from '../../inti/simpanan.js';
import { go } from '../../inti/transisi.js';
import { Eq, eqStat } from '../../sistem/equipment.js';
import { Char } from '../../sistem/karakter.js';
import { ivIcon } from '../../ui/ikon.js';
import { toast } from '../../ui/toast.js';

var cpeSlot = -1,
  cpeSel = null,
  cpeChar = null /* karakter pemilik slot yang sedang dibuka */,
  cpeUbah = null; /* render ulang Formation (stat Ringkasan ikut berubah) */
function cpeSlots() {
  Array.prototype.forEach.call($('#cp').querySelectorAll('.cpslot'), function (g) {
    var c = Char.piringan(Number(g.getAttribute('data-i')));
    Array.prototype.forEach.call(g.querySelectorAll('.cpdm'), function (d, i) {
      var u = c && Eq.slot(c)[i],
        it = u && Eq.cari(u),
        df = it && EQ_DEF[it.id];
      d.className =
        'cpdm' + (df ? ' eqf g' + df.grade : '') + (cpeSlot === i && g.classList.contains('sel') ? ' sel' : '');
      d.innerHTML = df
        ? '<span class="eqd">' + ivIcon('eq_' + df.id) + '<b>Lv ' + it.lv + '</b></span>'
        : '<span>+</span>';
    });
  });
}
function cpeRender() {
  var cur = Eq.slot(cpeChar)[cpeSlot],
    L = Eq.semua()
      .slice()
      .sort(function (a, b) {
        var ma = Eq.pemilik(a.uid),
          mb = Eq.pemilik(b.uid),
          fa = ma && ma.c === cpeChar ? 0 : 1,
          fb = mb && mb.c === cpeChar ? 0 : 1,
          da = EQ_DEF[a.id],
          db = EQ_DEF[b.id];
        return fa - fb || db.grade - da.grade || EQ_ORDER.indexOf(a.id) - EQ_ORDER.indexOf(b.id) || b.lv - a.lv;
      });
  if (!Eq.cari(cpeSel)) cpeSel = cur || (L[0] && L[0].uid);
  var keep = $('#cpeList').scrollTop;
  $('#cpeList').innerHTML = L.map(function (e) {
    var d = EQ_DEF[e.id],
      o = Eq.pemilik(e.uid);
    return (
      '<button class="ivs eqs g' +
      d.grade +
      (e.uid === cpeSel ? ' sel' : '') +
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
      (o ? '<b class="eqo' + (o.c === cpeChar ? ' me' : '') + '">' + esc(Char.nama(o.c)) + '</b>' : '') +
      '</button>'
    );
  }).join('');
  $('#cpeList').scrollTop = keep;
  var it = Eq.cari(cpeSel),
    d = it && EQ_DEF[it.id];
  if (!d) {
    $('#cpeDet').innerHTML = '';
    return;
  }
  var st = Object.keys(d.base_stats)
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
  $('#cpeDet').className = 'eqcd g' + d.grade;
  $('#cpeDet').innerHTML =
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
  $('#cpeUse').textContent = o && o.c === cpeChar && o.i === cpeSlot ? 'Lepas' : 'Use';
}
function cpeOpen(c, i) {
  if (cpeSlot === i) return; /* tap slot yang sama: panel tetap terbuka, hanya tombol silang yang menutup */
  cpeChar = c;
  cpeSlot = i;
  cpeSel = Eq.slot(c)[i] || null;
  $('#cpSum').classList.add('eq');
  $('#cpeP').classList.add('on');
  cpeRender();
  cpeSlots();
  $('#cpeList').scrollTop = 0;
}
function cpeClose() {
  if (cpeSlot < 0) return;
  cpeSlot = -1;
  $('#cpeP').classList.remove('on');
  $('#cpSum').classList.remove('eq');
  $('#cpeDlg').classList.remove('on');
  cpeSlots();
}
/* dipanggil setelah isi equipment berubah, termasuk saat kembali dari halaman Equipment */
function cpeSegarkan() {
  cpeUbah();
  if (cpeSlot >= 0) cpeRender();
}
function cpeDo(u) {
  Eq.pasang(cpeChar, cpeSlot, u);
  saveGame();
  cpeSegarkan();
  toast('Equipment dipakai');
}
function pasangEquipmentFormasi(ubah) {
  var cpEl = $('#cp');
  cpeUbah = ubah;
  cpeSlots();
  Array.prototype.forEach.call(cpEl.querySelectorAll('.cpslot'), function (g) {
    g.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.cpdm');
      if (!b) return;
      var i = Array.prototype.indexOf.call(g.querySelectorAll('.cpdm'), b);
      /* piringan belum terpilih: tap pada slotnya sama dengan tap pada piringan (kamera mendekat) */
      if (!g.classList.contains('sel')) {
        cpEl.querySelector('.cps[data-i="' + g.getAttribute('data-i') + '"]').click();
        return;
      }
      var c = Char.piringan(Number(g.getAttribute('data-i')));
      if (!c) {
        toast('Pasang karakter dulu lewat tombol Use');
        return;
      }
      cpeOpen(c, i);
    });
  });
  $('#cpeList').addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.eqs');
    if (!b) return;
    cpeSel = b.getAttribute('data-id');
    cpeRender();
  });
  $('#cpeX').addEventListener('click', cpeClose);
  /* ikon equipment: pintasan ke halaman Equipment, sama seperti di halaman Char */
  $('#cpeDet').addEventListener('click', function (e) {
    if (!(e.target.closest && e.target.closest('.eqcic'))) return;
    go(function () {
      openEqPintas(cpeSel, cpeSegarkan, closeChar);
    });
  });
  $('#cpeUse').addEventListener('click', function () {
    var it = Eq.cari(cpeSel);
    if (!it) return;
    var o = Eq.pemilik(it.uid),
      d = EQ_DEF[it.id];
    if (o && o.c === cpeChar && o.i === cpeSlot) {
      Eq.lepas(cpeChar, cpeSlot);
      saveGame();
      cpeSegarkan();
      toast('Equipment dilepas');
      return;
    }
    if (o && o.c !== cpeChar) {
      $('#cpeDT').textContent = 'Pindahkan Equipment';
      $('#cpeDX').textContent =
        d.name +
        ' sedang dipakai ' +
        Char.nama(o.c) +
        '. Lepas dari ' +
        Char.nama(o.c) +
        ' dan pakai di ' +
        Char.nama(cpeChar) +
        '?';
      $('#cpeDlg').classList.add('on');
      return;
    }
    cpeDo(it.uid);
  });
  $('#cpeNo').addEventListener('click', function () {
    $('#cpeDlg').classList.remove('on');
  });
  $('#cpeYes').addEventListener('click', function () {
    $('#cpeDlg').classList.remove('on');
    if (Eq.cari(cpeSel)) cpeDo(cpeSel);
  });
}

export { cpeClose, cpeSlots, pasangEquipmentFormasi };
