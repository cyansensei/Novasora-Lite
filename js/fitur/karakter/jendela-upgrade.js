/** Jendela upgrade serbaguna (pilih material, bayar coin). */
import { IV_MAP, IV_V } from '../../data/item.js';
import { ndRefresh } from './detail.js';
import { $, esc, fmt } from '../../inti/dom.js';
import { DATA, saveGame } from '../../inti/simpanan.js';
import { Inv } from '../../sistem/inventory.js';
import { ivIcon } from '../../ui/ikon.js';
import { updRes } from '../../ui/profil.js';
import { toast } from '../../ui/toast.js';

/* --- jendela upgrade --- */

var UPS = null;
function xrow(label, pre, code, r) {
  return {
    t: 'x',
    label: label,
    items: r.map(function (z) {
      return [pre + '_' + code + '_0' + z[0], z[1]];
    }),
  };
}
function vrow(label, pre, code, need) {
  return { t: 'v', label: label, pre: pre, code: code, unit: IV_V, min: need, max: need, autoT: need };
}
function upChip(id, extra) {
  var it = IV_MAP[id];
  return '<span class="upk g' + it.g + '" title="' + esc(it.name) + '">' + ivIcon(it.ic) + extra + '</span>';
}
function upTot(i) {
  var r = UPS.cfg.rows[i],
    s = UPS.sel[i],
    t = 0;
  for (var g = 1; g <= 5; g++) t += s[g] * r.unit[g - 1];
  return t;
}
function upOwn(r) {
  var o = [0];
  for (var g = 1; g <= 5; g++) o.push(Inv.jml(r.pre + '_' + r.code + '_0' + g));
  return o;
}
function upAuto(t, over, own, unit) {
  var s = [0, 0, 0, 0, 0, 0],
    rem = t,
    g;
  for (g = 1; g <= 5; g++) {
    var n = Math.min(own[g], Math.floor(rem / unit[g - 1]));
    s[g] = n;
    rem -= n * unit[g - 1];
  }
  if (rem > 0 && over)
    for (g = 1; g <= 5; g++)
      if (own[g] > s[g]) {
        s[g]++;
        break;
      }
  return s;
}
function upOk() {
  var c = UPS.cfg,
    ok = DATA.credit >= c.coin;
  c.rows.forEach(function (r, i) {
    if (r.t === 'x')
      r.items.forEach(function (z) {
        if (Inv.jml(z[0]) < z[1]) ok = false;
      });
    else if (upTot(i) < r.min) ok = false;
  });
  return ok;
}
function upRender() {
  var c = UPS.cfg,
    h = '';
  c.rows.forEach(function (r, i) {
    h += '<div class="upr"><b>' + esc(r.label) + '</b><div class="uprow">';
    if (r.t === 'x') {
      r.items.forEach(function (z) {
        var hv = Inv.jml(z[0]);
        h += upChip(z[0], '<i class="' + (hv >= z[1] ? '' : 'no') + '">' + fmt(hv) + '/' + z[1] + '</i>');
      });
      h += '</div>';
    } else {
      var tot = upTot(i);
      for (var g = 1; g <= 5; g++) {
        var id = r.pre + '_' + r.code + '_0' + g,
          a = ' data-r="' + i + '" data-g="' + g + '"';
        h +=
          '<div>' +
          upChip(id, '<i>x' + fmt(Inv.jml(id)) + '</i>') +
          '<div class="ups"><button data-a="m"' +
          a +
          '>-</button><b>' +
          UPS.sel[i][g] +
          '</b><button data-a="p"' +
          a +
          '>+</button></div></div>';
      }
      h +=
        '</div><div class="upn">' +
        (r.info ? r.info(tot) : 'Nilai ' + tot + ' / ' + r.min) +
        '<button class="ivb alt" data-a="auto" data-r="' +
        i +
        '">Otomatis</button>' +
        (r.mx ? '<button class="ivb alt" data-a="max" data-r="' + i + '">Maks</button>' : '') +
        '</div>';
      if (tot > r.max || (!r.mx && tot > r.min))
        h +=
          '<div class="upw">Kelebihan ' +
          fmt(tot - (r.mx ? r.max : r.min)) +
          (r.mx ? ' EXP hilang (batas level)' : ' tidak disimpan') +
          '</div>';
    }
    h += '</div>';
  });
  $('#upT').textContent = c.title;
  $('#upB').innerHTML = h;
  $('#upCoin').innerHTML = c.coin
    ? '<span class="' +
      (DATA.credit >= c.coin ? '' : 'no') +
      '">Coin ' +
      fmt(c.coin) +
      '</span> (dimiliki ' +
      fmt(DATA.credit) +
      ')'
    : 'Tanpa Coin';
  $('#upYes').textContent = c.ok;
  $('#upYes').disabled = !upOk();
}
function openUp(c) {
  UPS = {
    cfg: c,
    sel: c.rows.map(function () {
      return [0, 0, 0, 0, 0, 0];
    }),
  };
  upRender();
  $('#upOv').classList.add('on');
}
function upClose() {
  $('#upOv').classList.remove('on');
  UPS = null;
}
function pasangJendelaUpgrade() {
  $('#upNo').addEventListener('click', upClose);
  $('#upOv').addEventListener('click', function (e) {
    if (e.target === this) {
      upClose();
      return;
    }
    var b = e.target.closest && e.target.closest('button[data-a]');
    if (!b || !UPS) return;
    var a = b.getAttribute('data-a'),
      i = Number(b.getAttribute('data-r')),
      g = Number(b.getAttribute('data-g')),
      r = UPS.cfg.rows[i],
      s = UPS.sel[i];
    if (a === 'm') {
      if (s[g] > 0) s[g]--;
    } else if (a === 'p') {
      if (s[g] < Inv.jml(r.pre + '_' + r.code + '_0' + g) && upTot(i) < r.max) s[g]++;
    } else if (a === 'auto') UPS.sel[i] = upAuto(r.autoT, true, upOwn(r), r.unit);
    else if (a === 'max') UPS.sel[i] = upAuto(r.max, false, upOwn(r), r.unit);
    upRender();
  });
  $('#upYes').addEventListener('click', function () {
    if (!UPS || !upOk()) return;
    var c = UPS.cfg,
      tot = 0;
    c.rows.forEach(function (r, i) {
      if (r.t === 'x')
        r.items.forEach(function (z) {
          Inv.kurangi(z[0], z[1]);
        });
      else {
        tot = upTot(i);
        for (var g = 1; g <= 5; g++) Inv.kurangi(r.pre + '_' + r.code + '_0' + g, UPS.sel[i][g]);
      }
    });
    DATA.credit -= c.coin;
    c.done(tot);
    saveGame();
    updRes();
    upClose();
    ndRefresh();
    toast(c.msg);
  });
}

export { openUp, pasangJendelaUpgrade, vrow, xrow };
