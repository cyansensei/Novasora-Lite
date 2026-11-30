/** Halaman Equipment. */
import { EQ_DEF, EQ_ENH } from '../data/equipment.js';
import { ENH_STONE_EXP } from '../data/item.js';
import { closeChar } from './formasi.js';
import { closePage } from './halaman.js';
import { closeInv } from './inventory.js';
import { closeNia, ndRefresh } from './karakter/detail.js';
import { eqcRender, eqcSel, eqcSlot, eqcSlots } from './karakter/equipment.js';
import { bukaMenu } from './menu.js';
import { closeShop } from './shop.js';
import { $, esc } from '../inti/dom.js';
import { saveGame } from '../inti/simpanan.js';
import { go } from '../inti/transisi.js';
import { Eq, eqStat } from '../sistem/equipment.js';
import { Inv } from '../sistem/inventory.js';
import { IV_SVG, ivIcon } from '../ui/ikon.js';
import { closeAll } from '../ui/popup.js';
import { updRes } from '../ui/profil.js';
import { toast } from '../ui/toast.js';

/* ===== EQUIPMENT: halaman sendiri (kiri: detail, tengah: preview, kanan: daftar per kategori) ===== */

var eqOv = $('#eqOv'),
  eqCat = 'Weapon',
  eqSel = null,
  EQ_CATS = ['Weapon', 'Armor', 'Accessory'],
  EQ_TIC = ['eq', 'badge', 'seal'];
var eqUse = [0, 0, 0, 0];
function eqNeedAt(g, lv, mx) {
  var t = EQ_ENH.need[g];
  return t && lv < mx ? t.exp[lv - 1] : 0;
}
function eqSim(it) {
  var d = EQ_DEF[it.id],
    add = 0,
    lv = it.lv,
    xp = it.xp || 0;
  eqUse.forEach(function (n, i) {
    add += n * ENH_STONE_EXP[i];
  });
  xp += add; /* EXP boleh dicicil: sisa disimpan di equipment */
  while (lv < d.max_level && xp >= eqNeedAt(d.grade, lv, d.max_level)) {
    xp -= eqNeedAt(d.grade, lv, d.max_level);
    lv++;
  }
  if (lv >= d.max_level) xp = 0;
  return { add: add, lv: lv, xp: xp };
}
function eqPick() {
  return Eq.cari(eqSel);
}
function eqRender() {
  var L = Eq.urut().filter(function (e) {
    return EQ_DEF[e.id].category === eqCat;
  });
  if (
    !L.some(function (e) {
      return e.uid === eqSel;
    })
  )
    eqSel = L.length ? L[0].uid : null;
  Array.prototype.forEach.call(eqOv.querySelectorAll('.eqt'), function (b) {
    var i = EQ_CATS.indexOf(b.getAttribute('data-c'));
    b.classList.toggle('on', i === EQ_CATS.indexOf(eqCat));
    if (!b.firstChild)
      b.innerHTML =
        '<svg viewBox="0 0 48 48" fill="#5d86a6" stroke="#33557f" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">' +
        IV_SVG[EQ_TIC[i]] +
        '</svg>';
  });
  $('#eqH').textContent = eqCat;
  $('#eqList').innerHTML = L.map(function (e) {
    var d = EQ_DEF[e.id];
    return (
      '<button class="ivs eqs g' +
      d.grade +
      (e.uid === eqSel ? ' sel' : '') +
      '" data-id="' +
      esc(e.uid) +
      '" aria-label="' +
      esc(d.name) +
      ' Lv ' +
      e.lv +
      '">' +
      ivIcon('eq_' + d.id) +
      '<b class="eqg">G' +
      d.grade +
      '</b><b class="eqv">Lv ' +
      e.lv +
      '</b></button>'
    );
  }).join('');
  var it = eqPick(),
    d = it ? EQ_DEF[it.id] : null;
  $('#eqN').textContent = d ? d.name : '';
  $('#eqT').textContent = d ? d.name : '';
  var g = $('#eqG');
  g.textContent = d ? 'Grade ' + d.grade : '';
  g.className = 'ch g' + (d ? d.grade : 1);
  var sm = d ? eqSim(it) : null,
    nd = d ? eqNeedAt(d.grade, sm.lv, d.max_level) : 0;
  $('#eqLv').textContent = d ? 'Lv ' + it.lv + '/' + d.max_level + (sm.lv > it.lv ? ' → ' + sm.lv : '') : '';
  $('#eqPv').textContent = !d
    ? ''
    : !nd
      ? 'Level maksimum'
      : (sm.add ? '+' + sm.add + ' EXP · ' : 'EXP ') + sm.xp + '/' + nd;
  $('#eqMt').innerHTML = [0, 1, 2, 3]
    .map(function (i) {
      var own = Inv.jml('UNI_ENH_0' + (i + 1)),
        u = eqUse[i];
      return (
        '<button class="eqsl g' +
        (i + 1) +
        (u ? ' on' : '') +
        '" data-i="' +
        i +
        '"' +
        (!d || (!u && (own <= 0 || !nd)) ? ' disabled' : '') +
        ' aria-label="Batu grade ' +
        (i + 1) +
        '">' +
        ivIcon('enh_' + (i + 1)) +
        '<span>' +
        u +
        '/' +
        own +
        '</span>' +
        (u ? '<b class="eqx" data-m="1">−</b>' : '') +
        '</button>'
      );
    })
    .join('');
  $('#eqBar').style.width = d ? (nd ? (sm.xp / nd) * 100 : 100) + '%' : '0';
  $('#eqSt').innerHTML = d
    ? Object.keys(d.base_stats)
        .slice(0, 4)
        .map(function (k) {
          var cu = eqStat(it, k),
            nx = sm.lv > it.lv ? eqStat({ id: it.id, lv: sm.lv }, k) : cu;
          return (
            '<div><span>' +
            esc(k.replace(/_/g, ' ')) +
            '</span><b>' +
            cu +
            (nx !== cu ? '<span class="pvg"> &gt; ' + nx + '</span>' : '') +
            '</b></div>'
          );
        })
        .join('')
    : '';
  $('#eqBig').className = 'ivbig eqbig' + (d ? ' g' + d.grade : '');
  $('#eqBig').innerHTML = d ? ivIcon('eq_' + d.id) : '';
  $('#eqD').className = 'ivdesc eqd' + (d ? ' g' + d.grade : '');
  $('#eqD').innerHTML = d ? '<p>' + esc(d.description) + '</p>' + (d.lore ? '<em>' + esc(d.lore) + '</em>' : '') : '';
  var up = $('#eqUp');
  up.disabled = !d || !sm.add;
  up.textContent = d && it.lv >= d.max_level ? 'MAX' : 'Upgrade';
}
/* terisi = halaman Equipment dibuka lewat pintasan dari panel equipment (halaman Char atau Formation); tombol kembali balik ke sana.
   segar() menyegarkan panel asal, pulang() menutup halaman asal saat tombol beranda ditekan */
