/** Bonus stat tetap dari Star 1. Efek bersyarat tidak dihitung.
    persen = % dari stat dasar; tambah = angka langsung; atkBonus = % pengali ATK equipment + Unique Weapon.
    Kunci angka = urutan stat di EQC_KEYS: 0 HP, 2 ATK, 3 DEF, 4 Crit DMG, 5 Crit Rate, 7 ATK SPD, 9 Healing. */
var TALENT_STAT = {
  nia: { persen: { 2: 5 }, atkBonus: 8 },
  vex: { tambah: { 4: 10, 5: 5 } },
  rakha: { persen: { 0: 8, 2: 5 } },
  lyra: { persen: { 7: 6 }, tambah: { 5: 4 } },
  bram: { persen: { 0: 8, 3: 5 } },
  selene: { persen: { 0: 5, 9: 8 } },
};

export { TALENT_STAT };
