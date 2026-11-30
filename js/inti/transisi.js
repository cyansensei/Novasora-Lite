/** Layar loading antar-halaman. */
/* ---- loading antar halaman: layar hitam hanya selama halaman tujuan disiapkan (lama menyesuaikan performa perangkat).
        go(fn): kalau fn mengembalikan Promise, loading menunggu sampai Promise itu selesai. Balasan false = masih sibuk. ---- */

var ldBusy = false;
function ldReady() {
  var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  var work = fonts
    .then(function () {
      return Promise.all(
        Array.prototype.map.call(document.images, function (im) {
          return im.decode ? im.decode().catch(function () {}) : Promise.resolve();
        }),
      );
    })
    .then(function () {
      return new Promise(function (r) {
        requestAnimationFrame(function () {
          requestAnimationFrame(r);
        });
      });
    });
  return Promise.race([
    work,
    new Promise(function (r) {
      setTimeout(r, 4000);
    }),
  ]);
}
function go(fn) {
  var ldEl = document.getElementById('ldr');
  if (ldBusy) return false;
  if (!ldEl) {
    fn();
    return true;
  }
  ldBusy = true;
  ldEl.classList.add('on');
  setTimeout(function () {
    new Promise(function (r) {
      r(fn());
    })
      .catch(function (e) {
        if (window.console) console.error(e);
      })
      .then(ldReady)
      .then(function () {
        ldEl.classList.remove('on');
        setTimeout(function () {
          ldBusy = false;
        }, 120);
      });
  }, 170);
  return true;
}

export { go };
