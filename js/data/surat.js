/** Surat bawaan. */
/* --- halaman surat --- */

var SURAT_AWAL = [
  {
    id: 1,
    from: 'Admin',
    title: 'Selamat datang di RPG Lobby!',
    time: 'Hari ini',
    read: false,
    claimed: false,
    body: 'Terima kasih sudah bergabung. Selesaikan task harianmu setiap hari untuk menjaga streak dan mendapatkan hadiah.',
    reward: { label: 'Diamond ×100', diamond: 100 },
  },
  {
    id: 2,
    from: 'Sistem',
    title: 'Hadiah Streak 10 Hari',
    time: 'Kemarin',
    read: false,
    claimed: false,
    body: 'Kamu berhasil mempertahankan streak selama 10 hari berturut-turut. Pertahankan terus!',
    reward: { label: 'Credit ×50,000', credit: 50000 },
  },
  {
    id: 3,
    from: 'Admin',
    title: 'Pembaruan versi 1.0',
    time: '3 hari lalu',
    read: true,
    claimed: true,
    body: 'Tampilan lobi baru sudah tersedia. Terima kasih atas dukunganmu.',
    reward: null,
  },
];

export { SURAT_AWAL };
