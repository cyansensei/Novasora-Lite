# Novasora Lite

UI lobi game RPG berbasis web (HTML, CSS, JavaScript murni, tanpa framework dan tanpa proses build). Bisa dimainkan di browser HP dan dipasang sebagai aplikasi (PWA).

**Main sekarang:** https://cyansensei.github.io/Novasora-Lite/

## Isi game

Lobi dengan menu Inventory, Craft, Equipment, Skill, Char, Formation, Shop, Task, Daily Reward, Notice, dan Social. Tampilan dirancang landscape (1280×576) dan menyesuaikan layar otomatis.

Progres tersimpan di `localStorage` browser (kunci `rpg_game`), jadi terikat pada alamat tempat game dibuka.

Tombol Play di Formation membuka `game/cyan.html` di dalam halaman lobi (`js/fitur/gameplay.js`), supaya layar penuh tidak lepas. Layar loading menunggu pesan `siap` dari game. Halaman itu membaca simpanan yang sama lewat `js/fitur/hud-gameplay.js`: karakter di piringan 2 menjadi karakter awal, piringan 1 dan 3 tampil sebagai tombol tim. Stat total dihitung di satu tempat (`statKarakter` di `js/sistem/statistik.js`). Daftar karakter yang bisa dipasang ada di `js/data/karakter.js`.

## Struktur folder

```
index.html            halaman utama (susunan semua layar)
manifest.json         data instal aplikasi (PWA)
sw.js                 service worker (cadangan offline)
alat/
  perbarui-sw.py      memperbarui daftar file & versi cache di sw.js
css/                  gaya tampilan, dimuat berurutan menurut nomor
js/
  main.js             titik masuk: memasang semua modul
  data/               isi game: item, equipment, karakter, toko, surat, biaya upgrade
  sistem/             aturan game: inventory, equipment, EXP, level, skill, weapon
  fitur/              satu file per layar atau popup
    karakter/         tab-tab di detail karakter
  ui/                 bagian tampilan yang dipakai bersama: popup, toast, konfirmasi
  inti/               fondasi: simpanan, ukuran layar, transisi, tanggal
  efek/               efek ketuk, geser daftar, layar penuh
game/
  cyan.html           kerangka HTML gameplay (HUD dan kanvas)
  css/gameplay.css    gaya gameplay
  js/                 logika gameplay (modul ES; THREE dari CDN)
    data/dunia/       data tiap world (ukuran, rintangan, warna); world aktif dipilih di index.js
    main.js           titik masuk dan putaran frame
    inti.js, layar.js, keadaan.js     renderer, ukuran layar, nilai bersama
    dunia.js, pemain.js, tim.js       isi arena
    input.js, kamera.js, jeda.js      kendali, kamera, menu jeda
    aksi.js, fisika.js, peta.js       serang/dash/lompat, tabrakan, peta
    turret.js                         turret di tengah: serangan area, HP, muncul lagi
    status-karakter.js                catatan tempur per karakter (HP, MP, energi, cooldown)
assets/
  icons/              ikon aplikasi
  img/
    ui/               ikon menu dan tombol
    equipment/        ikon equipment
    items/            ikon batu enhancement
    fx/               sprite efek
```

## Aturan penempatan kode

| Folder | Boleh berisi | Jangan berisi |
|--------|--------------|---------------|
| `data/` | angka, teks, daftar | akses DOM, perubahan progres |
| `sistem/` | perhitungan dan aturan | akses DOM, tampilan |
| `fitur/` | tampilan layar dan reaksi tombol | tabel data yang panjang |

`data/` dan `sistem/` tidak mengimpor apa pun dari `fitur/` atau `ui/`. Dengan begitu aturan game bisa diubah dan diuji tanpa menyentuh tampilan.

## Cara kerja modul

- Setiap file adalah modul ES: pakai `import` dan `export`, tidak ada variabel global baru.
- Modul layar punya fungsi `pasangX()` untuk memasang tombol dan membuat elemen. Fungsi itu dipanggil sekali dari `main.js`; **urutannya berpengaruh**.
- Variabel yang diimpor tidak bisa diisi ulang dari modul lain. Buat fungsi di modul pemiliknya (contoh: `animasikanHalaman()` di `fitur/halaman.js`).
- Jangan menjalankan fungsi dari modul `fitur/` di luar fungsi (di tingkat atas file), karena beberapa modul layar saling mengimpor.

## Arsitektur data

Progres pemain ada di `DATA` (`js/inti/simpanan.js`). Tiga bagian di antaranya diakses lewat objek "satu pintu":

