// Garage Duel card catalogue: 40 vintage spare-part cards in 4 families (suits),
// 4 family combos, 5 rival workshops (bengkel) for the tournament ladder.
// Card fields: id, name, family, cost (bensin), atk, def (armour), heal, draw,
// fuel (bonus bensin), art (illustration key drawn in paint.js), text (rules line).

export const FAMILIES = {
  pengapian:  { label: 'PENGAPIAN',  colour: '#ff9d2e', dark: '#7a3c05', combo: 'Ledakan Pengapian', comboText: '+7 damage, sparks fly' },
  pendinginan:{ label: 'PENDINGINAN',colour: '#38c8e8', dark: '#0b4a5e', combo: 'Sirkulasi Dingin',  comboText: '+9 armour, heal 4' },
  ngebut:     { label: 'NGEBUT',     colour: '#ff4d6d', dark: '#701228', combo: 'Gas Pol!',          comboText: 'draw 2, +2 bensin' },
  bodi:       { label: 'BODI',       colour: '#b8e356', dark: '#3d5a10', combo: 'Bodi Baja',         comboText: '+12 armour' },
};

const C = (id, name, family, cost, atk, def, heal, draw, fuel, art, text) =>
  ({ id, name, family, cost, atk, def, heal, draw, fuel, art, text });

export const CARDS = [
  // ---- Pengapian (ignition): spark, battery, coil — raw damage ----
  C('busi',      'Busi Racing',      'pengapian', 1, 5, 0, 0, 0, 0, 'spark',   '5 damage. A fat blue spark.'),
  C('aki',       'Aki Baru 70Ah',    'pengapian', 2, 4, 3, 0, 0, 1, 'battery', '4 damage, +3 armour, +1 bensin.'),
  C('koil',      'Koil Pengapian',   'pengapian', 2, 7, 0, 0, 0, 0, 'coil',    '7 damage. 30,000 volts of nope.'),
  C('platina',   'Platina Setel',    'pengapian', 1, 3, 0, 0, 1, 0, 'points',  '3 damage, draw 1. Gap set perfect.'),
  C('kabel',     'Kabel Busi Silikon','pengapian',1, 2, 2, 0, 0, 1, 'cable',   '2 damage, +2 armour, +1 bensin.'),
  C('delko',     'Delko Vakum',      'pengapian', 3, 9, 0, 0, 0, 0, 'distributor','9 damage. Timing advanced, rival retarded.'),
  C('busiirid',  'Busi Iridium',     'pengapian', 3, 8, 2, 0, 0, 0, 'spark2',  '8 damage, +2 armour.'),
  C('akisoak',   'Aki Soak (Jebakan)','pengapian',1, 6, 0, 0, 0, 0, 'batterydead','6 damage, but it smells of acid.'),
  C('starter',   'Dinamo Starter',   'pengapian', 2, 6, 0, 0, 0, 1, 'starter', '6 damage, +1 bensin. Crank crank VROOM.'),
  C('cdi',       'CDI Racing',       'pengapian', 4, 12,0, 0, 0, 0, 'cdi',     '12 damage. No rev limiter, no mercy.'),
  // ---- Pendinginan (cooling): radiator, fan, coolant — armour + heal ----
  C('radiator',  'Radiator Tembaga', 'pendinginan',2, 2, 6, 2, 0, 0, 'radiator','2 damage, +6 armour, heal 2.'),
  C('kipas',     'Kipas Elektrik',   'pendinginan',1, 1, 4, 0, 1, 0, 'fan',     '1 damage, +4 armour, draw 1.'),
  C('coolant',   'Coolant Hijau',    'pendinginan',1, 0, 2, 5, 0, 0, 'coolant', '+2 armour, heal 5. Sweet-smelling.'),
  C('termostat', 'Termostat Baru',   'pendinginan',2, 3, 5, 0, 0, 0, 'thermostat','3 damage, +5 armour. Opens right on time.'),
  C('selang',    'Selang Silikon',   'pendinginan',1, 0, 5, 0, 0, 1, 'hose',    '+5 armour, +1 bensin.'),
  C('waterpump', 'Water Pump',       'pendinginan',3, 4, 7, 3, 0, 0, 'pump',    '4 damage, +7 armour, heal 3.'),
  C('radiator2', 'Radiator Aluminium','pendinginan',3, 3, 9, 0, 0, 0, 'radiator2','3 damage, +9 armour. Feather-light.'),
  C('embun',     'Es Batu Darurat',  'pendinginan',1, 4, 0, 3, 0, 0, 'ice',     '4 damage, heal 3. Grandma approved.'),
  C('kipas2',    'Kipas Ganda',      'pendinginan',3, 5, 6, 0, 1, 0, 'fan2',    '5 damage, +6 armour, draw 1.'),
  C('tutuprad',  'Tutup Radiator 1.1','pendinginan',2, 2, 4, 4, 0, 0, 'cap',    '2 damage, +4 armour, heal 4.'),
  // ---- Ngebut (speed): turbo, carb, slicks — burst + draw ----
  C('turbo',     'Turbo Jadul',      'ngebut', 3, 10, 0, 0, 0, 0, 'turbo',   '10 damage. Lag, lag, LAUNCH.'),
  C('karbu',     'Karburator Weber', 'ngebut', 2, 6, 0, 0, 1, 0, 'carb',    '6 damage, draw 1. Twin choke symphony.'),
  C('banslick',  'Ban Slick',        'ngebut', 2, 5, 3, 0, 0, 1, 'tyre',    '5 damage, +3 armour, +1 bensin.'),
  C('header',    'Header 4-1',       'ngebut', 2, 7, 0, 0, 0, 0, 'exhaust', '7 damage. Neighbours hate this one trick.'),
  C('nitro',     'Tabung Nitro',     'ngebut', 4, 14, 0, 0, 0, 0, 'nitro',   '14 damage. Blue button of destiny.'),
  C('gearbox',   'Gearbox Close-Ratio','ngebut',3, 8, 0, 0, 1, 0, 'gear',    '8 damage, draw 1. Short gears, long grin.'),
  C('filter',    'Filter Udara Racing','ngebut',1,3, 0, 0, 1, 1, 'filter',  '3 damage, draw 1, +1 bensin.'),
  C('bensin98',  'Bensin Oktan 98',  'ngebut', 1, 2, 0, 0, 0, 3, 'fuelcan', '2 damage, +3 bensin. Smells like speed.'),
  C('supercharger','Supercharger',   'ngebut', 4, 11, 3, 0, 0, 0, 'blower',  '11 damage, +3 armour. Belt-driven thunder.'),
  C('velg',      'Velg Ringan Forged','ngebut',2, 4, 4, 0, 0, 1, 'wheel',   '4 damage, +4 armour, +1 bensin.'),
  // ---- Bodi (body & tools): armour, repair, wrench justice ----
  C('kunci',     'Kunci Inggris',    'bodi', 1, 4, 2, 0, 0, 0, 'wrench',  '4 damage, +2 armour. Adjustable justice.'),
  C('oli',       'Oli Sintetis',     'bodi', 1, 0, 3, 4, 0, 0, 'oil',     '+3 armour, heal 4. Liquid gold.'),
  C('bemper',    'Bemper Baja',      'bodi', 2, 3, 8, 0, 0, 0, 'bumper',  '3 damage, +8 armour. Parking by ear.'),
  C('rollcage',  'Roll Cage',        'bodi', 3, 2, 12, 0, 0, 0, 'cage',    '2 damage, +12 armour. FIA would nod.'),
  C('dongkrak',  'Dongkrak Buaya',   'bodi', 2, 6, 4, 0, 0, 0, 'jack',    '6 damage, +4 armour. Two tonnes of argument.'),
  C('las',       'Las Karbit',       'bodi', 2, 5, 0, 4, 0, 0, 'weld',    '5 damage, heal 4. Sparks and second chances.'),
  C('cat',       'Cat Candy Red',    'bodi', 1, 1, 4, 0, 1, 0, 'paint',   '1 damage, +4 armour, draw 1. +10 horsepower, visually.'),
  C('per',       'Per Keong Sport',  'bodi', 2, 5, 5, 0, 0, 0, 'spring',  '5 damage, +5 armour. Lowered, not slammed.'),
  C('kampas',    'Kampas Rem Keramik','bodi',2, 4, 6, 0, 0, 0, 'brake',   '4 damage, +6 armour. Stops on a coin.'),
  C('mesinswap', 'Engine Swap V8',   'bodi', 5, 13, 6, 0, 0, 0, 'engine',  '13 damage, +6 armour. It fits. Barely.'),
];

