/** Cek data karakter. Jalankan: node alat/cek-data.mjs */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/* salin js/data ke folder sementara supaya Node membacanya sebagai modul */
const asal = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'js', 'data');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cek-'));
fs.cpSync(asal, tmp, { recursive: true });
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
const muat = (f) => import(pathToFileURL(path.join(tmp, f)).href);

const salah = [];
try {
  const { KARAKTER } = await muat('karakter.js');
  const { EQC_KEYS, STAT_NAMA, STAT_UNIT } = await muat('stat.js');
  if (STAT_NAMA.length !== EQC_KEYS.length || STAT_UNIT.length !== EQC_KEYS.length)
    salah.push('stat.js: panjang ketiga daftar tidak sama');
  const id = new Set();
  for (const k of KARAKTER) {
    const lapor = (s) => salah.push(k.nama + ': ' + s);
    const d = k.data;
    if (id.has(k.id)) lapor('id ganda ' + k.id);
    id.add(k.id);
    if (!k.warna || !k.elemen || !k.peran) lapor('warna, elemen, atau peran kosong');
    if (!d.def.aff) lapor('aff kosong');
    EQC_KEYS.forEach((s, i) => {
      if (!Number.isFinite(d.def.base[i])) lapor('stat ' + s + ' kosong atau bukan angka');
    });
    if (d.sk.length !== 3) lapor('skill harus 3 (U, 1, 2)');
    d.sk.forEach((s, i) => {
      if (!s.n || !s.t) lapor('nama atau teks skill kosong');
      if (/[{}]/.test(s.t.replace(/\{[dbsr]\d+(\.\d+)?\}/g, ''))) lapor(s.n + ': kode {..} salah tulis');
      if (!(s.max > 1)) lapor(s.n + ': max harus lebih dari 1');
      if (i && ![s.cd, s.mp, s.en].every(Number.isFinite)) lapor(s.n + ': cd, mp, atau en kosong');
    });
    if (d.tl.length !== 3 || d.tl.some((t) => !t.n || !t.t)) lapor('talent harus 3 dan lengkap');
    if (!d.pas.n || !d.pas.t) lapor('pasif kosong');
    for (const grup of ['persen', 'tambah'])
      for (const s of Object.keys((d.bonusStar1 || {})[grup] || {}))
        if (!EQC_KEYS.includes(s)) lapor('bonusStar1: stat tidak dikenal ' + s);
  }
  if (!salah.length) console.log('Data karakter OK: ' + KARAKTER.length + ' karakter');
} catch (e) {
  salah.push('Gagal membaca data: ' + e.message);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
if (salah.length) {
  console.error(salah.join('\n'));
  process.exitCode = 1;
}