| Objek | File | Mengurus |
|-------|------|----------|
| `Inv` | `js/sistem/inventory.js` | stok item (`DATA.inv`) |
| `Eq`  | `js/sistem/equipment.js` | equipment dan slotnya (`DATA.eq`, `DATA.eqSlots`) |
| `Char` | `js/sistem/karakter.js` | progres karakter, daftar karakter, form tim (`DATA.prog`, `DATA.chars`, `DATA.formSel`) |

Migrasi data lama dilakukan di `muatSimpanan()`. Kalau menambah kunci baru ke simpanan, beri nilai awalnya di `js/data/awal.js`.

## Data karakter

Satu karakter satu file di `js/data/` (`nia.js`, `cyan.js`, `raven.js`, `nyra.js`, `garrick.js`, `elysia.js`). Daftarnya ada di `js/data/karakter.js`, beserta cara mengedit. Susunan stat bersama ada di `js/data/stat.js`. Nama file mengikuti nama tampilan, tetapi `id` lama (`vex`, `rakha`, `lyra`, `bram`, `selene`) tetap dipakai di simpanan.

## Stat di gameplay

- SPD: 100 = standar, tidak naik saat level karakter naik.
- ATK SPD: 100 = 1 basic attack per detik (ayunan ke-3 1,4 detik), tanpa batas.
- Crit Rate, Crit DMG, Lifesteal dalam persen (Crit DMG 55 = damage x 1,55; Lifesteal 50 = pulih 50% dari damage yang masuk).
- HP Regen dan MP Regen: poin per detik, termasuk anggota yang tidak aktif; yang tumbang tidak pulih. Pemulihan berhenti saat penuh.
- Belum dipakai: MP (pemakaian), Cooldown Reduction, Healing.

## Menambah layar baru

1. Tambahkan elemen layarnya di `index.html`.
2. Buat `js/fitur/nama-layar.js` berisi fungsi `pasangNamaLayar()`, lalu `export`.
3. Impor dan panggil fungsi itu di `js/main.js`.
4. Tambahkan gayanya di file CSS baru bernomor berikutnya, lalu daftarkan di `index.html`.
5. Jalankan `python3 alat/perbarui-sw.py`.

## Menjalankan di komputer

Buka lewat server lokal. Klik dua kali `index.html` tidak bisa (browser memblokir modul dari `file://`):

```
python3 -m http.server 8000
```

lalu buka `http://localhost:8000`.

## Setelah mengubah game

```
python3 alat/perbarui-sw.py    # wajib: daftar file offline & versi cache
npx eslint js                  # cari salah ketik nama dan import
npx prettier --write js css    # rapikan format
```

Dua perintah terakhir butuh Node.js.

## Aturan setiap update

Supaya perubahan berikutnya tidak bentrok atau berantakan:

**Sebelum mengubah**
- Mulai dari commit terbaru (`git pull`). Cek branch lain, karena `main` bisa tertinggal.
- Satu pekerjaan satu branch. Jangan dua orang atau dua sesi mengubah branch yang sama bersamaan.

**Saat mengubah**
- Angka dan teks karakter hanya di file karakternya (`js/data/`). Jangan menulis pengecualian per karakter (`id === '...'`) di `fitur/` atau `sistem/`.
- Stat total hanya dihitung di `statKarakter` (`js/sistem/statistik.js`).
- Jangan mengganti `id` karakter, `id` item, atau kunci simpanan tanpa migrasi di `muatSimpanan()`.
- Stat baru harus ditambahkan ke ketiga daftar di `js/data/stat.js` dan ke semua file karakter.
- Jangan mengubah urutan file CSS.

**Sesudah mengubah**
1. Jalankan `node alat/cek-data.mjs`, lalu `python3 alat/perbarui-sw.py`. Kalau `sw.js` bentrok saat merge, jangan diedit manual; jalankan ulang skrip ini.
2. Coba halaman Char, detail karakter, Formation, dan Play. Pastikan konsol tanpa error.
3. Perbarui README kalau struktur folder atau aturan berubah.
4. Satu commit untuk satu hal, diawali jenisnya (`Data:`, `UI:`, `Gameplay:`, `Rapikan:`, `Dokumen:`).

## Utang yang masih ada

- Pustaka THREE diambil dari CDN. `sw.js` menyimpannya untuk offline; kalau versinya diganti di `game/cyan.html`, ganti juga `THREE_URL` di `sw.js`.
- `index.html` masih memuat semua layar dalam satu file.
- Beberapa file CSS menimpa gaya dari file sebelumnya (`...-lembut`, `...-lanjutan`, `16-layar-adaptif`), jadi urutannya tidak boleh diubah.
- Nama variabel lama masih banyak yang singkat (`pg`, `nd`, `iv`).
- Belum ada tes otomatis.