var eqPintas = null;
function openEq() {
  eqPintas = null;
  closeAll();
  closeShop();
  closeChar();
  closePage();
  closeInv();
  updRes();
  eqUse = [0, 0, 0, 0];
  eqRender();
  $('#eqList').scrollTop = 0;
  eqOv.classList.add('on');
}
function closeEq() {
  eqOv.classList.remove('on');
}
/* pintasan: ikon equipment di panel -> halaman Equipment, equipment itu otomatis terpilih (halaman asal tetap terbuka di bawahnya) */
function openEqPintas(uid, segar, pulang) {
  var it = Eq.cari(uid),
    d = it && EQ_DEF[it.id];
  if (!d) return;
  eqPintas = { segar: segar, pulang: pulang };
  eqUse = [0, 0, 0, 0];
  eqCat = d.category;
  eqSel = it.uid;
  updRes();
  eqRender();
  eqOv.classList.add('on');
  var l = $('#eqList'),
    b = l.querySelector('.eqs.sel');
  l.scrollTop = b ? Math.max(0, b.offsetTop - (l.clientHeight - b.offsetHeight) / 2) : 0;
}
function openEqFromNia() {
  openEqPintas(
    eqcSel,
    function () {
      ndRefresh();
      eqcSlots();
      if (eqcSlot >= 0) eqcRender();
    },
    closeNia,
  );
}
/* kembali dari pintasan: tutup halaman Equipment saja, panel asal masih terbuka di slot & pilihan yang sama */
function eqKembali() {
  var asal = eqPintas;
  eqPintas = null;
  closeEq();
  asal.segar();
}
function pasangEquipment() {
  $('#eqcDet').addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.eqcic')) go(openEqFromNia);
  });
  Array.prototype.forEach.call(eqOv.querySelectorAll('.eqt'), function (b) {
    b.addEventListener('click', function () {
      eqUse = [0, 0, 0, 0];
      eqCat = b.getAttribute('data-c');
      $('#eqList').scrollTop = 0;
      eqRender();
    });
  });
  $('#eqList').addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.eqs');
    if (!b) return;
    eqSel = b.getAttribute('data-id');
    eqUse = [0, 0, 0, 0];
    eqRender();
  });
  $('#eqMt').addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.eqsl');
    if (!b) return;
    var i = Number(b.getAttribute('data-i')),
      it = eqPick();
    if (!it) return;
    if (e.target.getAttribute && e.target.getAttribute('data-m')) {
      if (eqUse[i] > 0) eqUse[i]--;
    } else if (eqUse[i] < Inv.jml('UNI_ENH_0' + (i + 1)) && eqSim(it).lv < EQ_DEF[it.id].max_level) eqUse[i]++;
    eqRender();
  });
  $('#eqUp').addEventListener('click', function () {
    var it = eqPick();
    if (!it) return;
    var sm = eqSim(it);
    if (!sm.add) {
      toast('Pilih batu enhancement dulu');
      return;
    }
    eqUse.forEach(function (n, i) {
      var k = 'UNI_ENH_0' + (i + 1);
      Inv.kurangiAman(k, n);
    });
    var up = sm.lv > it.lv;
    Eq.setLv(it, sm.lv, sm.xp);
    eqUse = [0, 0, 0, 0];
    saveGame();
    toast(up ? 'Equipment naik ke Lv ' + it.lv : '+' + sm.add + ' EXP tersimpan');
    eqRender();
  });
  $('#qBack').addEventListener('click', function () {
    go(eqPintas ? eqKembali : closeEq);
  });
  $('#qHome').addEventListener('click', function () {
    go(function () {
      if (eqPintas) {
        eqPintas.pulang();
        eqPintas = null;
      }
      closeEq();
      closePage();
    });
  });
  $('#qGear').addEventListener('click', bukaMenu);
}

export { openEq, openEqPintas, pasangEquipment };
