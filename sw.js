/* Service worker: jaringan dulu (selalu dapat versi terbaru), cache sebagai cadangan offline. */
var CACHE = 'novasora-3a1d202889';
var FILES = [
  './',
  './index.html',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable.png',
  './assets/img/equipment/eq_adept_staff.webp',
  './assets/img/equipment/eq_apprentice_staff.webp',
  './assets/img/equipment/eq_copper_ring.webp',
  './assets/img/equipment/eq_hunters_bow.webp',
  './assets/img/equipment/eq_iron_armor.webp',
  './assets/img/equipment/eq_iron_sword.webp',
  './assets/img/equipment/eq_leather_armor.webp',
  './assets/img/equipment/eq_mana_pendant.webp',
  './assets/img/equipment/eq_reinforced_shield.webp',
  './assets/img/equipment/eq_rusty_sword.webp',
  './assets/img/equipment/eq_silver_ring.webp',
  './assets/img/equipment/eq_simple_pendant.webp',
  './assets/img/equipment/eq_wooden_bow.webp',
  './assets/img/equipment/eq_wooden_shield.webp',
  './assets/img/fx/sprite.webp',
  './assets/img/items/enh_1.png',
  './assets/img/items/enh_2.png',
  './assets/img/items/enh_3.png',
  './assets/img/items/enh_4.png',
  './assets/img/ui/i-bag.webp',
  './assets/img/ui/i-bolt.webp',
  './assets/img/ui/i-challenge.webp',
  './assets/img/ui/i-char.webp',
  './assets/img/ui/i-credit.webp',
  './assets/img/ui/i-gem.webp',
  './assets/img/ui/i-shop.webp',
  './assets/img/ui/i-task.webp',
  './assets/img/ui/i-tm-acc.webp',
  './assets/img/ui/i-tm-help.webp',
  './assets/img/ui/i-tm-opt.webp',
  './assets/img/ui/i-tm-setup.webp',
  './assets/img/ui/i-trophy.webp',
  './assets/img/ui/ikon-besar.webp',
  './assets/img/ui/orb-skill.webp',
  './assets/img/ui/orb-tall.webp',
  './assets/img/ui/tombol-play.webp',
  './css/00-reset.css',
  './css/01-dasar.css',
  './css/02-lobi-atas.css',
  './css/03-popup-menu.css',
  './css/04-shop.css',
  './css/05-halaman-task.css',
  './css/07-task-lanjutan.css',
  './css/08-lobi-bawah.css',
  './css/09-popup-konfirmasi.css',
  './css/10-surat.css',
  './css/11-shop-lembut.css',
  './css/12-task-char-lembut.css',
  './css/13-setup.css',
  './css/14-detail-karakter.css',
  './css/15-formasi.css',
  './css/16-layar-adaptif.css',
  './css/17-inventory.css',
  './css/18-equipment.css',
  './css/19-equipment-karakter.css',
  './css/20-dialog-inventory.css',
  './css/21-talent.css',
  './css/22-skill-karakter.css',
  './css/23-formasi-equipment.css',
  './css/24-gameplay.css',
  './game/css/gameplay.css',
  './game/cyan.html',
  './game/js/aksi.js',
  './game/js/data/dunia/index.js',
  './game/js/data/dunia/senja.js',
  './game/js/dunia.js',
  './game/js/fisika.js',
  './game/js/input.js',
  './game/js/inti.js',
  './game/js/jeda.js',
  './game/js/kamera.js',
  './game/js/keadaan.js',
  './game/js/layar.js',
  './game/js/main.js',
  './game/js/pemain.js',
  './game/js/peta.js',
  './game/js/status-karakter.js',
  './game/js/tim.js',
  './game/js/turret.js',
  './js/data/awal.js',
  './js/data/cyan.js',
  './js/data/elysia.js',
  './js/data/equipment.js',
  './js/data/garrick.js',
  './js/data/halaman.js',
  './js/data/ikon-nia.js',
  './js/data/item.js',
  './js/data/karakter.js',
  './js/data/nia.js',
  './js/data/nyra.js',
  './js/data/raven.js',
  './js/data/shop.js',
  './js/data/stat.js',
  './js/data/surat.js',
  './js/data/upgrade.js',
  './js/efek/geser.js',
  './js/efek/ketuk.js',
  './js/efek/layar-penuh.js',
  './js/fitur/daftar-karakter.js',
  './js/fitur/equipment.js',
  './js/fitur/formasi.js',
  './js/fitur/formasi/equipment.js',
  './js/fitur/gameplay.js',
  './js/fitur/hadiah.js',
  './js/fitur/halaman.js',
  './js/fitur/hud-gameplay.js',
  './js/fitur/inventory.js',
  './js/fitur/karakter/detail.js',
  './js/fitur/karakter/equipment.js',
  './js/fitur/karakter/jendela-upgrade.js',
  './js/fitur/karakter/level.js',
  './js/fitur/karakter/skill.js',
  './js/fitur/karakter/talent.js',
  './js/fitur/lobi.js',
  './js/fitur/menu.js',
  './js/fitur/progres.js',
  './js/fitur/shop.js',
  './js/fitur/surat.js',
  './js/fitur/task.js',
  './js/inti/dom.js',
  './js/inti/layar.js',
  './js/inti/simpanan.js',
  './js/inti/transisi.js',
  './js/inti/waktu.js',
  './js/main.js',
  './js/sistem/equipment.js',
  './js/sistem/exp.js',
  './js/sistem/inventory.js',
  './js/sistem/karakter.js',
  './js/sistem/level-karakter.js',
  './js/sistem/reset-waktu.js',
  './js/sistem/skill.js',
  './js/sistem/statistik.js',
  './js/sistem/weapon.js',
  './js/ui/ikon.js',
  './js/ui/konfirmasi.js',
  './js/ui/popup.js',
  './js/ui/profil.js',
  './js/ui/toast.js',
  './manifest.json',
];
/* Pustaka dari CDN. Samakan dengan <script> di game/cyan.html. */
var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js';
self.addEventListener('install', function (e) {
  e.waitUntil(
    caches
      .open(CACHE)
      .then(function (c) {
        return c.addAll(FILES).then(function () {
          /* CDN gagal tidak boleh membatalkan instal */
          return c.add(THREE_URL).catch(function () {});
        });
      })
      .then(function () {
        return self.skipWaiting();
      }),
  );
});
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches
      .keys()
      .then(function (ks) {
        return Promise.all(
          ks
            .filter(function (k) {
              return k !== CACHE;
            })
            .map(function (k) {
              return caches.delete(k);
            }),
        );
      })
      .then(function () {
        return self.clients.claim();
      }),
  );
});
function simpan(kunci, r) {
  if (r.ok) {
    var cp = r.clone();
    caches.open(CACHE).then(function (c) {
      c.put(kunci, cp);
    });
  }
  return r;
}
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  /* THREE: versinya tetap, jadi ambil dari cache dulu */
  if (e.request.url === THREE_URL) {
    e.respondWith(
      caches.match(THREE_URL, { ignoreVary: true }).then(function (m) {
        return (
          m ||
          fetch(THREE_URL).then(function (r) {
            return simpan(THREE_URL, r);
          })
        );
      }),
    );
    return;
  }
  if (e.request.url.indexOf(self.location.origin) !== 0) return;
  e.respondWith(
    fetch(e.request)
      .then(function (r) {
        return simpan(e.request, r);
      })
      .catch(function () {
        var halaman = e.request.mode === 'navigate';
        return caches.match(e.request, { ignoreSearch: halaman }).then(function (m) {
          if (m) return m;
          /* index.html hanya pengganti untuk halaman, bukan gambar atau skrip */
          return halaman ? caches.match('./index.html') : Response.error();
        });
      }),
  );
});
