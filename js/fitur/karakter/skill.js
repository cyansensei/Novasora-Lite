/** Tab Skill dan popup skill. */
import { IV_MAP, IV_V } from '../../data/item.js';
import { CHDEF, NIA_PAS, NIA_SK } from '../../data/nia.js';
import { UPC } from '../../data/upgrade.js';
import { ndOv } from './detail.js';
import { openUp, vrow, xrow } from './jendela-upgrade.js';
import { $, esc, fmt } from '../../inti/dom.js';
import { DATA } from '../../inti/simpanan.js';
import { Inv } from '../../sistem/inventory.js';
import { Char } from '../../sistem/karakter.js';
import { SK_KEY, ndSkLv, paTxt, skTxt } from '../../sistem/skill.js';
import { ivIcon } from '../../ui/ikon.js';
import { toast } from '../../ui/toast.js';

var ndSkCur = -1;
function ndSkill(i, btn) {
  ndSkCur = i === ndSkCur ? -1 : i;
  var on = ndSkCur >= 0,
    pop = $('#ndSk');
  $('#ndDim').style.display = pop.style.display = on ? 'block' : 'none';
  Array.prototype.forEach.call($('#ndRcl').querySelectorAll('.ndc'), function (b, j) {
    b.classList.toggle('on', j === ndSkCur);
  });
  if (!on || !btn) return;
  $('#ndSkN').innerHTML = NIA_SK[ndSkCur].n + ' <span class="ndlvl">Lv ' + ndSkLv(ndSkCur) + '</span>';
  $('#ndSkT').textContent = skTxt(ndSkCur, ndSkLv(ndSkCur));
  var o = ndOv.getBoundingClientRect(),
    r = btn.getBoundingClientRect(),
    k = o.width / ndOv.offsetWidth;
  var cx = (r.left - o.left) / k + r.width / k / 2,
    ph = pop.offsetHeight,
    pw = pop.offsetWidth;
  var left = Math.max(12, Math.min(cx - pw / 2, 1280 - pw - 12)),
    top = Math.min((r.bottom - o.top) / k + 24, 570 - ph);
  pop.style.left = left + 'px';
  pop.style.top = top + 'px';
  pop.style.setProperty('--ax', cx - left - 8 + 'px');
}
function upSkill(i) {
  var p = Char.prog(),
    k = SK_KEY[i],
    C = i ? UPC.skill : UPC.ult,
    lv = p[k],
    pre = CHDEF.nia.aff;
  if (lv >= C.max) {
    toast('Level sudah maksimum');
    return;
  }
  var r = C.rec[lv - 1];
  openUp({
    title: NIA_SK[i].n + ': Lv ' + lv + ' > Lv ' + (lv + 1),
    rows: [
      xrow(i ? 'Skill Artifact' : 'Ultimate Artifact', pre, i ? 'SKART' : 'ULTART', r),
      xrow(i ? 'Skill Manual' : 'Ultimate Manual', pre, i ? 'SKMAN' : 'ULTMAN', r),
    ],
    coin: C.coin[lv - 1],
    ok: 'Upgrade',
    msg: NIA_SK[i].n + ' naik ke Lv ' + (lv + 1),
    done: function () {
      p[k] = lv + 1;
    },
  });
}
/* ===== TAB SKILL: 4 belah ketupat (Ultimate, Skill 1, Skill 2, Pasif) + panel upgrade; popup konfirmasi tetap dipakai ===== */

var ndSkSel = 0,
  SK_TYPE = ['Ultimate', 'Skill 1', 'Skill 2', 'Pasif'];
