/** Halaman Surat. */
import { SURAT_AWAL } from '../data/surat.js';
import { queueReward } from './hadiah.js';
import { $, fmt } from '../inti/dom.js';
import { DATA } from '../inti/simpanan.js';
import { closeAll, pMail } from '../ui/popup.js';
import { toast } from '../ui/toast.js';

var MAILS = SURAT_AWAL;
var selMail = null;
function unreadCount() {
  return MAILS.filter(function (m) {
    return !m.read;
  }).length;
}
function renderMail() {
  var body = $('#mBody');
  body.innerHTML = '';
  $('#mCount').textContent = MAILS.length ? 'Belum dibaca: ' + unreadCount() + ' / ' + MAILS.length : '';
  $('#mDel').style.display = MAILS.length ? '' : 'none';
  if (!MAILS.length) {
    body.innerHTML = '<div class="empty">Tidak ada surat</div>';
    return;
  }
  if (
    !MAILS.some(function (m) {
      return m.id === selMail;
    })
  )
    selMail = MAILS[0].id;
  MAILS.forEach(function (m) {
    if (m.id === selMail) m.read = true;
  });
  $('#mCount').textContent = 'Belum dibaca: ' + unreadCount() + ' / ' + MAILS.length;
  var list = document.createElement('div');
  list.className = 'mlist';
  MAILS.forEach(function (m) {
    var r = document.createElement('button');
    r.className = 'mrow' + (m.id === selMail ? ' sel' : '');
    r.className += m.read ? ' dim' : '';
    r.innerHTML =
      '<span class="mic"><svg viewBox="0 0 64 48"><use href="#i-mail"/></svg></span><span class="mt"><b>' +
      m.title +
      '</b><small>' +
      m.from +
      ' · ' +
      m.time +
      '</small></span>' +
      (m.reward && !m.claimed ? '<em class="mgift">Hadiah</em>' : '') +
      (m.read ? '' : '<i class="un"></i>');
    r.addEventListener('click', function () {
      selMail = m.id;
      m.read = true;
      renderMail();
    });
    list.appendChild(r);
  });
  var cur = MAILS.filter(function (m) {
    return m.id === selMail;
  })[0];
  cur.read = true;
  var det = document.createElement('div');
  det.className = 'mdetail';
  det.innerHTML =
    '<div class="mdhead"><span class="mav"><svg viewBox="0 0 64 48"><use href="#i-mail"/></svg></span><div><h3>' +
    cur.title +
    '</h3><div class="meta">' +
    cur.from +
    ' · ' +
    cur.time +
    '</div></div></div>' +
    '<div class="mdtext"><p>' +
    cur.body +
    '</p></div>' +
    (cur.reward
      ? '<div class="rw' +
        (cur.claimed ? ' done' : '') +
        '"><span class="rwi"><svg><use href="#' +
        (cur.reward.diamond ? 'i-gem' : 'i-credit') +
        '"/></svg></span><span class="rwt"><small>' +
        (cur.claimed ? 'Hadiah sudah diklaim' : 'Hadiah terlampir') +
        '</small><b>' +
        cur.reward.label +
        '</b></span><button class="btn" id="mClaim"' +
        (cur.claimed ? ' disabled' : '') +
        '>' +
        (cur.claimed ? 'Diklaim' : 'Klaim') +
        '</button></div>'
      : '');
  body.appendChild(list);
  body.appendChild(det);
  var cl = $('#mClaim');
  if (cl)
    cl.addEventListener('click', function () {
      if (cur.claimed) return;
      cur.claimed = true;
      if (cur.reward.diamond) {
        DATA.diamond += cur.reward.diamond;
        $('#vDiamond').textContent = fmt(DATA.diamond);
      }
      if (cur.reward.credit) {
        DATA.credit += cur.reward.credit;
        $('#vCredit').textContent = fmt(DATA.credit);
      }
      queueReward({ c: cur.reward.credit, d: cur.reward.diamond, x: 0 }, 0);
      renderMail();
    });
}
function pasangSurat() {
  $('#bMail').addEventListener('click', function () {
    closeAll();
    renderMail();
    pMail.classList.add('open');
  });
  $('#mDel').addEventListener('click', function () {
    var before = MAILS.length;
    MAILS = MAILS.filter(function (m) {
      return !(m.read && (m.claimed || !m.reward));
    });
    toast(before === MAILS.length ? 'Tidak ada surat yang bisa dihapus' : 'Surat dihapus');
    renderMail();
  });
}

export { pasangSurat };
