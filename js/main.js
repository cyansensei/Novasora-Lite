import { pasangGeser } from './efek/geser.js';
import { pasangEfekKetuk } from './efek/ketuk.js';
import { pasangLayarPenuh } from './efek/layar-penuh.js';
import { pasangDaftarKarakter } from './fitur/daftar-karakter.js';
import { pasangEquipment } from './fitur/equipment.js';
import { openChar, pasangFormasi } from './fitur/formasi.js';
import { pasangGameplay } from './fitur/gameplay.js';
import { afterChange, pasangHalaman } from './fitur/halaman.js';
import { pasangInventory } from './fitur/inventory.js';
import { pasangDetail } from './fitur/karakter/detail.js';
import { pasangEquipmentKarakter } from './fitur/karakter/equipment.js';
import { pasangJendelaUpgrade } from './fitur/karakter/jendela-upgrade.js';
import { pasangLevelKarakter } from './fitur/karakter/level.js';
import { pasangSkill } from './fitur/karakter/skill.js';
import { pasangTalent } from './fitur/karakter/talent.js';
import { pasangLobi, syncLobby } from './fitur/lobi.js';
import { pasangMenu, pasangResetProgres } from './fitur/menu.js';
import { pasangProgres } from './fitur/progres.js';
import { pasangShop } from './fitur/shop.js';
import { pasangSurat } from './fitur/surat.js';
import { pasangTask } from './fitur/task.js';
import { pasangLayar } from './inti/layar.js';
import { muatSimpanan } from './inti/simpanan.js';
import { rollover } from './sistem/reset-waktu.js';
import { pasangKonfirmasi } from './ui/konfirmasi.js';
import { pasangPopup } from './ui/popup.js';
import { updRes } from './ui/profil.js';

/* Titik masuk game: memasang semua modul secara berurutan. Urutan penting (listener & pembuatan elemen). */
pasangLayar();
muatSimpanan();
rollover();
pasangKonfirmasi();
pasangPopup();
pasangSurat();
pasangMenu();
pasangFormasi();
pasangGameplay();
pasangShop();
pasangHalaman();
pasangProgres();
pasangTask();
pasangDaftarKarakter();
pasangDetail();
pasangSkill();
pasangTalent();
pasangEquipmentKarakter();
pasangLevelKarakter();
pasangJendelaUpgrade();
pasangLobi();
pasangInventory();
pasangEquipment();
pasangResetProgres();
pasangEfekKetuk();
pasangGeser();
pasangLayarPenuh();

setInterval(function () {
  if (rollover()) {
    afterChange();
  }
}, 60000);
updRes();
syncLobby();
/* gameplay yang dibuka sebagai halaman sendiri kembali lewat #formation: langsung buka Formation beserta tombol Play */
if (location.hash === '#formation') {
  openChar(true);
  window.history.replaceState(null, '', location.pathname + location.search);
}