function skData(i) {
  var p = Char.prog(),
    pre = CHDEF.nia.aff,
    lv,
    C,
    r,
    items = [],
    core = 0;
  if (i < 3) {
    lv = ndSkLv(i);
    C = i ? UPC.skill : UPC.ult;
    r = C.rec[lv - 1];
    if (r)
      (i ? ['SKART', 'SKMAN'] : ['ULTART', 'ULTMAN']).forEach(function (c) {
        r.forEach(function (z) {
          items.push({ id: pre + '_' + c + '_0' + z[0], need: z[1], tag: /ART$/.test(c) ? 'Artifact' : 'Manual' });
        });
      });
  } else {
    lv = p.passiveLevel;
    C = UPC.pas;
    r = C.rec[lv - 1];
    if (r) {
      r.forEach(function (z) {
        items.push({ id: pre + '_PASART_0' + z[0], need: z[1], tag: 'Artifact' });
      });
      core = C.core[lv - 1];
    }
  }
  return { lv: lv, C: C, items: items, core: core, coin: lv >= C.max ? 0 : C.coin[lv - 1] };
}
function skBox(it, hv, need, tag) {
  return (
    '<span class="upk g' +
    it.g +
    '" data-n="' +
    esc(it.name) +
    '">' +
    ivIcon(it.ic) +
    '<em>' +
    tag +
    '</em><i class="' +
    (hv >= need ? '' : 'no') +
    '">' +
    fmt(hv) +
    '/' +
    fmt(need) +
    '</i></span>'
  );
}
function skRender() {
  var i = ndSkSel | 0,
    d = skData(i),
    mx = d.lv >= d.C.max,
    pre = CHDEF.nia.aff,
    h = '';
  Array.prototype.forEach.call(document.querySelectorAll('#ndOv .skd button'), function (b, j) {
    b.classList.toggle('on', j === i);
    b.querySelector('small').textContent = 'Lv ' + skData(j).lv;
  });
  $('#skName').textContent = i < 3 ? NIA_SK[i].n : NIA_PAS.n;
  $('#skLv').textContent = 'Lv ' + d.lv + (mx ? ' (maks)' : '');
  $('#skType').textContent = SK_TYPE[i];
  $('#skDesc').innerHTML = i < 3 ? skTxt(i, d.lv, true) : paTxt(d.lv, true);
  $('#skStep').textContent = mx ? '' : 'Lv ' + d.lv + ' > Lv ' + (d.lv + 1);
  if (mx) h = '<div class="skmax">Level sudah maksimum</div>';
  else {
    d.items.forEach(function (z) {
      var it = IV_MAP[z.id];
      if (it) h += skBox(it, Inv.jml(z.id), z.need, z.tag);
    });
    if (d.core) {
      var own = 0,
        c1 = IV_MAP[pre + '_PASCORE_01'];
      for (var g = 1; g <= 5; g++) own += Inv.jml(pre + '_PASCORE_0' + g) * IV_V[g - 1];
      if (c1) h += skBox(c1, own, d.core, 'Core');
    }
  }
  $('#skG').innerHTML = h;
  $('#skCoin').innerHTML = mx
    ? '<span>Tanpa biaya</span>'
    : '<span class="' +
      (DATA.credit >= d.coin ? '' : 'no') +
      '">' +
      fmt(d.coin) +
      '</span><span>Dimiliki ' +
      fmt(DATA.credit) +
      '</span>';
  $('#skUp').disabled = mx;
  $('#skUp').textContent = mx ? 'Maks' : 'Upgrade';
}
function pilihSkillPertama() {
  ndSkSel = 0;
}
/* ndSkill(i) bersifat buka/tutup, jadi memilih indeks yang sama menutup popup */
function tutupPopSkill() {
  ndSkCur = 0;
  ndSkill(0);
}
function pasangSkill() {
  $('#ndRcl').innerHTML = NIA_SK.map(function (x, i) {
    return '<div><button class="ndc" data-i="' + i + '">' + x.k + '</button><small>' + 'Lv 1' + '</small></div>';
  }).join('');
  Array.prototype.forEach.call($('#ndRcl').querySelectorAll('.ndc'), function (b) {
    b.addEventListener('click', function () {
      ndSkill(Number(b.getAttribute('data-i')), b);
    });
  });
  $('#ndDim').addEventListener('click', function () {
    ndSkill(ndSkCur);
  });
  $('#ndSkUp').addEventListener('click', function () {
    if (ndSkCur < 0) {
      toast('Pilih skill dulu');
      return;
    }
    upSkill(ndSkCur);
  });
  Array.prototype.forEach.call(document.querySelectorAll('#ndOv .skd button'), function (b) {
    b.addEventListener('click', function () {
      ndSkSel = Number(b.getAttribute('data-i'));
      skRender();
    });
  });
  $('#skG').addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-n]');
    if (t) toast(t.getAttribute('data-n'));
  });
  $('#skUp').addEventListener('click', function () {
    if (ndSkSel < 3) upSkill(ndSkSel);
    else $('#ndPasUp').click();
  });
  $('#ndPasUp').addEventListener('click', function () {
    var p = Char.prog(),
      lv = p.passiveLevel,
      C = UPC.pas,
      pre = CHDEF.nia.aff;
    if (lv >= C.max) {
      toast('Level sudah maksimum');
      return;
    }
    openUp({
      title: 'Aqua Mark: Lv ' + lv + ' > Lv ' + (lv + 1),
      rows: [
        xrow('Passive Artifact', pre, 'PASART', C.rec[lv - 1]),
        vrow('Passive Core', pre, 'PASCORE', C.core[lv - 1]),
      ],
      coin: C.coin[lv - 1],
      ok: 'Upgrade',
      msg: 'Passive naik ke Lv ' + (lv + 1),
      done: function () {
        p.passiveLevel = lv + 1;
      },
    });
  });
}

export { ndSkCur, pasangSkill, pilihSkillPertama, skRender, tutupPopSkill };
