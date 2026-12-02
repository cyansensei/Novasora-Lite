/** Tab Talent: Unique Weapon dan Star. */
import { IV_MAP, IV_V } from '../../data/item.js';
import { STAR_CAP, STAR_COST, WP_BONUS, W_MAX } from '../../data/upgrade.js';
import { ndRefresh } from './detail.js';
import { openUp } from './jendela-upgrade.js';
import { $, esc, fmt } from '../../inti/dom.js';
import { DATA, saveGame } from '../../inti/simpanan.js';
import { Inv } from '../../sistem/inventory.js';
import { Char } from '../../sistem/karakter.js';
import { talTxt } from '../../sistem/skill.js';
import { wBonusOf, wCap, wCapMsg, wExp, wNeed, wRem, wSim } from '../../sistem/weapon.js';
import { ivIcon } from '../../ui/ikon.js';
import { askConfirm } from '../../ui/konfirmasi.js';
import { updRes } from '../../ui/profil.js';
import { toast } from '../../ui/toast.js';

var ndTalCur = 0;
function ndTalent(i) {
  ndTalCur = i;
  $('#ndTc').innerHTML = '&#10022;';
  $('#ndTn').textContent = 'Star ' + (i + 1) + ' - ' + Char.dataAktif().tl[i].n;
  $('#ndTd').textContent = talTxt(i, Char.aktif());
  Array.prototype.forEach.call($('#ndNodes').children, function (b, j) {
    b.classList.toggle('on', j === i);
  });
  ndStarBtn();
}
var ndWPend = [0, 0, 0, 0, 0, 0];
function ndWPendT() {
  var t = 0;
  for (var g = 2; g <= 5; g++) t += ndWPend[g] * IV_V[g - 1];
  return t;
}
function ndWPrev() {
  var p = Char.prog(Char.aktif()),
    un = p.uniqueWeaponUnlocked,
    w = p.uniqueWeaponLevel,
    cap = wCap(Char.aktif()),
    mx = un && w >= cap,
    t = un ? ndWPendT() : 0,
    ex = wExp(Char.aktif());
  var s = un ? wSim(t, Char.aktif()) : { l: 0, e: 0, coin: 0 },
    up = un && s.l > w,
    lost = un ? Math.max(0, t - wRem(Char.aktif())) : 0,
    real = 0,
    ghost = 0,
    txt;
  if (!un) {
    txt = 'Belum terbuka - butuh 1 Talent Insignia';
  } else if (mx) {
    txt = cap >= W_MAX ? 'Level maksimum' : 'Batas Lv. ' + cap + ' - buka Star ' + (p.uniqueWeaponStars + 1);
    real = 100;
  } else if (!t) {
    txt = ex + ' / ' + wNeed(w);
    real = (ex / wNeed(w)) * 100;
  } else if (s.l >= cap) {
    txt = 'Mencapai batas Lv. ' + cap + ' (+' + fmt(t) + ')';
    ghost = 100;
  } else if (up) {
    txt = s.e + ' / ' + wNeed(s.l) + ' (+' + fmt(t) + ')';
    ghost = (s.e / wNeed(s.l)) * 100;
  } else {
    txt = ex + ' > ' + s.e + ' / ' + wNeed(w);
    real = (ex / wNeed(w)) * 100;
    ghost = (s.e / wNeed(w)) * 100;
  }
  $('#ndWLv').textContent = un ? 'Lv. ' + w : 'Terkunci';
  $('#ndWLvG').textContent = up ? ' > ' + s.l : '';
  $('#ndWXpT').textContent = txt;
  $('#ndWXpB').style.width = real + '%';
  $('#ndWXpG').style.width = ghost + '%';
  $('#ndWpUp').textContent = !un ? 'Buka' : w >= W_MAX ? 'Maks' : 'Upgrade';
  $('#ndWItT').textContent =
    'Talent Prism' +
    (t ? ' \u00b7 Nilai +' + fmt(t) : '') +
    (s.coin ? ' \u00b7 Coin ' + fmt(s.coin) : '') +
    (lost ? ' (kelebihan ' + fmt(lost) + ' hilang)' : '');
}
function ndWBonusUI() {
  var un = Char.prog(Char.aktif()).uniqueWeaponUnlocked,
    u = Char.dataAktif().def.unit,
    sl = un ? wSim(ndWPendT(), Char.aktif()).l : 0,
    wl = Char.prog(Char.aktif()).uniqueWeaponLevel;
  $('#ndWst').innerHTML =
    '<div class="wsh">Bonus Stat</div>' +
    WP_BONUS.map(function (r) {
      return (
        '<div class="wsr"><span>' +
        Char.dataAktif().st[r.i][0] +
        '</span><b>' +
        (un
          ? '+' +
            wBonusOf(r, Char.aktif()) +
            u[r.i] +
            (sl > wl
              ? '<span class="pvg"> &gt; +' + Math.round((r.base + (sl - 1) * r.g) * 100) / 100 + u[r.i] + '</span>'
              : '')
          : '-') +
        '</b><small>+' +
        r.g +
        u[r.i] +
        ' / Lv</small></div>'
      );
    }).join('');
}
function ndStarBtn() {
  var p = Char.prog(Char.aktif()),
    b = $('#ndStarBtn'),
    i = ndTalCur,
    n = p.uniqueWeaponStars,
    ts = $('#ndTs');
  ts.textContent = !p.uniqueWeaponUnlocked
    ? 'Terkunci \u00b7 buka ' + Char.senjata() + ' dulu'
    : i < n
      ? 'Terbuka \u00b7 batas Lv. ' + STAR_CAP[i]
      : 'Terkunci \u00b7 membuka batas Lv. ' + STAR_CAP[i];
  ts.className = 'sochip' + (p.uniqueWeaponUnlocked && i < n ? ' ok' : '');
  if (!p.uniqueWeaponUnlocked || i < n) {
    b.hidden = true;
    return;
  }
  b.hidden = false;
  b.disabled = i > n;
  b.textContent =
    i > n ? 'Buka Star ' + (n + 1) + ' dulu' : 'Buka Star ' + (i + 1) + ' \u00b7 ' + STAR_COST[i] + ' Insignia';
}
function ndWItems() {
  var h = '';
  for (var g = 2; g <= 5; g++) {
    var id = 'UNI_TALENT_0' + g,
      own = Inv.jml(id),
      n = ndWPend[g],
      it = IV_MAP[id];
    h +=
      '<button class="ndi g' +
      g +
      (own - n <= 0 ? ' zero' : '') +
      (n ? ' sel' : '') +
      '" data-g="' +
      g +
      '" aria-label="' +
      esc(it.name) +
      '">' +
      ivIcon(it.ic) +
      '<small>+' +
      fmt(IV_V[g - 1]) +
      '</small><b class="ivq">' +
      fmt(own - n) +
      '</b>' +
      (n ? '<u class="ndn">+' + n + '</u><span class="ndm" data-m="1">-</span>' : '') +
      '</button>';
  }
  $('#ndWIt').innerHTML = h;
}
function wpClose() {
  $('#wpOv').classList.remove('on');
  ndWPend = [0, 0, 0, 0, 0, 0];
  ndRefresh();
}
function kosongkanPrism() {
  ndWPend = [0, 0, 0, 0, 0, 0];
}
function pasangTalent() {
  $('#ndNodes').innerHTML = Char.dataAktif().tl.map(function (x, i) {
    return (
      '<button class="nd2n' +
      (i < 2 ? ' l' : '') +
      '" data-i="' +
      i +
      '" style="top:' +
      (330 - i * 156) +
      'px">Star ' +
      (i + 1) +
      '<small>' +
      x.n +
      '</small><small>Batas Lv. ' +
      STAR_CAP[i] +
      '</small></button>'
    );
  }).join('');
  Array.prototype.forEach.call($('#ndNodes').children, function (b) {
    b.addEventListener('click', function () {
      ndTalent(Number(b.getAttribute('data-i')));
      $('#stOv').classList.add('on');
    });
  });
  $('#stNo').addEventListener('click', function () {
    $('#stOv').classList.remove('on');
  });
  $('#stOv').addEventListener('click', function (e) {
    if (e.target === this) this.classList.remove('on');
  });
  $('#ndStarBtn').addEventListener('click', function () {
    var p = Char.prog(Char.aktif()),
      i = ndTalCur;
    if (i !== p.uniqueWeaponStars) return;
    openUp({
      title: 'Buka Star ' + (i + 1) + ': ' + Char.dataAktif().tl[i].n,
      rows: [{ t: 'x', label: 'Talent Insignia', items: [['UNI_TALENT_UNLOCK', STAR_COST[i]]] }],
      coin: 0,
      ok: 'Buka',
      msg: 'Star ' + (i + 1) + ' terbuka (batas Lv. ' + STAR_CAP[i] + ')',
      done: function () {
        p.uniqueWeaponStars = i + 1;
      },
    });
  });
  $('#ndWIt').addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('[data-m]'),
      b = e.target.closest && e.target.closest('button[data-g]');
    if (!b) return;
    var g = Number(b.getAttribute('data-g')),
      p = Char.prog(Char.aktif()),
      own = Inv.jml('UNI_TALENT_0' + g);
    if (m) {
      if (ndWPend[g] > 0) ndWPend[g]--;
    } else if (!p.uniqueWeaponUnlocked) {
      toast('Buka ' + Char.senjata() + ' dulu (butuh Talent Insignia)');
      return;
    } else if (p.uniqueWeaponLevel >= wCap(Char.aktif())) {
      toast(wCapMsg(Char.aktif()));
      return;
    } else if (ndWPend[g] >= own) {
      toast('Item habis');
      return;
    } else if (ndWPendT() >= wRem(Char.aktif())) {
      toast('Sudah cukup untuk mencapai batas level');
      return;
    } else ndWPend[g]++;
    ndRefresh();
  });
  $('#ndWItR').addEventListener('click', function () {
    ndWPend = [0, 0, 0, 0, 0, 0];
    ndRefresh();
  });
  $('#ndWpUp').addEventListener('click', function () {
    var p = Char.prog(Char.aktif()),
      w = p.uniqueWeaponLevel;
    if (!p.uniqueWeaponUnlocked) {
      openUp({
        title: 'Buka Unique Weapon: ' + Char.senjata(),
        rows: [{ t: 'x', label: 'Talent Insignia', items: [['UNI_TALENT_UNLOCK', 1]] }],
        coin: 0,
        ok: 'Buka',
        msg: Char.senjata() + ' terbuka (Star 1)',
        done: function () {
          p.uniqueWeaponUnlocked = true;
          p.uniqueWeaponLevel = 1;
          p.uniqueWeaponExp = 0;
          p.uniqueWeaponStars = 1;
          ndWPend = [0, 0, 0, 0, 0, 0];
        },
      });
      return;
    }
    if (w >= wCap(Char.aktif())) {
      toast(wCapMsg(Char.aktif()));
      return;
    }
    ndWPend = [0, 0, 0, 0, 0, 0];
    ndRefresh();
    $('#wpOv').classList.add('on');
  });
  $('#wpNo').addEventListener('click', wpClose);
  $('#wpOv').addEventListener('click', function (e) {
    if (e.target === this) wpClose();
  });
  $('#wpOk').addEventListener('click', function () {
    var p = Char.prog(Char.aktif()),
      w = p.uniqueWeaponLevel;
    if (w >= wCap(Char.aktif())) {
      toast(wCapMsg(Char.aktif()));
      return;
    }
    var t = ndWPendT();
    if (!t) {
      toast('Pilih item dulu');
      return;
    }
    var s = wSim(t, Char.aktif()),
      lost = Math.max(0, t - wRem(Char.aktif()));
    if (s.coin > DATA.credit) {
      toast('Coin tidak cukup (butuh ' + fmt(s.coin) + ')');
      return;
    }
    function apply() {
      for (var g = 2; g <= 5; g++) Inv.kurangi('UNI_TALENT_0' + g, ndWPend[g]);
      DATA.credit -= s.coin;
      p.uniqueWeaponLevel = s.l;
      p.uniqueWeaponExp = s.e;
      ndWPend = [0, 0, 0, 0, 0, 0];
      saveGame();
      updRes();
      $('#wpOv').classList.remove('on');
      ndRefresh();
      toast(
        s.l > w
          ? Char.senjata() + ' naik ke Lv ' +
              s.l +
              (s.l >= wCap(Char.aktif()) && wCap(Char.aktif()) < W_MAX ? ' (batas level, buka Star berikutnya)' : '')
          : 'Nilai Prism tersimpan',
      );
    }
    if (lost)
      askConfirm(
        {
          title: 'Kelebihan nilai',
          text: 'Nilai Prism berlebih ' + fmt(lost) + ' akan hilang karena batas level. Lanjut?',
          ok: 'Upgrade',
        },
        apply,
      );
    else apply();
  });
}

export { kosongkanPrism, ndStarBtn, ndTalent, ndWBonusUI, ndWItems, ndWPrev, pasangTalent };