export const cardById = (id) => CARDS.find((c) => c.id === id);
export const CARD_COUNT = CARDS.length; // 40
export const COMBO_COUNT = Object.keys(FAMILIES).length; // 4 family combos

// The 5 tournament workshops: rival mechanic, their deck flavour, engine HP,
// bensin per turn and how smartly they play (0 = random-ish, 1 = ruthless).
export const BENGKEL = [
  { name: 'Bengkel Pak Haji',  rival: 'Pak Haji',    town: 'Tanjung Morawa', hp: 40, fuel: 3, skill: 0.25, fav: 'bodi', // gentle opener
    quote: 'Mobil tua itu dirawat, bukan dibuang, Nak.' },
  { name: 'Bengkel Sinar Jaya',rival: 'Bang Ucok',   town: 'Medan',          hp: 46, fuel: 3, skill: 0.45, fav: 'pengapian',
    quote: 'Busi gue lebih panas dari kopi lu.' },
  { name: 'Garage 88 Racing',  rival: 'Ci Meimei',   town: 'Binjai',         hp: 52, fuel: 4, skill: 0.6,  fav: 'ngebut',
    quote: 'Turbo jadul, nyali baru. Gas!' },
  { name: 'Bengkel Dingin Aja',rival: 'Om Bowo',     town: 'Pematangsiantar',hp: 58, fuel: 4, skill: 0.75, fav: 'pendinginan',
    quote: 'Mesin adem, kepala adem, menang adem.' },
  { name: 'Istana Motuba',     rival: 'Sang Legenda',town: 'Jakarta',        hp: 66, fuel: 5, skill: 0.92, fav: 'ngebut',
    quote: 'Tiga puluh tahun gue pegang kunci. Giliran lu?' },
];

// Build a 24-card deck biased toward a favourite family.
export function buildDeck(rng, favFamily) {
  const pool = [];
  for (const card of CARDS) {
    pool.push(card.id);
    if (card.family === favFamily) pool.push(card.id);
  }
  const deck = [];
  for (let i = 0; i < 24; i++) deck.push(pool[Math.floor(rng() * pool.length)]);
  return deck;
}
