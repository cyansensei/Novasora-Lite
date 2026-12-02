/** Tab Status: naik level dan ascension. */
import { ASC_V, IV_EXP, IV_MAP } from '../../data/item.js';
import { UPC } from '../../data/upgrade.js';
import { ndRefresh } from './detail.js';
import { $, esc, fmt } from '../../inti/dom.js';
import { DATA, saveGame } from '../../inti/simpanan.js';
import { Inv } from '../../sistem/inventory.js';
import { Char } from '../../sistem/karakter.js';
import { ascCoin, ascNeed, ascOn, chExp, upCap, upNeed, upRem } from '../../sistem/level-karakter.js';
import { ivIcon } from '../../ui/ikon.js';
import { askConfirm } from '../../ui/konfirmasi.js';
import { updRes } from '../../ui/profil.js';
import { toast } from '../../ui/toast.js';

var ndPend = [0, 0, 0, 0, 0, 0];
function ndPendT() {
  var t = 0;
  for (var g = 2; g <= 5; g++) t += ndPend[g] * IV_EXP[g - 1];
  return t;
}
/* --- Ascension: saat level sudah di batas, bar item berganti jadi Ascension Seal --- */

var ndAsc = [0, 0, 0, 0, 0, 0];
function ndAscT() {
  var t = 0;
  for (var g = 2; g <= 5; g++) t += ndAsc[g] * ASC_V[g - 1];
  return t;
}
function ndSimLv() {
  var p = Char.prog(Char.aktif()),
    cap = upCap(Char.aktif()),
    l = p.level,
    e = p.currentExp + ndPendT();
  while (l < cap && e >= upNeed(l)) {
    e -= upNeed(l);
    l++;
  }
  return l;
}
function ndPrev() {
  var p = Char.prog(Char.aktif()),
    cap = upCap(Char.aktif()),
    mx = p.level >= cap,
    t = ndPendT(),
    l = p.level,
    e = p.currentExp + t;
  if (ascOn(Char.aktif())) {
    var an = ascNeed(Char.aktif()),
      at = ndAscT(),
      al = Math.max(0, at - an);
    $('#ndLv').textContent = 'Lv. ' + p.level;
    $('#ndLvG').textContent = '';
    $('#ndCap').textContent = 'Batas Lv. ' + cap + ' > ' + UPC.caps[p.ascensionStage + 1];
    $('#ndXpT').textContent = 'Seal ' + fmt(Math.min(at, an)) + ' / ' + fmt(an) + ' \u00b7 ' + fmt(ascCoin(Char.aktif())) + ' Coin';
    $('#ndXpB').style.width = '0%';
    $('#ndXpG').style.width = Math.min(100, (at / an) * 100) + '%';
    $('#ndLvBtn').textContent = 'Ascension';
    $('#ndItT').textContent =
      'Ascension Seal' + (at ? ' \u00b7 Nilai ' + fmt(at) : '') + (al ? ' (kelebihan ' + fmt(al) + ' hilang)' : '');
    return;
  }
  while (l < cap && e >= upNeed(l)) {
    e -= upNeed(l);
    l++;
  }
  if (l >= cap) e = 0;
  var up = l > p.level,
    lost = Math.max(0, t - upRem(Char.aktif())),
    real = 0,
    ghost = 0,
    txt;
  if (mx) {
    txt = 'Batas level tercapai';
    real = 100;
  } else if (!t) {
    txt = p.currentExp + ' / ' + upNeed(p.level);
    real = (p.currentExp / upNeed(p.level)) * 100;
  } else if (l >= cap) {
    txt = 'Mencapai batas Lv. ' + cap + ' (+' + fmt(t) + ')';
    ghost = 100;
  } else if (up) {
    txt = e + ' / ' + upNeed(l) + ' (+' + fmt(t) + ')';
    ghost = (e / upNeed(l)) * 100;
  } else {
    txt = p.currentExp + ' > ' + e + ' / ' + upNeed(l);
    real = (p.currentExp / upNeed(l)) * 100;
    ghost = (e / upNeed(l)) * 100;
  }
  $('#ndLv').textContent = 'Lv. ' + p.level;
  $('#ndLvG').textContent = up ? ' > ' + l : '';
  $('#ndCap').textContent = 'Batas Lv. ' + cap;
  $('#ndXpT').textContent = txt;
  $('#ndXpB').style.width = real + '%';
  $('#ndXpG').style.width = ghost + '%';
  $('#ndLvBtn').textContent = mx ? 'Maks' : 'Upgrade';
  $('#ndItT').textContent =
    'Training Report' + (t ? ' \u00b7 EXP +' + fmt(t) : '') + (lost ? ' (kelebihan ' + fmt(lost) + ' hilang)' : '');
}
function ndItems() {
  var h = '',
    A = ascOn(Char.aktif()),
    arr = A ? ndAsc : ndPend;
  for (var g = 2; g <= 5; g++) {
    var id = (A ? 'UNI_ASC_0' : 'UNI_EXP_0') + g,
      own = Inv.jml(id),
      n = arr[g],
      it = IV_MAP[id],
      v = A ? ASC_V[g - 1] : IV_EXP[g - 1];
    h +=
      '<button class=\"ndi g' +
      g +
      (own - n <= 0 ? ' zero' : '') +
      (n ? ' sel' : '') +
      '\" data-g=\"' +
      g +
      '\" aria-label=\"' +
      esc(it.name) +
      '\">' +
      ivIcon(it.ic) +
      '<small>+' +
      fmt(v) +
      '</small><b class=\"ivq\">' +
      fmt(own - n) +
      '</b>' +
      (n ? '<u class=\"ndn\">+' + n + '</u><span class=\"ndm\" data-m=\"1\">-</span>' : '') +
      '</button>';
  }
  $('#ndIt').innerHTML = h;
}
function kosongkanExp() {
  ndPend = [0, 0, 0, 0, 0, 0];
}
function pasangLevelKarakter() {
  $('#ndIt').addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('[data-m]'),
      b = e.target.closest && e.target.closest('button[data-g]');
    if (!b) return;
    var g = Number(b.getAttribute('data-g')),
      p = Char.prog(Char.aktif()),
      A = ascOn(Char.aktif()),
      arr = A ? ndAsc : ndPend,
      own = Inv.jml((A ? 'UNI_ASC_0' : 'UNI_EXP_0') + g);
    if (m) {
      if (arr[g] > 0) arr[g]--;
    } else if (!A && p.level >= upCap(Char.aktif())) {
      toast('Level sudah maksimum');
      return;
    } else if (arr[g] >= own) {
      toast('Item habis');
      return;
    } else if (A ? ndAscT() >= ascNeed(Char.aktif()) : ndPendT() >= upRem(Char.aktif())) {
      toast(A ? 'Nilai Seal sudah cukup' : 'Sudah cukup untuk mencapai batas level');
      return;
    } else arr[g]++;
    ndRefresh();
  });
  $('#ndItR').addEventListener('click', function () {
    ndPend = [0, 0, 0, 0, 0, 0];
    ndAsc = [0, 0, 0, 0, 0, 0];
    ndRefresh();
  });
  $('#ndLvBtn').addEventListener('click', function () {
    var p = Char.prog(Char.aktif()),
      t = ndPendT();
    if (ascOn(Char.aktif())) {
      var an = ascNeed(Char.aktif()),
        at = ndAscT(),
        ac = ascCoin(Char.aktif()),
        al = at - an;
      if (!at) {
        toast('Pilih Seal dulu');
        return;
      }
      if (at < an) {
        toast('Nilai Seal belum cukup (butuh ' + fmt(an) + ')');
        return;
      }
      if (ac > DATA.credit) {
        toast('Coin tidak cukup (butuh ' + fmt(ac) + ')');
        return;
      }
      var doAsc = function () {
        for (var q = 2; q <= 5; q++) Inv.kurangi('UNI_ASC_0' + q, ndAsc[q]);
        DATA.credit -= ac;
        p.ascensionStage++;
        ndAsc = [0, 0, 0, 0, 0, 0];
        saveGame();
        updRes();
        ndRefresh();
        toast('Ascension berhasil! Batas level naik ke Lv. ' + upCap(Char.aktif()));
      };
      if (al)
        askConfirm(
          {
            title: 'Kelebihan nilai',
            text: 'Nilai Seal berlebih ' + fmt(al) + ' akan hilang. Lanjut?',
            ok: 'Ascension',
          },
          doAsc,
        );
      else doAsc();
      return;
    }
    if (p.level >= upCap(Char.aktif())) {
      toast('Level sudah maksimum');
      return;
    }
    if (!t) {
      toast('Pilih item dulu');
      return;
    }
    var lost = Math.max(0, t - upRem(Char.aktif()));
    function apply() {
      for (var g = 2; g <= 5; g++) Inv.kurangi('UNI_EXP_0' + g, ndPend[g]);
      ndPend = [0, 0, 0, 0, 0, 0];
      chExp(t, Char.aktif());
      saveGame();
      updRes();
      ndRefresh();
      toast('EXP bertambah');
    }
    if (lost)
      askConfirm(
        {
          title: 'Kelebihan EXP',
          text: 'EXP berlebih ' + fmt(lost) + ' akan hilang karena batas level. Lanjut?',
          ok: 'Upgrade',
        },
        apply,
      );
    else apply();
  });
}

export { kosongkanExp, ndItems, ndPrev, ndSimLv, pasangLevelKarakter };
