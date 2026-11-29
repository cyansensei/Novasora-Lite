/** Pembantu DOM & teks: $, fmt (angka), esc (aman untuk innerHTML). */
function $(s) {
  return document.querySelector(s);
}
function fmt(n) {
  return n.toLocaleString('en-US');
}
/* ===================== SHOP ===================== */

function esc(t) {
  return String(t).replace(/[&<>"]/g, function (ch) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch];
  });
}

export { $, esc, fmt };
