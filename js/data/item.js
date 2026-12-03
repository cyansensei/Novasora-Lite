/** Katalog item inventory. */
/* ===== KATALOG ITEM (rancangan Story 2): Water + Universal di IV_FAMS; elemen lain di IV_ELEMEN ===== */

var ENH_STONE_EXP = [10, 40, 160, 640];
var IV_V = [1, 4, 16, 64, 256],
  ASC_V = [0, 1, 4, 16, 64],
  IV_EXP = [
    0, 100, 400, 1600, 6400,
  ]; /* Ascension Seal: G1 (putih) dihapus; mulai G2 (abu-abu) = 1, x4 tiap grade */ /* G1 dihapus; mulai G2 (abu-abu) = 100, x4 tiap grade */
var IV_TABS = [
  { n: 'Artifact', ic: 'art' },
  { n: 'Manual & Core', ic: 'man' },
  { n: 'Universal', ic: 'exp' },
  { n: 'Equipment', ic: 'eq' },
];
var IV_FAMS = [
  {
    tab: 0,
    pre: 'WAT',
    code: 'SKART',
    ic: 'art',
    fam: 'Skill Artifact',
    aff: 'Water',
    names: ['Ripple Fragment', 'Current Shard', 'Tidal Crystal', 'Deepwater Essence', 'Oceanheart Relic'],
    d: function (g) {
      return 'Bahan upgrade Skill karakter Affinity Water. Dipakai bersama Skill Manual, jumlah tiap Grade harus pas sesuai resep.';
    },
  },
  {
    tab: 0,
    pre: 'WAT',
    code: 'ULTART',
    ic: 'art',
    fam: 'Ultimate Artifact',
    aff: 'Water',
    names: ['Surge Fragment', 'Maelstrom Shard', 'Abyssal Pearl', 'Leviathan Scale', 'Primordial Tide Core'],
    d: function (g) {
      return 'Bahan upgrade Ultimate karakter Affinity Water. Dipakai bersama Ultimate Manual, jumlah tiap Grade harus pas sesuai resep.';
    },
  },
  {
    tab: 0,
    pre: 'WAT',
    code: 'PASART',
    ic: 'art',
    fam: 'Passive Artifact',
    aff: 'Water',
    names: ['Dew Rune', 'Ripple Rune', 'Current Sigil', 'Abyssal Sigil', 'Eternal Tide Relic'],
    d: function (g) {
      return 'Bahan upgrade Passive karakter Affinity Water. Dipakai bersama Passive Core, jumlah tiap Grade harus pas sesuai resep.';
    },
  },
  {
    tab: 1,
    pre: 'WAT',
    code: 'SKMAN',
    ic: 'man',
    fam: 'Skill Manual',
    aff: 'Water',
    names: ['Flow Notes', 'Current Manual', 'Tidal Technique Manual', 'Deepwater Codex', 'Oceanic Grimoire'],
    d: function (g) {
      return 'Bahan upgrade Skill karakter Affinity Water. Dipakai bersama Skill Artifact, jumlah tiap Grade harus pas sesuai resep.';
    },
  },
  {
    tab: 1,
    pre: 'WAT',
    code: 'ULTMAN',
    ic: 'man',
    fam: 'Ultimate Manual',
    aff: 'Water',
    names: ['Surge Invocation', 'Tidal Invocation', 'Maelstrom Scripture', 'Abyssal Codex', 'Sovereign Tide Grimoire'],
    d: function (g) {
      return 'Bahan upgrade Ultimate karakter Affinity Water. Dipakai bersama Ultimate Artifact, jumlah tiap Grade harus pas sesuai resep.';
    },
  },
  {
    tab: 1,
    pre: 'WAT',
    code: 'PASCORE',
    ic: 'core',
    fam: 'Passive Core',
    aff: 'Water',
    names: ['Mist Core', 'Flow Core', 'Tidal Core', 'Deepsea Core', 'Oceanic Heart'],
    d: function (g) {
      return (
        'Memberi nilai untuk upgrade Passive karakter Water. Grade bebas digabung sampai total nilai terpenuhi. Nilai Grade: ' +
        IV_V[g - 1] +
        '.'
      );
    },
  },
  {
    tab: 2,
    pre: 'UNI',
    code: 'EXP',
    skip: 1,
    ic: 'exp',
    fam: 'Training Report',
    aff: '',
    names: [
      'Basic Training Report',
      'Standard Training Report',
      'Advanced Training Report',
      'Expert Training Report',
      'Master Training Report',
    ],
    d: function (g) {
      return 'Memberi EXP karakter sebesar ' + IV_EXP[g - 1].toLocaleString('en-US') + '. Semua Grade bisa dipakai.';
    },
  },
  {
    tab: 2,
    pre: 'UNI',
    code: 'ASC',
    skip: 1,
    ic: 'seal',
    fam: 'Ascension Seal',
    aff: '',
    names: [
      'Minor Ascension Seal',
      'Standard Ascension Seal',
      'Refined Ascension Seal',
      'Greater Ascension Seal',
      'Supreme Ascension Seal',
    ],
    d: function (g) {
      return (
        'Dipakai untuk Ascension karakter agar batas level naik. Grade bebas digabung. Nilai Grade: ' +
        ASC_V[g - 1] +
        '.'
      );
    },
  },
  {
    tab: 2,
    pre: 'UNI',
    code: 'TALENT',
    ic: 'badge',
    fam: 'Talent Insignia',
    aff: '',
    names: ['Talent Insignia'],
    none: true,
    id: 'UNI_TALENT_UNLOCK',
    d: function (g) {
      return 'Membuka Unique Weapon karakter dan tiap Star-nya. Star 1 = batas Lv. 30, Star 2 = Lv. 40, Star 3 = Lv. 50. Butuh 1 Insignia per Star. Tanpa Grade.';
    },
  },
  {
    tab: 2,
    pre: 'UNI',
    code: 'ENH',
    ic: 'enh',
    fam: 'Enhancement Stone',
    aff: '',
    names: [
      'Blue Enhancement Stone',
      'Green Enhancement Stone',
      'Purple Enhancement Stone',
      'Yellow Enhancement Stone',
    ],
    d: function (g) {
      return (
        'Bahan enhancement Equipment untuk semua kategori. Memberi ' +
        ENH_STONE_EXP[g - 1].toLocaleString('en-US') +
        ' EXP. Keempat grade bisa digabung dalam satu proses enhancement, dan batu yang dipakai akan habis.'
      );
    },
  },
  {
    tab: 2,
    pre: 'UNI',
    code: 'TALENT',
    ic: 'prism',
    skip: 1,
    fam: 'Talent Prism',
    aff: '',
    names: [
      'Dull Talent Prism',
      'Polished Talent Prism',
      'Refined Talent Prism',
      'Radiant Talent Prism',
      'Supreme Talent Prism',
    ],
    d: function (g) {
      return 'Bahan upgrade level Unique Weapon. Grade bebas digabung. Nilai Grade: ' + IV_V[g - 1] + '.';
    },
  },
];
/* Elemen selain Water: keluarga item sama persis dengan Water, hanya beda nama dan elemen.
   Urutan names mengikuti 6 keluarga Water: SKART, ULTART, PASART, SKMAN, ULTMAN, PASCORE.
   Ditaruh di akhir IV_FAMS supaya stok awal item lama (dihitung dari urutan keluarga) tidak berubah. */
