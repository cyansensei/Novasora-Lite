/** World "Pulau Senja". Untuk world baru: salin file ini, ubah nilainya, lalu daftarkan di index.js. */

export default {
  radius: 26 /* radius medan lingkaran */,
  mulaiZ: 9 /* titik mulai pemain */,
  /* Rintangan: x, z, lebar, dalam, tinggi, warna */
  rintangan: [
    [5, -4, 3, 3, 2.2, 0x6b7f8c],
    [-6, -7, 2, 5, 1.6, 0x7a6b8c],
    [9, 6, 4, 2, 1.2, 0x8c7a6b],
    [-9, 5, 3, 3, 2.8, 0x6b8c7a],
    [0, -13, 8, 1.5, 1.4, 0x8c6b6b],
    [-15, -2, 2, 2, 1.8, 0x6b7f8c],
    [14, -10, 3, 3, 2.4, 0x7a6b8c],
    [-3, 12, 2.5, 2.5, 1.5, 0x8c7a6b],
    [18, 2, 2, 6, 1.3, 0x6b8c7a],
  ],
  kabut: { warna: 0xc4809a, dekat: 45, jauh: 170 },
  cahaya: { langit: 0xe3d2f2, tanah: 0x3a4a3c, kuat: 0.8, matahari: 0xffcf9a, kuatMatahari: 1.0 },
  /* warna langit [r, g, b] 0-1: cakrawala, tengah, puncak, bawah, dasar, pendar, matahari */
  langit: {
    cakrawala: [1.0, 0.7, 0.48],
    tengah: [0.77, 0.34, 0.56],
    puncak: [0.18, 0.17, 0.4],
    bawah: [0.62, 0.4, 0.62],
    dasar: [0.23, 0.2, 0.44],
    pendar: [1.0, 0.78, 0.5],
    matahari: [1.0, 0.96, 0.85],
  },
  lantai: {
    gradasi: ['#3f6e55', '#325f4a', '#244538', '#1b352d'],
    bercak: ['#5f9a6a', '#4c8560', '#6fae74', '#3a6e55', '#7fbf85'],
  },
  tepi: { cincin: 0x4fd8f0, bawahPulau: 0x2c3b3c, batu: ['#5f7c80', '#6b8a8c', '#52706f', '#7b9a96'] },
  lumut: ['#5fa05a', '#3f7a4c'],
  semak: ['#4f7a4f', '#5d8c55', '#6a9b5c', '#456f4b', '#79a866'],
  bunga: ['#ffc2d6', '#ff9dbd', '#ffe08a', '#ffffff'],
  rumput: ['#ffffff', '#eaffdd', '#d8f5cf', '#f4ffd2', '#c9ecc4'],
  kerikil: ['#7b8a8c', '#6b7a78', '#8d9a9c', '#5f6e6a', '#9a9484', '#74806f', '#a3aaa6'],
};
