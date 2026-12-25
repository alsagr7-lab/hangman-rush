// How each place looks. Colours are picked from the real ground of each region:
// green-grey Sarawat granite, red Nafud sand, orange AlUla sandstone, pale Najd limestone.
const najdRock = ['#d8b88a', '#c9a272', '#e4caa0', '#b98f62', '#d2ae7f', '#e9d3ad', '#a97e54', '#cfa97a'];
const day = ['.94,.86,.74', '.62,.80,.86', '.17,.45,.66'], blue = ['.88,.93,.94', '.55,.78,.90', '.12,.42,.72'];
const base = {
  rock: najdRock, cap: '#ead6b2', sand: ['#d58a50', '#cb7f46'], dust: '#e3b283', haze: '#f0dcbd', sky: day, fog: [180, 1150],
  sun: ['#fff0d2', 2.5], hemi: ['#efe6da', '#d99a68', 1.55], dir: [-124, 100, 90],
  roads: {}, edge: 'mud', wall: 'rock', skirt: 'rock', hill: 8, ring: ['#d8b88a', 90], water: '#2f9fae', scatter: []
};
export const ROADS = [
  ['#5b5a5c', '#57565a', '#605e60', '#545357'],          // asphalt
  ['#dd9a5e', '#d79357', '#e2a267', '#d28d52'],          // sand
  ['#b58a60', '#ae835a', '#bb9067', '#a87d54'],          // gravel
  ['#eef3f7', '#e6edf3', '#f4f8fb', '#dfe8f0'],          // snow
  ['#c4a883', '#baa07c', '#cbb18e', '#b39974'],          // old paving
  ['#c9a272', '#c39b6b', '#cfa97a', '#bd9565']           // run-off
];
const t = o => ({ ...base, ...o, roads: { ...base.roads, ...o.roads } });
export const THEMES = {
  najd: t({ front: [['acaciagrove', 4], ['outcrop', 6], ['palmgrove', 3]], roads: { 0: ['#c98f5e', '#c38856', '#cf9766', '#be8250'] }, scatter: [['palm', 170], ['acacia', 80]] }),
  // south
  sarawat: t({ front: [['wood', 2], ['rocks', 3], ['wood', 5]], rock: ['#8d8a76', '#7c7a68', '#a19b85', '#6c6b5b', '#968f7a'], cap: '#8b9560', sand: ['#828c55', '#76814d'], dust: '#c9c2ad', haze: '#dbe6e4', sky: blue, hemi: ['#eaf2f2', '#8f9a6a', 1.5], edge: 'white', hill: 30, ring: ['#7f8a72', 170], scatter: [['juniper', 420], ['boulder', 60]] }),
  tihama: t({ front: [['palmgrove', 1], ['palm', 1], ['boat', 8]], rock: ['#d8c79c', '#cbb988', '#e6d8b2'], sand: ['#ecdcb2', '#e3d2a4'], dust: '#efe5c8', haze: '#dff0ee', sky: blue, hemi: ['#f0fbfa', '#cfc090', 1.6], edge: 'white', skirt: 'bank', wall: 'barrier', water: '#25b3b0', hill: 0, ring: null, scatter: [['palm', 120], ['mangrove', 160]] }),
  fog: t({ front: [['wood', 2], ['rocks', 3]], rock: ['#6f7567', '#626a5d', '#7f8474', '#575f54'], cap: '#5d7348', sand: ['#5f7547', '#556b40'], dust: '#b9bdb0', haze: '#cdd6d5', sky: ['.80,.84,.83', '.80,.84,.84', '.70,.77,.79'], fog: [26, 250], sun: ['#f4f7f5', 1.3], hemi: ['#f2f6f5', '#7d8c6c', 2.1], edge: 'white', hill: 34, ring: null, scatter: [['juniper', 520], ['boulder', 70]] }),
  najran: t({ front: [['palmgrove', 2], ['mudhouse', 3], ['rocks', 4]], rock: ['#a9764c', '#986840', '#bb865a', '#875a37'], cap: '#c19160', sand: ['#c89a62', '#bd8f58'], dust: '#dcb98a', edge: 'mud', skirt: 'bank', wall: 'mud', hill: 7, ring: ['#9c6a45', 150], scatter: [['palm', 420], ['mudhouse', 26], ['boulder', 40]] }),
  khamis: t({ front: [['asirhouse', 3], ['wood', 3]], rock: ['#9a8a74', '#8a7b66', '#ab9b84'], cap: '#a5a072', sand: ['#a89a72', '#9d9069'], dust: '#cfc4ae', haze: '#e2e6e0', sky: blue, edge: 'white', skirt: 'bank', wall: 'asir', hill: 24, ring: ['#8d8f7d', 160], scatter: [['asirhouse', 90], ['juniper', 90]] }),
  // north
  steppe: t({ front: [['shrubs', 3], ['tent', 6], ['camelherd', 6], ['rocks', 5]], rock: ['#b7a67c', '#a8976d'], cap: '#c4b68b', sand: ['#c9b883', '#c0ae79'], dust: '#dccfa6', haze: '#ebe6d3', sky: blue, edge: 'line', skirt: 'bank', hill: 10, ring: ['#c2b48c', 40], scatter: [['shrub', 420], ['tent', 9], ['camelherd', 9]] }),
  jouf: t({ front: [['olivegrove', 2], ['stones', 3], ['outcrop', 5]], rock: ['#c8a273', '#b88f61', '#d6b487', '#a98055'], cap: '#d9ba8c', sand: ['#cfa875', '#c59d6a'], dust: '#e0c497', edge: 'stone', skirt: 'bank', hill: 8, ring: ['#c19a6d', 80], scatter: [['olive', 460], ['stones', 40]] }),
  nafud: t({ front: [['granite', 2], ['shrubs', 3], ['rocks', 4]], rock: ['#b3705a', '#a4634f', '#c27f67', '#955845'], cap: '#c2836b', sand: ['#cf6f3c', '#c56534'], dust: '#e09a68', haze: '#f3d3b4', roads: { 1: ['#d97b45', '#d2733d', '#df834d', '#cc6d38'], 5: ['#cb6b39', '#c56534', '#d1723f', '#c06030'] }, edge: 'none', skirt: 'dune', hill: 16, ring: ['#a5634d', 140], scatter: [['shrub', 300], ['granite', 70], ['camelherd', 4]] }),
  lawz: t({ front: [['wood', 2], ['rocks', 3], ['outcrop', 6]], rock: ['#b5603f', '#a55436', '#c5724e', '#94492e', '#cf8058'], high: { y: 84, rock: ['#8b817c', '#7c736f', '#e8eef3', '#97908b', '#f1f5f8'], sand: ['#f3f7fa', '#e6edf3'], cap: '#f7fafc' }, cap: '#cf8a62', sand: ['#d1905f', '#c78555'], dust: '#eef3f7', haze: '#e3ebf0', sky: ['.90,.94,.96', '.62,.79,.90', '.18,.42,.68'], hemi: ['#f3f8fc', '#b9a596', 1.6], edge: 'stone', hill: 26, ring: ['#dfe7ee', 190], scatter: [['juniper', 160], ['boulder', 90], ['palm', 40]] }),
  // east
  gulf: t({ front: [['city', 3, 'glass'], ['palmgrove', 1], ['palm', 1], ['boat', 8]], rock: ['#d9caa2', '#cdbd92'], sand: ['#e0cf9f', '#d8c693'], dust: '#e8dcb8', haze: '#e6efe9', sky: blue, edge: 'white', skirt: 'bank', wall: 'barrier', water: '#3a9fa3', hill: 0, ring: null, scatter: [['city', 80, 'glass'], ['palm', 150], ['lamp', 1]] }),
  industry: t({ front: [['tank', 2], ['stack', 3], ['piperack', 3]], rock: ['#b9ac8d', '#a99c7e'], sand: ['#cdbb8f', '#c3b185'], dust: '#d9ccab', haze: '#ead9b8', sky: ['.95,.85,.66', '.82,.80,.72', '.42,.58,.70'], edge: 'hazard', skirt: 'bank', wall: 'barrier', hill: 0, ring: null, scatter: [['tank', 60], ['stack', 26], ['piperack', 18]] }),
  oasis: t({ dir: [-140, 62, 96], sun: ['#ffb264', 3.3], hemi: ['#e6cdd0', '#cf8f60', 1.95], sky: ['1.,.76,.46', '.90,.66,.58', '.30,.42,.66'], haze: '#f3c08e', fog: [140, 1050], fx: { glow: '1.,.80,.48', cloud: .5, bloom: .42 }, front: [['palmgrove', 2]], rock: ['#dcb788', '#cba677', '#e7c79b', '#bd9767'], cap: '#e3c498', sand: ['#a8a05c', '#9c9552'], dust: '#e0c9a0', edge: 'none', skirt: 'bank', wall: 'palmwall', hill: 5, ring: ['#d2ad7e', 70], scatter: [['palm', 900], ['mudhouse', 20]] }),
  port: t({ front: [['stackbox', 2], ['city', 3, 'glass'], ['stackbox', 4], ['boat', 8]], rock: ['#b7b0a0', '#a69f90'], sand: ['#b9ad90', '#afa386'], dust: '#cfc8b6', haze: '#dfe8e8', sky: blue, edge: 'hazard', skirt: 'bank', wall: 'barrier', water: '#38909a', hill: 0, ring: null, scatter: [['stackbox', 150], ['city', 60, 'glass'], ['crane', 7]] }),
  // west
  alula: t({ front: [['outcrop', 4], ['palmgrove', 3], ['shrubs', 3]], rock: ['#d58c56', '#c57a45', '#e19c66', '#b56c3b', '#dd9560'], cap: '#e0a16c', sand: ['#e0a468', '#d8995c'], dust: '#eec091', haze: '#f6dfc2', roads: { 1: ['#e4a96e', '#dea264', '#eab178', '#d99b5d'] }, edge: 'none', skirt: 'dune', hill: 8, ring: ['#d28a56', 130], buttes: 60, scatter: [['palm', 120], ['shrub', 120]] }),
  redsea: t({ front: [['coralhouse', 2], ['palmgrove', 1], ['palm', 1], ['boat', 8]], rock: ['#e3d3ae', '#d6c59d'], sand: ['#eddcb3', '#e5d2a5'], dust: '#f0e4c6', haze: '#def1f1', sky: blue, edge: 'white', skirt: 'bank', wall: 'coral', water: '#18a9b8', hill: 0, ring: ['#b99c80', 90], scatter: [['coralhouse', 70], ['palm', 160]] }),
  hada: t({ front: [['rocks', 3], ['shrubs', 2], ['wood', 3]], rock: ['#9f7c61', '#8d6c53', '#b08c70', '#7e5f49'], cap: '#a99168', sand: ['#a78d66', '#9b8159'], dust: '#cfb596', haze: '#f0d9c2', sky: ['.97,.82,.68', '.80,.78,.80', '.30,.45,.68'], sun: ['#ffdcb0', 2.5], dir: [-140, 70, 60], edge: 'white', hill: 40, ring: ['#94765f', 200], scatter: [['shrub', 260], ['boulder', 110], ['juniper', 120], ['baboon', 26]] }),
  night: t({ front: [['city', 3, 'lit'], ['palmgrove', 1], ['palm', 1], ['boat', 8]], rock: ['#5a5f78', '#4d5269'], sand: ['#5b5f73', '#535769'], dust: '#a9b3cc', haze: '#1b2344', sky: ['.16,.18,.34', '.08,.10,.24', '.03,.04,.13'], fog: [160, 900], sun: ['#b9ccff', 1.5], hemi: ['#a9b8ee', '#4a4a66', 1.75], dir: [90, 120, -60], roads: { 0: ['#4b4c5e', '#48495a', '#4f5063', '#454657'] }, edge: 'race', skirt: 'bank', wall: 'fence', water: '#17395f', hill: 0, ring: null, night: 1, scatter: [['city', 130, 'lit'], ['palm', 150]] }),
  // najd
  najdtown: t({ front: [['mudhouse', 2], ['palmgrove', 2], ['acaciagrove', 3]], skirt: 'bank', wall: 'mud', edge: 'mud', hill: 7, ring: ['#d8b88a', 80], scatter: [['mudhouse', 100], ['palm', 260], ['acacia', 40]] }),
  ghada: t({ front: [['ghadagrove', 2], ['shrubs', 3], ['tent', 6]], rock: ['#dba765', '#d09b59'], cap: '#e5b677', sand: ['#e3aa62', '#dba057'], dust: '#f0cb94', haze: '#f7e3c2', roads: { 1: ['#e7b06a', '#e1a861', '#edb873', '#dca25a'], 5: ['#dea55e', '#d79d55', '#e3ac66', '#d2974f'] }, edge: 'none', skirt: 'dune', wall: 'dune', hill: 14, ring: ['#dda863', 60], scatter: [['ghada', 420], ['tent', 6], ['camelherd', 5]] }),
  farms: t({ front: [['palmgrove', 2], ['acaciagrove', 3], ['camelherd', 6]], sand: ['#d5a868', '#cb9d5d'], skirt: 'bank', edge: 'line', hill: 3, ring: ['#d2ab76', 60], scatter: [['pivot', 12], ['palm', 160], ['camelherd', 6], ['acacia', 60]] }),
  qassim: t({ front: [['palmgrove', 2], ['mudhouse', 3], ['acaciagrove', 3]], sand: ['#d6a35f', '#cc9854'], skirt: 'bank', wall: 'market', edge: 'none', hill: 5, ring: ['#d3a468', 50], scatter: [['palmfarm', 46], ['mudhouse', 26], ['acacia', 50]] }),
  capital: t({ fx: { glow: '1.,.86,.60' }, front: [['city', 2, 'beige'], ['city', 4, 'beige'], ['palmgrove', 1]], sand: ['#d9bd93', '#cfb287'], dust: '#e2ceac', haze: '#f3d9b8', sky: ['.98,.84,.64', '.86,.80,.74', '.36,.52,.70'], sun: ['#ffe0b0', 2.6], dir: [-140, 78, 70], edge: 'line', skirt: 'bank', wall: 'barrier', hill: 0, ring: null, scatter: [['city', 330, 'beige'], ['palm', 170], ['lamp', 1]] })
};