var IV_ELEMEN = [
  {
    pre: 'FIR',
    aff: 'Fire',
    names: [
      ['Ember Fragment', 'Flame Shard', 'Blaze Crystal', 'Inferno Essence', 'Sunheart Relic'],
      ['Flare Fragment', 'Eruption Shard', 'Magma Pearl', 'Phoenix Feather', 'Primordial Flame Core'],
      ['Spark Rune', 'Ember Rune', 'Flame Sigil', 'Inferno Sigil', 'Eternal Flame Relic'],
      ['Kindle Notes', 'Flame Manual', 'Blaze Technique Manual', 'Inferno Codex', 'Solar Grimoire'],
      ['Flare Invocation', 'Blaze Invocation', 'Eruption Scripture', 'Inferno Codex of Ruin', 'Sovereign Flame Grimoire'],
      ['Ash Core', 'Ember Core', 'Blaze Core', 'Magma Core', 'Solar Heart'],
    ],
  },
  {
    pre: 'WIN',
    aff: 'Wind',
    names: [
      ['Breeze Fragment', 'Gust Shard', 'Gale Crystal', 'Tempest Essence', 'Skyheart Relic'],
      ['Draft Fragment', 'Cyclone Shard', 'Vortex Pearl', 'Roc Plume', 'Primordial Gale Core'],
      ['Zephyr Rune', 'Breeze Rune', 'Gale Sigil', 'Tempest Sigil', 'Eternal Sky Relic'],
      ['Breeze Notes', 'Gale Manual', 'Cyclone Technique Manual', 'Tempest Codex', 'Skyward Grimoire'],
      ['Gust Invocation', 'Gale Invocation', 'Cyclone Scripture', 'Tempest Codex of Ruin', 'Sovereign Sky Grimoire'],
      ['Air Core', 'Breeze Core', 'Gale Core', 'Tempest Core', 'Sky Heart'],
    ],
  },
  {
    pre: 'ERT',
    aff: 'Earth',
    names: [
      ['Pebble Fragment', 'Stone Shard', 'Granite Crystal', 'Bedrock Essence', 'Worldheart Relic'],
      ['Quake Fragment', 'Rockslide Shard', 'Mountain Pearl', 'Behemoth Horn', 'Primordial Earth Core'],
      ['Sand Rune', 'Stone Rune', 'Granite Sigil', 'Bedrock Sigil', 'Eternal Mountain Relic'],
      ['Soil Notes', 'Stone Manual', 'Granite Technique Manual', 'Bedrock Codex', 'Terran Grimoire'],
      ['Tremor Invocation', 'Quake Invocation', 'Mountain Scripture', 'Bedrock Codex of Ruin', 'Sovereign Earth Grimoire'],
      ['Dust Core', 'Stone Core', 'Granite Core', 'Bedrock Core', 'Mountain Heart'],
    ],
  },
  {
    pre: 'LGT',
    aff: 'Light',
    names: [
      ['Glimmer Fragment', 'Ray Shard', 'Prism Crystal', 'Radiant Essence', 'Dawnheart Relic'],
      ['Halo Fragment', 'Nova Shard', 'Solstice Pearl', 'Seraph Feather', 'Primordial Light Core'],
      ['Gleam Rune', 'Ray Rune', 'Halo Sigil', 'Radiant Sigil', 'Eternal Dawn Relic'],
      ['Glimmer Notes', 'Radiance Manual', 'Halo Technique Manual', 'Radiant Codex', 'Celestial Grimoire'],
      ['Gleam Invocation', 'Dawn Invocation', 'Halo Scripture', 'Radiant Codex of Ruin', 'Sovereign Dawn Grimoire'],
      ['Glow Core', 'Ray Core', 'Halo Core', 'Radiant Core', 'Dawn Heart'],
    ],
  },
  {
    pre: 'PHY',
    aff: 'Physical',
    names: [
      ['Iron Fragment', 'Steel Shard', 'Tempered Crystal', 'Warforged Essence', 'Titanheart Relic'],
      ['Might Fragment', 'Impact Shard', 'Colossus Pearl', 'Warlord Emblem', 'Primordial Force Core'],
      ['Grit Rune', 'Iron Rune', 'Steel Sigil', 'Warforged Sigil', 'Eternal Valor Relic'],
      ['Drill Notes', 'Combat Manual', 'Weapon Technique Manual', 'Warmaster Codex', 'Titan Grimoire'],
      ['Impact Invocation', 'Valor Invocation', 'Colossus Scripture', 'Warmaster Codex of Ruin', 'Sovereign Force Grimoire'],
      ['Iron Core', 'Steel Core', 'Tempered Core', 'Warforged Core', 'Titan Heart'],
    ],
  },
];
var IV_WATER = IV_FAMS.filter(function (f) {
  return f.pre === 'WAT';
});
IV_ELEMEN.forEach(function (el) {
  IV_WATER.forEach(function (w, i) {
    IV_FAMS.push(
      Object.assign({}, w, {
        pre: el.pre,
        aff: el.aff,
        names: el.names[i],
        d: function (g) {
          return w.d(g).replace('Water', el.aff);
        },
      }),
    );
  });
});
var IV_ITEMS = [];
IV_FAMS.forEach(function (f, fi) {
  f.names.forEach(function (n, gi) {
    if (f.skip && gi < f.skip) return;
    var g = f.none ? 0 : gi + 1;
    IV_ITEMS.push({
      id: f.id || f.pre + '_' + f.code + '_0' + g,
      name: n,
      g: g,
      fi: fi,
      tab: f.tab,
      ic: f.ic,
      fam: f.fam,
      aff: f.aff,
      desc: f.d(g),
      use: false,
    });
  });
});
IV_ITEMS.forEach(function (it) {
  if (it.fam === 'Enhancement Stone') it.ic = 'enh_' + it.g;
});
/* ===== SISTEM UPGRADE (konfigurasi universal; progres disimpan per karakter di DATA.prog) ===== */

var IV_MAP = {};
IV_ITEMS.forEach(function (it) {
  IV_MAP[it.id] = it;
});

export { ASC_V, ENH_STONE_EXP, IV_EXP, IV_ITEMS, IV_MAP, IV_TABS, IV_V };
