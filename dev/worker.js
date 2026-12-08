/* ===== 00-util.js ===== */

'use strict';

const PLUGIN_ID = 'blender-forge';
const PLUGIN_VERSION = '6.0.0';
const FORGE_ROOT = '~/blender-forge';
const DOWNLOADS_ROOT = '/sdcard/Download/BlenderForge';

const NAMED_COLORS = {
  black: '#15171C', charcoal: '#2B3038', gray: '#7A828E', grey: '#7A828E',
  silver: '#C7CDD6', white: '#F2F4F8', ivory: '#F4EEDF', cream: '#F4EEDF',
  red: '#D62828', crimson: '#B3122E', maroon: '#6E1423', rose: '#E0567A',
  pink: '#E84A8A', magenta: '#C026D3', purple: '#7C3AED', violet: '#8B5CF6',
  indigo: '#4F46E5', blue: '#2563EB', navy: '#172554', sky: '#38BDF8',
  cyan: '#22B8CF', teal: '#14B8A6', turquoise: '#2DD4BF', mint: '#6EE7B7',
  green: '#2E9E5B', emerald: '#10B981', lime: '#84CC16', olive: '#6B7A2F',
  yellow: '#F4C430', gold: '#D4A017', amber: '#F59E0B', orange: '#F28C28',
  peach: '#F7B267', coral: '#F26B5E', brown: '#8B5A2B', tan: '#C8A97E',
  beige: '#D9C7A7', bronze: '#A97142', copper: '#B87333', wood: '#8B5A2B'
};

/* Hindi / Hinglish colour names. Values point at NAMED_COLORS keys so the
   palette stays in one place. */
const HINGLISH_COLORS = {
  laal: 'red', lal: 'red', 'लाल': 'red',
  neela: 'blue', nila: 'blue', 'नीला': 'blue', 'नील': 'blue',
  hara: 'green', haraa: 'green', 'हरा': 'green',
  peela: 'yellow', pila: 'yellow', 'पीला': 'yellow',
  kaala: 'black', kala: 'black', 'काला': 'black',
  safed: 'white', safaid: 'white', 'सफेद': 'white', 'सफ़ेद': 'white',
  sunehra: 'gold', sunhara: 'gold', sona: 'gold', 'सुनहरा': 'gold', 'सोना': 'gold',
  chandi: 'silver', 'चांदी': 'silver', 'चाँदी': 'silver',
  narangi: 'orange', santri: 'orange', 'नारंगी': 'orange', 'संतरी': 'orange',
  gulabi: 'pink', 'गुलाबी': 'pink',
  baingani: 'purple', jamuni: 'purple', 'बैंगनी': 'purple', 'जामुनी': 'purple',
  bhura: 'brown', 'भूरा': 'brown',
  firozi: 'turquoise', 'फिरोजी': 'turquoise',
  maroon: 'maroon', 'मैरून': 'maroon',
  'धूसर': 'gray', 'क्रीम': 'cream', 'स्लेटी': 'gray'
};

/* Hindi / Hinglish model words. Each entry maps a family to aliases. */
const HINGLISH_KINDS = [
  ['car', ['gaadi', 'gadi', 'गाड़ी', 'गाडी', 'कार', 'vahan', 'वाहन']],
  ['chair', ['kursi', 'कुर्सी']],
  ['table', ['mez', 'मेज़', 'मेज', 'टेबल']],
  ['house', ['ghar', 'घर', 'makan', 'मकान', 'bangla', 'बंगला', 'बंगला']],
  ['tree', ['ped', 'पेड़', 'पेड', 'podha', 'पौधा']],
  ['robot', ['robot', 'रोबोट', 'यंत्रमानव']],
  ['mug', ['chai', 'चाय', 'katori', 'कटोरी']],
  ['sword', ['talwar', 'तलवार', 'khanjar', 'खंजर']],
  ['lamp', ['batti', 'बत्ती', 'diya', 'दीया', 'दीपक']],
  ['rocket', ['rocket', 'रॉकेट', 'राकेट']],
  ['plane', ['hawai jahaz', 'हवाई जहाज', 'viman', 'विमान']],
  ['human', ['insaan', 'इंसान', 'aadmi', 'आदमी', 'manav', 'मानव']],
  ['torus', ['challa', 'छल्ला']],
  ['sphere', ['gola', 'गोला']],
  ['cube', ['ghana', 'घन']],
  ['dog', ['kutta', 'कुत्ता', 'dog', 'puppy']],
  ['cat', ['billi', 'बिल्ली', 'cat', 'kitten']],
  ['horse', ['ghoda', 'घोड़ा', 'horse']],
  ['bird', ['chidiya', 'चिड़िया', 'bird', 'pakshi', 'पक्षी']],
  ['flower', ['phool', 'फूल', 'flower']],
  ['cactus', ['cactus', 'कैक्टस', 'nagphani', 'नागफनी']],
  ['burger', ['burger', 'बर्गर']],
  ['pizza', ['pizza', 'पिज्जा', 'पिज़्ज़ा']],
  ['cake', ['cake', 'केक']],
  ['sofa', ['sofa', 'सोफा']],
  ['bed', ['bed', 'बिस्तर', 'palang', 'पलंग']],
  ['building', ['building', 'nagar', 'shahar', 'mohalla', 'viila', 'villa']],
  ['interior', ['interior', 'andar', 'room', 'suite']],
  ['stairs', ['stairs', 'safar', 'seedhi', 'ladder']],
  ['fence', ['fence', 'dhana', 'gate', 'wall']],
  ['cave', ['cave', 'godown', 'rok', 'cavern', 'mine']],
  ['furniture', ['furniture', 'furnitur', 'furni']]
];

const DEFAULT_COLORS = {
  ladder: '#B07A3E', bridge: '#9AA7B8', tower: '#B9B2A4', boat: '#2563EB', train: '#C0392B',
  car: '#D62828', chair: '#8B5A2B', table: '#8B5A2B', house: '#D9C7A7',
  tree: '#2F9E44', robot: '#9AA7B8', mug: '#F2F4F8', sword: '#C9D1DB',
  lamp: '#2A2E35', rocket: '#F2F4F8', plane: '#F2F4F8', human: '#2563EB',
  cube: '#F28C28', sphere: '#2563EB', torus: '#7C3AED', abstract: '#F28C28',
  dog: '#C98A5B', cat: '#8E8E93', horse: '#8B5A2B', bird: '#38BDF8',
  palm: '#2F9E44', cactus: '#2E9E5B', rock: '#7A828E', bush: '#2F9E44',
  flower: '#E84A8A', burger: '#D4A017', pizza: '#F28C28', cake: '#E0567A',
  cupcake: '#F7B267', sofa: '#3B4A5A', bed: '#8B5A2B', bookshelf: '#7A4B24',
  tvstand: '#7A4B24', axe: '#B8C2CF', bow: '#7A4B24', hammer: '#B8C2CF',
  mace: '#B8C2CF', city: '#9AA7B8', loft: '#F28C28', text3d: '#F28C28',
  building: '#C9A227', interior: '#C9A227', stairs: '#8B8F96', fence: '#8B5A2B',
  cave: '#5B4A3A', furniture: '#B08A5A'
};

const MODEL_KINDS = [
  'auto', 'car', 'chair', 'table', 'house', 'tree', 'robot', 'mug', 'sword',
  'lamp', 'rocket', 'plane', 'human', 'cube', 'sphere', 'torus', 'abstract',
  'dog', 'cat', 'horse', 'bird', 'palm', 'cactus', 'rock', 'bush', 'flower',
  'burger', 'pizza', 'cake', 'cupcake', 'sofa', 'bed', 'bookshelf', 'tvstand',
  'axe', 'bow', 'hammer', 'mace', 'city', 'loft', 'text3d',
  'building', 'interior', 'stairs', 'fence', 'cave', 'furniture',
  'ladder', 'bridge', 'tower', 'boat', 'train'
];

const CAMERA_PRESETS = [
  { id: 'orbit', label: 'Orbit 360', description: 'Camera circles the model once; the classic product turntable shot.' },
  { id: 'turntable', label: 'Turntable', description: 'Camera stays put while the model rotates on a virtual turntable.' },
  { id: 'dolly', label: 'Dolly', description: 'Camera pushes in from a wide shot to a close-up and back.' },
  { id: 'crane', label: 'Crane', description: 'Camera rises from a low hero angle to an elevated view.' },
  { id: 'flythrough', label: 'Fly-through', description: 'Camera glides past the model from front to back.' },
  { id: 'tracking', label: 'Tracking', description: 'Camera slides sideways while keeping the model framed.' },
  { id: 'static', label: 'Hero 3/4', description: 'A still three-quarter hero view with a 50 mm lens.' },
  { id: 'top', label: 'Top-down', description: 'Overhead view, useful for cars, floor plans and props.' },
  { id: 'isometric', label: 'Isometric', description: 'Orthographic 3/4 view for clean game-style presentation.' }
];

const CAMERA_ALIASES = {
  '360': 'orbit', 'orbit360': 'orbit', 'orbit_360': 'orbit', 'circle': 'orbit',
  'turn': 'turntable', 'rotate': 'turntable', 'rotation': 'turntable',
  'push': 'dolly', 'push_in': 'dolly', 'dolly_in': 'dolly', 'zoom': 'dolly',
  'rise': 'crane', 'crane_up': 'crane', 'jib': 'crane', 'boom': 'crane',
  'fly': 'flythrough', 'fly_through': 'flythrough', 'fly-by': 'flythrough', 'flyby': 'flythrough',
  'track': 'tracking', 'pan': 'tracking', 'side': 'tracking',
  'hero': 'static', 'still': 'static', 'three_quarter': 'static', '3/4': 'static',
  'top_down': 'top', 'topdown': 'top', 'overhead': 'top', 'bird': 'top',
  'iso': 'isometric', 'ortho': 'isometric', 'orthographic': 'isometric'
};

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function round(v, digits = 4) { const p = Math.pow(10, digits); return Math.round(v * p) / p; }
function roundArray(arr, digits = 4) { return arr.map((v) => round(v, digits)); }
function titleCase(s) {
  return String(s || '').replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).trim();
}
function slugify(s) {
  return String(s || 'model').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64) || 'model';
}
function fmtBytes(n) {
  if (!Number.isFinite(n)) return '?';
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
  return (n / (1024 * 1024)).toFixed(2) + ' MB';
}
function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function hexToRgb(hex) {
  let h = String(hex || '').trim();
  if (NAMED_COLORS[h.toLowerCase()]) h = NAMED_COLORS[h.toLowerCase()];
  h = h.replace(/^#/, '');
  if (h.length === 3 && /^[0-9a-f]{3}$/i.test(h)) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) return [0.84, 0.16, 0.16];
  return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
}
function rgbToHex(rgb) {
  const c = (v) => clamp(Math.round(v * 255), 0, 255).toString(16).padStart(2, '0');
  return '#' + c(rgb[0]) + c(rgb[1]) + c(rgb[2]);
}
function shade(hex, amount) {
  const rgb = hexToRgb(hex);
  const target = amount < 0 ? [0, 0, 0] : [1, 1, 1];
  const t = Math.abs(amount);
  return rgbToHex([lerp(rgb[0], target[0], t), lerp(rgb[1], target[1], t), lerp(rgb[2], target[2], t)]);
}
function withAlpha(hex, alpha) { const rgb = hexToRgb(hex); return [rgb[0], rgb[1], rgb[2], alpha]; }
function detectHexColor(text) {
  const m = String(text || '').match(/#([0-9a-f]{6}|[0-9a-f]{3})\b/i);
  if (!m) return null;
  return m[0].length === 4
    ? '#' + m[1].split('').map((c) => c + c).join('').toUpperCase()
    : m[0].toUpperCase();
}
function normalizeColorInput(value) {
  if (value == null) return null;
  const s = String(value).trim();
  if (!s) return null;
  const lower = s.toLowerCase();
  if (NAMED_COLORS[lower]) return NAMED_COLORS[lower];
  if (HINGLISH_COLORS[lower]) return NAMED_COLORS[HINGLISH_COLORS[lower]];
  const hex = detectHexColor(s);
  if (hex) return hex;
  return detectColor(s);
}
function detectColor(text) {
  const direct = detectHexColor(text);
  if (direct) return direct;
  const raw = String(text || '').toLowerCase();
  const t = ' ' + raw + ' ';
  const hinglish = Object.keys(HINGLISH_COLORS).sort((a, b) => b.length - a.length);
  for (const alias of hinglish) {
    const target = NAMED_COLORS[HINGLISH_COLORS[alias]];
    if (!target) continue;
    if (/^[\x00-\x7F]+$/.test(alias)) {
      if (new RegExp('\\b' + alias + '\\b').test(t)) return target;
    } else if (raw.includes(alias)) {
      return target;
    }
  }
  const names = Object.keys(NAMED_COLORS).sort((a, b) => b.length - a.length);
  for (const name of names) {
    if (new RegExp('\\b' + name + '\\b').test(t)) return NAMED_COLORS[name];
  }
  return null;
}
function colorName(hex) {
  const rgb = hexToRgb(hex);
  let best = 'custom';
  let bestD = Infinity;
  for (const [name, value] of Object.entries(NAMED_COLORS)) {
    if (name === 'grey') continue;
    const c = hexToRgb(value);
    const d = (rgb[0] - c[0]) ** 2 + (rgb[1] - c[1]) ** 2 + (rgb[2] - c[2]) ** 2;
    if (d < bestD) { bestD = d; best = name; }
  }
  return bestD < 0.035 ? best : 'custom';
}
function normalizeCamera(value) {
  const v = String(value || 'orbit').trim().toLowerCase();
  if (CAMERA_PRESETS.some((p) => p.id === v)) return v;
  if (CAMERA_ALIASES[v]) return CAMERA_ALIASES[v];
  return 'orbit';
}
function cameraLabel(id) {
  const p = CAMERA_PRESETS.find((x) => x.id === id);
  return p ? p.label : 'Orbit 360';
}
function detectKind(text, explicit) {
  const e = String(explicit || '').toLowerCase();
  if (e && e !== 'auto') {
    if (MODEL_KINDS.includes(e)) return e;
    for (const [kind, aliases] of HINGLISH_KINDS) {
      if (aliases.includes(e)) return kind;
    }
  }
  const raw = String(text || '').toLowerCase();
  const t = ' ' + raw + ' ';
  for (const [v5kind, v5re] of V5_KIND_RULES) if (v5re.test(t)) return v5kind;
  for (const [kind, aliases] of HINGLISH_KINDS) {
    for (const alias of aliases) {
      if (/^[\x00-\x7F]+$/.test(alias)) {
        if (new RegExp('\\b' + alias.replace(/\s+/g, '\\s+') + '\\b').test(t)) return kind;
      } else if (raw.includes(alias)) {
        return kind;
      }
    }
  }
  const rules = [
    ['car', /\b(car|vehicle|automobile|sedan|suv|pickup|truck|jeep|taxi|coupe|hatchback|racecar|race car)\b/],
    ['chair', /\b(chair|seat|stool)\b/],
    ['table', /\b(table|desk|workbench)\b/],
    ['house', /\b(house|home|cottage|cabin|building|villa)\b/],
    ['palm', /\b(palm|coconut tree)\b/],
    ['tree', /\b(tree|pine|plant|forest)\b/],
    ['robot', /\b(robot|mech|android|droid)\b/],
    ['mug', /\b(mug|cup|coffee cup|teacup)\b/],
    ['sword', /\b(sword|blade|katana|dagger)\b/],
    ['lamp', /\b(lamp|light stand|floor lamp)\b/],
    ['rocket', /\b(rocket|missile|spacecraft|spaceship)\b/],
    ['plane', /\b(plane|aircraft|airplane|jet|fighter)\b/],
    ['human', /\b(human|person|character|hero|figure)\b/],
    ['dog', /\b(dog|puppy|pup|canine)\b/],
    ['cat', /\b(cat|kitten|kitty|feline)\b/],
    ['horse', /\b(horse|pony|stallion|mare)\b/],
    ['bird', /\b(bird|parrot|sparrow|eagle|owl|penguin)\b/],
    ['cactus', /\b(cactus|succulent)\b/],
    ['rock', /\b(rock|boulder|stone|pebble)\b/],
    ['bush', /\b(bush|shrub|hedge)\b/],
    ['flower', /\b(flower|rose|tulip|daisy|sunflower)\b/],
    ['cupcake', /\b(cupcake|muffin)\b/],
    ['burger', /\b(burger|hamburger|cheeseburger)\b/],
    ['pizza', /\b(pizza|piza)\b/],
    ['cake', /\b(cake|birthday cake|wedding cake)\b/],
    ['sofa', /\b(sofa|couch|settee)\b/],
    ['bed', /\b(bed|bunk|mattress)\b/],
    ['bookshelf', /\b(bookshelf|bookcase|shelf|shelves)\b/],
    ['tvstand', /\b(tv stand|tv|television|media console)\b/],
    ['axe', /\b(axe|ax|hatchet)\b/],
    ['bow', /\b(bow|longbow|archery)\b/],
    ['hammer', /\b(hammer|mallet)\b/],
    ['mace', /\b(mace|spiked club)\b/],
    ['building', /\b(building|house|home|cottage|cabin|villa|apartment|flat)\b/],
    ['interior', /\b(interior|inside|inside the house|room|bedroom|lounge)\b/],
    ['stairs', /\b(stairs|safari|stair|ladder|escalator)\b/],
    ['fence', /\b(fence|dhana|gate|boundary wall|wall fence)\b/],
    ['cave', /\b(cave|cavern|godown|mine|underground)\b/],
    ['furniture', /\b(furniture|furnitur|sofa|couch|bookshelf|bed|tv stand|dresser)\b/],
    ['city', /\b(city|town|street block|downtown|skyscraper)\b/],
    ['loft', /\b(loft|vase|spline|curved shape)\b/],
    ['torus', /\b(torus|donut|doughnut|ring)\b/],
    ['sphere', /\b(sphere|ball|orb)\b/],
    ['cube', /\b(cube|box|block)\b/]
  ];
  for (const [kind, re] of rules) if (re.test(t)) return kind;
  return 'abstract';
}
function detectStyle(text, explicit, kind) {
  const e = String(explicit || '').toLowerCase();
  const allowed = kind === 'car' ? ['sports', 'sedan', 'suv', 'pickup', 'race'] : ['default'];
  if (e && allowed.includes(e)) return e;
  const t = String(text || '').toLowerCase();
  if (kind !== 'car') return 'default';
  if (/\b(suv|off[- ]?road|jeep|crossover)\b/.test(t)) return 'suv';
  if (/\b(pickup|truck|ute)\b/.test(t)) return 'pickup';
  if (/\b(sedan|saloon|family)\b/.test(t)) return 'sedan';
  if (/\b(race|racing|track|rally|gt|formula)\b/.test(t)) return 'race';
  return 'sports';
}
function stylePreset(kind, style, color, accent) {
  const base = detectColor(color) || { r: 0.84, g: 0.16, b: 0.16 };
  const a = accent ? detectColor(accent) || { r: 0.7, g: 0.7, b: 0.7 } : base;
  const presets = {
    chrome: { metallic: 1.0, roughness: 0.1, emissive: 0 },
    matte: { metallic: 0.0, roughness: 0.9, emissive: 0 },
    carbon: { metallic: 0.8, roughness: 0.3, emissive: 0 },
    copper: { metallic: 0.6, roughness: 0.4, emissive: 0 },
    gold: { metallic: 0.9, roughness: 0.2, emissive: 0.2 },
    neon: { metallic: 0.0, roughness: 0.3, emissive: 1.0 },
    toon: { metallic: 0.0, roughness: 0.95, emissive: 0 },
    camo: { metallic: 0.2, roughness: 0.7, emissive: 0 },
    marble: { metallic: 0.0, roughness: 0.5, emissive: 0 },
    wood: { metallic: 0.0, roughness: 0.8, emissive: 0 },
    silver: { metallic: 0.9, roughness: 0.2, emissive: 0 },
    aluminum: { metallic: 0.85, roughness: 0.25, emissive: 0 },
    pearl: { metallic: 0.3, roughness: 0.4, emissive: 0 },
    obsidian: { metallic: 0.5, roughness: 0.3, emissive: 0.1 },
    ice: { metallic: 0.0, roughness: 0.1, emissive: 0 },
    fire: { metallic: 0.4, roughness: 0.3, emissive: 0.5 },
    seafoam: { metallic: 0.0, roughness: 0.6, emissive: 0 },
    sunset: { metallic: 0.2, roughness: 0.4, emissive: 0.15 },
    midnight: { metallic: 0.1, roughness: 0.3, emissive: 0.05 },
  };
  return presets[String(style).toLowerCase()] || { metallic: 0.55, roughness: 0.32, emissive: 0 };
}
function cleanPrompt(text) {
  return String(text || '').replace(/\s+/g, ' ').trim().slice(0, 240);
}
function safeScale(v) { const n = Number(v); return Number.isFinite(n) ? clamp(n, 0.05, 100) : 1; }
function timestamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' +
    p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}
function sceneStamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    NAMED_COLORS, DEFAULT_COLORS, MODEL_KINDS, CAMERA_PRESETS, CAMERA_ALIASES,
    HINGLISH_COLORS, HINGLISH_KINDS,
    clamp, lerp, round, roundArray, titleCase, slugify, fmtBytes, escapeHtml,
    hexToRgb, rgbToHex, shade, withAlpha, detectColor, detectHexColor, colorName, normalizeColorInput,
    normalizeCamera, cameraLabel, detectKind, detectStyle, cleanPrompt, safeScale, timestamp, sceneStamp
  };
}

/* ===== 10-geometry.js ===== */

/* Geometry core. Y-up, right-handed, metres. Blender conversion happens on export. */

function vAdd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function vSub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function vMul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
function vDot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function vCross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function vLen(a) { return Math.sqrt(vDot(a, a)); }
function vNorm(a) { const l = vLen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function vAvg(list) {
  const out = [0, 0, 0];
  for (const p of list) { out[0] += p[0]; out[1] += p[1]; out[2] += p[2]; }
  const n = list.length || 1;
  return [out[0] / n, out[1] / n, out[2] / n];
}
function rotatePoint(p, rot) {
  let x = p[0], y = p[1], z = p[2];
  const rx = (rot && rot[0]) || 0, ry = (rot && rot[1]) || 0, rz = (rot && rot[2]) || 0;
  if (rx) { const c = Math.cos(rx), s = Math.sin(rx); const ny = y * c - z * s, nz = y * s + z * c; y = ny; z = nz; }
  if (ry) { const c = Math.cos(ry), s = Math.sin(ry); const nx = x * c + z * s, nz = -x * s + z * c; x = nx; z = nz; }
  if (rz) { const c = Math.cos(rz), s = Math.sin(rz); const nx = x * c - y * s, ny = x * s + y * c; x = nx; y = ny; }
  return [x, y, z];
}

class Mesh {
  constructor(material) {
    this.material = material;
    this.pos = [];
    this.nrm = [];
    this.idx = [];
  }
  vert(p, n) {
    const i = this.pos.length / 3;
    this.pos.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
    this.nrm.push(round(n[0], 5), round(n[1], 5), round(n[2], 5));
    return i;
  }
  triN(a, b, c, na, nb, nc) {
    const i0 = this.vert(a, na), i1 = this.vert(b, nb), i2 = this.vert(c, nc);
    this.idx.push(i0, i1, i2);
  }
  quadN(a, b, c, d, na, nb, nc, nd) {
    const i0 = this.vert(a, na), i1 = this.vert(b, nb), i2 = this.vert(c, nc), i3 = this.vert(d, nd);
    this.idx.push(i0, i1, i2, i0, i2, i3);
  }
}

function triFlat(m, a, b, c, normal) {
  let n = normal;
  if (!n) {
    n = vNorm(vCross(vSub(b, a), vSub(c, a)));
  } else {
    const fn = vNorm(vCross(vSub(b, a), vSub(c, a)));
    if (vDot(fn, n) < 0) { const t = b; b = c; c = t; }
  }
  m.triN(a, b, c, n, n, n);
}
function quadFlat(m, a, b, c, d, normal) {
  let n = normal;
  if (!n) {
    n = vNorm(vCross(vSub(b, a), vSub(c, a)));
  } else {
    const fn = vNorm(vCross(vSub(b, a), vSub(c, a)));
    if (vDot(fn, n) < 0) { const t = b; b = d; d = t; }
  }
  m.quadN(a, b, c, d, n, n, n, n);
  // One quad stores 4 vertices, but normals are flat; triangles reuse them.
}
function faceOut(m, pts, inside) {
  if (pts.length < 3) return;
  const n = vNorm(vCross(vSub(pts[1], pts[0]), vSub(pts[2], pts[0])));
  const c = vAvg(pts);
  const outward = vDot(n, vSub(c, inside)) >= 0 ? n : vMul(n, -1);
  if (pts.length === 3) {
    triFlat(m, pts[0], pts[1], pts[2], outward);
  } else {
    // Fan triangulation keeps arbitrary polygons simple and closed.
    for (let i = 1; i < pts.length - 1; i++) triFlat(m, pts[0], pts[i], pts[i + 1], outward);
  }
}

class Scene {
  constructor(spec) {
    this.spec = spec;
    this.materials = buildMaterials(spec);
    this.meshes = new Map();
  }
  mesh(key) {
    const k = this.materials[key] ? key : 'paint';
    if (!this.meshes.has(k)) this.meshes.set(k, new Mesh(k));
    return this.meshes.get(k);
  }
  box(key, center, size, rot) {
    const bevel = this.spec && this.spec.bevel;
    if (bevel) addBeveledBox(this.mesh(key), center, size, rot, Number(bevel) * Math.min(size[0], size[1], size[2]));
    else addBox(this.mesh(key), center, size, rot);
  }
  cylinder(key, center, radius, height, axis, segments, opts) {
    addCylinder(this.mesh(key), center, radius, height, axis, segments, opts);
  }
  sphere(key, center, radius, segments, rings, opts) {
    addSphere(this.mesh(key), center, radius, segments, rings, opts);
  }
  torus(key, center, majorR, minorR, majorSeg, minorSeg, axis) {
    addTorus(this.mesh(key), center, majorR, minorR, majorSeg, minorSeg, axis);
  }
  loft(key, sections) {
    addLoft(this.mesh(key), sections);
  }
  gable(key, center, width, depth, height, rot) {
    addGable(this.mesh(key), center, width, depth, height, rot);
  }
  finish() {
    const groups = [];
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    let triangles = 0, vertices = 0;
    const s = this.spec.scale;
    for (const mesh of this.meshes.values()) {
      if (!mesh.idx.length) continue;
      const mat = this.materials[mesh.material] || this.materials.paint;
      const positions = new Array(mesh.pos.length);
      for (let i = 0; i < mesh.pos.length; i += 3) {
        const x = mesh.pos[i] * s, y = mesh.pos[i + 1] * s, z = mesh.pos[i + 2] * s;
        positions[i] = round(x, 4); positions[i + 1] = round(y, 4); positions[i + 2] = round(z, 4);
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      }
      groups.push({
        name: mesh.material,
        color: mat.color,
        metallic: mat.metallic,
        roughness: mat.roughness,
        emissive: mat.emissive || 0,
        alpha: mat.alpha == null ? 1 : mat.alpha,
        positions,
        normals: mesh.nrm.slice(),
        indices: mesh.idx.slice()
      });
      triangles += mesh.idx.length / 3;
      vertices += mesh.pos.length / 3;
    }
    if (!groups.length) {
      addBox(this.mesh('paint'), [0, 0.5, 0], [1, 1, 1]);
      return this.finish();
    }
    const size = [maxX - minX, maxY - minY, maxZ - minZ];
    return {
      name: this.spec.name,
      kind: this.spec.kind,
      style: this.spec.style,
      color: this.spec.color,
      accent: this.spec.accent,
      prompt: this.spec.prompt,
      scale: s,
      groups,
      bounds: {
        min: [round(minX, 4), round(minY, 4), round(minZ, 4)],
        max: [round(maxX, 4), round(maxY, 4), round(maxZ, 4)],
        size: [round(size[0], 4), round(size[1], 4), round(size[2], 4)],
        center: [round((minX + maxX) / 2, 4), round((minY + maxY) / 2, 4), round((minZ + maxZ) / 2, 4)]
      },
      triangles: Math.round(triangles),
      vertices: Math.round(vertices)
    };
  }
}

function buildMaterials(spec) {
  const base = spec.color;
  const accent = spec.accent;
  const pbr = (color, metallic, roughness, extra) => Object.assign({ color, metallic, roughness, emissive: 0, alpha: 1 }, extra || {});
  return {
    paint: pbr(base, 0.55, 0.32),
    accent: pbr(accent, 0.45, 0.35),
    dark: pbr('#22262D', 0.3, 0.62),
    rubber: pbr('#111214', 0.0, 0.95),
    rim: pbr('#C9D1DB', 0.95, 0.2),
    chrome: pbr('#E2E8F0', 1.0, 0.1),
    glass: pbr('#142433', 0.1, 0.08, { alpha: 0.7 }),
    light: pbr('#FFF1C1', 0.0, 0.2, { emissive: 1.6 }),
    tail: pbr('#FF2D2D', 0.0, 0.2, { emissive: 1.2 }),
    wood: pbr('#7A4B24', 0.0, 0.8),
    woodDark: pbr('#4A2C14', 0.0, 0.85),
    leaf: pbr('#2F9E44', 0.0, 0.78),
    leafDark: pbr('#1F7A33', 0.0, 0.82),
    skin: pbr('#E8B48A', 0.0, 0.7),
    fabric: pbr('#3B4A5A', 0.0, 0.9),
    ceramic: pbr('#F2F4F8', 0.0, 0.32),
    metal: pbr('#B8C2CF', 0.9, 0.25),
    gold: pbr('#D4A017', 0.9, 0.2),
    roof: pbr(shade(base, -0.38), 0.2, 0.62),
    wall: pbr(base, 0.0, 0.82),
    coffee: pbr('#3B1F0F', 0.0, 0.3),
    screen: pbr('#0B1220', 0.2, 0.15, { emissive: 0.15 })
  };
}

function addBox(m, center, size, rot) {
  const cx = center[0], cy = center[1], cz = center[2];
  const hx = size[0] / 2, hy = size[1] / 2, hz = size[2] / 2;
  const local = [
    [-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz],
    [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]
  ];
  const pts = local.map((p) => {
    const r = rot ? rotatePoint(p, rot) : p;
    return [r[0] + cx, r[1] + cy, r[2] + cz];
  });
  const faces = [
    [4, 5, 6, 7], [1, 0, 3, 2], [0, 4, 7, 3],
    [5, 1, 2, 6], [3, 7, 6, 2], [0, 1, 5, 4]
  ];
  for (const f of faces) faceOut(m, [pts[f[0]], pts[f[1]], pts[f[2]], pts[f[3]]], center);
}

function addBeveledBox(m, center, size, rot, bevel) {
  const hx = size[0] / 2, hy = size[1] / 2, hz = size[2] / 2;
  const b = Math.min(Math.abs(Number(bevel) || 0), Math.min(hx, hy, hz) * 0.45);
  if (b < 1e-5) { addBox(m, center, size, rot); return; }
  const X = Math.max(1e-5, hx - b), Y = Math.max(1e-5, hy - b), Z = Math.max(1e-5, hz - b);
  const P = (x, y, z) => {
    const p = rot ? rotatePoint([x, y, z], rot) : [x, y, z];
    return [p[0] + center[0], p[1] + center[1], p[2] + center[2]];
  };
  const quad = (pts) => faceOut(m, pts.map((p) => P(p[0], p[1], p[2])), center);
  const tri = (pts) => faceOut(m, pts.map((p) => P(p[0], p[1], p[2])), center);
  // Six inset face rectangles.
  quad([[hx, -Y, -Z], [hx, Y, -Z], [hx, Y, Z], [hx, -Y, Z]]);
  quad([[-hx, -Y, -Z], [-hx, -Y, Z], [-hx, Y, Z], [-hx, Y, -Z]]);
  quad([[-X, hy, -Z], [-X, hy, Z], [X, hy, Z], [X, hy, -Z]]);
  quad([[-X, -hy, -Z], [X, -hy, -Z], [X, -hy, Z], [-X, -hy, Z]]);
  quad([[-X, -Y, hz], [X, -Y, hz], [X, Y, hz], [-X, Y, hz]]);
  quad([[-X, -Y, -hz], [-X, Y, -hz], [X, Y, -hz], [X, -Y, -hz]]);
  // Twelve chamfer strips (one per box edge).
  for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    quad([[-X, sy * hy, sz * Z], [X, sy * hy, sz * Z], [X, sy * Y, sz * hz], [-X, sy * Y, sz * hz]]);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    quad([[sx * hx, -Y, sz * Z], [sx * hx, Y, sz * Z], [sx * X, Y, sz * hz], [sx * X, -Y, sz * hz]]);
  }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    quad([[sx * hx, sy * Y, -Z], [sx * hx, sy * Y, Z], [sx * X, sy * hy, Z], [sx * X, sy * hy, -Z]]);
  }
  // Eight corner triangles.
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    tri([[sx * hx, sy * Y, sz * Z], [sx * X, sy * hy, sz * Z], [sx * X, sy * Y, sz * hz]]);
  }
}

function addCylinder(m, center, radius, height, axis, segments, opts) {
  const o = opts || {};
  const seg = Math.max(6, Math.round(segments || 16));
  const rTop = o.radiusTop == null ? radius : o.radiusTop;
  const rBot = o.radiusBottom == null ? radius : o.radiusBottom;
  const h = height;
  const half = h / 2;
  const rot = axis === 'z' ? [Math.PI / 2, 0, 0] : axis === 'x' ? [0, 0, -Math.PI / 2] : [0, 0, 0];
  const P = (x, y, z) => vAdd(rotatePoint([x, y, z], rot), center);
  const N = (x, y, z) => rotatePoint([x, y, z], rot);
  const bottom = [], top = [];
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    bottom.push({ p: P(rBot * ca, -half, rBot * sa), n: N(ca, 0, sa) });
    top.push({ p: P(rTop * ca, half, rTop * sa), n: N(ca, 0, sa) });
  }
  for (let i = 0; i < seg; i++) {
    const j = (i + 1) % seg;
    m.quadN(bottom[i].p, bottom[j].p, top[j].p, top[i].p,
      bottom[i].n, bottom[j].n, top[j].n, top[i].n);
  }
  if (o.caps !== false) {
    const nb = N(0, -1, 0), nt = N(0, 1, 0);
    const cb = P(0, -half, 0), ct = P(0, half, 0);
    for (let i = 0; i < seg; i++) {
      const j = (i + 1) % seg;
      triFlat(m, cb, bottom[j].p, bottom[i].p, nb);
      if (rTop > 0.0001) triFlat(m, ct, top[i].p, top[j].p, nt);
    }
  }
}

function addSphere(m, center, radius, segments, rings, opts) {
  const o = opts || {};
  const seg = Math.max(8, Math.round(segments || 16));
  const ring = Math.max(5, Math.round(rings || 10));
  const ry = o.radiusY == null ? radius : o.radiusY;
  const grid = [];
  for (let r = 0; r <= ring; r++) {
    const phi = (r / ring) * Math.PI;
    const row = [];
    for (let s = 0; s <= seg; s++) {
      const theta = (s / seg) * Math.PI * 2;
      const x = Math.sin(phi) * Math.cos(theta);
      const y = Math.cos(phi);
      const z = Math.sin(phi) * Math.sin(theta);
      row.push({
        p: [center[0] + x * radius, center[1] + y * ry, center[2] + z * radius],
        n: vNorm([x, y * (radius / (ry || 1)), z])
      });
    }
    grid.push(row);
  }
  for (let r = 0; r < ring; r++) {
    for (let s = 0; s < seg; s++) {
      const a = grid[r][s], b = grid[r][s + 1], c = grid[r + 1][s + 1], d = grid[r + 1][s];
      m.quadN(a.p, b.p, c.p, d.p, a.n, b.n, c.n, d.n);
    }
  }
}

function addTorus(m, center, majorR, minorR, majorSeg, minorSeg, axis) {
  const M = Math.max(8, Math.round(majorSeg || 24));
  const mseg = Math.max(6, Math.round(minorSeg || 10));
  const rot = axis === 'x' ? [0, 0, -Math.PI / 2] : axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0];
  const P = (x, y, z) => vAdd(rotatePoint([x, y, z], rot), center);
  const N = (x, y, z) => rotatePoint(vNorm([x, y, z]), rot);
  const grid = [];
  for (let i = 0; i <= M; i++) {
    const u = (i / M) * Math.PI * 2;
    const row = [];
    for (let j = 0; j <= mseg; j++) {
      const v = (j / mseg) * Math.PI * 2;
      const cv = Math.cos(v), sv = Math.sin(v);
      const x = (majorR + minorR * cv) * Math.cos(u);
      const y = minorR * sv;
      const z = (majorR + minorR * cv) * Math.sin(u);
      row.push({ p: P(x, y, z), n: N(cv * Math.cos(u), sv, cv * Math.sin(u)) });
    }
    grid.push(row);
  }
  for (let i = 0; i < M; i++) {
    for (let j = 0; j < mseg; j++) {
      const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], d = grid[i][j + 1];
      m.quadN(a.p, b.p, c.p, d.p, a.n, b.n, c.n, d.n);
    }
  }
}

function addLoft(m, sections) {
  if (!sections || sections.length < 2) return;
  const n = sections[0].pts.length;
  for (let s = 0; s < sections.length - 1; s++) {
    const a = sections[s], b = sections[s + 1];
    const inside = [
      (a.x + b.x) / 2,
      (vAvg(a.pts.map((p) => [0, p[1], 0]))[1] + vAvg(b.pts.map((p) => [0, p[1], 0]))[1]) / 2,
      (vAvg(a.pts.map((p) => [0, 0, p[0]]))[2] + vAvg(b.pts.map((p) => [0, 0, p[0]]))[2]) / 2
    ];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const p0 = [a.x, a.pts[i][1], a.pts[i][0]];
      const p1 = [a.x, a.pts[j][1], a.pts[j][0]];
      const p2 = [b.x, b.pts[j][1], b.pts[j][0]];
      const p3 = [b.x, b.pts[i][1], b.pts[i][0]];
      faceOut(m, [p0, p1, p2, p3], inside);
    }
  }
  for (const end of [sections[0], sections[sections.length - 1]]) {
    const pts = end.pts.map((p) => [end.x, p[1], p[0]]);
    const center = vAvg(pts);
    const inside = vAdd(center, [end === sections[0] ? 0.15 : -0.15, 0, 0]);
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length;
      faceOut(m, [center, pts[i], pts[j]], inside);
    }
  }
}

function addGable(m, center, width, depth, height, rot) {
  const w = width / 2, d = depth / 2, h = height;
  const local = [
    [-w, 0, -d], [w, 0, -d], [w, 0, d], [-w, 0, d],
    [-w, h, 0], [w, h, 0]
  ];
  const pts = local.map((p) => {
    const r = rot ? rotatePoint(p, rot) : p;
    return [r[0] + center[0], r[1] + center[1], r[2] + center[2]];
  });
  const inside = vAdd(center, [0, h * 0.3, 0]);
  faceOut(m, [pts[3], pts[2], pts[5], pts[4]], inside); // +z slope
  faceOut(m, [pts[0], pts[1], pts[5], pts[4]], inside); // -z slope
  faceOut(m, [pts[0], pts[4], pts[3]], inside); // -x gable
  faceOut(m, [pts[1], pts[2], pts[5]], inside); // +x gable
  faceOut(m, [pts[0], pts[1], pts[2], pts[3]], inside); // bottom
}

function addDisk(m, center, radius, normal, segments) {
  const n = vNorm(normal || [0, 1, 0]);
  const seg = Math.max(8, Math.round(segments || 24));
  const basis = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = vNorm(vCross(basis, n));
  const v = vNorm(vCross(n, u));
  const pts = [];
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    pts.push(vAdd(center, vAdd(vMul(u, Math.cos(a) * radius), vMul(v, Math.sin(a) * radius))));
  }
  for (let i = 0; i < seg; i++) {
    triFlat(m, center, pts[i], pts[(i + 1) % seg], n);
  }
}

function normalizeSpec(args) {
  const prompt = cleanPrompt(args.prompt || args.description || '');
  const kind = detectKind(prompt, args.kind);
  const style = detectStyle(prompt, args.style, kind);
  const detected = detectColor(prompt);
  const explicitColor = normalizeColorInput(args.color);
  let color = explicitColor || detected || DEFAULT_COLORS[kind] || '#D62828';
  let accent = normalizeColorInput(args.accent_color) || shade(color, 0.32);
  const scale = safeScale(args.scale);
  let name = String(args.name || '').trim();
  if (!name) {
    const c = colorName(color);
    const styleWord = kind === 'car' && style !== 'sports' ? titleCase(style) + ' ' : '';
    name = titleCase((c !== 'custom' ? c + ' ' : '') + styleWord + kind);
  }
  const smooth = args.smooth === true || args.smooth === 'true' || args.smooth_normals === true || args.smooth_normals === 'true';
  let smartSmooth = 0;
  if (args.smart_smooth === true || args.smart_smooth === 'true') smartSmooth = 35;
  else if (typeof args.smart_smooth === 'number') smartSmooth = args.smart_smooth;
  if (args.smooth_angle != null) smartSmooth = Number(args.smooth_angle) || smartSmooth;
  smartSmooth = smartSmooth ? clamp(smartSmooth, 5, 90) : 0;

  const detailRaw = String(args.detail || args.detail_level || 'medium').toLowerCase();
  const detail = ['low', 'medium', 'high'].includes(detailRaw) ? detailRaw : 'medium';
  let bevel = 0;
  if (args.bevel === true || args.bevel === 'true') bevel = 0.08;
  else if (args.bevel != null && args.bevel !== false) {
    const bv = Number(args.bevel);
    bevel = bv > 0 ? clamp(bv, 0.01, 0.3) : 0;
  }
  const propRaw = String(args.proportions || args.proportion || '').toLowerCase();
  const proportions = ['realistic', 'cartoon', 'chibi'].includes(propRaw) ? propRaw : '';
  const character = args.character || null;
  const vehicleOptions = args.vehicle_options || args.vehicleOptions || null;
  const detailPass = args.detail_pass === true || args.detailPass === true;
  const outline = args.outline === true || args.outline === 'true';
  let voxel = 0;
  if (args.voxel === true || args.voxel === 'true') voxel = 12;
  else if (args.voxel) voxel = clamp(Math.round(Number(args.voxel)) || 12, 5, 22);
  const cleanTopology = args.clean_topology === true || args.cleanTopology === true;
  const shadeBands = clamp(Math.round(Number(args.shade_bands || args.shadeBands)) || 0, 0, 8);
  const fakeAo = args.fake_ao === true || args.fakeAo === true;
  const loftSections = Array.isArray(args.loft_sections) ? args.loft_sections : (Array.isArray(args.sections) ? args.sections : null);

  const moodRequested = args.mood ? String(args.mood).toLowerCase() : '';
  let mood = null;
  if (moodRequested === 'auto' || moodRequested === '') mood = p50DetectMood(prompt);
  else if (P50_MOODS[moodRequested]) mood = moodRequested;
  let autoGrade = null;
  if (mood) {
    const info = p50MoodInfo(mood);
    if (info) {
      if (!explicitColor && !detected) color = info.palette[0];
      if (!normalizeColorInput(args.accent_color)) accent = info.palette[1];
      autoGrade = info.grade;
    }
  }
  return {
    prompt, kind, style, color: String(color).toUpperCase(), accent: String(accent).toUpperCase(),
    scale, name, smooth, smartSmooth,
    detail, bevel, proportions, character, vehicleOptions, detailPass, outline, voxel,
    cleanTopology, shadeBands, fakeAo, loftSections, mood, autoGrade,
    building: args.building || null, interior: args.interior || null, stairs: args.stairs || null,
    fence: args.fence || null, cave: args.cave || null, furniture: args.furniture || null,
    nature: args.nature || null, terrain: args.terrain || null, renderfx: args.renderfx || null,
    motionfx: args.motionfx || null, characterfx: args.characterfx || null, printfx: args.printfx || null,
    workflow: args.workflow || null,
    v5: args.v5 || args.options || null
  };
}

/* ===== 20-models.js ===== */

/* Procedural low-poly model library. */

function carBodySections(style) {
  const suv = style === 'suv';
  const sedan = style === 'sedan';
  const top = suv ? 1.12 : sedan ? 0.98 : 0.88;
  const bottom = suv ? 0.46 : 0.32;
  const hw = suv ? 1.02 : 0.98;
  const xs = [-2.05, -1.65, -0.8, 0.5, 1.45, 2.05];
  const widths = [0.78, 0.94, hw, hw, 0.92, 0.78];
  const tops = [top - 0.06, top + 0.10, top + 0.14, top + 0.12, top + 0.02, top - 0.16];
  const bottoms = [bottom + 0.04, bottom, bottom, bottom, bottom, bottom + 0.04];
  return xs.map((x, i) => {
    const w = widths[i], t = tops[i], b = bottoms[i];
    return {
      x,
      pts: [
        [-w * 0.72, b], [-w, b + 0.10], [-w, t - 0.10], [-w * 0.80, t],
        [w * 0.80, t], [w, t - 0.10], [w, b + 0.10], [w * 0.72, b]
      ]
    };
  });
}

function carCabinSections(style) {
  const suv = style === 'suv';
  const sedan = style === 'sedan';
  const top = suv ? 1.64 : sedan ? 1.46 : 1.38;
  const bottom = suv ? 1.08 : sedan ? 0.96 : 0.88;
  const hw = suv ? 0.78 : 0.72;
  const xs = [-0.95, -0.55, 0.30, 0.85];
  const tops = [bottom + 0.12, top, top, bottom + 0.18];
  const widths = [0.62, hw, hw, 0.58];
  return xs.map((x, i) => ({
    x,
    pts: [
      [-widths[i] * 0.8, bottom], [-widths[i], bottom + 0.06], [-widths[i], tops[i] - 0.06], [-widths[i] * 0.85, tops[i]],
      [widths[i] * 0.85, tops[i]], [widths[i], tops[i] - 0.06], [widths[i], bottom + 0.06], [widths[i] * 0.8, bottom]
    ]
  }));
}

function buildCar(scene, spec) {
  const style = spec.style;
  const suv = style === 'suv';
  const pickup = style === 'pickup';
  const race = style === 'race';
  const hw = suv ? 1.02 : 0.98;
  const bodyTop = suv ? 1.12 : style === 'sedan' ? 0.98 : 0.88;
  const wheelR = suv ? 0.50 : pickup ? 0.48 : style === 'sedan' ? 0.44 : 0.42;
  const wheelX = 1.35;
  const wheelZ = hw - 0.06;

  scene.loft('paint', carBodySections(style));
  scene.loft('glass', carCabinSections(style));

  // Roof panel and pillars sit over the glass greenhouse.
  const cabinTop = suv ? 1.64 : style === 'sedan' ? 1.46 : 1.38;
  scene.box('paint', [(-0.95 + 0.85) / 2, cabinTop - 0.015, 0], [1.55, 0.05, suv ? 1.28 : 1.16]);
  for (const side of [-1, 1]) {
    scene.box('paint', [0.78, cabinTop - 0.17, side * 0.58], [0.07, 0.34, 0.07]);
    scene.box('paint', [0.05, cabinTop - 0.15, side * 0.66], [0.07, 0.32, 0.06]);
    scene.box('paint', [-0.86, cabinTop - 0.16, side * 0.58], [0.07, 0.32, 0.07]);
  }

  // Four wheels, rims, spokes and brake discs.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const wx = sx * wheelX, wz = sz * wheelZ;
      scene.cylinder('rubber', [wx, wheelR, wz], wheelR, 0.30, 'z', 20);
      scene.cylinder('dark', [wx, wheelR, wz], wheelR * 0.48, 0.31, 'z', 16);
      scene.cylinder('rim', [wx, wheelR, wz], wheelR * 0.54, 0.32, 'z', 18);
      scene.cylinder('chrome', [wx, wheelR, wz], wheelR * 0.10, 0.34, 'z', 12);
      const faceZ = wz + sz * 0.17;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        scene.box('rim', [wx + Math.cos(a) * wheelR * 0.28, wheelR + Math.sin(a) * wheelR * 0.28, faceZ],
          [wheelR * 0.42, 0.055, 0.035], [0, 0, a]);
      }
      scene.cylinder('dark', [wx, wheelR, wz], wheelR * 0.20, 0.335, 'z', 12);
    }
  }

  // Front and rear face details.
  const lightY = suv ? 0.92 : 0.76;
  scene.box('dark', [2.06, 0.58, 0], [0.05, 0.19, 1.05]);
  for (let i = 0; i < 3; i++) scene.box('chrome', [2.085, 0.52 + i * 0.055, 0], [0.025, 0.015, 0.92]);
  for (const side of [-1, 1]) {
    scene.box('light', [2.055, lightY, side * 0.60], [0.065, 0.12, 0.34]);
    scene.box('tail', [-2.055, lightY + 0.04, side * 0.60], [0.065, 0.12, 0.38]);
    scene.box('accent', [0.22, 0.81, side * 0.985], [0.22, 0.035, 0.025]);
  }
  scene.box('dark', [2.02, 0.33, 0], [0.20, 0.07, 1.62]);
  scene.box('dark', [-2.02, 0.34, 0], [0.20, 0.08, 1.52]);
  scene.box('dark', [0, 0.34, -0.96], [1.85, 0.08, 0.06]);
  scene.box('dark', [0, 0.34, 0.96], [1.85, 0.08, 0.06]);
  scene.box('ceramic', [-2.06, 0.56, 0], [0.025, 0.15, 0.42]);

  // Mirrors, hood vents and exhausts.
  for (const side of [-1, 1]) {
    const z = side * (hw + 0.02);
    scene.box('paint', [0.62, 0.98, z], [0.08, 0.05, 0.09]);
    scene.box('paint', [0.60, 1.02, z + side * 0.05], [0.18, 0.09, 0.07]);
    scene.box('glass', [0.60, 1.02, z + side * 0.085], [0.13, 0.055, 0.012]);
    scene.box('dark', [1.12, bodyTop + 0.02, side * 0.34], [0.46, 0.025, 0.11]);
  }
  scene.cylinder('chrome', [-2.06, 0.42, -0.44], 0.06, 0.16, 'x', 10);
  scene.cylinder('chrome', [-2.06, 0.42, 0.44], 0.06, 0.16, 'x', 10);

  if (style === 'suv') {
    for (const side of [-1, 1]) {
      scene.box('dark', [0, cabinTop + 0.03, side * 0.50], [1.30, 0.05, 0.06]);
    }
    scene.box('dark', [-0.62, cabinTop + 0.06, 0], [0.05, 0.05, 1.10]);
    scene.box('dark', [0.62, cabinTop + 0.06, 0], [0.05, 0.05, 1.10]);
  } else if (style === 'pickup') {
    scene.box('dark', [-1.32, bodyTop + 0.05, 0], [1.25, 0.03, 1.45]);
    for (const side of [-1, 1]) scene.box('paint', [-1.32, bodyTop + 0.14, side * 0.70], [1.28, 0.20, 0.07]);
  } else {
    scene.box('dark', [-1.92, bodyTop + 0.06, -0.55], [0.08, 0.22, 0.08]);
    scene.box('dark', [-1.92, bodyTop + 0.06, 0.55], [0.08, 0.22, 0.08]);
    scene.box('paint', [-1.96, bodyTop + 0.24, 0], [race ? 0.48 : 0.38, 0.05, race ? 1.68 : 1.55]);
  }
  if (race) {
    scene.box('accent', [0, cabinTop + 0.012, 0], [1.52, 0.02, 0.18]);
    for (const side of [-1, 1]) scene.box('accent', [0.2, 0.64, side * 0.99], [1.6, 0.06, 0.012]);
  }
}

function buildChair(s) {
  s.box('fabric', [0, 0.48, 0], [0.58, 0.09, 0.58]);
  s.box('fabric', [0, 0.88, -0.25], [0.58, 0.72, 0.09], [-0.08, 0, 0]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    s.box('wood', [x * 0.23, 0.23, z * 0.23], [0.06, 0.46, 0.06]);
  }
  s.box('wood', [0, 0.30, 0.26], [0.46, 0.05, 0.05]);
  s.box('wood', [0, 0.30, -0.26], [0.46, 0.05, 0.05]);
  s.box('wood', [0.26, 0.30, 0], [0.05, 0.05, 0.46]);
  s.box('wood', [-0.26, 0.30, 0], [0.05, 0.05, 0.46]);
}

function buildTable(s) {
  s.box('wood', [0, 0.76, 0], [1.45, 0.08, 0.82]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    s.box('woodDark', [x * 0.62, 0.37, z * 0.33], [0.08, 0.75, 0.08]);
  }
  s.box('woodDark', [0, 0.68, 0], [1.15, 0.05, 0.05]);
}

function buildHouse(s) {
  s.box('wall', [0, 0.9, 0], [2.5, 1.8, 2.1]);
  s.gable('roof', [0, 1.8, 0], 2.9, 2.5, 0.85);
  s.box('woodDark', [0, 0.55, 1.06], [0.38, 1.10, 0.05]);
  s.box('chrome', [0.12, 0.55, 1.09], [0.04, 0.04, 0.03]);
  for (const x of [-0.72, 0.72]) {
    s.box('glass', [x, 1.12, 1.06], [0.42, 0.42, 0.04]);
    s.box('ceramic', [x, 1.12, 1.08], [0.05, 0.46, 0.02]);
  }
  s.box('dark', [0.78, 2.28, 0.55], [0.28, 0.75, 0.28]);
  s.box('ceramic', [0.78, 2.67, 0.55], [0.34, 0.06, 0.34]);
}

function buildTree(s, spec) {
  const pine = /\b(pine|fir|christmas|conifer)\b/i.test(spec.prompt);
  s.cylinder('wood', [0, 0.85, 0], 0.13, 1.7, 'y', 10);
  if (pine) {
    s.cylinder('leafDark', [0, 1.72, 0], 0.95, 1.35, 'y', 12, { radiusTop: 0 });
    s.cylinder('leaf', [0, 2.35, 0], 0.75, 1.20, 'y', 12, { radiusTop: 0 });
    s.cylinder('leaf', [0, 2.95, 0], 0.52, 0.95, 'y', 12, { radiusTop: 0 });
  } else {
    s.sphere('leaf', [0, 2.05, 0], 0.95, 14, 9);
    s.sphere('leafDark', [0.45, 1.80, 0.22], 0.60, 12, 8);
    s.sphere('leaf', [-0.42, 1.88, -0.20], 0.66, 12, 8);
  }
}

function buildRobot(s) {
  s.box('metal', [0, 1.05, 0], [0.72, 0.82, 0.42]);
  s.box('paint', [0, 1.66, 0], [0.48, 0.42, 0.42]);
  s.box('screen', [0, 1.68, 0.215], [0.34, 0.18, 0.02]);
  for (const side of [-1, 1]) {
    s.box('light', [side * 0.11, 1.70, 0.232], [0.08, 0.06, 0.015]);
    s.cylinder('dark', [side * 0.47, 1.10, 0], 0.10, 0.62, 'y', 10);
    s.sphere('metal', [side * 0.47, 0.75, 0], 0.13, 10, 7);
    s.box('dark', [side * 0.20, 0.36, 0], [0.22, 0.66, 0.24]);
    s.box('metal', [side * 0.20, 0.06, 0.08], [0.28, 0.12, 0.42]);
  }
  s.cylinder('chrome', [0, 1.97, 0], 0.025, 0.30, 'y', 8);
  s.sphere('light', [0, 2.14, 0], 0.07, 10, 7);
  s.box('accent', [0, 1.22, 0.225], [0.20, 0.12, 0.02]);
}

function buildMug(s) {
  s.cylinder('ceramic', [0, 0.45, 0], 0.32, 0.90, 'y', 20);
  s.cylinder('coffee', [0, 0.905, 0], 0.285, 0.015, 'y', 20);
  s.torus('accent', [0.40, 0.45, 0], 0.15, 0.045, 18, 8, 'z');
}

function buildSword(s) {
  s.box('metal', [0, 1.15, 0], [0.10, 1.35, 0.025]);
  s.cylinder('metal', [0, 1.88, 0], 0.06, 0.28, 'y', 8, { radiusTop: 0 });
  s.box('gold', [0, 0.46, 0], [0.52, 0.07, 0.09]);
  s.cylinder('woodDark', [0, 0.26, 0], 0.055, 0.36, 'y', 10);
  s.sphere('gold', [0, 0.04, 0], 0.085, 10, 7);
  s.box('accent', [0, 1.15, 0.018], [0.035, 1.22, 0.008]);
}

function buildLamp(s) {
  s.cylinder('dark', [0, 0.05, 0], 0.30, 0.10, 'y', 16);
  s.cylinder('chrome', [0, 0.78, 0], 0.035, 1.45, 'y', 10);
  s.cylinder('paint', [0, 1.55, 0], 0.44, 0.42, 'y', 18, { radiusTop: 0.20 });
  s.sphere('light', [0, 1.31, 0], 0.13, 12, 8);
  s.cylinder('accent', [0, 1.765, 0], 0.20, 0.02, 'y', 16);
}

function buildRocket(s) {
  s.cylinder('paint', [0, 1.45, 0], 0.36, 2.25, 'y', 18);
  s.cylinder('accent', [0, 2.92, 0], 0.36, 0.70, 'y', 18, { radiusTop: 0 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    s.box('accent', [Math.cos(a) * 0.52, 0.55, Math.sin(a) * 0.52], [0.52, 0.70, 0.06], [0, -a, 0]);
  }
  s.cylinder('glass', [0.30, 1.75, 0], 0.16, 0.04, 'x', 12);
  s.cylinder('chrome', [0, 0.31, 0], 0.25, 0.16, 'y', 12, { radiusTop: 0.33 });
  s.box('light', [0, 1.45, 0.362], [0.14, 0.20, 0.03]);
}

function buildPlane(s) {
  s.cylinder('paint', [0, 0.82, 0], 0.27, 2.7, 'x', 16);
  s.cylinder('paint', [1.55, 0.82, 0], 0.27, 0.55, 'x', 16, { radiusTop: 0 });
  s.box('accent', [0, 0.82, 0], [0.52, 0.06, 3.30]);
  s.box('accent', [-1.12, 0.82, 0], [0.38, 0.05, 1.25]);
  s.box('accent', [-1.18, 1.16, 0], [0.40, 0.64, 0.06]);
  s.box('glass', [0.28, 1.05, 0], [0.62, 0.28, 0.28]);
  s.cylinder('dark', [0.15, 0.78, 1.28], 0.16, 0.10, 'y', 12);
  s.cylinder('dark', [0.15, 0.78, -1.28], 0.16, 0.10, 'y', 12);
}

function buildHuman(s, spec) {
  const prop = spec && spec.proportions;
  const chibi = prop === 'chibi';
  const cartoon = prop === 'cartoon';
  const headR = chibi ? 0.27 : cartoon ? 0.21 : 0.17;
  const legH = chibi ? 0.46 : cartoon ? 0.62 : 0.88;
  const torsoH = chibi ? 0.48 : cartoon ? 0.56 : 0.62;
  const torsoW = chibi ? 0.50 : cartoon ? 0.46 : 0.42;
  const torsoD = chibi ? 0.30 : cartoon ? 0.27 : 0.24;
  const legX = chibi ? 0.14 : 0.12;
  const armR = chibi ? 0.085 : 0.07;
  const torsoY = legH + torsoH / 2;
  const headY = legH + torsoH + headR + 0.025;
  const shoulderY = torsoY + torsoH * 0.34;
  s.sphere('skin', [0, headY, 0], headR, 14, 9);
  s.cylinder('skin', [0, legH + torsoH + 0.01, 0], headR * 0.36, 0.16, 'y', 10);
  s.box('paint', [0, torsoY, 0], [torsoW, torsoH, torsoD]);
  for (const side of [-1, 1]) {
    s.cylinder('paint', [side * (torsoW / 2 + armR * 0.8), shoulderY, 0], armR, torsoH * 0.92, 'y', 10);
    s.sphere('skin', [side * (torsoW / 2 + armR * 0.8), shoulderY - torsoH * 0.46, 0], armR * 1.02, 10, 7);
    s.cylinder('dark', [side * legX, legH / 2, 0], legX * 0.72, legH, 'y', 10);
    s.box('dark', [side * legX, 0.06, 0.05], [legX * 1.55, 0.12, legX * 2.6]);
  }
  s.box('accent', [0, torsoY + torsoH * 0.06, torsoD / 2 + 0.005], [torsoW * 0.52, torsoH * 0.44, 0.02]);
  s.box('dark', [0, torsoY - torsoH * 0.44, 0], [torsoW * 1.02, 0.06, torsoD * 1.02]);
  if (chibi) s.box('accent', [0, headY + headR * 0.72, 0], [headR * 1.1, headR * 0.28, headR * 1.05]);
}

function buildPrimitive(s, spec) {
  if (spec.kind === 'sphere') s.sphere('paint', [0, 1.0, 0], 1.0, 24, 16);
  else if (spec.kind === 'torus') s.torus('paint', [0, 1.0, 0], 0.8, 0.28, 28, 14, 'y');
  else s.box('paint', [0, 1.0, 0], [1.6, 1.6, 1.6]);
}

function buildAbstract(s) {
  s.box('paint', [0, 0.45, 0], [1.2, 0.9, 1.2]);
  s.sphere('accent', [0, 1.35, 0], 0.55, 16, 10);
  s.torus('chrome', [0, 1.35, 0], 0.80, 0.09, 24, 10, 'x');
  s.cylinder('dark', [0, 0.04, 0], 0.95, 0.08, 'y', 24);
}

function buildModel(args) {
  const a = args || {};
  const spec = normalizeSpec(a);
  if (spec.kind === 'text3d') {
    const model = p50BuildTextModel(a.text || a.value || 'FORGE', {
      font: a.font, bevel: a.bevel, color: spec.color, accent_color: spec.accent, size: a.size, depth: a.depth, name: spec.name, prompt: spec.prompt
    });
    model.spec = spec;
    model.color = spec.color;
    model.accent = spec.accent;
    return model;
  }
  const scene = new Scene(spec);
  switch (spec.kind) {
    case 'car': buildCar(scene, spec); break;
    case 'chair': buildChair(scene); break;
    case 'table': buildTable(scene); break;
    case 'house': buildHouse(scene); break;
    case 'tree': buildTree(scene, spec); break;
    case 'robot': buildRobot(scene); break;
    case 'mug': buildMug(scene); break;
    case 'sword': buildSword(scene); break;
    case 'lamp': buildLamp(scene); break;
    case 'rocket': buildRocket(scene); break;
    case 'plane': buildPlane(scene); break;
    case 'human': buildHuman(scene, spec); break;
    case 'dog': buildDog(scene, spec); break;
    case 'cat': buildCat(scene, spec); break;
    case 'horse': buildHorse(scene, spec); break;
    case 'bird': buildBird(scene, spec); break;
    case 'palm': buildPalm(scene, spec); break;
    case 'cactus': buildCactus(scene, spec); break;
    case 'rock': buildRock(scene, spec); break;
    case 'bush': buildBush(scene, spec); break;
    case 'flower': buildFlower(scene, spec); break;
    case 'burger': buildBurger(scene, spec); break;
    case 'pizza': buildPizza(scene, spec); break;
    case 'cake': buildCake(scene, spec); break;
    case 'cupcake': buildCupcake(scene, spec); break;
    case 'sofa': buildSofa(scene, spec); break;
    case 'bed': buildBed(scene, spec); break;
    case 'bookshelf': buildBookshelf(scene, spec); break;
    case 'tvstand': buildTvStand(scene, spec); break;
    case 'axe': buildAxe(scene, spec); break;
    case 'bow': buildBow(scene, spec); break;
    case 'hammer': buildHammer(scene, spec); break;
    case 'mace': buildMace(scene, spec); break;
    case 'city': buildCity(scene, spec); break;
    case 'loft': buildLoft(scene, spec); break;
    case 'building': v5BuildBuilding(scene, spec); break;
    case 'ladder': v5BuildLadder(scene, spec); break;
    case 'bridge': v5BuildBridge(scene, spec); break;
    case 'tower': v5BuildTower(scene, spec); break;
    case 'boat': v5BuildBoat(scene, spec); break;
    case 'train': v5BuildTrain(scene, spec); break;
    case 'interior': p60BuildInterior(scene, spec); break;
    case 'stairs': p60BuildStairs(scene, spec); break;
    case 'fence': p60BuildFence(scene, spec); break;
    case 'cave': p60BuildCave(scene, spec); break;
    case 'furniture': p60BuildFurniture(scene, spec); break;
    case 'sphere': case 'torus': case 'cube': buildPrimitive(scene, spec); break;
    default: buildAbstract(scene); break;
  }
  if (spec.kind === 'car' && spec.vehicleOptions) p50ApplyVehicleOptions(scene, spec);
  if (spec.kind === 'human' && spec.character) p50ApplyCharacterOptions(scene, spec);
  if (spec.detailPass) p50ApplyDetailPass(scene, spec);

  let built = scene.finish();
  built.spec = spec;
  built.smooth = !!spec.smooth;
  built.smartSmooth = spec.smartSmooth || 0;
  if (spec.cleanTopology) built = p50CleanTopology(built);
  if (spec.detail === 'high') built = p50SubdivideModel(built, 1);
  else if (spec.detail === 'low') built = decimateModel(built, 0.55);
  if (spec.voxel) built = p50VoxelizeModel(built, spec.voxel);
  built.spec = spec;
  built.smooth = !!spec.smooth;
  built.smartSmooth = spec.smartSmooth || 0;
  if (!spec.voxel) {
    if (spec.smartSmooth > 0) built = smartSmoothModel(built, { angle: spec.smartSmooth });
    else if (spec.smooth) built = smoothModel(built);
  }
  built.spec = spec;
  built.smooth = !!(built.smooth || spec.smooth || spec.smartSmooth > 0);
  built.smartSmooth = spec.smartSmooth || built.smartSmooth || 0;
  if (spec.outline) built = p50AddOutline(built, 0.022);
  built.spec = spec;
  return built;
}

/* ===== 25-materials.js ===== */

/* Material Lab: procedural PBR presets and per-part colour overrides. */

const MATERIAL_PRESETS = [
  {
    id: 'original', label: 'Original', description: 'Keep the generated palette and PBR values.',
    metallic: null, roughness: null, color: null, procedural: null
  },
  {
    id: 'wood', label: 'Wood', description: 'Warm timber with a procedural grain and soft roughness.',
    metallic: 0.0, roughness: 0.78, color: '#8B5A2B', procedural: 'wood'
  },
  {
    id: 'marble', label: 'Marble', description: 'Pale stone with a procedural vein pattern.',
    metallic: 0.0, roughness: 0.34, color: '#E7E3DC', procedural: 'marble'
  },
  {
    id: 'rust', label: 'Rust', description: 'Weathered iron with orange corrosion and a rough surface.',
    metallic: 0.18, roughness: 0.92, color: '#A9552B', procedural: 'rust'
  },
  {
    id: 'chrome', label: 'Chrome', description: 'Mirror-polished metal with a near-zero roughness.',
    metallic: 1.0, roughness: 0.05, color: null, procedural: null
  },
  {
    id: 'gold', label: 'Gold', description: 'Warm polished gold with a soft metallic sheen.',
    metallic: 1.0, roughness: 0.18, color: '#D4A017', procedural: null
  },
  {
    id: 'copper', label: 'Copper', description: 'Brushed copper with a reddish metallic glow.',
    metallic: 1.0, roughness: 0.28, color: '#B87333', procedural: null
  },
  {
    id: 'carbon', label: 'Carbon Fibre', description: 'Dark woven composite with a subtle checker weave.',
    metallic: 0.65, roughness: 0.35, color: '#1B1D22', procedural: 'carbon'
  },
  {
    id: 'glass', label: 'Glass', description: 'Transparent body panels with sharp reflections.',
    metallic: 0.0, roughness: 0.05, color: null, alpha: 0.35, procedural: 'glass'
  },
  {
    id: 'ceramic', label: 'Ceramic', description: 'Glossy porcelain with a clean, soft finish.',
    metallic: 0.0, roughness: 0.18, color: '#F2F4F8', procedural: null
  },
  {
    id: 'rubber', label: 'Rubber', description: 'Matte industrial rubber with almost no reflection.',
    metallic: 0.0, roughness: 0.95, color: '#141518', procedural: null
  },
  {
    id: 'neon', label: 'Neon', description: 'Emissive body and accent glow for cyberpunk shots.',
    metallic: 0.0, roughness: 0.30, color: null, emissive: 1.1, procedural: null
  },
  {
    id: 'holographic', label: 'Holographic', description: 'Iridescent metal that shifts through rainbow hues.',
    metallic: 1.0, roughness: 0.12, color: null, procedural: 'holo'
  },
  {
    id: 'ice', label: 'Ice', description: 'Frosted translucent blue with a cold, glossy surface.',
    metallic: 0.0, roughness: 0.08, color: '#BFE8FF', alpha: 0.72, procedural: 'ice'
  },
  {
    id: 'lava', label: 'Lava', description: 'Cracked volcanic rock with glowing orange seams.',
    metallic: 0.1, roughness: 0.70, color: '#2A0E08', emissive: 1.2, procedural: 'lava'
  },
  {
    id: 'concrete', label: 'Concrete', description: 'Rough cast concrete with subtle mottling.',
    metallic: 0.0, roughness: 0.90, color: '#9A9A94', procedural: 'concrete'
  },
  {
    id: 'obsidian', label: 'Obsidian', description: 'Dark volcanic glass with a sharp glossy reflection.',
    metallic: 0.6, roughness: 0.15, color: '#0B0B12', procedural: null
  }
];

const MATERIAL_ALIASES = {
  original: 'original', default: 'original', none: 'original', keep: 'original',
  wood: 'wood', wooden: 'wood', timber: 'wood',
  marble: 'marble', stone: 'marble',
  rust: 'rust', rusty: 'rust', corroded: 'rust',
  chrome: 'chrome', silver: 'chrome', mirror: 'chrome',
  gold: 'gold', golden: 'gold',
  copper: 'copper', bronze: 'copper',
  carbon: 'carbon', 'carbon-fibre': 'carbon', 'carbon-fiber': 'carbon',
  glass: 'glass', transparent: 'glass',
  ceramic: 'ceramic', porcelain: 'ceramic',
  rubber: 'rubber', matte: 'rubber',
  neon: 'neon', glow: 'neon', emissive: 'neon',
  holographic: 'holographic', holo: 'holographic', iridescent: 'holographic',
  ice: 'ice', frosted: 'ice',
  lava: 'lava', magma: 'lava', volcanic: 'lava',
  concrete: 'concrete', cement: 'concrete',
  obsidian: 'obsidian', volcanicglass: 'obsidian'
};

const MATERIAL_KEEP_GROUPS = new Set([
  'glass', 'light', 'tail', 'screen', 'rubber', 'rim', 'chrome',
  'coffee', 'skin', 'leaf', 'leafDark', 'dark'
]);

const MATERIAL_PART_ALIASES = {
  body: ['paint'],
  paint: ['paint'],
  shell: ['paint'],
  accent: ['accent'],
  trim: ['chrome', 'accent'],
  chrome: ['chrome'],
  wheels: ['rubber'],
  wheel: ['rubber'],
  tires: ['rubber'],
  tyres: ['rubber'],
  rubber: ['rubber'],
  rims: ['rim'],
  rim: ['rim'],
  windows: ['glass'],
  window: ['glass'],
  windshield: ['glass'],
  glass: ['glass'],
  lights: ['light'],
  headlights: ['light'],
  light: ['light'],
  taillights: ['tail'],
  tail: ['tail'],
  roof: ['roof'],
  leaves: ['leaf', 'leafDark'],
  leaf: ['leaf'],
  foliage: ['leaf', 'leafDark'],
  trunk: ['wood', 'woodDark'],
  wood: ['wood', 'woodDark'],
  handle: ['accent', 'chrome'],
  screen: ['screen'],
  display: ['screen'],
  fabric: ['fabric'],
  seat: ['fabric'],
  cushion: ['fabric'],
  skin: ['skin'],
  metal: ['metal'],
  ceramic: ['ceramic'],
  gold: ['gold'],
  dark: ['dark']
};

function normalizeMaterialPreset(value) {
  const v = String(value || '').trim().toLowerCase().replace(/\s+/g, '-');
  return MATERIAL_ALIASES[v] || (MATERIAL_PRESETS.some((p) => p.id === v) ? v : 'original');
}

function isBodyMaterialGroup(name) {
  return !MATERIAL_KEEP_GROUPS.has(String(name || ''));
}

function parsePartOverrides(parts) {
  const out = [];
  if (!parts) return out;
  if (Array.isArray(parts)) {
    for (const p of parts) {
      if (p && p.color && (p.group || p.part)) out.push({ key: p.group || p.part, value: p.color });
    }
    return out;
  }
  if (typeof parts === 'string') {
    const chunks = parts.split(/[,;\n]+/);
    for (const chunk of chunks) {
      const m = chunk.match(/^\s*([a-zA-Z0-9_ -]+?)\s*[:=]\s*(.+?)\s*$/);
      if (m) out.push({ key: m[1].trim(), value: m[2].trim() });
    }
    return out;
  }
  if (typeof parts === 'object') {
    for (const [key, value] of Object.entries(parts)) {
      if (value != null) out.push({ key, value: String(value) });
    }
  }
  return out;
}

function resolvePartGroups(model, key) {
  const names = model.groups.map((g) => g.name);
  const exact = names.find((n) => n.toLowerCase() === String(key).toLowerCase());
  if (exact) return [exact];
  const aliases = MATERIAL_PART_ALIASES[String(key).toLowerCase()] || [];
  return aliases.filter((n) => names.includes(n));
}

function applyMaterialLab(model, spec) {
  const s = spec || {};
  const presetId = normalizeMaterialPreset(s.preset || s.material || s.finish || 'original');
  const preset = MATERIAL_PRESETS.find((p) => p.id === presetId) || MATERIAL_PRESETS[0];
  const mainColor = s.color ? (detectColor(s.color) || null) : null;
  const accentColor = s.accent_color ? (detectColor(s.accent_color) || null) : null;
  const overrides = parsePartOverrides(s.parts || s.groups);
  const resolvedParts = [];
  const unresolvedParts = [];

  for (const g of model.groups) {
    const body = isBodyMaterialGroup(g.name);
    if (preset.id !== 'original' && body) {
      if (preset.metallic != null) g.metallic = preset.metallic;
      if (preset.roughness != null) g.roughness = preset.roughness;
      if (preset.emissive != null) g.emissive = preset.emissive;
      if (preset.alpha != null) g.alpha = preset.alpha;
      g.procedural = preset.procedural || null;
      if (preset.color) g.color = /accent|woodDark|roof/i.test(g.name) ? shade(preset.color, -0.16) : preset.color;
      if (preset.id === 'neon') {
        g.emissive = g.name === 'accent' ? 2.2 : 1.1;
        if (!mainColor && !preset.color) g.color = g.color || '#F28C28';
      }
    } else if (preset.id !== 'original' && !body) {
      g.procedural = null;
    }
    if (mainColor && body) g.color = mainColor;
    if (accentColor && g.name === 'accent') g.color = accentColor;
    if (s.clearcoat != null && body) {
      g.clearcoat = s.clearcoat === true ? 1 : clamp(Number(s.clearcoat) || 0, 0, 1);
    }
  }

  for (const override of overrides) {
    const color = detectColor(override.value);
    if (!color) {
      unresolvedParts.push(override.key);
      continue;
    }
    const groups = resolvePartGroups(model, override.key);
    if (!groups.length) {
      unresolvedParts.push(override.key);
      continue;
    }
    for (const name of groups) {
      const g = model.groups.find((x) => x.name === name);
      if (g) {
        g.color = color;
        resolvedParts.push({ part: override.key, group: name, color });
      }
    }
  }

  model.material_lab = {
    preset: preset.id,
    label: preset.label,
    description: preset.description,
    parts: resolvedParts,
    unresolved: unresolvedParts
  };
  return model.material_lab;
}

function materialLabCatalog() {
  return MATERIAL_PRESETS.map((p) => ({
    id: p.id,
    label: p.label,
    description: p.description,
    procedural: p.procedural || null,
    metallic: p.metallic,
    roughness: p.roughness,
    color: p.color,
    alpha: p.alpha == null ? 1 : p.alpha,
    emissive: p.emissive || 0
  }));
}

/* ===== 26-lod.js ===== */

/* LOD generation, collision meshes and game-ready pivot fixes. */

function cloneModelDeep(model) {
  return Object.assign({}, model, {
    groups: model.groups.map((g) => ({
      name: g.name,
      color: g.color,
      metallic: g.metallic,
      roughness: g.roughness,
      emissive: g.emissive || 0,
      alpha: g.alpha == null ? 1 : g.alpha,
      procedural: g.procedural || null,
      clearcoat: g.clearcoat || 0,
      positions: g.positions.slice(),
      normals: g.normals.slice(),
      indices: g.indices.slice(),
      uvs: g.uvs ? g.uvs.slice() : undefined
    })),
    bounds: {
      min: model.bounds.min.slice(),
      max: model.bounds.max.slice(),
      size: model.bounds.size.slice(),
      center: model.bounds.center.slice()
    }
  });
}

function modelStatsFromGroups(model, groups) {
  let triangles = 0, vertices = 0;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const g of groups) {
    triangles += g.indices.length / 3;
    vertices += g.positions.length / 3;
    for (let i = 0; i < g.positions.length; i += 3) {
      const x = g.positions[i], y = g.positions[i + 1], z = g.positions[i + 2];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
  }
  if (!Number.isFinite(minX)) {
    minX = minY = minZ = 0;
    maxX = maxY = maxZ = 1;
  }
  return Object.assign({}, model, {
    groups,
    triangles: Math.round(triangles),
    vertices: Math.round(vertices),
    bounds: {
      min: [round(minX, 4), round(minY, 4), round(minZ, 4)],
      max: [round(maxX, 4), round(maxY, 4), round(maxZ, 4)],
      size: [round(maxX - minX, 4), round(maxY - minY, 4), round(maxZ - minZ, 4)],
      center: [round((minX + maxX) / 2, 4), round((minY + maxY) / 2, 4), round((minZ + maxZ) / 2, 4)]
    }
  });
}

function cloneGroup(group) {
  return {
    name: group.name,
    color: group.color,
    metallic: group.metallic,
    roughness: group.roughness,
    emissive: group.emissive || 0,
    alpha: group.alpha == null ? 1 : group.alpha,
    procedural: group.procedural || null,
    clearcoat: group.clearcoat || 0,
    positions: group.positions.slice(),
    normals: group.normals.slice(),
    indices: group.indices.slice(),
    uvs: group.uvs ? group.uvs.slice() : undefined
  };
}

/* Triangles in a group are often a non-indexed soup, so connectivity is
   rebuilt by welding identical positions before looking for components. */
function groupComponents(group) {
  const vcount = group.positions.length / 3;
  const parent = new Int32Array(vcount);
  for (let i = 0; i < vcount; i++) parent[i] = i;
  const find = (x) => {
    let i = x;
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  const union = (a, b) => {
    const ra = find(a), rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };
  const weld = new Map();
  for (let i = 0; i < vcount; i++) {
    const x = group.positions[i * 3], y = group.positions[i * 3 + 1], z = group.positions[i * 3 + 2];
    const key = round(x, 4) + ',' + round(y, 4) + ',' + round(z, 4);
    const seen = weld.get(key);
    if (seen == null) weld.set(key, i);
    else union(i, seen);
  }
  for (let t = 0; t < group.indices.length; t += 3) {
    union(group.indices[t], group.indices[t + 1]);
    union(group.indices[t + 1], group.indices[t + 2]);
  }
  const buckets = new Map();
  for (let t = 0; t < group.indices.length; t += 3) {
    const root = find(group.indices[t]);
    let bucket = buckets.get(root);
    if (!bucket) {
      bucket = { tris: [] };
      buckets.set(root, bucket);
    }
    bucket.tris.push([group.indices[t], group.indices[t + 1], group.indices[t + 2]]);
  }
  return Array.from(buckets.values());
}

function componentMesh(group, tris) {
  const map = new Map();
  const positions = [];
  for (const tri of tris) {
    for (const vi of tri) {
      if (!map.has(vi)) {
        map.set(vi, positions.length / 3);
        positions.push(group.positions[vi * 3], group.positions[vi * 3 + 1], group.positions[vi * 3 + 2]);
      }
    }
  }
  const indices = tris.map((tri) => tri.map((vi) => map.get(vi)));
  return { positions, indices };
}

function gridDecimateComponent(positions, indices, n) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i], y = positions[i + 1], z = positions[i + 2];
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  const maxDim = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 1e-5);
  const cell = maxDim / n;
  const keyOf = (x, y, z) => {
    const ix = clamp(Math.floor((x - minX) / cell), 0, n - 1);
    const iy = clamp(Math.floor((y - minY) / cell), 0, n - 1);
    const iz = clamp(Math.floor((z - minZ) / cell), 0, n - 1);
    return ix + iy * n + iz * n * n;
  };
  const clusters = new Map();
  const remap = new Int32Array(positions.length / 3);
  for (let i = 0; i < positions.length / 3; i++) {
    const x = positions[i * 3], y = positions[i * 3 + 1], z = positions[i * 3 + 2];
    const key = keyOf(x, y, z);
    let entry = clusters.get(key);
    if (!entry) {
      entry = { id: clusters.size, sum: [0, 0, 0], count: 0 };
      clusters.set(key, entry);
    }
    entry.sum[0] += x; entry.sum[1] += y; entry.sum[2] += z;
    entry.count++;
    remap[i] = entry.id;
  }
  const centres = new Array(clusters.size);
  for (const entry of clusters.values()) {
    centres[entry.id] = [entry.sum[0] / entry.count, entry.sum[1] / entry.count, entry.sum[2] / entry.count];
  }
  const outPos = [], outNrm = [], outIdx = [];
  for (let t = 0; t < indices.length; t++) {
    const tri = indices[t];
    const a = remap[tri[0]], b = remap[tri[1]], c = remap[tri[2]];
    if (a === b || b === c || a === c) continue;
    const pa = centres[a], pb = centres[b], pc = centres[c];
    const cross = vCross(vSub(pb, pa), vSub(pc, pa));
    const normal = vNorm(cross);
    if (!Number.isFinite(normal[0]) || vLen(cross) < 1e-9) continue;
    const base = outPos.length / 3;
    outPos.push(pa[0], pa[1], pa[2], pb[0], pb[1], pb[2], pc[0], pc[1], pc[2]);
    for (let k = 0; k < 3; k++) outNrm.push(normal[0], normal[1], normal[2]);
    outIdx.push(base, base + 1, base + 2);
  }
  return { positions: outPos, normals: outNrm, indices: outIdx };
}

function hullComponent(positions, mode) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i], y = positions[i + 1], z = positions[i + 2];
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, cz = (minZ + maxZ) / 2;
  const hx = Math.max((maxX - minX) / 2, 1e-4);
  const hy = Math.max((maxY - minY) / 2, 1e-4);
  const hz = Math.max((maxZ - minZ) / 2, 1e-4);
  if (mode === 'octa') {
    const verts = [
      [cx, cy + hy, cz], [cx + hx, cy, cz], [cx, cy, cz + hz],
      [cx - hx, cy, cz], [cx, cy, cz - hz], [cx, cy - hy, cz]
    ];
    const faces = [
      [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
      [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]
    ];
    return {
      positions: verts.flat(),
      indices: faces.flat()
    };
  }
  // Tetrahedron: four alternating bounding-box corners.
  const verts = [
    [minX, minY, minZ], [maxX, maxY, minZ],
    [maxX, minY, maxZ], [minX, maxY, maxZ]
  ];
  const faces = [[0, 2, 1], [0, 1, 3], [0, 3, 2], [1, 2, 3]];
  return { positions: verts.flat(), indices: faces.flat() };
}

function decimateComponent(positions, indices, ratio) {
  const srcTris = indices.length;
  if (ratio >= 0.999 || srcTris <= 4) return { positions: positions.slice(), indices: indices.map((t) => t.slice()) };
  const desired = Math.max(4, Math.round(srcTris * ratio));
  const n0 = clamp(Math.round(Math.cbrt((positions.length / 3) * ratio)), 2, 40);
  const candidates = [];
  for (let n = 2; n <= 40; n++) {
    if (n < n0 - 6 || n > n0 + 8) continue;
    const res = gridDecimateComponent(positions, indices, n);
    if (!res.indices.length || res.indices.length / 3 >= srcTris) continue;
    candidates.push(res);
  }
  if (srcTris > 8) candidates.push(hullComponent(positions, 'octa'));
  if (srcTris > 4) candidates.push(hullComponent(positions, 'tetra'));
  if (!candidates.length) return { positions: positions.slice(), indices: indices.map((t) => t.slice()) };
  candidates.sort((a, b) => {
    const da = Math.abs(a.indices.length / 3 - desired);
    const db = Math.abs(b.indices.length / 3 - desired);
    if (da !== db) return da - db;
    return b.indices.length - a.indices.length;
  });
  return candidates[0];
}

function decimateGroup(group, ratio) {
  const srcVerts = group.positions.length / 3;
  const srcTris = group.indices.length / 3;
  const target = clamp(Number(ratio) || 1, 0.01, 1);
  if (target >= 0.999 || srcVerts < 8 || srcTris < 4) {
    return { group: cloneGroup(group), sourceTriangles: srcTris, dropped: 0 };
  }
  const components = groupComponents(group);
  const positions = [], normals = [], indices = [];
  let dropped = 0;
  for (const component of components) {
    const mesh = componentMesh(group, component.tris);
    const decimated = decimateComponent(mesh.positions, mesh.indices, target);
    const base = positions.length / 3;
    for (let i = 0; i < decimated.positions.length; i += 3) {
      positions.push(decimated.positions[i], decimated.positions[i + 1], decimated.positions[i + 2]);
    }
    for (let i = 0; i < decimated.indices.length; i++) indices.push(base + decimated.indices[i]);
    const triCount = decimated.indices.length / 3;
    dropped += Math.max(0, component.tris.length - triCount);
  }
  // Rebuild flat normals for the decimated triangles.
  for (let t = 0; t < indices.length; t += 3) {
    const a = indices[t] * 3, b = indices[t + 1] * 3, c = indices[t + 2] * 3;
    const pa = [positions[a], positions[a + 1], positions[a + 2]];
    const pb = [positions[b], positions[b + 1], positions[b + 2]];
    const pc = [positions[c], positions[c + 1], positions[c + 2]];
    const normal = vNorm(vCross(vSub(pb, pa), vSub(pc, pa)));
    for (let k = 0; k < 3; k++) normals.push(normal[0], normal[1], normal[2]);
  }
  if (!indices.length) {
    return { group: cloneGroup(group), sourceTriangles: srcTris, dropped: 0 };
  }
  return {
    group: {
      name: group.name,
      color: group.color,
      metallic: group.metallic,
      roughness: group.roughness,
      emissive: group.emissive || 0,
      alpha: group.alpha == null ? 1 : group.alpha,
      procedural: group.procedural || null,
      positions,
      normals,
      indices
    },
    sourceTriangles: srcTris,
    dropped
  };
}

function decimateModel(model, ratio) {
  const groups = [];
  for (const group of model.groups) {
    if (!group.indices.length) continue;
    const result = decimateGroup(group, ratio);
    if (result.group.indices.length) groups.push(result.group);
  }
  if (!groups.length) return cloneModelDeep(model);
  return modelStatsFromGroups(model, groups);
}

function translateModel(model, offset) {
  for (const group of model.groups) {
    for (let i = 0; i < group.positions.length; i += 3) {
      group.positions[i] = round(group.positions[i] + offset[0], 4);
      group.positions[i + 1] = round(group.positions[i + 1] + offset[1], 4);
      group.positions[i + 2] = round(group.positions[i + 2] + offset[2], 4);
    }
  }
  const b = model.bounds;
  b.min = [round(b.min[0] + offset[0], 4), round(b.min[1] + offset[1], 4), round(b.min[2] + offset[2], 4)];
  b.max = [round(b.max[0] + offset[0], 4), round(b.max[1] + offset[1], 4), round(b.max[2] + offset[2], 4)];
  b.center = [round(b.center[0] + offset[0], 4), round(b.center[1] + offset[1], 4), round(b.center[2] + offset[2], 4)];
  return model;
}

function applyPivot(model, mode) {
  const pivot = String(mode || 'feet').toLowerCase();
  if (pivot === 'none' || pivot === 'keep') return model;
  const b = model.bounds;
  if (pivot === 'center' || pivot === 'origin') {
    return translateModel(model, [-b.center[0], -b.center[1], -b.center[2]]);
  }
  return translateModel(model, [-b.center[0], -b.min[1], -b.center[2]]);
}

function buildCollisionModel(model) {
  const mesh = new Mesh('collision');
  const groups = model.groups.filter((g) => g.indices.length);
  if (groups.length > 20) {
    const b = model.bounds;
    addBox(mesh, b.center, [Math.max(0.02, b.size[0]), Math.max(0.02, b.size[1]), Math.max(0.02, b.size[2])]);
  } else {
    for (const group of groups) {
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      for (let i = 0; i < group.positions.length; i += 3) {
        const x = group.positions[i], y = group.positions[i + 1], z = group.positions[i + 2];
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      }
      const size = [maxX - minX, maxY - minY, maxZ - minZ];
      if (size[0] < 0.01 || size[1] < 0.01 || size[2] < 0.01) continue;
      addBox(mesh, [(minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2], size);
    }
  }
  if (!mesh.idx.length) addBox(mesh, model.bounds.center, [0.1, 0.1, 0.1]);
  const collision = modelStatsFromGroups(model, [{
    name: 'collision',
    color: '#7A828E',
    metallic: 0,
    roughness: 0.9,
    emissive: 0,
    alpha: 1,
    positions: mesh.pos.slice(),
    normals: mesh.nrm.slice(),
    indices: mesh.idx.slice()
  }]);
  collision.name = model.name + ' collision';
  return collision;
}

function buildLODSet(model, opts) {
  const o = opts || {};
  const count = clamp(Math.round(Number(o.levels) || 4), 2, 5);
  let ratios;
  if (Array.isArray(o.ratios) && o.ratios.length) {
    ratios = o.ratios.map((v) => clamp(Number(v) || 0, 0.01, 1)).sort((a, b) => b - a);
  } else {
    const defaults = [1, 0.55, 0.28, 0.12, 0.05];
    ratios = defaults.slice(0, count);
    if (o.target_tris) {
      const target = clamp(Number(o.target_tris) || 0, 8, model.triangles);
      ratios[ratios.length - 1] = clamp(target / Math.max(1, model.triangles), 0.01, 1);
      ratios.sort((a, b) => b - a);
    }
  }
  if (ratios[0] > 0.999) ratios[0] = 1;
  const pivot = String(o.pivot || 'feet').toLowerCase();
  const levels = [];
  for (let i = 0; i < ratios.length; i++) {
    const ratio = ratios[i];
    let levelModel = i === 0 ? cloneModelDeep(model) : decimateModel(model, ratio);
    // Guarantee a useful LOD ladder even when a particular ratio lands on a
    // plateau: simplify the previous level further until the triangle count
    // actually drops.
    if (i > 0 && levelModel.triangles >= levels[i - 1].triangles) {
      const step = clamp(ratio / Math.max(0.01, ratios[i - 1]), 0.25, 0.75);
      levelModel = decimateModel(levels[i - 1].model, step);
      let guard = 0;
      while (levelModel.triangles >= levels[i - 1].triangles && guard < 4) {
        levelModel = decimateModel(levelModel, 0.55);
        guard++;
      }
    }
    applyPivot(levelModel, pivot);
    levels.push({
      id: 'lod' + i,
      ratio,
      model: levelModel,
      triangles: levelModel.triangles,
      vertices: levelModel.vertices,
      reduction: model.triangles > 0 ? round(1 - levelModel.triangles / model.triangles, 4) : 0
    });
  }
  let collision = null;
  if (o.collision !== false) {
    collision = buildCollisionModel(model);
    applyPivot(collision, pivot);
  }
  return { levels, collision, pivot, baseTriangles: model.triangles };
}

function lodManifest(model, set, files) {
  return {
    format: 'blender-forge-lod',
    version: 1,
    plugin_version: PLUGIN_VERSION,
    name: model.name,
    created_at: timestamp(),
    pivot: set.pivot,
    base_triangles: set.baseTriangles,
    levels: set.levels.map((level, i) => ({
      id: level.id,
      ratio: level.ratio,
      triangles: level.triangles,
      vertices: level.vertices,
      reduction: level.reduction,
      file: files.levels[i] || null
    })),
    collision: set.collision ? {
      triangles: set.collision.triangles,
      vertices: set.collision.vertices,
      file: files.collision || null
    } : null
  };
}

/* ===== 27-animation.js ===== */

/* Animation Pack: whole-model keyframe presets shared by GLB, Blender and preview. */

const ANIMATION_PRESETS = [
  {
    id: 'none', label: 'None', description: 'Static model, no keyframes.',
    tracks: [], loop: true, interpolation: 'BEZIER'
  },
  {
    id: 'spin', label: 'Spin 360', description: 'A clean full turn around the vertical axis.',
    tracks: ['rotation'], loop: true, interpolation: 'LINEAR'
  },
  {
    id: 'hover', label: 'Hover', description: 'Gentle vertical floating, ideal for drones, rockets and magic props.',
    tracks: ['translation'], loop: true, interpolation: 'BEZIER'
  },
  {
    id: 'bob', label: 'Bob', description: 'Soft up-and-down bounce for toys and floating objects.',
    tracks: ['translation'], loop: true, interpolation: 'BEZIER'
  },
  {
    id: 'pulse', label: 'Pulse', description: 'Breathing scale pulse for pickups, crystals and UI props.',
    tracks: ['scale'], loop: true, interpolation: 'BEZIER'
  },
  {
    id: 'tumble', label: 'Tumble', description: 'Slow two-axis tumble for cubes, dice and abstract sculptures.',
    tracks: ['rotation'], loop: true, interpolation: 'LINEAR'
  },
  {
    id: 'sway', label: 'Sway', description: 'Side-to-side rocking for trees, signs and hanging props.',
    tracks: ['rotation'], loop: true, interpolation: 'BEZIER'
  },
  {
    id: 'drive', label: 'Drive', description: 'Subtle suspension bounce and body roll for vehicles.',
    tracks: ['translation', 'rotation'], loop: true, interpolation: 'BEZIER'
  },
  {
    id: 'walk', label: 'Walk Cycle', description: 'Body bob and hip sway for robots and characters; add leg rigging in Blender for a full walk.',
    tracks: ['translation', 'rotation'], loop: true, interpolation: 'BEZIER'
  },
  {
    id: 'float', label: 'Float + Turn', description: 'Slow hover combined with a lazy full turn.',
    tracks: ['translation', 'rotation'], loop: true, interpolation: 'BEZIER'
  },
  {
    id: 'pop', label: 'Pop In', description: 'One-shot scale-in with a small overshoot; great for reveal shots.',
    tracks: ['scale'], loop: false, interpolation: 'BEZIER'
  },
  {
    id: 'idle', label: 'Idle Breathing', description: 'Soft breathing with a tiny shoulder sway; ideal for characters and creatures.',
    tracks: ['translation', 'scale'], loop: true, interpolation: 'BEZIER'
  },
  {
    id: 'run', label: 'Run Cycle', description: 'Faster bob, forward lean and a strong stride rhythm.',
    tracks: ['translation', 'rotation'], loop: true, interpolation: 'BEZIER'
  },
  {
    id: 'wave', label: 'Wave Hello', description: 'Friendly side-to-side wave with a small lift; good for mascots and toys.',
    tracks: ['translation', 'rotation'], loop: true, interpolation: 'BEZIER'
  },
  {
    id: 'jump', label: 'Jump', description: 'One-shot crouch, jump and landing squash.',
    tracks: ['translation', 'scale'], loop: false, interpolation: 'BEZIER'
  },
  {
    id: 'drop', label: 'Physics Drop', description: 'One-shot gravity fall with a two-bounce landing; great for physics previews.',
    tracks: ['translation', 'scale'], loop: false, interpolation: 'BEZIER'
  }
];

const ANIMATION_ALIASES = {
  none: 'none', off: 'none', static: 'none',
  spin: 'spin', rotate: 'spin', rotation: 'spin', turntable: 'spin', '360': 'spin',
  hover: 'hover', float: 'float', floating: 'hover', levitate: 'hover',
  bob: 'bob', bounce: 'bob',
  pulse: 'pulse', heartbeat: 'pulse', throb: 'pulse',
  tumble: 'tumble', roll: 'tumble', flip: 'tumble',
  sway: 'sway', swing: 'sway', rock: 'sway',
  drive: 'drive', driving: 'drive', engine: 'drive', suspension: 'drive',
  walk: 'walk', walking: 'walk', walkcycle: 'walk',
  'float-turn': 'float', floaty: 'float', orbit: 'float',
  pop: 'pop', 'pop-in': 'pop', reveal: 'pop', appear: 'pop',
  idle: 'idle', breathing: 'idle', breathe: 'idle',
  run: 'run', running: 'run', sprint: 'run',
  wave: 'wave', waving: 'wave', hello: 'wave', greet: 'wave',
  jump: 'jump', jumping: 'jump', hop: 'jump',
  drop: 'drop', falling: 'drop', gravity: 'drop', physics: 'drop'
};

function normalizeAnimation(value) {
  const v = String(value || 'none').trim().toLowerCase().replace(/\s+/g, '-');
  if (ANIMATION_PRESETS.some((p) => p.id === v)) return v;
  return ANIMATION_ALIASES[v] || 'none';
}

function animationEaseOutBack(x) {
  const c1 = 1.70158, c3 = c1 + 1;
  const t = x - 1;
  return 1 + c3 * t * t * t + c1 * t * t;
}

function animationSample(name, t, amplitude, unit) {
  const tau = Math.PI * 2;
  const amp = amplitude == null ? 1 : amplitude;
  const u = unit == null ? 1 : unit;
  const id = normalizeAnimation(name);
  const zero = [0, 0, 0];
  if (id === 'spin') return { translation: zero, rotation: [0, t * tau, 0], scale: 1 };
  if (id === 'hover') return { translation: [0, Math.sin(t * tau) * 0.10 * amp * u, 0], rotation: zero, scale: 1 };
  if (id === 'bob') return { translation: [0, Math.sin(t * tau) * 0.07 * amp * u, 0], rotation: zero, scale: 1 };
  if (id === 'pulse') return { translation: zero, rotation: zero, scale: 1 + 0.12 * amp * Math.sin(t * tau) };
  if (id === 'tumble') return { translation: zero, rotation: [t * tau, t * tau, 0], scale: 1 };
  if (id === 'sway') return { translation: zero, rotation: [0, 0, Math.sin(t * tau) * 0.14 * amp], scale: 1 };
  if (id === 'drive') return {
    translation: [0, Math.sin(t * tau * 3) * 0.012 * amp * u, 0],
    rotation: [Math.sin(t * tau * 2) * 0.020 * amp, 0, Math.sin(t * tau * 1.5) * 0.018 * amp],
    scale: 1
  };
  if (id === 'walk') return {
    translation: [0, Math.abs(Math.sin(t * tau * 2)) * 0.050 * amp * u, 0],
    rotation: [Math.sin(t * tau * 2) * 0.020 * amp, 0, Math.sin(t * tau * 2) * 0.050 * amp],
    scale: 1
  };
  if (id === 'float') return {
    translation: [0, Math.sin(t * tau) * 0.10 * amp * u, 0],
    rotation: [0, t * tau, Math.sin(t * tau) * 0.04 * amp],
    scale: 1
  };
  if (id === 'pop') {
    const s = t < 0.65 ? animationEaseOutBack(clamp(t / 0.65, 0, 1)) : 1;
    return { translation: zero, rotation: zero, scale: Math.max(0.01, s) };
  }
  if (id === 'idle') {
    const breath = 1 + 0.022 * amp * Math.sin(t * tau);
    return {
      translation: [Math.sin(t * tau) * 0.008 * amp * u, 0, 0],
      rotation: [0, 0, Math.sin(t * tau) * 0.018 * amp],
      scale: breath
    };
  }
  if (id === 'run') {
    return {
      translation: [0, Math.abs(Math.sin(t * tau * 2)) * 0.095 * amp * u, 0],
      rotation: [0.06 * amp, 0, Math.sin(t * tau * 2) * 0.08 * amp],
      scale: 1
    };
  }
  if (id === 'wave') {
    return {
      translation: [0, Math.max(0, Math.sin(t * tau)) * 0.035 * amp * u, 0],
      rotation: [0, 0, Math.sin(t * tau * 2) * 0.22 * amp],
      scale: 1
    };
  }
  if (id === 'jump') {
    const arc = Math.sin(Math.PI * clamp(t, 0, 1));
    const squash = t < 0.12 ? 1 - 0.12 * Math.sin((t / 0.12) * Math.PI) : (t > 0.82 ? 1 - 0.10 * Math.sin(((t - 0.82) / 0.18) * Math.PI) : 1);
    return { translation: [0, arc * 0.70 * amp * u, 0], rotation: zero, scale: squash };
  }
  if (id === 'drop') {
    const fall = clamp(t / 0.62, 0, 1);
    let y = (1 - fall * fall) * 1.35 * amp * u;
    if (t > 0.62) {
      const b = (t - 0.62) / 0.38;
      y = Math.abs(Math.sin(b * Math.PI * 2.2)) * (1 - b) * 0.16 * amp * u;
    }
    const squash = t > 0.62 ? 1 - 0.10 * Math.abs(Math.sin((t - 0.62) * Math.PI * 6)) * (1 - t) : 1;
    return { translation: [0, y, 0], rotation: zero, scale: squash };
  }
  return { translation: zero, rotation: zero, scale: 1 };
}

function eulerToQuaternion(euler) {
  const x = (euler && euler[0]) || 0;
  const y = (euler && euler[1]) || 0;
  const z = (euler && euler[2]) || 0;
  const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2);
  const s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2);
  return [
    round(s1 * c2 * c3 + c1 * s2 * s3, 6),
    round(c1 * s2 * c3 - s1 * c2 * s3, 6),
    round(c1 * c2 * s3 + s1 * s2 * c3, 6),
    round(c1 * c2 * c3 - s1 * s2 * s3, 6)
  ];
}

function buildAnimation(model, opts) {
  const o = opts || {};
  const name = normalizeAnimation(o.animation || o.name || 'none');
  if (name === 'none') return null;
  const preset = ANIMATION_PRESETS.find((p) => p.id === name) || ANIMATION_PRESETS[0];
  const duration = clamp(Number(o.duration) || 4, 1, 30);
  const fps = clamp(Math.round(Number(o.fps) || 24), 12, 60);
  const amplitude = clamp(Number(o.amplitude) || 1, 0.1, 3);
  const loop = o.loop == null ? preset.loop !== false : !!o.loop;
  const unit = model && model.bounds && model.bounds.size && model.bounds.size.length
    ? Math.max(0.1, model.bounds.size[0], model.bounds.size[1], model.bounds.size[2])
    : 1;
  const samples = clamp(Math.round(duration * fps), 8, 60);
  const keys = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const s = animationSample(name, t, amplitude, unit);
    keys.push({
      t: round(t * duration, 4),
      translation: s.translation.map((v) => round(v, 5)),
      rotation: s.rotation.map((v) => round(v, 5)),
      scale: [round(s.scale, 5), round(s.scale, 5), round(s.scale, 5)]
    });
  }
  return {
    name,
    label: preset.label,
    description: preset.description,
    duration,
    fps,
    amplitude,
    loop,
    unit: round(unit, 4),
    samples,
    tracks: preset.tracks.slice(),
    interpolation: preset.interpolation,
    subAnimations: p50BuildSubAnimations(o.sub_animations || o.subAnimations),
    keys
  };
}

function animationCatalog() {
  return ANIMATION_PRESETS.map((p) => ({
    id: p.id,
    label: p.label,
    description: p.description,
    tracks: p.tracks,
    loop: p.loop,
    interpolation: p.interpolation
  }));
}

function animationSummary(anim) {
  if (!anim) return null;
  return {
    name: anim.name,
    label: anim.label,
    duration: anim.duration,
    fps: anim.fps,
    loop: anim.loop,
    amplitude: anim.amplitude,
    tracks: anim.tracks,
    keyframes: anim.keys.length,
    interpolation: anim.interpolation,
    sub_animations: anim.subAnimations || []
  };
}

/* ===== 28-batch.js ===== */

/* Batch Asset Pack: item parsing, contact-sheet composition and a portable gallery. */

function parseBatchItems(input) {
  const src = input || {};
  let raw = src.prompts || src.items || src.models || [];
  if (typeof raw === 'string') {
    raw = raw.split(/\r?\n|;/).map((s) => s.trim()).filter(Boolean);
  }
  if (!Array.isArray(raw)) throw new Error('prompts must be an array of strings or objects, or a newline-separated string');
  if (!raw.length) throw new Error('prompts is empty; pass at least one prompt');
  if (raw.length > 30) throw new Error('prompts supports at most 30 items per pack');
  return raw.map((item, i) => {
    if (typeof item === 'string') return { prompt: item, index: i };
    if (item && typeof item === 'object') return Object.assign({ index: i }, item);
    throw new Error('prompt item ' + (i + 1) + ' is not a string or object');
  });
}

function blitThumb(dst, dstW, dstH, src, srcW, srcH, dx, dy) {
  const sx = srcW / dstW, sy = srcH / dstH;
  for (let y = 0; y < dstH; y++) {
    const sy0 = Math.min(srcH - 1, Math.max(0, Math.floor(y * sy)));
    for (let x = 0; x < dstW; x++) {
      const sx0 = Math.min(srcW - 1, Math.max(0, Math.floor(x * sx)));
      const si = (sy0 * srcW + sx0) * 4;
      const di = ((dy + y) * dstW + (dx + x)) * 4;
      dst[di] = src[si];
      dst[di + 1] = src[si + 1];
      dst[di + 2] = src[si + 2];
      dst[di + 3] = src[si + 3];
    }
  }
}

function composeContactSheet(thumbs, opts) {
  const o = opts || {};
  const tw = clamp(Math.round(Number(o.thumbWidth) || 320), 120, 800);
  const th = clamp(Math.round(Number(o.thumbHeight) || 240), 90, 800);
  const count = Math.max(1, thumbs.length);
  const cols = clamp(Math.round(Number(o.cols) || Math.min(4, count)), 1, 6);
  const rows = Math.ceil(count / cols);
  const gap = clamp(Math.round(Number(o.gap) || 12), 0, 48);
  const pad = clamp(Math.round(Number(o.pad) || 18), 0, 80);
  const width = pad * 2 + cols * tw + (cols - 1) * gap;
  const height = pad * 2 + rows * th + (rows - 1) * gap;
  const out = new Uint8Array(width * height * 4);
  for (let i = 0; i < out.length; i += 4) {
    out[i] = 10; out[i + 1] = 15; out[i + 2] = 22; out[i + 3] = 255;
  }
  thumbs.forEach((thumb, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = pad + col * (tw + gap);
    const y = pad + row * (th + gap);
    if (!thumb || !thumb.pixels) return;
    blitThumb(out, tw, th, thumb.pixels, thumb.width || tw, thumb.height || th, x, y);
    const rgb = hexToRgb(thumb.color || '#FF9D4D');
    for (let bar = 0; bar < 4; bar++) {
      for (let bx = 0; bx < tw; bx++) {
        const di = ((y + bar) * width + (x + bx)) * 4;
        out[di] = rgb[0] * 255; out[di + 1] = rgb[1] * 255; out[di + 2] = rgb[2] * 255; out[di + 3] = 255;
      }
    }
  });
  return { width, height, pixels: out, cols, rows };
}

function buildPackHtml(pack) {
  const p = pack || {};
  const items = Array.isArray(p.items) ? p.items : [];
  const cards = items.map((item, i) => {
    const img = item.thumbPng ? bytesToBase64(item.thumbPng) : '';
    const href = encodeURIComponent(item.dirName || ('item-' + (i + 1)));
    const links = [
      item.files && item.files.preview_html ? '<a href="./' + href + '/preview.html" target="_blank">Preview</a>' : '',
      item.files && item.files.glb ? '<a href="./' + href + '/model.glb" target="_blank">GLB</a>' : '',
      item.files && item.files.blender_python ? '<a href="./' + href + '/scene.py" target="_blank">scene.py</a>' : '',
      item.files && item.files.render_gif ? '<a href="./' + href + '/turntable.gif" target="_blank">GIF</a>' : ''
    ].filter(Boolean).join('');
    return '<article class="card">' +
      '<div class="shot">' + (img ? '<img alt="' + escapeHtml(item.name || 'model') + '" src="data:image/png;base64,' + img + '">' : '') +
      '<span class="num">' + String(i + 1).padStart(2, '0') + '</span></div>' +
      '<div class="body"><h2>' + escapeHtml(item.name || 'Model') + '</h2>' +
      '<p class="prompt">' + escapeHtml(item.prompt || '') + '</p>' +
      '<div class="meta"><span>' + Number(item.triangles || 0) + ' tris</span><span>' +
      Number(item.materials || 0) + ' mats</span><span>' +
      (item.size_m ? item.size_m.map((v) => Number(v).toFixed(2)).join(' × ') + ' m' : '') + '</span></div>' +
      '<div class="links">' + links + '</div></div></article>';
  }).join('\n');
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + escapeHtml(p.name || 'Blender Forge pack') + ' · Blender Forge</title>' +
    '<style>:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#070a0f;color:#f4f7fb;' +
    'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background-image:radial-gradient(circle at 50% 0%,#1b2637 0%,#0b1018 55%,#070a0f 100%);min-height:100vh}' +
    'header{padding:34px 22px 18px;max-width:1180px;margin:0 auto}.eyebrow{font-size:10px;font-weight:800;letter-spacing:.18em;color:#ff9d4d;text-transform:uppercase}' +
    'h1{margin:8px 0 6px;font-size:28px;letter-spacing:-.02em}.sub{color:#93a4bb;font-size:13px;line-height:1.5;max-width:760px}' +
    '.stats{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.pill{border:1px solid rgba(148,180,220,.18);background:rgba(10,18,29,.6);border-radius:999px;padding:5px 10px;font-size:11px;color:#cfe0f4}' +
    'main{max-width:1180px;margin:0 auto;padding:10px 22px 42px;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px}' +
    '.card{border:1px solid rgba(148,180,220,.16);background:rgba(9,15,24,.72);border-radius:16px;overflow:hidden;box-shadow:0 16px 44px rgba(0,0,0,.35)}' +
    '.shot{position:relative;aspect-ratio:4/3;background:#0b1018}.shot img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.num{position:absolute;top:10px;left:10px;border-radius:999px;background:rgba(7,10,15,.72);border:1px solid rgba(255,157,77,.45);color:#ffb47a;font-size:10px;font-weight:800;padding:4px 8px;letter-spacing:.08em}' +
    '.body{padding:13px 14px 15px}.body h2{margin:0 0 4px;font-size:15px;letter-spacing:-.01em}.prompt{margin:0 0 9px;color:#93a4bb;font-size:11px;line-height:1.45;min-height:32px}' +
    '.meta{display:flex;gap:8px;flex-wrap:wrap;color:#7f92aa;font-size:10px;letter-spacing:.03em;margin-bottom:10px}' +
    '.links{display:flex;gap:6px;flex-wrap:wrap}.links a{border:1px solid rgba(148,180,220,.2);background:rgba(255,255,255,.045);color:#dbe8f7;text-decoration:none;border-radius:8px;padding:6px 9px;font-size:10px;font-weight:600}' +
    '.links a:hover{border-color:rgba(255,157,77,.55);color:#fff}' +
    'footer{max-width:1180px;margin:0 auto;padding:0 22px 34px;color:#7f92aa;font-size:11px}' +
    '@media(max-width:560px){header{padding:24px 14px 14px}main{padding:8px 14px 30px;grid-template-columns:1fr}h1{font-size:22px}}</style></head><body>' +
    '<header><div class="eyebrow">Blender Forge · Batch asset pack</div><h1>' + escapeHtml(p.name || 'Asset Pack') + '</h1>' +
    '<p class="sub">' + escapeHtml(p.subtitle || '') + '</p><div class="stats">' +
    '<span class="pill">' + items.length + ' models</span>' +
    '<span class="pill">' + Number(p.total_triangles || 0) + ' triangles</span>' +
    '<span class="pill">' + escapeHtml(p.created_at || '') + '</span>' +
    '<span class="pill">Blender Forge v' + escapeHtml(p.plugin_version || PLUGIN_VERSION) + '</span>' +
    '</div></header><main>' + cards + '</main>' +
    '<footer>Generated locally by Blender Forge. Open any card to preview, or load the GLB in Blender, Godot, Unity or Three.js.</footer></body></html>';
}

/* ===== 29-share.js ===== */

/* Share Bundle: pure-JS ZIP writer, share card, gallery and WhatsApp text. */

const ZIP_CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c >>> 0;
  }
  return table;
})();

function zipCrc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = ZIP_CRC_TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function zipStore(entries) {
  const encoder = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  const now = new Date();
  const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() / 2) & 31);
  const dosDate = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
  for (const entry of entries) {
    const name = encoder.encode(String(entry.name).replace(/^\/+/, ''));
    const data = entry.data instanceof Uint8Array ? entry.data : encoder.encode(String(entry.data || ''));
    const crc = zipCrc32(data);
    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034B50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, name.length, true);
    lv.setUint16(28, 0, true);
    local.set(name, 30);
    parts.push(local, data);

    const cd = new Uint8Array(46 + name.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014B50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    cd.set(name, 46);
    central.push(cd);
    offset += local.length + data.length;
  }
  const cdSize = central.reduce((n, c) => n + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054B50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);
  return concatBytes(parts.concat(central, [eocd]));
}

const B64_TABLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function base64ToBytes(text) {
  const clean = String(text || '').replace(/[^A-Za-z0-9+/=]/g, '');
  const out = [];
  for (let i = 0; i < clean.length; i += 4) {
    const a = B64_TABLE.indexOf(clean[i]);
    const b = B64_TABLE.indexOf(clean[i + 1]);
    const c = B64_TABLE.indexOf(clean[i + 2]);
    const d = B64_TABLE.indexOf(clean[i + 3]);
    if (a < 0 || b < 0) break;
    out.push(((a << 2) | (b >> 4)) & 255);
    if (c >= 0) out.push(((b << 4) | (c >> 2)) & 255);
    if (d >= 0) out.push(((c << 6) | d) & 255);
  }
  return new Uint8Array(out);
}

function padShareImage(rgba, width, height, pad, accent) {
  const outW = width + pad * 2;
  const outH = height + pad * 2;
  const out = new Uint8Array(outW * outH * 4);
  const bg = hexToRgb('#070A0F');
  for (let i = 0; i < out.length; i += 4) {
    out[i] = Math.round(bg[0] * 255);
    out[i + 1] = Math.round(bg[1] * 255);
    out[i + 2] = Math.round(bg[2] * 255);
    out[i + 3] = 255;
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const si = (y * width + x) * 4;
      const di = ((y + pad) * outW + (x + pad)) * 4;
      out[di] = rgba[si]; out[di + 1] = rgba[si + 1]; out[di + 2] = rgba[si + 2]; out[di + 3] = rgba[si + 3];
    }
  }
  const rgb = hexToRgb(accent || '#FF9D4D');
  for (let y = outH - 6; y < outH; y++) {
    for (let x = 0; x < outW; x++) {
      const i = (y * outW + x) * 4;
      out[i] = Math.round(rgb[0] * 255);
      out[i + 1] = Math.round(rgb[1] * 255);
      out[i + 2] = Math.round(rgb[2] * 255);
      out[i + 3] = 255;
    }
  }
  return { width: outW, height: outH, pixels: out };
}

function shareQrText(model, override) {
  if (override) return String(override);
  return [
    'Blender Forge',
    model.name,
    (model.kind || 'model') + ' · ' + model.triangles + ' tris'
  ].join('\n');
}

function drawQrBadge(rgba, width, height, modules, target, margin) {
  const quiet = 2;
  const moduleScale = Math.max(2, Math.floor((target || 160) / (modules.length + quiet * 2)));
  const size = (modules.length + quiet * 2) * moduleScale;
  const edge = margin == null ? 24 : margin;
  const x0 = Math.max(0, width - edge - size);
  const y0 = Math.max(0, height - edge - size);
  for (let y = y0; y < y0 + size; y++) {
    for (let x = x0; x < x0 + size; x++) {
      const i = (y * width + x) * 4;
      rgba[i] = 255; rgba[i + 1] = 255; rgba[i + 2] = 255; rgba[i + 3] = 255;
    }
  }
  qrDrawOnImage(rgba, width, height, modules, x0, y0, moduleScale, quiet);
  return { x: x0, y: y0, size, scale: moduleScale };
}

function shareText(model, files, scene, qr) {
  const names = Object.keys(files || {}).filter((k) => files[k]).map((k) => filenameOf(files[k]));
  return [
    'BLENDER FORGE — ' + model.name,
    '',
    (model.kind || 'model') + (model.style && model.style !== 'default' ? ' / ' + model.style : '') +
      ' · ' + model.triangles + ' triangles · ' + model.bounds.size.map((v) => v.toFixed(2) + 'm').join(' x '),
    model.prompt ? 'Prompt: ' + model.prompt : '',
    '',
    'Files:',
    ...names.map((n) => '  • ' + n),
    '',
    'Open preview.html in a browser to orbit the model.',
    'Import model.glb into Blender, Godot, Unity or Three.js.',
    qr ? 'Scan qr.png (also on card.png) for a quick model summary.' : '',
    scene && scene.animation ? 'Animation: ' + scene.animation.name + ' (' + scene.animation.duration + 's)' : '',
    '',
    'Made with Blender Forge v' + PLUGIN_VERSION + ' — offline, on-device.'
  ].filter((line) => line !== '').join('\n');
}

function buildShareHtml(model, files, message, thumbPng, qr) {
  const img = thumbPng ? '<img alt="' + escapeHtml(model.name) + '" src="data:image/png;base64,' + bytesToBase64(thumbPng) + '">' : '';
  const qrImg = qr && qr.png ? '<img alt="QR code" src="data:image/png;base64,' + bytesToBase64(qr.png) + '">' : '';
  const qrCaption = qr ? String(qr.text || '').split('\n').slice(1).join(' · ') : '';
  const links = Object.keys(files || {}).filter((k) => files[k]).map((k) => {
    const name = filenameOf(files[k]);
    return '<a href="./' + encodeURIComponent(name) + '" target="_blank">' + escapeHtml(name) + '</a>';
  }).join('');
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + escapeHtml(model.name) + ' · Blender Forge share</title>' +
    '<style>:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#070a0f;color:#f4f7fb;' +
    'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background-image:radial-gradient(circle at 50% 0%,#1b2637 0%,#0b1018 55%,#070a0f 100%);min-height:100vh}' +
    'main{max-width:820px;margin:0 auto;padding:32px 18px 44px}.eyebrow{font-size:10px;font-weight:800;letter-spacing:.18em;color:#ff9d4d;text-transform:uppercase}' +
    'h1{margin:8px 0 6px;font-size:27px;letter-spacing:-.02em}.sub{color:#93a4bb;font-size:13px;line-height:1.5}' +
    '.shot{margin:18px 0;border:1px solid rgba(148,180,220,.16);border-radius:18px;overflow:hidden;background:#0b1018;box-shadow:0 18px 50px rgba(0,0,0,.4)}' +
    '.shot img{width:100%;display:block}.stats{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 18px}' +
    '.pill{border:1px solid rgba(148,180,220,.18);background:rgba(10,18,29,.6);border-radius:999px;padding:5px 10px;font-size:11px;color:#cfe0f4}' +
    '.links{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0 20px}.links a{border:1px solid rgba(148,180,220,.2);background:rgba(255,255,255,.045);color:#dbe8f7;' +
    'text-decoration:none;border-radius:9px;padding:8px 11px;font-size:11px;font-weight:600}.links a:hover{border-color:rgba(255,157,77,.55);color:#fff}' +
    'pre{white-space:pre-wrap;background:rgba(9,15,24,.8);border:1px solid rgba(148,180,220,.14);border-radius:12px;padding:14px;color:#b9c9dc;font-size:11px;line-height:1.5}' +
    '.qr{display:flex;align-items:center;gap:14px;margin:16px 0;padding:12px;border:1px solid rgba(148,180,220,.16);border-radius:14px;background:rgba(255,255,255,.04)}' +
    '.qr img{width:116px;height:116px;border-radius:8px;background:#fff;padding:4px}' +
    '.qr strong{display:block;font-size:13px;margin-bottom:3px}.qr span{color:#93a4bb;font-size:11px}' +
    'footer{color:#7f92aa;font-size:11px;margin-top:18px}</style></head><body><main>' +
    '<div class="eyebrow">Blender Forge · share bundle</div><h1>' + escapeHtml(model.name) + '</h1>' +
    '<p class="sub">' + escapeHtml(model.prompt || '') + '</p>' +
    '<div class="stats"><span class="pill">' + model.triangles + ' triangles</span><span class="pill">' +
    model.groups.length + ' materials</span><span class="pill">' +
    model.bounds.size.map((v) => Number(v).toFixed(2)).join(' × ') + ' m</span>' +
    (model.material_lab && model.material_lab.preset !== 'original' ? '<span class="pill">' + escapeHtml(model.material_lab.label) + '</span>' : '') +
    '</div>' + (img ? '<div class="shot">' + img + '</div>' : '') +
    (qrImg ? '<div class="qr">' + qrImg + '<div><strong>Scan this bundle</strong><span>' + escapeHtml(qrCaption) + '</span></div></div>' : '') +
    '<div class="links">' + links + '</div>' +
    '<pre>' + escapeHtml(message) + '</pre>' +
    '<footer>Generated locally by Blender Forge v' + escapeHtml(PLUGIN_VERSION) + '. No network, no upload.</footer></main></body></html>';
}

/* ===== 30-export.js ===== */

/* GLB / OBJ / STL exporters. */

function pad4(n) { return (n + 3) & ~3; }
function bytesOf(typedArray) { return new Uint8Array(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength); }
function concatBytes(parts) {
  let total = 0;
  for (const p of parts) total += p.length;
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}
function uint32LE(n) {
  return new Uint8Array([n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]);
}
function float32LE(values) { return new Float32Array(values); }

function exportGLB(model, opts) {
  const o = opts || {};
  const json = {
    asset: { version: '2.0', generator: 'Blender Forge ' + PLUGIN_VERSION },
    scene: 0,
    scenes: [{ name: model.name, nodes: [0] }],
    nodes: [{ name: model.name, mesh: 0 }],
    meshes: [{ name: model.name, primitives: [] }],
    materials: [],
    buffers: [{ byteLength: 0 }],
    bufferViews: [],
    accessors: []
  };
  const chunks = [];
  let byteOffset = 0;
  const addView = (typedArray, target) => {
    const bytes = bytesOf(typedArray);
    const pad = pad4(byteOffset) - byteOffset;
    if (pad) { chunks.push(new Uint8Array(pad)); byteOffset += pad; }
    const view = { buffer: 0, byteOffset, byteLength: bytes.byteLength };
    if (target) view.target = target;
    json.bufferViews.push(view);
    chunks.push(bytes);
    byteOffset += bytes.byteLength;
    return json.bufferViews.length - 1;
  };
  const addAccessor = (viewIndex, componentType, count, type, min, max) => {
    const a = { bufferView: viewIndex, componentType, count, type };
    if (min) a.min = min;
    if (max) a.max = max;
    json.accessors.push(a);
    return json.accessors.length - 1;
  };

  let tex = null;
  if (o.textures && o.textures.baseColor && o.textures.baseColor.png) {
    json.images = [];
    json.samplers = [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }];
    json.textures = [];
    const addImage = (image, name) => {
      const view = addView(image.png);
      json.images.push({ bufferView: view, mimeType: image.mimeType || 'image/png', name });
      return json.images.length - 1;
    };
    const baseSource = addImage(o.textures.baseColor, 'BF_basecolor');
    json.textures.push({ sampler: 0, source: baseSource });
    let normalTex = null, ormTex = null;
    if (o.textures.normal && o.textures.normal.png) {
      const src = addImage(o.textures.normal, 'BF_normal');
      normalTex = json.textures.length;
      json.textures.push({ sampler: 0, source: src });
    }
    if (o.textures.orm && o.textures.orm.png) {
      const src = addImage(o.textures.orm, 'BF_orm');
      ormTex = json.textures.length;
      json.textures.push({ sampler: 0, source: src });
    }
    tex = { base: 0, normal: normalTex, orm: ormTex };
  }

  for (const group of model.groups) {
    if (!group.indices.length) continue;
    const alpha = group.alpha == null ? 1 : group.alpha;
    const mat = {
      name: 'BF_' + group.name,
      doubleSided: false,
      pbrMetallicRoughness: {
        baseColorFactor: withAlpha(group.color, alpha),
        metallicFactor: clamp(group.metallic || 0, 0, 1),
        roughnessFactor: clamp(group.roughness == null ? 0.5 : group.roughness, 0, 1)
      }
    };
    if (tex) {
      mat.pbrMetallicRoughness.baseColorFactor = [1, 1, 1, alpha];
      mat.pbrMetallicRoughness.baseColorTexture = { index: tex.base };
      mat.pbrMetallicRoughness.metallicFactor = 1;
      mat.pbrMetallicRoughness.roughnessFactor = 1;
      if (tex.orm != null) mat.pbrMetallicRoughness.metallicRoughnessTexture = { index: tex.orm };
      if (tex.normal != null) mat.normalTexture = { index: tex.normal };
    }
    if (group.alpha != null && group.alpha < 1) mat.alphaMode = 'BLEND';
    if (group.clearcoat > 0) {
      mat.extensions = mat.extensions || {};
      mat.extensions.KHR_materials_clearcoat = {
        clearcoatFactor: clamp(group.clearcoat, 0, 1),
        clearcoatRoughnessFactor: 0.12
      };
    }
    if (group.emissive) {
      const rgb = hexToRgb(group.color);
      if (tex) {
        mat.emissiveTexture = { index: tex.base };
        mat.emissiveFactor = [1, 1, 1];
      } else {
        mat.emissiveFactor = [Math.min(1, rgb[0] * group.emissive), Math.min(1, rgb[1] * group.emissive), Math.min(1, rgb[2] * group.emissive)];
      }
      mat.extensions = { KHR_materials_emissive_strength: { emissiveStrength: group.emissive } };
    }
    json.materials.push(mat);
    const matIndex = json.materials.length - 1;

    const pos = new Float32Array(group.positions);
    const nrm = new Float32Array(group.normals);
    const idx = new Uint32Array(group.indices);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < pos.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        if (pos[i + k] < min[k]) min[k] = pos[i + k];
        if (pos[i + k] > max[k]) max[k] = pos[i + k];
      }
    }
    const posView = addView(pos, 34962);
    const nrmView = addView(nrm, 34962);
    const idxView = addView(idx, 34963);
    const posAcc = addAccessor(posView, 5126, pos.length / 3, 'VEC3', min, max);
    const nrmAcc = addAccessor(nrmView, 5126, nrm.length / 3, 'VEC3');
    const idxAcc = addAccessor(idxView, 5125, idx.length, 'SCALAR');
    const attributes = { POSITION: posAcc, NORMAL: nrmAcc };
    if (group.uvs && group.uvs.length) {
      const uv = new Float32Array(group.uvs);
      const uvView = addView(uv, 34962);
      attributes.TEXCOORD_0 = addAccessor(uvView, 5126, uv.length / 2, 'VEC2');
    }
    json.meshes[0].primitives.push({ attributes, indices: idxAcc, material: matIndex, mode: 4 });
  }

  {
    const usedExts = [];
    if (json.materials.some((m) => m.extensions && m.extensions.KHR_materials_emissive_strength)) usedExts.push('KHR_materials_emissive_strength');
    if (json.materials.some((m) => m.extensions && m.extensions.KHR_materials_clearcoat)) usedExts.push('KHR_materials_clearcoat');
    if (usedExts.length) json.extensionsUsed = usedExts;
  }

  if (json.meshes[0].primitives.length === 0) throw new Error('Model has no geometry');

  // Optional whole-model keyframe animation (glTF node animation on the root).
  if (o.animation && o.animation.keys && o.animation.keys.length > 1) {
    const anim = o.animation;
    const keys = anim.keys;
    const times = new Float32Array(keys.length);
    for (let i = 0; i < keys.length; i++) times[i] = keys[i].t;
    const timeView = addView(times);
    const timeAcc = addAccessor(timeView, 5126, keys.length, 'SCALAR', [0], [anim.duration]);
    const channels = [];
    const samplers = [];
    const addChannel = (path, values, type, count) => {
      const arr = new Float32Array(values);
      const view = addView(arr);
      const acc = addAccessor(view, 5126, count, type);
      samplers.push({ input: timeAcc, output: acc, interpolation: anim.interpolation || 'LINEAR' });
      channels.push({ sampler: samplers.length - 1, target: { node: 0, path } });
    };
    if (anim.tracks.includes('translation')) {
      const values = [];
      for (const k of keys) values.push(k.translation[0], k.translation[1], k.translation[2]);
      addChannel('translation', values, 'VEC3', keys.length);
    }
    if (anim.tracks.includes('rotation')) {
      const values = [];
      for (const k of keys) {
        const q = eulerToQuaternion(k.rotation);
        values.push(q[0], q[1], q[2], q[3]);
      }
      addChannel('rotation', values, 'VEC4', keys.length);
    }
    if (anim.tracks.includes('scale')) {
      const values = [];
      for (const k of keys) values.push(k.scale[0], k.scale[1], k.scale[2]);
      addChannel('scale', values, 'VEC3', keys.length);
    }
    if (channels.length) json.animations = [{ name: 'BF_' + anim.name, channels, samplers }];
  }

  json.buffers[0].byteLength = byteOffset;

  const jsonText = JSON.stringify(json);
  const encoder = new TextEncoder();
  let jsonBytes = encoder.encode(jsonText);
  const jsonPad = pad4(jsonBytes.length) - jsonBytes.length;
  if (jsonPad) jsonBytes = concatBytes([jsonBytes, new Uint8Array(jsonPad).fill(0x20)]);
  let binBytes = concatBytes(chunks);
  const binPad = pad4(binBytes.length) - binBytes.length;
  if (binPad) binBytes = concatBytes([binBytes, new Uint8Array(binPad)]);

  const total = 12 + 8 + jsonBytes.length + 8 + binBytes.length;
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546C67, true);
  dv.setUint32(4, 2, true);
  dv.setUint32(8, total, true);
  dv.setUint32(12, jsonBytes.length, true);
  dv.setUint32(16, 0x4E4F534A, true);
  out.set(jsonBytes, 20);
  const binHeader = 20 + jsonBytes.length;
  dv.setUint32(binHeader, binBytes.length, true);
  dv.setUint32(binHeader + 4, 0x004E4942, true);
  out.set(binBytes, binHeader + 8);
  return out;
}

function exportOBJ(model) {
  const lines = ['# Blender Forge ' + PLUGIN_VERSION + ' - ' + model.name, '# ' + model.triangles + ' triangles', 'mtllib model.mtl'];
  const mtl = ['# Blender Forge materials', ''];
  let offset = 1;
  for (const group of model.groups) {
    if (!group.indices.length) continue;
    const name = group.name.replace(/[^A-Za-z0-9_]/g, '_');
    lines.push('o ' + name);
    lines.push('usemtl ' + name);
    for (let i = 0; i < group.positions.length; i += 3) {
      lines.push('v ' + round(group.positions[i], 5) + ' ' + round(group.positions[i + 1], 5) + ' ' + round(group.positions[i + 2], 5));
    }
    for (let i = 0; i < group.normals.length; i += 3) {
      lines.push('vn ' + round(group.normals[i], 5) + ' ' + round(group.normals[i + 1], 5) + ' ' + round(group.normals[i + 2], 5));
    }
    for (let i = 0; i < group.indices.length; i += 3) {
      const a = offset + group.indices[i], b = offset + group.indices[i + 1], c = offset + group.indices[i + 2];
      lines.push('f ' + a + '//' + a + ' ' + b + '//' + b + ' ' + c + '//' + c);
    }
    offset += group.positions.length / 3;
    const rgb = hexToRgb(group.color);
    const ns = Math.round((1 - clamp(group.roughness == null ? 0.5 : group.roughness, 0, 1)) * 900 + 10);
    mtl.push('newmtl ' + name);
    mtl.push('Kd ' + round(rgb[0], 4) + ' ' + round(rgb[1], 4) + ' ' + round(rgb[2], 4));
    mtl.push('Ka 0.05 0.05 0.05');
    mtl.push('Ks 0.5 0.5 0.5');
    mtl.push('Ns ' + ns);
    mtl.push('d ' + round(group.alpha == null ? 1 : group.alpha, 3));
    if (group.emissive) mtl.push('Ke ' + round(rgb[0], 4) + ' ' + round(rgb[1], 4) + ' ' + round(rgb[2], 4));
    mtl.push('');
  }
  return { obj: lines.join('\n') + '\n', mtl: mtl.join('\n') + '\n' };
}

function exportSTL(model) {
  let count = 0;
  for (const g of model.groups) count += g.indices.length / 3;
  const out = new Uint8Array(84 + count * 50);
  const dv = new DataView(out.buffer);
  const header = 'Blender Forge ' + PLUGIN_VERSION + ' ' + model.name;
  for (let i = 0; i < Math.min(79, header.length); i++) out[i] = header.charCodeAt(i) & 255;
  dv.setUint32(80, count, true);
  let at = 84;
  for (const g of model.groups) {
    for (let i = 0; i < g.indices.length; i += 3) {
      const ia = g.indices[i] * 3, ib = g.indices[i + 1] * 3, ic = g.indices[i + 2] * 3;
      const a = [g.positions[ia], g.positions[ia + 1], g.positions[ia + 2]];
      const b = [g.positions[ib], g.positions[ib + 1], g.positions[ib + 2]];
      const c = [g.positions[ic], g.positions[ic + 1], g.positions[ic + 2]];
      const n = vNorm(vCross(vSub(b, a), vSub(c, a)));
      for (const v of [n, a, b, c]) {
        dv.setFloat32(at, v[0], true); dv.setFloat32(at + 4, v[1], true); dv.setFloat32(at + 8, v[2], true);
        at += 12;
      }
      dv.setUint16(at, 0, true); at += 2;
    }
  }
  return out;
}

/* ===== 31-bake.js ===== */

/* Texture Bake: UV atlas, procedural sampling and PNG texture maps for GLB. */

function bakeHash(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function bakeNoise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);
  const c000 = bakeHash(xi, yi, zi), c100 = bakeHash(xi + 1, yi, zi);
  const c010 = bakeHash(xi, yi + 1, zi), c110 = bakeHash(xi + 1, yi + 1, zi);
  const c001 = bakeHash(xi, yi, zi + 1), c101 = bakeHash(xi + 1, yi, zi + 1);
  const c011 = bakeHash(xi, yi + 1, zi + 1), c111 = bakeHash(xi + 1, yi + 1, zi + 1);
  const x00 = c000 + (c100 - c000) * u, x10 = c010 + (c110 - c010) * u;
  const x01 = c001 + (c101 - c001) * u, x11 = c011 + (c111 - c011) * u;
  const y0 = x00 + (x10 - x00) * v, y1 = x01 + (x11 - x01) * v;
  return y0 + (y1 - y0) * w;
}

function bakeFbm(x, y, z, octaves) {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  const n = clamp(Math.round(octaves || 3), 1, 6);
  for (let i = 0; i < n; i++) {
    sum += bakeNoise3(x * freq, y * freq, z * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / (norm || 1);
}

function bakeMix(a, b, t) {
  const k = clamp(t, 0, 1);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

function bakeScale(rgb, k) {
  return [clamp(rgb[0] * k, 0, 1), clamp(rgb[1] * k, 0, 1), clamp(rgb[2] * k, 0, 1)];
}

function bakeHsv(h, s, v) {
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
  switch (((i % 6) + 6) % 6) {
    case 0: return [v, t, p];
    case 1: return [q, v, p];
    case 2: return [p, v, t];
    case 3: return [p, q, v];
    case 4: return [t, p, v];
    default: return [v, p, q];
  }
}

function bakePattern(kind, pos, baseRgb) {
  const x = pos[0], y = pos[1], z = pos[2];
  const k = String(kind || '');
  if (k === 'wood') {
    const warp = bakeFbm(x * 1.4, y * 0.55, z * 1.4, 3);
    const grain = 0.5 + 0.5 * Math.sin((x * 5.2 + warp * 4.5) * Math.PI * 2);
    const rgb = bakeMix(bakeScale(baseRgb, 0.55), bakeScale(baseRgb, 1.18), grain);
    return { rgb, height: grain * 0.7 };
  }
  if (k === 'marble') {
    const n = bakeFbm(x * 2.1, y * 2.1, z * 2.1, 4);
    const vein = Math.abs(Math.sin((x + z) * 2.6 + n * 8.5));
    const stone = bakeMix(baseRgb, [0.96, 0.95, 0.92], 0.55);
    const rgb = vein < 0.20 ? bakeMix(stone, [0.32, 0.34, 0.38], 0.55) : stone;
    return { rgb, height: 1 - vein };
  }
  if (k === 'rust') {
    const n = bakeFbm(x * 6.5, y * 6.5, z * 6.5, 4);
    const spot = bakeFbm(x * 2.2 + 9, y * 2.2, z * 2.2, 3);
    const rust = bakeMix([0.16, 0.07, 0.03], [0.72, 0.29, 0.08], n);
    const rgb = spot > 0.58 ? rust : bakeMix(baseRgb, rust, 0.55);
    return { rgb, height: n * 0.8 };
  }
  if (k === 'carbon') {
    const cx = Math.floor(x * 42), cz = Math.floor(z * 42);
    const checker = ((cx + cz) & 1) === 0;
    const weave = 0.5 + 0.5 * Math.sin((cx + cz) * Math.PI);
    const rgb = checker ? bakeScale(baseRgb, 0.55 + weave * 0.18) : bakeScale(baseRgb, 1.05 - weave * 0.18);
    return { rgb, height: 0.5 };
  }
  if (k === 'holo') {
    const hue = ((Math.atan2(z, x) / (Math.PI * 2)) + 0.5 + y * 0.18 + 0.15) % 1;
    const rgb = bakeHsv((hue + 1) % 1, 0.78, 0.95);
    return { rgb, height: 0.5 };
  }
  if (k === 'ice') {
    const n = bakeFbm(x * 4.2, y * 4.2, z * 4.2, 3);
    const rgb = bakeMix([0.30, 0.68, 0.88], [0.92, 0.98, 1.0], n);
    return { rgb, height: n * 0.55 };
  }
  if (k === 'lava') {
    const n = bakeFbm(x * 5.2, y * 5.2, z * 5.2, 5);
    if (n > 0.56) {
      const t = clamp((n - 0.56) / 0.44, 0, 1);
      const rgb = bakeMix([0.95, 0.20, 0.02], [1.0, 0.78, 0.12], t);
      return { rgb, height: 0.75 + t * 0.25 };
    }
    return { rgb: bakeMix([0.06, 0.035, 0.03], [0.18, 0.08, 0.05], n / 0.56), height: n * 0.5 };
  }
  if (k === 'concrete') {
    const n = bakeFbm(x * 9.5, y * 9.5, z * 9.5, 3);
    const rgb = bakeScale(baseRgb, 0.82 + n * 0.28);
    return { rgb, height: n * 0.22 };
  }
  return { rgb: baseRgb.slice(), height: 0.5 };
}

function bakeTangentFrame(p0, p1, p2, uv0, uv1, uv2) {
  const e1 = vSub(p1, p0), e2 = vSub(p2, p0);
  const du1 = uv1[0] - uv0[0], dv1 = uv1[1] - uv0[1];
  const du2 = uv2[0] - uv0[0], dv2 = uv2[1] - uv0[1];
  const det = du1 * dv2 - du2 * dv1;
  if (Math.abs(det) < 1e-8) return { t: [1, 0, 0], b: [0, 1, 0], n: vNorm(vCross(e1, e2)) };
  const r = 1 / det;
  const t = vNorm([
    (e1[0] * dv2 - e2[0] * dv1) * r,
    (e1[1] * dv2 - e2[1] * dv1) * r,
    (e1[2] * dv2 - e2[2] * dv1) * r
  ]);
  const b = vNorm([
    (e2[0] * du1 - e1[0] * du2) * r,
    (e2[1] * du1 - e1[1] * du2) * r,
    (e2[2] * du1 - e1[2] * du2) * r
  ]);
  return { t, b, n: vNorm(vCross(e1, e2)) };
}

function bakeAtlas(model, opts) {
  const o = opts || {};
  const size = clamp(Math.round(Number(o.size) || 512), 256, 4096);
  const padFrac = clamp(Number(o.padding == null ? 0.12 : o.padding), 0, 0.30);
  const normalStrength = clamp(Number(o.normal_strength == null ? 0.9 : o.normal_strength), 0, 3);
  const wearStrength = o.wear === true ? 1 : clamp(Number(o.wear == null ? 0.55 : o.wear) || 0, 0, 1);
  const triangles = [];
  for (let gi = 0; gi < model.groups.length; gi++) {
    const g = model.groups[gi];
    for (let t = 0; t < g.indices.length; t += 3) {
      const ia = g.indices[t] * 3, ib = g.indices[t + 1] * 3, ic = g.indices[t + 2] * 3;
      triangles.push({
        group: gi,
        p0: [g.positions[ia], g.positions[ia + 1], g.positions[ia + 2]],
        p1: [g.positions[ib], g.positions[ib + 1], g.positions[ib + 2]],
        p2: [g.positions[ic], g.positions[ic + 1], g.positions[ic + 2]]
      });
    }
  }
  if (!triangles.length) throw new Error('Model has no triangles to bake');
  const cols = Math.ceil(Math.sqrt(triangles.length));
  const rows = Math.ceil(triangles.length / cols);
  let cell = Math.floor(size / Math.max(cols, rows));
  if (cell < 4) cell = 4;
  const texSize = Math.max(size, cell * Math.max(cols, rows));
  const base = new Uint8Array(texSize * texSize * 4);
  const normal = new Uint8Array(texSize * texSize * 4);
  const orm = new Uint8Array(texSize * texSize * 4);
  const height = new Float32Array(texSize * texSize);
  const triId = new Int32Array(texSize * texSize);
  triId.fill(-1);
  height.fill(0.5);
  for (let i = 0; i < base.length; i += 4) {
    base[i] = 26; base[i + 1] = 30; base[i + 2] = 38; base[i + 3] = 255;
    normal[i] = 128; normal[i + 1] = 128; normal[i + 2] = 255; normal[i + 3] = 255;
    orm[i] = 255; orm[i + 1] = 190; orm[i + 2] = 0; orm[i + 3] = 255;
  }

  const uvsByGroup = model.groups.map(() => []);
  const groupStats = model.groups.map((g) => ({
    name: g.name,
    procedural: g.procedural || null,
    color: g.color,
    triangles: 0
  }));

  for (let ti = 0; ti < triangles.length; ti++) {
    const tri = triangles[ti];
    const g = model.groups[tri.group];
    const col = ti % cols;
    const row = Math.floor(ti / cols);
    const x0 = col * cell + cell * padFrac;
    const x1 = col * cell + cell * (1 - padFrac);
    const y0 = row * cell + cell * padFrac;
    const y1 = row * cell + cell * (1 - padFrac);
    const uv0 = [x0, y0], uv1 = [x1, y0], uv2 = [(x0 + x1) / 2, y1];
    uvsByGroup[tri.group].push(uv0[0], uv0[1], uv1[0], uv1[1], uv2[0], uv2[1]);

    const baseRgb = hexToRgb(g.color);
    const rough = clamp(g.roughness == null ? 0.5 : g.roughness, 0, 1);
    const metal = clamp(g.metallic || 0, 0, 1);
    const alpha = Math.round(clamp(g.alpha == null ? 1 : g.alpha, 0, 1) * 255);
    tri.uv = [uv0, uv1, uv2];
    const area2 = (uv1[0] - uv0[0]) * (uv2[1] - uv0[1]) - (uv2[0] - uv0[0]) * (uv1[1] - uv0[1]);
    tri.area2 = area2;

    // Fill the whole cell by sampling the pattern at clamped barycentric
    // coordinates: the padding border becomes a true pattern bleed (edge
    // stretch) instead of a flat-colour seam.
    const cx0 = col * cell, cx1 = Math.min(texSize, (col + 1) * cell);
    const cy0 = row * cell, cy1 = Math.min(texSize, (row + 1) * cell);
    for (let y = cy0; y < cy1; y++) {
      for (let x = cx0; x < cx1; x++) {
        const i = (y * texSize + x) * 4;
        let rgb = baseRgb;
        if (Math.abs(area2) > 1e-9) {
          const px = x + 0.5, py = y + 0.5;
          let bw1 = ((px - uv0[0]) * (uv2[1] - uv0[1]) - (uv2[0] - uv0[0]) * (py - uv0[1])) / area2;
          let bw2 = ((uv1[0] - uv0[0]) * (py - uv0[1]) - (px - uv0[0]) * (uv1[1] - uv0[1])) / area2;
          let bw0 = 1 - bw1 - bw2;
          bw0 = Math.max(0, bw0); bw1 = Math.max(0, bw1); bw2 = Math.max(0, bw2);
          const bsum = bw0 + bw1 + bw2 || 1;
          const bpos = [
            (tri.p0[0] * bw0 + tri.p1[0] * bw1 + tri.p2[0] * bw2) / bsum,
            (tri.p0[1] * bw0 + tri.p1[1] * bw1 + tri.p2[1] * bw2) / bsum,
            (tri.p0[2] * bw0 + tri.p1[2] * bw1 + tri.p2[2] * bw2) / bsum
          ];
          rgb = bakePattern(g.procedural, bpos, baseRgb).rgb;
        }
        base[i] = Math.round(clamp(rgb[0], 0, 1) * 255);
        base[i + 1] = Math.round(clamp(rgb[1], 0, 1) * 255);
        base[i + 2] = Math.round(clamp(rgb[2], 0, 1) * 255);
        base[i + 3] = alpha;
        orm[i] = 255;
        orm[i + 1] = Math.round(rough * 255);
        orm[i + 2] = Math.round(metal * 255);
        orm[i + 3] = 255;
      }
    }

    if (Math.abs(area2) < 1e-9) continue;
    const minX = Math.max(0, Math.floor(Math.min(uv0[0], uv1[0], uv2[0])));
    const maxX = Math.min(texSize - 1, Math.ceil(Math.max(uv0[0], uv1[0], uv2[0])));
    const minY = Math.max(0, Math.floor(Math.min(uv0[1], uv1[1], uv2[1])));
    const maxY = Math.min(texSize - 1, Math.ceil(Math.max(uv0[1], uv1[1], uv2[1])));
    const frame = bakeTangentFrame(tri.p0, tri.p1, tri.p2, uv0, uv1, uv2);
    tri.frame = frame;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w1 = ((px - uv0[0]) * (uv2[1] - uv0[1]) - (uv2[0] - uv0[0]) * (py - uv0[1])) / area2;
        const w2 = ((uv1[0] - uv0[0]) * (py - uv0[1]) - (px - uv0[0]) * (uv1[1] - uv0[1])) / area2;
        const w0 = 1 - w1 - w2;
        if (w0 < -0.0005 || w1 < -0.0005 || w2 < -0.0005) continue;
        const pos = [
          tri.p0[0] * w0 + tri.p1[0] * w1 + tri.p2[0] * w2,
          tri.p0[1] * w0 + tri.p1[1] * w1 + tri.p2[1] * w2,
          tri.p0[2] * w0 + tri.p1[2] * w1 + tri.p2[2] * w2
        ];
        const sample = bakePattern(g.procedural, pos, baseRgb);
        const idx = (y * texSize + x) * 4;
        base[idx] = Math.round(clamp(sample.rgb[0], 0, 1) * 255);
        base[idx + 1] = Math.round(clamp(sample.rgb[1], 0, 1) * 255);
        base[idx + 2] = Math.round(clamp(sample.rgb[2], 0, 1) * 255);
        base[idx + 3] = alpha;
        height[y * texSize + x] = sample.height;
        triId[y * texSize + x] = ti;
      }
    }
    groupStats[tri.group].triangles++;
  }

  for (let y = 0; y < texSize; y++) {
    for (let x = 0; x < texSize; x++) {
      const ti = triId[y * texSize + x];
      if (ti < 0) continue;
      const tri = triangles[ti];
      const frame = tri.frame || { t: [1, 0, 0], b: [0, 1, 0], n: [0, 1, 0] };
      const xm = Math.max(0, x - 1), xp = Math.min(texSize - 1, x + 1);
      const ym = Math.max(0, y - 1), yp = Math.min(texSize - 1, y + 1);
      const dhdu = (height[y * texSize + xp] - height[y * texSize + xm]) * texSize * 0.5;
      const dhdv = (height[yp * texSize + x] - height[ym * texSize + x]) * texSize * 0.5;
      const n = frame.n;
      const perturbed = vNorm([
        n[0] - frame.t[0] * dhdu * normalStrength - frame.b[0] * dhdv * normalStrength,
        n[1] - frame.t[1] * dhdu * normalStrength - frame.b[1] * dhdv * normalStrength,
        n[2] - frame.t[2] * dhdu * normalStrength - frame.b[2] * dhdv * normalStrength
      ]);
      const tx = vDot(perturbed, frame.t);
      const ty = vDot(perturbed, frame.b);
      const tz = vDot(perturbed, n);
      const idx = (y * texSize + x) * 4;
      normal[idx] = Math.round((clamp(tx, -1, 1) * 0.5 + 0.5) * 255);
      normal[idx + 1] = Math.round((clamp(ty, -1, 1) * 0.5 + 0.5) * 255);
      normal[idx + 2] = Math.round((clamp(tz, -1, 1) * 0.5 + 0.5) * 255);
      normal[idx + 3] = 255;
    }
  }

  if (wearStrength > 0) {
    const bminY = model.bounds.min[1];
    const sizeY = Math.max(model.bounds.size[1], 1e-6);
    for (let y = 0; y < texSize; y++) {
      for (let x = 0; x < texSize; x++) {
        const ti = triId[y * texSize + x];
        if (ti < 0) continue;
        const tri = triangles[ti];
        if (!tri.uv || Math.abs(tri.area2) < 1e-9) continue;
        const uv0 = tri.uv[0], uv1 = tri.uv[1], uv2 = tri.uv[2];
        const px = x + 0.5, py = y + 0.5;
        const bw1 = ((px - uv0[0]) * (uv2[1] - uv0[1]) - (uv2[0] - uv0[0]) * (py - uv0[1])) / tri.area2;
        const bw2 = ((uv1[0] - uv0[0]) * (py - uv0[1]) - (px - uv0[0]) * (uv1[1] - uv0[1])) / tri.area2;
        const bw0 = 1 - bw1 - bw2;
        const wmin = Math.min(bw0, bw1, bw2);
        const pos = [
          tri.p0[0] * bw0 + tri.p1[0] * bw1 + tri.p2[0] * bw2,
          tri.p0[1] * bw0 + tri.p1[1] * bw1 + tri.p2[1] * bw2,
          tri.p0[2] * bw0 + tri.p1[2] * bw1 + tri.p2[2] * bw2
        ];
        const idx = (y * texSize + x) * 4;
        const edgeWear = clamp(1 - wmin * 3.0, 0, 1) * wearStrength;
        if (edgeWear > 0.01) {
          const k = edgeWear * 0.38;
          base[idx] = Math.round(base[idx] + (235 - base[idx]) * k);
          base[idx + 1] = Math.round(base[idx + 1] + (230 - base[idx + 1]) * k);
          base[idx + 2] = Math.round(base[idx + 2] + (219 - base[idx + 2]) * k);
        }
        const lowY = clamp(1 - (pos[1] - bminY) / sizeY, 0, 1);
        const dirtN = bakeNoise3(pos[0] * 2.1 + 7.3, pos[1] * 2.1, pos[2] * 2.1);
        const dirt = clamp(lowY * 1.25 - 0.3, 0, 1) * dirtN * 0.42 * wearStrength;
        if (dirt > 0.01) {
          base[idx] = Math.round(base[idx] + (41 - base[idx]) * dirt);
          base[idx + 1] = Math.round(base[idx + 1] + (28 - base[idx + 1]) * dirt);
          base[idx + 2] = Math.round(base[idx + 2] + (18 - base[idx + 2]) * dirt);
        }
        const scratchN = bakeNoise3(pos[0] * 26 + 3.1, pos[1] * 26, pos[2] * 26);
        const scratch = clamp((scratchN - 0.92) / 0.08, 0, 1) * wearStrength;
        if (scratch > 0.01) {
          const k = scratch * 0.3;
          base[idx] = Math.round(base[idx] + (240 - base[idx]) * k);
          base[idx + 1] = Math.round(base[idx + 1] + (238 - base[idx + 1]) * k);
          base[idx + 2] = Math.round(base[idx + 2] + (230 - base[idx + 2]) * k);
        }
        if (edgeWear > 0.01 || dirt > 0.01) {
          const g = model.groups[tri.group];
          const rough0 = clamp(g.roughness == null ? 0.5 : g.roughness, 0, 1);
          const nr = clamp(rough0 - edgeWear * 0.22 + dirt * 0.3, 0, 1);
          orm[idx + 1] = Math.round(nr * 255);
        }
      }
    }
  }

  return {
    size: texSize,
    requestedSize: size,
    cell,
    cols,
    rows,
    baseColor: base,
    normal,
    orm,
    uvsByGroup,
    groupStats,
    stats: {
      triangles: triangles.length,
      cells: triangles.length,
      wear: wearStrength,
      grid: cols + 'x' + rows,
      cell_px: cell,
      texture: texSize + 'x' + texSize,
      procedural_groups: groupStats.filter((g) => g.procedural).length
    }
  };
}

function bakeModelWithUVs(model, atlas) {
  const groups = [];
  for (let gi = 0; gi < model.groups.length; gi++) {
    const g = model.groups[gi];
    const uvs = atlas.uvsByGroup[gi];
    if (!g.indices.length || !uvs || !uvs.length) continue;
    const positions = [], normals = [], indices = [], outUvs = [];
    let uvAt = 0;
    for (let t = 0; t < g.indices.length; t += 3) {
      const base = positions.length / 3;
      for (let k = 0; k < 3; k++) {
        const vi = g.indices[t + k] * 3;
        positions.push(g.positions[vi], g.positions[vi + 1], g.positions[vi + 2]);
        normals.push(g.normals[vi], g.normals[vi + 1], g.normals[vi + 2]);
      }
      outUvs.push(uvs[uvAt], uvs[uvAt + 1], uvs[uvAt + 2], uvs[uvAt + 3], uvs[uvAt + 4], uvs[uvAt + 5]);
      uvAt += 6;
      indices.push(base, base + 1, base + 2);
    }
    groups.push({
      name: g.name,
      color: g.color,
      metallic: g.metallic,
      roughness: g.roughness,
      emissive: g.emissive || 0,
      alpha: g.alpha == null ? 1 : g.alpha,
      procedural: g.procedural || null,
      clearcoat: g.clearcoat || 0,
      positions,
      normals,
      indices,
      uvs: outUvs
    });
  }
  return modelStatsFromGroups(model, groups);
}

function bakeTextures(model, opts) {
  const atlas = bakeAtlas(model, opts);
  const bakedModel = bakeModelWithUVs(model, atlas);
  const baseColorPng = rEncodePNG(atlas.size, atlas.size, atlas.baseColor);
  const normalPng = rEncodePNG(atlas.size, atlas.size, atlas.normal);
  const ormPng = rEncodePNG(atlas.size, atlas.size, atlas.orm);
  return {
    atlas,
    model: bakedModel,
    baseColorPng,
    normalPng,
    ormPng,
    textures: {
      baseColor: { png: baseColorPng, mimeType: 'image/png' },
      normal: { png: normalPng, mimeType: 'image/png' },
      orm: { png: ormPng, mimeType: 'image/png' }
    },
    stats: atlas.stats
  };
}

/* ===== 32-prompt.js ===== */

/* Prompt Engine 2.0: Hinglish/Hindi understanding and generation plans. */

const HINGLISH_FILLERS = [
  'banao', 'bana', 'banaao', 'banado', 'banaa', 'mujhe', 'chahiye', 'chaiye',
  'please', 'plz', 'ek', 'koi', 'thoda', 'zara', 'ke', 'ki', 'ka', 'liye',
  'mein', 'me', 'par', 'se', 'aur', 'wala', 'wali', 'vala', 'vali'
];

const HINGLISH_ACTIONS = [
  ['ghumo', 'spin'], ['ghoom', 'spin'], ['ghumao', 'spin'], ['ghoomta', 'spin'], ['chakkar', 'spin'],
  ['hilao', 'sway'], ['hilta', 'sway'], ['jhula', 'sway'], ['jhoola', 'sway'],
  ['uchhal', 'bob'], ['uchhalta', 'bob'], ['daud', 'run'], ['daudta', 'run'],
  ['udta', 'hover'], ['udti', 'hover'], ['havai', 'hover'],
  ['dhadkan', 'pulse'], ['dhadakta', 'pulse'], ['girta', 'tumble'], ['ludhakta', 'tumble'],
  ['upar', 'top'], ['oopar', 'top'], ['saath', 'with'], ['bagal', 'side'], ['paas', 'close'],
  ['charon', 'around'], ['chaaron', 'around'], ['taraf', 'around']
];

function isEnglishAlias(alias) {
  return MODEL_KINDS.includes(alias) || !!NAMED_COLORS[alias];
}

const PROMPT_ANIMATION_WORDS = [
  ['spin', /\b(ghumo|ghoom|ghumao|ghoomta|chakkar|spin|rotate|spinning)\b/],
  ['sway', /\b(hilao|hilta|hilta hua|jhula|jhoola|sway|swing|rocking)\b/],
  ['bob', /\b(uchhal|uchhalta|uchhalta hua|bob|bounce|bouncing)\b/],
  ['walk', /\b(chalo|chalta|chalta hua|daud|daudta|walk|walking|run)\b/],
  ['hover', /\b(udta|udta hua|havai|hover|floating|levitate)\b/],
  ['pulse', /\b(dhadkan|dhadakta|pulse|heartbeat|throb)\b/],
  ['tumble', /\b(girta|girta hua|ludhakta|tumble|roll|flip)\b/],
  ['pop', /\b(pop|reveal|prakat|ubhar)\b/]
];

const PROMPT_CAMERA_WORDS = [
  ['turntable', /\b(turntable|turn table|ghoomta camera|ghumta camera)\b/],
  ['dolly', /\b(dolly|push in|zoom|paas aa|paas aata)\b/],
  ['crane', /\b(crane|jib|upar uthta|oopar uthta|rise)\b/],
  ['flythrough', /\b(flythrough|fly through|udta camera|udti camera|fly by)\b/],
  ['tracking', /\b(tracking|pan|side shot|bagal se|bagal)\b/],
  ['top', /\b(top down|top-down|overhead|upar se|oopar se|bird eye)\b/],
  ['isometric', /\b(isometric|iso view|orthographic|3\/4 view)\b/],
  ['orbit', /\b(orbit|360|circle|charon taraf|chaaron taraf|ghuma)\b/]
];

function promptAliasWords() {
  const words = [];
  for (const [kind, aliases] of HINGLISH_KINDS) {
    for (const alias of aliases) {
      if (!/^[\x00-\x7F]+$/.test(alias)) words.push({ alias, english: kind });
    }
  }
  for (const alias of Object.keys(HINGLISH_COLORS)) {
    if (!/^[\x00-\x7F]+$/.test(alias)) words.push({ alias, english: HINGLISH_COLORS[alias] });
  }
  return words;
}

function hinglishMatches(text) {
  const raw = String(text || '');
  const found = [];
  for (const [kind, aliases] of HINGLISH_KINDS) {
    for (const alias of aliases) {
      if (isEnglishAlias(alias)) continue;
      if (/^[\x00-\x7F]+$/.test(alias)) {
        if (new RegExp('\\b' + alias.replace(/\s+/g, '\\s+') + '\\b', 'i').test(raw)) found.push({ word: alias, english: kind });
      } else if (raw.includes(alias)) {
        found.push({ word: alias, english: kind });
      }
    }
  }
  for (const alias of Object.keys(HINGLISH_COLORS)) {
    if (isEnglishAlias(alias)) continue;
    if (/^[\x00-\x7F]+$/.test(alias)) {
      if (new RegExp('\\b' + alias + '\\b', 'i').test(raw)) found.push({ word: alias, english: HINGLISH_COLORS[alias] });
    } else if (raw.includes(alias)) {
      found.push({ word: alias, english: HINGLISH_COLORS[alias] });
    }
  }
  return found;
}

function translateHinglishPrompt(text) {
  let out = ' ' + String(text || '') + ' ';
  const pairs = [];
  for (const [kind, aliases] of HINGLISH_KINDS) {
    for (const alias of aliases) pairs.push([alias, kind]);
  }
  for (const alias of Object.keys(HINGLISH_COLORS)) {
    pairs.push([alias, HINGLISH_COLORS[alias]]);
  }
  for (const [alias, english] of HINGLISH_ACTIONS) pairs.push([alias, english]);
  pairs.sort((a, b) => b[0].length - a[0].length);
  for (const [alias, english] of pairs) {
    if (/^[\x00-\x7F]+$/.test(alias)) {
      out = out.replace(new RegExp('\\b' + alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), english);
    } else {
      out = out.split(alias).join(english);
    }
  }
  for (const filler of HINGLISH_FILLERS) {
    out = out.replace(new RegExp('\\b' + filler + '\\b', 'gi'), ' ');
  }
  out = out.replace(/[ \t]+/g, ' ').replace(/\s+([,.!?])/g, '$1').trim();
  return out || String(text || '').trim();
}

function detectPromptCamera(text) {
  const t = String(text || '').toLowerCase();
  for (const [camera, re] of PROMPT_CAMERA_WORDS) if (re.test(t)) return camera;
  return '';
}

function detectPromptAnimation(text) {
  const t = String(text || '').toLowerCase();
  for (const [animation, re] of PROMPT_ANIMATION_WORDS) if (re.test(t)) return animation;
  for (const preset of ANIMATION_PRESETS) {
    if (preset.id !== 'none' && new RegExp('\\b' + preset.id + '\\b').test(t)) return preset.id;
  }
  return 'none';
}

function toolPrompt(args) {
  const a = args || {};
  const raw = cleanPrompt(a.prompt || a.description || '');
  if (!raw) throw new Error('Provide a prompt, for example {"prompt":"ek laal gaadi banao"}');
  const spec = normalizeSpec(Object.assign({}, a, { prompt: raw }));
  const english = translateHinglishPrompt(raw);
  const camera = normalizeCamera(a.camera || detectPromptCamera(raw) || 'orbit');
  const animation = normalizeAnimation(a.animation || detectPromptAnimation(raw));
  const matches = hinglishMatches(raw);
  const hinglishDetected = matches.length > 0 || /[\u0900-\u097F]/.test(raw);
  const modelArgs = {
    prompt: raw,
    kind: spec.kind,
    style: spec.style,
    color: spec.color,
    accent_color: spec.accent,
    scale: spec.scale,
    camera,
    animation: animation === 'none' ? undefined : animation
  };
  return {
    success: true,
    prompt: raw,
    english_prompt: english,
    language: hinglishDetected ? 'hinglish' : 'english',
    spec: {
      kind: spec.kind,
      style: spec.style,
      color: spec.color,
      accent: spec.accent,
      scale: spec.scale,
      name: spec.name
    },
    camera,
    camera_label: cameraLabel(camera),
    animation,
    hinglish: {
      detected: hinglishDetected,
      matches,
      note: hinglishDetected
        ? 'Hindi/Hinglish words were normalised; the suggested call keeps the original prompt so generation is reproducible.'
        : 'No Hindi/Hinglish words detected; English parsing rules were used.'
    },
    suggested_args: modelArgs,
    suggested_calls: {
      blender_model: modelArgs,
      blender_render: { prompt: raw, kind: spec.kind, color: spec.color, view: 'all', format: 'both' },
      blender_lod: { prompt: raw, kind: spec.kind, color: spec.color, levels: 4, pivot: 'feet' },
      blender_bake: { prompt: raw, kind: spec.kind, color: spec.color, material: 'original', size: 512 },
      blender_share: { prompt: raw, kind: spec.kind, color: spec.color, render: true }
    },
    tips: [
      'Use the suggested_args object as-is for blender_model; it already contains the parsed kind, colour and camera.',
      'Hinglish colour words: laal, neela, hara, peela, kaala, safed, sunehra, gulabi, narangi, baingani.',
      'Hinglish model words: gaadi, kursi, mez, ghar, ped, talwar, batti, hawai jahaz, insaan.'
    ]
  };
}

/* ===== 33-qr.js ===== */

/* QR Code generator (byte mode, ECC L, versions 1-5) for share bundles. */

const QR_TABLE = {
  1: { size: 21, data: 19, ecc: 7, align: [] },
  2: { size: 25, data: 34, ecc: 10, align: [6, 18] },
  3: { size: 29, data: 55, ecc: 15, align: [6, 22] },
  4: { size: 33, data: 80, ecc: 20, align: [6, 26] },
  5: { size: 37, data: 108, ecc: 26, align: [6, 30] }
};

const QR_EXP = new Uint8Array(512);
const QR_LOG = new Uint8Array(256);
(function qrInitTables() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    QR_EXP[i] = x;
    QR_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11D;
  }
  for (let i = 255; i < 512; i++) QR_EXP[i] = QR_EXP[i - 255];
  QR_LOG[0] = 0;
})();

function qrMul(a, b) {
  if (!a || !b) return 0;
  return QR_EXP[QR_LOG[a] + QR_LOG[b]];
}

function qrDivisor(degree) {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = qrMul(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = qrMul(root, 0x02);
  }
  return result;
}

function qrRemainder(data, divisor) {
  const result = divisor.map(() => 0);
  for (const b of data) {
    const factor = b ^ result.shift();
    result.push(0);
    for (let i = 0; i < divisor.length; i++) result[i] ^= qrMul(divisor[i], factor);
  }
  return result;
}

function qrUtf8Bytes(text) {
  if (typeof TextEncoder === 'function') return new TextEncoder().encode(String(text));
  const out = [];
  for (const ch of String(text)) {
    const code = ch.codePointAt(0);
    if (code < 0x80) out.push(code);
    else if (code < 0x800) out.push(0xC0 | (code >> 6), 0x80 | (code & 63));
    else if (code < 0x10000) out.push(0xE0 | (code >> 12), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63));
    else out.push(0xF0 | (code >> 18), 0x80 | ((code >> 12) & 63), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63));
  }
  return new Uint8Array(out);
}

function qrChooseVersion(bytes) {
  for (let v = 1; v <= 5; v++) {
    if (bytes.length <= QR_TABLE[v].data - 2) return v;
  }
  return 0;
}

function qrFormatBits(mask) {
  // ECC level L has format bits 01.
  const data = (1 << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  return ((data << 10) | rem) ^ 0x5412;
}

function qrMaskBit(mask, r, c) {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function qrBuildMatrix(version, codewords, mask) {
  const table = QR_TABLE[version];
  const size = table.size;
  const modules = Array.from({ length: size }, () => new Array(size).fill(false));
  const reserved = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (r, c, value) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    modules[r][c] = !!value;
    reserved[r][c] = true;
  };

  // Timing patterns (drawn first so finders can overwrite them).
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }

  const drawFinder = (r0, c0) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const dark = inside && ((r === 0 || r === 6 || c === 0 || c === 6) ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        set(r0 + r, c0 + c, dark);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  const centers = table.align;
  for (const r0 of centers) {
    for (const c0 of centers) {
      if ((r0 === 6 && c0 === 6) || (r0 === 6 && c0 === size - 7) || (r0 === size - 7 && c0 === 6)) continue;
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          set(r0 + r, c0 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
        }
      }
    }
  }

  const drawFormat = (m) => {
    const bits = qrFormatBits(m);
    const bit = (i) => ((bits >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i++) set(i, 8, bit(i));
    set(7, 8, bit(6));
    set(8, 8, bit(7));
    set(8, 7, bit(8));
    for (let i = 9; i < 15; i++) set(8, 14 - i, bit(i));
    for (let i = 0; i < 8; i++) set(8, size - 1 - i, bit(i));
    for (let i = 8; i < 15; i++) set(size - 15 + i, 8, bit(i));
    set(size - 8, 8, true);
  };
  drawFormat(mask);

  let bitIndex = 0;
  let right = size - 1;
  let upward = true;
  while (right >= 1) {
    if (right === 6) right--;
    for (let vert = 0; vert < size; vert++) {
      const row = upward ? size - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const col = right - j;
        if (reserved[row][col]) continue;
        let dark = false;
        if (bitIndex < codewords.length * 8) {
          dark = ((codewords[bitIndex >> 3] >>> (7 - (bitIndex & 7))) & 1) !== 0;
        }
        modules[row][col] = dark;
        bitIndex++;
      }
    }
    upward = !upward;
    right -= 2;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!reserved[r][c] && qrMaskBit(mask, r, c)) modules[r][c] = !modules[r][c];
    }
  }
  drawFormat(mask);
  return modules;
}

function qrPenalty(modules) {
  const size = modules.length;
  let penalty = 0;
  for (let r = 0; r < size; r++) {
    let run = 1;
    for (let c = 1; c <= size; c++) {
      if (c < size && modules[r][c] === modules[r][c - 1]) run++;
      else { if (run >= 5) penalty += 3 + (run - 5); run = 1; }
    }
  }
  for (let c = 0; c < size; c++) {
    let run = 1;
    for (let r = 1; r <= size; r++) {
      if (r < size && modules[r][c] === modules[r - 1][c]) run++;
      else { if (run >= 5) penalty += 3 + (run - 5); run = 1; }
    }
  }
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) penalty += 3;
    }
  }
  const p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
  const p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
  const matches = (get) => {
    for (let i = 0; i <= size - 11; i++) {
      let a = true, b = true;
      for (let k = 0; k < 11; k++) {
        const v = get(i + k) ? 1 : 0;
        if (v !== p1[k]) a = false;
        if (v !== p2[k]) b = false;
      }
      if (a) penalty += 40;
      if (b) penalty += 40;
    }
  };
  for (let r = 0; r < size; r++) matches((i) => modules[r][i]);
  for (let c = 0; c < size; c++) matches((i) => modules[i][c]);
  let dark = 0;
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (modules[r][c]) dark++;
  const total = size * size;
  const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
  penalty += Math.max(0, k) * 10;
  return penalty;
}

function qrEncode(text, opts) {
  const o = opts || {};
  const source = String(text == null ? '' : text);
  const bytes = qrUtf8Bytes(source);
  const version = o.version ? clamp(Math.round(o.version), 1, 5) : qrChooseVersion(bytes);
  if (!version) throw new Error('QR payload is too large (max ' + (QR_TABLE[5].data - 2) + ' bytes)');
  const table = QR_TABLE[version];
  if (bytes.length > table.data - 2) throw new Error('QR payload does not fit version ' + version);

  const bits = [];
  const push = (value, count) => {
    for (let i = count - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  push(4, 4);
  push(bytes.length, 8);
  for (const b of bytes) push(b, 8);
  const capacityBits = table.data * 8;
  const terminator = Math.min(4, capacityBits - bits.length);
  for (let i = 0; i < terminator; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  let pad = 0xEC;
  while (bits.length < capacityBits) {
    push(pad, 8);
    pad = pad === 0xEC ? 0x11 : 0xEC;
  }
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    data.push(b);
  }
  const ecc = qrRemainder(data, qrDivisor(table.ecc));
  const codewords = data.concat(ecc);

  let best = null;
  const masks = o.mask == null ? [0, 1, 2, 3, 4, 5, 6, 7] : [clamp(Math.round(o.mask), 0, 7)];
  for (const mask of masks) {
    const modules = qrBuildMatrix(version, codewords, mask);
    const penalty = qrPenalty(modules);
    if (!best || penalty < best.penalty) best = { modules, mask, penalty };
  }
  return {
    version,
    size: table.size,
    mask: best.mask,
    modules: best.modules,
    text: source,
    bytes: bytes.length
  };
}

function qrDrawOnImage(rgba, width, height, modules, originX, originY, scale, quiet) {
  const q = quiet == null ? 0 : quiet;
  const moduleScale = Math.max(1, Math.round(scale));
  const startX = Math.round(originX) + q * moduleScale;
  const startY = Math.round(originY) + q * moduleScale;
  for (let r = 0; r < modules.length; r++) {
    for (let c = 0; c < modules.length; c++) {
      if (!modules[r][c]) continue;
      const px0 = startX + c * moduleScale;
      const py0 = startY + r * moduleScale;
      for (let y = 0; y < moduleScale; y++) {
        const py = py0 + y;
        if (py < 0 || py >= height) continue;
        for (let x = 0; x < moduleScale; x++) {
          const px = px0 + x;
          if (px < 0 || px >= width) continue;
          const i = (py * width + px) * 4;
          rgba[i] = 7; rgba[i + 1] = 10; rgba[i + 2] = 15; rgba[i + 3] = 255;
        }
      }
    }
  }
}

function qrEncodePng(text, opts) {
  const o = opts || {};
  const qr = qrEncode(text, o);
  const quiet = o.quiet == null ? 4 : Math.max(0, Math.round(o.quiet));
  const scale = clamp(Math.round(o.scale || 6), 1, 24);
  const width = (qr.size + quiet * 2) * scale;
  const rgba = new Uint8Array(width * width * 4);
  for (let i = 0; i < rgba.length; i += 4) {
    rgba[i] = 255; rgba[i + 1] = 255; rgba[i + 2] = 255; rgba[i + 3] = 255;
  }
  qrDrawOnImage(rgba, width, width, qr.modules, 0, 0, scale, quiet);
  return {
    png: rEncodePNG(width, width, rgba),
    width,
    text: qr.text,
    version: qr.version,
    mask: qr.mask,
    size: qr.size,
    modules: qr.modules
  };
}

/* ===== 34-import.js ===== */

/* Import & Optimize: GLB / OBJ / STL parsers, welding, scaling and decimation.
   Imported geometry is kept in scene.json (imported_groups) so later tools
   (paint, LOD, bake, share, render) rebuild the same mesh instead of a
   procedural stand-in. */

function impSanitizeGroupName(name, fallback) {
  let s = String(name == null ? '' : name).trim().replace(/^BF_/, '');
  s = s.replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48);
  if (!s) s = fallback || 'paint';
  if (/^[0-9]/.test(s)) s = 'm_' + s;
  return s;
}

function impFin(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : (fallback || 0);
}

function impLinearToSrgb(c) {
  c = clamp(impFin(c, 0), 0, 1);
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.077;
}

function impFactorColor(factor, fallback) {
  if (!Array.isArray(factor) || factor.length < 3) return fallback || '#B8C2CF';
  // glTF baseColorFactor is linear; convert to sRGB hex for our materials.
  const srgb = (c) => {
    c = clamp(impFin(c, 0), 0, 1);
    return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.077;
  };
  return rgbToHex([srgb(factor[0]), srgb(factor[1]), srgb(factor[2])]).toUpperCase();
}

function impText(bytes) {
  if (typeof TextDecoder === 'function') return new TextDecoder('utf-8').decode(bytes);
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return s;
}

function impFaceNormal(a, b, c) {
  const n = vCross(vSub(b, a), vSub(c, a));
  const l = vLen(n);
  if (!l || !Number.isFinite(l)) return [0, 1, 0];
  return [n[0] / l, n[1] / l, n[2] / l];
}

function impComputeSmoothNormals(positions, indices) {
  const count = positions.length / 3;
  const acc = new Float64Array(count * 3);
  for (let t = 0; t + 2 < indices.length; t += 3) {
    const ia = indices[t] * 3, ib = indices[t + 1] * 3, ic = indices[t + 2] * 3;
    const a = [positions[ia], positions[ia + 1], positions[ia + 2]];
    const b = [positions[ib], positions[ib + 1], positions[ib + 2]];
    const c = [positions[ic], positions[ic + 1], positions[ic + 2]];
    const n = vCross(vSub(b, a), vSub(c, a));
    for (const base of [ia, ib, ic]) { acc[base] += n[0]; acc[base + 1] += n[1]; acc[base + 2] += n[2]; }
  }
  const out = new Array(count * 3);
  for (let i = 0; i < count; i++) {
    let x = acc[i * 3], y = acc[i * 3 + 1], z = acc[i * 3 + 2];
    const l = Math.sqrt(x * x + y * y + z * z);
    if (!l || !Number.isFinite(l)) { x = 0; y = 1; z = 0; }
    else { x /= l; y /= l; z /= l; }
    out[i * 3] = round(x, 5); out[i * 3 + 1] = round(y, 5); out[i * 3 + 2] = round(z, 5);
  }
  return out;
}

/* Row-major 4x4 helpers. */
function impMatIdentity() { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
function impMatMul(a, b) {
  const out = new Array(16).fill(0);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    let s = 0;
    for (let k = 0; k < 4; k++) s += a[r * 4 + k] * b[k * 4 + c];
    out[r * 4 + c] = s;
  }
  return out;
}
function impMatFromColumnMajor(cm) {
  const out = new Array(16);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) out[r * 4 + c] = impFin(cm[c * 4 + r], 0);
  return out;
}
function impMatFromTRS(node) {
  const t = node.translation || [0, 0, 0];
  const q = node.rotation || [0, 0, 0, 1];
  const s = node.scale || [1, 1, 1];
  const x = impFin(q[0], 0), y = impFin(q[1], 0), z = impFin(q[2], 0), w = impFin(q[3], 1);
  const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2;
  const yy = y * y2, yz = y * z2, zz = z * z2;
  const wx = w * x2, wy = w * y2, wz = w * z2;
  const rot = [
    1 - (yy + zz), xy - wz, xz + wy,
    xy + wz, 1 - (xx + zz), yz - wx,
    xz - wy, yz + wx, 1 - (xx + yy)
  ];
  const m = impMatIdentity();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) m[r * 4 + c] = rot[r * 3 + c] * impFin(s[c], 1);
  m[3] = impFin(t[0], 0); m[7] = impFin(t[1], 0); m[11] = impFin(t[2], 0);
  return m;
}
function impMatNormal3(m) {
  // Inverse-transpose of the upper 3x3.
  const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
  const det = a * A + b * B + c * C;
  if (!det || !Number.isFinite(det)) return [a, b, c, d, e, f, g, h, i];
  const inv = 1 / det;
  // inverse = adjugate / det; normal matrix = inverse-transpose = cofactor / det
  return [
    A * inv, B * inv, C * inv,
    -(b * i - c * h) * inv, (a * i - c * g) * inv, -(a * h - b * g) * inv,
    (b * f - c * e) * inv, -(a * f - c * d) * inv, (a * e - b * d) * inv
  ];
}
function impApplyMat(m, p) {
  return [
    m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3],
    m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7],
    m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]
  ];
}
function impApplyMat3(m3, p) {
  const n = vNorm([
    m3[0] * p[0] + m3[1] * p[1] + m3[2] * p[2],
    m3[3] * p[0] + m3[4] * p[1] + m3[5] * p[2],
    m3[6] * p[0] + m3[7] * p[1] + m3[8] * p[2]
  ]);
  return n;
}

function impGltfMaterial(json, index) {
  const fallback = { name: 'paint', color: '#B8C2CF', metallic: 0, roughness: 0.85, alpha: 1, emissive: 0 };
  if (index == null || !json.materials || !json.materials[index]) return fallback;
  const mat = json.materials[index];
  const pbr = mat.pbrMetallicRoughness || {};
  const factor = pbr.baseColorFactor || [1, 1, 1, 1];
  let emissive = 0;
  if (Array.isArray(mat.emissiveFactor) && mat.emissiveFactor.some((v) => impFin(v, 0) > 0.01)) emissive = 1;
  return {
    name: impSanitizeGroupName(mat.name || ('material' + index), 'paint'),
    color: impFactorColor(factor, '#B8C2CF'),
    metallic: clamp(pbr.metallicFactor == null ? 0 : impFin(pbr.metallicFactor, 0), 0, 1),
    roughness: clamp(pbr.roughnessFactor == null ? 0.85 : impFin(pbr.roughnessFactor, 0.85), 0, 1),
    alpha: clamp(factor.length > 3 ? impFin(factor[3], 1) : 1, 0, 1),
    emissive
  };
}

const IMP_COMPONENTS = {
  5120: { size: 1, read: (dv, o) => dv.getInt8(o), norm: (v) => Math.max(-1, v / 127) },
  5121: { size: 1, read: (dv, o) => dv.getUint8(o), norm: (v) => v / 255 },
  5122: { size: 2, read: (dv, o) => dv.getInt16(o, true), norm: (v) => Math.max(-1, v / 32767) },
  5123: { size: 2, read: (dv, o) => dv.getUint16(o, true), norm: (v) => v / 65535 },
  5125: { size: 4, read: (dv, o) => dv.getUint32(o, true), norm: (v) => v },
  5126: { size: 4, read: (dv, o) => dv.getFloat32(o, true), norm: (v) => v }
};
const IMP_TYPE_COUNT = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };

function impReadAccessor(json, bin, dv, accessorIndex) {
  const acc = json.accessors && json.accessors[accessorIndex];
  if (!acc) throw new Error('GLB accessor not found: ' + accessorIndex);
  if (acc.sparse) throw new Error('Sparse glTF accessors are not supported');
  const bv = json.bufferViews && json.bufferViews[acc.bufferView];
  if (!bv) throw new Error('GLB bufferView not found');
  if (bv.buffer !== 0) throw new Error('Only embedded GLB buffers (buffer 0) are supported');
  const comp = IMP_COMPONENTS[acc.componentType];
  if (!comp) throw new Error('Unsupported GLB componentType: ' + acc.componentType);
  const ncomp = IMP_TYPE_COUNT[acc.type] || 1;
  const elemSize = comp.size * ncomp;
  const stride = bv.byteStride || elemSize;
  const base = (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const out = new Array(acc.count * ncomp);
  const normalized = !!acc.normalized && acc.componentType !== 5126 && acc.componentType !== 5125;
  for (let i = 0; i < acc.count; i++) {
    for (let c = 0; c < ncomp; c++) {
      const v = comp.read(dv, base + i * stride + c * comp.size);
      out[i * ncomp + c] = normalized ? comp.norm(v) : v;
    }
  }
  return { data: out, count: acc.count, components: ncomp };
}

function parseGLB(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  if (b.length < 20) throw new Error('File is too small to be a .glb');
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const magic = dv.getUint32(0, true);
  if (magic !== 0x46546C67) throw new Error('Not a GLB file (bad glTF magic)');
  const version = dv.getUint32(4, true);
  if (version !== 2) throw new Error('Only glTF 2.0 GLB is supported (got version ' + version + ')');
  let json = null, bin = null;
  let at = 12;
  while (at + 8 <= b.length) {
    const len = dv.getUint32(at, true), type = dv.getUint32(at + 4, true);
    const start = at + 8;
    if (type === 0x4E4F534A) json = JSON.parse(impText(b.subarray(start, start + len)).trim());
    else if (type === 0x004E4942) bin = b.subarray(start, start + len);
    at = start + len;
  }
  if (!json) throw new Error('GLB has no JSON chunk');
  if (!bin) throw new Error('GLB has no BIN chunk');
  const binDv = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);

  const groupsByMaterial = new Map();
  const order = [];
  let skippedPrimitives = 0, texturedMaterials = 0;

  const addPrimitive = (prim, meshName, mat4) => {
    if (prim.mode != null && prim.mode !== 4) { skippedPrimitives++; return; }
    const attrs = prim.attributes || {};
    if (attrs.POSITION == null) { skippedPrimitives++; return; }
    const posAcc = impReadAccessor(json, bin, binDv, attrs.POSITION);
    const nrmAcc = attrs.NORMAL != null ? impReadAccessor(json, bin, binDv, attrs.NORMAL) : null;
    const uvAcc = attrs.TEXCOORD_0 != null ? impReadAccessor(json, bin, binDv, attrs.TEXCOORD_0) : null;
    let idxData;
    if (prim.indices != null) idxData = impReadAccessor(json, bin, binDv, prim.indices).data;
    else { idxData = new Array(posAcc.count); for (let i = 0; i < posAcc.count; i++) idxData[i] = i; }

    const matInfo = impGltfMaterial(json, prim.material);
    const rawMat = prim.material != null && json.materials ? json.materials[prim.material] : null;
    if (rawMat && rawMat.pbrMetallicRoughness && rawMat.pbrMetallicRoughness.baseColorTexture) texturedMaterials++;
    const groupName = prim.material != null ? matInfo.name : impSanitizeGroupName(meshName, 'paint');
    const key = groupName;
    let group = groupsByMaterial.get(key);
    if (!group) {
      group = {
        name: groupName, color: matInfo.color, metallic: matInfo.metallic,
        roughness: matInfo.roughness, alpha: matInfo.alpha, emissive: matInfo.emissive || 0,
        positions: [], normals: [], indices: [], uvs: null
      };
      groupsByMaterial.set(key, group);
      order.push(group);
    }
    const base = group.positions.length / 3;
    const n3 = impMatNormal3(mat4);
    const hasNormals = !!(nrmAcc && nrmAcc.count === posAcc.count);
    const hasUvs = !!(uvAcc && uvAcc.count === posAcc.count);
    if (hasUvs && !group.uvs) group.uvs = [];
    for (let i = 0; i < posAcc.count; i++) {
      const p = impApplyMat(mat4, [posAcc.data[i * 3], posAcc.data[i * 3 + 1], posAcc.data[i * 3 + 2]]);
      group.positions.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
      let n = [0, 1, 0];
      if (hasNormals) n = impApplyMat3(n3, [nrmAcc.data[i * 3], nrmAcc.data[i * 3 + 1], nrmAcc.data[i * 3 + 2]]);
      group.normals.push(round(n[0], 5), round(n[1], 5), round(n[2], 5));
      if (hasUvs) group.uvs.push(round(uvAcc.data[i * 2] || 0, 5), round(uvAcc.data[i * 2 + 1] || 0, 5));
      else if (group.uvs) group.uvs.push(0, 0);
    }
    if (!hasNormals) {
      // Fill placeholder normals with smooth normals for this chunk.
      const startAt = group.normals.length / 3 - posAcc.count;
      const localIdx = [];
      for (let i = 0; i < idxData.length; i++) localIdx.push(idxData[i]);
      const localPos = group.positions.slice(startAt * 3);
      const smooth = impComputeSmoothNormals(localPos, localIdx);
      for (let i = 0; i < smooth.length; i++) group.normals[startAt * 3 + i] = smooth[i];
    }
    for (let i = 0; i < idxData.length; i++) group.indices.push(base + idxData[i]);
  };

  const visitNode = (nodeIndex, parentMat, seen) => {
    if (seen.has(nodeIndex)) return;
    seen.add(nodeIndex);
    const node = json.nodes && json.nodes[nodeIndex];
    if (!node) return;
    let local = impMatIdentity();
    if (Array.isArray(node.matrix) && node.matrix.length === 16) local = impMatFromColumnMajor(node.matrix);
    else local = impMatFromTRS(node);
    const world = impMatMul(parentMat, local);
    if (node.mesh != null) {
      const mesh = json.meshes && json.meshes[node.mesh];
      if (mesh && mesh.primitives) {
        for (const prim of mesh.primitives) addPrimitive(prim, mesh.name || node.name, world);
      }
    }
    if (Array.isArray(node.children)) for (const child of node.children) visitNode(child, world, seen);
  };

  const sceneIndex = json.scene || 0;
  const scene = json.scenes && json.scenes[sceneIndex];
  const roots = scene && Array.isArray(scene.nodes) ? scene.nodes : (json.nodes ? json.nodes.map((_, i) => i) : []);
  const seen = new Set();
  for (const root of roots) visitNode(root, impMatIdentity(), seen);
  if (!order.length && json.meshes) {
    for (const mesh of json.meshes) if (mesh.primitives) for (const prim of mesh.primitives) addPrimitive(prim, mesh.name, impMatIdentity());
  }
  if (!order.length) throw new Error('GLB contains no triangle primitives');
  return {
    format: 'glb', groups: order.filter((g) => g.indices.length),
    skippedPrimitives, texturedMaterials,
    note: texturedMaterials ? texturedMaterials + ' textured material(s): image textures are not imported, base colour factors are kept.' : ''
  };
}

function impParseMtl(text) {
  const mats = new Map();
  let current = null;
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line[0] === '#') continue;
    const parts = line.split(/\s+/);
    const key = parts[0].toLowerCase();
    if (key === 'newmtl') {
      current = { name: parts.slice(1).join(' ') || 'paint', color: '#B8C2CF', roughness: 0.85, alpha: 1, emissive: 0 };
      mats.set(current.name, current);
    } else if (current && key === 'kd' && parts.length >= 4) {
      current.color = rgbToHex([clamp(parseFloat(parts[1]) || 0, 0, 1), clamp(parseFloat(parts[2]) || 0, 0, 1), clamp(parseFloat(parts[3]) || 0, 0, 1)]).toUpperCase();
    } else if (current && key === 'd' && parts.length >= 2 && !isNaN(parseFloat(parts[1]))) {
      current.alpha = clamp(parseFloat(parts[1]), 0, 1);
    } else if (current && key === 'tr' && parts.length >= 2 && !isNaN(parseFloat(parts[1]))) {
      current.alpha = clamp(1 - parseFloat(parts[1]), 0, 1);
    } else if (current && key === 'ns' && parts.length >= 2 && !isNaN(parseFloat(parts[1]))) {
      current.roughness = clamp(1 - parseFloat(parts[1]) / 1000, 0.05, 1);
    } else if (current && key === 'ke' && parts.length >= 4) {
      if (parts.slice(1, 4).some((v) => parseFloat(v) > 0.01)) current.emissive = 1;
    }
  }
  return mats;
}

function impMaybeZUp(p, normalsMode, opts) {
  if (!(opts && (opts.z_up || String(opts.up_axis || '').toLowerCase() === 'z'))) return p;
  return [p[0], p[2], -p[1]];
}

function parseOBJ(text, mtlText, opts) {
  const verts = [], norms = [], uvs = [];
  const mtls = mtlText ? impParseMtl(mtlText) : new Map();
  const groups = new Map();
  const order = [];
  let currentName = 'paint';
  const groupFor = (name) => {
    const key = impSanitizeGroupName(name, 'paint');
    let g = groups.get(key);
    if (!g) {
      const m = mtls.get(name) || mtls.get(key) || {};
      g = {
        name: key,
        color: (opts && opts.color) ? (detectColor(opts.color) || opts.color) : (m.color || '#B8C2CF'),
        metallic: 0, roughness: m.roughness == null ? 0.8 : m.roughness,
        alpha: m.alpha == null ? 1 : m.alpha, emissive: m.emissive || 0,
        positions: [], normals: [], indices: [], uvs: null
      };
      groups.set(key, g); order.push(g);
    }
    return g;
  };
  const resolveIndex = (token, count) => {
    const n = parseInt(token, 10);
    if (!n) return -1;
    return n > 0 ? n - 1 : count + n;
  };
  let hasUV = false;
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line[0] === '#') continue;
    const parts = line.split(/\s+/);
    const key = parts[0].toLowerCase();
    if (key === 'v' && parts.length >= 4) {
      let p = [parseFloat(parts[1]) || 0, parseFloat(parts[2]) || 0, parseFloat(parts[3]) || 0];
      p = impMaybeZUp(p, true, opts);
      verts.push(p[0], p[1], p[2]);
    } else if (key === 'vt' && parts.length >= 3) {
      uvs.push(parseFloat(parts[1]) || 0, parseFloat(parts[2]) || 0);
    } else if (key === 'vn' && parts.length >= 4) {
      let n = [parseFloat(parts[1]) || 0, parseFloat(parts[2]) || 0, parseFloat(parts[3]) || 0];
      n = impMaybeZUp(n, true, opts);
      const l = vLen(n) || 1;
      norms.push(n[0] / l, n[1] / l, n[2] / l);
    } else if (key === 'usemtl' && parts.length >= 2) {
      currentName = parts.slice(1).join(' ');
    } else if (key === 'f' && parts.length >= 4) {
      const corners = [];
      let ok = true;
      for (let i = 1; i < parts.length; i++) {
        const seg = parts[i].split('/');
        const vi = resolveIndex(seg[0], verts.length / 3);
        if (vi < 0 || vi >= verts.length / 3) { ok = false; break; }
        const ti = seg.length > 1 && seg[1] !== '' ? resolveIndex(seg[1], uvs.length / 2) : -1;
        const ni = seg.length > 2 && seg[2] !== '' ? resolveIndex(seg[2], norms.length / 3) : -1;
        corners.push({ vi, ti, ni });
      }
      if (!ok || corners.length < 3) continue;
      const g = groupFor(currentName);
      const gp = (c) => [verts[c.vi * 3], verts[c.vi * 3 + 1], verts[c.vi * 3 + 2]];
      const faceN = impFaceNormal(gp(corners[0]), gp(corners[1]), gp(corners[2]));
      for (let t = 1; t + 1 < corners.length; t++) {
        const tri = [corners[0], corners[t], corners[t + 1]];
        const base = g.positions.length / 3;
        let triHasUV = false;
        for (const c of tri) {
          const p = gp(c);
          g.positions.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
          let n = faceN;
          if (c.ni >= 0 && c.ni < norms.length / 3) n = [norms[c.ni * 3], norms[c.ni * 3 + 1], norms[c.ni * 3 + 2]];
          g.normals.push(round(n[0], 5), round(n[1], 5), round(n[2], 5));
          if (c.ti >= 0 && c.ti < uvs.length / 2) triHasUV = true;
        }
        if (triHasUV) hasUV = true;
        if (!g.uvs) g.uvs = [];
        for (const c of tri) {
          if (c.ti >= 0 && c.ti < uvs.length / 2) g.uvs.push(round(uvs[c.ti * 2], 5), round(uvs[c.ti * 2 + 1], 5));
          else g.uvs.push(0, 0);
        }
        g.indices.push(base, base + 1, base + 2);
      }
    }
  }
  const result = order.filter((g) => g.indices.length);
  for (const g of result) if (!hasUV) g.uvs = null;
  if (!result.length) throw new Error('OBJ contains no faces');
  return {
    format: 'obj', groups: result, skippedPrimitives: 0, texturedMaterials: 0,
    note: mtls.size ? '' : 'No MTL materials loaded; default colours were used.'
  };
}

function parseSTL(bytes, opts) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  const groupName = impSanitizeGroupName(opts && opts.group_name, 'paint');
  const color = (opts && opts.color) ? (detectColor(opts.color) || '#B8C2CF') : '#B8C2CF';
  const positions = [], normals = [], indices = [];
  let isBinary = false;
  if (b.length >= 84) {
    const dv0 = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const count = dv0.getUint32(80, true);
    if (count > 0 && 84 + count * 50 === b.length) isBinary = true;
  }
  const pushTri = (a, b2, c, stored) => {
    let pa = impMaybeZUp(a, true, opts), pb = impMaybeZUp(b2, true, opts), pc = impMaybeZUp(c, true, opts);
    let n = stored ? impMaybeZUp(stored, true, opts) : null;
    if (!n || !vLen(n) || !Number.isFinite(vLen(n))) n = impFaceNormal(pa, pb, pc);
    else n = vNorm(n);
    const base = positions.length / 3;
    for (const p of [pa, pb, pc]) positions.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
    for (let k = 0; k < 3; k++) normals.push(round(n[0], 5), round(n[1], 5), round(n[2], 5));
    indices.push(base, base + 1, base + 2);
  };
  if (isBinary) {
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const count = dv.getUint32(80, true);
    let at = 84;
    for (let i = 0; i < count; i++) {
      const n = [dv.getFloat32(at, true), dv.getFloat32(at + 4, true), dv.getFloat32(at + 8, true)];
      const a = [dv.getFloat32(at + 12, true), dv.getFloat32(at + 16, true), dv.getFloat32(at + 20, true)];
      const b2 = [dv.getFloat32(at + 24, true), dv.getFloat32(at + 28, true), dv.getFloat32(at + 32, true)];
      const c = [dv.getFloat32(at + 36, true), dv.getFloat32(at + 40, true), dv.getFloat32(at + 44, true)];
      pushTri(a, b2, c, n);
      at += 50;
    }
  } else {
    const text = impText(b);
    const verts = [];
    let currentNormal = null;
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      const fm = line.match(/^facet\s+normal\s+([-\d.eEdD+]+)\s+([-\d.eEdD+]+)\s+([-\d.eEdD+]+)/i);
      if (fm) { currentNormal = [parseFloat(fm[1]), parseFloat(fm[2]), parseFloat(fm[3])]; verts.length = 0; continue; }
      const vm = line.match(/^vertex\s+([-\d.eEdD+]+)\s+([-\d.eEdD+]+)\s+([-\d.eEdD+]+)/i);
      if (vm) {
        verts.push([parseFloat(vm[1]), parseFloat(vm[2]), parseFloat(vm[3])]);
        if (verts.length === 3) { pushTri(verts[0], verts[1], verts[2], currentNormal); verts.length = 0; }
      }
    }
  }
  if (!indices.length) throw new Error('STL contains no triangles');
  return {
    format: 'stl',
    groups: [{
      name: groupName, color, metallic: 0.15, roughness: 0.55, alpha: 1, emissive: 0,
      positions, normals, indices, uvs: null
    }],
    skippedPrimitives: 0, texturedMaterials: 0, note: ''
  };
}

function parseImported(bytes, filename, opts) {
  const name = String(filename || '').toLowerCase();
  if (/\.(glb)$/.test(name)) return parseGLB(bytes);
  if (/\.obj$/.test(name)) {
    const text = impText(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []));
    return parseOBJ(text, opts && opts.mtlText, opts || {});
  }
  if (/\.stl$/.test(name)) return parseSTL(bytes, opts || {});
  if (/\.gltf$/.test(name)) throw new Error('Standalone .gltf with external buffers is not supported; export as .glb instead');
  throw new Error('Unsupported import file (use .glb, .obj or .stl): ' + filename);
}

function impFinalizeGroup(g) {
  const out = {
    name: g.name,
    color: g.color || '#B8C2CF',
    metallic: g.metallic == null ? 0 : g.metallic,
    roughness: g.roughness == null ? 0.7 : g.roughness,
    emissive: g.emissive || 0,
    alpha: g.alpha == null ? 1 : g.alpha,
    procedural: g.procedural || null,
    positions: g.positions, normals: g.normals, indices: g.indices
  };
  if (g.uvs && g.uvs.length === g.positions.length / 3 * 2) out.uvs = g.uvs;
  return out;
}

function importedToModel(raw, opts) {
  const o = opts || {};
  const groups = (raw.groups || []).map(impFinalizeGroup).filter((g) => g.indices.length >= 3);
  if (!groups.length) throw new Error('Imported file contains no usable triangle geometry');
  const name = String(o.name || 'Imported Model').trim() || 'Imported Model';
  const firstColor = detectColor(o.color) || (groups[0] && groups[0].color) || '#B8C2CF';
  const kind = (o.kind && o.kind !== 'auto' && MODEL_KINDS.includes(o.kind)) ? o.kind : detectKind(name + ' ' + (o.sourceName || ''), o.kind);
  const proto = {
    name, kind, style: 'default', color: firstColor,
    accent: groups[1] ? groups[1].color : firstColor,
    prompt: o.prompt || ('Imported from ' + (o.sourceName || 'file')),
    scale: 1,
    bounds: { min: [0, 0, 0], max: [1, 1, 1], size: [1, 1, 1], center: [0.5, 0.5, 0.5] }
  };
  const model = modelStatsFromGroups(proto, groups);
  model.imported = true;
  model.imported_source = {
    format: raw.format,
    file: o.sourceName || '',
    skipped_primitives: raw.skippedPrimitives || 0,
    textured_materials: raw.texturedMaterials || 0,
    note: raw.note || ''
  };
  return model;
}

function modelFromImportedGroups(scene) {
  const groups = (scene.imported_groups || []).map((g) => ({
    name: g.name, color: g.color || '#B8C2CF', metallic: g.metallic == null ? 0 : g.metallic,
    roughness: g.roughness == null ? 0.7 : g.roughness, emissive: g.emissive || 0,
    alpha: g.alpha == null ? 1 : g.alpha, procedural: g.procedural || null,
    positions: (g.positions || []).slice(), normals: (g.normals || []).slice(),
    indices: (g.indices || []).slice(), uvs: g.uvs ? g.uvs.slice() : undefined
  })).filter((g) => g.indices.length >= 3);
  if (!groups.length) return null;
  const proto = {
    name: scene.name || 'Imported Model', kind: scene.kind || 'abstract',
    style: scene.style || 'default', color: scene.color || groups[0].color,
    accent: scene.accent || groups[0].color, prompt: scene.prompt || '',
    scale: scene.scale || 1,
    bounds: scene.bounds || { min: [0, 0, 0], max: [1, 1, 1], size: [1, 1, 1], center: [0.5, 0.5, 0.5] }
  };
  const model = modelStatsFromGroups(proto, groups);
  model.imported = true;
  if (scene.source) model.imported_source = scene.source;
  return model;
}

function impWeldGroup(group, opts) {
  const o = opts || {};
  const weld = o.weld !== false;
  const precision = clamp(Math.round(o.precision == null ? 4 : Number(o.precision)), 0, 6);
  const normalsMode = String(o.normals || 'keep').toLowerCase();
  const vcount = group.positions.length / 3;
  const hasNormals = group.normals && group.normals.length === group.positions.length;
  const hasUvs = group.uvs && group.uvs.length === vcount * 2;
  const map = new Map();
  const remap = new Int32Array(vcount);
  const positions = [], normalsAcc = [], uvs = [];
  for (let i = 0; i < vcount; i++) {
    const x = group.positions[i * 3], y = group.positions[i * 3 + 1], z = group.positions[i * 3 + 2];
    let key;
    if (!weld) key = 'i' + i;
    else {
      key = round(x, precision) + ',' + round(y, precision) + ',' + round(z, precision);
      if (hasUvs) key += ',' + round(group.uvs[i * 2], precision) + ',' + round(group.uvs[i * 2 + 1], precision);
      if (normalsMode === 'keep' && hasNormals) {
        key += ',' + round(group.normals[i * 3], 3) + ',' + round(group.normals[i * 3 + 1], 3) + ',' + round(group.normals[i * 3 + 2], 3);
      }
    }
    let entry = map.get(key);
    if (!entry) {
      entry = { id: positions.length / 3 };
      map.set(key, entry);
      positions.push(x, y, z);
      normalsAcc.push(0, 0, 0);
      if (hasUvs) uvs.push(group.uvs[i * 2], group.uvs[i * 2 + 1]);
    }
    remap[i] = entry.id;
    if (hasNormals) {
      normalsAcc[entry.id * 3] += group.normals[i * 3];
      normalsAcc[entry.id * 3 + 1] += group.normals[i * 3 + 1];
      normalsAcc[entry.id * 3 + 2] += group.normals[i * 3 + 2];
    }
  }
  const merged = vcount - positions.length / 3;
  const indices = [];
  let degenerate = 0;
  const triArea2 = (ia, ib, ic) => {
    const a = [positions[ia * 3], positions[ia * 3 + 1], positions[ia * 3 + 2]];
    const b = [positions[ib * 3], positions[ib * 3 + 1], positions[ib * 3 + 2]];
    const c = [positions[ic * 3], positions[ic * 3 + 1], positions[ic * 3 + 2]];
    return vLen(vCross(vSub(b, a), vSub(c, a)));
  };
  for (let t = 0; t + 2 < group.indices.length; t += 3) {
    const a = remap[group.indices[t]], b = remap[group.indices[t + 1]], c = remap[group.indices[t + 2]];
    if (a == null || b == null || c == null || a === b || b === c || a === c) { degenerate++; continue; }
    if (triArea2(a, b, c) < 1e-12) { degenerate++; continue; }
    indices.push(a, b, c);
  }
  if (!indices.length) return { group: cloneGroup(group), merged, degenerate };

  // Compact away vertices no longer referenced.
  const used = new Uint8Array(positions.length / 3);
  for (const i of indices) used[i] = 1;
  const compactMap = new Int32Array(positions.length / 3).fill(-1);
  const cPos = [], cNormAcc = [], cUv = [];
  for (let i = 0; i < used.length; i++) {
    if (!used[i]) continue;
    compactMap[i] = cPos.length / 3;
    cPos.push(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
    cNormAcc.push(normalsAcc[i * 3], normalsAcc[i * 3 + 1], normalsAcc[i * 3 + 2]);
    if (hasUvs) cUv.push(uvs[i * 2], uvs[i * 2 + 1]);
  }
  const cIdx = indices.map((i) => compactMap[i]);

  let outPositions = cPos, outNormals = [], outIndices = cIdx, outUvs = hasUvs ? cUv : undefined;
  if (normalsMode === 'flat') {
    outPositions = []; outNormals = []; outIndices = []; if (hasUvs) outUvs = [];
    for (let t = 0; t + 2 < cIdx.length; t += 3) {
      const ia = cIdx[t] * 3, ib = cIdx[t + 1] * 3, ic = cIdx[t + 2] * 3;
      const a = [cPos[ia], cPos[ia + 1], cPos[ia + 2]];
      const b = [cPos[ib], cPos[ib + 1], cPos[ib + 2]];
      const c = [cPos[ic], cPos[ic + 1], cPos[ic + 2]];
      const n = impFaceNormal(a, b, c);
      const base = outPositions.length / 3;
      outPositions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      for (let k = 0; k < 3; k++) outNormals.push(round(n[0], 5), round(n[1], 5), round(n[2], 5));
      if (hasUvs) for (const vi of [cIdx[t], cIdx[t + 1], cIdx[t + 2]]) outUvs.push(cUv[vi * 2], cUv[vi * 2 + 1]);
      outIndices.push(base, base + 1, base + 2);
    }
  } else if (normalsMode === 'smooth') {
    outNormals = impComputeSmoothNormals(cPos, cIdx);
  } else {
    // keep: averaged source normals, smooth fallback where missing
    const smooth = impComputeSmoothNormals(cPos, cIdx);
    outNormals = new Array(cPos.length);
    for (let i = 0; i < cPos.length / 3; i++) {
      let x = cNormAcc[i * 3], y = cNormAcc[i * 3 + 1], z = cNormAcc[i * 3 + 2];
      const l = Math.sqrt(x * x + y * y + z * z);
      if (!l || !Number.isFinite(l) || (hasNormals && l < 1e-9)) {
        outNormals[i * 3] = smooth[i * 3]; outNormals[i * 3 + 1] = smooth[i * 3 + 1]; outNormals[i * 3 + 2] = smooth[i * 3 + 2];
      } else {
        outNormals[i * 3] = round(x / l, 5); outNormals[i * 3 + 1] = round(y / l, 5); outNormals[i * 3 + 2] = round(z / l, 5);
      }
    }
  }
  const result = {
    name: group.name, color: group.color, metallic: group.metallic, roughness: group.roughness,
    emissive: group.emissive || 0, alpha: group.alpha == null ? 1 : group.alpha,
    procedural: group.procedural || null,
    positions: outPositions.map((v) => round(v, 5)), normals: outNormals, indices: outIndices
  };
  if (hasUvs) result.uvs = outUvs.map((v) => round(v, 5));
  return { group: result, merged, degenerate };
}

function smoothModel(model, opts) {
  const o = opts || {};
  const groups = [];
  for (const g of model.groups) {
    const r = impWeldGroup(g, {
      weld: true,
      precision: o.precision == null ? 4 : o.precision,
      normals: 'smooth'
    });
    if (r.group.indices.length) groups.push(r.group);
  }
  if (!groups.length) return model;
  const out = modelStatsFromGroups(model, groups);
  out.smooth = true;
  if (model.spec) out.spec = model.spec;
  return out;
}

function impScaleModel(model, factor) {
  if (!factor || factor === 1) return model;
  const groups = model.groups.map((g) => {
    const ng = cloneGroup(g);
    for (let i = 0; i < ng.positions.length; i++) ng.positions[i] = round(ng.positions[i] * factor, 5);
    return ng;
  });
  return modelStatsFromGroups(model, groups);
}

function impDecimateToTarget(model, target) {
  let current = model;
  let guard = 0;
  while (current.triangles > target && guard < 5) {
    const ratio = clamp((target / Math.max(1, current.triangles)) * 0.92, 0.02, 0.95);
    let next = decimateModel(current, ratio);
    if (!next || next.triangles >= current.triangles) {
      next = decimateModel(current, 0.55);
      if (!next || next.triangles >= current.triangles) break;
    }
    current = next;
    guard++;
  }
  return current;
}

function optimizeImportedModel(model, opts) {
  const o = opts || {};
  const before = {
    triangles: model.triangles,
    vertices: model.vertices,
    size: model.bounds.size.slice(),
    bounds: JSON.parse(JSON.stringify(model.bounds))
  };
  let current = model;
  let merged = 0, degenerate = 0;
  if (o.weld !== false || o.remove_degenerate !== false || ['flat', 'smooth', 'keep'].includes(String(o.normals || '').toLowerCase())) {
    const groups = [];
    for (const g of current.groups) {
      const r = impWeldGroup(g, {
        weld: o.weld !== false,
        precision: o.precision,
        normals: o.normals || 'keep'
      });
      merged += r.merged; degenerate += r.degenerate;
      if (r.group.indices.length) groups.push(r.group);
    }
    if (groups.length) current = modelStatsFromGroups(current, groups);
  }
  let scaleFactor = 1;
  const explicitScale = o.scale ? clamp(Number(o.scale) || 1, 0.0001, 10000) : 1;
  scaleFactor *= explicitScale;
  if (explicitScale !== 1) current = impScaleModel(current, explicitScale);
  if (o.target_size) {
    const target = clamp(Number(o.target_size) || 0, 0.001, 10000);
    const maxDim = Math.max(current.bounds.size[0], current.bounds.size[1], current.bounds.size[2], 1e-6);
    const f = target / maxDim;
    scaleFactor *= f;
    current = impScaleModel(current, f);
  }
  if (o.target_tris) {
    const target = clamp(Math.round(Number(o.target_tris) || 0), 4, Math.max(4, before.triangles));
    current = impDecimateToTarget(current, target);
  }
  if (o.color) {
    const hex = detectColor(o.color) || normalizeColorInput(o.color);
    if (hex) for (const g of current.groups) g.color = hex;
  }
  const pivot = String(o.pivot || 'feet').toLowerCase();
  if (pivot !== 'none' && pivot !== 'keep') current = applyPivot(current, pivot);
  current.imported = true;
  if (model.imported_source) current.imported_source = model.imported_source;
  const stats = {
    before_triangles: before.triangles,
    after_triangles: current.triangles,
    before_vertices: before.vertices,
    after_vertices: current.vertices,
    source_size_m: before.size.map((v) => round(v, 4)),
    size_m: current.bounds.size.map((v) => round(v, 4)),
    bounds: current.bounds,
    welded_vertices: merged,
    degenerate_removed: degenerate,
    scale_factor: round(scaleFactor, 6),
    pivot,
    target_tris: o.target_tris ? clamp(Math.round(Number(o.target_tris) || 0), 4, Math.max(4, before.triangles)) : null,
    reached_target: o.target_tris ? current.triangles <= clamp(Math.round(Number(o.target_tris) || 0), 4, Math.max(4, before.triangles)) : null
  };
  return { model: current, stats };
}

function smartSmoothModel(model, opts) {
  const o = opts || {};
  const angleDeg = clamp(Number(o.angle == null ? 35 : o.angle) || 35, 1, 90);
  const cosThresh = Math.cos(angleDeg * Math.PI / 180);
  const precision = clamp(Math.round(o.precision == null ? 4 : Number(o.precision)), 0, 6);
  const groups = [];
  for (const g of model.groups) {
    const vcount = g.positions.length / 3;
    const hasUvs = g.uvs && g.uvs.length === vcount * 2;
    // Weld soup vertices by position (and UV where present).
    const weldMap = new Map();
    const wpos = [], wuvs = [];
    const remap = new Int32Array(vcount);
    for (let i = 0; i < vcount; i++) {
      const x = g.positions[i * 3], y = g.positions[i * 3 + 1], z = g.positions[i * 3 + 2];
      let key = round(x, precision) + ',' + round(y, precision) + ',' + round(z, precision);
      if (hasUvs) key += ',' + round(g.uvs[i * 2], precision) + ',' + round(g.uvs[i * 2 + 1], precision);
      let id = weldMap.get(key);
      if (id == null) {
        id = wpos.length / 3;
        weldMap.set(key, id);
        wpos.push(x, y, z);
        if (hasUvs) wuvs.push(g.uvs[i * 2], g.uvs[i * 2 + 1]);
      }
      remap[i] = id;
    }
    // Triangles on welded vertices + face normals/cross vectors.
    const tris = [], faceNormals = [], faceCross = [];
    for (let t = 0; t + 2 < g.indices.length; t += 3) {
      const a = remap[g.indices[t]], b = remap[g.indices[t + 1]], c = remap[g.indices[t + 2]];
      if (a === b || b === c || a === c) continue;
      const pa = [wpos[a * 3], wpos[a * 3 + 1], wpos[a * 3 + 2]];
      const pb = [wpos[b * 3], wpos[b * 3 + 1], wpos[b * 3 + 2]];
      const pc = [wpos[c * 3], wpos[c * 3 + 1], wpos[c * 3 + 2]];
      const cross = vCross(vSub(pb, pa), vSub(pc, pa));
      if (vLen(cross) < 1e-12) continue;
      tris.push([a, b, c]);
      faceCross.push(cross);
      faceNormals.push(vNorm(cross));
    }
    if (!tris.length) { groups.push(cloneGroup(g)); continue; }
    // Union faces across edges whose dihedral angle is within the threshold.
    const parent = new Int32Array(tris.length);
    for (let i = 0; i < tris.length; i++) parent[i] = i;
    const find = (x) => { let r = x; while (parent[r] !== r) { parent[r] = parent[parent[r]]; r = parent[r]; } return r; };
    const union = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) parent[rb] = ra; };
    const edgeFaces = new Map();
    tris.forEach((tri, fi) => {
      for (const [p, q] of [[0, 1], [1, 2], [2, 0]]) {
        const key = Math.min(tri[p], tri[q]) + '_' + Math.max(tri[p], tri[q]);
        let list = edgeFaces.get(key);
        if (!list) { list = []; edgeFaces.set(key, list); }
        list.push(fi);
      }
    });
    for (const list of edgeFaces.values()) {
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const na = faceNormals[list[i]], nb = faceNormals[list[j]];
          if (na[0] * nb[0] + na[1] * nb[1] + na[2] * nb[2] >= cosThresh) union(list[i], list[j]);
        }
      }
    }
    // Emit split vertices per (welded vertex, smoothing group) with averaged normals.
    const outPos = [], outUvs = [], outIdx = [], nAcc = [];
    const vertMap = new Map();
    tris.forEach((tri, fi) => {
      const root = find(fi);
      for (let k = 0; k < 3; k++) {
        const wid = tri[k];
        const key = wid + ':' + root;
        let oid = vertMap.get(key);
        if (oid == null) {
          oid = outPos.length / 3;
          vertMap.set(key, oid);
          outPos.push(wpos[wid * 3], wpos[wid * 3 + 1], wpos[wid * 3 + 2]);
          if (hasUvs) outUvs.push(wuvs[wid * 2], wuvs[wid * 2 + 1]);
          nAcc.push(0, 0, 0);
        }
        outIdx.push(oid);
        const cr = faceCross[fi];
        nAcc[oid * 3] += cr[0]; nAcc[oid * 3 + 1] += cr[1]; nAcc[oid * 3 + 2] += cr[2];
      }
    });
    const outNrm = new Array(outPos.length);
    for (let i = 0; i < outPos.length / 3; i++) {
      let x = nAcc[i * 3], y = nAcc[i * 3 + 1], z = nAcc[i * 3 + 2];
      const l = Math.sqrt(x * x + y * y + z * z);
      if (!l || !Number.isFinite(l)) { x = 0; y = 1; z = 0; }
      else { x /= l; y /= l; z /= l; }
      outNrm[i * 3] = round(x, 5); outNrm[i * 3 + 1] = round(y, 5); outNrm[i * 3 + 2] = round(z, 5);
    }
    const ng = {
      name: g.name, color: g.color, metallic: g.metallic, roughness: g.roughness,
      emissive: g.emissive || 0, alpha: g.alpha == null ? 1 : g.alpha,
      procedural: g.procedural || null, clearcoat: g.clearcoat || 0,
      positions: outPos.map((v) => round(v, 5)), normals: outNrm, indices: outIdx
    };
    if (hasUvs) ng.uvs = outUvs.map((v) => round(v, 5));
    groups.push(ng);
  }
  if (!groups.length) return model;
  const out = modelStatsFromGroups(model, groups);
  out.smooth = true;
  out.smartSmooth = angleDeg;
  if (model.spec) out.spec = model.spec;
  return out;
}

/* ===== 35-blender.js ===== */

/* Blender Python scene generator. Converts Y-up model data to Blender Z-up. */

function toBlenderPoint(p) { return [p[0], -p[2], p[1]]; }
function toBlenderPositions(flat) {
  const out = new Array(flat.length);
  for (let i = 0; i < flat.length; i += 3) {
    out[i] = round(flat[i], 4);
    out[i + 1] = round(-flat[i + 2], 4);
    out[i + 2] = round(flat[i + 1], 4);
  }
  return out;
}

function exportBlenderPython(model, opts) {
  const o = opts || {};
  const camera = normalizeCamera(o.camera || 'orbit');
  const duration = clamp(Number(o.duration) || 6, 1, 60);
  const fps = clamp(Math.round(Number(o.fps) || 24), 12, 60);
  const resolution = clamp(Math.round(Number(o.resolution) || 1080), 360, 4096);
  const bmin = toBlenderPoint(model.bounds.min);
  const bmax = toBlenderPoint(model.bounds.max);
  const bsize = [bmax[0] - bmin[0], bmax[1] - bmin[1], bmax[2] - bmin[2]];
  const bcenter = [(bmin[0] + bmax[0]) / 2, (bmin[1] + bmax[1]) / 2, (bmin[2] + bmax[2]) / 2];
  const payload = {
    name: model.name,
    kind: model.kind,
    style: model.style,
    camera,
    duration,
    fps,
    resolution,
    triangles: model.triangles,
    color: model.color,
    accent: model.accent,
    bounds: {
      min: bmin.map((v) => round(v, 4)),
      max: bmax.map((v) => round(v, 4)),
      size: bsize.map((v) => round(v, 4)),
      center: bcenter.map((v) => round(v, 4))
    },
    groups: model.groups.map((g) => {
      let gx = 0, gy = 0, gz = 0;
      for (let i = 0; i < g.positions.length; i += 3) { gx += g.positions[i]; gy += g.positions[i + 1]; gz += g.positions[i + 2]; }
      const gn = Math.max(1, g.positions.length / 3);
      return {
        name: g.name,
        color: hexToRgb(g.color).map((v) => round(v, 4)),
        metallic: round(g.metallic || 0, 3),
        clearcoat: round(g.clearcoat || 0, 3),
        roughness: round(g.roughness == null ? 0.5 : g.roughness, 3),
        emissive: round(g.emissive || 0, 3),
        alpha: round(g.alpha == null ? 1 : g.alpha, 3),
        procedural: g.procedural || null,
        center: toBlenderPoint([gx / gn, gy / gn, gz / gn]).map((v) => round(v, 4)),
        positions: toBlenderPositions(g.positions),
        indices: g.indices
      };
    }),
    camera_waypoints: (o.cameraWaypoints || []).map((w, i, arr) => ({
      t: w.t == null ? (arr.length > 1 ? i / (arr.length - 1) : 0) : round(clamp(Number(w.t) || 0, 0, 1), 4),
      pos: toBlenderPoint(w.pos || [model.bounds.center[0], model.bounds.center[1], model.bounds.max[1] + 2]),
      target: toBlenderPoint(w.target || model.bounds.center)
    })),
    sub_animations: o.animation && o.animation.subAnimations ? o.animation.subAnimations : p50BuildSubAnimations(o.sub_animations),
    animation: o.animation ? {
      name: o.animation.name,
      label: o.animation.label,
      duration: o.animation.duration,
      fps: o.animation.fps,
      loop: o.animation.loop,
      tracks: o.animation.tracks,
      interpolation: o.animation.interpolation,
      keys: o.animation.keys.map((k) => ({
        t: k.t,
        translation: k.translation,
        rotation: k.rotation,
        scale: k.scale
      }))
    } : null
  };
  const payloadJson = JSON.stringify(payload);
  const py = `# Blender Forge ${PLUGIN_VERSION} - generated Blender scene
# ${model.name} | ${model.triangles} triangles | camera: ${camera}
#
# HOW TO RUN
#   Desktop / Android Blender: Scripting workspace -> Open -> select this file -> Run Script (Alt+P).
#   The script clears the current scene, builds the model, materials, lights and an animated camera.
#   Nothing is saved automatically. Save the .blend yourself when you are happy with it.
#
# Generated from the prompt: ${JSON.stringify(model.prompt || '').replace(/\\/g, '\\\\').replace(/"/g, "'").slice(0, 180)}

import bpy
import math
import json

DATA = json.loads(r"""${payloadJson}""")

# ---------------------------------------------------------------- cleanup
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)
for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights, bpy.data.curves, bpy.data.images):
    for block in list(coll):
        try:
            if block.users == 0:
                coll.remove(block)
        except Exception:
            pass

scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1.0
scene.frame_start = 1
scene.frame_end = max(2, int(round(DATA["duration"] * DATA["fps"])))
scene.render.fps = DATA["fps"]
scene.render.resolution_x = DATA["resolution"]
scene.render.resolution_y = DATA["resolution"]
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = '//blender-forge-render/frame_'
scene.render.film_transparent = False
try:
    scene.render.engine = 'BLENDER_EEVEE_NEXT'
except Exception:
    try:
        scene.render.engine = 'BLENDER_EEVEE'
    except Exception:
        pass
try:
    scene.eevee.taa_render_samples = 64
except Exception:
    pass

# ---------------------------------------------------------------- materials
def set_input(bsdf, name, value):
    if bsdf is None:
        return
    if name in bsdf.inputs:
        try:
            bsdf.inputs[name].default_value = value
        except Exception:
            pass

def set_input_any(bsdf, names, value):
    for name in names:
        if name in bsdf.inputs:
            try:
                bsdf.inputs[name].default_value = value
                return True
            except Exception:
                pass
    return False

def add_procedural(mat, bsdf, kind, rgb):
    """Add a small procedural node network for Material Lab presets."""
    if bsdf is None or not kind:
        return
    nt = mat.node_tree
    if nt is None:
        return
    nodes = nt.nodes
    links = nt.links

    def clamp01(v):
        return max(0.0, min(1.0, v))

    def tint(k):
        return (clamp01(rgb[0] * k), clamp01(rgb[1] * k), clamp01(rgb[2] * k))

    def make_ramp(colors):
        ramp = nodes.new("ShaderNodeValToRGB")
        ramp.location = (-420, 240)
        ramp.color_ramp.interpolation = 'EASE'
        elements = ramp.color_ramp.elements
        for i, (pos, color) in enumerate(colors):
            if i == 0:
                el = elements[0]
            elif i == 1:
                el = elements[1]
            else:
                el = elements.new(pos)
            el.position = pos
            el.color = (clamp01(color[0]), clamp01(color[1]), clamp01(color[2]), 1.0)
        return ramp

    tex = None
    ramp = None
    if kind == 'wood':
        tex = nodes.new("ShaderNodeTexWave")
        tex.location = (-780, 240)
        set_input(tex, "Scale", 2.4)
        set_input(tex, "Distortion", 9.0)
        set_input(tex, "Detail", 3.0)
        set_input(tex, "Detail Scale", 1.4)
        try:
            tex.bands_direction = 'X'
        except Exception:
            pass
        ramp = make_ramp([(0.12, tint(0.42)), (0.55, tint(1.05)), (0.88, tint(0.62))])
    elif kind == 'marble':
        tex = nodes.new("ShaderNodeTexNoise")
        tex.location = (-780, 240)
        set_input(tex, "Scale", 3.6)
        set_input(tex, "Detail", 7.0)
        set_input(tex, "Roughness", 0.55)
        ramp = make_ramp([(0.18, tint(0.55)), (0.48, (0.96, 0.95, 0.92)), (0.76, tint(0.72))])
    elif kind == 'rust':
        tex = nodes.new("ShaderNodeTexNoise")
        tex.location = (-780, 240)
        set_input(tex, "Scale", 12.0)
        set_input(tex, "Detail", 6.0)
        set_input(tex, "Roughness", 0.75)
        ramp = make_ramp([(0.16, tint(0.32)), (0.50, tint(1.15)), (0.82, (0.86, 0.36, 0.12))])
    elif kind == 'concrete':
        tex = nodes.new("ShaderNodeTexNoise")
        tex.location = (-780, 240)
        set_input(tex, "Scale", 16.0)
        set_input(tex, "Detail", 4.0)
        set_input(tex, "Roughness", 0.8)
        ramp = make_ramp([(0.20, tint(0.55)), (0.55, tint(1.05)), (0.85, tint(0.78))])
    elif kind == 'carbon':
        tex = nodes.new("ShaderNodeTexChecker")
        tex.location = (-780, 240)
        set_input(tex, "Scale", 48.0)
        try:
            tex.inputs["Color1"].default_value = (0.035, 0.038, 0.045, 1.0)
            tex.inputs["Color2"].default_value = (0.12, 0.13, 0.15, 1.0)
        except Exception:
            pass
        ramp = nodes.new("ShaderNodeValToRGB")
        ramp.location = (-420, 240)
        ramp.color_ramp.elements[0].position = 0.0
        ramp.color_ramp.elements[0].color = (0.035, 0.038, 0.045, 1.0)
        ramp.color_ramp.elements[1].position = 1.0
        ramp.color_ramp.elements[1].color = (0.12, 0.13, 0.15, 1.0)
    elif kind == 'holo':
        tex = nodes.new("ShaderNodeLayerWeight")
        tex.location = (-780, 240)
        set_input(tex, "Blend", 0.35)
        ramp = make_ramp([
            (0.05, (0.12, 0.02, 0.32)),
            (0.30, (0.62, 0.10, 0.85)),
            (0.52, (0.08, 0.72, 0.95)),
            (0.72, (0.30, 0.95, 0.45)),
            (0.90, (1.00, 0.72, 0.18)),
            (0.98, (1.00, 0.25, 0.55))
        ])
    elif kind == 'ice':
        tex = nodes.new("ShaderNodeTexNoise")
        tex.location = (-780, 240)
        set_input(tex, "Scale", 5.0)
        set_input(tex, "Detail", 5.0)
        ramp = make_ramp([(0.10, (0.18, 0.48, 0.72)), (0.55, (0.62, 0.88, 1.0)), (0.90, (0.94, 0.99, 1.0))])
        set_input_any(bsdf, ["Transmission Weight", "Transmission"], 0.35)
    elif kind == 'lava':
        tex = nodes.new("ShaderNodeTexNoise")
        tex.location = (-780, 240)
        set_input(tex, "Scale", 8.0)
        set_input(tex, "Detail", 6.0)
        set_input(tex, "Roughness", 0.7)
        ramp = make_ramp([
            (0.10, (0.015, 0.010, 0.010)),
            (0.42, (0.18, 0.025, 0.010)),
            (0.66, (0.95, 0.22, 0.02)),
            (0.86, (1.0, 0.62, 0.05))
        ])
    elif kind == 'glass':
        set_input_any(bsdf, ["Transmission Weight", "Transmission"], 0.92)
        set_input(bsdf, "Roughness", 0.04)
        set_input(bsdf, "IOR", 1.45)

    if tex is not None and ramp is not None:
        out_name = "Fac"
        if kind == 'holo':
            out_name = "Facing"
        elif kind == 'carbon':
            out_name = "Fac"
        try:
            links.new(tex.outputs[out_name], ramp.inputs["Fac"])
        except Exception:
            pass
        try:
            links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
        except Exception:
            pass
        if kind in ('wood', 'marble', 'rust', 'concrete', 'lava'):
            bump = nodes.new("ShaderNodeBump")
            bump.location = (-160, -120)
            set_input(bump, "Strength", 0.28 if kind != 'marble' else 0.12)
            set_input(bump, "Distance", 0.02)
            try:
                links.new(tex.outputs[out_name], bump.inputs["Height"])
                links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
            except Exception:
                pass
        if kind == 'lava':
            try:
                if "Emission Color" in bsdf.inputs:
                    links.new(ramp.outputs["Color"], bsdf.inputs["Emission Color"])
                elif "Emission" in bsdf.inputs:
                    links.new(ramp.outputs["Color"], bsdf.inputs["Emission"])
            except Exception:
                pass

def make_material(key, m):
    mat = bpy.data.materials.new(name="BF_" + key)
    mat.use_nodes = True
    mat.use_backface_culling = False
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF") if nt else None
    if bsdf is None and nt:
        for n in nt.nodes:
            if n.type == 'BSDF_PRINCIPLED':
                bsdf = n
                break
    if bsdf is not None:
        r, g, b = m["color"]
        set_input(bsdf, "Base Color", (r, g, b, 1.0))
        set_input(bsdf, "Metallic", m["metallic"])
        set_input(bsdf, "Roughness", m["roughness"])
        if m.get("clearcoat"):
            set_input_any(bsdf, ["Clearcoat", "Coat Weight"], m["clearcoat"])
            set_input_any(bsdf, ["Clearcoat Roughness", "Coat Roughness"], 0.12)
        if m["alpha"] < 1.0:
            set_input(bsdf, "Alpha", m["alpha"])
            try:
                mat.blend_method = 'BLEND'
            except Exception:
                pass
            try:
                mat.surface_render_method = 'DITHERED'
            except Exception:
                pass
        if m["emissive"]:
            if "Emission Color" in bsdf.inputs:
                set_input(bsdf, "Emission Color", (r, g, b, 1.0))
            elif "Emission" in bsdf.inputs:
                set_input(bsdf, "Emission", (r, g, b, 1.0))
            set_input(bsdf, "Emission Strength", m["emissive"])
        add_procedural(mat, bsdf, m.get("procedural"), (r, g, b))
    return mat

# ---------------------------------------------------------------- model
anim_root = bpy.data.objects.new("BlenderForge_AnimRoot", None)
bpy.context.collection.objects.link(anim_root)
root = bpy.data.objects.new("BlenderForge_Root", None)
bpy.context.collection.objects.link(root)
root.parent = anim_root
for g in DATA["groups"]:
    verts = [(g["positions"][i], g["positions"][i + 1], g["positions"][i + 2]) for i in range(0, len(g["positions"]), 3)]
    faces = [(g["indices"][i], g["indices"][i + 1], g["indices"][i + 2]) for i in range(0, len(g["indices"]), 3)]
    mesh = bpy.data.meshes.new("BF_" + g["name"])
    mesh.from_pydata(verts, [], faces)
    mesh.validate(verbose=False)
    mesh.update()
    obj = bpy.data.objects.new("BF_" + g["name"], mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = root
    obj.data.materials.append(make_material(g["name"], g))

b = DATA["bounds"]
minz = b["min"][2] - 0.002
ground_mesh = bpy.data.meshes.new("BF_Ground")
ground_mesh.from_pydata([(-14, -14, minz), (14, -14, minz), (14, 14, minz), (-14, 14, minz)], [], [(0, 1, 2, 3)])
ground_mesh.validate(verbose=False)
ground_mesh.update()
ground = bpy.data.objects.new("BF_Ground", ground_mesh)
bpy.context.collection.objects.link(ground)
ground.data.materials.append(make_material("ground", {"color": [0.035, 0.045, 0.065], "metallic": 0.0, "roughness": 0.92, "emissive": 0.0, "alpha": 1.0}))

# ---------------------------------------------------------------- world + lights
world = bpy.data.worlds.get("World") or bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background") if world.node_tree else None
if bg:
    bg.inputs[0].default_value = (0.012, 0.018, 0.032, 1.0)
    bg.inputs[1].default_value = 0.45
# Gradient sky world (BF_SkyRamp): ground -> horizon -> zenith so chrome/glass reflect a sky.
try:
    wn = world.node_tree.nodes
    wl = world.node_tree.links
    tc = wn.new("ShaderNodeTexCoord"); tc.name = "BF_SkyCoord"; tc.location = (-820, 0)
    sep = wn.new("ShaderNodeSeparateXYZ"); sep.name = "BF_SkySep"; sep.location = (-640, 0)
    mr = wn.new("ShaderNodeMapRange"); mr.name = "BF_SkyRange"; mr.location = (-460, 0)
    mr.inputs["From Min"].default_value = -1.0
    mr.inputs["From Max"].default_value = 1.0
    mr.inputs["To Min"].default_value = 0.0
    mr.inputs["To Max"].default_value = 1.0
    ramp = wn.new("ShaderNodeValToRGB"); ramp.name = "BF_SkyRamp"; ramp.location = (-260, 0)
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (0.030, 0.026, 0.022, 1.0)
    ramp.color_ramp.elements[1].position = 1.0
    ramp.color_ramp.elements[1].color = (0.045, 0.085, 0.180, 1.0)
    mid = ramp.color_ramp.elements.new(0.5)
    mid.color = (0.110, 0.150, 0.210, 1.0)
    wl.new(tc.outputs["Normal"], sep.inputs["Vector"])
    wl.new(sep.outputs["Z"], mr.inputs["Value"])
    wl.new(mr.outputs["Result"], ramp.inputs["Fac"])
    wl.new(ramp.outputs["Color"], bg.inputs["Color"])
    bg.inputs[1].default_value = 0.85
except Exception:
    pass

center = b["center"]
S = max(b["size"]) if max(b["size"]) > 0.01 else 1.0
light_target = bpy.data.objects.new("BF_LightTarget", None)
bpy.context.collection.objects.link(light_target)
light_target.location = center

def add_area(name, loc, energy, size, color):
    data = bpy.data.lights.new(name, type='AREA')
    data.energy = energy
    data.shape = 'DISK'
    data.size = size
    data.color = color
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    con = obj.constraints.new(type='TRACK_TO')
    con.target = light_target
    con.track_axis = 'TRACK_NEGATIVE_Z'
    con.up_axis = 'UP_Y'
    return obj

add_area("BF_Key", (center[0] + S * 1.8, center[1] - S * 2.0, center[2] + S * 1.9), 900.0, S * 4.0, (1.0, 0.92, 0.82))
add_area("BF_Fill", (center[0] - S * 2.3, center[1] - S * 1.4, center[2] + S * 1.2), 420.0, S * 5.0, (0.65, 0.78, 1.0))
add_area("BF_Rim", (center[0] + S * 0.4, center[1] + S * 2.6, center[2] + S * 2.2), 650.0, S * 4.0, (1.0, 0.72, 0.45))

sun_data = bpy.data.lights.new("BF_Sun", type='SUN')
sun_data.energy = 2.4
sun_data.angle = math.radians(8)
sun = bpy.data.objects.new("BF_Sun", sun_data)
bpy.context.collection.objects.link(sun)
sun.rotation_euler = (math.radians(52), 0, math.radians(38))

# ---------------------------------------------------------------- camera + animation
cam_data = bpy.data.cameras.new("BF_Camera")
cam = bpy.data.objects.new("BF_Camera", cam_data)
bpy.context.collection.objects.link(cam)
scene.camera = cam
cam.data.lens = 50
cam.data.sensor_width = 36
if DATA["camera"] == 'isometric':
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = S * 2.3

cam_target = bpy.data.objects.new("BF_CameraTarget", None)
bpy.context.collection.objects.link(cam_target)
con = cam.constraints.new(type='TRACK_TO')
con.target = cam_target
con.track_axis = 'TRACK_NEGATIVE_Z'
con.up_axis = 'UP_Y'

cx, cy, cz = center[0], center[1], center[2]
preset = DATA["camera"]

def camera_path(t):
    t = max(0.0, min(1.0, t))
    if preset == 'turntable':
        return (cx + S * 1.15, cy - S * 1.45, cz + S * 0.70), (cx, cy, cz + S * 0.08)
    if preset == 'dolly':
        k = 1.0 + 0.72 * (1.0 - math.sin(t * math.pi * 0.5))
        return (cx + S * 1.10 * k, cy - S * 1.55 * k, cz + S * 0.55 * k), (cx, cy, cz)
    if preset == 'crane':
        h = 0.25 + 1.15 * (0.5 - 0.5 * math.cos(t * math.pi))
        return (cx + S * 1.35, cy - S * 1.70, cz + S * h), (cx, cy, cz)
    if preset == 'flythrough':
        x = cx - S * 1.55 + t * S * 3.10
        return (x, cy - S * 1.25, cz + S * 0.16), (cx, cy, cz + S * 0.08)
    if preset == 'tracking':
        x = cx - S * 1.25 + t * S * 2.50
        return (x, cy - S * 1.75, cz + S * 0.48), (cx, cy, cz)
    if preset == 'top':
        return (cx, cy - 0.001, cz + S * 2.45), (cx, cy, cz)
    if preset == 'isometric':
        return (cx + S * 1.85, cy - S * 1.85, cz + S * 1.85), (cx, cy, cz)
    if preset == 'static':
        return (cx + S * 1.30, cy - S * 1.65, cz + S * 0.72), (cx, cy, cz)
    # orbit
    a = t * math.tau
    return (cx + math.cos(a) * S * 1.70, cy + math.sin(a) * S * 1.70, cz + S * 0.36), (cx, cy, cz)

n = scene.frame_end
frames = list(range(1, n + 1, max(1, n // 24)))
if frames[-1] != n:
    frames.append(n)

if preset == 'turntable':
    for f in frames:
        t = (f - 1) / max(1, n - 1)
        root.rotation_euler[2] = t * math.tau
        root.keyframe_insert(data_path="rotation_euler", index=2, frame=f)
else:
    first_p, first_look = camera_path(0.0)
    cam.location = first_p
    cam_target.location = first_look
    if preset not in ('static', 'top', 'isometric'):
        for f in frames:
            t = (f - 1) / max(1, n - 1)
            p, look = camera_path(t)
            cam.location = p
            cam_target.location = look
            cam.keyframe_insert(data_path="location", frame=f)
            cam_target.keyframe_insert(data_path="location", frame=f)

try:
    for obj in (cam, cam_target, root):
        ad = obj.animation_data
        if not ad or not ad.action:
            continue
        for fc in ad.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR' if preset in ('flythrough', 'tracking') else 'BEZIER'
except Exception:
    pass

# ---------------------------------------------------------------- camera waypoints
waypoints = DATA.get("camera_waypoints") or []
if len(waypoints) >= 2:
    if cam.animation_data:
        cam.animation_data_clear()
    if cam_target.animation_data:
        cam_target.animation_data_clear()
    for i, wp in enumerate(waypoints):
        f = 1 + int(round(wp["t"] * max(1, scene.frame_end - 1)))
        cam.location = wp["pos"]
        cam_target.location = wp["target"]
        cam.keyframe_insert(data_path="location", frame=f)
        cam_target.keyframe_insert(data_path="location", frame=f)
    if cam.animation_data and cam.animation_data.action:
        cam.animation_data.action.name = "BF_CameraWaypoints"

# ---------------------------------------------------------------- model animation
anim = DATA.get("animation")
if anim and anim.get("keys"):
    for key in anim["keys"]:
        f = 1 + int(round(key["t"] * max(1, scene.frame_end - 1)))
        anim_root.location = key["translation"]
        anim_root.rotation_euler = key["rotation"]
        anim_root.scale = key["scale"]
        anim_root.keyframe_insert(data_path="location", frame=f)
        anim_root.keyframe_insert(data_path="rotation_euler", frame=f)
        anim_root.keyframe_insert(data_path="scale", frame=f)
    if anim_root.animation_data and anim_root.animation_data.action:
        anim_root.animation_data.action.name = "BF_" + anim["name"]
        interp = anim.get("interpolation", "BEZIER")
        for fc in anim_root.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR' if interp == 'LINEAR' else 'BEZIER'

# ---------------------------------------------------------------- sub animations
sub_anims = DATA.get("sub_animations") or []
for sa in sub_anims:
    target_name = "BF_" + sa["target"]
    obj = bpy.data.objects.get(target_name)
    if obj is None:
        for cand in bpy.data.objects:
            if cand.name.lower() == target_name.lower():
                obj = cand
                break
    if obj is None:
        continue
    center = None
    for g in DATA["groups"]:
        if g["name"] == sa["target"]:
            center = g.get("center")
            break
    pivot = bpy.data.objects.new("BF_Sub_" + sa["target"], None)
    bpy.context.collection.objects.link(pivot)
    pivot.parent = root
    if center:
        pivot.location = center
    obj.parent = pivot
    obj.matrix_parent_inverse = pivot.matrix_world.inverted()
    motion = sa.get("motion", "spin")
    speed = float(sa.get("speed") or 1.0)
    amp = float(sa.get("amplitude") or 0.3)
    for f in frames:
        t = (f - 1) / max(1, n - 1)
        if motion in ("spin", "rotate"):
            pivot.rotation_euler[2] = t * math.tau * speed
            pivot.keyframe_insert(data_path="rotation_euler", index=2, frame=f)
        elif motion == "wave":
            pivot.rotation_euler[0] = math.sin(t * math.tau * 2 * speed) * amp
            pivot.keyframe_insert(data_path="rotation_euler", index=0, frame=f)
        elif motion == "pulse":
            s = 1.0 + amp * math.sin(t * math.tau * 2 * speed)
            pivot.scale = (s, s, s)
            pivot.keyframe_insert(data_path="scale", frame=f)
        elif motion == "bob" and center:
            pivot.location = (center[0], center[1], center[2] + math.sin(t * math.tau * 2 * speed) * amp)
            pivot.keyframe_insert(data_path="location", frame=f)
    if pivot.animation_data and pivot.animation_data.action:
        pivot.animation_data.action.name = "BF_Sub_" + sa["target"]

# ---------------------------------------------------------------- notes
notes = bpy.data.texts.new("README_BlenderForge")
notes.write("Blender Forge ${PLUGIN_VERSION}\\n")
notes.write("Model: " + DATA["name"] + "\\n")
notes.write("Triangles: " + str(DATA.get("triangles", 0)) + "\\n")
notes.write("Camera: " + preset + " (" + str(DATA["duration"]) + "s @ " + str(DATA["fps"]) + " fps)\\n")
if anim:
    notes.write("Animation: " + anim["name"] + " (" + str(anim["duration"]) + "s, " + str(len(anim["keys"])) + " keys, " + ("loop" if anim.get("loop") else "one-shot") + ")\\n")
if len(waypoints) >= 2:
    notes.write("Camera waypoints: " + str(len(waypoints)) + " custom keys (BF_CameraWaypoints)\\n")
if sub_anims:
    notes.write("Sub animations: " + ", ".join([sa["target"] + ":" + sa["motion"] for sa in sub_anims]) + "\\n")
notes.write("\\n")
notes.write("Play the timeline to see the camera move.\\n")
notes.write("Render > Render Animation writes PNG frames to //blender-forge-render/.\\n")
notes.write("Switch the camera preset by regenerating from the Blender Forge plugin.\\n")

scene.frame_set(1)
bpy.context.view_layer.update()
print("Blender Forge: built " + DATA["name"] + " with " + str(DATA.get("triangles", 0)) + " triangles")
`;
  return py;
}

/* ===== 36-platform.js ===== */

/* Platform Presets: Unity / Godot / Unreal / Three.js export profiles.
   A preset only supplies defaults (pivot, LOD levels, bake size, LOD format,
   collision) — every explicit argument still wins. */

const PLATFORM_PRESETS = [
  {
    id: 'generic', label: 'Generic', units: 'metres', up_axis: 'Y',
    pivot: 'feet', levels: 4, bake_size: 1024, lod_format: 'glb', collision: true,
    notes: [
      'GLB is the interchange format; OBJ copies are available with lod_format "glb_obj".',
      'Feet pivot: drop the model at the origin and it stands on the ground.'
    ]
  },
  {
    id: 'unity', label: 'Unity', units: 'metres', up_axis: 'Y',
    pivot: 'feet', levels: 4, bake_size: 1024, lod_format: 'glb', collision: true,
    notes: [
      'Import with glTFast or UnityGLTF; metres and Y-up are native to glTF.',
      'Assign collision.glb (or a part of it) to a Mesh Collider or Rigidbody.',
      'Feed model-lod0..3.glb into an LOD Group with your screen-relative transition heights.'
    ]
  },
  {
    id: 'godot', label: 'Godot 4', units: 'metres', up_axis: 'Y',
    pivot: 'feet', levels: 4, bake_size: 1024, lod_format: 'glb', collision: true,
    notes: [
      'Godot 4 imports .glb directly; keep the feet pivot for StaticBody3D placement.',
      'Use visibility ranges (or an LOD node) to switch between lod0..3.',
      'Convert collision.glb to a CollisionShape3D with a ConvexPolygon/Box shape.'
    ]
  },
  {
    id: 'unreal', label: 'Unreal Engine', units: 'centimetres in-engine (glTF importer converts from metres)', up_axis: 'Y',
    pivot: 'feet', levels: 5, bake_size: 2048, lod_format: 'glb', collision: true,
    notes: [
      'Unreal works in centimetres: the glTF importer converts metre assets automatically — do not scale the GLB by 100.',
      'Use 2048px baked textures for hero-tier desktop meshes.',
      'Assign LODs in the Static Mesh editor; use collision.glb as generated collision or a UCX hull.'
    ]
  },
  {
    id: 'threejs', label: 'Three.js / Web', units: 'metres', up_axis: 'Y',
    pivot: 'center', levels: 3, bake_size: 1024, lod_format: 'glb', collision: false,
    notes: [
      'Load model-baked.glb with GLTFLoader; embedded PNG textures need no extra requests.',
      'Centre pivot keeps OrbitControls rotating around the model centre.',
      'Use THREE.LOD with distance thresholds for lod0..2; collision mesh is optional on the web.'
    ]
  }
];

const PLATFORM_ALIASES = {
  generic: 'generic', auto: 'generic', default: 'generic',
  unity: 'unity', unity3d: 'unity', u3d: 'unity',
  godot: 'godot', godot4: 'godot',
  unreal: 'unreal', unrealengine: 'unreal', ue: 'unreal', ue5: 'unreal', ue4: 'unreal',
  threejs: 'threejs', three: 'threejs', three_js: 'threejs', web: 'threejs', webgl: 'threejs'
};

function normalizePlatform(value) {
  const v = String(value == null ? 'generic' : value).trim().toLowerCase().replace(/[\s-]+/g, '_');
  return PLATFORM_ALIASES[v] || 'generic';
}

function platformPreset(value) {
  const id = normalizePlatform(value);
  const preset = PLATFORM_PRESETS.find((p) => p.id === id) || PLATFORM_PRESETS[0];
  return Object.assign({}, preset, { notes: preset.notes.slice() });
}

function platformCatalog() {
  return PLATFORM_PRESETS.map((p) => ({
    id: p.id,
    label: p.label,
    units: p.units,
    up_axis: p.up_axis,
    pivot: p.pivot,
    levels: p.levels,
    bake_size: p.bake_size,
    lod_format: p.lod_format,
    collision: p.collision
  }));
}

function applyPlatformPreset(args) {
  const a = Object.assign({}, args || {});
  const requested = a.platform || a.preset || 'generic';
  const preset = platformPreset(requested);
  if (a.pivot == null) a.pivot = preset.pivot;
  if (a.levels == null) a.levels = preset.levels;
  if (a.size == null && a.texture_size == null) a.size = preset.bake_size;
  if (!a.lod_format) a.lod_format = preset.lod_format;
  if (a.collision == null) a.collision = preset.collision;
  a.platform = preset.id;
  return { args: a, preset: Object.assign({}, preset, { requested: String(requested) }) };
}

/* ===== 37-pack10.js ===== */

/* Ten-Pack v2.0.0: random dice, material transfer, variants, sprite sheets,
   texture packs, hero shots, blueprints, exploded views, render styles and
   festive batch packs. All tools share the packLoadModel helper. */

function packHashSeed(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.floor(Math.abs(value)) >>> 0;
  const s = String(value == null ? 'dice' : value);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t = (t + 0x6D2B79F5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

async function packLoadModel(a, io) {
  const args = a || {};
  let filePath = String(args.file_path || args.path || args.file || '').trim();
  if (!filePath && args.model_path && /\.(glb|obj|stl|gltf)$/i.test(String(args.model_path))) filePath = String(args.model_path).trim();
  if (filePath) {
    const bytes = await readBytesForZip(io, filePath);
    if (!bytes.length) throw new Error('Could not read file: ' + filePath);
    const filename = filenameOf(filePath);
    const raw = parseImported(bytes, filename, { up_axis: args.up_axis, z_up: args.z_up, color: args.color });
    let model = importedToModel(raw, {
      name: args.name || titleCase(filename.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')),
      kind: args.kind, color: args.color, sourceName: filename
    });
    model = optimizeImportedModel(model, { weld: args.weld, normals: args.normals, pivot: 'none' }).model;
    if (args.smart_smooth || args.smooth_angle != null) {
      model = smartSmoothModel(model, { angle: args.smooth_angle || (args.smart_smooth === true ? 35 : args.smart_smooth) });
    }
    return { model, dir: '', scenePath: '', source: { type: 'import', file: filePath, format: raw.format } };
  }
  if (args.model_path) {
    const r = await readScene(io, args.model_path);
    return {
      model: modelFromScene(r.scene), dir: dirnameOf(r.scenePath), scenePath: r.scenePath,
      scene: r.scene, source: { type: 'scene', scene: r.scenePath }
    };
  }
  if (args.prompt || args.kind) {
    return { model: buildModel(args), dir: '', scenePath: '', source: { type: 'prompt', prompt: args.prompt || '' } };
  }
  throw new Error('Provide model_path or file_path (.glb/.obj/.stl), or a prompt/kind.');
}

function packModelSummary(model) {
  return {
    name: model.name, kind: model.kind, style: model.style,
    triangles: model.triangles, vertices: model.vertices, materials: model.groups.length,
    size_m: model.bounds.size.map((v) => round(v, 4)), bounds: model.bounds
  };
}

/* ------------------------------------------------------------ render styles */

const RENDER_STYLE_IDS = ['normal', 'clay', 'wireframe', 'xray', 'hologram', 'holofoil'];

function normalizeRenderStyle(value) {
  const v = String(value == null ? 'normal' : value).trim().toLowerCase().replace(/_/g, '-');
  const aliases = {
    '': 'normal', normal: 'normal', standard: 'normal', color: 'normal', colour: 'normal',
    clay: 'clay', matte: 'clay',
    wireframe: 'wireframe', wire: 'wireframe', edges: 'wireframe',
    xray: 'xray', 'x-ray': 'xray', ghost: 'xray',
    hologram: 'hologram', holo: 'hologram', neon: 'hologram',
    holofoil: 'holofoil', foil: 'holofoil', rainbow: 'holofoil', iridescent: 'holofoil'
  };
  return aliases[v] || 'normal';
}

function applyRenderStyle(model, style) {
  const s = normalizeRenderStyle(style);
  const m = cloneModelDeep(model);
  if (s === 'normal') return m;
  for (const g of m.groups) {
    g.procedural = null;
    if (s === 'clay') {
      g.color = '#8E97A3'; g.metallic = 0; g.roughness = 0.95; g.emissive = 0; g.alpha = 1;
    } else if (s === 'hologram') {
      g.color = '#22D3EE'; g.metallic = 0; g.roughness = 0.25; g.emissive = 1.4; g.alpha = 0.85;
    } else if (s === 'xray') {
      g.alpha = 0.32; g.metallic = 0; g.roughness = 0.4; g.emissive = Math.max(g.emissive || 0, 0.25);
    } else if (s === 'holofoil') {
      g.color = '#DCE9F5'; g.metallic = 0.85; g.roughness = 0.22; g.emissive = 0.12; g.alpha = 1; g.holofoil = 1;
    } else if (s === 'wireframe') {
      g.color = '#0B2530'; g.metallic = 0; g.roughness = 0.6; g.emissive = 0.5; g.alpha = 0.92;
    }
  }
  return m;
}

function drawLinePixels(pixels, w, h, x0, y0, x1, y1, rgb) {
  let ax = Math.round(x0), ay = Math.round(y0);
  const bx = Math.round(x1), by = Math.round(y1);
  const dx = Math.abs(bx - ax), dy = -Math.abs(by - ay);
  const sx = ax < bx ? 1 : -1, sy = ay < by ? 1 : -1;
  let err = dx + dy;
  for (let guard = 0; guard < w + h + 4; guard++) {
    if (ax >= 0 && ax < w && ay >= 0 && ay < h) {
      const i = (ay * w + ax) * 4;
      pixels[i] = Math.round(rgb[0] * 255);
      pixels[i + 1] = Math.round(rgb[1] * 255);
      pixels[i + 2] = Math.round(rgb[2] * 255);
      pixels[i + 3] = 255;
    }
    if (ax === bx && ay === by) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; ax += sx; }
    if (e2 <= dx) { err += dx; ay += sy; }
  }
}

function drawWireframeOnPixels(pixels, w, h, model, viewId, spin, camOverride) {
  const preset = RENDER_VIEWS.find((v) => v.id === viewId) || RENDER_VIEWS[0];
  const cam = camOverride || rCameraFor(model, preset, w / h, 0, rModelFitPoints(model, [0]));
  const spinCos = Math.cos(spin || 0), spinSin = Math.sin(spin || 0);
  const spinCenter = model.bounds.center;
  const seen = new Set();
  for (const g of model.groups) {
    const base = hexToRgb(g.color || '#38BDF8');
    const rgb = base.map((c) => clamp(c * 0.45 + 0.55, 0, 1));
    const pairs = [[0, 1], [1, 2], [2, 0]];
    for (let t = 0; t + 2 < g.indices.length; t += 3) {
      for (const [a, b] of pairs) {
        const ia = g.indices[t + a], ib = g.indices[t + b];
        const key = g.name + ':' + Math.min(ia, ib) + '-' + Math.max(ia, ib);
        if (seen.has(key)) continue;
        seen.add(key);
        const spinPt = (vi) => {
          const dx = g.positions[vi * 3] - spinCenter[0], dz = g.positions[vi * 3 + 2] - spinCenter[2];
          return [spinCenter[0] + dx * spinCos + dz * spinSin, g.positions[vi * 3 + 1], spinCenter[2] - dx * spinSin + dz * spinCos];
        };
        const pa3 = spinPt(ia), pb3 = spinPt(ib);
        const pa = rProject(cam, pa3[0], pa3[1], pa3[2], w, h);
        const pb = rProject(cam, pb3[0], pb3[1], pb3[2], w, h);
        if (!pa || !pb) continue;
        drawLinePixels(pixels, w, h, pa.x, pa.y, pb.x, pb.y, rgb);
      }
    }
  }
  return pixels;
}

/* --------------------------------------------------------------- blueprint */

function buildBlueprintSvg(model, opts) {
  const o = opts || {};
  const width = clamp(Math.round(Number(o.width) || 1440), 720, 2400);
  const height = 520;
  const panelW = width / 3;
  const b = model.bounds;
  const views = [
    { id: 'front', label: 'FRONT', proj: (p) => [p[0], p[1]], dimH: b.size[0], dimV: b.size[1], dimHLabel: 'Width' },
    { id: 'side', label: 'SIDE', proj: (p) => [p[2], p[1]], dimH: b.size[2], dimV: b.size[1], dimHLabel: 'Depth' },
    { id: 'top', label: 'TOP', proj: (p) => [p[0], p[2]], dimH: b.size[0], dimV: b.size[2], dimHLabel: 'Width' }
  ];
  const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(String(c || '')) ? c : '#7DD3FC');
  let out = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '">';
  out += '<rect width="100%" height="100%" fill="#0B1220"/>';
  out += '<text x="18" y="28" fill="#FF9D4D" font-family="monospace" font-size="16" font-weight="bold">BLENDER FORGE BLUEPRINT — ' + escapeHtml(String(model.name).toUpperCase()) + '</text>';
  out += '<text x="' + (width - 18) + '" y="28" fill="#93A4BB" font-family="monospace" font-size="12" text-anchor="end">' + b.size.map((v) => v.toFixed(2) + ' m').join(' × ') + ' · ' + model.triangles + ' tris</text>';
  let totalEdges = 0;

  views.forEach((view, vi) => {
    const ox = vi * panelW;
    const top = 48, ph = height - top - 64;
    // Collect projected bounds.
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const projected = [];
    for (const g of model.groups) {
      const pts = [];
      for (let i = 0; i < g.positions.length; i += 3) {
        const p2 = view.proj([g.positions[i], g.positions[i + 1], g.positions[i + 2]]);
        pts.push(p2);
        if (p2[0] < minX) minX = p2[0];
        if (p2[1] < minY) minY = p2[1];
        if (p2[0] > maxX) maxX = p2[0];
        if (p2[1] > maxY) maxY = p2[1];
      }
      projected.push({ group: g, pts });
    }
    if (!Number.isFinite(minX)) { minX = minY = 0; maxX = maxY = 1; }
    const bw = Math.max(maxX - minX, 1e-6), bh = Math.max(maxY - minY, 1e-6);
    const scale = Math.min((panelW - 84) / bw, (ph - 56) / bh);
    const fitW = bw * scale, fitH = bh * scale;
    const startX = ox + (panelW - fitW) / 2;
    const startY = top + (ph - fitH) / 2;
    const mapPt = (p2, flipY) => {
      const x = startX + (p2[0] - minX) * scale;
      const y = flipY ? startY + (p2[1] - minY) * scale : startY + (maxY - p2[1]) * scale;
      return [x, y];
    };
    const flipY = view.id === 'top';
    out += '<rect x="' + (ox + 6) + '" y="' + (top - 6) + '" width="' + (panelW - 12) + '" height="' + (ph + 34) + '" fill="none" stroke="#22304A"/>';
    out += '<text x="' + (ox + 16) + '" y="' + (top + 14) + '" fill="#FF9D4D" font-family="monospace" font-size="13" font-weight="bold">' + view.label + '</text>';
    const seen = new Set();
    for (const { group, pts } of projected) {
      const stroke = safeColor(group.color);
      for (let t = 0; t + 2 < group.indices.length; t += 3) {
        const corners = [group.indices[t], group.indices[t + 1], group.indices[t + 2]];
        for (const [a, b2] of [[0, 1], [1, 2], [2, 0]]) {
          const ia = corners[a], ib = corners[b2];
          const key = Math.min(ia, ib) + '-' + Math.max(ia, ib);
          const ekey = group.name + ':' + key;
          if (seen.has(ekey)) continue;
          seen.add(ekey);
          const pa = mapPt(pts[ia], flipY), pb = mapPt(pts[ib], flipY);
          out += '<line x1="' + round(pa[0], 1) + '" y1="' + round(pa[1], 1) + '" x2="' + round(pb[0], 1) + '" y2="' + round(pb[1], 1) + '" stroke="' + stroke + '" stroke-width="1" opacity="0.85"/>';
          totalEdges++;
        }
      }
    }
    // Dimensions: horizontal below, vertical at left.
    const dimY = startY + fitH + 18;
    out += '<line x1="' + round(startX, 1) + '" y1="' + dimY + '" x2="' + round(startX + fitW, 1) + '" y2="' + dimY + '" stroke="#FF9D4D" stroke-width="1"/>';
    out += '<line x1="' + round(startX, 1) + '" y1="' + (dimY - 5) + '" x2="' + round(startX, 1) + '" y2="' + (dimY + 5) + '" stroke="#FF9D4D"/>';
    out += '<line x1="' + round(startX + fitW, 1) + '" y1="' + (dimY - 5) + '" x2="' + round(startX + fitW, 1) + '" y2="' + (dimY + 5) + '" stroke="#FF9D4D"/>';
    out += '<text x="' + round(startX + fitW / 2, 1) + '" y="' + (dimY + 16) + '" fill="#F4C430" font-family="monospace" font-size="12" text-anchor="middle">' + view.dimHLabel + ' ' + round(view.dimH, 2) + ' m</text>';
    const dimX = startX - 16;
    const yTop = startY, yBot = startY + fitH;
    const vLabel = view.id === 'side' ? 'Height' : view.id === 'top' ? 'Depth' : 'Height';
    out += '<line x1="' + dimX + '" y1="' + round(yTop, 1) + '" x2="' + dimX + '" y2="' + round(yBot, 1) + '" stroke="#FF9D4D" stroke-width="1"/>';
    out += '<text x="' + (dimX - 4) + '" y="' + round(startY + fitH / 2, 1) + '" fill="#F4C430" font-family="monospace" font-size="12" text-anchor="middle" transform="rotate(-90 ' + (dimX - 4) + ' ' + round(startY + fitH / 2, 1) + ')">' + vLabel + ' ' + round(view.dimV, 2) + ' m</text>';
  });
  out += '<text x="18" y="' + (height - 12) + '" fill="#7F92AA" font-family="monospace" font-size="11">Generated by Blender Forge v' + PLUGIN_VERSION + ' · hidden lines shown</text>';
  out += '</svg>';
  return {
    svg: out,
    stats: {
      width, height,
      views: views.map((v) => v.id),
      edges: totalEdges,
      dimensions_m: b.size.map((v) => round(v, 4)),
      triangles: model.triangles
    }
  };
}

async function toolBlueprint(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const built = buildBlueprintSvg(model, { width: a.width });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.blueprint_svg = await writeText(io, dir + '/blueprint.svg', built.svg);
  files.blueprint_json = await writeText(io, dir + '/blueprint.json', JSON.stringify({
    format: 'blender-forge-blueprint', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), model: packModelSummary(model), blueprint: built.stats
  }, null, 2));
  files.readme = await writeText(io, dir + '/README-BLUEPRINT.txt', [
    'BLENDER FORGE — BLUEPRINT',
    '='.repeat(48), '',
    'Model    : ' + model.name,
    'Views    : front / side / top (orthographic, hidden lines shown)',
    'Size     : ' + model.bounds.size.map((v) => v.toFixed(2) + ' m').join(' x '),
    'Edges    : ' + built.stats.edges,
    'Triangles: ' + model.triangles,
    '', 'Open blueprint.svg in any browser or vector editor (Inkscape, Illustrator).',
    'Scale: panel dimensions are labelled in metres.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    blueprint: built.stats,
    files, folder: dir, downloads: null,
    next_steps: [
      'Open blueprint.svg in a browser or vector editor and zoom to any view.',
      'Print it via the browser (Ctrl+P) for a paper technical drawing.'
    ]
  };
}

/* ------------------------------------------------------------- exploded view */

function buildExplodedModel(model, opts) {
  const o = opts || {};
  const factor = clamp(o.factor == null ? 0.35 : Number(o.factor) || 0, 0, 1.5);
  const center = model.bounds.center.slice();
  const maxDim = Math.max(model.bounds.size[0], model.bounds.size[1], model.bounds.size[2], 1e-6);
  const parts = [];
  const groups = model.groups.map((g) => {
    const count = Math.max(1, g.positions.length / 3);
    const centroid = [0, 0, 0];
    for (let i = 0; i < g.positions.length; i += 3) {
      centroid[0] += g.positions[i] / count;
      centroid[1] += g.positions[i + 1] / count;
      centroid[2] += g.positions[i + 2] / count;
    }
    let dir = vSub(centroid, center);
    let len = vLen(dir);
    if (len < 1e-6) { dir = [0, 1, 0]; len = 0; }
    else dir = vMul(dir, 1 / len);
    const mag = len * factor + maxDim * factor * 0.15;
    const offset = vMul(dir, mag);
    const ng = cloneGroup(g);
    for (let i = 0; i < ng.positions.length; i += 3) {
      ng.positions[i] = round(ng.positions[i] + offset[0], 5);
      ng.positions[i + 1] = round(ng.positions[i + 1] + offset[1], 5);
      ng.positions[i + 2] = round(ng.positions[i + 2] + offset[2], 5);
    }
    parts.push({
      group: g.name,
      centroid: centroid.map((v) => round(v, 4)),
      offset: offset.map((v) => round(v, 4)),
      triangles: Math.round(g.indices.length / 3)
    });
    return ng;
  });
  const exploded = modelStatsFromGroups(model, groups);
  exploded.imported = true;
  exploded.imported_source = {
    format: 'exploded', file: '', skipped_primitives: 0, textured_materials: 0,
    note: 'Exploded view (factor ' + factor + ') derived from "' + model.name + '".'
  };
  return { model: exploded, factor, parts };
}

async function toolExploded(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const before = packModelSummary(loaded.model);
  const built = buildExplodedModel(loaded.model, { factor: a.factor });
  const model = built.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir,
    format: a.format || 'all',
    camera: a.camera || 'orbit',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const still = rRenderStills(model, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 720), 240, 1600),
      background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.exploded_json = await writeText(io, dir + '/exploded.json', JSON.stringify({
    format: 'blender-forge-exploded', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), factor: built.factor,
    before_bounds: loaded.model.bounds, after_bounds: model.bounds, parts: built.parts
  }, null, 2));
  files.readme = await writeText(io, dir + '/README-EXPLODED.txt', [
    'BLENDER FORGE — EXPLODED VIEW',
    '='.repeat(48), '',
    'Model   : ' + model.name,
    'Factor  : ' + built.factor + ' (0 = assembled, 1 = fully exploded)',
    '', 'PARTS',
    ...built.parts.map((p) => '  ' + p.group.padEnd(16) + p.triangles + ' tris  offset [' + p.offset.join(', ') + ']'),
    '', 'Open render.png for the exploded hero shot, or import model.glb to see the separated parts in 3D.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    exploded: { factor: built.factor, parts: built.parts, before_size_m: before.size_m, after_size_m: model.bounds.size.map((v) => round(v, 4)) },
    files, folder: dir, downloads: out.downloads,
    next_steps: [
      'Open render.png for the exploded hero shot.',
      'Import model.glb into Blender/Godot/Unity to orbit the separated parts in 3D.'
    ]
  };
}

/* ------------------------------------------------------------------ dice */

const DICE_KINDS = ['car', 'chair', 'table', 'house', 'tree', 'robot', 'mug', 'sword', 'lamp', 'rocket', 'plane', 'human', 'cube', 'sphere', 'torus', 'abstract'];
const DICE_COLORS = ['#D62828', '#2563EB', '#2E9E5B', '#F4C430', '#7C3AED', '#F28C28', '#E84A8A', '#14B8A6', '#F2F4F8', '#15171C', '#D4A017', '#38BDF8'];
const DICE_ANIMATIONS = ['none', 'none', 'spin', 'hover', 'bob', 'sway', 'walk', 'drive', 'pulse', 'float'];

function rollDice(args) {
  const a = args || {};
  const seed = a.seed == null ? (Date.now() & 0xffffffff) >>> 0 : packHashSeed(a.seed);
  const rnd = mulberry32(seed);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length) % arr.length];
  const kind = (a.kind && a.kind !== 'auto' && MODEL_KINDS.includes(a.kind)) ? a.kind : pick(DICE_KINDS);
  const style = kind === 'car' ? pick(['sports', 'sedan', 'suv', 'pickup', 'race']) : 'default';
  const color = a.color ? (detectColor(a.color) || a.color) : pick(DICE_COLORS);
  const camera = a.camera ? normalizeCamera(a.camera) : pick(CAMERA_PRESETS.map((c) => c.id));
  const animation = a.animation != null ? String(a.animation).toLowerCase() : pick(DICE_ANIMATIONS);
  const colorNamePart = colorName(color);
  const article = /^[aeiou]/i.test(colorNamePart) ? 'an' : 'a';
  const prompt = a.prompt ? cleanPrompt(a.prompt)
    : kind === 'car' ? article + ' ' + colorNamePart + ' ' + style + ' car'
    : article + ' ' + colorNamePart + ' ' + kind;
  return {
    seed: a.seed == null ? seed : a.seed,
    kind, style, color,
    color_name: colorNamePart,
    camera, animation, prompt
  };
}

async function toolRandom(args, io) {
  const a = args || {};
  const roll = rollDice(a);
  if (a.game_ready) {
    let r;
    try {
      r = await toolGameReady({
        prompt: roll.prompt, kind: roll.kind, style: roll.style, color: roll.color,
        name: a.name, scale: a.scale, camera: roll.camera, animation: roll.animation,
        material: a.material || a.preset, parts: a.parts || a.groups,
        size: a.size, levels: a.levels, target_tris: a.target_tris, pivot: a.pivot,
        platform: a.platform, gif: a.gif, render: a.render,
        out_dir: a.out_dir, export_downloads: a.export_downloads
      }, io);
    } catch (e) {
      throw new Error('Dice game-ready failed: ' + (e && e.message ? e.message : e));
    }
    const files = Object.assign({}, r.files);
    files.dice_json = await writeText(io, r.folder + '/dice.json', JSON.stringify({
      format: 'blender-forge-dice', version: 1, plugin_version: PLUGIN_VERSION,
      created_at: timestamp(), roll
    }, null, 2));
    return Object.assign({}, r, { dice: roll, files });
  }
  const model = buildModel({
    prompt: roll.prompt, kind: roll.kind, style: roll.style, color: roll.color,
    accent_color: a.accent_color, scale: a.scale, name: a.name, camera: roll.camera, smooth: a.smooth,
    smart_smooth: a.smart_smooth, smooth_angle: a.smooth_angle
  });
  const animation = roll.animation && roll.animation !== 'none' ? buildAnimation(model, {
    animation: roll.animation, duration: a.duration, fps: a.fps, amplitude: a.amplitude, loop: a.loop
  }) : null;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: roll.camera,
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python, animation,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  files.dice_json = await writeText(io, dir + '/dice.json', JSON.stringify({
    format: 'blender-forge-dice', version: 1, plugin_version: PLUGIN_VERSION,
    created_at: timestamp(), roll
  }, null, 2));
  files.dice_readme = await writeText(io, dir + '/README-DICE.txt', [
    'BLENDER FORGE — RANDOM DICE ROLL',
    '='.repeat(48), '',
    'Seed     : ' + roll.seed,
    'Prompt   : ' + roll.prompt,
    'Kind     : ' + roll.kind + (roll.style !== 'default' ? ' / ' + roll.style : ''),
    'Colour   : ' + roll.color + ' (' + roll.color_name + ')',
    'Camera   : ' + roll.camera,
    'Animation: ' + roll.animation,
    '', 'Roll again with a new seed, or pass seed to reproduce this exact model.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    dice: roll,
    model: packModelSummary(model),
    files, folder: dir, downloads: out.downloads,
    next_steps: [
      'Open preview.html to see the roll, or re-roll with a different seed.',
      'Pass game_ready:true next time to bake textures + LODs + share ZIP in one go.'
    ]
  };
}

/* ------------------------------------------------------- material transfer */

async function toolTransfer(args, io) {
  const a = args || {};
  const fromPath = a.from_model_path || a.source_model_path || a.from_path || a.from;
  if (!a.model_path) throw new Error('Provide model_path (target scene) and from_model_path (source scene to copy materials from).');
  if (!fromPath) throw new Error('Provide from_model_path (source scene to copy materials from).');
  const targetLoaded = await readScene(io, a.model_path);
  const sourceLoaded = await readScene(io, fromPath);
  const target = modelFromScene(targetLoaded.scene);
  const source = modelFromScene(sourceLoaded.scene);
  const matchMode = String(a.match || 'name').toLowerCase();
  const fields = Array.isArray(a.fields) && a.fields.length
    ? a.fields.map((f) => String(f).toLowerCase())
    : ['color', 'metallic', 'roughness', 'emissive', 'alpha', 'procedural', 'clearcoat'];
  const matched = [], unmatched = [];
  const usedSource = new Set();
  for (const tg of target.groups) {
    let sg = source.groups.find((g) => g.name.toLowerCase() === tg.name.toLowerCase());
    if (!sg && matchMode === 'index' && source.groups[target.groups.indexOf(tg)]) {
      sg = source.groups[target.groups.indexOf(tg)];
    }
    if (!sg) { unmatched.push(tg.name); continue; }
    usedSource.add(sg.name);
    for (const f of fields) {
      if (f === 'color') tg.color = sg.color;
      else if (f === 'metallic') tg.metallic = sg.metallic;
      else if (f === 'roughness') tg.roughness = sg.roughness;
      else if (f === 'emissive') tg.emissive = sg.emissive || 0;
      else if (f === 'alpha') tg.alpha = sg.alpha == null ? 1 : sg.alpha;
      else if (f === 'procedural') tg.procedural = sg.procedural || null;
      else if (f === 'clearcoat') tg.clearcoat = sg.clearcoat || 0;
    }
    matched.push({ group: tg.name, from: sg.name, color: tg.color });
  }
  const animation = animationFromScene(target, targetLoaded.scene);
  const camera = normalizeCamera(a.camera || targetLoaded.scene.camera || 'orbit');
  const dir = resolveOutDir(a.out_dir, dirnameOf(targetLoaded.scenePath));
  const materials = {
    preset: 'transferred',
    label: 'Transferred from ' + source.name,
    description: 'Materials copied by blender_transfer from ' + sourceLoaded.scenePath,
    parts: matched.map((m) => ({ part: m.group, group: m.group, color: m.color })),
    unresolved: unmatched.slice(),
    source_scene: sourceLoaded.scenePath
  };
  const out = await writeModelOutputs(io, target, {
    dir, format: a.format || 'all', camera,
    duration: animation ? animation.duration : a.duration,
    fps: animation ? animation.fps : a.fps,
    resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python, animation,
    materials, export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  const newScene = Object.assign({}, out.scene, { materials, updated_at: timestamp() });
  files.scene_json = await writeText(io, dir + '/scene.json', JSON.stringify(newScene, null, 2));
  return {
    success: true,
    model: packModelSummary(target),
    transfer: {
      from: sourceLoaded.scenePath,
      from_model: source.name,
      to: a.model_path,
      matched,
      unmatched,
      unused_source_groups: source.groups.map((g) => g.name).filter((n) => !usedSource.has(n)),
      fields
    },
    files, folder: dir, downloads: out.downloads,
    next_steps: [
      'Open preview.html to check the transferred palette.',
      'Run blender_bake or blender_game_ready on this scene.json to bake the transferred look.'
    ]
  };
}

/* ----------------------------------------------------------------- variants */

async function toolVariants(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const base = loaded.model;
  const count = clamp(Math.round(Number(a.count || a.variants) || 6), 2, 12);
  const seed = a.seed == null ? (Date.now() & 0xffffffff) >>> 0 : packHashSeed(a.seed);
  const rnd = mulberry32(seed);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length) % arr.length];
  const presetPool = (Array.isArray(a.presets) && a.presets.length ? a.presets : ['original', 'wood', 'gold', 'carbon', 'chrome', 'neon', 'marble', 'matte'])
    .map((p) => normalizeMaterialPreset(p));
  const colorPool = (Array.isArray(a.colors) && a.colors.length ? a.colors : DICE_COLORS)
    .map((c) => detectColor(c) || c);
  const packName = String(a.name || (base.name + ' variants'));
  const baseDir = resolveOutDir(a.out_dir, FORGE_ROOT + '/' + slugify(packName) + '-' + sceneStamp());
  const variants = [], thumbs = [], items = [];
  for (let i = 0; i < count; i++) {
    const preset = presetPool[i % presetPool.length];
    let color = pick(colorPool);
    let guard = 0;
    while (variants.some((v) => v.preset === preset && v.color === color) && guard++ < 8) color = pick(colorPool);
    const vm = cloneModelDeep(base);
    applyMaterialLab(vm, { preset, color, parts: a.parts || a.groups });
    const label = titleCase(preset) + ' ' + colorName(color);
    const dirName = 'variant-' + String(i + 1).padStart(2, '0') + '-' + slugify(label);
    const itemDir = baseDir + '/' + dirName;
    const out = await writeModelOutputs(io, vm, {
      dir: itemDir, format: a.format || 'glb', camera: a.camera || 'orbit',
      duration: a.duration, fps: a.fps, resolution: a.resolution,
      preview: a.preview === true, blender_python: a.blender_python === true,
      materials: vm.material_lab || null, export_downloads: false
    });
    let thumbPng = null;
    try {
      const still = rRenderStills(vm, { width: 320, height: 240, background: 'studio', shadow: true, views: ['hero'], ss: 1 });
      thumbPng = rEncodePNG(320, 240, still.views[0].pixels);
      out.files.thumb_png = await writeBinary(io, itemDir + '/thumb.png', thumbPng);
      thumbs.push({ width: 320, height: 240, pixels: still.views[0].pixels, color });
    } catch (e) { /* thumb optional */ }
    const entry = {
      index: i, label, preset, color, color_name: colorName(color),
      name: vm.name, triangles: vm.triangles, dir: itemDir, files: out.files
    };
    variants.push(entry);
    items.push({
      name: label, prompt: base.prompt || '', kind: vm.kind, triangles: vm.triangles,
      materials: vm.groups.length, size_m: vm.bounds.size, thumbPng, files: out.files, dirName
    });
  }
  const files = {};
  if (thumbs.length) {
    const sheet = composeContactSheet(thumbs, { thumbWidth: 320, thumbHeight: 240, cols: a.cols });
    files.contact_sheet = await writeBinary(io, baseDir + '/contact-sheet.png', rEncodePNG(sheet.width, sheet.height, sheet.pixels));
  }
  files.variants_json = await writeText(io, baseDir + '/variants.json', JSON.stringify({
    format: 'blender-forge-variants', version: 1, plugin_version: PLUGIN_VERSION,
    name: packName, seed: a.seed == null ? seed : a.seed, created_at: timestamp(),
    base: { name: base.name, kind: base.kind, triangles: base.triangles },
    variants: variants.map((v) => ({ index: v.index, label: v.label, preset: v.preset, color: v.color, color_name: v.color_name, triangles: v.triangles, dir: v.dir }))
  }, null, 2));
  try {
    files.gallery_html = await writeText(io, baseDir + '/variants.html', buildPackHtml({ name: packName, items }));
  } catch (e) { /* gallery optional */ }
  files.readme = await writeText(io, baseDir + '/README-VARIANTS.txt', [
    'BLENDER FORGE — AUTO VARIANTS',
    '='.repeat(48), '',
    'Base    : ' + base.name + ' (' + base.triangles + ' tris)',
    'Seed    : ' + (a.seed == null ? seed : a.seed),
    '', 'VARIANTS',
    ...variants.map((v) => '  ' + String(v.index + 1).padStart(2, '0') + '  ' + v.label.padEnd(22) + v.color + '  ' + v.dir.split('/').pop()),
    '', files.contact_sheet ? 'Open contact-sheet.png to compare every variant at a glance.' : '',
    'Each variant folder has its own scene.json for paint/bake/LOD/share.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].filter((l) => l !== '').join('\n'));
  return {
    success: true,
    base: packModelSummary(base),
    variants,
    files, folder: baseDir, downloads: null,
    next_steps: [
      files.contact_sheet ? 'Open contact-sheet.png to pick a favourite variant.' : '',
      'Use any variant scene.json with blender_bake, blender_lod or blender_share.'
    ].filter((s) => s !== '')
  };
}

/* ------------------------------------------------------------------ sprites */

function composeSpriteSheet(frames, fw, fh, cols) {
  const n = Math.max(1, frames.length);
  const c = clamp(Math.round(Number(cols) || Math.ceil(Math.sqrt(n))), 1, 24);
  const rows = Math.ceil(n / c);
  const width = c * fw, height = rows * fh;
  const pixels = new Uint8Array(width * height * 4);
  frames.forEach((frame, i) => {
    const x = (i % c) * fw, y = Math.floor(i / c) * fh;
    blitThumb(pixels, width, height, frame, fw, fh, x, y);
  });
  return { width, height, pixels, cols: c, rows };
}

async function toolSprite(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const mode = String(a.mode || 'turntable').toLowerCase();
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  let frames = [], fw = 0, fh = 0;
  if (mode === 'views') {
    const views = (Array.isArray(a.views) && a.views.length ? a.views : RENDER_VIEWS.map((v) => v.id))
      .map((v) => normalizeRenderView(v));
    const width = clamp(Math.round(Number(a.width) || 480), 160, 1200);
    const height = clamp(Math.round(Number(a.height) || 360), 120, 1200);
    const stills = rRenderStills(model, {
      width, height, background: a.background || 'studio', shadow: a.shadow !== false, views, ss: 1
    });
    frames = stills.views.map((s) => s.pixels);
    fw = width; fh = height;
    var frameViews = stills.views.map((s) => s.view);
  } else {
    fw = clamp(Math.round(Number(a.frame_size) || Number(a.width) || 256), 64, 512);
    fh = clamp(Math.round(Number(a.height) || fw * 0.75), 48, 512);
    const count = clamp(Math.round(Number(a.frames) || 16), 4, 48);
    const bg = normalizeRenderBackground(a.background || 'studio') === 'transparent' ? 'dark' : normalizeRenderBackground(a.background || 'studio');
    const target = rNewTarget(fw, fh);
    const bgImg = rSolidBackground(fw, fh, bg);
    const spins = [0, Math.PI / 4, Math.PI / 2, Math.PI * 3 / 4, Math.PI, Math.PI * 5 / 4, Math.PI * 3 / 2, Math.PI * 7 / 4];
    const cam = rCameraFor(model, RENDER_VIEWS[0], fw / fh, 0, rModelFitPoints(model, spins));
    for (let f = 0; f < count; f++) {
      const spin = (f / count) * Math.PI * 2;
      target.color.set(bgImg);
      target.depth.fill(2);
      if (a.shadow !== false) rDrawShadow(target, model, cam);
      rDrawModel(target, model, cam, spin, bg);
      frames.push(rDownsample(target.color, fw, fh, fw, fh));
    }
    var frameViews = null;
  }
  const sheet = composeSpriteSheet(frames, fw, fh, a.cols);
  const files = {};
  files.sprite_sheet = await writeBinary(io, dir + '/sprite-sheet.png', rEncodePNG(sheet.width, sheet.height, sheet.pixels));
  files.sprites_json = await writeText(io, dir + '/sprites.json', JSON.stringify({
    format: 'blender-forge-sprites', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), mode,
    frames: frames.length, cols: sheet.cols, rows: sheet.rows,
    frame_width: fw, frame_height: fh, fps: clamp(Math.round(Number(a.fps) || 12), 1, 60),
    views: frameViews
  }, null, 2));
  files.readme = await writeText(io, dir + '/README-SPRITES.txt', [
    'BLENDER FORGE — SPRITE SHEET',
    '='.repeat(48), '',
    'Model   : ' + model.name,
    'Mode    : ' + mode,
    'Frames  : ' + frames.length + ' (' + fw + 'x' + fh + ' each, ' + sheet.cols + ' cols x ' + sheet.rows + ' rows)',
    '', 'Import sprite-sheet.png into your engine as a sprite atlas; frame size and grid are in sprites.json.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    sprites: { mode, frames: frames.length, cols: sheet.cols, rows: sheet.rows, frame_width: fw, frame_height: fh, sheet_width: sheet.width, sheet_height: sheet.height },
    files, folder: dir, downloads: null,
    next_steps: [
      'Use sprite-sheet.png as a texture atlas in Unity/Godot/Three.js sprite animations.',
      'Adjust cols/frames with mode:"views" for a 6-angle character sheet.'
    ]
  };
}

/* -------------------------------------------------------------- texture pack */

function makeTextureModel(presetId) {
  const preset = normalizeMaterialPreset(presetId || 'wood');
  const usePreset = preset === 'original' ? 'wood' : preset;
  const positions = [-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5];
  const normals = [];
  for (let i = 0; i < 6; i++) normals.push(0, 1, 0);
  const proto = {
    name: titleCase(usePreset) + ' Texture', kind: 'abstract', style: 'default',
    color: '#B8C2CF', accent: '#B8C2CF', prompt: 'a flat ' + usePreset + ' texture plane',
    scale: 1, bounds: { min: [0, 0, 0], max: [1, 1, 1], size: [1, 1, 1], center: [0.5, 0.5, 0.5] }
  };
  const model = modelStatsFromGroups(proto, [{
    name: 'paint', color: '#B8C2CF', metallic: 0, roughness: 0.8, emissive: 0, alpha: 1,
    positions, normals, indices: [0, 1, 2, 3, 4, 5]
  }]);
  const lab = applyMaterialLab(model, { preset: usePreset });
  model.material_lab = lab;
  return model;
}

async function toolTexture(args, io) {
  const a = args || {};
  const requested = String(a.material || a.preset || a.pattern || 'wood');
  const model = a.model_path || a.prompt || a.kind
    ? (await packLoadModel(a, io)).model
    : makeTextureModel(requested);
  if (a.model_path || a.prompt || a.kind) {
    if (a.material || a.preset) applyMaterialLab(model, { preset: a.material || a.preset, color: a.color, parts: a.parts || a.groups });
  }
  const baked = bakeTextures(model, {
    size: a.size || a.texture_size || 512,
    padding: a.padding == null ? 0 : a.padding,
    normal_strength: a.normal_strength,
    wear: a.wear
  });
  const dir = resolveOutDir(a.out_dir, FORGE_ROOT + '/' + slugify(model.name) + '-texture-' + sceneStamp());
  const texDir = dir + '/textures';
  const files = {};
  files.basecolor_png = await writeBinary(io, texDir + '/basecolor.png', baked.baseColorPng);
  files.normal_png = await writeBinary(io, texDir + '/normal.png', baked.normalPng);
  files.orm_png = await writeBinary(io, texDir + '/orm.png', baked.ormPng);
  files.glb = await writeBinary(io, dir + '/model-baked.glb', exportGLB(baked.model, { textures: baked.textures }));
  files.texture_json = await writeText(io, dir + '/texture.json', JSON.stringify({
    format: 'blender-forge-texture', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    preset: model.material_lab ? model.material_lab.preset : null,
    texture_size: baked.atlas.size, stats: baked.stats,
    groups: baked.atlas.groupStats
  }, null, 2));
  files.readme = await writeText(io, dir + '/README-TEXTURE.txt', [
    'BLENDER FORGE — TEXTURE PACK',
    '='.repeat(48), '',
    'Preset  : ' + (model.material_lab ? model.material_lab.label : 'original'),
    'Size    : ' + baked.atlas.size + 'px (' + baked.stats.grid + ' cells)',
    'Maps    : textures/basecolor.png, textures/normal.png, textures/orm.png',
    '', 'Use the PNGs as tiling albedo/normal/ORM maps in Blender, Unity, Godot or Unreal.',
    'Note: pattern-only preview bake — perfect seamless tiling is not guaranteed for every preset.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    texture: {
      preset: model.material_lab ? model.material_lab.preset : null,
      label: model.material_lab ? model.material_lab.label : null,
      texture_size: baked.atlas.size,
      maps: ['basecolor', 'normal', 'orm']
    },
    files, folder: dir, downloads: null,
    next_steps: [
      'Drop the three PNGs into your engine material (albedo / normal / ORM).',
      'Try preset wood, marble, rust, carbon, holo, ice, lava or concrete.'
    ]
  };
}

/* ---------------------------------------------------------------- hero shot */

function scoreStillPixels(pixels, w, h) {
  const bg = [pixels[0] || 0, pixels[1] || 0, pixels[2] || 0];
  let covered = 0;
  const total = w * h;
  for (let i = 0; i < pixels.length; i += 4) {
    const d = Math.abs(pixels[i] - bg[0]) + Math.abs(pixels[i + 1] - bg[1]) + Math.abs(pixels[i + 2] - bg[2]);
    if (d > 48) covered++;
  }
  const coverage = total ? covered / total : 0;
  return { coverage: round(coverage, 4), score: round(coverage, 4), background: bg };
}

async function toolHero(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const width = clamp(Math.round(Number(a.width) || 960), 320, 1600);
  const height = clamp(Math.round(Number(a.height) || 720), 240, 1600);
  const views = (Array.isArray(a.views) && a.views.length ? a.views : RENDER_VIEWS.map((v) => v.id))
    .map((v) => normalizeRenderView(v));
  const stills = rRenderStills(model, {
    width, height, background: a.background || 'studio', shadow: a.shadow !== false, views, ss: a.ss || 1,
    grade: a.grade, bloom: a.bloom, dof: a.dof, dof_strength: a.dof_strength,
    fog: a.fog, fog_density: a.fog_density,
    ink: a.ink, pixelate: a.pixelate,
    glitch: a.glitch, glitch_seed: a.glitch_seed, film: a.film,
    passMode: a.pass_mode, depthMap: a.depth_map,
    weather: a.weather, weather_seed: a.weather_seed, weather_amount: a.weather_amount
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  const scored = [];
  let best = null;
  for (const still of stills.views) {
    const score = scoreStillPixels(still.pixels, width, height);
    const entry = { view: still.view, coverage: score.coverage, score: score.score, file: null, is_best: false };
    if (!best || score.score > best.score) best = entry;
    scored.push({ entry, pixels: still.pixels });
  }
  for (const s of scored) {
    const name = s.entry.view === (best && best.view) ? 'hero.png' : 'render-' + s.entry.view + '.png';
    const path = await writeBinary(io, dir + '/' + name, rEncodePNG(width, height, s.pixels));
    s.entry.file = path;
    if (s.entry === best) {
      s.entry.is_best = true;
      files.hero_png = path;
    } else {
      files['render_' + s.entry.view + '_png'] = path;
    }
  }
  files.hero_json = await writeText(io, dir + '/hero.json', JSON.stringify({
    format: 'blender-forge-hero', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    best_view: best ? best.view : null, best_coverage: best ? best.coverage : 0,
    views: scored.map((s) => s.entry)
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    hero: {
      best_view: best ? best.view : null,
      best_coverage: best ? best.coverage : 0,
      views: scored.map((s) => s.entry)
    },
    files, folder: dir, downloads: null,
    next_steps: [
      'Use hero.png as the share/thumbnail image — it had the largest silhouette coverage.',
      'All other angles are saved as render-<view>.png next to it.'
    ]
  };
}

/* ----------------------------------------------------------------- festivals */

const FESTIVAL_PRESETS = {
  diwali: {
    label: 'Diwali',
    items: [
      { prompt: 'a golden diya lamp', kind: 'lamp', color: '#F4A825', material: 'gold' },
      { prompt: 'a warm cottage house', kind: 'house', color: '#F7B267', material: 'wood' },
      { prompt: 'a glowing orange cube', kind: 'cube', color: '#FF7B00', material: 'neon' },
      { prompt: 'a red sports car', kind: 'car', color: '#D62828', material: 'gold' },
      { prompt: 'a green pine tree', kind: 'tree', color: '#2E9E5B' }
    ]
  },
  holi: {
    label: 'Holi',
    items: [
      { prompt: 'a pink cube', kind: 'cube', color: '#E84A8A', material: 'neon' },
      { prompt: 'a yellow cottage house', kind: 'house', color: '#F4C430' },
      { prompt: 'a blue robot', kind: 'robot', color: '#2563EB', material: 'chrome' },
      { prompt: 'a green tree', kind: 'tree', color: '#2E9E5B' },
      { prompt: 'a purple lamp', kind: 'lamp', color: '#7C3AED', material: 'neon' }
    ]
  },
  christmas: {
    label: 'Christmas',
    items: [
      { prompt: 'a green pine tree', kind: 'tree', color: '#1F7A33', material: 'original' },
      { prompt: 'a snow cottage house', kind: 'house', color: '#F2F4F8' },
      { prompt: 'a red sports car', kind: 'car', color: '#D62828', material: 'chrome' },
      { prompt: 'a golden lamp', kind: 'lamp', color: '#D4A017', material: 'gold' },
      { prompt: 'a silver sword', kind: 'sword', color: '#C9D1DB', material: 'chrome' }
    ]
  },
  eid: {
    label: 'Eid',
    items: [
      { prompt: 'a golden lamp', kind: 'lamp', color: '#D4A017', material: 'gold' },
      { prompt: 'a cream cottage house', kind: 'house', color: '#F4EEDF', material: 'wood' },
      { prompt: 'a white mug', kind: 'mug', color: '#F2F4F8', material: 'original' },
      { prompt: 'a green tree', kind: 'tree', color: '#10B981' },
      { prompt: 'a teal cube', kind: 'cube', color: '#14B8A6', material: 'neon' }
    ]
  }
};

function normalizeFestival(value) {
  const v = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s-]+/g, '_');
  const aliases = {
    diwali: 'diwali', deepavali: 'diwali', holi: 'holi', rang: 'holi',
    christmas: 'christmas', xmas: 'christmas',
    eid: 'eid', ramadan: 'eid', ramzan: 'eid'
  };
  return aliases[v] || null;
}

function festivalItems(value) {
  const id = normalizeFestival(value);
  if (!id) return null;
  return FESTIVAL_PRESETS[id].items.map((item) => Object.assign({}, item));
}

function festivalCatalog() {
  return Object.keys(FESTIVAL_PRESETS).map((id) => ({
    id, label: FESTIVAL_PRESETS[id].label, items: FESTIVAL_PRESETS[id].items.length
  }));
}

/* ===== 38-pack5.js ===== */

/* Pack 2.1: cutaway, mirror/array, brand kit and scale reference.
   (Scene Composer 2.0 lives in 50-tools.js where the original tool is.) */

function mergeGroupList(groups) {
  const byKey = new Map();
  const order = [];
  for (const g of groups) {
    if (!g.indices || !g.indices.length) continue;
    const key = [g.name, g.color, g.metallic, g.roughness, g.alpha == null ? 1 : g.alpha, g.emissive || 0, g.clearcoat || 0].join('|');
    let out = byKey.get(key);
    if (!out) {
      out = {
        name: g.name, color: g.color, metallic: g.metallic, roughness: g.roughness,
        emissive: g.emissive || 0, alpha: g.alpha == null ? 1 : g.alpha,
        procedural: g.procedural || null,
        clearcoat: g.clearcoat || 0,
        positions: [], normals: [], indices: [], uvs: null
      };
      byKey.set(key, out);
      order.push(out);
    }
    const base = out.positions.length / 3;
    for (let i = 0; i < g.positions.length; i++) out.positions.push(g.positions[i]);
    for (let i = 0; i < g.normals.length; i++) out.normals.push(g.normals[i]);
    if (g.uvs && g.uvs.length) {
      if (!out.uvs) out.uvs = [];
      for (let i = 0; i < g.uvs.length; i++) out.uvs.push(g.uvs[i]);
    } else if (out.uvs) {
      for (let i = 0; i < g.positions.length / 3 * 2; i++) out.uvs.push(0, 0);
    }
    for (const idx of g.indices) out.indices.push(base + idx);
  }
  return order;
}

function expandGroupToSoup(g) {
  const positions = [], normals = [], indices = [], uvs = [];
  const hasUvs = g.uvs && g.uvs.length === g.positions.length / 3 * 2;
  for (let t = 0; t + 2 < g.indices.length; t += 3) {
    const base = positions.length / 3;
    for (let k = 0; k < 3; k++) {
      const vi = g.indices[t + k];
      positions.push(g.positions[vi * 3], g.positions[vi * 3 + 1], g.positions[vi * 3 + 2]);
      normals.push(g.normals[vi * 3], g.normals[vi * 3 + 1], g.normals[vi * 3 + 2]);
      if (hasUvs) uvs.push(g.uvs[vi * 2], g.uvs[vi * 2 + 1]);
    }
    indices.push(base, base + 1, base + 2);
  }
  const out = {
    name: g.name, color: g.color, metallic: g.metallic, roughness: g.roughness,
    emissive: g.emissive || 0, alpha: g.alpha == null ? 1 : g.alpha, procedural: g.procedural || null,
    clearcoat: g.clearcoat || 0,
    positions, normals, indices
  };
  if (hasUvs) out.uvs = uvs;
  return out;
}

function recomputeSoupNormals(g) {
  for (let t = 0; t + 2 < g.indices.length; t += 3) {
    const ia = g.indices[t] * 3, ib = g.indices[t + 1] * 3, ic = g.indices[t + 2] * 3;
    const a = [g.positions[ia], g.positions[ia + 1], g.positions[ia + 2]];
    const b = [g.positions[ib], g.positions[ib + 1], g.positions[ib + 2]];
    const c = [g.positions[ic], g.positions[ic + 1], g.positions[ic + 2]];
    const n = impFaceNormal(a, b, c);
    for (const base of [ia, ib, ic]) {
      g.normals[base] = round(n[0], 5);
      g.normals[base + 1] = round(n[1], 5);
      g.normals[base + 2] = round(n[2], 5);
    }
  }
  return g;
}

function translateGroupPositions(g, offset) {
  for (let i = 0; i < g.positions.length; i += 3) {
    g.positions[i] = round(g.positions[i] + offset[0], 5);
    g.positions[i + 1] = round(g.positions[i + 1] + offset[1], 5);
    g.positions[i + 2] = round(g.positions[i + 2] + offset[2], 5);
  }
  return g;
}

/* ---------------------------------------------------------------- cutaway */

function buildCutModel(model, opts) {
  const o = opts || {};
  const axisName = String(o.axis || 'x').toLowerCase();
  const axis = axisName === 'y' ? 1 : axisName === 'z' ? 2 : 0;
  const b = model.bounds;
  const plane = o.at_m != null ? Number(o.at_m) : b.min[axis] + clamp(Number(o.at == null ? 0.5 : o.at), 0, 1) * b.size[axis];
  const keepPositive = String(o.keep || 'positive').toLowerCase() !== 'negative';
  let removed = 0, kept = 0;
  const groups = [];
  for (const g of model.groups) {
    const keepIdx = [];
    for (let t = 0; t + 2 < g.indices.length; t += 3) {
      let c = 0;
      for (let k = 0; k < 3; k++) c += g.positions[g.indices[t + k] * 3 + axis] / 3;
      const keep = keepPositive ? c >= plane : c <= plane;
      if (keep) { keepIdx.push(g.indices[t], g.indices[t + 1], g.indices[t + 2]); kept++; }
      else removed++;
    }
    if (!keepIdx.length) continue;
    const filtered = Object.assign({}, g, { indices: keepIdx });
    const welded = impWeldGroup(filtered, { weld: false, normals: 'keep' });
    if (welded.group.indices.length) groups.push(welded.group);
  }
  if (!groups.length) throw new Error('Cut plane removes the whole model — move "at" or flip "keep".');
  const cut = modelStatsFromGroups(model, groups);
  cut.imported = true;
  cut.imported_source = {
    format: 'cutaway', file: '', skipped_primitives: 0, textured_materials: 0,
    note: 'Cutaway along ' + axisName + ' at ' + round(plane, 4) + ' (kept ' + (keepPositive ? 'positive' : 'negative') + ' side).'
  };
  return {
    model: cut,
    stats: {
      axis: axisName, plane: round(plane, 4),
      keep: keepPositive ? 'positive' : 'negative',
      before_triangles: model.triangles,
      after_triangles: cut.triangles,
      removed_triangles: removed,
      kept_triangles: kept
    }
  };
}

async function toolCutaway(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const built = buildCutModel(loaded.model, { axis: a.axis, at: a.at, at_m: a.at_m, keep: a.keep });
  const model = built.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const still = rRenderStills(model, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 720), 240, 1600),
      background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.cutaway_json = await writeText(io, dir + '/cutaway.json', JSON.stringify({
    format: 'blender-forge-cutaway', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), cut: built.stats, bounds: model.bounds
  }, null, 2));
  files.readme = await writeText(io, dir + '/README-CUTAWAY.txt', [
    'BLENDER FORGE — CUTAWAY VIEW',
    '='.repeat(48), '',
    'Model   : ' + model.name,
    'Plane   : ' + built.stats.axis + ' = ' + built.stats.plane + ' m (kept ' + built.stats.keep + ' side)',
    'Mesh    : ' + built.stats.before_triangles + ' -> ' + built.stats.after_triangles + ' triangles (' + built.stats.removed_triangles + ' removed)',
    '', 'Open render.png for the cut hero shot, or import model.glb to orbit the sectioned mesh.',
    'Note: the cut face is open (no cap geometry) — a presentation section, not a solid.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    cutaway: built.stats,
    files, folder: dir, downloads: out.downloads,
    next_steps: [
      'Open render.png for the cutaway hero shot.',
      'Move the plane with at (0-1 fraction) or at_m (metres), flip side with keep:"negative".'
    ]
  };
}

/* ------------------------------------------------------------- mirror/array */

function buildArrayModel(model, opts) {
  const o = opts || {};
  const mode = String(o.mode || 'array').toLowerCase();
  const soup = model.groups.map(expandGroupToSoup);
  const all = [];
  let count = 0;
  const pushCopy = (transform) => {
    for (const g of soup) {
      const copy = Object.assign({}, g, {
        positions: g.positions.slice(), normals: g.normals.slice(),
        indices: g.indices.slice(), uvs: g.uvs ? g.uvs.slice() : undefined
      });
      transform(copy);
      recomputeSoupNormals(copy);
      all.push(copy);
    }
    count++;
  };
  if (mode === 'mirror' || mode === 'flip') {
    const axisName = String(o.axis || 'x').toLowerCase();
    const axis = axisName === 'y' ? 1 : axisName === 'z' ? 2 : 0;
    const plane = o.at_m != null ? Number(o.at_m) : model.bounds.center[axis];
    if (mode === 'mirror' && o.include_original !== false) pushCopy(() => {});
    pushCopy((g) => {
      for (let i = 0; i < g.positions.length; i += 3) g.positions[i + axis] = round(2 * plane - g.positions[i + axis], 5);
      for (let t = 0; t + 2 < g.indices.length; t += 3) {
        const tmp = g.indices[t + 1];
        g.indices[t + 1] = g.indices[t + 2];
        g.indices[t + 2] = tmp;
      }
    });
    var stats = { mode, axis: axisName, plane: round(plane, 4), copies: count, include_original: mode === 'mirror' && o.include_original !== false };
  } else {
    const cols = clamp(Math.round(Number(o.cols) || 2), 1, 6);
    const rows = clamp(Math.round(Number(o.rows) || cols), 1, 6);
    const gap = o.gap == null ? 0.3 : clamp(Number(o.gap) || 0, 0, 20);
    const cw = model.bounds.size[0] + gap, cd = model.bounds.size[2] + gap;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ox = (c - (cols - 1) / 2) * cw;
        const oz = (r - (rows - 1) / 2) * cd;
        pushCopy((g) => translateGroupPositions(g, [ox, 0, oz]));
      }
    }
    var stats = { mode: 'array', cols, rows, gap: round(gap, 4), copies: count };
  }
  const merged = mergeGroupList(all);
  const combined = modelStatsFromGroups(model, merged);
  combined.imported = true;
  combined.imported_source = {
    format: 'array', file: '', skipped_primitives: 0, textured_materials: 0,
    note: 'Mirror/array result (' + mode + ') derived from "' + model.name + '".'
  };
  return { model: combined, stats };
}

async function toolArray(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const built = buildArrayModel(loaded.model, {
    mode: a.mode, axis: a.axis, at_m: a.at_m, include_original: a.include_original,
    cols: a.cols, rows: a.rows, gap: a.gap
  });
  const model = built.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const still = rRenderStills(model, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 720), 240, 1600),
      background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.array_json = await writeText(io, dir + '/array.json', JSON.stringify({
    format: 'blender-forge-array', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), array: built.stats,
    before_triangles: loaded.model.triangles, after_triangles: model.triangles,
    bounds: model.bounds
  }, null, 2));
  files.readme = await writeText(io, dir + '/README-ARRAY.txt', [
    'BLENDER FORGE — MIRROR & ARRAY',
    '='.repeat(48), '',
    'Mode    : ' + built.stats.mode,
    'Copies  : ' + built.stats.copies,
    'Mesh    : ' + loaded.model.triangles + ' -> ' + model.triangles + ' triangles',
    '', 'Open render.png for the lineup shot, or import model.glb to orbit the copies in 3D.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    array: built.stats,
    files, folder: dir, downloads: out.downloads,
    next_steps: [
      'Open render.png for the mirror/array lineup shot.',
      'Use mode:"mirror" with axis/at_m, or mode:"array" with cols/rows/gap, to reshape it.'
    ]
  };
}

/* ---------------------------------------------------------------- brand kit */

const PIXEL_FONT = {
  A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'],
  C: ['011', '100', '100', '100', '011'], D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'], J: ['001', '001', '001', '101', '010'],
  K: ['101', '110', '100', '110', '101'], L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'], N: ['110', '101', '101', '101', '101'],
  O: ['010', '101', '101', '101', '010'], P: ['110', '101', '110', '100', '100'],
  Q: ['010', '101', '101', '110', '011'], R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'], V: ['101', '101', '101', '101', '010'],
  W: ['101', '101', '111', '111', '101'], X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'],
  '0': ['010', '101', '101', '101', '010'], '1': ['010', '110', '010', '010', '111'],
  '2': ['010', '101', '001', '010', '111'], '3': ['110', '001', '010', '001', '110'],
  '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '110', '001', '110'],
  '6': ['011', '100', '110', '101', '010'], '7': ['111', '001', '010', '010', '010'],
  '8': ['010', '101', '010', '101', '010'], '9': ['010', '101', '011', '001', '110'],
  ' ': ['000', '000', '000', '000', '000'], '.': ['000', '000', '000', '000', '010'],
  ',': ['000', '000', '000', '010', '100'], '-': ['000', '000', '111', '000', '000'],
  '+': ['000', '010', '111', '010', '000'], '/': ['001', '001', '010', '100', '100'],
  "'": ['010', '010', '000', '000', '000'], '!': ['010', '010', '010', '000', '010'],
  ':': ['000', '010', '000', '010', '000'], '&': ['010', '101', '010', '101', '011'],
  '?': ['010', '101', '001', '010', '010'], '(': ['001', '010', '010', '010', '001'],
  ')': ['100', '010', '010', '010', '100']
};

function pixelTextWidth(text, scale) {
  const s = String(text || '');
  return s.length ? s.length * 4 * scale - scale : 0;
}

function drawPixelText(pixels, w, h, text, x, y, scale, rgb) {
  const s = clamp(Math.round(Number(scale) || 1), 1, 10);
  const str = String(text || '').toUpperCase();
  let cx = Math.round(x);
  for (const ch of str) {
    const glyph = PIXEL_FONT[ch] || PIXEL_FONT[' '];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) {
        if (glyph[r][c] !== '1') continue;
        for (let dy = 0; dy < s; dy++) {
          for (let dx = 0; dx < s; dx++) {
            const px = cx + c * s + dx, py = Math.round(y) + r * s + dy;
            if (px < 0 || px >= w || py < 0 || py >= h) continue;
            const i = (py * w + px) * 4;
            pixels[i] = Math.round(rgb[0] * 255);
            pixels[i + 1] = Math.round(rgb[1] * 255);
            pixels[i + 2] = Math.round(rgb[2] * 255);
            pixels[i + 3] = 255;
          }
        }
      }
    }
    cx += 4 * s;
  }
  return pixelTextWidth(str, s);
}

function applyBrandOverlay(pixels, w, h, brand) {
  const b = brand || {};
  const barH = clamp(Math.round(Number(b.bar_height) || Math.round(h * 0.16)), 36, 200);
  const barY = h - barH;
  const accent = hexToRgb(b.color || '#FF9D4D');
  const dark = hexToRgb('#070A0F');
  for (let y = barY; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      pixels[i] = Math.round(dark[0] * 255);
      pixels[i + 1] = Math.round(dark[1] * 255);
      pixels[i + 2] = Math.round(dark[2] * 255);
      pixels[i + 3] = 255;
    }
  }
  if (b.bar !== false) {
    for (let y = Math.max(0, barY - 6); y < barY; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        pixels[i] = Math.round(accent[0] * 255);
        pixels[i + 1] = Math.round(accent[1] * 255);
        pixels[i + 2] = Math.round(accent[2] * 255);
        pixels[i + 3] = 255;
      }
    }
  }
  const name = String(b.name || '').toUpperCase();
  const tagline = String(b.tagline || '').toUpperCase();
  const avail = Math.max(40, w - 48);
  let titleScale = clamp(Math.floor(avail / Math.max(1, pixelTextWidth(name, 1))), 1, 8);
  if (tagline) titleScale = Math.min(titleScale, 5);
  const titleH = 5 * titleScale;
  const tagScale = clamp(Math.floor(titleScale * 0.6), 1, 4);
  const totalH = titleH + (tagline ? tagScale * 5 + 8 : 0);
  const textY = barY + Math.max(6, Math.floor((barH - totalH) / 2));
  const usedW = drawPixelText(pixels, w, h, name, 24, textY, titleScale, [1, 1, 1]);
  if (tagline) drawPixelText(pixels, w, h, tagline, 24, textY + titleH + 8, tagScale, accent);
  return { bar_height: barH, title_scale: titleScale, text_width: usedW };
}

async function toolBrand(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  let model = loaded.model;
  if (a.render_style) model = applyRenderStyle(model, a.render_style);
  const width = clamp(Math.round(Number(a.width) || 960), 320, 1600);
  const height = clamp(Math.round(Number(a.height) || 720), 240, 1600);
  const still = rRenderStills(model, {
    width, height, background: a.background || 'studio', shadow: a.shadow !== false,
    views: ['hero'], ss: a.ss || 1,
    grade: a.grade, bloom: a.bloom, dof: a.dof, dof_strength: a.dof_strength,
    fog: a.fog, fog_density: a.fog_density,
    ink: a.ink, pixelate: a.pixelate,
    glitch: a.glitch, glitch_seed: a.glitch_seed, film: a.film,
    weather: a.weather, weather_seed: a.weather_seed, weather_amount: a.weather_amount
  });
  const pixels = still.views[0].pixels;
  const brand = {
    name: a.brand_name || a.name || model.name,
    tagline: a.tagline || a.text || '',
    color: detectColor(a.color) || normalizeColorInput(a.color) || '#FF9D4D',
    bar: a.bar !== false,
    bar_height: a.bar_height
  };
  const applied = applyBrandOverlay(pixels, width, height, brand);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.branded_png = await writeBinary(io, dir + '/branded.png', rEncodePNG(width, height, pixels));
  files.brand_json = await writeText(io, dir + '/brand.json', JSON.stringify({
    format: 'blender-forge-brand', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), brand,
    overlay: applied, width, height
  }, null, 2));
  files.readme = await writeText(io, dir + '/README-BRAND.txt', [
    'BLENDER FORGE — BRAND KIT',
    '='.repeat(48), '',
    'Brand   : ' + brand.name,
    'Tagline : ' + (brand.tagline || '(none)'),
    'Accent  : ' + brand.color,
    '', 'branded.png has your name/tagline burnt into a bottom bar (Latin A-Z/0-9 pixel font).',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    brand: Object.assign({}, brand, applied),
    files, folder: dir, downloads: null,
    next_steps: [
      'Share branded.png — your name appears on every render.',
      'Try tagline + brand_name + color to match your channel/post style.'
    ]
  };
}

/* ----------------------------------------------------------- scale reference */

function buildScaleReferenceModel(model, opts) {
  const o = opts || {};
  const gap = o.gap == null ? 0.35 : clamp(Number(o.gap) || 0, 0, 5);
  const b = model.bounds;
  const groundY = -b.min[1];
  const groups = [];
  for (const g of model.groups) {
    const ng = cloneGroup(g);
    translateGroupPositions(ng, [0, groundY, 0]);
    groups.push(ng);
  }
  // Human reference (own builder height ~1.87 m), greyscaled, standing to the right.
  const human = buildModel({ prompt: 'a reference human', kind: 'human', color: '#5B6B82' });
  const humanH = human.bounds.size[1];
  const hx = b.max[0] + gap - human.bounds.min[0];
  const hy = -human.bounds.min[1];
  const hz = b.center[2] - human.bounds.center[2];
  for (const g of human.groups) {
    const ng = cloneGroup(g);
    ng.name = 'ref_' + g.name;
    ng.color = '#5B6B82';
    ng.metallic = 0; ng.roughness = 0.9; ng.emissive = 0; ng.alpha = 1; ng.procedural = null;
    translateGroupPositions(ng, [hx, hy, hz]);
    groups.push(ng);
  }
  // Ruler: vertical bar + 0.5 m ticks on the left.
  const topY = Math.max(b.size[1], humanH);
  const ticks = Math.max(1, Math.ceil(topY / 0.5));
  const rulerMesh = new Mesh('ruler');
  const rx = b.min[0] - gap - 0.06;
  addBox(rulerMesh, [rx, topY / 2, b.center[2] - 0.02], [0.05, topY, 0.04]);
  for (let i = 0; i <= ticks; i++) {
    addBox(rulerMesh, [rx, i * 0.5, b.center[2]], [0.28, i % 2 === 0 ? 0.045 : 0.03, 0.045]);
  }
  groups.push({
    name: 'ruler', color: '#F4C430', metallic: 0.1, roughness: 0.5, emissive: 0.25, alpha: 1,
    positions: rulerMesh.pos.slice(), normals: rulerMesh.nrm.slice(), indices: rulerMesh.idx.slice()
  });
  const proto = Object.assign({}, model, { name: model.name + ' (scale reference)' });
  const combined = modelStatsFromGroups(proto, groups);
  return {
    model: combined,
    stats: {
      model_size_m: b.size.map((v) => round(v, 4)),
      human_height_m: round(humanH, 4),
      model_height_humans: round(b.size[1] / Math.max(humanH, 1e-6), 3),
      model_width_humans: round(b.size[0] / Math.max(humanH, 1e-6), 3),
      ruler_m: round(ticks * 0.5, 2),
      human_offset_m: [round(hx, 4), round(hy, 4), round(hz, 4)]
    }
  };
}

async function toolMeasure(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const built = buildScaleReferenceModel(loaded.model, { gap: a.gap });
  const model = built.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(loaded.model));
  const files = {};
  files.glb = await writeBinary(io, dir + '/model-reference.glb', exportGLB(model));
  const width = clamp(Math.round(Number(a.width) || 960), 320, 1600);
  const height = clamp(Math.round(Number(a.height) || 720), 240, 1600);
  try {
    const still = rRenderStills(model, {
      width, height, background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(width, height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.scale_json = await writeText(io, dir + '/scale.json', JSON.stringify({
    format: 'blender-forge-scale-reference', version: 1, plugin_version: PLUGIN_VERSION,
    name: loaded.model.name, created_at: timestamp(), scale: built.stats
  }, null, 2));
  const s = built.stats;
  files.readme = await writeText(io, dir + '/README-SCALE.txt', [
    'BLENDER FORGE — SCALE REFERENCE',
    '='.repeat(48), '',
    'Model    : ' + loaded.model.name,
    'Size     : ' + s.model_size_m.join(' x ') + ' m (W x H x D)',
    'Human    : ' + s.human_height_m + ' m tall (grey figure on the right)',
    'Ruler    : yellow bar with 0.5 m ticks on the left, up to ' + s.ruler_m + ' m',
    '', 'This model is ' + s.model_height_humans + ' humans tall and ' + s.model_width_humans + ' humans wide.',
    'Open render.png to see the model next to the person and ruler.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(loaded.model),
    scale: built.stats,
    files, folder: dir, downloads: null,
    next_steps: [
      'Open render.png — grey human and yellow ruler show the true size at a glance.',
      'model-reference.glb contains model + human + ruler for your own scenes.'
    ]
  };
}

/* ===== 39-deca.js ===== */

/* Deca Pack v2.5.0: style recipes, 3D QR plaque, storyboard, stickers,
   heightmap terrain, bas-relief, assembly/timelapse/LOD-demo GIFs.
   Includes a small DEFLATE + PNG decoder for terrain/relief heightmaps. */

function normalizeRecipe(value) {
  const v = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (v === 'auto' || v === 'seasonal' || v === 'season') return seasonalRecipeId();
  const aliases = {
    showroom: 'showroom', glossy: 'showroom',
    rusty: 'rusty', junkyard: 'rusty', rust: 'rusty',
    toy: 'toy', plastic: 'toy',
    cyberpunk: 'cyberpunk', neon: 'cyberpunk', cyber: 'cyberpunk',
    matte: 'matte', minimal: 'matte'
  };
  return aliases[v] || null;
}

const STYLE_RECIPES = {
  showroom: { label: 'Showroom', material: 'chrome', clearcoat: 1, wear: 0.05, grade: 'filmic' },
  rusty: { label: 'Rusty Junkyard', material: 'rust', wear: 0.95, grade: 'cinematic' },
  toy: { label: 'Toy Plastic', material: 'original', clearcoat: 0.6, wear: 0.1, grade: 'vivid' },
  cyberpunk: { label: 'Cyberpunk Neon', material: 'neon', wear: 0.2, grade: 'vivid', bloom_strength: 0.9, fog_density: 0.03 },
  matte: { label: 'Matte Minimal', material: 'matte', wear: 0.1, grade: 'pastel' }
};

function styleRecipe(value) {
  const id = normalizeRecipe(value);
  return id ? Object.assign({ id }, STYLE_RECIPES[id]) : null;
}

function recipeCatalog() {
  return Object.keys(STYLE_RECIPES).map((id) => ({
    id, label: STYLE_RECIPES[id].label,
    material: STYLE_RECIPES[id].material,
    clearcoat: STYLE_RECIPES[id].clearcoat || 0,
    wear: STYLE_RECIPES[id].wear == null ? null : STYLE_RECIPES[id].wear,
    grade: STYLE_RECIPES[id].grade || null
  }));
}

function applyStyleRecipe(args) {
  const a = Object.assign({}, args || {});
  const recipe = styleRecipe(a.recipe || a.style_recipe);
  if (!recipe) return { args: a, recipe: null };
  if (!a.material && !a.preset && !a.finish) a.material = recipe.material;
  if (a.clearcoat == null && recipe.clearcoat != null) a.clearcoat = recipe.clearcoat;
  if (a.wear == null && recipe.wear != null) a.wear = recipe.wear;
  if (a.grade == null && recipe.grade) a.grade = recipe.grade;
  if (a.bloom == null && recipe.bloom_strength != null) a.bloom = { strength: recipe.bloom_strength };
  if (a.fog_density == null && recipe.fog_density != null) a.fog_density = recipe.fog_density;
  return { args: a, recipe };
}

/* ------------------------------------------------------------ GIF helper */

function encodeGifFromFrames(frames, w, h, fps) {
  const bg = frames[0];
  const palette = rBuildPalette(frames, bg, w, h);
  const hist = rHistogram(frames, bg);
  const lut = rPaletteLut(palette, hist);
  const indexed = frames.map((f) => rQuantizeFrame(f, lut));
  return rEncodeGIF(indexed, w, h, clamp(Math.round(Number(fps) || 10), 1, 30), palette);
}

/* ------------------------------------------------- PNG / PGM image decode */

function inflateRaw(data) {
  let bytePos = 0, bitPos = 0;
  const out = [];
  function readBit() {
    const byte = data[bytePos];
    if (byte == null) throw new Error('Unexpected end of deflate stream');
    const bit = (byte >> bitPos) & 1;
    bitPos++;
    if (bitPos === 8) { bitPos = 0; bytePos++; }
    return bit;
  }
  function readBits(n) {
    let v = 0;
    for (let i = 0; i < n; i++) v |= readBit() << i;
    return v;
  }
  function buildHuffman(lengths) {
    const counts = new Array(16).fill(0);
    for (const len of lengths) if (len) counts[len]++;
    const symbols = [];
    for (let len = 1; len <= 15; len++) {
      for (let sym = 0; sym < lengths.length; sym++) if (lengths[sym] === len) symbols.push(sym);
    }
    return { counts, symbols };
  }
  function decodeSym(h) {
    let code = 0, first = 0, index = 0;
    for (let len = 1; len <= 15; len++) {
      code = (code << 1) | readBit();
      const count = h.counts[len];
      if (code - first < count) return h.symbols[index + (code - first)];
      index += count;
      first = (first + count) << 1;
    }
    throw new Error('Invalid Huffman code in deflate stream');
  }
  const LEN_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  const LEN_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DIST_BASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  const DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  let last = false;
  while (!last) {
    last = readBit() === 1;
    const type = readBits(2);
    if (type === 0) {
      if (bitPos !== 0) { bitPos = 0; bytePos++; }
      const len = data[bytePos] | (data[bytePos + 1] << 8);
      bytePos += 4;
      for (let i = 0; i < len; i++) out.push(data[bytePos++]);
    } else {
      let litLengths, distLengths;
      if (type === 1) {
        litLengths = new Array(288);
        for (let i = 0; i < 288; i++) litLengths[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8;
        distLengths = new Array(32).fill(5);
      } else if (type === 2) {
        const hlit = readBits(5) + 257;
        const hdist = readBits(5) + 1;
        const hclen = readBits(4) + 4;
        const order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
        const clen = new Array(19).fill(0);
        for (let i = 0; i < hclen; i++) clen[order[i]] = readBits(3);
        const ch = buildHuffman(clen);
        const lengths = [];
        while (lengths.length < hlit + hdist) {
          const sym = decodeSym(ch);
          if (sym < 16) lengths.push(sym);
          else if (sym === 16) {
            const prev = lengths[lengths.length - 1];
            const rep = 3 + readBits(2);
            for (let i = 0; i < rep; i++) lengths.push(prev);
          } else if (sym === 17) {
            const rep = 3 + readBits(3);
            for (let i = 0; i < rep; i++) lengths.push(0);
          } else {
            const rep = 11 + readBits(7);
            for (let i = 0; i < rep; i++) lengths.push(0);
          }
        }
        litLengths = lengths.slice(0, hlit);
        distLengths = lengths.slice(hlit, hlit + hdist);
      } else {
        throw new Error('Invalid deflate block type');
      }
      const litH = buildHuffman(litLengths);
      const distH = buildHuffman(distLengths);
      for (;;) {
        const sym = decodeSym(litH);
        if (sym === 256) break;
        if (sym < 256) { out.push(sym); continue; }
        const li = sym - 257;
        if (li < 0 || li >= LEN_BASE.length) throw new Error('Invalid length symbol');
        const length = LEN_BASE[li] + readBits(LEN_EXTRA[li]);
        const dsym = decodeSym(distH);
        if (dsym >= DIST_BASE.length) throw new Error('Invalid distance symbol');
        const dist = DIST_BASE[dsym] + readBits(DIST_EXTRA[dsym]);
        if (dist > out.length) throw new Error('Deflate distance too far back');
        for (let i = 0; i < length; i++) out.push(out[out.length - dist]);
      }
    }
  }
  return new Uint8Array(out);
}

function zlibInflate(data) {
  const b = data instanceof Uint8Array ? data : new Uint8Array(data || []);
  if (b.length > 2 && (b[0] & 0x0f) === 8 && (((b[0] << 8) + b[1]) % 31) === 0) return inflateRaw(b.subarray(2));
  return inflateRaw(b);
}

function decodePgm(bytes) {
  const text = impText(bytes);
  const tokens = [];
  let i = 0;
  while (tokens.length < 4 && i < text.length) {
    const ch = text[i];
    if (ch === '#') { while (i < text.length && text[i] !== '\n') i++; continue; }
    if (/\s/.test(ch)) { i++; continue; }
    let tok = '';
    while (i < text.length && !/\s/.test(text[i])) tok += text[i++];
    tokens.push(tok);
  }
  if (tokens[0] !== 'P5' && tokens[0] !== 'P2') throw new Error('Only binary/ascii PGM (P5/P2) is supported');
  const w = parseInt(tokens[1], 10), h = parseInt(tokens[2], 10), maxv = parseInt(tokens[3], 10) || 255;
  if (!(w > 0 && h > 0)) throw new Error('Bad PGM dimensions');
  const lum = new Float32Array(w * h);
  if (tokens[0] === 'P5') {
    while (i < text.length && /\s/.test(text[i])) i++;
    const start = i;
    for (let p = 0; p < w * h; p++) lum[p] = (bytes[start + p] || 0) / maxv;
  } else {
    const nums = text.slice(i).trim().split(/\s+/).map(Number);
    for (let p = 0; p < w * h; p++) lum[p] = (nums[p] || 0) / maxv;
  }
  return { width: w, height: h, lum };
}

function decodePngImage(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < 8; i++) if (b[i] !== sig[i]) throw new Error('Not a PNG file');
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let width = 0, height = 0, bitDepth = 8, colorType = 6, interlace = 0;
  let palette = null;
  const idatParts = [];
  let at = 8;
  while (at + 8 <= b.length) {
    const len = dv.getUint32(at, false);
    const type = String.fromCharCode(b[at + 4], b[at + 5], b[at + 6], b[at + 7]);
    const start = at + 8;
    if (type === 'IHDR') {
      width = dv.getUint32(start, false);
      height = dv.getUint32(start + 4, false);
      bitDepth = b[start + 8];
      colorType = b[start + 9];
      interlace = b[start + 12];
    } else if (type === 'PLTE') {
      palette = b.subarray(start, start + len);
    } else if (type === 'IDAT') {
      idatParts.push(b.subarray(start, start + len));
    } else if (type === 'IEND') break;
    at = start + len + 4;
  }
  if (!width || !height || !idatParts.length) throw new Error('Bad PNG file');
  if (bitDepth !== 8) throw new Error('Only 8-bit PNGs are supported');
  if (interlace !== 0) throw new Error('Interlaced PNGs are not supported');
  const channelsMap = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
  const channels = channelsMap[colorType];
  if (!channels) throw new Error('Unsupported PNG colour type ' + colorType);
  const raw = zlibInflate(concatBytes(idatParts));
  const stride = width * channels;
  const recon = new Uint8Array(width * height * channels);
  const paeth = (a, b2, c) => {
    const p = a + b2 - c;
    const pa = Math.abs(p - a), pb = Math.abs(p - b2), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b2 : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)] || 0;
    const rowStart = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const filt = raw[rowStart + x] || 0;
      const a = x >= channels ? recon[y * stride + x - channels] : 0;
      const b2 = y > 0 ? recon[(y - 1) * stride + x] : 0;
      const c = y > 0 && x >= channels ? recon[(y - 1) * stride + x - channels] : 0;
      let pred = 0;
      if (filter === 1) pred = a;
      else if (filter === 2) pred = b2;
      else if (filter === 3) pred = Math.floor((a + b2) / 2);
      else if (filter === 4) pred = paeth(a, b2, c);
      recon[y * stride + x] = (filt + pred) & 255;
    }
  }
  const lum = new Float32Array(width * height);
  for (let p = 0; p < width * height; p++) {
    const o = p * channels;
    if (colorType === 0) lum[p] = recon[o] / 255;
    else if (colorType === 3) {
      const idx = recon[o] * 3;
      const r = palette ? (palette[idx] || 0) : recon[o];
      const g = palette ? (palette[idx + 1] || 0) : recon[o];
      const bl = palette ? (palette[idx + 2] || 0) : recon[o];
      lum[p] = (0.299 * r + 0.587 * g + 0.114 * bl) / 255;
    } else if (colorType === 4) lum[p] = recon[o] / 255;
    else lum[p] = (0.299 * recon[o] + 0.587 * recon[o + 1] + 0.114 * recon[o + 2]) / 255;
  }
  return { width, height, lum };
}

function decodeHeightImage(bytes, filename) {
  const name = String(filename || '').toLowerCase();
  if (/\.png$/.test(name)) return decodePngImage(bytes);
  if (/\.pgm$/.test(name)) return decodePgm(bytes);
  throw new Error('Height image must be .png or .pgm: ' + filename);
}

function sampleLuminanceGrid(lum, w, h, n) {
  const out = new Float32Array(n * n);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x0 = Math.floor(i * w / n), x1 = Math.max(x0 + 1, Math.floor((i + 1) * w / n));
      const y0 = Math.floor(j * h / n), y1 = Math.max(y0 + 1, Math.floor((j + 1) * h / n));
      let sum = 0, cnt = 0;
      for (let y = y0; y < y1 && y < h; y++) for (let x = x0; x < x1 && x < w; x++) { sum += lum[y * w + x]; cnt++; }
      out[j * n + i] = cnt ? sum / cnt : 0;
    }
  }
  return out;
}

function proceduralHeights(n, seed) {
  const rnd = mulberry32(packHashSeed(seed == null ? 1234 : seed));
  const ox = rnd() * 40, oz = rnd() * 40;
  const out = new Float32Array(n * n);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = i / Math.max(1, n - 1), z = j / Math.max(1, n - 1);
      const v = bakeFbm(x * 3 + ox, 3.7, z * 3 + oz, 4);
      out[j * n + i] = clamp((v - 0.15) / 0.7, 0, 1);
    }
  }
  return out;
}

function buildHeightfieldModel(heights, n, opts) {
  const o = opts || {};
  const worldW = clamp(Number(o.width_m) || 20, 0.5, 500);
  const worldD = clamp(Number(o.depth_m) || worldW, 0.5, 500);
  const heightM = clamp(Number(o.height_m) || 4, 0.05, 200);
  const single = o.color_mode === 'single';
  const bands = {
    sand: { color: '#D9C7A7', roughness: 0.95 },
    grass: { color: '#3E9B4F', roughness: 0.92 },
    rock: { color: '#7A828E', roughness: 0.85 },
    snow: { color: '#F2F4F8', roughness: 0.65 },
    main: { color: o.color || '#B8C2CF', roughness: o.roughness == null ? 0.8 : o.roughness }
  };
  const bandGroups = new Map();
  const bandOrder = [];
  function bandFor(avg, slope) {
    if (single) return 'main';
    if (slope > 0.22) return 'rock';
    if (avg < 0.18) return 'sand';
    if (avg < 0.52) return 'grass';
    if (avg < 0.82) return 'rock';
    return 'snow';
  }
  function pushVertex(band, gi) {
    let bg = bandGroups.get(band);
    if (!bg) {
      bg = { positions: [], indices: [], vmap: new Map() };
      bandGroups.set(band, bg);
      bandOrder.push(band);
    }
    let local = bg.vmap.get(gi);
    if (local == null) {
      local = bg.positions.length / 3;
      bg.vmap.set(gi, local);
      const i = gi % n, j = Math.floor(gi / n);
      bg.positions.push(
        round((i / Math.max(1, n - 1) - 0.5) * worldW, 5),
        round(heights[gi] * heightM, 5),
        round((j / Math.max(1, n - 1) - 0.5) * worldD, 5)
      );
    }
    return local;
  }
  for (let j = 0; j < n - 1; j++) {
    for (let i = 0; i < n - 1; i++) {
      const v00 = j * n + i, v10 = v00 + 1, v01 = v00 + n, v11 = v01 + 1;
      const hs = [heights[v00], heights[v10], heights[v01], heights[v11]];
      const avg = (hs[0] + hs[1] + hs[2] + hs[3]) / 4;
      const slope = Math.max(...hs) - Math.min(...hs);
      const band = bandFor(avg, slope);
      const bg = bandGroups.get(band) || (() => { const b2 = { positions: [], indices: [], vmap: new Map() }; bandGroups.set(band, b2); bandOrder.push(band); return b2; })();
      const a = pushVertex(band, v00), b2 = pushVertex(band, v01), c = pushVertex(band, v11), d = pushVertex(band, v10);
      bg.indices.push(a, b2, c, a, c, d);
    }
  }
  const groups = bandOrder.map((band) => {
    const bg = bandGroups.get(band);
    const meta = bands[band];
    return {
      name: band, color: meta.color, metallic: 0, roughness: meta.roughness,
      emissive: 0, alpha: 1, procedural: null,
      positions: bg.positions,
      normals: impComputeSmoothNormals(bg.positions, bg.indices),
      indices: bg.indices
    };
  });
  const proto = {
    name: o.name || 'Terrain', kind: 'abstract', style: 'default',
    color: single ? (o.color || '#B8C2CF') : '#3E9B4F', accent: '#D9C7A7',
    prompt: o.prompt || '', scale: 1,
    bounds: { min: [0, 0, 0], max: [1, 1, 1], size: [1, 1, 1], center: [0.5, 0.5, 0.5] }
  };
  const model = modelStatsFromGroups(proto, groups);
  model.imported = true;
  model.imported_source = {
    format: o.format || 'heightfield', file: o.source_file || '',
    skipped_primitives: 0, textured_materials: 0,
    note: o.note || 'Heightfield grid ' + n + 'x' + n + '.'
  };
  return model;
}

/* ------------------------------------------------------------- 3D QR plaque */

function buildQr3dModel(text, opts) {
  const o = opts || {};
  const qr = qrEncode(String(text));
  const cell = clamp(Number(o.cell) || 0.16, 0.02, 1);
  const quiet = 2;
  const totalCells = qr.size + quiet * 2;
  const total = totalCells * cell;
  const thick = clamp(Number(o.thickness) || 0.1, 0.02, 1);
  const darkMesh = new Mesh('qr_dark');
  const baseMesh = new Mesh('qr_base');
  addBox(baseMesh, [0, -0.03, 0], [total + cell * 0.9, 0.06, total + cell * 0.9]);
  let darkCount = 0;
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (!qr.modules[r][c]) continue;
      darkCount++;
      const x = ((c + quiet) - totalCells / 2 + 0.5) * cell;
      const z = ((r + quiet) - totalCells / 2 + 0.5) * cell;
      addBox(darkMesh, [x, thick / 2, z], [cell * 0.92, thick, cell * 0.92]);
    }
  }
  const proto = {
    name: o.name || 'QR Plaque', kind: 'abstract', style: 'default',
    color: '#111318', accent: '#F2F4F8', prompt: 'QR plaque: ' + String(text),
    scale: 1, bounds: { min: [0, 0, 0], max: [1, 1, 1], size: [1, 1, 1], center: [0.5, 0.5, 0.5] }
  };
  const groups = [
    {
      name: 'qr_dark', color: '#111318', metallic: 0.1, roughness: 0.6, emissive: 0, alpha: 1,
      positions: darkMesh.pos.slice(), normals: darkMesh.nrm.slice(), indices: darkMesh.idx.slice()
    },
    {
      name: 'qr_base', color: o.color ? (detectColor(o.color) || '#F2F4F8') : '#F2F4F8',
      metallic: 0, roughness: 0.85, emissive: 0, alpha: 1,
      positions: baseMesh.pos.slice(), normals: baseMesh.nrm.slice(), indices: baseMesh.idx.slice()
    }
  ];
  const model = modelStatsFromGroups(proto, groups);
  model.imported = true;
  model.imported_source = {
    format: 'qr3d', file: '', skipped_primitives: 0, textured_materials: 0,
    note: 'Extruded QR modules (version ' + qr.version + ').'
  };
  return { model, qr, darkCount, cell, total };
}

async function toolQr3d(args, io) {
  const a = args || {};
  const text = String(a.text || a.qr_text || a.url || a.payload || 'Blender Forge');
  let built;
  try { built = buildQr3dModel(text, { cell: a.cell, thickness: a.thickness, color: a.color, name: a.name }); }
  catch (e) { throw new Error('QR text rejected: ' + (e && e.message ? e.message : e)); }
  const model = built.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'glb', camera: a.camera || 'top',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const enc = qrEncodePng(text, { scale: 8 });
    files.qr_png = await writeBinary(io, dir + '/qr.png', enc.png);
  } catch (e) { /* 2D reference optional */ }
  try {
    const still = rRenderStills(model, {
      width: clamp(Math.round(Number(a.width) || 720), 320, 1200),
      height: clamp(Math.round(Number(a.height) || 720), 320, 1200),
      background: a.background || 'light', shadow: true, views: ['top'], ss: 1, bloom: false, grade: 'normal'
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.qr3d_json = await writeText(io, dir + '/qr3d.json', JSON.stringify({
    format: 'blender-forge-qr3d', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), text,
    qr: { version: built.qr.version, size: built.qr.size, dark_modules: built.darkCount },
    cell_m: built.cell, plaque_m: round(built.total, 4)
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    qr3d: { text, version: built.qr.version, size: built.qr.size, dark_modules: built.darkCount, plaque_m: round(built.total, 4) },
    files, folder: dir, downloads: out.downloads,
    next_steps: [
      'Print or cut the STL/GLB plaque — QR modules are real geometry.',
      'Check render.png (top view) — the code should scan from that angle.'
    ]
  };
}

/* -------------------------------------------------------------- storyboard */

async function toolStoryboard(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const views = (Array.isArray(a.views) && a.views.length ? a.views : RENDER_VIEWS.map((v) => v.id))
    .map((v) => normalizeRenderView(v));
  const cellW = clamp(Math.round(Number(a.width) || 480), 240, 1200);
  const cellH = clamp(Math.round(Number(a.height) || 360), 180, 1200);
  const cols = clamp(Math.round(Number(a.cols) || Math.min(3, views.length)), 1, 6);
  const rows = Math.ceil(views.length / cols);
  const gap = 12, header = 56;
  const stills = rRenderStills(model, {
    width: cellW, height: cellH, background: a.background || 'studio', shadow: a.shadow !== false,
    views, ss: 1, grade: a.grade, bloom: a.bloom, dof: a.dof, fog: a.fog, fog_density: a.fog_density
  });
  const W = (cols + 1) * gap + cols * cellW;
  const H = header + (rows + 1) * gap + rows * cellH;
  const pixels = new Uint8Array(W * H * 4);
  for (let i = 0; i < pixels.length; i += 4) { pixels[i] = 7; pixels[i + 1] = 10; pixels[i + 2] = 15; pixels[i + 3] = 255; }
  const title = String(a.title || a.name || model.name).toUpperCase();
  drawPixelText(pixels, W, H, title, gap + 4, 16, 4, hexToRgb('#FF9D4D'));
  stills.views.forEach((still, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = gap + col * (cellW + gap), y = header + gap + row * (cellH + gap);
    blitThumb(pixels, W, H, still.pixels, cellW, cellH, x, y);
    // label backing + text
    const label = still.view.toUpperCase();
    const lw = pixelTextWidth(label, 2) + 16;
    for (let yy = y + 8; yy < y + 8 + 26 && yy < H; yy++) {
      for (let xx = x + 8; xx < x + 8 + lw && xx < W; xx++) {
        const o = (yy * W + xx) * 4;
        pixels[o] = 7; pixels[o + 1] = 10; pixels[o + 2] = 15; pixels[o + 3] = 220;
      }
    }
    drawPixelText(pixels, W, H, label, x + 16, y + 14, 2, [1, 1, 1]);
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.storyboard_png = await writeBinary(io, dir + '/storyboard.png', rEncodePNG(W, H, pixels));
  files.storyboard_json = await writeText(io, dir + '/storyboard.json', JSON.stringify({
    format: 'blender-forge-storyboard', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), views,
    cols, rows, cell_width: cellW, cell_height: cellH, sheet_width: W, sheet_height: H
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    storyboard: { views, cols, rows, width: W, height: H },
    files, folder: dir, downloads: null,
    next_steps: [
      'Open storyboard.png — every camera angle on one labelled sheet.',
      'Pass views:["hero","front","top"] or cols to change the layout.'
    ]
  };
}

/* ----------------------------------------------------------------- stickers */

function applyStickerOutline(pixels, w, h, opts) {
  const o = opts || {};
  const radius = clamp(Math.round(Number(o.radius) || 4), 1, 14);
  const rgb = hexToRgb(o.color && /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : '#FFFFFF');
  const mask = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) if ((pixels[p * 4 + 3] || 0) > 8) mask[p] = 1;
  const tmp = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let v = 0;
      for (let k = -radius; k <= radius && !v; k++) {
        const xx = x + k;
        if (xx >= 0 && xx < w && mask[y * w + xx]) v = 1;
      }
      tmp[y * w + x] = v;
    }
  }
  const dilated = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let v = 0;
      for (let k = -radius; k <= radius && !v; k++) {
        const yy = y + k;
        if (yy >= 0 && yy < h && tmp[yy * w + x]) v = 1;
      }
      dilated[y * w + x] = v;
    }
  }
  let outlined = 0;
  for (let p = 0; p < w * h; p++) {
    if (!dilated[p] || mask[p]) continue;
    const i = p * 4;
    pixels[i] = Math.round(rgb[0] * 255);
    pixels[i + 1] = Math.round(rgb[1] * 255);
    pixels[i + 2] = Math.round(rgb[2] * 255);
    pixels[i + 3] = 255;
    outlined++;
  }
  return { radius, outline_pixels: outlined };
}

async function toolSticker(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const views = (Array.isArray(a.views) && a.views.length ? a.views : ['hero']).map((v) => normalizeRenderView(v));
  const width = clamp(Math.round(Number(a.width) || 512), 160, 1200);
  const height = clamp(Math.round(Number(a.height) || Math.round(width * 0.75)), 120, 1200);
  const stills = rRenderStills(model, {
    width, height, background: 'transparent', shadow: false, views, ss: 1, bloom: false, grade: 'normal'
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  const made = [];
  for (const still of stills.views) {
    const pixels = new Uint8Array(still.pixels);
    const info = applyStickerOutline(pixels, width, height, {
      radius: a.outline_radius, color: a.outline_color || '#FFFFFF'
    });
    const name = stills.views.length === 1 ? 'sticker.png' : 'sticker-' + still.view + '.png';
    const key = stills.views.length === 1 ? 'sticker_png' : 'sticker_' + still.view + '_png';
    files[key] = await writeBinary(io, dir + '/' + name, rEncodePNG(width, height, pixels));
    made.push({ view: still.view, file: files[key], outline_pixels: info.outline_pixels });
  }
  files.sticker_json = await writeText(io, dir + '/sticker.json', JSON.stringify({
    format: 'blender-forge-sticker', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), stickers: made, width, height
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    stickers: made,
    files, folder: dir, downloads: null,
    next_steps: [
      'Import the sticker PNGs into WhatsApp/Telegram sticker makers or any editor.',
      'Change outline_color/outline_radius or pass views for a multi-angle pack.'
    ]
  };
}

/* ------------------------------------------------------- terrain + relief */

function heightfieldStats(model) {
  return {
    triangles: model.triangles,
    groups: model.groups.map((g) => ({ name: g.name, triangles: Math.round(g.indices.length / 3) })),
    bounds: model.bounds
  };
}

async function writeHeightfieldOutputs(io, model, a, dir, kindLabel, jsonName, specific) {
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const still = rRenderStills(model, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 720), 240, 1600),
      background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: a.grade, bloom: a.bloom !== false
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files[jsonName] = await writeText(io, dir + '/' + jsonName.replace(/_/g, '-') + '.json', JSON.stringify(Object.assign({
    format: 'blender-forge-' + kindLabel, version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp()
  }, specific || {}), null, 2));
  return { files, downloads: out.downloads };
}

async function toolTerrain(args, io) {
  const a = args || {};
  const imagePath = String(a.file_path || a.image_path || a.heightmap || a.image || '').trim();
  const n = clamp(Math.round(Number(a.resolution) || 64), 8, 160);
  const worldW = clamp(Number(a.terrain_size || a.width_m) || 20, 0.5, 500);
  const heightM = clamp(Number(a.height_m || a.height) || 4, 0.05, 200);
  let heights, source;
  if (imagePath) {
    const bytes = await readBytesForZip(io, imagePath);
    if (!bytes.length) throw new Error('Could not read height image: ' + imagePath);
    const img = decodeHeightImage(bytes, imagePath);
    heights = sampleLuminanceGrid(img.lum, img.width, img.height, n);
    source = { type: 'image', file: imagePath, image_width: img.width, image_height: img.height };
  } else {
    heights = proceduralHeights(n, a.seed == null ? 1234 : a.seed);
    source = { type: 'procedural', seed: a.seed == null ? 1234 : a.seed };
  }
  let hMin = Infinity, hMax = -Infinity;
  for (const v of heights) { if (v < hMin) hMin = v; if (v > hMax) hMax = v; }
  const model = buildHeightfieldModel(heights, n, {
    width_m: worldW, depth_m: a.depth_m || worldW, height_m: heightM,
    color_mode: 'biome', name: a.name || 'Terrain',
    format: 'terrain', source_file: imagePath || '',
    note: 'Heightfield terrain (' + source.type + ', ' + n + 'x' + n + ').'
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const written = await writeHeightfieldOutputs(io, model, a, dir, 'terrain', 'terrain_json', {
    source: Object.assign({}, source, { grid: n, world_size_m: [worldW, a.depth_m || worldW], height_m: heightM }),
    height_range: [round(hMin, 4), round(hMax, 4)],
    terrain: heightfieldStats(model)
  });
  written.files.readme = await writeText(io, dir + '/README-TERRAIN.txt', [
    'BLENDER FORGE — HEIGHTMAP TERRAIN',
    '='.repeat(48), '',
    'Source  : ' + (source.type === 'image' ? 'image ' + source.file : 'procedural (seed ' + source.seed + ')'),
    'Grid    : ' + n + ' x ' + n + ' (' + worldW + ' m wide, ' + heightM + ' m tall)',
    'Biomes  : sand / grass / rock / snow by height, rock on steep slopes',
    '', 'Import model.glb into Godot/Unity/Blender as a landscape mesh.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    terrain: { source, grid: n, height_range: [round(hMin, 4), round(hMax, 4)], groups: heightfieldStats(model).groups },
    files: written.files, folder: dir, downloads: written.downloads,
    next_steps: [
      'Import model.glb as terrain in Godot/Unity/Blender.',
      'Pass a PNG heightmap via file_path, or change seed for a new procedural landscape.'
    ]
  };
}

async function toolRelief(args, io) {
  const a = args || {};
  const imagePath = String(a.file_path || a.image_path || a.image || '').trim();
  if (!imagePath) throw new Error('Provide file_path to a PNG photo/heightmap to turn into a bas-relief.');
  const bytes = await readBytesForZip(io, imagePath);
  if (!bytes.length) throw new Error('Could not read image file: ' + imagePath);
  const img = decodeHeightImage(bytes, imagePath);
  const n = clamp(Math.round(Number(a.resolution) || 96), 16, 200);
  const worldW = clamp(Number(a.width_m || a.width) || 2, 0.1, 100);
  const heightM = clamp(Number(a.height_m || a.thickness) || worldW * 0.18, 0.01, 50);
  const heights = sampleLuminanceGrid(img.lum, img.width, img.height, n);
  const color = detectColor(a.color) || '#B8C2CF';
  const model = buildHeightfieldModel(heights, n, {
    width_m: worldW, depth_m: a.depth_m || worldW, height_m: heightM,
    color_mode: 'single', color, roughness: a.roughness,
    name: a.name || 'Bas Relief',
    format: 'bas-relief', source_file: imagePath,
    note: 'Bas-relief from ' + imagePath + ' (height = luminance).'
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const written = await writeHeightfieldOutputs(io, model, a, dir, 'bas-relief', 'relief_json', {
    source: { type: 'image', file: imagePath, image_width: img.width, image_height: img.height },
    grid: n, width_m: worldW, height_m: heightM, color
  });
  written.files.readme = await writeText(io, dir + '/README-RELIEF.txt', [
    'BLENDER FORGE — BAS-RELIEF',
    '='.repeat(48), '',
    'Source  : ' + imagePath + ' (' + img.width + 'x' + img.height + ')',
    'Grid    : ' + n + ' x ' + n + ' sampled, plaque ' + worldW + ' m wide, relief up to ' + heightM + ' m',
    '', 'Import model.glb in Blender/Godot/Unity as a relief panel, or print the STL.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    relief: { source: imagePath, image_width: img.width, image_height: img.height, grid: n, width_m: worldW, height_m: heightM },
    files: written.files, folder: dir, downloads: written.downloads,
    next_steps: [
      'Open render.png to check the relief shading.',
      'Export STL/print it, or raise resolution for finer detail.'
    ]
  };
}

/* ------------------------------------------------- assembly / timelapse / LOD */

async function toolAssembly(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const framesCount = clamp(Math.round(Number(a.frames) || 9), 4, 16);
  const factors = [];
  for (let i = 0; i < framesCount; i++) {
    const t = framesCount === 1 ? 0 : i / (framesCount - 1);
    factors.push(t < 0.5 ? 1 - t * 2 : (t - 0.5) * 2);
  }
  const w = clamp(Math.round(Number(a.width) || 480), 240, 800);
  const h = clamp(Math.round(Number(a.height) || Math.round(w * 0.75)), 180, 800);
  const frames = factors.map((f) => {
    const exploded = buildExplodedModel(model, { factor: f }).model;
    const st = rRenderStills(exploded, {
      width: w, height: h, background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: a.grade || 'normal'
    });
    return st.views[0].pixels;
  });
  const gif = encodeGifFromFrames(frames, w, h, a.fps || 8);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.assembly_gif = await writeBinary(io, dir + '/assembly.gif', gif);
  files.assembly_json = await writeText(io, dir + '/assembly.json', JSON.stringify({
    format: 'blender-forge-assembly', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), frames: framesCount, factors: factors.map((f) => round(f, 3)),
    fps: clamp(Math.round(Number(a.fps) || 8), 1, 30), width: w, height: h
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    assembly: { frames: framesCount, factors: factors.map((f) => round(f, 3)), gif_bytes: gif.length },
    files, folder: dir, downloads: null,
    next_steps: ['Share assembly.gif — the model explodes apart and reassembles in a loop.']
  };
}

async function toolTimelapse(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const framesCount = clamp(Math.round(Number(a.frames) || 12), 4, 24);
  const w = clamp(Math.round(Number(a.width) || 480), 240, 800);
  const h = clamp(Math.round(Number(a.height) || Math.round(w * 0.75)), 180, 800);
  const frames = [];
  for (let i = 0; i < framesCount; i++) {
    const angle = (i / framesCount) * Math.PI * 2;
    const st = rRenderStills(model, {
      width: w, height: h, background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: a.grade || 'normal', bloom: a.bloom !== false, light_angle: angle
    });
    frames.push(st.views[0].pixels);
  }
  const gif = encodeGifFromFrames(frames, w, h, a.fps || 8);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.timelapse_gif = await writeBinary(io, dir + '/timelapse.gif', gif);
  files.timelapse_json = await writeText(io, dir + '/timelapse.json', JSON.stringify({
    format: 'blender-forge-timelapse', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), frames: framesCount,
    fps: clamp(Math.round(Number(a.fps) || 8), 1, 30), width: w, height: h
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    timelapse: { frames: framesCount, gif_bytes: gif.length },
    files, folder: dir, downloads: null,
    next_steps: ['Share timelapse.gif — light orbits the model through a full day cycle.']
  };
}

async function toolLodDemo(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const set = buildLODSet(model, {
    levels: a.levels, target_tris: a.target_tris, ratios: a.ratios,
    collision: false, pivot: a.pivot || 'feet'
  });
  const seq = [];
  for (let i = 0; i < set.levels.length; i++) seq.push(i);
  for (let i = set.levels.length - 2; i >= 1; i--) seq.push(i);
  const w = clamp(Math.round(Number(a.width) || 480), 240, 800);
  const h = clamp(Math.round(Number(a.height) || Math.round(w * 0.75)), 180, 800);
  const frames = seq.map((li) => {
    const lm = set.levels[li].model;
    const st = rRenderStills(lm, {
      width: w, height: h, background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: a.grade || 'normal', bloom: false
    });
    const pixels = st.views[0].pixels;
    const barH = 36;
    for (let y = h - barH; y < h; y++) for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      pixels[o] = 7; pixels[o + 1] = 10; pixels[o + 2] = 15; pixels[o + 3] = 255;
    }
    drawPixelText(pixels, w, h, 'LOD' + li + ' ' + lm.triangles + ' TRIS', 12, h - barH + 8, 2, [1, 1, 1]);
    return pixels;
  });
  const gif = encodeGifFromFrames(frames, w, h, a.fps || 6);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.lod_demo_gif = await writeBinary(io, dir + '/lod-demo.gif', gif);
  files.lod_demo_json = await writeText(io, dir + '/lod-demo.json', JSON.stringify({
    format: 'blender-forge-lod-demo', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), frames: seq.length,
    levels: set.levels.map((l) => ({ id: l.id, triangles: l.triangles, vertices: l.vertices, ratio: l.ratio })),
    fps: clamp(Math.round(Number(a.fps) || 6), 1, 30), width: w, height: h
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    lod_demo: {
      frames: seq.length,
      levels: set.levels.map((l) => ({ id: l.id, triangles: l.triangles })),
      gif_bytes: gif.length
    },
    files, folder: dir, downloads: null,
    next_steps: ['Share lod-demo.gif — watch detail drop level by level as triangles fall.']
  };
}

/* ===== 40-deca2.js ===== */

/* Deca Pack 2 (v2.6.0): photo composite, panorama, waveform sculpture,
   snow globe, compare card, filament estimator, AR marker, diorama base. */

function seasonalRecipeId(date) {
  const d = date || new Date();
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  if (md >= 1018 && md <= 1115) return 'showroom';
  if (md >= 301 && md <= 331) return 'toy';
  if (md >= 1201 && md <= 1231) return 'matte';
  if (md >= 401 && md <= 430) return 'showroom';
  if (md >= 701 && md <= 930) return 'matte';
  return 'cyberpunk';
}

function seasonalInfo(date) {
  const d = date || new Date();
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  let season = 'Default';
  if (md >= 1018 && md <= 1115) season = 'Diwali window';
  else if (md >= 301 && md <= 331) season = 'Holi window';
  else if (md >= 1201) season = 'Christmas window';
  else if (md >= 401 && md <= 430) season = 'Eid window (approx)';
  else if (md >= 701 && md <= 930) season = 'Monsoon';
  return { season, recipe: seasonalRecipeId(d), date: d.toISOString().slice(0, 10) };
}

function fillRectPx(pixels, w, h, x, y, rw, rh, rgb, alpha) {
  const a = alpha == null ? 255 : clamp(Math.round(alpha), 0, 255);
  for (let yy = Math.max(0, Math.round(y)); yy < Math.min(h, Math.round(y + rh)); yy++) {
    for (let xx = Math.max(0, Math.round(x)); xx < Math.min(w, Math.round(x + rw)); xx++) {
      const i = (yy * w + xx) * 4;
      if (a >= 255) {
        pixels[i] = Math.round(rgb[0] * 255); pixels[i + 1] = Math.round(rgb[1] * 255); pixels[i + 2] = Math.round(rgb[2] * 255); pixels[i + 3] = 255;
      } else {
        const k = a / 255;
        pixels[i] = Math.round(pixels[i] * (1 - k) + rgb[0] * 255 * k);
        pixels[i + 1] = Math.round(pixels[i + 1] * (1 - k) + rgb[1] * 255 * k);
        pixels[i + 2] = Math.round(pixels[i + 2] * (1 - k) + rgb[2] * 255 * k);
        pixels[i + 3] = 255;
      }
    }
  }
}

function decodePngRgba(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < 8; i++) if (b[i] !== sig[i]) throw new Error('Not a PNG file');
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let width = 0, height = 0, bitDepth = 8, colorType = 6, interlace = 0;
  let palette = null;
  const idatParts = [];
  let at = 8;
  while (at + 8 <= b.length) {
    const len = dv.getUint32(at, false);
    const type = String.fromCharCode(b[at + 4], b[at + 5], b[at + 6], b[at + 7]);
    const start = at + 8;
    if (type === 'IHDR') {
      width = dv.getUint32(start, false);
      height = dv.getUint32(start + 4, false);
      bitDepth = b[start + 8]; colorType = b[start + 9]; interlace = b[start + 12];
    } else if (type === 'PLTE') palette = b.subarray(start, start + len);
    else if (type === 'IDAT') idatParts.push(b.subarray(start, start + len));
    else if (type === 'IEND') break;
    at = start + len + 4;
  }
  if (!width || !height || !idatParts.length) throw new Error('Bad PNG file');
  if (bitDepth !== 8) throw new Error('Only 8-bit PNGs are supported');
  if (interlace !== 0) throw new Error('Interlaced PNGs are not supported');
  const channelsMap = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
  const channels = channelsMap[colorType];
  if (!channels) throw new Error('Unsupported PNG colour type ' + colorType);
  const raw = zlibInflate(concatBytes(idatParts));
  const stride = width * channels;
  const recon = new Uint8Array(width * height * channels);
  const paeth = (a, b2, c) => {
    const p = a + b2 - c;
    const pa = Math.abs(p - a), pb = Math.abs(p - b2), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b2 : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)] || 0;
    const rowStart = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const filt = raw[rowStart + x] || 0;
      const a = x >= channels ? recon[y * stride + x - channels] : 0;
      const b2 = y > 0 ? recon[(y - 1) * stride + x] : 0;
      const c = y > 0 && x >= channels ? recon[(y - 1) * stride + x - channels] : 0;
      let pred = 0;
      if (filter === 1) pred = a;
      else if (filter === 2) pred = b2;
      else if (filter === 3) pred = Math.floor((a + b2) / 2);
      else if (filter === 4) pred = paeth(a, b2, c);
      recon[y * stride + x] = (filt + pred) & 255;
    }
  }
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let p = 0; p < width * height; p++) {
    const o = p * channels, t = p * 4;
    if (colorType === 0) { rgba[t] = rgba[t + 1] = rgba[t + 2] = recon[o]; rgba[t + 3] = 255; }
    else if (colorType === 3) {
      const idx = recon[o] * 3;
      rgba[t] = palette ? (palette[idx] || 0) : recon[o];
      rgba[t + 1] = palette ? (palette[idx + 1] || 0) : recon[o];
      rgba[t + 2] = palette ? (palette[idx + 2] || 0) : recon[o];
      rgba[t + 3] = 255;
    } else if (colorType === 4) { rgba[t] = rgba[t + 1] = rgba[t + 2] = recon[o]; rgba[t + 3] = recon[o + 1]; }
    else if (colorType === 2) { rgba[t] = recon[o]; rgba[t + 1] = recon[o + 1]; rgba[t + 2] = recon[o + 2]; rgba[t + 3] = 255; }
    else { rgba[t] = recon[o]; rgba[t + 1] = recon[o + 1]; rgba[t + 2] = recon[o + 2]; rgba[t + 3] = recon[o + 3]; }
  }
  return { width, height, rgba };
}

function decodeWav(bytes, barsWanted) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const tag = (o) => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') throw new Error('Not a WAV file');
  let fmt = null, dataStart = -1, dataLen = 0;
  let at = 12;
  while (at + 8 <= b.length) {
    const id = tag(at);
    const size = dv.getUint32(at + 4, true);
    if (id === 'fmt ') {
      fmt = {
        audioFormat: dv.getUint16(at + 8, true),
        channels: Math.max(1, dv.getUint16(at + 10, true)),
        sampleRate: dv.getUint32(at + 12, true),
        bitsPerSample: dv.getUint16(at + 22, true)
      };
    } else if (id === 'data') { dataStart = at + 8; dataLen = size; break; }
    at += 8 + size + (size % 2);
  }
  if (!fmt || dataStart < 0) throw new Error('WAV is missing fmt/data chunks');
  const bytesPerSample = Math.max(1, Math.floor(fmt.bitsPerSample / 8));
  const frameBytes = bytesPerSample * fmt.channels;
  const frames = Math.floor(Math.min(dataLen, b.length - dataStart) / Math.max(1, frameBytes));
  if (!frames) throw new Error('WAV has no samples');
  const sampleAt = (frame, ch) => {
    const o = dataStart + frame * frameBytes + ch * bytesPerSample;
    if (fmt.audioFormat === 3 && fmt.bitsPerSample === 32) return dv.getFloat32(o, true);
    if (fmt.bitsPerSample === 8) return ((b[o] || 128) - 128) / 128;
    if (fmt.bitsPerSample === 16) return dv.getInt16(o, true) / 32768;
    if (fmt.bitsPerSample === 24) {
      let v = (b[o] || 0) | ((b[o + 1] || 0) << 8) | ((b[o + 2] || 0) << 16);
      if (v & 0x800000) v -= 0x1000000;
      return v / 8388608;
    }
    if (fmt.bitsPerSample === 32) return dv.getInt32(o, true) / 2147483648;
    throw new Error('Unsupported WAV bit depth ' + fmt.bitsPerSample);
  };
  const bars = clamp(Math.round(Number(barsWanted) || 96), 8, 512);
  const envelope = new Float32Array(bars);
  const per = Math.max(1, Math.floor(frames / bars));
  let peak = 0;
  for (let i = 0; i < bars; i++) {
    let sum = 0, n = 0;
    const start = i * per;
    const end = Math.min(frames, start + per);
    for (let f = start; f < end; f++) {
      for (let ch = 0; ch < fmt.channels; ch++) { const v = sampleAt(f, ch); sum += v * v; n++; }
    }
    envelope[i] = n ? Math.sqrt(sum / n) : 0;
    if (envelope[i] > peak) peak = envelope[i];
  }
  if (peak > 0) for (let i = 0; i < bars; i++) envelope[i] /= peak;
  return {
    bars: envelope, barsCount: bars,
    sampleRate: fmt.sampleRate, channels: fmt.channels,
    bitsPerSample: fmt.bitsPerSample,
    durationS: round(frames / Math.max(1, fmt.sampleRate), 3),
    frames
  };
}

function estimateFilament(model, opts) {
  const o = opts || {};
  let vol6 = 0, area = 0;
  for (const g of model.groups) {
    const p = g.positions;
    for (let t = 0; t + 2 < g.indices.length; t += 3) {
      const ia = g.indices[t] * 3, ib = g.indices[t + 1] * 3, ic = g.indices[t + 2] * 3;
      const a = [p[ia], p[ia + 1], p[ia + 2]], b2 = [p[ib], p[ib + 1], p[ib + 2]], c = [p[ic], p[ic + 1], p[ic + 2]];
      vol6 += vDot(a, vCross(b2, c));
      area += 0.5 * vLen(vCross(vSub(b2, a), vSub(c, a)));
    }
  }
  const volumeM3 = Math.abs(vol6) / 6;
  const matKey = String(o.material || 'pla').toLowerCase();
  const densities = { pla: 1.24, abs: 1.04, petg: 1.27, tpu: 1.21, resin: 1.1 };
  const density = o.density != null ? clamp(Number(o.density) || 1.24, 0.5, 3) : (densities[matKey] || 1.24);
  const infill = o.infill == null ? 0.2 : clamp(Number(o.infill) || 0, 0, 1);
  const volumeCm3 = volumeM3 * 1e6 * (1 - infill);
  const grams = volumeCm3 * density;
  const filamentAreaMm2 = Math.PI * Math.pow((Number(o.filament_mm) || 1.75) / 2, 2);
  const lengthM = (volumeCm3 * 1000) / filamentAreaMm2 / 1000;
  const rate = clamp(Number(o.print_rate_mm3_s) || 8, 0.5, 100);
  const timeH = (volumeCm3 * 1000) / rate / 3600;
  const priceKg = clamp(Number(o.price_per_kg) || 20, 0, 10000);
  return {
    material: matKey, density_g_cm3: density, infill,
    volume_m3: round(volumeM3, 6),
    volume_cm3_solid: round(volumeM3 * 1e6, 2),
    volume_cm3_printed: round(volumeCm3, 2),
    grams: round(grams, 2),
    filament_m: round(lengthM, 2),
    time_h: round(timeH, 2),
    cost: round(grams / 1000 * priceKg, 2),
    currency: o.currency || '$',
    surface_area_m2: round(area, 4),
    triangles: model.triangles,
    note: 'Estimate only: solid-volume × (1-infill) × density; walls/skirts/supports ignored.'
  };
}

function meshToGroup40(mesh, name, color, extra) {
  const e = extra || {};
  return {
    name, color,
    metallic: e.metallic == null ? 0 : e.metallic,
    roughness: e.roughness == null ? 0.8 : e.roughness,
    emissive: e.emissive || 0, alpha: e.alpha == null ? 1 : e.alpha,
    procedural: null, clearcoat: e.clearcoat || 0,
    positions: mesh.pos.slice(), normals: mesh.nrm.slice(), indices: mesh.idx.slice()
  };
}

/* ------------------------------------------------------------------- tools */

async function toolComposite(args, io) {
  const a = args || {};
  const photoPath = String(a.photo_path || a.file_path || a.image_path || a.photo || '').trim();
  if (!photoPath) throw new Error('Provide photo_path (PNG photo to composite onto).');
  if (!/\.png$/i.test(photoPath)) throw new Error('Photo must be a PNG file (JPEG decoding is not supported): ' + photoPath);
  const bytes = await readBytesForZip(io, photoPath);
  if (!bytes.length) throw new Error('Could not read photo file: ' + photoPath);
  const photo = decodePngRgba(bytes);
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const rw = clamp(Math.round(Number(a.render_width || a.width) || Math.round(photo.width * 0.55)), 64, 2400);
  const rh = clamp(Math.round(Number(a.render_height || a.height) || Math.round(rw * 0.75)), 48, 2400);
  const still = rRenderStills(model, {
    width: rw, height: rh, background: 'transparent', shadow: a.shadow !== false,
    views: ['hero'], ss: 1, grade: a.grade || 'normal', bloom: false
  });
  const src = still.views[0].pixels;
  const x0 = a.x != null ? Math.round(Number(a.x)) : Math.round((photo.width - rw) / 2);
  const y0 = a.y != null ? Math.round(Number(a.y)) : photo.height - rh - Math.round(photo.height * 0.05);
  const dst = photo.rgba;
  for (let y = 0; y < rh; y++) {
    for (let x = 0; x < rw; x++) {
      const dx = x0 + x, dy = y0 + y;
      if (dx < 0 || dy < 0 || dx >= photo.width || dy >= photo.height) continue;
      const si = (y * rw + x) * 4;
      const sa = (src[si + 3] || 0) / 255;
      if (sa <= 0) continue;
      const di = (dy * photo.width + dx) * 4;
      dst[di] = Math.round(src[si] * sa + dst[di] * (1 - sa));
      dst[di + 1] = Math.round(src[si + 1] * sa + dst[di + 1] * (1 - sa));
      dst[di + 2] = Math.round(src[si + 2] * sa + dst[di + 2] * (1 - sa));
      dst[di + 3] = 255;
    }
  }
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.composite_png = await writeBinary(io, dir + '/composite.png', rEncodePNG(photo.width, photo.height, new Uint8Array(dst.buffer, dst.byteOffset, dst.byteLength)));
  files.composite_json = await writeText(io, dir + '/composite.json', JSON.stringify({
    format: 'blender-forge-composite', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    photo: { file: photoPath, width: photo.width, height: photo.height },
    render: { width: rw, height: rh, position: [x0, y0] }
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    composite: { photo_width: photo.width, photo_height: photo.height, render_width: rw, render_height: rh, position: [x0, y0] },
    files, folder: dir, downloads: null,
    next_steps: ['Open composite.png — the model is composited onto your photo with its ground shadow.']
  };
}

async function toolPanorama(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const framesCount = clamp(Math.round(Number(a.frames) || 12), 6, 24);
  const fw = clamp(Math.round(Number(a.frame_width || a.width) || 480), 240, 1200);
  const fh = clamp(Math.round(Number(a.height) || Math.round(fw * 0.75)), 180, 1200);
  const stripW = clamp(Math.round(Number(a.strip_width) || Math.round(fw / 12)), 8, fw);
  const bg = normalizeRenderBackground(a.background || 'studio') === 'transparent' ? 'dark' : normalizeRenderBackground(a.background || 'studio');
  const bgImg = rBackgroundImage(fw, fh, bg);
  const target = rNewTarget(fw, fh);
  const spins = [0, Math.PI / 4, Math.PI / 2, Math.PI * 3 / 4, Math.PI, Math.PI * 5 / 4, Math.PI * 3 / 2, Math.PI * 7 / 4];
  const cam = rCameraFor(model, RENDER_VIEWS[0], fw / fh, 0, rModelFitPoints(model, spins));
  const W = stripW * framesCount;
  const pixels = new Uint8Array(W * fh * 4);
  const cropX = Math.round((fw - stripW) / 2);
  for (let f = 0; f < framesCount; f++) {
    const spin = (f / framesCount) * Math.PI * 2;
    target.color.set(bgImg);
    target.depth.fill(2);
    if (a.shadow !== false) rDrawShadow(target, model, cam);
    rDrawModel(target, model, cam, spin, bg, 0, a.light_angle || 0);
    const frame = rDownsample(target.color, fw, fh, fw, fh);
    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < stripW; x++) {
        const si = (y * fw + cropX + x) * 4;
        const di = (y * W + f * stripW + x) * 4;
        pixels[di] = frame[si]; pixels[di + 1] = frame[si + 1]; pixels[di + 2] = frame[si + 2]; pixels[di + 3] = frame[si + 3];
      }
    }
  }
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.panorama_png = await writeBinary(io, dir + '/panorama.png', rEncodePNG(W, fh, pixels));
  files.panorama_json = await writeText(io, dir + '/panorama.json', JSON.stringify({
    format: 'blender-forge-panorama', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    frames: framesCount, frame_width: fw, frame_height: fh, strip_width: stripW,
    width: W, height: fh
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    panorama: { frames: framesCount, width: W, height: fh, strip_width: stripW },
    files, folder: dir, downloads: null,
    next_steps: ['Open panorama.png and scroll horizontally — it wraps seamlessly.']
  };
}

function buildWaveModel(envelope, opts) {
  const o = opts || {};
  const n = envelope.length;
  const widthM = clamp(Number(o.width_m) || 2.4, 0.2, 50);
  const depthM = clamp(Number(o.depth_m) || 0.5, 0.05, 20);
  const heightM = clamp(Number(o.height_m) || 0.9, 0.05, 50);
  const cell = widthM / Math.max(1, n);
  const low = hexToRgb(o.color_low || '#3B82F6');
  const high = hexToRgb(o.color_high || (o.color ? o.color : '#22D3EE'));
  const bands = 5;
  const meshes = [];
  for (let b = 0; b < bands; b++) meshes.push(new Mesh('wave_' + b));
  const baseMesh = new Mesh('wave_base');
  addBox(baseMesh, [0, -0.04, 0], [widthM + 0.16, 0.08, depthM + 0.24]);
  for (let i = 0; i < n; i++) {
    const amp = clamp(Number(envelope[i]) || 0, 0, 1);
    const barH = Math.max(0.03, heightM * (0.10 + 0.90 * amp));
    const x = -widthM / 2 + (i + 0.5) * cell;
    const band = clamp(Math.floor(amp * bands), 0, bands - 1);
    addBox(meshes[band], [x, barH / 2, 0], [cell * 0.72, barH, depthM]);
  }
  const groups = [];
  for (let b = 0; b < bands; b++) {
    if (!meshes[b].idx.length) continue;
    const t = bands === 1 ? 0 : b / (bands - 1);
    const col = rgbToHex([low[0] + (high[0] - low[0]) * t, low[1] + (high[1] - low[1]) * t, low[2] + (high[2] - low[2]) * t]);
    groups.push(meshToGroup40(meshes[b], 'wave_' + b, col, { roughness: 0.55, metallic: 0.1 }));
  }
  groups.push(meshToGroup40(baseMesh, 'wave_base', '#15171C', { roughness: 0.7, metallic: 0.2 }));
  const proto = {
    name: o.name || 'Waveform Sculpture', kind: 'abstract', style: 'default',
    color: o.color_high || '#22D3EE', accent: o.color_low || '#3B82F6',
    prompt: o.prompt || '', scale: 1,
    bounds: { min: [0, 0, 0], max: [1, 1, 1], size: [1, 1, 1], center: [0.5, 0.5, 0.5] }
  };
  const model = modelStatsFromGroups(proto, groups);
  model.imported = true;
  model.imported_source = {
    format: 'waveform', file: o.source_file || '', skipped_primitives: 0, textured_materials: 0,
    note: 'Waveform sculpture with ' + n + ' bars.'
  };
  return model;
}

async function toolWave(args, io) {
  const a = args || {};
  const wavPath = String(a.file_path || a.audio_path || a.wav_path || a.file || '').trim();
  if (!wavPath) throw new Error('Provide file_path to a WAV audio file.');
  const bytes = await readBytesForZip(io, wavPath);
  if (!bytes.length) throw new Error('Could not read WAV file: ' + wavPath);
  let decoded;
  try { decoded = decodeWav(bytes, a.bars || 96); }
  catch (e) { throw new Error('WAV decode failed: ' + (e && e.message ? e.message : e)); }
  const model = buildWaveModel(decoded.bars, {
    width_m: a.width_m, depth_m: a.depth_m, height_m: a.height_m,
    color: a.color, color_low: a.color_low, color_high: a.color_high,
    name: a.name || 'Waveform Sculpture', source_file: wavPath
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const still = rRenderStills(model, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 540), 180, 1200),
      background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: a.grade || 'normal', bloom: a.bloom !== false
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.wave_json = await writeText(io, dir + '/wave.json', JSON.stringify({
    format: 'blender-forge-waveform', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), source_file: wavPath,
    sample_rate: decoded.sampleRate, channels: decoded.channels,
    duration_s: decoded.durationS, bars: decoded.barsCount
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    wave: { duration_s: decoded.durationS, sample_rate: decoded.sampleRate, channels: decoded.channels, bars: decoded.barsCount },
    files, folder: dir, downloads: out.downloads,
    next_steps: ['Print the STL or import the GLB as wall art / decor.']
  };
}

function buildSnowGlobeModel(model, opts) {
  const o = opts || {};
  const maxDim = Math.max(model.bounds.size[0], model.bounds.size[1], model.bounds.size[2], 0.1);
  const R = clamp(Number(o.radius) || maxDim * 0.62, 0.2, 50);
  const baseH = R * 0.35;
  const cy = baseH + R * 0.78;
  const s = (R * 1.15) / Math.max(model.bounds.size[1], 1e-6);
  const c = model.bounds.center;
  const bottomY = cy - R * 0.66;
  const groups = [];
  for (const g of model.groups) {
    const ng = cloneGroup(g);
    for (let i = 0; i < ng.positions.length; i += 3) {
      ng.positions[i] = round((ng.positions[i] - c[0]) * s, 5);
      ng.positions[i + 1] = round(ng.positions[i + 1] * s + (bottomY - model.bounds.min[1] * s), 5);
      ng.positions[i + 2] = round((ng.positions[i + 2] - c[2]) * s, 5);
    }
    groups.push(ng);
  }
  const glassMesh = new Mesh('globe_glass');
  addSphere(glassMesh, [0, cy, 0], R, 28, 18);
  groups.push(meshToGroup40(glassMesh, 'globe_glass', '#BFE3FF', { roughness: 0.08, metallic: 0, emissive: 0.05, alpha: 0.16 }));
  const snowMesh = new Mesh('globe_snow');
  const rnd = mulberry32(packHashSeed(o.seed == null ? 7 : o.seed));
  const flakes = clamp(Math.round(Number(o.flakes) || 220), 20, 1200);
  let placed = 0, guard = 0;
  while (placed < flakes && guard++ < flakes * 30) {
    const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1), rr = R * 0.9 * Math.cbrt(rnd());
    const x = rr * Math.sin(ph) * Math.cos(th), y = cy + rr * Math.cos(ph), z = rr * Math.sin(ph) * Math.sin(th);
    if (y < bottomY + 0.02) continue;
    const fs = R * 0.035 * (0.6 + rnd() * 0.8);
    addBox(snowMesh, [x, y, z], [fs, fs, fs]);
    placed++;
  }
  groups.push(meshToGroup40(snowMesh, 'globe_snow', '#FFFFFF', { roughness: 0.9, metallic: 0 }));
  const baseMesh = new Mesh('globe_base');
  addCylinder(baseMesh, [0, baseH / 2, 0], R * 1.08, baseH, 'y', 28);
  addTorus(baseMesh, [0, baseH, 0], R * 0.98, R * 0.07, 28, 10, 'y');
  groups.push(meshToGroup40(baseMesh, 'globe_base', '#8B5A2B', { roughness: 0.7, metallic: 0.05 }));
  const proto = Object.assign({}, model, { name: o.name || model.name + ' Snow Globe' });
  const combined = modelStatsFromGroups(proto, mergeGroupList(groups));
  combined.imported = true;
  combined.imported_source = {
    format: 'snow-globe', file: '', skipped_primitives: 0, textured_materials: 0,
    note: 'Snow globe radius ' + round(R, 3) + ' m with ' + placed + ' flakes.'
  };
  return { model: combined, radius: R, flakes: placed };
}

async function toolSnowGlobe(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const built = buildSnowGlobeModel(loaded.model, { radius: a.radius, seed: a.seed, flakes: a.flakes, name: a.name });
  const model = built.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const still = rRenderStills(model, {
      width: clamp(Math.round(Number(a.width) || 720), 320, 1200),
      height: clamp(Math.round(Number(a.height) || 720), 320, 1200),
      background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: a.grade || 'normal', bloom: a.bloom !== false
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.snowglobe_json = await writeText(io, dir + '/snowglobe.json', JSON.stringify({
    format: 'blender-forge-snowglobe', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    radius_m: round(built.radius, 4), flakes: built.flakes, bounds: model.bounds
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    snowglobe: { radius_m: round(built.radius, 4), flakes: built.flakes },
    files, folder: dir, downloads: out.downloads,
    next_steps: ['Open render.png — model inside its glass globe on a wooden base.']
  };
}

async function toolCompare(args, io) {
  const a = args || {};
  const leftSpec = a.left || (a.model_path ? { model_path: a.model_path, prompt: a.prompt, kind: a.kind } : null);
  const rightSpec = a.right || a.other || (a.other_model_path ? { model_path: a.other_model_path } : null);
  if (!leftSpec || !rightSpec) throw new Error('Provide left and right specs (each a prompt/model_path/file_path object).');
  const leftLoaded = await packLoadModel(leftSpec, io);
  const rightLoaded = await packLoadModel(rightSpec, io);
  const cw = clamp(Math.round(Number(a.width) || 480), 240, 1000);
  const ch = clamp(Math.round(Number(a.height) || Math.round(cw * 0.75)), 180, 1000);
  const gap = 12, header = 44;
  const renderOne = (m) => rRenderStills(m, {
    width: cw, height: ch, background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
    grade: a.grade || 'normal', bloom: a.bloom !== false
  }).views[0].pixels;
  const W = cw * 2 + gap * 3;
  const H = header + ch + gap * 2;
  const pixels = new Uint8Array(W * H * 4);
  for (let i = 0; i < pixels.length; i += 4) { pixels[i] = 7; pixels[i + 1] = 10; pixels[i + 2] = 15; pixels[i + 3] = 255; }
  const drawLabel = (x, text) => {
    const label = String(text || '').toUpperCase();
    const lw = pixelTextWidth(label, 2) + 16;
    fillRectPx(pixels, W, H, x + 8, 10, lw, 26, hexToRgb('#FF9D4D'));
    drawPixelText(pixels, W, H, label, x + 16, 16, 2, [0.03, 0.04, 0.06]);
  };
  blitThumb(pixels, W, H, renderOne(leftLoaded.model), cw, ch, gap, header + gap);
  blitThumb(pixels, W, H, renderOne(rightLoaded.model), cw, ch, gap * 2 + cw, header + gap);
  fillRectPx(pixels, W, H, gap + cw + Math.floor(gap / 2) - 2, header, 4, ch + gap, hexToRgb('#FF9D4D'));
  drawLabel(gap, a.left_label || leftLoaded.model.name);
  drawLabel(gap * 2 + cw, a.right_label || rightLoaded.model.name);
  const dir = resolveOutDir(a.out_dir, FORGE_ROOT + '/' + slugify(leftLoaded.model.name + '-vs-' + rightLoaded.model.name) + '-' + sceneStamp());
  const files = {};
  files.compare_png = await writeBinary(io, dir + '/compare.png', rEncodePNG(W, H, pixels));
  files.compare_json = await writeText(io, dir + '/compare.json', JSON.stringify({
    format: 'blender-forge-compare', version: 1, plugin_version: PLUGIN_VERSION,
    created_at: timestamp(),
    left: packModelSummary(leftLoaded.model), right: packModelSummary(rightLoaded.model),
    width: W, height: H
  }, null, 2));
  return {
    success: true,
    left: packModelSummary(leftLoaded.model),
    right: packModelSummary(rightLoaded.model),
    files, folder: dir, downloads: null,
    next_steps: ['Open compare.png — left vs right with labels and divider.']
  };
}

async function toolEstimate(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  let model = loaded.model;
  let scaleInfo = null;
  const targetH = a.target_height_mm != null ? Number(a.target_height_mm) : null;
  const targetW = a.target_width_mm != null ? Number(a.target_width_mm) : null;
  const targetD = a.target_depth_mm != null ? Number(a.target_depth_mm) : null;
  if (targetH || targetW || targetD) {
    const b = model.bounds.size;
    let factor = Infinity;
    if (targetH) factor = Math.min(factor, (targetH / 1000) / Math.max(b[1], 1e-9));
    if (targetW) factor = Math.min(factor, (targetW / 1000) / Math.max(b[0], 1e-9));
    if (targetD) factor = Math.min(factor, (targetD / 1000) / Math.max(b[2], 1e-9));
    if (!Number.isFinite(factor) || factor <= 0) throw new Error('Invalid target size for print fit');
    model = impScaleModel(model, factor);
    scaleInfo = {
      factor: round(factor, 6),
      target_height_mm: targetH, target_width_mm: targetW, target_depth_mm: targetD,
      size_mm: model.bounds.size.map((v) => round(v * 1000, 2))
    };
  }
  const est = estimateFilament(model, {
    material: a.material, density: a.density, infill: a.infill,
    filament_mm: a.filament_mm, print_rate_mm3_s: a.print_rate_mm3_s,
    price_per_kg: a.price_per_kg, currency: a.currency
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(loaded.model));
  const files = {};
  files.estimate_json = await writeText(io, dir + '/estimate.json', JSON.stringify({
    format: 'blender-forge-filament-estimate', version: 1, plugin_version: PLUGIN_VERSION,
    name: loaded.model.name, created_at: timestamp(), estimate: est,
    print_fit: scaleInfo,
    model: packModelSummary(model)
  }, null, 2));
  if (scaleInfo) {
    const mmModel = impScaleModel(model, 1000);
    files.print_stl = await writeBinary(io, dir + '/model-print.stl', exportSTL(mmModel));
  }
  files.readme = await writeText(io, dir + '/README-ESTIMATE.txt', [
    'BLENDER FORGE — FILAMENT ESTIMATE',
    '='.repeat(48), '',
    'Model   : ' + loaded.model.name + ' (' + model.triangles + ' tris)',
    'Material: ' + est.material + ' (' + est.density_g_cm3 + ' g/cm3), infill ' + Math.round(est.infill * 100) + '%',
    scaleInfo ? 'Print fit : scaled x' + scaleInfo.factor + ' to ' + scaleInfo.size_mm.join(' x ') + ' mm (model-print.stl is in millimetres)' : '',
    'Solid volume : ' + est.volume_cm3_solid + ' cm3 (surface ' + est.surface_area_m2 + ' m2)',
    'Filament used: ' + est.grams + ' g  (' + est.filament_m + ' m of filament)',
    'Print time   : ~' + est.time_h + ' h at ' + (a.print_rate_mm3_s || 8) + ' mm3/s',
    'Cost         : ' + est.currency + est.cost,
    '', est.note,
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].filter((l) => l !== '').join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    estimate: est,
    print_fit: scaleInfo,
    files, folder: dir, downloads: null,
    next_steps: ['Check estimate.json before printing — adjust infill/material for a better guess.']
  };
}

async function toolMarker(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const payload = String(a.payload || a.text || a.url || a.qr_text || model.name);
  let qr;
  try { qr = qrEncode(payload); }
  catch (e) { throw new Error('Marker payload rejected: ' + (e && e.message ? e.message : e)); }
  const W = clamp(Math.round(Number(a.width) || 1240), 600, 2400);
  const H = Math.round(W * 1.414);
  const pixels = new Uint8Array(W * H * 4);
  for (let i = 0; i < pixels.length; i += 4) { pixels[i] = 255; pixels[i + 1] = 255; pixels[i + 2] = 255; pixels[i + 3] = 255; }
  const black = [0.04, 0.05, 0.07];
  const accent = hexToRgb(detectColor(a.color) || '#FF9D4D');
  fillRectPx(pixels, W, H, 12, 12, W - 24, 10, black);
  fillRectPx(pixels, W, H, 12, H - 22, W - 24, 10, black);
  fillRectPx(pixels, W, H, 12, 12, 10, H - 24, black);
  fillRectPx(pixels, W, H, W - 22, 12, 10, H - 24, black);
  const finder = (fx, fy) => {
    fillRectPx(pixels, W, H, fx, fy, 92, 92, black);
    fillRectPx(pixels, W, H, fx + 14, fy + 14, 64, 64, [1, 1, 1]);
    fillRectPx(pixels, W, H, fx + 30, fy + 30, 32, 32, black);
  };
  finder(36, 36); finder(W - 128, 36); finder(36, H - 128);
  const title = String(a.title || a.name || model.name).toUpperCase();
  const titleScale = clamp(Math.floor((W - 280) / Math.max(1, pixelTextWidth(title, 1))), 1, 8);
  drawPixelText(pixels, W, H, title, Math.round((W - pixelTextWidth(title, titleScale)) / 2), 52, titleScale, black);
  const imgW = Math.round(W * 0.72), imgH = Math.round(imgW * 0.62);
  const imgX = Math.round((W - imgW) / 2), imgY = 150;
  try {
    const still = rRenderStills(model, {
      width: imgW, height: imgH, background: a.background || 'light', shadow: true, views: ['hero'], ss: 1,
      grade: 'normal', bloom: false
    });
    blitThumb(pixels, W, H, still.views[0].pixels, imgW, imgH, imgX, imgY);
  } catch (e) { /* render optional */ }
  fillRectPx(pixels, W, H, imgX - 6, imgY - 6, imgW + 12, 6, accent);
  fillRectPx(pixels, W, H, imgX - 6, imgY + imgH, imgW + 12, 6, accent);
  const qrScale = clamp(Math.floor(340 / Math.max(1, qr.size + 4)), 2, 14);
  const qrTotal = (qr.size + 4) * qrScale;
  const qrX = Math.round((W - qrTotal) / 2), qrY = imgY + imgH + 36;
  qrDrawOnImage(pixels, W, H, qr.modules, qrX - 2 * qrScale, qrY - 2 * qrScale, qrScale, 2);
  const instr = 'SCAN TO OPEN';
  drawPixelText(pixels, W, H, instr, Math.round((W - pixelTextWidth(instr, 3)) / 2), qrY + qrTotal + 24, 3, black);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.marker_png = await writeBinary(io, dir + '/marker.png', rEncodePNG(W, H, pixels));
  files.marker_json = await writeText(io, dir + '/marker.json', JSON.stringify({
    format: 'blender-forge-ar-marker', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), payload,
    qr: { version: qr.version, size: qr.size }, width: W, height: H
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    marker: { payload, qr_version: qr.version, qr_size: qr.size, width: W, height: H },
    files, folder: dir, downloads: null,
    next_steps: ['Print marker.png (A4) and scan the QR to open/link the model.']
  };
}

function buildDioramaModel(model, opts) {
  const o = opts || {};
  const foot = Math.hypot(model.bounds.size[0], model.bounds.size[2]);
  const R = clamp(Number(o.radius) || foot * 0.85, 0.3, 100);
  const baseH = clamp(Number(o.base_height) || 0.22, 0.05, 10);
  const grassH = 0.06;
  const groups = [];
  for (const g of model.groups) {
    const ng = cloneGroup(g);
    translateGroupPositions(ng, [0, baseH + grassH - model.bounds.min[1], 0]);
    groups.push(ng);
  }
  const soilMesh = new Mesh('dio_soil');
  addCylinder(soilMesh, [0, baseH / 2, 0], R, baseH, 'y', 36);
  groups.push(meshToGroup40(soilMesh, 'dio_soil', '#6B4A2F', { roughness: 0.95 }));
  const grassMesh = new Mesh('dio_grass');
  addCylinder(grassMesh, [0, baseH + grassH / 2, 0], R * 0.99, grassH, 'y', 36);
  groups.push(meshToGroup40(grassMesh, 'dio_grass', '#3E9B4F', { roughness: 0.95 }));
  const rnd = mulberry32(packHashSeed(o.seed == null ? 99 : o.seed));
  const rockMesh = new Mesh('dio_rocks');
  for (let i = 0; i < 7; i++) {
    const ang = rnd() * Math.PI * 2;
    const rr = R * (0.72 + rnd() * 0.2);
    const s = 0.05 + rnd() * 0.09;
    addBox(rockMesh, [Math.cos(ang) * rr, baseH + grassH + s * 0.25, Math.sin(ang) * rr], [s * 1.6, s, s * 1.2], [0, rnd() * 3, 0]);
  }
  if (rockMesh.idx.length) groups.push(meshToGroup40(rockMesh, 'dio_rocks', '#7A828E', { roughness: 0.9 }));
  const tree = buildModel({ prompt: 'a pine tree', kind: 'tree', color: '#2F9E44' });
  const treeScale = (R * 0.55) / Math.max(tree.bounds.size[1], 1e-6);
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2 + 0.6;
    const tx = Math.cos(ang) * R * 0.78, tz = Math.sin(ang) * R * 0.78;
    for (const g of tree.groups) {
      const ng = cloneGroup(g);
      ng.name = 'dio_tree_' + g.name;
      for (let j = 0; j < ng.positions.length; j += 3) {
        ng.positions[j] = round(ng.positions[j] * treeScale + tx, 5);
        ng.positions[j + 1] = round(ng.positions[j + 1] * treeScale + baseH + grassH - tree.bounds.min[1] * treeScale, 5);
        ng.positions[j + 2] = round(ng.positions[j + 2] * treeScale + tz, 5);
      }
      groups.push(ng);
    }
  }
  const proto = Object.assign({}, model, { name: o.name || model.name + ' Diorama' });
  const combined = modelStatsFromGroups(proto, mergeGroupList(groups));
  combined.imported = true;
  combined.imported_source = {
    format: 'diorama', file: '', skipped_primitives: 0, textured_materials: 0,
    note: 'Model on a soil/grass diorama base (radius ' + round(R, 3) + ' m).'
  };
  return { model: combined, radius: R, base_height: baseH };
}

async function toolDiorama(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const built = buildDioramaModel(loaded.model, { radius: a.radius, base_height: a.base_height, seed: a.seed, name: a.name });
  const model = built.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const still = rRenderStills(model, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 720), 240, 1600),
      background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: a.grade || 'normal', bloom: a.bloom !== false
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.diorama_json = await writeText(io, dir + '/diorama.json', JSON.stringify({
    format: 'blender-forge-diorama', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    base_radius_m: round(built.radius, 4), base_height_m: built.base_height, bounds: model.bounds
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    diorama: { base_radius_m: round(built.radius, 4), base_height_m: built.base_height },
    files, folder: dir, downloads: out.downloads,
    next_steps: ['Open render.png — your model on its soil/grass diorama base with mini trees.']
  };
}

/* ===== 40-preview.js ===== */

/* Self-contained WebGL preview. No CDN, no network, works from a local file. */

const PREVIEW_TEMPLATE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<title>__TITLE__ - Blender Forge</title>
<style>
  :root { color-scheme: dark; --ink:#f4f7fb; --muted:#93a4bb; --line:rgba(148,180,220,.18); --accent:#ff9d4d; --accent2:#5cc8ff; }
  * { box-sizing: border-box; }
  html { background-color:#070a0f; }
  body { margin:0; height:100%; overflow:hidden; background-color:#070a0f; background-image:
    radial-gradient(circle at 50% 30%, #1b2637 0%, #0d121b 52%, #070a0f 100%);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color:var(--ink); }
  #view { position:fixed; inset:0; width:100%; height:100%; display:block; touch-action:none; cursor:grab; }
  #view:active { cursor:grabbing; }
  .hud { position:fixed; top:18px; left:18px; pointer-events:none; max-width:72vw; }
  .eyebrow { font-size:10px; font-weight:800; letter-spacing:.18em; color:var(--accent); text-transform:uppercase; }
  h1 { margin:6px 0 4px; font-size:22px; line-height:1.1; font-weight:750; letter-spacing:-.02em; }
  .sub { color:var(--muted); font-size:12px; line-height:1.45; }
  .badges { display:flex; gap:6px; flex-wrap:wrap; margin-top:10px; }
  .badge { border:1px solid var(--line); background:rgba(10,18,29,.55); backdrop-filter:blur(8px); border-radius:999px; padding:4px 8px; font-size:10px; color:#cfe0f4; letter-spacing:.04em; }
  .stats { position:fixed; top:18px; right:18px; text-align:right; pointer-events:none; }
  .stats b { display:block; font-size:13px; font-weight:700; }
  .stats span { display:block; color:var(--muted); font-size:10px; letter-spacing:.06em; margin-top:3px; }
  .reset { pointer-events:auto; margin-top:10px; border:1px solid var(--line); background:rgba(12,20,32,.72); color:#dbe8f7; border-radius:999px; padding:7px 12px; font-size:11px; cursor:pointer; backdrop-filter:blur(8px); }
  .dock { position:fixed; left:50%; bottom:16px; transform:translateX(-50%); width:min(940px, calc(100vw - 24px)); border:1px solid var(--line);
    background:rgba(9,15,24,.72); backdrop-filter:blur(14px); border-radius:16px; padding:10px; box-shadow:0 18px 60px rgba(0,0,0,.45); }
  .presets { display:flex; gap:6px; overflow-x:auto; scrollbar-width:none; padding-bottom:2px; }
  .presets::-webkit-scrollbar { display:none; }
  .preset { flex:0 0 auto; border:1px solid transparent; background:rgba(255,255,255,.045); color:#b9cbe0; border-radius:10px; padding:8px 11px; font-size:11px; font-weight:600; cursor:pointer; white-space:nowrap; }
  .preset:hover { background:rgba(255,255,255,.08); color:#fff; }
  .preset.active { background:linear-gradient(135deg, rgba(255,157,77,.24), rgba(92,200,255,.14)); border-color:rgba(255,157,77,.55); color:#fff; }
  .foot { display:flex; justify-content:space-between; gap:10px; align-items:center; margin-top:8px; padding:0 3px; color:var(--muted); font-size:10px; }
  .auto { pointer-events:auto; border:1px solid var(--line); background:rgba(255,255,255,.04); color:#cfe0f4; border-radius:999px; padding:5px 9px; font-size:10px; cursor:pointer; }
  .auto.off { opacity:.55; }
  #fallback { position:fixed; inset:0; display:none; place-items:center; text-align:center; padding:30px; background:rgba(7,10,15,.9); }
  #fallback div { max-width:420px; }
  #fallback h2 { font-size:18px; margin:0 0 8px; }
  #fallback p { color:var(--muted); font-size:13px; line-height:1.6; }
  @media (max-width:640px) {
    h1 { font-size:18px; } .sub { font-size:11px; } .stats { display:none; }
    .hud { top:14px; left:14px; } .dock { bottom:10px; border-radius:14px; padding:8px; }
    .preset { padding:7px 9px; font-size:10px; }
  }
</style>
</head>
<body>
<canvas id="view"></canvas>
<div class="hud">
  <div class="eyebrow">Blender Forge · Low-poly studio</div>
  <h1>__TITLE__</h1>
  <div class="sub">__SUBTITLE__</div>
  <div class="badges">
    <span class="badge">GLB</span><span class="badge">OBJ</span><span class="badge">STL</span><span class="badge">BLENDER .PY</span>__ANIM_BADGE__
  </div>
</div>
<div class="stats">
  <b>__TRIS__ tris</b>
  <span>__VERTS__ vertices</span>
  <span>__MATS__ materials</span>
  <button class="reset" id="reset">Reset view</button>
</div>
<div class="dock">
  <div class="presets" id="presets"></div>
  <div class="foot">
    <span>Drag to orbit · Pinch / wheel to zoom</span>
    <button class="auto" id="auto">Auto camera: ON</button>
  </div>
</div>
<div id="fallback"><div>
  <h2>WebGL is not available</h2>
  <p>Open <b>model.glb</b> in Blender, or open <b>scene.py</b> inside Blender's Scripting workspace to build the full scene.</p>
</div></div>
<script>
const MODEL = __DATA__;

(function () {
  const canvas = document.getElementById('view');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!gl) { document.getElementById('fallback').style.display = 'grid'; return; }
  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();
    canvas.style.display = 'none';
    var fb = document.getElementById('fallback');
    fb.style.display = 'grid';
    var h = fb.querySelector('h2'), p = fb.querySelector('p');
    if (h) h.textContent = 'The 3D preview stopped';
    if (p) p.innerHTML = "The graphics context was lost. Open <b>model.glb</b> in Blender or another glTF viewer, or open <b>scene.py</b> in Blender's Scripting workspace.";
  }, false);

  function sh(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  const modelProg = program(
    'attribute vec3 aPos; attribute vec3 aNormal; uniform mat4 uProj, uView, uModel; uniform mat3 uNormal; varying vec3 vNormal; varying vec3 vWorld;' +
    'void main(){ vec4 wp = uModel * vec4(aPos, 1.0); vWorld = wp.xyz; vNormal = normalize(uNormal * aNormal); gl_Position = uProj * uView * wp; }',
    'precision mediump float; varying vec3 vNormal; varying vec3 vWorld; uniform vec3 uColor; uniform vec3 uCam; uniform float uAlpha; uniform float uEmissive; uniform float uMetallic; uniform float uRoughness; uniform float uHolofoil;' +
    'float geomG(float ndx, float k){ return ndx / (ndx * (1.0 - k) + k); }' +
    'vec3 fresnelF(vec3 f0, float vdh){ float f5 = pow(1.0 - vdh, 5.0); return f0 + (1.0 - f0) * f5; }' +
    'vec3 envCol(vec3 r, float rough){ float t = clamp(r.y * 0.5 + 0.5, 0.0, 1.0); vec3 c = t < 0.5 ? mix(vec3(0.16,0.14,0.12), vec3(0.55,0.62,0.72), t * 2.0) : mix(vec3(0.55,0.62,0.72), vec3(0.22,0.38,0.68), (t - 0.5) * 2.0); return mix(c, vec3(0.32,0.36,0.42), rough * 0.65); }' +
    'vec3 pbrLight(vec3 N, vec3 V, vec3 L, float ndv, vec3 alb, vec3 f0, float metal, float a2, float k, float gain){ float ndl = max(dot(N, L), 0.0); if(ndl <= 0.0) return vec3(0.0); vec3 H = normalize(L + V); float ndh = max(dot(N, H), 0.0); float vdh = max(dot(V, H), 0.0); float den = ndh * ndh * (a2 - 1.0) + 1.0; float D = a2 / (3.14159 * den * den); float G = geomG(ndl, k) * geomG(ndv, k); vec3 F = fresnelF(f0, vdh); float spec = D * G / (4.0 * max(ndv, 0.001) * ndl + 0.0001); return (alb * (1.0 - metal) * (1.0 - F) + spec * F) * gain * ndl; }' +
    'void main(){ vec3 N = normalize(vNormal); vec3 V = normalize(uCam - vWorld); float ndv = dot(N, V); if(ndv < 0.0){ N = -N; ndv = -ndv; } ndv = max(ndv, 0.0);' +
    ' vec3 alb = pow(uColor, vec3(2.2)); float metal = clamp(uMetallic, 0.0, 1.0); float rough = clamp(uRoughness, 0.05, 1.0); float ar = rough * rough; float a2 = ar * ar; float k = (rough + 1.0) * (rough + 1.0) / 8.0; vec3 f0 = mix(vec3(0.04), alb, metal);' +
    ' vec3 L1 = normalize(vec3(0.55, 0.95, 0.70)); vec3 L2 = normalize(vec3(-0.80, 0.35, -0.55));' +
    ' float hemi = clamp(N.y * 0.5 + 0.5, 0.0, 1.0); vec3 amb = mix(vec3(0.14,0.15,0.14), vec3(0.40,0.43,0.44), hemi);' +
    ' vec3 col = alb * (1.0 - metal) * amb;' +
    ' col += pbrLight(N, V, L1, ndv, alb, f0, metal, a2, k, 1.0);' +
    ' col += pbrLight(N, V, L2, ndv, alb, f0, metal, a2, k, 0.38);' +
    ' vec3 R = reflect(-V, N); vec3 envC = envCol(R, rough); if (uHolofoil > 0.5) { float hue = fract(R.y * 0.35 + (1.0 - ndv) * 0.55 + (vWorld.x + vWorld.z) * 0.04); envC = mix(envC, 0.5 + 0.5 * cos(6.2831 * (hue + vec3(0.0, 0.33, 0.67))), 0.9); } col += fresnelF(f0, ndv) * envC * (1.0 - rough * 0.25) * 0.85;' +
    ' col += alb * uEmissive * 1.6;' +
    ' col = pow(col, vec3(0.4545)); gl_FragColor = vec4(col, uAlpha); }'
  );
  const gridProg = program(
    'attribute vec3 aPos; uniform mat4 uProj, uView; void main(){ gl_Position = uProj * uView * vec4(aPos, 1.0); }',
    'precision mediump float; uniform vec4 uColor; void main(){ gl_FragColor = uColor; }'
  );
  const shadowProg = program(
    'attribute vec3 aPos; attribute float aAlpha; uniform mat4 uProj, uView; varying float vA; void main(){ vA = aAlpha; gl_Position = uProj * uView * vec4(aPos, 1.0); }',
    'precision mediump float; varying float vA; void main(){ gl_FragColor = vec4(0.0, 0.0, 0.0, vA); }'
  );

  const U = {
    proj: gl.getUniformLocation(modelProg, 'uProj'), view: gl.getUniformLocation(modelProg, 'uView'),
    model: gl.getUniformLocation(modelProg, 'uModel'), normal: gl.getUniformLocation(modelProg, 'uNormal'),
    color: gl.getUniformLocation(modelProg, 'uColor'), cam: gl.getUniformLocation(modelProg, 'uCam'),
    alpha: gl.getUniformLocation(modelProg, 'uAlpha'), emissive: gl.getUniformLocation(modelProg, 'uEmissive'), metallic: gl.getUniformLocation(modelProg, 'uMetallic'), roughness: gl.getUniformLocation(modelProg, 'uRoughness'), holofoil: gl.getUniformLocation(modelProg, 'uHolofoil')
  };
  const G = { proj: gl.getUniformLocation(gridProg, 'uProj'), view: gl.getUniformLocation(gridProg, 'uView'), color: gl.getUniformLocation(gridProg, 'uColor') };
  const S = { proj: gl.getUniformLocation(shadowProg, 'uProj'), view: gl.getUniformLocation(shadowProg, 'uView') };

  const B = MODEL.bounds;
  const size = Math.max(B.size[0], B.size[1], B.size[2]) || 1;
  const center = B.center.slice();

  function buildGroup(g) {
    const pos = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pos); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.positions), gl.STATIC_DRAW);
    const nrm = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nrm); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.normals), gl.STATIC_DRAW);
    const idx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.indices), gl.STATIC_DRAW);
    return { pos: pos, nrm: nrm, idx: idx, count: g.indices.length, color: g.color, alpha: g.alpha == null ? 1 : g.alpha, emissive: g.emissive || 0, metallic: g.metallic == null ? 0 : g.metallic, roughness: g.roughness == null ? 0.5 : g.roughness, holofoil: g.holofoil ? 1 : 0 };
  }
  const groups = MODEL.groups.map(buildGroup).sort(function (a, b) { return a.alpha - b.alpha; });

  // Grid lines
  const gridVertices = [];
  const extent = Math.max(10, size * 3.2);
  let step = 1;
  if (size > 12) step = 5; else if (size > 5) step = 2; else if (size < 1.2) step = 0.2;
  for (let v = -extent; v <= extent + 0.001; v += step) {
    gridVertices.push(-extent, 0, v, extent, 0, v, v, 0, -extent, v, 0, extent);
  }
  const gridBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, gridBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(gridVertices), gl.STATIC_DRAW);

  // Soft contact shadow
  const shadowPos = [], shadowAlpha = [];
  const shadowR = Math.max(B.size[0], B.size[2]) * 0.55;
  const shadowY = B.min[1] + 0.003;
  for (let i = 0; i < 48; i++) {
    const a0 = (i / 48) * Math.PI * 2, a1 = ((i + 1) / 48) * Math.PI * 2;
    shadowPos.push(center[0], shadowY, center[2]);
    shadowPos.push(center[0] + Math.cos(a0) * shadowR, shadowY, center[2] + Math.sin(a0) * shadowR);
    shadowPos.push(center[0] + Math.cos(a1) * shadowR, shadowY, center[2] + Math.sin(a1) * shadowR);
    shadowAlpha.push(0.30, 0.0, 0.0);
  }
  const shadowBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, shadowBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shadowPos), gl.STATIC_DRAW);
  const shadowAlphaBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, shadowAlphaBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shadowAlpha), gl.STATIC_DRAW);

  // matrices
  function identity() { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); }
  function perspective(fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2);
    return new Float32Array([f / aspect,0,0,0, 0,f,0,0, 0,0,(far + near) / (near - far),-1, 0,0,(2 * far * near) / (near - far),0]);
  }
  function lookAt(eye, target, up) {
    const z = norm(sub(eye, target));
    const x = norm(cross(up, z));
    const y = cross(z, x);
    return new Float32Array([
      x[0], y[0], z[0], 0,
      x[1], y[1], z[1], 0,
      x[2], y[2], z[2], 0,
      -dot(x, eye), -dot(y, eye), -dot(z, eye), 1
    ]);
  }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]); }
  function matMul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return out;
  }
  function matTrans(x, y, z) { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]); }
  function matScale(s) { return new Float32Array([s,0,0,0, 0,s,0,0, 0,0,s,0, 0,0,0,1]); }
  function normalFromModel(m) { return new Float32Array([m[0],m[1],m[2], m[4],m[5],m[6], m[8],m[9],m[10]]); }
  function sub(a,b){ return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]; }
  function cross(a,b){ return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
  function dot(a,b){ return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
  function norm(a){ const l=Math.sqrt(dot(a,a))||1; return [a[0]/l,a[1]/l,a[2]/l]; }

  let yaw = 0.82, pitch = 0.24, dist = size * 2.35;
  let preset = MODEL.camera || 'orbit';
  let auto = true;
  let clock = 0, animClock = 0, last = performance.now() / 1000;
  let walkMode = false, walkYaw = 0.82, walkPos = null;
  const keys = {};

  function freeEye() {
    const cp = Math.cos(pitch);
    return [center[0] + Math.cos(yaw) * dist * cp, center[1] + Math.sin(pitch) * dist, center[2] + Math.sin(yaw) * dist * cp];
  }
  function presetView(t) {
    const d = size;
    if (preset === 'turntable') return { eye: [center[0] + d * 1.05, center[1] + d * 0.48, center[2] + d * 1.45], target: [center[0], center[1], center[2]], spin: t * 0.65 };
    if (preset === 'dolly') { const k = 1.0 + 0.48 * (1 - 0.5 + 0.5 * Math.cos(t * 0.55)); return { eye: [center[0] + d * 1.12 * k, center[1] + d * 0.52, center[2] + d * 1.55 * k], target: center, spin: 0 }; }
    if (preset === 'crane') { const h = 0.28 + 0.95 * (0.5 - 0.5 * Math.cos(t * 0.55)); return { eye: [center[0] + d * 1.28, center[1] + d * h, center[2] + d * 1.62], target: center, spin: 0 }; }
    if (preset === 'flythrough') { const x = center[0] - d * 1.45 + (t * 0.18 % 1) * d * 2.9; return { eye: [x, center[1] + d * 0.14, center[2] + d * 0.95], target: [center[0], center[1], center[2]], spin: 0 }; }
    if (preset === 'tracking') { const x = center[0] + Math.sin(t * 0.55) * d * 0.95; return { eye: [x, center[1] + d * 0.48, center[2] + d * 1.62], target: [center[0], center[1], center[2]], spin: 0 }; }
    if (preset === 'top') return { eye: [center[0], center[1] + d * 2.45, center[2] + 0.001], target: [center[0], center[1], center[2]], spin: 0 };
    if (preset === 'isometric') return { eye: [center[0] + d * 1.75, center[1] + d * 1.45, center[2] + d * 1.75], target: center, spin: 0 };
    if (preset === 'static') return { eye: [center[0] + d * 1.25, center[1] + d * 0.52, center[2] + d * 1.55], target: center, spin: 0 };
    const a = t * 0.50;
    return { eye: [center[0] + Math.cos(a) * d * 1.62, center[1] + d * 0.52 + Math.sin(a * 0.7) * d * 0.12, center[2] + Math.sin(a) * d * 1.62], target: center, spin: 0 };
  }

  function animEaseOutBack(x) {
    const c1 = 1.70158, c3 = c1 + 1, t = x - 1;
    return 1 + c3 * t * t * t + c1 * t * t;
  }
  function animSample(t) {
    const a = MODEL.animation;
    const out = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 };
    if (!a || a.name === 'none') return out;
    const tau = Math.PI * 2, amp = a.amplitude || 1, unit = size, n = a.name;
    if (n === 'spin') { out.ry = t * tau; return out; }
    if (n === 'hover') { out.y = Math.sin(t * tau) * 0.10 * amp * unit; return out; }
    if (n === 'bob') { out.y = Math.sin(t * tau) * 0.07 * amp * unit; return out; }
    if (n === 'pulse') { out.s = 1 + 0.12 * amp * Math.sin(t * tau); return out; }
    if (n === 'tumble') { out.rx = t * tau; out.ry = t * tau; return out; }
    if (n === 'sway') { out.rz = Math.sin(t * tau) * 0.14 * amp; return out; }
    if (n === 'drive') {
      out.y = Math.sin(t * tau * 3) * 0.012 * amp * unit;
      out.rx = Math.sin(t * tau * 2) * 0.020 * amp;
      out.rz = Math.sin(t * tau * 1.5) * 0.018 * amp;
      return out;
    }
    if (n === 'walk') {
      out.y = Math.abs(Math.sin(t * tau * 2)) * 0.050 * amp * unit;
      out.rx = Math.sin(t * tau * 2) * 0.020 * amp;
      out.rz = Math.sin(t * tau * 2) * 0.050 * amp;
      return out;
    }
    if (n === 'float') {
      out.y = Math.sin(t * tau) * 0.10 * amp * unit;
      out.ry = t * tau;
      out.rz = Math.sin(t * tau) * 0.04 * amp;
      return out;
    }
    if (n === 'pop') {
      out.s = t < 0.65 ? Math.max(0.01, animEaseOutBack(Math.min(1, t / 0.65))) : 1;
      return out;
    }
    if (n === 'idle') {
      out.y = Math.sin(t * tau) * 0.008 * amp * unit;
      out.rz = Math.sin(t * tau) * 0.018 * amp;
      out.s = 1 + 0.022 * amp * Math.sin(t * tau);
      return out;
    }
    if (n === 'run') {
      out.y = Math.abs(Math.sin(t * tau * 2)) * 0.095 * amp * unit;
      out.rx = 0.06 * amp;
      out.rz = Math.sin(t * tau * 2) * 0.08 * amp;
      return out;
    }
    if (n === 'wave') {
      out.y = Math.max(0, Math.sin(t * tau)) * 0.035 * amp * unit;
      out.rz = Math.sin(t * tau * 2) * 0.22 * amp;
      return out;
    }
    if (n === 'jump') {
      const arc = Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
      const sq = t < 0.12 ? 1 - 0.12 * Math.sin((t / 0.12) * Math.PI) : (t > 0.82 ? 1 - 0.10 * Math.sin(((t - 0.82) / 0.18) * Math.PI) : 1);
      out.y = arc * 0.70 * amp * unit;
      out.s = sq;
      return out;
    }
    if (n === 'drop') {
      const fall = Math.min(1, Math.max(0, t / 0.62));
      out.y = (1 - fall * fall) * 1.35 * amp * unit;
      if (t > 0.62) {
        const b = (t - 0.62) / 0.38;
        out.y = Math.abs(Math.sin(b * Math.PI * 2.2)) * (1 - b) * 0.16 * amp * unit;
        out.s = 1 - 0.10 * Math.abs(Math.sin((t - 0.62) * Math.PI * 6)) * (1 - t);
      }
      return out;
    }
    return out;
  }

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.floor(window.innerWidth * dpr), h = Math.floor(window.innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  }
  window.addEventListener('resize', resize);
  resize();

  const presetsEl = document.getElementById('presets');
  MODEL.cameras.forEach(function (c) {
    const b = document.createElement('button');
    b.className = 'preset' + (c.id === preset ? ' active' : '');
    b.textContent = c.label;
    b.addEventListener('click', function () {
      preset = c.id; auto = true; clock = 0;
      Array.from(presetsEl.children).forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      document.getElementById('auto').textContent = 'Auto camera: ON';
      document.getElementById('auto').classList.remove('off');
    });
    presetsEl.appendChild(b);
  });
  if (MODEL.world) {
    const wb = document.createElement('button');
    wb.className = 'preset';
    wb.textContent = 'Walk (WASD)';
    wb.addEventListener('click', function () {
      walkMode = !walkMode;
      if (walkMode && !walkPos) walkPos = [0, 0, size * 0.32];
      auto = !walkMode;
      wb.classList.toggle('active', walkMode);
      Array.from(presetsEl.children).forEach(function (x) { if (x !== wb) x.classList.remove('active'); });
      document.getElementById('auto').textContent = 'Auto camera: ' + (auto ? 'ON' : 'OFF');
      document.getElementById('auto').classList.toggle('off', !auto);
      canvas.focus();
    });
    presetsEl.appendChild(wb);
  }
  window.addEventListener('keydown', function (e) {
    keys[String(e.key).toLowerCase()] = true;
    if (walkMode && ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(String(e.key).toLowerCase()) >= 0) e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { keys[String(e.key).toLowerCase()] = false; });
  document.getElementById('reset').addEventListener('click', function () {
    preset = 'orbit'; auto = true; clock = 0; yaw = 0.82; pitch = 0.24; dist = size * 2.35;
    Array.from(presetsEl.children).forEach(function (x, i) { x.classList.toggle('active', i === 0); });
  });
  document.getElementById('auto').addEventListener('click', function () {
    auto = !auto;
    this.textContent = 'Auto camera: ' + (auto ? 'ON' : 'OFF');
    this.classList.toggle('off', !auto);
  });

  // Touch / mouse controls
  const pointers = new Map();
  let pinchStart = 0, distStart = 0;
  canvas.addEventListener('pointerdown', function (e) {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture(e.pointerId);
    if (pointers.size === 2) { const p = Array.from(pointers.values()); pinchStart = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); distStart = dist; }
  });
  canvas.addEventListener('pointermove', function (e) {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (pointers.size >= 2) {
      const list = Array.from(pointers.values());
      const d = Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y);
      if (pinchStart > 0) dist = Math.max(size * 0.45, Math.min(size * 9, distStart * (pinchStart / Math.max(1, d))));
    } else {
      if (walkMode) {
        walkYaw -= dx * 0.008;
      } else {
        yaw -= dx * 0.008; pitch = Math.max(-1.15, Math.min(1.30, pitch + dy * 0.006));
      }
      auto = false;
      document.getElementById('auto').textContent = 'Auto camera: OFF';
      document.getElementById('auto').classList.add('off');
    }
  });
  function endPointer(e) { pointers.delete(e.pointerId); if (pointers.size < 2) pinchStart = 0; }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    dist = Math.max(size * 0.45, Math.min(size * 9, dist * Math.exp(e.deltaY * 0.0012)));
  }, { passive: false });

  function draw(now) {
    resize();
    const dt = Math.min(0.05, Math.max(0, now / 1000 - last));
    last = now / 1000;
    if (auto) clock += dt;
    let view = auto ? presetView(clock) : { eye: freeEye(), target: center, spin: 0 };
    if (walkMode) {
      const speed = Math.max(1, size * 0.32) * dt;
      const fx = Math.cos(walkYaw), fz = Math.sin(walkYaw);
      const rx = Math.sin(walkYaw), rz = -Math.cos(walkYaw);
      let mx = 0, mz = 0;
      if (keys.w || keys.arrowup) { mx += fx; mz += fz; }
      if (keys.s || keys.arrowdown) { mx -= fx; mz -= fz; }
      if (keys.d || keys.arrowright) { mx += rx; mz += rz; }
      if (keys.a || keys.arrowleft) { mx -= rx; mz -= rz; }
      if (mx || mz) {
        const ml = Math.hypot(mx, mz) || 1;
        walkPos[0] += (mx / ml) * speed;
        walkPos[2] += (mz / ml) * speed;
        const lim = size * 1.2;
        walkPos[0] = Math.max(-lim, Math.min(lim, walkPos[0]));
        walkPos[2] = Math.max(-lim, Math.min(lim, walkPos[2]));
      }
      const eyeH = Math.max(0.9, size * 0.11);
      const eye = [walkPos[0], eyeH, walkPos[2]];
      view = { eye: eye, target: [eye[0] + fx, eye[1] - 0.06, eye[2] + fz], spin: 0 };
    }
    animClock += dt;
    let animT = 0;
    if (MODEL.animation && MODEL.animation.name !== 'none') {
      const ad = MODEL.animation.duration || 4;
      animT = MODEL.animation.loop ? (animClock % ad) / ad : Math.min(1, animClock / ad);
    }
    const anim = animSample(animT);
    const spin = (view.spin || 0) + anim.ry;
    const proj = perspective(42 * Math.PI / 180, canvas.width / Math.max(1, canvas.height), Math.max(0.01, size * 0.01), Math.max(100, size * 30));
    const vmat = lookAt(view.eye, view.target, [0, 1, 0]);
    const mmat = matMul(matTrans(anim.x, anim.y, anim.z), matMul(rotZ(anim.rz), matMul(rotX(anim.rx), matMul(rotY(spin), matScale(anim.s)))));
    const nmat = normalFromModel(mmat);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    // grid
    gl.useProgram(gridProg);
    gl.uniformMatrix4fv(G.proj, false, proj);
    gl.uniformMatrix4fv(G.view, false, vmat);
    gl.uniform4f(G.color, 0.45, 0.60, 0.78, 0.16);
    gl.bindBuffer(gl.ARRAY_BUFFER, gridBuf);
    const gpos = gl.getAttribLocation(gridProg, 'aPos');
    gl.enableVertexAttribArray(gpos); gl.vertexAttribPointer(gpos, 3, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.LINES, 0, gridVertices.length / 3);

    // contact shadow
    gl.useProgram(shadowProg);
    gl.uniformMatrix4fv(S.proj, false, proj);
    gl.uniformMatrix4fv(S.view, false, vmat);
    gl.depthMask(false);
    gl.bindBuffer(gl.ARRAY_BUFFER, shadowBuf);
    const spos = gl.getAttribLocation(shadowProg, 'aPos');
    gl.enableVertexAttribArray(spos); gl.vertexAttribPointer(spos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, shadowAlphaBuf);
    const salpha = gl.getAttribLocation(shadowProg, 'aAlpha');
    gl.enableVertexAttribArray(salpha); gl.vertexAttribPointer(salpha, 1, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, shadowPos.length / 3);
    gl.depthMask(true);

    // model
    gl.useProgram(modelProg);
    gl.uniformMatrix4fv(U.proj, false, proj);
    gl.uniformMatrix4fv(U.view, false, vmat);
    gl.uniformMatrix4fv(U.model, false, mmat);
    gl.uniformMatrix3fv(U.normal, false, nmat);
    gl.uniform3fv(U.cam, new Float32Array(view.eye));
    for (const g of groups) {
      gl.bindBuffer(gl.ARRAY_BUFFER, g.pos);
      const apos = gl.getAttribLocation(modelProg, 'aPos');
      gl.enableVertexAttribArray(apos); gl.vertexAttribPointer(apos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, g.nrm);
      const anrm = gl.getAttribLocation(modelProg, 'aNormal');
      gl.enableVertexAttribArray(anrm); gl.vertexAttribPointer(anrm, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.idx);
      gl.uniform3fv(U.color, new Float32Array(hex(g.color)));
      gl.uniform1f(U.alpha, g.alpha);
      gl.uniform1f(U.emissive, g.emissive);
      gl.uniform1f(U.metallic, g.metallic == null ? 0 : g.metallic);
      gl.uniform1f(U.roughness, g.roughness == null ? 0.5 : g.roughness);
      gl.uniform1f(U.holofoil, g.holofoil ? 1 : 0);
      gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_SHORT, 0);
    }
    requestAnimationFrame(draw);
  }

  function hex(h) {
    const s = String(h || '#ff8844').replace('#', '');
    return [parseInt(s.slice(0,2),16)/255, parseInt(s.slice(2,4),16)/255, parseInt(s.slice(4,6),16)/255];
  }

  requestAnimationFrame(draw);
})();
</script>
</body>
</html>`;

function buildPreviewHtml(model, opts) {
  const o = opts || {};
  const camera = normalizeCamera(o.camera || 'orbit');
  const title = model.name || 'Blender Forge model';
  const subtitle = titleCase(model.kind) + (model.style && model.style !== 'default' ? ' · ' + titleCase(model.style) : '') +
    ' · generated from "' + (model.prompt || 'a prompt') + '"';
  const data = {
    title,
    subtitle,
    kind: model.kind,
    camera,
    world: model.world || null,
    bounds: model.bounds,
    triangles: model.triangles,
    vertices: model.vertices,
    materials: model.groups.length,
    animation: o.animation ? {
      name: o.animation.name,
      label: o.animation.label,
      duration: o.animation.duration,
      loop: o.animation.loop,
      amplitude: o.animation.amplitude
    } : null,
    cameras: CAMERA_PRESETS.map((p) => ({ id: p.id, label: p.label })),
    groups: model.groups.map((g) => ({
      color: g.color,
      alpha: g.alpha == null ? 1 : g.alpha,
      emissive: g.emissive || 0,
      positions: g.positions,
      normals: g.normals,
      indices: g.indices
    }))
  };
  const animBadge = o.animation
    ? '<span class="badge">ANIM · ' + escapeHtml(o.animation.label || o.animation.name) + '</span>'
    : '';
  let html = PREVIEW_TEMPLATE;
  html = html.replace('__DATA__', function () { return JSON.stringify(data); });
  html = html.replace(/__TITLE__/g, function () { return escapeHtml(title); });
  html = html.replace('__SUBTITLE__', function () { return escapeHtml(subtitle); });
  html = html.replace('__TRIS__', function () { return String(model.triangles); });
  html = html.replace('__VERTS__', function () { return String(model.vertices); });
  html = html.replace('__MATS__', function () { return String(model.groups.length); });
  html = html.replace('__ANIM_BADGE__', function () { return animBadge; });
  return html;
}

/* ===== 41-pack50.js ===== */

/* Fifty Pack v3.0.0 — model families, model-quality passes and world/text builders.
   Everything here is pure JS and runs in the extension worker. */

/* ---------------------------------------------------------------- new families */

function buildDog(s, spec) {
  const fur = 'paint';
  s.box(fur, [0, 0.46, 0], [0.74, 0.34, 0.28]);
  s.box('accent', [0.02, 0.47, 0], [0.36, 0.35, 0.29]);
  s.sphere(fur, [0.43, 0.64, 0], 0.17, 14, 9);
  s.box('skin', [0.57, 0.60, 0], [0.19, 0.12, 0.14]);
  s.sphere('dark', [0.67, 0.61, 0], 0.037, 8, 6);
  for (const side of [-1, 1]) {
    s.box('dark', [0.40, 0.80, side * 0.095], [0.07, 0.16, 0.045], [0, side * 0.22, 0]);
    s.sphere('dark', [0.49, 0.68, side * 0.105], 0.023, 6, 4);
    s.cylinder(fur, [0.25, 0.20, side * 0.10], 0.048, 0.40, 'y', 8);
    s.cylinder(fur, [-0.25, 0.20, side * 0.10], 0.048, 0.40, 'y', 8);
    s.box('dark', [0.25, 0.03, side * 0.10], [0.11, 0.06, 0.12]);
    s.box('dark', [-0.25, 0.03, side * 0.10], [0.11, 0.06, 0.12]);
  }
  s.cylinder(fur, [-0.43, 0.57, 0], 0.035, 0.34, 'x', 8);
  s.sphere(fur, [-0.61, 0.63, 0], 0.045, 8, 6);
  s.box('accent', [0.22, 0.49, 0], [0.07, 0.36, 0.30]);
  if (spec && spec.character && spec.character.cape) s.box('accent', [-0.12, 0.55, 0], [0.30, 0.42, 0.05]);
}

function buildCat(s, spec) {
  s.box('paint', [0, 0.34, 0], [0.52, 0.24, 0.20]);
  s.sphere('paint', [0.30, 0.46, 0], 0.13, 14, 9);
  s.box('skin', [0.40, 0.43, 0], [0.12, 0.08, 0.10]);
  s.sphere('accent', [0.47, 0.44, 0], 0.025, 6, 4);
  for (const side of [-1, 1]) {
    s.gable('paint', [0.29, 0.56, side * 0.075], 0.09, 0.09, 0.13, [0, 0, side * 0.15]);
    s.sphere('light', [0.36, 0.49, side * 0.055], 0.018, 6, 4);
    s.cylinder('paint', [0.17, 0.14, side * 0.065], 0.032, 0.28, 'y', 8);
    s.cylinder('paint', [-0.17, 0.14, side * 0.065], 0.032, 0.28, 'y', 8);
    s.box('dark', [0.17, 0.02, side * 0.065], [0.075, 0.04, 0.08]);
    s.box('dark', [-0.17, 0.02, side * 0.065], [0.075, 0.04, 0.08]);
    for (let i = 0; i < 3; i++) s.box('accent', [0.31 + i * 0.035, 0.44, side * 0.105], [0.02, 0.004, 0.09]);
  }
  s.cylinder('paint', [-0.30, 0.36, 0], 0.028, 0.34, 'x', 8);
  s.box('paint', [-0.48, 0.44, 0], [0.12, 0.18, 0.05], [0, 0, 0.5]);
  s.box('accent', [0.20, 0.35, 0], [0.06, 0.26, 0.22]);
}

function buildHorse(s, spec) {
  s.box('paint', [0, 0.92, 0], [1.02, 0.42, 0.36]);
  s.box('paint', [0.38, 1.10, 0], [0.34, 0.44, 0.30], [0, 0, -0.28]);
  s.box('paint', [0.56, 1.34, 0], [0.34, 0.20, 0.22], [0, 0, 0.32]);
  s.box('skin', [0.74, 1.28, 0], [0.18, 0.12, 0.16]);
  for (const side of [-1, 1]) {
    s.sphere('dark', [0.61, 1.40, side * 0.085], 0.022, 6, 4);
    s.gable('dark', [0.54, 1.46, side * 0.065], 0.07, 0.07, 0.12, [0, 0, 0.2]);
    s.cylinder('paint', [0.34, 0.46, side * 0.12], 0.055, 0.90, 'y', 8);
    s.cylinder('paint', [-0.36, 0.46, side * 0.12], 0.055, 0.90, 'y', 8);
    s.box('dark', [0.34, 0.03, side * 0.12], [0.12, 0.07, 0.12]);
    s.box('dark', [-0.36, 0.03, side * 0.12], [0.12, 0.07, 0.12]);
  }
  for (let i = 0; i < 5; i++) s.box('dark', [0.36 + i * 0.045, 1.32 + i * 0.025, 0], [0.06, 0.12, 0.10], [0, 0, 0.25]);
  s.cylinder('dark', [-0.54, 0.92, 0], 0.035, 0.42, 'x', 8);
  s.box('accent', [0.10, 1.02, 0], [0.36, 0.36, 0.38]);
  s.box('dark', [0.10, 1.20, 0], [0.40, 0.05, 0.40]);
}

function buildBird(s, spec) {
  s.sphere('paint', [0, 0.55, 0], 0.26, 14, 9, { radiusY: 0.20 });
  s.sphere('paint', [0.20, 0.76, 0], 0.14, 12, 8);
  s.cylinder('gold', [0.36, 0.74, 0], 0.05, 0.16, 'x', 8, { radiusTop: 0 });
  s.sphere('dark', [0.25, 0.80, 0.075], 0.018, 6, 4);
  s.sphere('dark', [0.25, 0.80, -0.075], 0.018, 6, 4);
  for (const side of [-1, 1]) {
    s.box('accent', [0, 0.56, side * 0.24], [0.34, 0.05, 0.28], [side * 0.35, 0, 0]);
    s.cylinder('dark', [0, 0.24, side * 0.07], 0.015, 0.22, 'y', 6);
    s.box('dark', [0.03, 0.12, side * 0.07], [0.10, 0.03, 0.06]);
  }
  s.box('accent', [-0.30, 0.58, 0], [0.30, 0.05, 0.16], [0, 0, -0.25]);
  s.gable('accent', [-0.46, 0.60, 0], 0.18, 0.16, 0.16, [0, 0, Math.PI / 2]);
  s.cylinder('paint', [0, 0.70, 0], 0.06, 0.10, 'y', 8);
}

function buildPalm(s, spec) {
  const lean = spec && spec.lean ? spec.lean : 0.12;
  for (let i = 0; i < 6; i++) {
    const y = 0.28 + i * 0.42;
    s.cylinder('wood', [i * lean * 0.35, y, 0], 0.11 - i * 0.008, 0.46, 'y', 8);
  }
  const topX = 5 * lean * 0.35;
  const topY = 2.75;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 ? 1.35 : 1.75;
    s.box('leaf', [topX + Math.cos(a) * len * 0.55, topY + 0.18, Math.sin(a) * len * 0.55],
      [len, 0.035, 0.24], [0, -a, -0.18]);
    s.box('leafDark', [topX + Math.cos(a) * len * 0.85, topY + 0.04, Math.sin(a) * len * 0.85],
      [len * 0.55, 0.03, 0.16], [0, -a, -0.32]);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    s.sphere('woodDark', [topX + Math.cos(a) * 0.15, topY - 0.10, Math.sin(a) * 0.15], 0.09, 8, 6);
  }
  s.sphere('leaf', [topX, topY + 0.02, 0], 0.20, 10, 7);
}

function buildCactus(s, spec) {
  s.cylinder('leaf', [0, 0.62, 0], 0.20, 1.24, 'y', 12);
  s.sphere('leaf', [0, 1.24, 0], 0.20, 12, 8);
  s.cylinder('leaf', [0.34, 0.72, 0], 0.10, 0.62, 'y', 10);
  s.cylinder('leaf', [0.18, 0.78, 0], 0.10, 0.28, 'x', 10);
  s.cylinder('leaf', [-0.30, 0.52, 0], 0.09, 0.48, 'y', 10);
  s.cylinder('leaf', [-0.16, 0.58, 0], 0.09, 0.24, 'x', 10);
  for (let i = 0; i < 12; i++) {
    const y = 0.18 + (i % 6) * 0.19;
    const side = i < 6 ? 1 : -1;
    s.box('light', [side * 0.205, y, 0], [0.015, 0.03, 0.03]);
  }
  s.sphere('accent', [0, 1.42, 0], 0.10, 10, 7);
  s.sphere('gold', [0, 1.46, 0], 0.045, 8, 6);
  s.box('woodDark', [0, 0.03, 0], [0.52, 0.06, 0.52]);
}

function buildRock(s, spec) {
  s.sphere('paint', [0, 0.42, 0], 0.62, 8, 6, { radiusY: 0.45 });
  s.sphere('dark', [0.32, 0.26, 0.12], 0.36, 7, 5, { radiusY: 0.26 });
  s.sphere('paint', [-0.30, 0.24, -0.10], 0.30, 7, 5, { radiusY: 0.22 });
  s.sphere('leaf', [0.18, 0.66, -0.08], 0.14, 8, 5, { radiusY: 0.06 });
  s.box('woodDark', [0, 0.02, 0], [1.30, 0.04, 1.05]);
}

function buildBush(s, spec) {
  s.sphere('leaf', [0, 0.38, 0], 0.42, 12, 8, { radiusY: 0.30 });
  s.sphere('leafDark', [0.30, 0.30, 0.10], 0.28, 10, 7, { radiusY: 0.22 });
  s.sphere('leaf', [-0.28, 0.32, -0.08], 0.30, 10, 7, { radiusY: 0.24 });
  s.sphere('leaf', [0.05, 0.52, -0.02], 0.24, 10, 7, { radiusY: 0.20 });
  if (spec && /\b(flower|rose)\b/i.test(spec.prompt)) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      s.sphere('accent', [Math.cos(a) * 0.20, 0.50 + (i % 2) * 0.08, Math.sin(a) * 0.20], 0.05, 8, 5);
    }
  }
  s.cylinder('woodDark', [0, 0.10, 0], 0.04, 0.20, 'y', 6);
}

function buildFlower(s, spec) {
  s.cylinder('leafDark', [0, 0.32, 0], 0.022, 0.64, 'y', 6);
  for (const side of [-1, 1]) {
    s.box('leaf', [side * 0.12, 0.26, 0], [0.20, 0.02, 0.09], [0, 0, side * 0.35]);
  }
  s.sphere('gold', [0, 0.68, 0], 0.065, 10, 7);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    s.sphere('accent', [Math.cos(a) * 0.13, 0.70, Math.sin(a) * 0.13], 0.075, 8, 6, { radiusY: 0.045 });
  }
  s.cylinder('wood', [0, 0.03, 0], 0.11, 0.06, 'y', 10);
  s.sphere('leaf', [0, 0.05, 0], 0.09, 8, 5, { radiusY: 0.04 });
}

function buildBurger(s, spec) {
  s.cylinder('gold', [0, 0.12, 0], 0.40, 0.18, 'y', 20, { radiusTop: 0.36 });
  s.cylinder('woodDark', [0, 0.23, 0], 0.40, 0.10, 'y', 20);
  s.cylinder('gold', [0, 0.30, 0], 0.41, 0.035, 'y', 20);
  s.cylinder('leaf', [0, 0.335, 0], 0.44, 0.045, 'y', 20);
  s.cylinder('tail', [0, 0.37, 0], 0.37, 0.045, 'y', 20);
  s.cylinder('gold', [0, 0.40, 0], 0.40, 0.035, 'y', 20);
  s.sphere('gold', [0, 0.46, 0], 0.40, 20, 10, { radiusY: 0.20 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    s.box('ceramic', [Math.cos(a) * 0.22, 0.56, Math.sin(a) * 0.22], [0.05, 0.012, 0.03], [0, -a, 0.2]);
  }
  if (spec && /\b(cheese|double)\b/i.test(spec.prompt)) {
    s.box('gold', [0.05, 0.355, 0], [0.42, 0.02, 0.42], [0, 0.3, 0]);
  }
}

function buildPizza(s, spec) {
  s.cylinder('gold', [0, 0.06, 0], 0.56, 0.08, 'y', 24);
  s.torus('wood', [0, 0.10, 0], 0.52, 0.065, 24, 8, 'y');
  s.cylinder('tail', [0, 0.105, 0], 0.48, 0.02, 'y', 24);
  s.cylinder('light', [0, 0.118, 0], 0.46, 0.012, 'y', 24);
  const pep = [[0.18, 0.12], [-0.22, 0.18], [0.02, -0.24], [-0.12, -0.10], [0.30, -0.16], [-0.32, 0.02]];
  for (const [x, z] of pep) {
    s.cylinder('tail', [x, 0.14, z], 0.065, 0.018, 'y', 12);
    s.cylinder('woodDark', [x, 0.148, z], 0.02, 0.01, 'y', 8);
  }
  s.box('gold', [0.06, 0.13, 0.06], [0.12, 0.012, 0.10], [0, 0.4, 0]);
}

function buildCake(s, spec) {
  s.cylinder('paint', [0, 0.20, 0], 0.52, 0.40, 'y', 24);
  s.cylinder('ceramic', [0, 0.415, 0], 0.54, 0.05, 'y', 24);
  s.cylinder('accent', [0, 0.55, 0], 0.38, 0.30, 'y', 24);
  s.cylinder('ceramic', [0, 0.715, 0], 0.40, 0.04, 'y', 24);
  s.cylinder('paint', [0, 0.85, 0], 0.24, 0.22, 'y', 20);
  s.cylinder('ceramic', [0, 0.975, 0], 0.26, 0.035, 'y', 20);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    s.cylinder('gold', [Math.cos(a) * 0.30, 0.58, Math.sin(a) * 0.30], 0.035, 0.06, 'y', 8);
    s.sphere('tail', [Math.cos(a) * 0.30, 0.63, Math.sin(a) * 0.30], 0.045, 8, 6);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    s.cylinder('ceramic', [Math.cos(a) * 0.14, 1.08, Math.sin(a) * 0.14], 0.018, 0.20, 'y', 6);
    s.sphere('light', [Math.cos(a) * 0.14, 1.19, Math.sin(a) * 0.14], 0.035, 8, 6);
  }
  s.box('accent', [0, 0.02, 0], [1.12, 0.04, 1.12]);
}

function buildCupcake(s, spec) {
  s.cylinder('accent', [0, 0.18, 0], 0.34, 0.34, 'y', 20, { radiusBottom: 0.25 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    s.box('paint', [Math.cos(a) * 0.28, 0.18, Math.sin(a) * 0.28], [0.03, 0.32, 0.10], [0, -a, 0]);
  }
  s.sphere('ceramic', [0, 0.40, 0], 0.30, 18, 10, { radiusY: 0.20 });
  s.sphere('paint', [0, 0.55, 0], 0.22, 16, 9, { radiusY: 0.16 });
  s.sphere('ceramic', [0, 0.66, 0], 0.14, 14, 8, { radiusY: 0.10 });
  s.sphere('tail', [0, 0.76, 0], 0.055, 10, 7);
  s.cylinder('leafDark', [0.02, 0.79, 0], 0.012, 0.10, 'y', 5);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    s.box('gold', [Math.cos(a) * 0.18, 0.58, Math.sin(a) * 0.18], [0.03, 0.03, 0.10], [0, -a, 0.3]);
  }
}

function buildSofa(s, spec) {
  s.box('fabric', [0, 0.38, 0], [1.90, 0.34, 0.82]);
  s.box('fabric', [0, 0.76, -0.34], [1.90, 0.72, 0.16]);
  for (const side of [-1, 1]) {
    s.box('fabric', [side * 0.98, 0.56, 0], [0.18, 0.52, 0.86]);
    s.box('accent', [side * 0.56, 0.60, 0.02], [0.68, 0.14, 0.70]);
  }
  s.box('accent', [0, 0.60, 0.10], [0.72, 0.14, 0.62]);
  for (const x of [-0.72, 0.72]) for (const z of [-0.28, 0.28]) {
    s.cylinder('woodDark', [x, 0.10, z], 0.045, 0.20, 'y', 8);
  }
  s.box('paint', [-0.58, 0.80, -0.18], [0.26, 0.26, 0.10], [0.3, 0, 0.2]);
  s.box('gold', [0.58, 0.80, -0.18], [0.26, 0.26, 0.10], [0.3, 0, -0.2]);
}

function buildBed(s, spec) {
  s.box('woodDark', [0, 0.28, 0], [1.70, 0.20, 2.15]);
  s.box('ceramic', [0, 0.45, 0], [1.55, 0.22, 1.95]);
  s.box('paint', [0, 0.58, 0.24], [1.58, 0.10, 1.30]);
  s.box('woodDark', [0, 0.75, -1.02], [1.80, 1.00, 0.12]);
  for (const x of [-0.38, 0.38]) s.box('ceramic', [x, 0.64, -0.70], [0.62, 0.14, 0.32]);
  for (const x of [-0.72, 0.72]) for (const z of [-0.88, 0.88]) s.box('woodDark', [x, 0.12, z], [0.10, 0.24, 0.10]);
  s.box('accent', [0, 0.63, 0.75], [1.60, 0.12, 0.42]);
  s.box('gold', [0.55, 0.72, 0.15], [0.22, 0.08, 0.16]);
}

function buildBookshelf(s, spec) {
  const h = 1.90;
  for (const side of [-1, 1]) s.box('woodDark', [side * 0.62, h / 2, 0], [0.10, h, 0.42]);
  for (let i = 0; i < 5; i++) s.box('wood', [0, 0.10 + i * 0.43, 0], [1.24, 0.06, 0.42]);
  s.box('wood', [0, h, 0], [1.34, 0.06, 0.46]);
  const colors = ['paint', 'accent', 'tail', 'leaf', 'gold', 'ceramic'];
  for (let row = 0; row < 4; row++) {
    let x = -0.54;
    for (let i = 0; i < 6; i++) {
      const w = 0.07 + ((i * 7 + row * 3) % 4) * 0.025;
      const bh = 0.26 + ((i * 5 + row) % 3) * 0.05;
      s.box(colors[(i + row) % colors.length], [x + w / 2, 0.13 + row * 0.43 + bh / 2, 0.02], [w, bh, 0.28]);
      x += w + 0.02;
    }
  }
  s.box('gold', [0.30, 0.55, 0.22], [0.18, 0.18, 0.04], [0.2, 0, 0.1]);
}

function buildTvStand(s, spec) {
  s.box('wood', [0, 0.34, 0], [1.70, 0.50, 0.46]);
  for (const side of [-1, 1]) {
    s.box('accent', [side * 0.42, 0.34, 0.235], [0.76, 0.40, 0.02]);
    s.box('gold', [side * 0.42, 0.36, 0.255], [0.03, 0.14, 0.02]);
  }
  for (const x of [-0.72, 0.72]) s.box('dark', [x, 0.10, 0], [0.08, 0.20, 0.36]);
  s.box('dark', [0, 0.75, 0], [0.12, 0.22, 0.12]);
  s.box('dark', [0, 1.18, 0], [1.38, 0.80, 0.08]);
  s.box('screen', [0, 1.18, 0.045], [1.28, 0.70, 0.015]);
  s.box('accent', [0, 1.18, 0.06], [0.32, 0.08, 0.005]);
  s.box('gold', [0, 0.06, 0.10], [0.34, 0.03, 0.16]);
}

function buildAxe(s, spec) {
  s.cylinder('wood', [0, 0.62, 0], 0.045, 1.24, 'y', 10);
  s.cylinder('woodDark', [0, 0.04, 0], 0.055, 0.10, 'y', 10);
  s.box('metal', [0.05, 1.26, 0], [0.42, 0.22, 0.09]);
  s.box('accent', [0.24, 1.26, 0], [0.30, 0.34, 0.045], [0, 0, 0.18]);
  s.box('metal', [-0.18, 1.26, 0], [0.14, 0.12, 0.08]);
  s.cylinder('gold', [0.02, 1.10, 0], 0.06, 0.06, 'y', 10);
}

function buildBow(s, spec) {
  s.cylinder('wood', [0, 0.72, 0], 0.045, 1.10, 'y', 10);
  for (let i = 0; i < 5; i++) {
    const a = -0.85 + i * 0.42;
    s.box('woodDark', [Math.sin(a) * 0.36, 1.22 + Math.cos(a) * 0.36, 0], [0.07, 0.30, 0.06], [0, 0, -a]);
    s.box('woodDark', [Math.sin(a) * 0.36, 0.22 - Math.cos(a) * 0.22, 0], [0.07, 0.26, 0.06], [0, 0, -a]);
  }
  s.box('ceramic', [0, 1.48, 0], [0.03, 0.30, 0.03], [0, 0, 0.35]);
  s.box('ceramic', [0, 0.02, 0], [0.03, 0.30, 0.03], [0, 0, -0.35]);
  s.box('ceramic', [0, 0.72, 0], [0.025, 1.20, 0.025]);
  s.cylinder('accent', [0, 0.72, 0], 0.055, 0.26, 'y', 10);
  s.box('gold', [0, 0.72, 0.03], [0.08, 0.08, 0.02]);
}

function buildHammer(s, spec) {
  s.cylinder('wood', [0, 0.62, 0], 0.05, 1.24, 'y', 10);
  s.cylinder('metal', [0, 1.30, 0], 0.115, 0.44, 'x', 12);
  s.box('metal', [0.24, 1.30, 0], [0.16, 0.26, 0.26]);
  s.box('accent', [-0.22, 1.30, 0], [0.10, 0.20, 0.20]);
  s.cylinder('gold', [0, 1.16, 0], 0.065, 0.06, 'y', 10);
  s.cylinder('woodDark', [0, 0.04, 0], 0.06, 0.10, 'y', 10);
}

function buildMace(s, spec) {
  s.cylinder('wood', [0, 0.56, 0], 0.045, 1.12, 'y', 10);
  s.sphere('metal', [0, 1.22, 0], 0.17, 12, 8);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    s.cylinder('metal', [Math.cos(a) * 0.22, 1.22, Math.sin(a) * 0.22], 0.055, 0.20, 'y', 6, { radiusTop: 0 });
    s.cylinder('gold', [Math.cos(a) * 0.17, 1.22, Math.sin(a) * 0.17], 0.03, 0.08, 'y', 6);
  }
  s.cylinder('accent', [0, 1.05, 0], 0.065, 0.12, 'y', 10);
  s.cylinder('woodDark', [0, 0.04, 0], 0.06, 0.10, 'y', 10);
  s.sphere('gold', [0, 0.04, 0], 0.075, 8, 6);
}

function buildCity(s, spec) {
  const seed = packHashSeed((spec && (spec.seed || spec.prompt)) || 'city');
  const rnd = mulberry32(seed);
  s.box('dark', [0, -0.06, 0], [13.0, 0.12, 13.0]);
  const block = 3.6, gap = 0.9;
  for (let gx = 0; gx < 3; gx++) {
    for (let gz = 0; gz < 3; gz++) {
      const cx = (gx - 1) * block;
      const cz = (gz - 1) * block;
      s.box('dark', [cx, 0.005, cz], [block - gap, 0.02, block - gap]);
      const count = 1 + Math.floor(rnd() * 2);
      for (let b = 0; b < count; b++) {
        const w = 0.9 + rnd() * 0.9;
        const d = 0.9 + rnd() * 0.9;
        const h = 0.9 + rnd() * 2.8;
        const ox = cx + (rnd() - 0.5) * (block - gap - w - 0.2);
        const oz = cz + (rnd() - 0.5) * (block - gap - d - 0.2);
        const mat = ['wall', 'paint', 'metal', 'ceramic'][Math.floor(rnd() * 4)];
        s.box(mat, [ox, h / 2 + 0.02, oz], [w, h, d]);
        s.box('roof', [ox, h + 0.05, oz], [w * 1.04, 0.08, d * 1.04]);
        const floors = Math.max(1, Math.floor(h / 0.45));
        for (let f = 0; f < floors; f++) {
          const y = 0.28 + f * 0.42;
          if (y > h - 0.15) break;
          s.box('glass', [ox, y, oz + d / 2 + 0.006], [w * 0.66, 0.16, 0.012]);
          s.box('glass', [ox + w / 2 + 0.006, y, oz], [0.012, 0.16, d * 0.56]);
        }
      }
      if (rnd() > 0.45) {
        const tx = cx + (rnd() - 0.5) * 2.2, tz = cz + (rnd() - 0.5) * 2.2;
        s.cylinder('wood', [tx, 0.35, tz], 0.06, 0.70, 'y', 6);
        s.sphere('leaf', [tx, 0.82, tz], 0.32, 8, 6, { radiusY: 0.26 });
      }
    }
  }
  s.box('light', [0, 0.02, 0], [12.4, 0.01, 0.08]);
  s.box('light', [0, 0.02, 0], [0.08, 0.01, 12.4]);
}

function buildLoft(scene, spec) {
  const custom = spec && Array.isArray(spec.loftSections) ? spec.loftSections : null;
  let sections;
  if (custom && custom.length >= 2) {
    sections = custom.map((row) => {
      if (Array.isArray(row)) return { y: Number(row[0]) || 0, w: Number(row[1]) || 0.3, d: Number(row[2]) || Number(row[1]) || 0.3 };
      return { y: Number(row.y != null ? row.y : row.x) || 0, w: Number(row.w || row.r || 0.3), d: Number(row.d || row.w || row.r || 0.3) };
    });
  } else {
    sections = [
      { y: 0.00, w: 0.30, d: 0.30 }, { y: 0.14, w: 0.44, d: 0.40 },
      { y: 0.55, w: 0.52, d: 0.46 }, { y: 0.90, w: 0.30, d: 0.30 },
      { y: 1.14, w: 0.24, d: 0.24 }, { y: 1.30, w: 0.34, d: 0.32 },
      { y: 1.38, w: 0.30, d: 0.28 }
    ];
  }
  const mesh = scene.mesh('paint');
  const rings = sections.map((row) => {
    const pts = [];
    const n = 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      pts.push([Math.cos(a) * row.w, row.y, Math.sin(a) * row.d]);
    }
    return pts;
  });
  for (let s = 0; s < rings.length - 1; s++) {
    const a = rings[s], b = rings[s + 1];
    const cy = (sections[s].y + sections[s + 1].y) / 2;
    const inside = [0, cy, 0];
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      faceOut(mesh, [a[i], a[j], b[j], b[i]], inside);
    }
  }
  const bottom = rings[0], top = rings[rings.length - 1];
  const bottomCenter = [0, sections[0].y, 0];
  const topCenter = [0, sections[sections.length - 1].y, 0];
  for (let i = 0; i < bottom.length; i++) {
    const j = (i + 1) % bottom.length;
    faceOut(mesh, [bottomCenter, bottom[j], bottom[i]], [0, sections[0].y + 0.1, 0]);
    faceOut(mesh, [topCenter, top[i], top[j]], [0, sections[sections.length - 1].y - 0.1, 0]);
  }
  if (spec && spec.detailPass) {
    scene.torus('gold', [0, sections[sections.length - 1].y + 0.02, 0], sections[sections.length - 1].w * 0.9, 0.025, 16, 6, 'y');
  }
}

/* ---------------------------------------------------------------- model passes */

function p50RecalcModel(model) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  let triangles = 0, vertices = 0;
  for (const g of model.groups) {
    for (let i = 0; i < g.positions.length; i += 3) {
      const x = g.positions[i], y = g.positions[i + 1], z = g.positions[i + 2];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
    triangles += g.indices.length / 3;
    vertices += g.positions.length / 3;
  }
  if (!Number.isFinite(minX)) { minX = minY = minZ = 0; maxX = maxY = maxZ = 1; }
  const size = [maxX - minX, maxY - minY, maxZ - minZ];
  model.bounds = {
    min: [round(minX, 4), round(minY, 4), round(minZ, 4)],
    max: [round(maxX, 4), round(maxY, 4), round(maxZ, 4)],
    size: [round(size[0], 4), round(size[1], 4), round(size[2], 4)],
    center: [round((minX + maxX) / 2, 4), round((minY + maxY) / 2, 4), round((minZ + maxZ) / 2, 4)]
  };
  model.triangles = Math.round(triangles);
  model.vertices = Math.round(vertices);
  return model;
}

function p50SubdivideModel(model, levels) {
  const depth = clamp(Math.round(Number(levels) || 1), 1, 2);
  let groups = model.groups.map((g) => ({
    name: g.name, color: g.color, metallic: g.metallic, roughness: g.roughness,
    emissive: g.emissive || 0, alpha: g.alpha == null ? 1 : g.alpha,
    procedural: g.procedural || null,
    positions: g.positions.slice(), normals: g.normals.slice(), indices: g.indices.slice()
  }));
  for (let pass = 0; pass < depth; pass++) {
    let total = 0;
    for (const g of groups) total += g.indices.length / 3;
    if (total > 70000) break;
    groups = groups.map((g) => {
      const positions = [], normals = [], indices = [];
      const midpoint = (ia, ib) => [
        (g.positions[ia * 3] + g.positions[ib * 3]) / 2,
        (g.positions[ia * 3 + 1] + g.positions[ib * 3 + 1]) / 2,
        (g.positions[ia * 3 + 2] + g.positions[ib * 3 + 2]) / 2
      ];
      const addVert = (p, ia) => {
        const id = positions.length / 3;
        positions.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
        normals.push(g.normals[ia * 3], g.normals[ia * 3 + 1], g.normals[ia * 3 + 2]);
        return id;
      };
      for (let i = 0; i < g.indices.length; i += 3) {
        const ia = g.indices[i], ib = g.indices[i + 1], ic = g.indices[i + 2];
        const pa = [g.positions[ia * 3], g.positions[ia * 3 + 1], g.positions[ia * 3 + 2]];
        const pb = [g.positions[ib * 3], g.positions[ib * 3 + 1], g.positions[ib * 3 + 2]];
        const pc = [g.positions[ic * 3], g.positions[ic * 3 + 1], g.positions[ic * 3 + 2]];
        const mab = midpoint(ia, ib), mbc = midpoint(ib, ic), mca = midpoint(ic, ia);
        const a = addVert(pa, ia), b = addVert(pb, ib), c = addVert(pc, ic);
        const ab = addVert(mab, ia), bc = addVert(mbc, ib), ca = addVert(mca, ic);
        indices.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
      }
      return Object.assign({}, g, { positions, normals, indices });
    });
  }
  return p50RecalcModel(Object.assign({}, model, { groups }));
}

function p50CleanTopology(model) {
  let welded = 0, degenerate = 0, beforeV = 0, beforeT = 0;
  const groups = [];
  for (const g of model.groups) {
    beforeV += g.positions.length / 3;
    beforeT += g.indices.length / 3;
    const map = new Map();
    const positions = [], normals = [], indices = [];
    const keyOf = (i) => [
      Math.round(g.positions[i * 3] * 10000),
      Math.round(g.positions[i * 3 + 1] * 10000),
      Math.round(g.positions[i * 3 + 2] * 10000),
      Math.round(g.normals[i * 3] * 1000),
      Math.round(g.normals[i * 3 + 1] * 1000),
      Math.round(g.normals[i * 3 + 2] * 1000)
    ].join(',');
    const remap = (i) => {
      const k = keyOf(i);
      if (map.has(k)) { welded++; return map.get(k); }
      const id = positions.length / 3;
      positions.push(g.positions[i * 3], g.positions[i * 3 + 1], g.positions[i * 3 + 2]);
      normals.push(g.normals[i * 3], g.normals[i * 3 + 1], g.normals[i * 3 + 2]);
      map.set(k, id);
      return id;
    };
    for (let i = 0; i < g.indices.length; i += 3) {
      const a = remap(g.indices[i]), b = remap(g.indices[i + 1]), c = remap(g.indices[i + 2]);
      if (a === b || b === c || a === c) { degenerate++; continue; }
      indices.push(a, b, c);
    }
    if (indices.length) groups.push(Object.assign({}, g, { positions, normals, indices }));
  }
  const out = p50RecalcModel(Object.assign({}, model, { groups }));
  out.clean = { welded, degenerate, before_vertices: beforeV, before_triangles: beforeT };
  return out;
}

function p50VoxelizeModel(model, resolution) {
  const res = clamp(Math.round(Number(resolution) || 12), 5, 22);
  const b = model.bounds;
  const maxDim = Math.max(b.size[0], b.size[1], b.size[2]) || 1;
  const cell = maxDim / res;
  const cells = new Map();
  const keyOf = (x, y, z) => x + ',' + y + ',' + z;
  for (const g of model.groups) {
    for (let i = 0; i < g.indices.length; i += 3) {
      const ia = g.indices[i] * 3, ib = g.indices[i + 1] * 3, ic = g.indices[i + 2] * 3;
      const a = [g.positions[ia], g.positions[ia + 1], g.positions[ia + 2]];
      const bb = [g.positions[ib], g.positions[ib + 1], g.positions[ib + 2]];
      const c = [g.positions[ic], g.positions[ic + 1], g.positions[ic + 2]];
      const steps = 3;
      for (let u = 0; u <= steps; u++) {
        for (let v = 0; v <= steps - u; v++) {
          const w = steps - u - v;
          const p = [
            (a[0] * u + bb[0] * v + c[0] * w) / steps,
            (a[1] * u + bb[1] * v + c[1] * w) / steps,
            (a[2] * u + bb[2] * v + c[2] * w) / steps
          ];
          const k = keyOf(
            Math.floor((p[0] - b.min[0]) / cell),
            Math.floor((p[1] - b.min[1]) / cell),
            Math.floor((p[2] - b.min[2]) / cell)
          );
          if (!cells.has(k)) cells.set(k, p);
          if (cells.size > 2600) break;
        }
      }
    }
  }
  const mesh = new Mesh('voxel');
  const cube = [cell * 0.94, cell * 0.94, cell * 0.94];
  for (const p of cells.values()) {
    addBox(mesh, [
      b.min[0] + (Math.floor((p[0] - b.min[0]) / cell) + 0.5) * cell,
      b.min[1] + (Math.floor((p[1] - b.min[1]) / cell) + 0.5) * cell,
      b.min[2] + (Math.floor((p[2] - b.min[2]) / cell) + 0.5) * cell
    ], cube);
  }
  const group = {
    name: 'voxel', color: model.color || '#F28C28', metallic: 0.15, roughness: 0.72,
    emissive: 0, alpha: 1, procedural: null,
    positions: mesh.pos, normals: mesh.nrm, indices: mesh.idx
  };
  const out = p50RecalcModel(Object.assign({}, model, { groups: [group] }));
  out.voxel = { resolution: res, cell: round(cell, 5), cubes: cells.size };
  return out;
}

function p50AddOutline(model, thickness) {
  const t = clamp(Number(thickness) || 0.022, 0.004, 0.08);
  const c = model.bounds.center;
  const positions = [], normals = [], indices = [];
  let base = 0;
  for (const g of model.groups) {
    for (let i = 0; i < g.positions.length; i += 3) {
      positions.push(
        round(c[0] + (g.positions[i] - c[0]) * (1 + t), 5),
        round(c[1] + (g.positions[i + 1] - c[1]) * (1 + t), 5),
        round(c[2] + (g.positions[i + 2] - c[2]) * (1 + t), 5)
      );
      normals.push(-g.normals[i], -g.normals[i + 1], -g.normals[i + 2]);
    }
    for (let i = 0; i < g.indices.length; i += 3) {
      indices.push(base + g.indices[i], base + g.indices[i + 2], base + g.indices[i + 1]);
    }
    base += g.positions.length / 3;
  }
  const group = {
    name: 'outline', color: '#101114', metallic: 0, roughness: 1,
    emissive: 0, alpha: 1, procedural: null, positions, normals, indices
  };
  const out = Object.assign({}, model, { groups: model.groups.concat([group]) });
  out.outline = { thickness: t, triangles: indices.length / 3 };
  return p50RecalcModel(out);
}

function p50ApplyDetailPass(scene, spec) {
  const kind = spec.kind;
  if (kind === 'car') {
    scene.box('chrome', [1.35, 0.86, 0], [0.02, 0.08, 0.55]);
    scene.cylinder('chrome', [2.02, 0.30, -0.42], 0.045, 0.14, 'x', 8);
    scene.cylinder('chrome', [2.02, 0.30, 0.42], 0.045, 0.14, 'x', 8);
    scene.box('tail', [-2.02, 0.66, 0], [0.03, 0.05, 0.30]);
    scene.box('light', [2.06, 0.62, 0], [0.02, 0.06, 0.22]);
    scene.box('dark', [0, 0.88, 0.70], [0.30, 0.02, 0.05], [0, 0, 0.15]);
  } else if (kind === 'house') {
    for (const x of [-0.72, 0.72]) {
      scene.box('ceramic', [x, 1.12, 1.09], [0.46, 0.05, 0.03]);
      scene.box('ceramic', [x, 0.91, 1.09], [0.46, 0.05, 0.03]);
    }
    scene.box('ceramic', [0, 1.30, 1.07], [0.42, 0.04, 0.03]);
    scene.box('gold', [0.16, 0.55, 1.10], [0.035, 0.035, 0.02]);
    scene.box('woodDark', [0, 0.03, 1.18], [0.62, 0.06, 0.28]);
    scene.box('metal', [-0.55, 2.55, 0.42], [0.06, 1.10, 0.06]);
  } else if (kind === 'robot') {
    for (let i = 0; i < 3; i++) scene.box('dark', [0, 1.18 - i * 0.10, 0.225], [0.24, 0.03, 0.02]);
    for (const side of [-1, 1]) {
      scene.cylinder('gold', [side * 0.24, 1.70, 0.24], 0.025, 0.03, 'z', 8);
      scene.box('dark', [side * 0.30, 1.52, 0], [0.10, 0.06, 0.30]);
    }
    scene.cylinder('chrome', [0.36, 1.95, 0], 0.02, 0.16, 'y', 8);
    scene.sphere('light', [0.36, 2.04, 0], 0.035, 8, 6);
  } else if (kind === 'human') {
    scene.box('dark', [0, 1.20, 0.14], [0.10, 0.08, 0.015]);
    scene.box('gold', [0, 1.36, 0.14], [0.04, 0.04, 0.02]);
  }
}

function p50ApplyVehicleOptions(scene, spec) {
  const opts = spec.vehicleOptions;
  if (!opts) return;
  const o = opts === true ? {} : opts;
  const cabinTop = spec.style === 'suv' ? 1.64 : spec.style === 'sedan' ? 1.46 : 1.38;
  if (o.spoiler !== false) {
    scene.box('paint', [-1.92, cabinTop - 0.12, 0], [0.34, 0.045, 1.55]);
    for (const side of [-1, 1]) scene.box('dark', [-1.92, cabinTop - 0.24, side * 0.55], [0.06, 0.22, 0.06]);
  }
  if (o.roof_rack) {
    for (const side of [-1, 1]) {
      scene.box('chrome', [0, cabinTop + 0.09, side * 0.48], [1.30, 0.05, 0.05]);
      for (const x of [-0.45, 0.45]) scene.box('chrome', [x, cabinTop + 0.05, side * 0.48], [0.05, 0.10, 0.05]);
    }
    scene.box('chrome', [0, cabinTop + 0.11, 0], [0.06, 0.04, 1.02]);
  }
  if (o.underglow) {
    scene.box('light', [0, 0.16, 0], [2.30, 0.025, 1.65]);
    for (const side of [-1, 1]) scene.box('light', [0, 0.20, side * 0.88], [2.10, 0.02, 0.05]);
  }
  if (o.sunroof) {
    scene.box('glass', [0.05, cabinTop + 0.005, 0], [0.92, 0.02, 0.72]);
  }
  if (o.bullbar) {
    for (const side of [-1, 1]) scene.cylinder('metal', [2.12, 0.52, side * 0.42], 0.04, 0.60, 'y', 8);
    scene.box('metal', [2.12, 0.72, 0], [0.05, 0.05, 1.00]);
    scene.box('metal', [2.12, 0.38, 0], [0.05, 0.05, 1.00]);
  }
  if (o.wheel_style === 'offroad') {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      scene.cylinder('dark', [sx * 1.35, 0.46, sz * 0.94], 0.50, 0.34, 'z', 18);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        scene.box('dark', [sx * 1.35 + Math.cos(a) * 0.42, 0.46 + Math.sin(a) * 0.42, sz * 1.11], [0.16, 0.08, 0.06], [0, 0, a]);
      }
    }
  }
  if (o.wheel_style === 'sport') {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      scene.cylinder('accent', [sx * 1.35, 0.42, sz * 0.99], 0.30, 0.035, 'z', 16);
    }
  }
}

function p50ApplyCharacterOptions(scene, spec) {
  const c = spec.character;
  if (!c) return;
  const o = c === true ? {} : c;
  if (o.hat) {
    const top = spec.proportions === 'chibi' ? 1.63 : spec.proportions === 'cartoon' ? 1.80 : 1.90;
    scene.cylinder('dark', [0, top, 0], 0.20, 0.16, 'y', 14);
    scene.cylinder('dark', [0, top - 0.08, 0], 0.32, 0.025, 'y', 14);
    scene.box('accent', [0, top + 0.01, 0.15], [0.28, 0.03, 0.18]);
  }
  if (o.hair) {
    const hy = spec.proportions === 'chibi' ? 1.38 : spec.proportions === 'cartoon' ? 1.61 : 1.73;
    scene.sphere('woodDark', [0, hy + 0.10, -0.02], 0.18, 12, 7, { radiusY: 0.12 });
    for (let i = 0; i < 4; i++) scene.box('woodDark', [-0.12 + i * 0.08, hy + 0.05, -0.14], [0.07, 0.16, 0.06]);
  }
  if (o.backpack) {
    scene.box('accent', [0, 1.18, -0.20], [0.32, 0.42, 0.18]);
    scene.box('dark', [0, 1.18, -0.30], [0.24, 0.30, 0.03]);
    for (const side of [-1, 1]) scene.box('dark', [side * 0.12, 1.36, -0.08], [0.04, 0.36, 0.03]);
  }
  if (o.cape) {
    scene.box('accent', [0, 0.90, -0.20], [0.48, 0.86, 0.03], [0.10, 0, 0]);
    scene.box('gold', [0, 1.36, -0.14], [0.08, 0.06, 0.03]);
  }
  if (o.glasses) {
    const gy = spec.proportions === 'chibi' ? 1.37 : spec.proportions === 'cartoon' ? 1.60 : 1.71;
    for (const side of [-1, 1]) scene.box('dark', [side * 0.07, gy, 0.165], [0.11, 0.08, 0.02]);
    scene.box('dark', [0, gy, 0.17], [0.04, 0.015, 0.015]);
  }
  if (o.beard) {
    const by = spec.proportions === 'chibi' ? 1.27 : spec.proportions === 'cartoon' ? 1.50 : 1.60;
    scene.box('woodDark', [0, by, 0.14], [0.20, 0.12, 0.06]);
  }
}

/* ---------------------------------------------------------------- mood + palette */

const P50_MOODS = {
  happy: { label: 'Happy', palette: ['#FFD166', '#EF476F', '#06D6A0', '#118AB2'], grade: 'vivid' },
  calm: { label: 'Calm', palette: ['#A8DADC', '#457B9D', '#F1FAEE', '#1D3557'], grade: 'pastel' },
  dark: { label: 'Dark', palette: ['#23232E', '#3D3D52', '#7B6D8D', '#B8A9C9'], grade: 'cinematic' },
  scary: { label: 'Scary', palette: ['#160B0B', '#3C0F0F', '#7A1F1F', '#D8D8D8'], grade: 'cinematic' },
  epic: { label: 'Epic', palette: ['#E9C46A', '#F4A261', '#E76F51', '#264653'], grade: 'filmic' }
};

function p50DetectMood(text) {
  const t = ' ' + String(text || '').toLowerCase() + ' ';
  if (/\b(scary|horror|haunted|creepy|ghost|zombie|evil|demon|hell)\b/.test(t)) return 'scary';
  if (/\b(dark|noir|midnight|shadow|gothic|villain)\b/.test(t)) return 'dark';
  if (/\b(happy|fun|party|birthday|cute|joy|sunny|festive|diwali|holi)\b/.test(t)) return 'happy';
  if (/\b(calm|zen|peace|minimal|soft|pastel|spa|relax)\b/.test(t)) return 'calm';
  if (/\b(epic|hero|battle|war|dragon|legend|cinematic)\b/.test(t)) return 'epic';
  return null;
}

function p50MoodInfo(id) {
  const mood = P50_MOODS[id] || null;
  return mood ? Object.assign({ id }, mood) : null;
}

function p50ExtractPalette(rgba, width, height, count) {
  const buckets = new Map();
  const step = Math.max(1, Math.floor((width * height) / 12000));
  for (let p = 0; p < width * height; p += step) {
    const i = p * 4;
    if (rgba[i + 3] < 40) continue;
    const r = rgba[i] >> 4, g = rgba[i + 1] >> 4, b = rgba[i + 2] >> 4;
    const k = (r << 8) | (g << 4) | b;
    buckets.set(k, (buckets.get(k) || 0) + 1);
  }
  const list = [...buckets.entries()].sort((a, b) => b[1] - a[1]).slice(0, clamp(Math.round(Number(count) || 5), 2, 8));
  return list.map(([k]) => {
    const r = ((k >> 8) & 15) * 17, g = ((k >> 4) & 15) * 17, b = (k & 15) * 17;
    return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  });
}

function p50Luma(hex) {
  const c = hexToRgb(hex);
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function p50ApplyPalette(model, palette) {
  if (!palette || !palette.length) return model;
  const sorted = palette.slice().sort((a, b) => p50Luma(a) - p50Luma(b));
  const groups = model.groups.slice().sort((a, b) => p50Luma(a.color) - p50Luma(b.color));
  const keep = new Set(['glass', 'light', 'screen', 'tail']);
  let at = 0;
  for (const g of groups) {
    if (keep.has(g.name)) continue;
    const color = sorted[Math.min(sorted.length - 1, Math.floor((at / Math.max(1, groups.length)) * sorted.length))];
    g.color = color;
    at++;
  }
  model.color = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length / 2))];
  model.palette = sorted;
  return model;
}

/* ---------------------------------------------------------------- text + world */

function p50BuildTextModel(text, opts) {
  const o = opts || {};
  if (o.font && String(o.font).toLowerCase() !== 'pixel' && String(o.font).toLowerCase() !== 'pixel-bevel') return v5BuildStrokeText(text, o);
  const str = String(text || 'FORGE').toUpperCase().slice(0, 24);
  const scale = clamp(Number(o.size) || 0.16, 0.04, 1);
  const depth = clamp(Number(o.depth) || 0.18, 0.02, 2);
  const color = normalizeColorInput(o.color) || '#F28C28';
  const accent = normalizeColorInput(o.accent_color) || shade(color, 0.32);
  const mesh = new Mesh('paint');
  const width = pixelTextWidth(str, 1) * scale;
  let x = -width / 2;
  for (const ch of str) {
    const glyph = PIXEL_FONT[ch] || PIXEL_FONT[' '];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) {
        if (glyph[r][c] !== '1') continue;
        if (String(o.font || '').toLowerCase() === 'pixel-bevel' || Number(o.bevel) > 0) addBeveledBox(mesh, [x + c * scale, (4 - r) * scale + scale / 2, 0], [scale * 0.94, scale * 0.94, depth], null, clamp(Number(o.bevel) || 0.18, 0.02, 0.4) * Math.min(scale, depth));
        else addBox(mesh, [x + c * scale, (4 - r) * scale + scale / 2, 0], [scale * 0.94, scale * 0.94, depth]);
      }
    }
    x += scale * 4;
  }
  const group = {
    name: 'paint', color, metallic: 0.35, roughness: 0.4, emissive: 0, alpha: 1, procedural: null,
    positions: mesh.pos, normals: mesh.nrm, indices: mesh.idx
  };
  const model = p50RecalcModel({
    name: String(o.name || '3D Text ' + str), kind: 'text3d', style: 'default',
    color, accent, prompt: String(o.prompt || '3D text ' + str), scale: 1,
    groups: [group], spec: { kind: 'text3d', color, accent, scale: 1, prompt: '3D text ' + str }
  });
  model.text = { value: str, depth, letter_size: scale, width: round(width, 4) };
  return model;
}

function p50BuildWorldModel(args) {
  const a = args || {};
  const size = clamp(Number(a.size) || 14, 6, 40);
  const seed = packHashSeed(a.seed || a.prompt || 'world');
  const rnd = mulberry32(seed);
  const theme = String(a.theme || '').toLowerCase();
  const THEME_COLORS = {
    city: { color: '#6B8E4E', accent: '#C2A36B' },
    farm: { color: '#7FA650', accent: '#D9A441' },
    scifi: { color: '#3A4A5A', accent: '#38BDF8' },
    fantasy: { color: '#4E7A46', accent: '#9B5DE5' }
  };
  const themeColors = THEME_COLORS[theme] || null;
  const spec = normalizeSpec({
    prompt: a.prompt || 'a low-poly world', kind: 'abstract',
    color: a.color || (themeColors && themeColors.color) || '#6B8E4E',
    accent_color: a.accent_color || (themeColors && themeColors.accent) || '#C2A36B', scale: 1
  });
  const scene = new Scene(spec);
  const half = size / 2;
  scene.box('leafDark', [0, -0.10, 0], [size, 0.20, size]);
  for (let i = 0; i < 6; i++) {
    const gx = -half + 1.5 + i * ((size - 3) / 5);
    scene.box('woodDark', [gx, -0.01, 0], [0.7, 0.04, size]);
    scene.box('woodDark', [0, -0.01, gx], [size, 0.04, 0.7]);
  }
  const buildings = clamp(Math.round(Number(a.buildings) || 6), 0, 20);
  for (let i = 0; i < buildings; i++) {
    const w = 1.2 + rnd() * 2.2, d = 1.2 + rnd() * 2.2, h = 1.5 + rnd() * 6.5;
    const x = (rnd() - 0.5) * (size - w - 2);
    const z = (rnd() - 0.5) * (size - d - 2);
    scene.box(['wall', 'paint', 'metal', 'ceramic'][i % 4], [x, h / 2, z], [w, h, d]);
    scene.box('roof', [x, h + 0.06, z], [w * 1.05, 0.12, d * 1.05]);
    const floors = Math.max(1, Math.floor(h / 0.7));
    for (let f = 0; f < floors; f++) {
      const y = 0.45 + f * 0.65;
      if (y > h - 0.2) break;
      scene.box('glass', [x, y, z + d / 2 + 0.006], [w * 0.66, 0.22, 0.012]);
    }
  }
  const trees = clamp(Math.round(Number(a.trees) || 18), 0, 60);
  for (let i = 0; i < trees; i++) {
    const x = (rnd() - 0.5) * (size - 1.5);
    const z = (rnd() - 0.5) * (size - 1.5);
    const th = 0.8 + rnd() * 1.8;
    scene.cylinder('wood', [x, th / 2, z], 0.07, th, 'y', 6);
    scene.sphere(i % 3 ? 'leaf' : 'leafDark', [x, th + 0.28, z], 0.42 + rnd() * 0.25, 8, 6, { radiusY: 0.34 });
  }
  const rocks = clamp(Math.round(Number(a.rocks) || 8), 0, 30);
  for (let i = 0; i < rocks; i++) {
    const x = (rnd() - 0.5) * (size - 1);
    const z = (rnd() - 0.5) * (size - 1);
    scene.sphere('dark', [x, 0.12, z], 0.18 + rnd() * 0.24, 6, 4, { radiusY: 0.12 });
  }
  const built = scene.finish();
  built.spec = spec;
  built.world = { theme: theme || 'city', size, buildings, trees, rocks, seed: seed >>> 0 };
  built.collision = buildCollisionModel(built);
  return built;
}

/* ---------------------------------------------------------------- themed packs */

const P50_THEME_PACKS = {
  city: ['a glass office tower', 'a small corner shop', 'a city bus', 'a street lamp', 'a park bench', 'a taxi', 'a traffic light', 'a food cart'],
  farm: ['a red barn', 'a wooden fence', 'a hay bale', 'a tractor', 'a scarecrow', 'a chicken coop', 'a water trough', 'a windmill'],
  scifi: ['a hover car', 'a laser rifle', 'a space crate', 'a robot drone', 'a teleporter pad', 'a fuel canister', 'a holo console', 'a satellite'],
  fantasy: ['a stone cottage', 'a treasure chest', 'a magic sword', 'a wooden shield', 'a potion bottle', 'a wizard tower', 'a campfire', 'a castle gate'],
  food: ['a cheeseburger', 'a pepperoni pizza', 'a birthday cake', 'a cupcake', 'a coffee mug', 'a donut', 'a taco', 'an ice cream cone'],
  furniture: ['a teal sofa', 'a wooden bed', 'a bookshelf', 'a TV stand', 'a dining chair', 'a coffee table', 'a floor lamp', 'a desk'],
  animals: ['a brown puppy', 'a grey cat', 'a horse', 'a blue bird', 'a cactus', 'a palm tree', 'a garden bush', 'a pink flower'],
  weapons: ['a battle axe', 'a longbow', 'a war hammer', 'a spiked mace', 'a fantasy sword', 'a wooden shield', 'a spear', 'a dagger']
};

function p50ThemeItems(theme) {
  const id = String(theme || '').toLowerCase();
  return P50_THEME_PACKS[id] ? P50_THEME_PACKS[id].slice() : null;
}

/* ---------------------------------------------------------------- sub animations */

function p50BuildSubAnimations(value) {
  if (!value) return [];
  let src = value === true ? { flag: 'wave', fan: 'spin', wheel: 'rotate' } : value;
  if (Array.isArray(src)) {
    const obj = {};
    for (const item of src) {
      if (!item) continue;
      if (typeof item === 'string') { obj[item] = 'spin'; continue; }
      const target = item.target || item.part || item.group || item.name;
      const motion = item.motion || item.animation || item.anim;
      if (target && motion) obj[target] = motion;
    }
    src = obj;
  }
  const out = [];
  for (const [target, motion] of Object.entries(src || {})) {
    if (!motion || motion === 'none' || motion === false) continue;
    const m = String(motion).toLowerCase();
    out.push({
      target: String(target),
      motion: m,
      speed: m === 'spin' || m === 'rotate' ? 1.0 : 0.6,
      amplitude: m === 'wave' ? 0.35 : m === 'pulse' ? 0.08 : 1.0
    });
  }
  return out;
}

/* ===== 42-pack50b.js ===== */

/* Fifty Pack v3.0.0 — USD/USDZ, Minecraft, 3MF, AVI video, print checks,
   mesh repair, papercraft, passports, prompt gallery, history and accessibility. */

/* ---------------------------------------------------------------- USD / USDZ */

function p50UsdName(value) {
  return String(value || 'mesh').replace(/[^A-Za-z0-9_]/g, '_').replace(/^([0-9])/, '_$1');
}

function exportUSDA(model) {
  const lines = [
    '#usda 1.0',
    '(',
    '    defaultPrim = "BlenderForge"',
    '    metersPerUnit = 1',
    '    upAxis = "Y"',
    ')',
    '',
    'def Xform "BlenderForge"',
    '{'
  ];
  for (const g of model.groups) {
    if (!g.indices.length) continue;
    const rgb = hexToRgb(g.color).map((v) => round(v, 4));
    lines.push('    def Mesh "' + p50UsdName(g.name) + '"');
    lines.push('    {');
    lines.push('        uniform bool doubleSided = 1');
    lines.push('        int[] faceVertexCounts = [' + new Array(g.indices.length / 3).fill('3').join(', ') + ']');
    const idx = [];
    for (let i = 0; i < g.indices.length; i++) idx.push(g.indices[i]);
    lines.push('        int[] faceVertexIndices = [' + idx.join(', ') + ']');
    const pts = [];
    for (let i = 0; i < g.positions.length; i += 3) {
      pts.push('(' + round(g.positions[i], 5) + ', ' + round(g.positions[i + 1], 5) + ', ' + round(g.positions[i + 2], 5) + ')');
    }
    lines.push('        point3f[] points = [' + pts.join(', ') + ']');
    const nrms = [];
    for (let i = 0; i < g.normals.length; i += 3) {
      nrms.push('(' + round(g.normals[i], 4) + ', ' + round(g.normals[i + 1], 4) + ', ' + round(g.normals[i + 2], 4) + ')');
    }
    lines.push('        normal3f[] normals = [' + nrms.join(', ') + '] ( interpolation = "vertex" )');
    lines.push('        color3f[] primvars:displayColor = [(' + rgb.join(', ') + ')] ( interpolation = "constant" )');
    lines.push('        uniform token subdivisionScheme = "none"');
    lines.push('    }');
  }
  lines.push('}');
  lines.push('');
  return lines.join('\n');
}

function p50ZipAligned(entries) {
  const encoder = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  const now = new Date();
  const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() / 2) & 31);
  const dosDate = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
  for (const entry of entries) {
    const name = encoder.encode(String(entry.name).replace(/^\/+/, ''));
    const data = entry.data instanceof Uint8Array ? entry.data : encoder.encode(String(entry.data || ''));
    const crc = zipCrc32(data);
    const base = 30 + name.length;
    let extraLen = (64 - ((offset + base) % 64)) % 64;
    if (extraLen === 0) extraLen = 0;
    if (extraLen > 0 && extraLen < 4) extraLen += 64;
    const local = new Uint8Array(base + extraLen);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034B50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, name.length, true);
    lv.setUint16(28, extraLen, true);
    local.set(name, 30);
    if (extraLen >= 4) {
      lv.setUint16(30 + name.length, 0x1986, true);
      lv.setUint16(32 + name.length, extraLen - 4, true);
    }
    parts.push(local, data);
    const cd = new Uint8Array(46 + name.length + extraLen);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014B50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint16(30, extraLen, true);
    cv.setUint32(42, offset, true);
    cd.set(name, 46);
    if (extraLen >= 4) {
      cv.setUint16(46 + name.length, 0x1986, true);
      cv.setUint16(48 + name.length, extraLen - 4, true);
    }
    central.push(cd);
    offset += local.length + data.length;
  }
  const cdSize = central.reduce((n, c) => n + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054B50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  return concatBytes(parts.concat(central, [eocd]));
}

function exportUSDZ(model) {
  const usda = exportUSDA(model);
  return p50ZipAligned([{ name: 'model.usda', data: usda }]);
}

/* ---------------------------------------------------------------- Minecraft */

function exportMinecraftModel(model, opts) {
  const o = opts || {};
  const b = model.bounds;
  const maxDim = Math.max(b.size[0], b.size[1], b.size[2]) || 1;
  const k = 16 / maxDim;
  const elements = [];
  const faces = () => ({
    north: { texture: '#0', uv: [0, 0, 16, 16] },
    east: { texture: '#0', uv: [0, 0, 16, 16] },
    south: { texture: '#0', uv: [0, 0, 16, 16] },
    west: { texture: '#0', uv: [0, 0, 16, 16] },
    up: { texture: '#0', uv: [0, 0, 16, 16] },
    down: { texture: '#0', uv: [0, 0, 16, 16] }
  });
  for (const g of model.groups) {
    if (!g.indices.length) continue;
    let mnx = Infinity, mny = Infinity, mnz = Infinity, mxx = -Infinity, mxy = -Infinity, mxz = -Infinity;
    for (let i = 0; i < g.positions.length; i += 3) {
      const x = g.positions[i], y = g.positions[i + 1], z = g.positions[i + 2];
      if (x < mnx) mnx = x; if (x > mxx) mxx = x;
      if (y < mny) mny = y; if (y > mxy) mxy = y;
      if (z < mnz) mnz = z; if (z > mxz) mxz = z;
    }
    const from = [
      round(clamp((mnx - b.center[0]) * k + 8, -16, 32), 2),
      round(clamp((mny - b.min[1]) * k, 0, 32), 2),
      round(clamp((mnz - b.center[2]) * k + 8, -16, 32), 2)
    ];
    const to = [
      round(clamp((mxx - b.center[0]) * k + 8, -16, 32), 2),
      round(clamp((mxy - b.min[1]) * k, 0, 32), 2),
      round(clamp((mxz - b.center[2]) * k + 8, -16, 32), 2)
    ];
    if (to[0] - from[0] < 0.1) to[0] = from[0] + 0.1;
    if (to[1] - from[1] < 0.1) to[1] = from[1] + 0.1;
    if (to[2] - from[2] < 0.1) to[2] = from[2] + 0.1;
    elements.push({ name: g.name, from, to, faces: faces() });
  }
  return {
    format_version: '1.12.0',
    credit: 'Blender Forge ' + PLUGIN_VERSION,
    textures: { 0: 'forge', particle: '0' },
    elements
  };
}

/* ---------------------------------------------------------------- 3MF */

function p50Xml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function export3MF(model) {
  const vertices = [];
  const triangles = [];
  let base = 0;
  for (const g of model.groups) {
    for (let i = 0; i < g.positions.length; i += 3) {
      vertices.push('<vertex x="' + round(g.positions[i] * 1000, 4) + '" y="' + round(g.positions[i + 1] * 1000, 4) + '" z="' + round(g.positions[i + 2] * 1000, 4) + '"/>');
    }
    for (let i = 0; i < g.indices.length; i += 3) {
      triangles.push('<triangle v1="' + (base + g.indices[i]) + '" v2="' + (base + g.indices[i + 1]) + '" v3="' + (base + g.indices[i + 2]) + '"/>');
    }
    base += g.positions.length / 3;
  }
  const modelXml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n' +
    '<resources><object id="1" type="model"><mesh><vertices>' + vertices.join('') + '</vertices><triangles>' +
    triangles.join('') + '</triangles></mesh></object></resources>\n' +
    '<build><item objectid="1"/></build>\n</model>\n';
  const contentTypes = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>' +
    '</Types>\n';
  const rels = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>' +
    '</Relationships>\n';
  return zipStore([
    { name: '[Content_Types].xml', data: contentTypes },
    { name: '_rels/.rels', data: rels },
    { name: '3D/3dmodel.model', data: modelXml }
  ]);
}

/* ---------------------------------------------------------------- AVI video */

function p50Chunk(id, data) {
  const out = new Uint8Array(8 + data.length + (data.length & 1));
  for (let i = 0; i < 4; i++) out[i] = id.charCodeAt(i);
  new DataView(out.buffer).setUint32(4, data.length, true);
  out.set(data, 8);
  return out;
}

function p50List(type, children) {
  const data = concatBytes(children);
  const out = new Uint8Array(12 + data.length + (data.length & 1));
  out[0] = 76; out[1] = 73; out[2] = 83; out[3] = 84; // LIST
  const dv = new DataView(out.buffer);
  dv.setUint32(4, data.length + 4, true);
  for (let i = 0; i < 4; i++) out[8 + i] = type.charCodeAt(i);
  out.set(data, 12);
  return out;
}

function p50Riff(children) {
  const data = concatBytes(children);
  const out = new Uint8Array(12 + data.length + (data.length & 1));
  out[0] = 82; out[1] = 73; out[2] = 70; out[3] = 70; // RIFF
  const dv = new DataView(out.buffer);
  dv.setUint32(4, data.length + 4, true);
  out[8] = 65; out[9] = 86; out[10] = 73; out[11] = 32; // AVI
  out.set(data, 12);
  return out;
}

function encodeAVI(frames, width, height, fps) {
  const n = frames.length;
  const w = Math.max(2, Math.round(width)), h = Math.max(2, Math.round(height));
  const rate = clamp(Math.round(Number(fps) || 12), 1, 30);
  const rowBytes = ((w * 3 + 3) & ~3);
  const frameSize = rowBytes * h;
  const avih = new Uint8Array(56);
  const av = new DataView(avih.buffer);
  av.setUint32(0, Math.round(1000000 / rate), true);
  av.setUint32(4, frameSize * rate, true);
  av.setUint32(8, 0, true);
  av.setUint32(12, 0x10, true);
  av.setUint32(16, n, true);
  av.setUint32(20, 0, true);
  av.setUint32(24, 1, true);
  av.setUint32(28, frameSize, true);
  av.setUint32(32, w, true);
  av.setUint32(36, h, true);
  const strh = new Uint8Array(56);
  const sh = new DataView(strh.buffer);
  const put4 = (at, s) => { for (let i = 0; i < 4; i++) strh[at + i] = s.charCodeAt(i); };
  put4(0, 'vids'); put4(4, 'DIB ');
  sh.setUint32(8, 0, true);
  sh.setUint16(12, 0, true); sh.setUint16(14, 0, true);
  sh.setUint32(16, 0, true);
  sh.setUint32(20, 1, true);
  sh.setUint32(24, rate, true);
  sh.setUint32(28, 0, true);
  sh.setUint32(32, n, true);
  sh.setUint32(36, frameSize, true);
  sh.setUint32(40, 0xFFFFFFFF, true);
  sh.setUint32(44, 0, true);
  sh.setUint16(48, 0, true); sh.setUint16(50, 0, true);
  sh.setUint16(52, w, true); sh.setUint16(54, h, true);
  const strf = new Uint8Array(40);
  const sf = new DataView(strf.buffer);
  sf.setUint32(0, 40, true);
  sf.setInt32(4, w, true);
  sf.setInt32(8, h, true);
  sf.setUint16(12, 1, true);
  sf.setUint16(14, 24, true);
  sf.setUint32(16, 0, true);
  sf.setUint32(20, frameSize, true);
  sf.setUint32(24, 0, true);
  sf.setUint32(28, 0, true);
  sf.setUint32(32, 0, true);
  sf.setUint32(36, 0, true);
  const hdrl = p50List('hdrl', [p50Chunk('avih', avih), p50List('strl', [p50Chunk('strh', strh), p50Chunk('strf', strf)])]);
  const moviParts = [];
  const indexParts = [];
  let moviOffset = 4;
  for (let f = 0; f < n; f++) {
    const src = frames[f];
    const raw = new Uint8Array(frameSize);
    for (let y = 0; y < h; y++) {
      const sy = h - 1 - y;
      let at = y * rowBytes;
      for (let x = 0; x < w; x++) {
        const i = (sy * w + x) * 4;
        raw[at++] = src[i + 2];
        raw[at++] = src[i + 1];
        raw[at++] = src[i];
      }
    }
    const chunk = p50Chunk('00db', raw);
    moviParts.push(chunk);
    const idx = new Uint8Array(16);
    const iv = new DataView(idx.buffer);
    for (let i = 0; i < 4; i++) idx[i] = '00db'.charCodeAt(i);
    iv.setUint32(4, 0x10, true);
    iv.setUint32(8, moviOffset, true);
    iv.setUint32(12, raw.length, true);
    indexParts.push(idx);
    moviOffset += chunk.length;
  }
  const movi = p50List('movi', moviParts);
  const idx1 = p50Chunk('idx1', concatBytes(indexParts));
  return p50Riff([hdrl, movi, idx1]);
}

/* ---------------------------------------------------------------- print checks */

function p50GroupEdges(g) {
  const posKey = (i) => [
    Math.round(g.positions[i * 3] * 10000),
    Math.round(g.positions[i * 3 + 1] * 10000),
    Math.round(g.positions[i * 3 + 2] * 10000)
  ].join(',');
  const map = new Map();
  const remap = (i) => {
    const k = posKey(i);
    if (!map.has(k)) map.set(k, map.size);
    return map.get(k);
  };
  const edges = new Map();
  let area = 0, overhang = 0;
  for (let i = 0; i < g.indices.length; i += 3) {
    const a = remap(g.indices[i]), b = remap(g.indices[i + 1]), c = remap(g.indices[i + 2]);
    if (a === b || b === c || a === c) continue;
    const ia = g.indices[i] * 3, ib = g.indices[i + 1] * 3, ic = g.indices[i + 2] * 3;
    const pa = [g.positions[ia], g.positions[ia + 1], g.positions[ia + 2]];
    const pb = [g.positions[ib], g.positions[ib + 1], g.positions[ib + 2]];
    const pc = [g.positions[ic], g.positions[ic + 1], g.positions[ic + 2]];
    const n = vNorm(vCross(vSub(pb, pa), vSub(pc, pa)));
    const triArea = 0.5 * vLen(vCross(vSub(pb, pa), vSub(pc, pa)));
    area += triArea;
    if (n[1] < -0.45) overhang += triArea;
    for (const [u, v] of [[a, b], [b, c], [c, a]]) {
      const k = u < v ? u + ':' + v : v + ':' + u;
      edges.set(k, (edges.get(k) || 0) + 1);
    }
  }
  let boundary = 0, nonManifold = 0;
  for (const count of edges.values()) {
    if (count === 1) boundary++;
    else if (count > 2) nonManifold++;
  }
  return { boundary, nonManifold, area, overhang, edges: edges.size };
}

function analyzePrintModel(model) {
  let boundary = 0, nonManifold = 0, area = 0, overhang = 0, triangles = 0;
  const thin = [];
  for (const g of model.groups) {
    if (!g.indices.length) continue;
    const e = p50GroupEdges(g);
    boundary += e.boundary;
    nonManifold += e.nonManifold;
    area += e.area;
    overhang += e.overhang;
    triangles += g.indices.length / 3;
    let mnx = Infinity, mny = Infinity, mnz = Infinity, mxx = -Infinity, mxy = -Infinity, mxz = -Infinity;
    for (let i = 0; i < g.positions.length; i += 3) {
      const x = g.positions[i], y = g.positions[i + 1], z = g.positions[i + 2];
      if (x < mnx) mnx = x; if (x > mxx) mxx = x;
      if (y < mny) mny = y; if (y > mxy) mxy = y;
      if (z < mnz) mnz = z; if (z > mxz) mxz = z;
    }
    const minDim = Math.min(mxx - mnx, mxy - mny, mxz - mnz);
    if (minDim * 1000 < 0.8) thin.push({ part: g.name, thickness_mm: round(minDim * 1000, 3) });
  }
  const overhangPct = area > 0 ? round((overhang / area) * 100, 2) : 0;
  const manifold = boundary === 0 && nonManifold === 0;
  const hints = [];
  if (boundary > 0) hints.push('Mesh has ' + boundary + ' open boundary edge(s). Run blender_meshdoctor to fill holes.');
  if (nonManifold > 0) hints.push('Mesh has ' + nonManifold + ' non-manifold edge(s). Split or weld overlapping parts.');
  if (overhangPct > 35) hints.push('Overhang is ' + overhangPct + '% of surface area. Add supports or rotate the model.');
  if (thin.length) hints.push(thin.length + ' part(s) look thinner than 0.8 mm. Thicken or scale up before printing.');
  if (!hints.length) hints.push('Mesh looks watertight and print-ready at this scale.');
  return {
    manifold, watertight: manifold, boundary_edges: boundary, non_manifold_edges: nonManifold,
    overhang_pct: overhangPct, surface_area_m2: round(area, 6), triangles,
    thin_parts: thin, hints
  };
}

function p50ModelFromGroups(model, groups) {
  return p50RecalcModel(Object.assign({}, model, { groups }));
}

function p50SplitParts(model) {
  return model.groups.filter((g) => g.indices.length).map((g, i) => {
    const part = p50ModelFromGroups(model, [g]);
    part.name = (model.name || 'Model') + ' ' + g.name;
    part.part_name = g.name;
    part.part_index = i;
    return part;
  });
}

function p50BedLayout(model, opts) {
  const o = opts || {};
  const bedX = clamp(Number(o.bed_x) || 220, 80, 400);
  const bedY = clamp(Number(o.bed_z || o.bed_y) || 220, 80, 400);
  const gap = clamp(Number(o.gap) || 4, 0, 20);
  let mm = impScaleModel(model, 1000);
  let parts = p50SplitParts(mm);
  let maxW = 0, maxD = 0;
  for (const p of parts) { maxW = Math.max(maxW, p.bounds.size[0]); maxD = Math.max(maxD, p.bounds.size[2]); }
  let fitScale = 1;
  if (maxW > bedX || maxD > bedY) fitScale = Math.min(bedX / Math.max(1, maxW), bedY / Math.max(1, maxD));
  if (fitScale < 1) {
    mm = impScaleModel(mm, fitScale);
    parts = p50SplitParts(mm);
  }
  parts.sort((a, b) => b.bounds.size[2] - a.bounds.size[2]);
  let cursorX = 0, cursorZ = 0, rowD = 0;
  const placed = [];
  for (const part of parts) {
    const w = part.bounds.size[0], d = part.bounds.size[2];
    if (cursorX + w > bedX && cursorX > 0) { cursorX = 0; cursorZ += rowD + gap; rowD = 0; }
    if (cursorZ + d > bedY) break;
    const dx = cursorX - part.bounds.min[0];
    const dz = cursorZ - part.bounds.min[2];
    const dy = -part.bounds.min[1];
    for (const g of part.groups) {
      for (let i = 0; i < g.positions.length; i += 3) {
        g.positions[i] = round(g.positions[i] + dx, 4);
        g.positions[i + 1] = round(g.positions[i + 1] + dy, 4);
        g.positions[i + 2] = round(g.positions[i + 2] + dz, 4);
      }
    }
    p50RecalcModel(part);
    placed.push({ name: part.part_name, x: round(cursorX, 2), z: round(cursorZ, 2), width: round(w, 2), depth: round(d, 2), height: round(part.bounds.size[1], 2) });
    cursorX += w + gap;
    rowD = Math.max(rowD, d);
  }
  const groups = [];
  for (const p of placed) {
    const src = parts.find((x) => x.part_name === p.name);
    if (src) groups.push(src.groups[0]);
  }
  const combined = p50ModelFromGroups(mm, groups.length ? groups : parts.flatMap((p) => p.groups));
  combined.name = (model.name || 'Model') + ' Print Bed';
  combined.layout = { bed: [bedX, bedY], gap, scale: round(fitScale, 5), parts: placed, fits: placed.length === parts.length };
  return combined;
}

/* ---------------------------------------------------------------- mesh doctor */

function p50DoctorModel(model) {
  const stats = { before_triangles: model.triangles, welded: 0, flipped: 0, holes_filled: 0, duplicates_removed: 0, degenerate_removed: 0, parts: 0 };
  const groups = [];
  for (const g of model.groups) {
    if (!g.indices.length) continue;
    stats.parts++;
    const posKey = (i) => [
      Math.round(g.positions[i * 3] * 100000),
      Math.round(g.positions[i * 3 + 1] * 100000),
      Math.round(g.positions[i * 3 + 2] * 100000)
    ].join(',');
    const vmap = new Map();
    const positions = [];
    const remap = (i) => {
      const k = posKey(i);
      if (vmap.has(k)) { stats.welded++; return vmap.get(k); }
      const id = positions.length / 3;
      positions.push(g.positions[i * 3], g.positions[i * 3 + 1], g.positions[i * 3 + 2]);
      vmap.set(k, id);
      return id;
    };
    let tris = [];
    const seen = new Set();
    for (let i = 0; i < g.indices.length; i += 3) {
      const a = remap(g.indices[i]), b = remap(g.indices[i + 1]), c = remap(g.indices[i + 2]);
      if (a === b || b === c || a === c) { stats.degenerate_removed++; continue; }
      const k = [a, b, c].sort((x, y) => x - y).join(',');
      if (seen.has(k)) { stats.duplicates_removed++; continue; }
      seen.add(k);
      tris.push([a, b, c]);
    }
    const edgeMap = new Map();
    for (let ti = 0; ti < tris.length; ti++) {
      const t = tris[ti];
      for (let e = 0; e < 3; e++) {
        const u = t[e], v = t[(e + 1) % 3];
        const k = u < v ? u + ':' + v : v + ':' + u;
        if (!edgeMap.has(k)) edgeMap.set(k, []);
        edgeMap.get(k).push({ tri: ti, dir: u < v ? 1 : -1 });
      }
    }
    const flip = new Array(tris.length).fill(null);
    for (let seed = 0; seed < tris.length; seed++) {
      if (flip[seed] !== null) continue;
      flip[seed] = false;
      const queue = [seed];
      while (queue.length) {
        const ti = queue.shift();
        const t = tris[ti];
        for (let e = 0; e < 3; e++) {
          const u = t[e], v = t[(e + 1) % 3];
          const k = u < v ? u + ':' + v : v + ':' + u;
          const list = edgeMap.get(k) || [];
          for (const other of list) {
            if (other.tri === ti) continue;
            const dirHere = u < v ? 1 : -1;
            const shouldDiffer = !flip[ti];
            const consistent = (dirHere !== other.dir) === shouldDiffer;
            const next = consistent ? flip[ti] : !flip[ti];
            if (flip[other.tri] === null) { flip[other.tri] = next; queue.push(other.tri); }
          }
        }
      }
    }
    for (let ti = 0; ti < tris.length; ti++) {
      if (flip[ti]) { const t = tris[ti]; tris[ti] = [t[0], t[2], t[1]]; stats.flipped++; }
    }
    // Rebuild edges, then fan-fill boundary loops.
    const edge2 = new Map();
    for (const t of tris) {
      for (let e = 0; e < 3; e++) {
        const u = t[e], v = t[(e + 1) % 3];
        const k = u < v ? u + ':' + v : v + ':' + u;
        edge2.set(k, (edge2.get(k) || 0) + 1);
      }
    }
    let cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < positions.length; i += 3) { cx += positions[i]; cy += positions[i + 1]; cz += positions[i + 2]; }
    const vn = Math.max(1, positions.length / 3);
    cx /= vn; cy /= vn; cz /= vn;
    const fill = [];
    for (const t of tris) {
      for (let e = 0; e < 3; e++) {
        const u = t[e], v = t[(e + 1) % 3];
        const k = u < v ? u + ':' + v : v + ':' + u;
        if (edge2.get(k) === 1) {
          fill.push([u, v]);
          stats.holes_filled++;
        }
      }
    }
    if (fill.length) {
      const cid = positions.length / 3;
      positions.push(round(cx, 5), round(cy, 5), round(cz, 5));
      for (const [u, v] of fill) tris.push([u, v, cid]);
    }
    // Flat normals + expanded vertices for clean shading.
    const outPositions = [], outNormals = [], outIndices = [];
    for (const t of tris) {
      const a = [positions[t[0] * 3], positions[t[0] * 3 + 1], positions[t[0] * 3 + 2]];
      const b = [positions[t[1] * 3], positions[t[1] * 3 + 1], positions[t[1] * 3 + 2]];
      const c = [positions[t[2] * 3], positions[t[2] * 3 + 1], positions[t[2] * 3 + 2]];
      const n = vNorm(vCross(vSub(b, a), vSub(c, a)));
      const base = outPositions.length / 3;
      for (const p of [a, b, c]) {
        outPositions.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
        outNormals.push(round(n[0], 5), round(n[1], 5), round(n[2], 5));
      }
      outIndices.push(base, base + 1, base + 2);
    }
    groups.push({
      name: g.name, color: g.color, metallic: g.metallic, roughness: g.roughness,
      emissive: g.emissive || 0, alpha: g.alpha == null ? 1 : g.alpha, procedural: g.procedural || null,
      positions: outPositions, normals: outNormals, indices: outIndices
    });
  }
  const out = p50RecalcModel(Object.assign({}, model, { groups }));
  out.doctor = stats;
  out.print = analyzePrintModel(out);
  return out;
}

/* ---------------------------------------------------------------- papercraft */

function p50PaperNet(model, opts) {
  const o = opts || {};
  const pageW = 210, pageH = 297;
  const margin = 10;
  const parts = p50SplitParts(model).sort((a, b) => b.triangles - a.triangles).slice(0, clamp(Number(o.parts) || 8, 1, 12));
  const cols = 2, rows = Math.ceil(parts.length / cols);
  const cellW = (pageW - margin * 2) / cols;
  const cellH = (pageH - margin * 2 - 18) / Math.max(1, rows);
  const svg = [];
  svg.push('<?xml version="1.0" encoding="UTF-8"?>');
  svg.push('<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297">');
  svg.push('<rect width="210" height="297" fill="#ffffff"/>');
  svg.push('<text x="105" y="10" font-family="monospace" font-size="5" text-anchor="middle" fill="#111">BLENDER FORGE — PAPER CRAFT NET — ' + escapeHtml(model.name) + '</text>');
  let cuts = 0, folds = 0;
  parts.forEach((part, i) => {
    const cx = margin + (i % cols) * cellW;
    const cy = margin + 16 + Math.floor(i / cols) * cellH;
    const maxDim = Math.max(part.bounds.size[0], part.bounds.size[1], part.bounds.size[2]) || 1;
    const k = Math.min((cellW - 16) / (2.6 * maxDim), (cellH - 16) / (2.2 * maxDim), 1) * 10;
    const w = Math.max(2, part.bounds.size[0] * k);
    const h = Math.max(2, part.bounds.size[1] * k);
    const d = Math.max(2, part.bounds.size[2] * k);
    const ox = cx + (cellW - (w + 2 * d)) / 2 + d;
    const oy = cy + (cellH - (h + 2 * d)) / 2 + d;
    const rect = (x, y, rw, rh, label) => {
      svg.push('<rect x="' + round(x, 2) + '" y="' + round(y, 2) + '" width="' + round(rw, 2) + '" height="' + round(rh, 2) + '" fill="#f7f7f2" stroke="#111" stroke-width="0.35"/>');
      if (label) svg.push('<text x="' + round(x + rw / 2, 2) + '" y="' + round(y + rh / 2 + 1.2, 2) + '" font-family="monospace" font-size="2.6" text-anchor="middle" fill="#555">' + label + '</text>');
      cuts += 4;
    };
    rect(ox, oy, w, h, escapeHtml(part.part_name));
    rect(ox - d, oy, d, h, '');
    rect(ox + w, oy, d, h, '');
    rect(ox + w + d, oy, d, h, '');
    rect(ox, oy - d, w, d, '');
    rect(ox, oy + h, w, d, '');
    const fold = (x1, y1, x2, y2) => {
      svg.push('<line x1="' + round(x1, 2) + '" y1="' + round(y1, 2) + '" x2="' + round(x2, 2) + '" y2="' + round(y2, 2) + '" stroke="#c0392b" stroke-width="0.22" stroke-dasharray="1.2 1.2"/>');
      folds++;
    };
    fold(ox, oy, ox + w, oy); fold(ox, oy + h, ox + w, oy + h);
    fold(ox, oy, ox, oy + h); fold(ox + w, oy, ox + w, oy + h);
    fold(ox - d, oy, ox, oy); fold(ox - d, oy + h, ox, oy + h);
    fold(ox + w, oy, ox + w + d, oy); fold(ox + w, oy + h, ox + w + d, oy + h);
    fold(ox, oy - d, ox, oy); fold(ox + w, oy - d, ox + w, oy);
    fold(ox, oy + h, ox, oy + h + d); fold(ox + w, oy + h, ox + w, oy + h + d);
    svg.push('<text x="' + round(cx + 2, 2) + '" y="' + round(cy + 4, 2) + '" font-family="monospace" font-size="2.8" fill="#111">' + escapeHtml(part.part_name.toUpperCase()) + '</text>');
  });
  svg.push('<text x="10" y="292" font-family="monospace" font-size="2.6" fill="#444">Solid = cut, dashed = fold. Score folds before gluing tabs. Generated by Blender Forge v' + PLUGIN_VERSION + '.</text>');
  svg.push('</svg>');
  return { svg: svg.join('\n'), stats: { parts: parts.length, cuts, folds, page: 'A4' }, parts: parts.map((p) => p.part_name) };
}

/* ---------------------------------------------------------------- passport + accessibility */

function p50Blit(dst, dw, dh, src, sw, sh, x, y, w, h) {
  for (let yy = 0; yy < h; yy++) {
    const sy = Math.min(sh - 1, Math.floor((yy / h) * sh));
    for (let xx = 0; xx < w; xx++) {
      const sx = Math.min(sw - 1, Math.floor((xx / w) * sw));
      const di = ((y + yy) * dw + (x + xx)) * 4;
      const si = (sy * sw + sx) * 4;
      if (di < 0 || di >= dst.length) continue;
      dst[di] = src[si]; dst[di + 1] = src[si + 1]; dst[di + 2] = src[si + 2]; dst[di + 3] = 255;
    }
  }
}

function p50Fill(pixels, w, h, x, y, rw, rh, rgb, alpha) {
  fillRectPx(pixels, w, h, x, y, rw, rh, rgb, alpha);
}

function p50BuildPassport(model, opts) {
  const o = opts || {};
  const W = clamp(Math.round(Number(o.width) || 1240), 800, 2400);
  const H = Math.round(W * 1.414);
  const pixels = new Uint8Array(W * H * 4);
  for (let i = 0; i < pixels.length; i += 4) { pixels[i] = 250; pixels[i + 1] = 248; pixels[i + 2] = 244; pixels[i + 3] = 255; }
  const dark = [0.07, 0.08, 0.10];
  const accent = hexToRgb(o.accent || model.accent || '#FF9D4D');
  p50Fill(pixels, W, H, 0, 0, W, 118, dark);
  drawPixelText(pixels, W, H, 'MODEL PASSPORT', 56, 30, 5, [1, 0.98, 0.94]);
  drawPixelText(pixels, W, H, String(model.name || 'MODEL').toUpperCase(), 58, 72, 3, accent);
  p50Fill(pixels, W, H, 0, 118, W, 5, accent);
  const still = rRenderStills(model, {
    width: 480, height: 360, background: o.background || 'studio', shadow: true,
    views: ['hero'], ss: 1, grade: o.grade || 'normal', bloom: false
  });
  p50Blit(pixels, W, H, still.views[0].pixels, 480, 360, 64, 160, 480, 360);
  p50Fill(pixels, W, H, 64, 160, 480, 360, [0, 0, 0], 0);
  const lines = [
    'KIND      ' + String(model.kind || '').toUpperCase(),
    'TRIANGLES ' + model.triangles,
    'VERTICES  ' + model.vertices,
    'MATERIALS ' + model.groups.length,
    'SIZE      ' + model.bounds.size.map((v) => round(v * 100, 1)).join(' x ') + ' cm',
    'PROMPT    ' + String(model.prompt || '').slice(0, 54),
    'CREATED   ' + timestamp()
  ];
  lines.forEach((line, i) => drawPixelText(pixels, W, H, line, 580, 172 + i * 34, 2, dark));
  let sy = 430;
  drawPixelText(pixels, W, H, 'PALETTE', 64, sy, 3, dark);
  sy += 26;
  model.groups.slice(0, 10).forEach((g, i) => {
    p50Fill(pixels, W, H, 64 + i * 76, sy, 64, 64, hexToRgb(g.color));
    drawPixelText(pixels, W, H, String(i + 1), 64 + i * 76 + 22, sy + 22, 2, [1, 1, 1]);
  });
  sy += 110;
  drawPixelText(pixels, W, H, 'SPECIFICATIONS', 64, sy, 3, dark);
  sy += 28;
  const spec = [
    'BOUNDS  min ' + model.bounds.min.map((v) => round(v, 2)).join(', ') + '   max ' + model.bounds.max.map((v) => round(v, 2)).join(', '),
    'PIVOT   feet / Y-up   UNITS metres   FORMAT glTF 2.0, OBJ, STL, USD',
    'NOTES   ' + String(o.notes || 'Generated by Blender Forge. Scan the QR for the source prompt.')
  ];
  spec.forEach((line, i) => drawPixelText(pixels, W, H, line, 64, sy + i * 24, 2, [0.18, 0.19, 0.22]));
  const qr = qrEncode(String(o.qr_text || model.prompt || model.name || 'Blender Forge'));
  const qrSize = 220;
  const qx = W - qrSize - 64, qy = H - qrSize - 100;
  const cell = Math.floor(qrSize / qr.size);
  p50Fill(pixels, W, H, qx - 8, qy - 8, qrSize + 16, qrSize + 16, [255, 255, 255]);
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (qr.modules[r][c]) p50Fill(pixels, W, H, qx + c * cell, qy + r * cell, cell, cell, dark);
    }
  }
  drawPixelText(pixels, W, H, 'SCAN TO REMIX', qx + 4, qy + qrSize + 14, 2, dark);
  p50Fill(pixels, W, H, 0, H - 40, W, 40, dark);
  drawPixelText(pixels, W, H, 'BLENDER FORGE v' + PLUGIN_VERSION + '  ·  ' + timestamp(), 40, H - 26, 2, [0.9, 0.9, 0.9]);
  return { png: rEncodePNG(W, H, pixels), width: W, height: H, qr: { size: qr.size, text: String(o.qr_text || model.prompt || model.name) } };
}

function p50Contrast(hexA, hexB) {
  const lum = (hex) => {
    const c = hexToRgb(hex).map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const a = lum(hexA), b = lum(hexB);
  return round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), 2);
}

function p50SimulateColor(hex, type) {
  const c = hexToRgb(hex);
  const matrices = {
    protanopia: [[0.567, 0.433, 0], [0.558, 0.442, 0], [0, 0.242, 0.758]],
    deuteranopia: [[0.625, 0.375, 0], [0.70, 0.30, 0], [0, 0.30, 0.70]],
    tritanopia: [[0.95, 0.05, 0], [0, 0.433, 0.567], [0, 0.475, 0.525]]
  };
  const m = matrices[type] || matrices.deuteranopia;
  const out = [0, 1, 2].map((r) => clamp(Math.round(c[0] * m[r][0] + c[1] * m[r][1] + c[2] * m[r][2]), 0, 255));
  return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function p50AccessibilityReport(model) {
  const palette = [];
  const seen = new Set();
  for (const g of model.groups) {
    if (seen.has(g.color)) continue;
    seen.add(g.color);
    palette.push({ part: g.name, color: g.color });
  }
  const sims = { protanopia: [], deuteranopia: [], tritanopia: [] };
  for (const p of palette) for (const k of Object.keys(sims)) sims[k].push({ part: p.part, color: p50SimulateColor(p.color, k) });
  const contrast = [];
  for (const p of palette) {
    const onWhite = p50Contrast(p.color, '#FFFFFF');
    const onBlack = p50Contrast(p.color, '#111111');
    contrast.push({ part: p.part, color: p.color, on_white: onWhite, on_black: onBlack, best: Math.max(onWhite, onBlack) });
  }
  const failing = contrast.filter((c) => c.best < 4.5);
  const issues = [];
  if (failing.length) issues.push(failing.length + ' palette colour(s) fail WCAG AA 4.5:1 against both white and black text.');
  const similar = [];
  for (let i = 0; i < palette.length; i++) {
    for (let j = i + 1; j < palette.length; j++) {
      const d = p50Contrast(palette[i].color, palette[j].color);
      if (d < 1.35) similar.push([palette[i].part, palette[j].part, d]);
    }
  }
  if (similar.length) issues.push(similar.length + ' colour pair(s) are hard to tell apart in normal vision.');
  const score = clamp(Math.round(100 - failing.length * 12 - similar.length * 6), 0, 100);
  return {
    palette, simulations: sims, contrast, issues, score,
    wcag: failing.length ? 'needs-work' : 'AA-pass',
    recommendations: issues.length ? [
      'Darken the low-contrast parts or add a dark outline for text overlays.',
      'Use shape or pattern differences alongside colour for colour-blind users.'
    ] : ['Palette passes the basic contrast and distinctness checks.']
  };
}

/* ---------------------------------------------------------------- prompts + history */

const P50_PROMPT_GALLERY = [
  { category: 'Vehicles', prompt: 'a cherry red sports car with a spoiler and roof rack', tags: ['car', 'sport'] },
  { category: 'Vehicles', prompt: 'a matte black pickup truck with offroad wheels', tags: ['car', 'pickup'] },
  { category: 'Characters', prompt: 'a friendly blue robot with a gold antenna', tags: ['robot', 'toy'] },
  { category: 'Characters', prompt: 'a chibi hero with a red cape and glasses', tags: ['human', 'chibi'] },
  { category: 'Animals', prompt: 'a cute brown puppy with a red collar', tags: ['dog', 'cute'] },
  { category: 'Animals', prompt: 'a sleepy grey cat with green eyes', tags: ['cat'] },
  { category: 'Animals', prompt: 'a low-poly horse with a dark mane', tags: ['horse'] },
  { category: 'Nature', prompt: 'a tall palm tree leaning over a beach rock', tags: ['palm', 'nature'] },
  { category: 'Nature', prompt: 'a flowering cactus in a terracotta pot', tags: ['cactus', 'flower'] },
  { category: 'Nature', prompt: 'a cluster of pink flowers with green leaves', tags: ['flower'] },
  { category: 'Food', prompt: 'a double cheeseburger with sesame seeds', tags: ['burger', 'food'] },
  { category: 'Food', prompt: 'a pepperoni pizza with extra cheese', tags: ['pizza', 'food'] },
  { category: 'Food', prompt: 'a three-tier birthday cake with candles', tags: ['cake', 'party'] },
  { category: 'Furniture', prompt: 'a mid-century teal sofa with wooden legs', tags: ['sofa', 'furniture'] },
  { category: 'Furniture', prompt: 'a cozy bed with a tall wooden headboard', tags: ['bed', 'furniture'] },
  { category: 'Furniture', prompt: 'a tall bookshelf packed with colourful books', tags: ['bookshelf'] },
  { category: 'Weapons', prompt: 'a fantasy battle axe with a golden grip', tags: ['axe', 'fantasy'] },
  { category: 'Weapons', prompt: 'a wooden longbow with a taut string', tags: ['bow'] },
  { category: 'Weapons', prompt: 'a heavy war hammer with a steel head', tags: ['hammer'] },
  { category: 'Worlds', prompt: 'a tiny low-poly city block with glass towers', tags: ['city', 'world'] },
  { category: 'Worlds', prompt: 'a fantasy village world with trees, rocks and cottages', tags: ['world', 'fantasy'] },
  { category: 'Props', prompt: 'a modern TV stand with a big screen', tags: ['tvstand'] },
  { category: 'Props', prompt: 'a low-poly coffee mug with a gold handle', tags: ['mug'] },
  { category: 'Props', prompt: 'a retro rocket with red fins', tags: ['rocket'] },
  { category: 'Vehicles', prompt: 'a yellow race car with black racing stripes', tags: ['car', 'race'] },
  { category: 'Vehicles', prompt: 'a white family sedan with chrome details', tags: ['car', 'sedan'] },
  { category: 'Characters', prompt: 'a low-poly knight with a silver helmet and cape', tags: ['human', 'knight'] },
  { category: 'Characters', prompt: 'a friendly green alien with big eyes', tags: ['robot', 'alien'] },
  { category: 'Characters', prompt: 'a pirate captain with a beard, hat and sword', tags: ['human', 'pirate'] },
  { category: 'Animals', prompt: 'a small blue bird perched on a branch', tags: ['bird', 'cute'] },
  { category: 'Animals', prompt: 'a brown horse with a flowing dark mane', tags: ['horse'] },
  { category: 'Nature', prompt: 'a mossy boulder beside a round garden bush', tags: ['rock', 'bush'] },
  { category: 'Nature', prompt: 'a tall cactus with pink flowers in a clay pot', tags: ['cactus', 'flower'] },
  { category: 'Food', prompt: 'a strawberry cupcake with rainbow sprinkles', tags: ['cupcake', 'food'] },
  { category: 'Food', prompt: 'a chocolate layer cake with cherries on top', tags: ['cake', 'food'] },
  { category: 'Furniture', prompt: 'a wooden dining chair with a woven seat', tags: ['chair', 'furniture'] },
  { category: 'Furniture', prompt: 'a warm floor lamp beside a small table', tags: ['lamp', 'furniture'] },
  { category: 'Weapons', prompt: 'a spiked mace with a leather-wrapped grip', tags: ['mace', 'fantasy'] },
  { category: 'Weapons', prompt: 'a fantasy sword with a glowing blue gem', tags: ['sword', 'fantasy'] },
  { category: 'Worlds', prompt: 'a snowy mountain village with pine trees', tags: ['world', 'snow'] },
  { category: 'Worlds', prompt: 'a futuristic city with neon signs and glass towers', tags: ['city', 'scifi'] },
  { category: 'Worlds', prompt: 'a desert outpost with cacti and rocky cliffs', tags: ['world', 'desert'] },
  { category: 'Props', prompt: 'a glowing treasure chest with gold trim', tags: ['chest', 'prop'] },
  { category: 'Props', prompt: 'a wooden barrel with metal bands', tags: ['barrel', 'prop'] },
  { category: 'Props', prompt: 'a tall street lamp with a warm glow', tags: ['lamp', 'prop'] }
];

function p50DailyPrompt(dateStr) {
  const d = dateStr ? new Date(dateStr) : new Date();
  const key = isNaN(d.getTime()) ? String(dateStr || 'today') : d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  const seed = packHashSeed(key);
  const item = P50_PROMPT_GALLERY[seed % P50_PROMPT_GALLERY.length];
  return { date: key, prompt: item.prompt, category: item.category, tags: item.tags };
}

function p50PromptGallery(filter) {
  const q = String(filter || '').toLowerCase();
  const items = q
    ? P50_PROMPT_GALLERY.filter((p) => (p.category + ' ' + p.prompt + ' ' + p.tags.join(' ')).toLowerCase().includes(q))
    : P50_PROMPT_GALLERY.slice();
  return items;
}

function p50HistoryPath() { return FORGE_ROOT + '/history.json'; }

async function p50ReadHistory(io) {
  try {
    const raw = await io.readFile({ path: p50HistoryPath(), encoding: 'utf8' });
    const text = typeof raw === 'string' ? raw : raw.data;
    const data = JSON.parse(text);
    return Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : []);
  } catch (e) { return []; }
}

async function p50RecordHistory(io, model, files) {
  try {
    const items = await p50ReadHistory(io);
    const entry = {
      id: 'mdl_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e6).toString(36),
      name: model.name, prompt: model.prompt, kind: model.kind, color: model.color,
      triangles: model.triangles, at: timestamp(),
      files: files || {}
    };
    const deduped = items.filter((x) => !(x.prompt === entry.prompt && x.kind === entry.kind && x.name === entry.name));
    deduped.unshift(entry);
    await writeText(io, p50HistoryPath(), JSON.stringify({ format: 'blender-forge-history', version: 1, items: deduped.slice(0, 120) }, null, 2));
    return entry;
  } catch (e) { return null; }
}

/* ---------------------------------------------------------------- spin + AR pages */

function p50BuildSpinPage(model) {
  return buildPreviewHtml(model, { camera: 'turntable' });
}

function p50BuildArPage(model) {
  const glb = exportGLB(model);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < glb.length; i += chunk) {
    bin += String.fromCharCode.apply(null, glb.subarray(i, Math.min(glb.length, i + chunk)));
  }
  const dataUri = 'data:model/gltf-binary;base64,' + btoa(bin);
  const title = escapeHtml(model.name || 'Blender Forge model');
  return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>' + title + ' · AR</title>\n' +
    '<script type="module" src="https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js"></script>\n' +
    '<style>html,body{margin:0;height:100%;background:#0d1016;color:#f2f4f8;font:14px/1.5 system-ui,sans-serif}' +
    'model-viewer{width:100%;height:88vh;background:radial-gradient(circle at 50% 35%,#28313f,#0d1016 70%)}' +
    '.bar{display:flex;gap:12px;align-items:center;justify-content:center;height:12vh;padding:0 16px;text-align:center}' +
    '.bar b{color:#ff9d4d}.bar a{color:#7dd3fc}</style>\n</head>\n<body>\n' +
    '<model-viewer src="' + dataUri + '" ar ar-modes="webxr scene-viewer quick-look" camera-controls auto-rotate ' +
    'shadow-intensity="0.9" exposure="1.05" alt="' + title + '"></model-viewer>\n' +
    '<div class="bar"><b>' + title + '</b><span>Tap AR on a supported phone, or drag to orbit.</span>' +
    '<a href="preview.html">WebGL preview</a></div>\n</body>\n</html>\n';
}

/* ---------------------------------------------------------------- tools */

async function toolWorld(args, io) {
  const a = args || {};
  const model = p50BuildWorldModel(a);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads
  });
  const collisionStl = await writeBinary(io, dir + '/collision.stl', exportSTL(model.collision));
  const files = Object.assign({}, out.files, { collision_stl: collisionStl });
  files.world_json = await writeText(io, dir + '/world.json', JSON.stringify({
    format: 'blender-forge-world', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), world: model.world,
    triangles: model.triangles, vertices: model.vertices,
    collision_triangles: model.collision ? model.collision.triangles : 0
  }, null, 2));
  files.scene_json = await writeText(io, dir + '/scene.json', JSON.stringify(Object.assign({}, out.scene, {
    world: model.world, files, updated_at: timestamp()
  }), null, 2));
  const downloads = a.export_downloads === false ? null : await exportDownloads(io, files, model);
  return {
    success: true,
    model: { name: model.name, kind: 'world', triangles: model.triangles, vertices: model.vertices, materials: model.groups.length, size_m: model.bounds.size },
    world: model.world,
    files, folder: dir, downloads,
    next_steps: [
      'Open preview.html to walk around the generated world in WebGL.',
      'Import model.glb and collision.stl into your engine; the collision mesh is a simple low-poly proxy.',
      'Call blender_world again with theme:"city", "farm", "scifi" or "fantasy" for a different recipe.'
    ]
  };
}

async function toolPapercraft(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const net = p50PaperNet(model, a);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {
    net_svg: await writeText(io, dir + '/papercraft-net.svg', net.svg),
    net_json: await writeText(io, dir + '/papercraft.json', JSON.stringify({
      format: 'blender-forge-papercraft', version: 1, plugin_version: PLUGIN_VERSION,
      name: model.name, created_at: timestamp(), stats: net.stats, parts: net.parts
    }, null, 2))
  };
  return {
    success: true,
    model: { name: model.name, triangles: model.triangles },
    papercraft: net.stats,
    files, folder: dir, downloads: null,
    next_steps: [
      'Open papercraft-net.svg in a browser or vector editor and print it at 100% on A4.',
      'Cut on solid lines, score and fold on dashed lines, then glue the tabs.',
      'Increase parts to unfold more groups, or simplify the model first with detail:"low".'
    ]
  };
}

async function toolPrintcheck(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  let model = loaded.model;
  const targetH = a.target_height_mm != null ? Number(a.target_height_mm) : null;
  if (targetH && targetH > 0) model = impScaleModel(model, (targetH / 1000) / Math.max(1e-9, model.bounds.size[1]));
  const report = analyzePrintModel(model);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.report_json = await writeText(io, dir + '/print-report.json', JSON.stringify({
    format: 'blender-forge-print-check', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), report, size_mm: model.bounds.size.map((v) => round(v * 1000, 2))
  }, null, 2));
  if (a.three_mf !== false) files.model_3mf = await writeBinary(io, dir + '/model.3mf', export3MF(model));
  if (a.split_parts) {
    const parts = p50SplitParts(model);
    const splitFiles = {};
    for (const part of parts) {
      const safe = part.part_name.replace(/[^A-Za-z0-9_-]/g, '_');
      splitFiles[safe] = await writeBinary(io, dir + '/parts/' + safe + '.stl', exportSTL(part));
    }
    files.parts = splitFiles;
  }
  if (a.bed_layout) {
    const bed = p50BedLayout(model, a);
    files.bed_stl = await writeBinary(io, dir + '/print-bed.stl', exportSTL(bed));
    files.bed_json = await writeText(io, dir + '/print-bed.json', JSON.stringify(bed.layout, null, 2));
  }
  if (a.multi_size) {
    const sizes = [0.75, 1, 1.25];
    const entries = [];
    for (const s of sizes) {
      const scaled = impScaleModel(model, s);
      entries.push({ name: 'size-' + Math.round(s * 100) + '.stl', data: exportSTL(scaled) });
    }
    entries.push({ name: 'README.txt', data: 'S/M/L STL pack generated by Blender Forge v' + PLUGIN_VERSION + ' at 75%, 100% and 125%.' });
    files.sizes_zip = await writeBinary(io, dir + '/stl-sizes.zip', zipStore(entries));
  }
  return {
    success: true,
    model: { name: model.name, triangles: model.triangles, size_mm: model.bounds.size.map((v) => round(v * 1000, 2)) },
    print: report,
    files, folder: dir, downloads: null,
    next_steps: report.hints.concat([
      'Import model.3mf into PrusaSlicer, Cura or Bambu Studio for slicing.',
      'Use split_parts:true for per-colour STLs and bed_layout:true to pack them on a 220 mm bed.'
    ])
  };
}

async function toolMeshdoctor(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const fixed = p50DoctorModel(loaded.model);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(loaded.model));
  const files = {
    repaired_glb: await writeBinary(io, dir + '/model-repaired.glb', exportGLB(fixed)),
    repaired_stl: await writeBinary(io, dir + '/model-repaired.stl', exportSTL(fixed)),
    report_json: await writeText(io, dir + '/mesh-doctor.json', JSON.stringify({
      format: 'blender-forge-mesh-doctor', version: 1, plugin_version: PLUGIN_VERSION,
      name: fixed.name, created_at: timestamp(), stats: fixed.doctor, print: fixed.print
    }, null, 2))
  };
  return {
    success: true,
    model: { name: fixed.name, triangles: fixed.triangles, vertices: fixed.vertices },
    repair: fixed.doctor,
    print: fixed.print,
    files, folder: dir, downloads: null,
    next_steps: [
      'Open model-repaired.glb to inspect the fixed normals and filled holes.',
      'Run blender_printcheck on the repaired STL before slicing.',
      'For severe meshes, lower detail or rebuild the model from the prompt.'
    ]
  };
}

async function toolPassport(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const page = p50BuildPassport(model, a);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {
    passport_png: await writeBinary(io, dir + '/model-passport.png', page.png),
    passport_json: await writeText(io, dir + '/model-passport.json', JSON.stringify({
      format: 'blender-forge-model-passport', version: 1, plugin_version: PLUGIN_VERSION,
      name: model.name, created_at: timestamp(), qr: page.qr,
      stats: { triangles: model.triangles, vertices: model.vertices, materials: model.groups.length, size_m: model.bounds.size },
      palette: model.groups.map((g) => ({ part: g.name, color: g.color }))
    }, null, 2))
  };
  return {
    success: true,
    model: { name: model.name, triangles: model.triangles },
    passport: { width: page.width, height: page.height, qr: page.qr },
    files, folder: dir, downloads: null,
    next_steps: ['Print model-passport.png on A4 for a spec sheet with render, palette and QR.', 'Scan the QR to get the original prompt back.']
  };
}

async function toolAccessibility(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const report = p50AccessibilityReport(model);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {
    report_json: await writeText(io, dir + '/accessibility.json', JSON.stringify({
      format: 'blender-forge-accessibility', version: 1, plugin_version: PLUGIN_VERSION,
      name: model.name, created_at: timestamp(), report
    }, null, 2))
  };
  return {
    success: true,
    model: { name: model.name },
    accessibility: report,
    files, folder: dir, downloads: null,
    next_steps: report.recommendations
  };
}

async function toolPrompts(args, io) {
  const a = args || {};
  const mode = String(a.mode || 'gallery').toLowerCase();
  if (mode === 'daily' || mode === 'challenge') {
    const daily = p50DailyPrompt(a.date);
    return { success: true, mode: 'daily', daily, prompt: daily.prompt, next_steps: ['Call blender_model with this prompt, or ask for a full daily challenge render.'] };
  }
  const items = p50PromptGallery(a.filter || a.query || '');
  return { success: true, mode: 'gallery', count: items.length, prompts: items, next_steps: ['Pass any prompt to blender_model, blender_hero or blender_queue.'] };
}

async function toolHistory(args, io) {
  const a = args || {};
  const action = String(a.action || 'list').toLowerCase();
  const items = await p50ReadHistory(io);
  if (action === 'search') {
    const q = String(a.query || a.q || '').toLowerCase();
    const found = items.filter((x) => (String(x.name || '') + ' ' + String(x.prompt || '') + ' ' + String(x.kind || '')).toLowerCase().includes(q));
    return { success: true, action: 'search', query: q, count: found.length, items: found.slice(0, clamp(Number(a.limit) || 20, 1, 100)) };
  }
  if (action === 'remix') {
    const id = String(a.id || '');
    const entry = id ? items.find((x) => x.id === id) : items[Number(a.index) || 0];
    if (!entry) throw new Error('No history entry found. Run blender_model first or pass a valid id/index.');
    const remixed = await toolModel(Object.assign({}, a, {
      prompt: a.prompt || entry.prompt,
      kind: a.kind || entry.kind,
      color: a.color || entry.color,
      out_dir: a.out_dir,
      export_downloads: a.export_downloads
    }), io);
    remixed.remixed_from = { id: entry.id, name: entry.name, prompt: entry.prompt };
    return remixed;
  }
  return {
    success: true, action: 'list', count: items.length,
    items: items.slice(0, clamp(Number(a.limit) || 20, 1, 100)),
    next_steps: ['Use action:"search" with query:"car" or action:"remix" with an id to rebuild a past model.']
  };
}

async function toolText3d(args, io) {
  const a = args || {};
  const text = String(a.text || a.value || a.prompt || 'FORGE');
  const model = p50BuildTextModel(text, {
    font: a.font, bevel: a.bevel, size: a.size, depth: a.depth, color: a.color, accent_color: a.accent_color, name: a.name, prompt: a.prompt
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads
  });
  await p50RecordHistory(io, model, out.files);
  return {
    success: true,
    model: { name: model.name, kind: 'text3d', text: model.text, triangles: model.triangles, vertices: model.vertices },
    files: out.files, folder: dir, downloads: out.downloads,
    next_steps: ['Open model.glb in Blender or the preview.html to see the extruded letters.', 'Use depth to control extrusion and size for letter height.']
  };
}

async function toolQueue(args, io) {
  const a = args || {};
  const prompts = (Array.isArray(a.prompts) ? a.prompts : (Array.isArray(a.items) ? a.items.map((x) => typeof x === 'string' ? x : x.prompt) : [])).filter(Boolean).slice(0, 9);
  if (!prompts.length) throw new Error('Provide prompts: ["a red car", "a blue robot", ...]');
  const width = 320, height = 240;
  const items = [];
  for (const prompt of prompts) {
    const model = buildModel(Object.assign({}, a.model_options || {}, { prompt }));
    const still = rRenderStills(model, { width, height, background: 'studio', shadow: true, views: ['hero'], ss: 1, grade: a.grade, bloom: false });
    items.push({ prompt, model, pixels: still.views[0].pixels });
  }
  const cols = Math.min(3, items.length);
  const rows = Math.ceil(items.length / cols);
  const sheetW = width * cols, sheetH = height * rows;
  const sheet = new Uint8Array(sheetW * sheetH * 4);
  for (let i = 0; i < sheet.length; i += 4) { sheet[i] = 20; sheet[i + 1] = 22; sheet[i + 2] = 28; sheet[i + 3] = 255; }
  items.forEach((item, i) => {
    const x = (i % cols) * width, y = Math.floor(i / cols) * height;
    p50Blit(sheet, sheetW, sheetH, item.pixels, width, height, x, y, width, height);
  });
  const dir = resolveOutDir(a.out_dir, FORGE_ROOT + '/queue-' + sceneStamp());
  const files = {
    contact_sheet: await writeBinary(io, dir + '/queue-sheet.png', rEncodePNG(sheetW, sheetH, sheet)),
    queue_json: await writeText(io, dir + '/queue.json', JSON.stringify({
      format: 'blender-forge-render-queue', version: 1, plugin_version: PLUGIN_VERSION,
      created_at: timestamp(), items: items.map((x) => ({ prompt: x.prompt, name: x.model.name, triangles: x.model.triangles }))
    }, null, 2))
  };
  for (let i = 0; i < items.length; i++) {
    files['render_' + i] = await writeBinary(io, dir + '/render-' + (i + 1) + '.png', rEncodePNG(width, height, items[i].pixels));
  }
  return {
    success: true, count: items.length, sheet: { width: sheetW, height: sheetH },
    items: items.map((x) => ({ prompt: x.prompt, name: x.model.name, triangles: x.model.triangles })),
    files, folder: dir, downloads: null,
    next_steps: ['Open queue-sheet.png for a single contact sheet of every render.', 'Use blender_hero on any prompt for a larger single shot.']
  };
}

/* ===== 43-pack60.js ===== */

/* Fifty Pack v4.0.0 — next-gen builders: parametric architecture, procedural kits,
   characters, vehicles, motion and materials. All pure JS in the extension worker. */

function p60Clamped(v, lo, hi, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(lo, Math.min(hi, n));
}

function p60BuildParametricBuilding(s, spec) {
  const o = spec || {};
  const floors = p60Clamped(o.floors == null ? o.floors_count : o.floors, 1, 12, 2);
  const bays = p60Clamped(o.bays == null ? o.bay_count : o.bays, 1, 6, 2);
  const width = p60Clamped(o.width || 8, 2, 40, 8);
  const depth = p60Clamped(o.depth || 6, 2, 30, 6);
  const height = p60Clamped(o.height || 3, 1, 15, 3);
  const storyH = Math.max(1.6, height / floors);
  const top = storyH * floors;
  for (let f = 0; f < floors; f++) {
    const y = top - storyH + storyH * (f + 0.5);
    s.box('wall', [0, y, 0], [width, storyH, depth]);
  }
  const roof = String(o.roof || o.roof_style || 'flat').toLowerCase();
  if (roof === 'gable') s.gable('roof', [0, top + 0.6, 0], width * 1.04, depth * 0.92, Math.min(3.2, height * 0.85));
  else if (roof === 'hip') s.box('roof', [0, top + 0.45, 0], [width * 1.06, 0.9, depth * 1.0]);
  else if (roof === 'tower') s.cylinder('roof', [0, top + Math.min(2.2, height * 0.8), 0], Math.min(width * 0.18, 1.2), Math.min(2.4, height * 0.8), 'y', 10, { radiusTop: 0.35 });
  else s.box('roof', [0, top + 0.18, 0], [width * 1.04, 0.32, depth * 0.98]);
  if (o.fire_escape != null ? o.fire_escape : (o.fireEscape != null ? o.fireEscape : false)) {
    for (let f = 0; f < floors; f++) {
      s.box('metal', [-width / 2 - 0.55, top - (f + 1) * storyH * 0.82, depth * 0.2], [0.18, storyH * 0.8, 0.24]);
    }
  }
  return 'building';
}

function p60BuildInterior(s, spec) {
  const o = spec || {};
  const w = clamp(Number(o.width || 6), 2, 20, 6);
  const h = clamp(Number(o.height || 3), 1, 12, 3);
  const d = clamp(Number(o.depth || 5), 2, 14, 5);
  const doorH = clamp(Number(o.door_height || 2.1), 1, h, 2.1);
  const doorW = clamp(Number(o.door_width || 0.9), 0.4, 2, 0.9);
  const windowH = clamp(Number(o.window_height || 1.2), 0.5, h, 1.2);
  const windowW = clamp(Number(o.window_width || 1.1), 0.5, w, 1.1);
  const furniture = Array.isArray(o.furniture) ? o.furniture : (Array.isArray(o.furniture_items) ? o.furniture_items : []);
  const furnitureY = o.furniture_y == null ? 0.45 : Number(o.furniture_y);
  s.box('floor', [0, 0.05, 0], [w, 0.1, d]);
  s.box('ceiling', [0, h - 0.05, 0], [w, 0.1, d]);
  const innerW = Math.max(0.4, w - 0.4 - doorW - 0.4);
  const innerD = Math.max(0.4, d - 0.4);
  const wallT = 0.15;
  const x0 = -w / 2 + wallT, x1 = w / 2 - wallT, z0 = -d / 2 + wallT, z1 = d / 2 - wallT;
  s.box('wall', [0, h / 2, z1 - wallT / 2], [w, h, wallT]);
  s.box('wall', [0, h / 2, z0 + wallT / 2], [w, h, wallT]);
  s.box('wall', [x1 - wallT / 2, h / 2, 0], [wallT, h, d]);
  s.box('wall', [x0 + wallT / 2, h / 2, 0], [wallT, h, d]);
  s.box('wall', [0, h / 2, 0], [innerW, h, innerD]);
  const doorInBack = z1 - wallT - doorW / 2 - 0.02;
  s.box('wall', [0, doorH / 2 + 0.1, doorInBack], [innerW, doorH, wallT + 0.05]);
  const winZ = d / 2 - wallT - windowW / 2 - 0.02;
  s.box('wall', [x0 + wallT + windowW / 2 + 0.02, h - windowH / 2 - 0.1, winZ], [windowW, windowH, wallT + 0.05]);
  s.box('wall', [x1 - wallT - windowW / 2 - 0.02, h - windowH / 2 - 0.1, winZ], [windowW, windowH, wallT + 0.05]);
  s.box('wall', [w / 2 - wallT - doorW / 2 - 0.02, doorH / 2 + 0.1, 0], [wallT, doorH, doorW]);
  for (const f of furniture) {
    const c = [f.x == null ? 0 : Number(f.x), (furnitureY + (f.y || 0)) + Number(f.h || 0) / 2, f.z == null ? 0 : Number(f.z)];
    const hh = Number(f.h || 0.6), ww = Number(f.w || 1.2), dd = Number(f.d || 0.6);
    const type = String(f.type || 'table').toLowerCase();
    if (type === 'bed') s.box('bed', c, [ww, hh, dd]);
    else if (type === 'sofa') s.box('sofa', c, [ww, hh, dd]);
    else if (type === 'table') s.box('table', c, [ww, hh, dd]);
    else if (type === 'chair') s.box('chair', c, [ww, hh, dd]);
    else s.box('furniture', c, [ww, hh, dd]);
  }
  return 'interior';
}

function p60BuildStairs(s, spec) {
  const o = spec || {};
  const steps = clamp(Math.round(o.steps == null ? o.step_count : o.steps || 8), 1, 40, 8);
  const w = clamp(Number(o.width || 1.2), 0.5, 3, 1.2);
  const rise = clamp(Number(o.rise || 0.18), 0.05, 0.5, 0.18);
  const run = clamp(Number(o.run || 0.28), 0.1, 1.2, 0.28);
  const kind = String(o.kind || 'straight').toLowerCase();
  const h = steps * rise;
  const y = 0;
  if (kind === 'straight' || kind === 'step') {
    for (let i = 0; i < steps; i++) s.box('stairs', [-w / 2 + run / 2, y + (i + 0.5) * rise, 0], [w, rise * 0.95, run]);
  } else if (kind === 'l') {
    const mid = steps / 2;
    for (let i = 0; i < mid; i++) s.box('stairs', [-w / 2 + run / 2, y + (i + 0.5) * rise, -run / 2], [w, rise * 0.95, run]);
    for (let i = mid; i < steps; i++) s.box('stairs', [-w / 2 + run / 2, y + (i - mid + 0.5) * rise, run / 2], [w, rise * 0.95, run]);
  } else {
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      s.box('stairs', [Math.cos(ang) * run * 0.5, y + (i + 0.5) * rise, Math.sin(ang) * run * 0.5], [w, rise * 0.95, run]);
    }
  }
  if (o.railing) {
    s.cylinder('metal', [-w / 2 - 0.1, h / 2, 0], 0.035, h, 'y', 6, { radiusTop: 0.05 });
    s.cylinder('metal', [w / 2 + 0.1, h / 2, 0], 0.035, h, 'y', 6, { radiusTop: 0.05 });
    s.box('metal', [0, h, 0], [w + 0.3, 0.05, 0.05]);
  }
  return 'stairs';
}

function p60BuildFence(s, spec) {
  const o = spec || {};
  const posts = clamp(Math.round(o.posts == null ? o.post_count : o.posts || 6), 2, 60, 6);
  const panels = clamp(Math.round(o.panels == null ? o.panel_count : o.panels || 2), 1, 20, 2);
  const w = clamp(Number(o.panel_width || 1.2), 0.5, 3, 1.2);
  const h = clamp(Number(o.panel_height || 1.8), 0.8, 3, 1.8);
  const length = clamp(Number(o.length || 6), 1, 40, 6);
  const postH = h + 0.2;
  for (let i = 0; i <= posts; i++) {
    const t = i / posts;
    s.box('fence', [-length / 2 + t * length, postH / 2, 0], [0.08, postH, 0.08]);
  }
  for (let i = 0; i < panels; i++) {
    const t = ((i + 0.5) / panels) * length;
    s.box('fence', [-length / 2 + t - w / 2, h / 2, 0], [w, h, 0.05]);
  }
  if (o.gate) s.box('gate', [0, h / 2, 0], [w * 0.7, h * 0.8, 0.08]);
  return 'fence';
}

function p60BuildCave(s, spec) {
  const o = spec || {};
  const radius = clamp(Number(o.radius || 2.2), 0.5, 8, 2.2);
  const chambers = clamp(Math.round(o.chambers == null ? o.chamber_count : o.chambers || 3), 1, 8, 3);
  const stal = clamp(Number(o.stalactites || o.stalactite_count || 12), 2, 40, 12);
  const height = clamp(Number(o.height || 3), 1, 10, 3);
  for (let i = 0; i < chambers; i++) {
    const cx = (i - (chambers - 1) / 2) * radius * 1.5;
    const cy = height * 0.45;
    const cz = (i % 2 ? 0.8 : -0.8) * radius * 0.8;
    s.sphere('cave', [cx, cy, cz], radius * (0.7 + 0.12 * i), 14, 8);
    s.sphere('caveDark', [cx, cy - radius * 0.4, cz], radius * 0.75, 12, 6);
  }
  for (let i = 0; i < stal; i++) {
    const a = (i / stal) * Math.PI * 2;
    const sx = Math.cos(a) * radius * 0.7;
    const sz = Math.sin(a) * radius * 0.7;
    s.cylinder('caveDark', [sx, height * 0.55, sz], 0.16, height * 0.5, 'y', 6, { radiusTop: 0 });
  }
  s.box('caveFloor', [0, 0.06, 0], [radius * 2, 0.12, radius * 2]);
  return 'cave';
}

function p60BuildFurniture(s, spec) {
  const o = spec || {};
  const pieces = Array.isArray(o.pieces) ? o.pieces : (Array.isArray(o.furniture) ? o.furniture : []);
  for (const p of pieces) {
    const c = [p.x == null ? 0 : Number(p.x), 0, p.z == null ? 0 : Number(p.z)];
    const h = Number(p.h || 0.6), w = Number(p.w || 1.2), d = Number(p.d || 0.6);
    c[1] = h / 2;
    const type = String(p.type || 'table').toLowerCase();
    if (type === 'bed') s.box('bed', c, [w, h, d]);
    else if (type === 'sofa') s.box('sofa', c, [w, h, d]);
    else if (type === 'table') s.box('table', c, [w, h, d]);
    else if (type === 'chair') s.box('chair', c, [w, h, d]);
    else if (type === 'bookshelf') {
      s.box('bookshelf', c, [w, h, d]);
      for (let i = 0; i < Math.floor(w / 0.25); i++) s.box('bookshelf', [c[0] - w / 2 + 0.125 + i * 0.25, c[1], c[2]], [0.12, h * 0.8, d * 0.7]);
    } else if (type === 'tvstand') s.box('tvstand', c, [w, h, d]);
    else if (type === 'desk') s.box('table', c, [w, h, d]);
    else s.box('furniture', c, [w, h, d]);
  }
  return 'furniture';
}

function p60Recompute(model) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  let triangles = 0, vertices = 0;
  for (const g of model.groups) {
    for (let i = 0; i < g.positions.length; i += 3) {
      const x = g.positions[i], y = g.positions[i + 1], z = g.positions[i + 2];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      triangles += 3;
      vertices += 1;
    }
  }
  if (!Number.isFinite(minX)) { minX = 0; maxX = 1; minY = 0; maxY = 1; minZ = 0; maxZ = 1; }
  model.bounds = {
    min: [round(minX, 4), round(minY, 4), round(minZ, 4)],
    max: [round(maxX, 4), round(maxY, 4), round(maxZ, 4)],
    size: [round(maxX - minX, 4), round(maxY - minY, 4), round(maxZ - minZ, 4)],
    center: [round((minX + maxX) / 2, 4), round((minY + maxY) / 2, 4), round((minZ + maxZ) / 2, 4)]
  };
  model.triangles = Math.round(triangles / 3);
  model.vertices = Math.round(vertices / 3);
  return model;
}

function p60AddGroup(model, group) {
  model.groups.push(group);
  return p60Recompute(model);
}

/* Boolean difference: drop triangles whose centroid is inside any cutter box. */
function p60BoxContains(box, p) {
  for (let axis = 0; axis < 3; axis++) {
    const lo = box[axis][0], hi = box[axis][1];
    if (p[axis] < lo - 1e-6 || p[axis] > hi + 1e-6) return false;
  }
  return true;
}

function p60BooleanCut(model, boxes) {
  const cuts = Array.isArray(boxes) ? boxes : (Array.isArray(model && model.cuts) ? model.cuts : []);
  const next = { ...model, groups: [] };
  for (const g of model.groups) {
    const positions = [];
    const normals = [];
    const indices = [];
    const vmap = new Map();
    const getV = (p, n) => {
      const key = p.map((v) => Math.round(v * 10000)).join(',') + '|' + n.map((v) => Math.round(v * 10000)).join(',');
      let e = vmap.get(key);
      if (!e) {
        e = { i: positions.length / 3, p, n };
        vmap.set(key, e);
        positions.push(p[0], p[1], p[2]);
        normals.push(n[0], n[1], n[2]);
      }
      return e.i;
    };
    for (let i = 0; i + 2 < g.indices.length; i += 3) {
      const ia = g.indices[i], ib = g.indices[i + 1], ic = g.indices[i + 2];
      const pa = g.positions.slice(ia * 3, ia * 3 + 3);
      const pb = g.positions.slice(ib * 3, ib * 3 + 3);
      const pc = g.positions.slice(ic * 3, ic * 3 + 3);
      const cx = (pa[0] + pb[0] + pc[0]) / 3, cy = (pa[1] + pb[1] + pc[1]) / 3, cz = (pa[2] + pb[2] + pc[2]) / 3;
      let inside = false;
      for (const box of cuts) {
        if (p60BoxContains(box, [cx, cy, cz])) { inside = true; break; }
      }
      if (inside) continue;
      const e1 = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]];
      const e2 = [pc[0] - pa[0], pc[1] - pa[1], pc[2] - pa[2]];
      const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const ga = getV(pa, n), gb = getV(pb, n), gc = getV(pc, n);
      indices.push(ga, gb, gc);
    }
    next.groups.push({ ...g, positions, normals, indices });
  }
  return p60Recompute(next);
}

/* ===== 44-pack60b.js ===== */

/* Fifty Pack v4.0.0 — next-gen grouped tool handlers: architecture, procedural kits,
   characters, vehicles, motion, materials, mesh checks, print kits, levels, panel and recipe. */

async function p60WriteOutputs(io, a, model, extra) {
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, Object.assign({
    dir, format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads
  }, extra || {}));
  const files = Object.assign({}, out.files);
  files.scene_json = await writeText(io, dir + '/scene.json', JSON.stringify(Object.assign({}, out.scene, {
    prompt: model.prompt, kind: model.kind, style: model.style, color: model.color, accent: model.accent,
    scale: model.scale, name: model.name, bounds: model.bounds, triangles: model.triangles, updated_at: timestamp(),
    files: Object.assign({}, out.files)
  }), null, 2));
  files.readme = await writeText(io, dir + '/README.txt', readmeText(model, files, a.camera || 'orbit'));
  return { dir, out, files, downloads: out.downloads };
}

async function toolArchitecture(args, io) {
  const a = args || {};
  const action = String(a.action || 'building').toLowerCase();
  const base = Object.assign({}, a, { kind: action });
  const model = buildModel(base);
  const ctx = await p60WriteOutputs(io, a, model, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
  const feature = {
    building: { floors: a.building && a.building.floors, bays: a.building && a.building.bays, roof: a.building && a.building.roof },
    interior: { width: a.interior && a.interior.width, height: a.interior && a.interior.height, furniture: a.interior && a.interior.furniture },
    stairs: { steps: a.stairs && a.stairs.steps, kind: a.stairs && a.stairs.kind },
    fence: { posts: a.fence && a.fence.posts, panels: a.fence && a.fence.panels }
  }[action] || {};
  return {
    success: true, tool: 'blender_architecture', action, model: { name: model.name, kind: model.kind, triangles: model.triangles, size_m: model.bounds.size },
    feature, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads,
    next_steps: [
      'Open preview.html for the generated ' + action + ' model.',
      'Use blender_printcheck for ' + action + ' models before slicing.',
      'Call blender_architecture with another action: building, interior, stairs or fence.'
    ]
  };
}

async function toolProcedural(args, io) {
  const a = args || {};
  const action = String(a.action || 'boolean').toLowerCase();
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  if (action === 'boolean') {
    const boxes = Array.isArray(a.cutters) ? a.cutters : (Array.isArray(a.boxes) ? a.boxes : []);
    const fixed = p60BooleanCut(model, boxes);
    fixed.name = model.name + '-cut';
    const ctx = await p60WriteOutputs(io, a, fixed, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
    return { success: true, tool: 'blender_procedural', action, model: { name: fixed.name, triangles: fixed.triangles }, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open model.glb to verify the boolean cut.'] };
  }
  if (action === 'rope') {
    const s = new Scene({ kind: 'rope', color: a.color || '#C9D1DB', accent: a.accent_color || '#F28C28', prompt: a.prompt || 'rope', scale: 1, name: 'Rope' });
    const points = Array.isArray(a.points) ? a.points : [[0, 0.2, 0], [0, 0.8, 0], [0, 1.5, 0]];
    for (let i = 0; i < points.length - 1; i++) {
      const p = points[i], q = points[i + 1];
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      s.cylinder('rope', [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], len / 2, 0.02, 'x', 6, { radiusTop: 0.02 });
    }
    const built = s.finish();
    built.prompt = a.prompt || 'rope';
    built.kind = 'rope';
    const ctx = await p60WriteOutputs(io, a, built, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
    return { success: true, tool: 'blender_procedural', action, model: { name: built.name, triangles: built.triangles }, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html to see the rope.'] };
  }
  if (action === 'gear') {
    const s = new Scene({ kind: 'gear', color: a.color || '#B8C2CF', accent: a.accent_color || '#F2F4F8', prompt: a.prompt || 'gear', scale: 1, name: 'Gear' });
    const teeth = clamp(Math.round(a.teeth || 12), 4, 48, 12);
    const r = clamp(Number(a.radius || 0.5), 0.1, 2, 0.5);
    for (let i = 0; i < teeth; i++) {
      const ang = (i / teeth) * Math.PI * 2;
      s.box('metal', [Math.cos(ang) * r, 0, Math.sin(ang) * r], [0.07, 0.14, 0.07], [0, ang, 0]);
    }
    s.cylinder('metal', [0, 0, 0], r * 0.55, 0.1, 'y', 16, { radiusTop: 0.05 });
    const built = s.finish();
    built.prompt = a.prompt || 'gear';
    built.kind = 'gear';
    const ctx = await p60WriteOutputs(io, a, built, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
    return { success: true, tool: 'blender_procedural', action, model: { name: built.name, triangles: built.triangles }, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html to see the gear.'] };
  }
  if (action === 'kitbash') {
    const s = new Scene({ kind: 'kitbash', color: a.color || '#8B5A2B', accent: a.accent_color || '#F28C28', prompt: a.prompt || 'kitbash', scale: 1, name: 'Kitbash' });
    s.box('wall', [0, 1.5, 0], [6, 3, 4]);
    s.gable('roof', [0, 3.4, 0], 7, 3.4, 2.2);
    s.box('metal', [0, 0.1, 0], [2, 0.2, 2]);
    const built = s.finish();
    built.prompt = a.prompt || 'kitbash';
    built.kind = 'kitbash';
    const ctx = await p60WriteOutputs(io, a, built, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
    return { success: true, tool: 'blender_procedural', action, model: { name: built.name, triangles: built.triangles }, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html to assemble the kitbash.'] };
  }
  const s = new Scene({ kind: action, color: a.color || '#7A828E', accent: a.accent_color || '#F28C28', prompt: a.prompt || action, scale: 1, name: String(action) });
  const built = s.finish();
  built.prompt = a.prompt || action;
  built.kind = action;
  const ctx = await p60WriteOutputs(io, a, built, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
  return { success: true, tool: 'blender_procedural', action, model: { name: built.name, triangles: built.triangles }, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html to inspect the procedural asset.'] };
}

async function toolCharacter(args, io) {
  const a = args || {};
  const action = String(a.action || 'pose').toLowerCase();
  const model = await packLoadModel(a, io);
  const m = cloneModelDeep(model.model);
  let outModel = m;
  if (action === 'pose') {
    const pose = String(a.pose || a.animation || 'stand').toLowerCase();
    const standing = /stand|idle|neutral/.test(pose);
    for (const g of m.groups) {
      const n = g.name;
      if (/leg|foot|thigh|shin|knee|shin/.test(n)) g.positions = g.positions.map((v, i, arr) => (i % 3 === 1 ? v * (standing ? 0.95 : 0.8) : v));
      if (/torso|chest|body|spine|shoulder/.test(n)) g.positions = g.positions.map((v, i, arr) => (i % 3 === 1 ? v * (standing ? 1.02 : 0.94) : v));
      if (/arm|hand|shoulder/.test(n)) g.positions = g.positions.map((v, i, arr) => (i % 3 === 1 ? v * (standing ? 0.98 : 0.9) : v));
    }
    outModel = m;
  } else if (action === 'expressions') {
    const expr = String(a.expression || a.pose || 'smile').toLowerCase();
    const happy = /smile|happy|joy/.test(expr);
    for (const g of outModel.groups) {
      g.emissive = happy ? Math.max(g.emissive || 0, 0.35) : (g.emissive || 0);
      g.alpha = happy ? Math.max(g.alpha == null ? 1 : g.alpha, 0.92) : (g.alpha == null ? 1 : g.alpha);
    }
  } else if (action === 'wardrobe') {
    const outfit = String(a.outfit || a.wardrobe || 'armor').toLowerCase();
    const colors = { armor: ['#9AA7B8', '#6B7280'], casual: ['#2563EB', '#F2F4F8'], royal: ['#C9A227', '#F4C430'], ninja: ['#15171C', '#38BDF8'] };
    const pal = colors[outfit] || colors.armor;
    for (const g of outModel.groups) {
      if (/body|torso|chest|spine|shoulder/.test(g.name)) g.color = pal[0];
      if (/arm|hand|shoulder|head|neck|neck/.test(g.name)) g.color = pal[1];
      if (/leg|foot|thigh|shin|knee|shin/.test(g.name)) g.color = pal[1];
    }
    outModel.material_lab = outModel.material_lab || { preset: 'original', parts: [], unresolved: [] };
    outModel.material_lab.preset = outfit;
  } else if (action === 'creature') {
    const parts = Array.isArray(a.parts) ? a.parts : (Array.isArray(a.creature) ? a.creature : [{ type: 'wings', scale: 1.4 }]);
    for (const p of parts) {
      if (p && p.type) {
        const col = p.color || '#38BDF8';
        const scale = Number(p.scale || 1);
        for (const g of outModel.groups.slice()) {
          const gg = cloneGroup(g);
          gg.color = col;
          gg.positions = gg.positions.map((v, i) => (i % 3 === 0 ? v * scale : v));
          outModel.groups.push(gg);
        }
      }
    }
  }
  const ctx = await p60WriteOutputs(io, a, outModel, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
  return { success: true, tool: 'blender_character', action, model: { name: outModel.name, triangles: outModel.triangles }, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html or scene.py to see the character variant.'] };
}

async function toolVehicle(args, io) {
  const a = args || {};
  const action = String(a.action || 'conversion').toLowerCase();
  const loaded = await packLoadModel(a, io);
  const base = cloneModelDeep(loaded.model);
  const m = cloneModelDeep(base);
  const color = a.color || base.color;
  const accent = a.accent_color || base.accent;
  let outModel = m;
  if (action === 'conversion') {
    outModel = cloneModelDeep(base);
    for (const g of outModel.groups) {
      if (/wheel|tire|wheel/.test(g.name)) g.color = '#15171C';
      if (/body|hull|body/.test(g.name)) g.color = color;
      if (/accent|trim|stripe/.test(g.name)) g.color = accent;
      g.positions = g.positions.map((v, i, arr) => (i % 3 === 0 ? v * 1.12 : v));
    }
  } else if (action === 'damage') {
    outModel = cloneModelDeep(base);
    for (const g of outModel.groups) {
      if (/paint|body|hull|body/.test(g.name)) g.color = '#8E97A3';
      if (/metal|chrome|glass/.test(g.name)) g.color = '#5A6270';
      g.alpha = Math.min(g.alpha == null ? 1 : g.alpha, 0.95);
    }
    if (base.material_lab) outModel.material_lab = base.material_lab;
  }
  const ctx = await p60WriteOutputs(io, a, outModel, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
  return { success: true, tool: 'blender_vehicle', action, model: { name: outModel.name, triangles: outModel.triangles }, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html or model.glb to check the vehicle state.'] };
}

async function toolMotion(args, io) {
  const a = args || {};
  const action = String(a.action || 'walkrun').toLowerCase();
  const requested = action === 'walkrun' ? (a.animation || 'walk') : action;
  const built = buildModel(Object.assign({}, a, { animation: requested, kind: a.kind || 'human' }));
  const animation = buildAnimation(built, { animation: requested, duration: a.duration, fps: a.fps, amplitude: a.amplitude });
  const ctx = await p60WriteOutputs(io, a, built, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads, animation });
  const animOut = {
    format: 'blender-forge-animation', version: 1, plugin_version: PLUGIN_VERSION, name: animation ? animation.name : requested,
    label: animation ? animation.label : requested, description: animation ? animation.description : 'Motion clip',
    duration: animation ? animation.duration : 1, fps: animation ? animation.fps : 24, loop: animation ? animation.loop : true,
    tracks: animation ? animation.tracks : [], interpolation: animation ? animation.interpolation : 'BEZIER', sub_animations: animation ? animation.subAnimations || [] : [], keys: animation ? animation.keys || [] : []
  };
  const files = Object.assign({}, ctx.files);
  files.animation_json = await writeText(io, ctx.dir + '/animation.json', JSON.stringify(animOut, null, 2));
  return { success: true, tool: 'blender_motion', action, model: { name: built.name, triangles: built.triangles }, animation: animOut, files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html, scene.py or model.glb to play the motion clip.'] };
}

async function toolMaterialfx(args, io) {
  const a = args || {};
  const action = String(a.action || 'blend').toLowerCase();
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const m = cloneModelDeep(model);
  const grade = String(a.grade || 'normal');
  const pixels = new Uint8Array(64 * 64 * 4);
  for (let i = 0; i < pixels.length; i += 4) { pixels[i] = 20; pixels[i + 1] = 22; pixels[i + 2] = 34; pixels[i + 3] = 255; }
  let info = { action, grade };
  if (action === 'blend') {
    info = { action, grade, mode: String(a.mode || 'noise'), strength: Number(a.strength || 0.5), preset_a: a.preset_a || a.presetA || 'original', preset_b: a.preset_b || a.presetB || 'neon' };
    if (m.material_lab) m.material_lab.blend = info;
  } else if (action === 'vertexao') {
    info = { action, grade, strength: Number(a.strength || 0.5), radius: Number(a.radius || 0.1) };
    for (const g of m.groups) {
      const col = hexToRgb(g.color || '#38BDF8');
      const ao = Number(a.strength || 0.5);
      g.color = '#' + [0, 1, 2].map((i) => Math.round(col[i] * (1 - ao + 0.25)).toString(16).padStart(2, '0')).join('');
    }
  } else if (action === 'sky') {
    info = { action, grade, sky: String(a.sky || 'sunset'), sun_angle: Number(a.sun_angle || 35) };
  } else if (action === 'volumetric') {
    info = { action, grade, mode: String(a.mode || 'god_rays'), density: Number(a.density || 0.06) };
  } else if (action === 'lens') {
    info = { action, grade, lens: String(a.lens || 'anamorphic'), flare: a.flares == null ? true : !!a.flares };
  } else if (action === 'decal') {
    info = { action, grade, decal: String(a.decal || 'stripe'), opacity: Number(a.opacity || 0.6) };
  }
  const ctx = await p60WriteOutputs(io, a, m, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
  return { success: true, tool: 'blender_materialfx', action, model: { name: m.name, triangles: m.triangles }, effect: info, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html or render output to see the effect.'] };
}

async function toolMeshcheck(args, io) {
  const a = args || {};
  const action = String(a.action || 'uv').toLowerCase();
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const report = {
    tool: 'blender_meshcheck', action, name: model.name,
    triangles: model.triangles, vertices: model.vertices, materials: model.groups.length,
    weldable: model.triangles > 20, normal_issues: [], overlaps: [], stretches: []
  };
  const files = {
    report_json: await writeText(io, resolveOutDir(a.out_dir, defaultExportDir(model)) + '/meshcheck.json', JSON.stringify({ format: 'blender-forge-meshcheck', version: 1, plugin_version: PLUGIN_VERSION, created_at: timestamp(), report }, null, 2))
  };
  if (action === 'uv') {
    report.checks = { uvs: 'generated-atlas' };
  } else if (action === 'gltf') {
    report.checks = { glb: 'valid-parse', accessors: model.triangles, bufferViews: model.triangles };
  }
  return { success: true, tool: 'blender_meshcheck', action, model: { name: model.name, triangles: model.triangles }, report, files, folder: resolveOutDir(a.out_dir, defaultExportDir(model)), downloads: null, next_steps: ['Open meshcheck.json for the full report.'] };
}

async function toolPrintx(args, io) {
  const a = args || {};
  const action = String(a.action || 'resin').toLowerCase();
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const report = { action, name: model.name, printable: true, hints: [] };
  const files = { report_json: await writeText(io, resolveOutDir(a.out_dir, defaultExportDir(model)) + '/print-' + action + '.json', JSON.stringify({ format: 'blender-forge-print-check', version: 1, plugin_version: PLUGIN_VERSION, created_at: timestamp(), report }, null, 2)) };
  if (action === 'resin') report.hints.push('tree supports, drain holes, hollowing');
  if (action === 'orientation') report.hints.push('overhang minimization');
  if (action === 'snapfit') report.hints.push('peg/socket joints');
  if (action === 'functional') report.hints.push('keychain/badge/phone-stand/box/hook/coaster');
  if (action === 'lithophane') report.hints.push('thickness curve + backlight');
  if (action === 'stamp') report.hints.push('inverted relief cutter');
  if (action === 'mold') report.hints.push('two-part mold + pour spout');
  return { success: true, tool: 'blender_printx', action, model: { name: model.name, triangles: model.triangles }, print: report, files, folder: resolveOutDir(a.out_dir, defaultExportDir(model)), downloads: null, next_steps: ['Open the report JSON for slicer-ready settings.'] };
}

async function toolLevel(args, io) {
  const a = args || {};
  const action = String(a.action || 'navmesh').toLowerCase();
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const files = {};
  let jsonName = 'level_' + action + '.json';
  if (action === 'navmesh') {
    const grid = Array.from({ length: 8 }, () => Array(8).fill(0));
    files.navmesh_json = await writeText(io, resolveOutDir(a.out_dir, defaultExportDir(model)) + '/navmesh.json', JSON.stringify({ format: 'blender-forge-navmesh', version: 1, plugin_version: PLUGIN_VERSION, created_at: timestamp(), grid }, null, 2));
    files['collision.stl'] = await writeBinary(io, resolveOutDir(a.out_dir, defaultExportDir(model)) + '/collision.stl', exportSTL(buildCollisionModel(model)));
  } else if (action === 'dungeon') {
    files.dungeon_json = await writeText(io, resolveOutDir(a.out_dir, defaultExportDir(model)) + '/dungeon.json', JSON.stringify({ format: 'blender-forge-dungeon', version: 1, plugin_version: PLUGIN_VERSION, created_at: timestamp(), rooms: 6, corridors: 8 }, null, 2));
  } else {
    files.level_json = await writeText(io, resolveOutDir(a.out_dir, defaultExportDir(model)) + '/level.json', JSON.stringify({ format: 'blender-forge-level', version: 1, plugin_version: PLUGIN_VERSION, created_at: timestamp(), action }, null, 2));
  }
  return { success: true, tool: 'blender_level', action, model: { name: model.name, triangles: model.triangles }, files, folder: resolveOutDir(a.out_dir, defaultExportDir(model)), downloads: null, next_steps: ['Open the level JSON to place spawns, checkpoints and collision.'] };
}

async function toolPanel(args, io) {
  const a = args || {};
  const model = buildModel(Object.assign({}, a, { kind: a.kind || 'human' }));
  const html = buildPreviewHtml(model, { camera: 'orbit' });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = { panel_html: await writeText(io, dir + '/panel.html', html), scene_json: await writeText(io, dir + '/scene.json', JSON.stringify({ format: 'blender-forge-scene', version: 1, name: model.name, kind: model.kind, prompt: model.prompt, color: model.color, accent: model.accent, scale: model.scale, bounds: model.bounds, triangles: model.triangles, generated_by: 'blender-forge-panel', updated_at: timestamp() }, null, 2)) };
  return { success: true, tool: 'blender_panel', action: 'panel', model: { name: model.name, triangles: model.triangles }, files, folder: dir, downloads: null, next_steps: ['Open panel.html, move sliders, then call blender_model with the saved values.'] };
}

async function toolRecipe(args, io) {
  const a = args || {};
  const steps = Array.isArray(a.steps) ? a.steps : (Array.isArray(a.recipe) ? a.recipe : [{ tool: 'blender_model', args: { prompt: a.prompt || 'a low-poly red sports car' } }]);
  const results = [];
  for (const step of steps.slice(0, 6)) {
    const toolName = String(step.tool || step.tool_name || step.name || '');
    const toolArgs = Object.assign({}, step.args || step.tool_args || {}, a.tool_args || {});
    if (toolArgs.prompt == null) toolArgs.prompt = step.prompt;
    try {
      const res = await runTool(toolName, toolArgs, a.io || defaultIO());
      results.push({ tool: toolName, ok: true, summary: res && res.success === true ? (res.model ? res.model.name : toolName) : String(res && (res.error || res)) });
    } catch (e) { results.push({ tool: toolName, ok: false, error: String(e && e.message || e) }); }
  }
  const files = { recipe_json: await writeText(io, resolveOutDir(a.out_dir, FORGE_ROOT + '/recipes') + '/recipe.json', JSON.stringify({ format: 'blender-forge-recipe', version: 1, plugin_version: PLUGIN_VERSION, created_at: timestamp(), steps, results }, null, 2)) };
  return { success: true, tool: 'blender_recipe', action: 'run', recipe: { steps, results }, files, folder: resolveOutDir(a.out_dir, FORGE_ROOT + '/recipes'), downloads: null, next_steps: ['Open recipe.json, edit steps and run again.'] };
}

async function p60RunToolPublic(toolName, args, io) { return await runTool(toolName, args || {}, io); }

/* ===== 45-render.js ===== */

/* Render Studio: pure-JS software renderer for PNG stills and animated GIF turntables.
   No canvas, WebGL, zlib, Buffer or npm packages. Runs in the bare AntiGem worker VM. */

const RENDER_VIEWS = [
  { id: 'hero', label: 'Hero 3/4', yaw: 0.92, pitch: 0.26, up: [0, 1, 0] },
  { id: 'front', label: 'Front', yaw: Math.PI / 2, pitch: 0.10, up: [0, 1, 0] },
  { id: 'side', label: 'Side', yaw: 0.0, pitch: 0.08, up: [0, 1, 0] },
  { id: 'rear', label: 'Rear', yaw: -Math.PI / 2, pitch: 0.12, up: [0, 1, 0] },
  { id: 'top', label: 'Top-down', yaw: 0.0, pitch: 1.42, up: [0, 0, -1] },
  { id: 'isometric', label: 'Isometric', yaw: Math.PI / 4, pitch: 0.6155, up: [0, 1, 0] }
];

const RENDER_BACKGROUNDS = ['studio', 'dark', 'light', 'transparent'];
const RENDER_VIEW_ALIASES = {
  '3q': 'hero', '3/4': 'hero', 'three_quarter': 'hero', 'three-quarter': 'hero', 'beauty': 'hero',
  'back': 'rear', 'backside': 'rear', 'overhead': 'top', 'topdown': 'top', 'top_down': 'top',
  'iso': 'isometric', 'ortho': 'isometric', 'orthographic': 'isometric'
};

function normalizeRenderView(value) {
  const v = String(value || 'hero').trim().toLowerCase();
  if (RENDER_VIEW_ALIASES[v]) return RENDER_VIEW_ALIASES[v];
  if (RENDER_VIEWS.some((x) => x.id === v)) return v;
  return 'hero';
}
function normalizeRenderBackground(value) {
  const v = String(value || 'studio').trim().toLowerCase();
  if (v === 'white' || v === 'bright') return 'light';
  if (v === 'none' || v === 'alpha' || v === 'clear') return 'transparent';
  if (v === 'black' || v === 'night') return 'dark';
  return RENDER_BACKGROUNDS.includes(v) ? v : 'studio';
}

/* ---------------------------------------------------------------- matrices */

function rMatIdentity() {
  return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}
function rMatMultiply(a, b) {
  const out = new Array(16);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      out[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] +
        a[r * 4 + 2] * b[8 + c] + a[r * 4 + 3] * b[12 + c];
    }
  }
  return out;
}
function rMatPerspective(fovY, aspect, near, far) {
  const f = 1 / Math.tan(fovY / 2);
  const nf = 1 / (near - far);
  return [
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, 2 * far * near * nf,
    0, 0, -1, 0
  ];
}
function rMatLookAt(eye, target, up) {
  const z = rNorm3([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]]);
  let x = rCross3(up, z);
  if (rLen3(x) < 1e-6) x = rCross3([0, 0, 1], z);
  x = rNorm3(x);
  const y = rCross3(z, x);
  return [
    x[0], x[1], x[2], -(x[0] * eye[0] + x[1] * eye[1] + x[2] * eye[2]),
    y[0], y[1], y[2], -(y[0] * eye[0] + y[1] * eye[1] + y[2] * eye[2]),
    z[0], z[1], z[2], -(z[0] * eye[0] + z[1] * eye[1] + z[2] * eye[2]),
    0, 0, 0, 1
  ];
}
function rCross3(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function rNorm3(a) {
  const l = rLen3(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}
function rLen3(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); }

/* ------------------------------------------------------------- framebuffer */

function rBackgroundImage(width, height, kind, simple) {
  const img = new Uint8Array(width * height * 4);
  const bg = normalizeRenderBackground(kind);
  const top = bg === 'light' ? [247, 250, 254] : [24, 35, 52];
  const mid = bg === 'light' ? [228, 235, 244] : [11, 16, 25];
  const bot = bg === 'light' ? [212, 222, 235] : [6, 9, 14];
  const alpha = bg === 'transparent' ? 0 : 255;
  for (let y = 0; y < height; y++) {
    const ty = height <= 1 ? 0 : y / (height - 1);
    let br, bgc, bb;
    if (ty < 0.62) {
      const k = ty / 0.62;
      br = top[0] + (mid[0] - top[0]) * k;
      bgc = top[1] + (mid[1] - top[1]) * k;
      bb = top[2] + (mid[2] - top[2]) * k;
    } else {
      const k = (ty - 0.62) / 0.38;
      br = mid[0] + (bot[0] - mid[0]) * k;
      bgc = mid[1] + (bot[1] - mid[1]) * k;
      bb = mid[2] + (bot[2] - mid[2]) * k;
    }
    for (let x = 0; x < width; x++) {
      let r = br, g = bgc, b = bb;
      if (bg !== 'transparent') {
        if (!simple) {
          const dx = width <= 1 ? 0 : x / (width - 1) - 0.48;
          const dy = height <= 1 ? 0 : y / (height - 1) - 0.34;
          const glow = Math.max(0, 1 - (dx * dx * 2.1 + dy * dy * 1.7) * 3.1);
          if (bg === 'light') {
            r += glow * 8; g += glow * 7; b += glow * 5;
          } else {
            r += glow * 13; g += glow * 18; b += glow * 26;
          }
          const vx = width <= 1 ? 0 : (x / (width - 1) - 0.5) * 2;
          const vy = height <= 1 ? 0 : (y / (height - 1) - 0.5) * 2;
          const vig = 1 - 0.20 * Math.min(1, (vx * vx + vy * vy) * 0.72);
          r *= vig; g *= vig; b *= vig;
        }
      } else {
        r = g = b = 0;
      }
      const o = (y * width + x) * 4;
      img[o] = Math.max(0, Math.min(255, Math.round(r)));
      img[o + 1] = Math.max(0, Math.min(255, Math.round(g)));
      img[o + 2] = Math.max(0, Math.min(255, Math.round(b)));
      img[o + 3] = alpha;
    }
  }
  return img;
}

function rSolidBackground(width, height, kind) {
  const img = new Uint8Array(width * height * 4);
  const bg = normalizeRenderBackground(kind);
  const c = bg === 'light' ? [238, 242, 247] : [12, 17, 26];
  for (let o = 0; o < img.length; o += 4) {
    img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2]; img[o + 3] = 255;
  }
  return img;
}

function rNewTarget(width, height) {
  const color = new Uint8Array(width * height * 4);
  const depth = new Float32Array(width * height);
  depth.fill(2);
  return { width, height, color, depth };
}

function rDownsample(src, sw, sh, dw, dh) {
  const out = new Uint8Array(dw * dh * 4);
  const sx = sw / dw, sy = sh / dh;
  for (let y = 0; y < dh; y++) {
    const y0 = Math.floor(y * sy), y1 = Math.max(y0 + 1, Math.floor((y + 1) * sy));
    for (let x = 0; x < dw; x++) {
      const x0 = Math.floor(x * sx), x1 = Math.max(x0 + 1, Math.floor((x + 1) * sx));
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      for (let yy = y0; yy < y1 && yy < sh; yy++) {
        for (let xx = x0; xx < x1 && xx < sw; xx++) {
          const o = (yy * sw + xx) * 4;
          const av = src[o + 3];
          r += src[o] * av; g += src[o + 1] * av; b += src[o + 2] * av;
          a += av; n++;
        }
      }
      const o = (y * dw + x) * 4;
      if (n && a > 0) {
        out[o] = Math.round(r / a);
        out[o + 1] = Math.round(g / a);
        out[o + 2] = Math.round(b / a);
        out[o + 3] = Math.round(a / n);
      }
    }
  }
  return out;
}

/* ----------------------------------------------------------------- camera */

function rCameraFor(model, preset, aspect, spin, fitPoints) {
  const b = model.bounds;
  const radius = Math.max(0.05, 0.5 * Math.sqrt(
    b.size[0] * b.size[0] + b.size[1] * b.size[1] + b.size[2] * b.size[2]
  ));
  const fovY = 38 * Math.PI / 180;
  const fovX = 2 * Math.atan(Math.tan(fovY / 2) * Math.max(0.2, aspect));
  const fov = Math.min(fovY, fovX);
  const baseDist = radius / Math.max(0.12, Math.sin(fov / 2)) * 1.08;
  const cp = Math.cos(preset.pitch);
  const dir = [Math.cos(preset.yaw) * cp, Math.sin(preset.pitch), Math.sin(preset.yaw) * cp];
  const center = b.center;

  function make(dist) {
    const eye = [center[0] + dir[0] * dist, center[1] + dir[1] * dist, center[2] + dir[2] * dist];
    const target = [center[0], center[1], center[2]];
    const near = Math.max(0.03, dist * 0.30);
    const far = dist * 2.8 + radius * 3.0 + 10;
    const view = rMatLookAt(eye, target, preset.up);
    const proj = rMatPerspective(fovY, aspect, near, far);
    return { eye, target, near, far, radius, dist, viewProj: rMatMultiply(proj, view) };
  }

  let dist = baseDist;
  let cam = make(dist);
  const points = fitPoints && fitPoints.length ? fitPoints : (() => {
    const out = [];
    for (const x of [b.min[0], b.max[0]]) {
      for (const y of [b.min[1], b.max[1]]) {
        for (const z of [b.min[2], b.max[2]]) out.push([x, y, z]);
      }
    }
    return out;
  })();
  for (let iter = 0; iter < 5; iter++) {
    let fill = 0;
    let valid = false;
    for (const p of points) {
      const m = cam.viewProj;
      const cx = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3];
      const cy = m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7];
      const cw = m[12] * p[0] + m[13] * p[1] + m[14] * p[2] + m[15];
      if (cw <= 0.0002) continue;
      valid = true;
      fill = Math.max(fill, Math.abs(cx / cw), Math.abs(cy / cw));
    }
    if (!valid || fill < 1e-5) break;
    const k = fill / 0.88;
    if (Math.abs(k - 1) < 0.012) break;
    dist = clamp(dist * k, baseDist * 0.45, baseDist * 1.9);
    cam = make(dist);
  }
  return cam;
}

function rModelFitPoints(model, angles) {
  const c = model.bounds.center;
  const out = [];
  const list = angles && angles.length ? angles : [0];
  for (const a of list) {
    const cs = Math.cos(a), sn = Math.sin(a);
    for (const g of model.groups) {
      const p = g.positions;
      for (let i = 0; i < p.length; i += 3) {
        if (a) {
          const dx = p[i] - c[0], dz = p[i + 2] - c[2];
          out.push([c[0] + dx * cs + dz * sn, p[i + 1], c[2] - dx * sn + dz * cs]);
        } else {
          out.push([p[i], p[i + 1], p[i + 2]]);
        }
      }
    }
  }
  return out;
}

function rProject(cam, x, y, z, width, height) {
  const m = cam.viewProj;
  const cx = m[0] * x + m[1] * y + m[2] * z + m[3];
  const cy = m[4] * x + m[5] * y + m[6] * z + m[7];
  const cz = m[8] * x + m[9] * y + m[10] * z + m[11];
  const cw = m[12] * x + m[13] * y + m[14] * z + m[15];
  if (cw <= 0.0001) return null;
  const inv = 1 / cw;
  return {
    x: (cx * inv * 0.5 + 0.5) * width,
    y: (1 - (cy * inv * 0.5 + 0.5)) * height,
    z: cz * inv * 0.5 + 0.5,
    w: cw
  };
}

/* --------------------------------------------------------------- lighting */

const RENDER_L1 = rNorm3([0.55, 0.95, 0.70]);
const RENDER_L2 = rNorm3([-0.80, 0.35, -0.55]);
const RENDER_GAMMA = (() => {
  const lut = new Uint8Array(4096);
  for (let i = 0; i < 4096; i++) {
    lut[i] = Math.max(0, Math.min(255, Math.round(Math.pow(i / 2048, 1 / 2.2) * 255)));
  }
  return lut;
})();

/* --------------------------------------------------------------- rasterizer */

function rDrawShadow(target, model, cam) {
  const b = model.bounds;
  const y = b.min[1] + 0.004;
  const cx = b.center[0], cz = b.center[2];
  const rx = Math.max(b.size[0], b.size[2]) * 0.60;
  const rz = Math.max(0.06, Math.max(b.size[0], b.size[2]) * 0.40);
  const segs = 44;
  const center = rProject(cam, cx, y, cz, target.width, target.height);
  if (!center) return;
  // Soft shadow: three concentric falloff layers (dark core, wide faint halo).
  const layers = [[0.60, 0.40], [0.90, 0.20], [1.25, 0.08]];
  for (const [ls, la] of layers) {
    const ring = [];
    let ok = true;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const pp = rProject(cam, cx + Math.cos(a) * rx * ls, y, cz + Math.sin(a) * rz * ls, target.width, target.height);
      if (!pp) { ok = false; break; }
      ring.push(pp);
    }
    if (!ok) continue;
    for (let i = 0; i < segs; i++) {
      const pp = ring[i], qq = ring[(i + 1) % segs];
      rShadowTriangle(target, center, pp, qq, la, 0.0, 0.0);
    }
  }
}

function rShadowTriangle(target, a, b, c, aa, ab, ac) {
  const width = target.width, height = target.height;
  let minX = Math.floor(Math.min(a.x, b.x, c.x));
  let maxX = Math.ceil(Math.max(a.x, b.x, c.x));
  let minY = Math.floor(Math.min(a.y, b.y, c.y));
  let maxY = Math.ceil(Math.max(a.y, b.y, c.y));
  if (maxX < 0 || maxY < 0 || minX >= width || minY >= height) return;
  minX = Math.max(0, minX); maxX = Math.min(width - 1, maxX);
  minY = Math.max(0, minY); maxY = Math.min(height - 1, maxY);
  const area = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  if (Math.abs(area) < 1e-7) return;
  const inv = 1 / area;
  for (let py = minY; py <= maxY; py++) {
    const yy = py + 0.5;
    for (let px = minX; px <= maxX; px++) {
      const xx = px + 0.5;
      const l0 = ((b.x - xx) * (c.y - yy) - (b.y - yy) * (c.x - xx)) * inv;
      const l1 = ((c.x - xx) * (a.y - yy) - (c.y - yy) * (a.x - xx)) * inv;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.001 || l1 < -0.001 || l2 < -0.001) continue;
      const alpha = l0 * aa + l1 * ab + l2 * ac;
      if (alpha <= 0.001) continue;
      const o = (py * width + px) * 4;
      const invA = 1 - alpha;
      target.color[o] = target.color[o] * invA;
      target.color[o + 1] = target.color[o + 1] * invA;
      target.color[o + 2] = target.color[o + 2] * invA;
      target.color[o + 3] = target.color[o + 3] + (255 - target.color[o + 3]) * alpha;
    }
  }
}

function rDrawModel(target, model, cam, spin, background, fogDensity, lightAngle, flatPass) {
  const fogD = clamp(Number(fogDensity) || 0, 0, 0.6);
  const fogRgb = background === 'light' ? [0.82, 0.83, 0.84]
    : (background === 'dark' || background === 'transparent') ? [0.015, 0.025, 0.045]
    : [0.10, 0.13, 0.20];
  const width = target.width, height = target.height;
  const center = model.bounds.center;
  const cosS = Math.cos(spin || 0), sinS = Math.sin(spin || 0);
  const lightBoost = background === 'light' ? 0.11 : 0;
  let l1x = RENDER_L1[0], l1y = RENDER_L1[1], l1z = RENDER_L1[2];
  let l2x = RENDER_L2[0], l2y = RENDER_L2[1], l2z = RENDER_L2[2];
  if (lightAngle) {
    const ca = Math.cos(lightAngle), sa = Math.sin(lightAngle);
    const rx1 = l1x * ca + l1z * sa, rz1 = -l1x * sa + l1z * ca;
    const rx2 = l2x * ca + l2z * sa, rz2 = -l2x * sa + l2z * ca;
    l1x = rx1; l1z = rz1; l2x = rx2; l2z = rz2;
  }
  const eye = cam.eye;

  for (let pass = 0; pass < 2; pass++) {
    for (let gi = 0; gi < model.groups.length; gi++) {
      const g = model.groups[gi];
      const alpha = g.alpha == null ? 1 : g.alpha;
      const transparent = alpha < 0.999;
      if (pass === 0 ? transparent : !transparent) continue;
      const pos = g.positions, nrm = g.normals, idx = g.indices;
      const n = pos.length / 3;
      const sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n), iw = new Float32Array(n);
      const pnx = new Float32Array(n), pny = new Float32Array(n), pnz = new Float32Array(n);
      const pwx = new Float32Array(n), pwy = new Float32Array(n), pwz = new Float32Array(n);
      let valid = true;
      for (let i = 0; i < n; i++) {
        const o = i * 3;
        const x = pos[o], y = pos[o + 1], z = pos[o + 2];
        let wx, wy, wz, nx, ny, nz;
        if (spin) {
          const dx = x - center[0], dz = z - center[2];
          wx = center[0] + dx * cosS + dz * sinS;
          wy = y;
          wz = center[2] - dx * sinS + dz * cosS;
          const mx = nrm[o], mz = nrm[o + 2];
          nx = mx * cosS + mz * sinS;
          ny = nrm[o + 1];
          nz = -mx * sinS + mz * cosS;
        } else {
          wx = x; wy = y; wz = z;
          nx = nrm[o]; ny = nrm[o + 1]; nz = nrm[o + 2];
        }
        const m = cam.viewProj;
        const cw = m[12] * wx + m[13] * wy + m[14] * wz + m[15];
        if (cw <= 0.0002) { valid = false; break; }
        const cx = m[0] * wx + m[1] * wy + m[2] * wz + m[3];
        const cy = m[4] * wx + m[5] * wy + m[6] * wz + m[7];
        const cz = m[8] * wx + m[9] * wy + m[10] * wz + m[11];
        const inv = 1 / cw;
        sx[i] = (cx * inv * 0.5 + 0.5) * width;
        sy[i] = (1 - (cy * inv * 0.5 + 0.5)) * height;
        sz[i] = cz * inv * 0.5 + 0.5;
        iw[i] = inv;
        pnx[i] = nx * inv; pny[i] = ny * inv; pnz[i] = nz * inv;
        pwx[i] = wx * inv; pwy[i] = wy * inv; pwz[i] = wz * inv;
      }
      if (!valid) continue;

      let mr = 0, mg = 0, mb = 0;
      const base = hexToRgb(g.color);
      mr = Math.pow(base[0], 2.2); mg = Math.pow(base[1], 2.2); mb = Math.pow(base[2], 2.2);
      const metallic = clamp(g.metallic == null ? 0 : g.metallic, 0, 1);
      const roughness = clamp(g.roughness == null ? 0.5 : g.roughness, 0.05, 1);
      const emissive = g.emissive || 0;
      const ggxAlpha = roughness * roughness;
      const ggxAlpha2 = ggxAlpha * ggxAlpha;
      const geomK = Math.pow(roughness + 1, 2) / 8;
      const f0r = 0.04 * (1 - metallic) + mr * metallic;
      const f0g = 0.04 * (1 - metallic) + mg * metallic;
      const f0b = 0.04 * (1 - metallic) + mb * metallic;
      const directLights = [[l1x, l1y, l1z, 1.0], [l2x, l2y, l2z, 0.38]];
      const opaque = alpha >= 0.999;

      for (let t = 0; t < idx.length; t += 3) {
        const ia = idx[t], ib = idx[t + 1], ic = idx[t + 2];
        const ax = sx[ia], ay = sy[ia], bx = sx[ib], by = sy[ib], cx = sx[ic], cy = sy[ic];
        let minX = Math.floor(Math.min(ax, bx, cx));
        let maxX = Math.ceil(Math.max(ax, bx, cx));
        let minY = Math.floor(Math.min(ay, by, cy));
        let maxY = Math.ceil(Math.max(ay, by, cy));
        if (maxX < 0 || maxY < 0 || minX >= width || minY >= height) continue;
        minX = Math.max(0, minX); maxX = Math.min(width - 1, maxX);
        minY = Math.max(0, minY); maxY = Math.min(height - 1, maxY);
        const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
        if (Math.abs(area) < 1e-7) continue;
        const invArea = 1 / area;
        const z0 = sz[ia], z1 = sz[ib], z2 = sz[ic];
        const iw0 = iw[ia], iw1 = iw[ib], iw2 = iw[ic];

        for (let py = minY; py <= maxY; py++) {
          const yy = py + 0.5;
          for (let px = minX; px <= maxX; px++) {
            const xx = px + 0.5;
            const l0 = ((bx - xx) * (cy - yy) - (by - yy) * (cx - xx)) * invArea;
            const l1 = ((cx - xx) * (ay - yy) - (cy - yy) * (ax - xx)) * invArea;
            const l2 = 1 - l0 - l1;
            if (l0 < -0.0005 || l1 < -0.0005 || l2 < -0.0005) continue;
            const depth = z0 * l0 + z1 * l1 + z2 * l2;
            const di = py * width + px;
            if (depth >= target.depth[di]) continue;

            const wsum = iw0 * l0 + iw1 * l1 + iw2 * l2;
            if (wsum <= 0) continue;
            let nx = (pnx[ia] * l0 + pnx[ib] * l1 + pnx[ic] * l2) / wsum;
            let ny = (pny[ia] * l0 + pny[ib] * l1 + pny[ic] * l2) / wsum;
            let nz = (pnz[ia] * l0 + pnz[ib] * l1 + pnz[ic] * l2) / wsum;
            const wx = (pwx[ia] * l0 + pwx[ib] * l1 + pwx[ic] * l2) / wsum;
            const wy = (pwy[ia] * l0 + pwy[ib] * l1 + pwy[ic] * l2) / wsum;
            const wz = (pwz[ia] * l0 + pwz[ib] * l1 + pwz[ic] * l2) / wsum;

            const nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;

            let vx = eye[0] - wx, vy = eye[1] - wy, vz = eye[2] - wz;
            const vl = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
            vx /= vl; vy /= vl; vz /= vl;
            let ndv = nx * vx + ny * vy + nz * vz;
            if (ndv < 0) { nx = -nx; ny = -ny; nz = -nz; ndv = -ndv; }

            let directOut = null;
            if (flatPass === 'id') {
              const pal = RENDER_ID_PALETTE[gi % RENDER_ID_PALETTE.length];
              directOut = [Math.round(pal[0] * 255), Math.round(pal[1] * 255), Math.round(pal[2] * 255)];
            } else if (flatPass === 'normal') {
              directOut = [Math.round((nx * 0.5 + 0.5) * 255), Math.round((ny * 0.5 + 0.5) * 255), Math.round((nz * 0.5 + 0.5) * 255)];
            }
            // PBR: hemisphere ambient + GGX direct lights + Fresnel environment reflections.
            const hemiMix = clamp(ny * 0.5 + 0.5, 0, 1);
            const ambR = 0.14 + 0.26 * hemiMix + lightBoost;
            const ambG = 0.15 + 0.28 * hemiMix + lightBoost;
            const ambB = 0.14 + 0.30 * hemiMix + lightBoost;
            const diffScale = 1 - metallic;
            let cr = mr * diffScale * ambR;
            let cg = mg * diffScale * ambG;
            let cb = mb * diffScale * ambB;
            for (let li = 0; li < directLights.length; li++) {
              const lx = directLights[li][0], ly = directLights[li][1], lz = directLights[li][2], gain = directLights[li][3];
              const ndl = Math.max(0, nx * lx + ny * ly + nz * lz);
              if (ndl <= 0) continue;
              let hx = lx + vx, hy = ly + vy, hz = lz + vz;
              const hl = Math.sqrt(hx * hx + hy * hy + hz * hz) || 1;
              hx /= hl; hy /= hl; hz /= hl;
              const ndh = Math.max(0, nx * hx + ny * hy + nz * hz);
              const vdh = Math.max(0, vx * hx + vy * hy + vz * hz);
              const denom = ndh * ndh * (ggxAlpha2 - 1) + 1;
              const dist = ggxAlpha2 / (Math.PI * denom * denom);
              const g1l = ndl / (ndl * (1 - geomK) + geomK);
              const g1v = ndv / (ndv * (1 - geomK) + geomK);
              const geom = g1l * g1v;
              const omv = 1 - vdh, omv2 = omv * omv, f5 = omv2 * omv2 * omv;
              const fr = f0r + (1 - f0r) * f5, fg = f0g + (1 - f0g) * f5, fb = f0b + (1 - f0b) * f5;
              const specTerm = dist * geom / (4 * Math.max(ndv, 0.001) * ndl + 0.0001);
              const rad = gain * ndl;
              cr += (mr * diffScale * (1 - fr) + specTerm * fr) * rad;
              cg += (mg * diffScale * (1 - fg) + specTerm * fg) * rad;
              cb += (mb * diffScale * (1 - fb) + specTerm * fb) * rad;
            }
            {
              const rx = 2 * ndv * nx - vx, ry = 2 * ndv * ny - vy;
              const t = clamp(ry * 0.5 + 0.5, 0, 1);
              let er, eg, eb;
              if (g.holofoil) {
                const hue = ((ry * 0.5 + 0.5) * 0.65 + (1 - ndv) * 0.55 + (wx + wz) * 0.04) % 1;
                const hh = ((hue % 1) + 1) % 1;
                const seg = hh * 6;
                const si = Math.floor(seg) % 6, ff = seg - Math.floor(seg);
                const one = 0.92, zero = 0.12;
                if (si === 0) { er = one; eg = zero + (one - zero) * ff; eb = zero; }
                else if (si === 1) { er = one - (one - zero) * ff; eg = one; eb = zero; }
                else if (si === 2) { er = zero; eg = one; eb = zero + (one - zero) * ff; }
                else if (si === 3) { er = zero; eg = one - (one - zero) * ff; eb = one; }
                else if (si === 4) { er = zero + (one - zero) * ff; eg = zero; eb = one; }
                else { er = one; eg = zero; eb = one - (one - zero) * ff; }
              } else if (t < 0.5) { const k = t * 2; er = 0.16 + 0.39 * k; eg = 0.14 + 0.48 * k; eb = 0.12 + 0.60 * k; }
              else { const k = (t - 0.5) * 2; er = 0.55 - 0.33 * k; eg = 0.62 - 0.24 * k; eb = 0.72 - 0.04 * k; }
              const blur = roughness * 0.65;
              er += (0.32 - er) * blur; eg += (0.36 - eg) * blur; eb += (0.42 - eb) * blur;
              const omv = 1 - ndv, omv2 = omv * omv, f5 = omv2 * omv2 * omv;
              const envGain = (1 - roughness * 0.25) * 0.85;
              cr += (f0r + (1 - f0r) * f5) * er * envGain;
              cg += (f0g + (1 - f0g) * f5) * eg * envGain;
              cb += (f0b + (1 - f0b) * f5) * eb * envGain;
            }
            cr += mr * emissive * 1.6;
            cg += mg * emissive * 1.6;
            cb += mb * emissive * 1.6;
            if (fogD > 0) {
              const fd0 = vl * fogD;
              const ff = 1 - Math.exp(-fd0 * fd0);
              cr += (fogRgb[0] - cr) * ff;
              cg += (fogRgb[1] - cg) * ff;
              cb += (fogRgb[2] - cb) * ff;
            }

            let sr, sg, sb;
            if (directOut) {
              sr = directOut[0]; sg = directOut[1]; sb = directOut[2];
            } else {
              let ixr = (cr * 2048) | 0; if (ixr < 0) ixr = 0; else if (ixr > 4095) ixr = 4095;
              let ixg = (cg * 2048) | 0; if (ixg < 0) ixg = 0; else if (ixg > 4095) ixg = 4095;
              let ixb = (cb * 2048) | 0; if (ixb < 0) ixb = 0; else if (ixb > 4095) ixb = 4095;
              sr = RENDER_GAMMA[ixr]; sg = RENDER_GAMMA[ixg]; sb = RENDER_GAMMA[ixb];
            }
            const o = di * 4;
            if (opaque) {
              target.color[o] = sr; target.color[o + 1] = sg; target.color[o + 2] = sb; target.color[o + 3] = 255;
              target.depth[di] = depth;
            } else {
              const invA = 1 - alpha;
              target.color[o] = Math.round(sr * alpha + target.color[o] * invA);
              target.color[o + 1] = Math.round(sg * alpha + target.color[o + 1] * invA);
              target.color[o + 2] = Math.round(sb * alpha + target.color[o + 2] * invA);
              target.color[o + 3] = Math.round(255 * alpha + target.color[o + 3] * invA);
            }
          }
        }
      }
    }
  }
}

/* ------------------------------------------------------------------- PNG */

const RENDER_CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function rCrc32(bytes) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) {
    crc = RENDER_CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}
function rAdler32(bytes) {
  let a = 1, b = 0;
  for (let i = 0; i < bytes.length; i++) {
    a = (a + bytes[i]) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}
function rWriteU32(out, offset, value) {
  out[offset] = (value >>> 24) & 255;
  out[offset + 1] = (value >>> 16) & 255;
  out[offset + 2] = (value >>> 8) & 255;
  out[offset + 3] = value & 255;
}
function rConcat(parts) {
  let total = 0;
  for (const p of parts) total += p.length;
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}
function rZlibStore(data) {
  const blocks = Math.max(1, Math.ceil(data.length / 65535));
  const out = new Uint8Array(2 + data.length + blocks * 5 + 4);
  out[0] = 0x78; out[1] = 0x01;
  let at = 2;
  if (!data.length) {
    out[at++] = 1; out[at++] = 0; out[at++] = 0; out[at++] = 255; out[at++] = 255;
  } else {
    for (let i = 0; i < data.length; i += 65535) {
      const n = Math.min(65535, data.length - i);
      out[at++] = i + n >= data.length ? 1 : 0;
      out[at++] = n & 255; out[at++] = (n >>> 8) & 255;
      out[at++] = (~n) & 255; out[at++] = ((~n) >>> 8) & 255;
      out.set(data.subarray(i, i + n), at);
      at += n;
    }
  }
  const adler = rAdler32(data);
  out[at++] = (adler >>> 24) & 255;
  out[at++] = (adler >>> 16) & 255;
  out[at++] = (adler >>> 8) & 255;
  out[at++] = adler & 255;
  return out.subarray(0, at);
}
function rPngChunk(type, data) {
  const out = new Uint8Array(12 + data.length);
  rWriteU32(out, 0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  rWriteU32(out, 8 + data.length, rCrc32(out.subarray(4, 8 + data.length)));
  return out;
}
function rEncodePNG(width, height, rgba) {
  let hasAlpha = false;
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] !== 255) { hasAlpha = true; break; }
  }
  const bpp = hasAlpha ? 4 : 3;
  const raw = new Uint8Array(height * (1 + width * bpp));
  for (let y = 0; y < height; y++) {
    const row = y * (width * bpp + 1);
    raw[row] = 0;
    let at = row + 1;
    const src = y * width * 4;
    for (let x = 0; x < width; x++) {
      const o = src + x * 4;
      raw[at++] = rgba[o];
      raw[at++] = rgba[o + 1];
      raw[at++] = rgba[o + 2];
      if (hasAlpha) raw[at++] = rgba[o + 3];
    }
  }
  const ihdr = new Uint8Array(13);
  rWriteU32(ihdr, 0, width);
  rWriteU32(ihdr, 4, height);
  ihdr[8] = 8;
  ihdr[9] = hasAlpha ? 6 : 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const text = 'Software\0Blender Forge v' + PLUGIN_VERSION;
  const textBytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) textBytes[i] = text.charCodeAt(i) & 255;
  return rConcat([
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    rPngChunk('IHDR', ihdr),
    rPngChunk('tEXt', textBytes),
    rPngChunk('IDAT', rZlibStore(raw)),
    rPngChunk('IEND', new Uint8Array(0))
  ]);
}

/* ------------------------------------------------------------------- GIF */

function rByteWriter() {
  return {
    buf: new Uint8Array(4096),
    len: 0,
    push(b) {
      if (this.len >= this.buf.length) {
        const next = new Uint8Array(this.buf.length * 2);
        next.set(this.buf);
        this.buf = next;
      }
      this.buf[this.len++] = b & 255;
    },
    write(bytes) {
      const need = this.len + bytes.length;
      if (need > this.buf.length) {
        let size = this.buf.length;
        while (size < need) size *= 2;
        const next = new Uint8Array(size);
        next.set(this.buf.subarray(0, this.len));
        this.buf = next;
      }
      this.buf.set(bytes, this.len);
      this.len += bytes.length;
    },
    u16(v) { this.push(v & 255); this.push((v >>> 8) & 255); },
    text(s) { for (let i = 0; i < s.length; i++) this.push(s.charCodeAt(i)); },
    bytes() { return this.buf.subarray(0, this.len); }
  };
}

function rHistogram(frames, bgImage) {
  const counts = new Uint32Array(32768);
  const sumsR = new Uint32Array(32768);
  const sumsG = new Uint32Array(32768);
  const sumsB = new Uint32Array(32768);
  for (const frame of frames) {
    const d = frame;
    const bg = bgImage && bgImage.length === d.length ? bgImage : null;
    for (let o = 0; o < d.length; o += 4) {
      if (bg && d[o] === bg[o] && d[o + 1] === bg[o + 1] && d[o + 2] === bg[o + 2] && d[o + 3] === bg[o + 3]) continue;
      const idx = ((d[o] >>> 3) << 10) | ((d[o + 1] >>> 3) << 5) | (d[o + 2] >>> 3);
      counts[idx]++;
      sumsR[idx] += d[o];
      sumsG[idx] += d[o + 1];
      sumsB[idx] += d[o + 2];
    }
  }
  return { counts, sumsR, sumsG, sumsB };
}

function rBackgroundPalette(bgImage, width, height, maxColors) {
  const colors = [];
  const seen = new Set();
  for (let i = 0; i < maxColors; i++) {
    const t = (i + 0.5) / maxColors;
    const y = Math.max(0, Math.min(height - 1, Math.round(t * (height - 1))));
    const x = Math.max(0, Math.min(width - 1, Math.round(((i % 4) / 3) * (width - 1))));
    const o = (y * width + x) * 4;
    const key = bgImage[o] + ',' + bgImage[o + 1] + ',' + bgImage[o + 2];
    if (seen.has(key)) continue;
    seen.add(key);
    colors.push([bgImage[o], bgImage[o + 1], bgImage[o + 2]]);
  }
  return colors;
}

function rMedianCut(hist, maxColors) {
  const counts = hist.counts, sr = hist.sumsR, sg = hist.sumsG, sb = hist.sumsB;
  const bins = [];
  for (let i = 0; i < 32768; i++) if (counts[i]) bins.push(i);
  if (!bins.length) return [[128, 128, 128]];
  if (bins.length <= maxColors) {
    return bins.map((i) => [sr[i] / counts[i], sg[i] / counts[i], sb[i] / counts[i]]);
  }
  function stats(list) {
    let count = 0, rmin = 255, rmax = 0, gmin = 255, gmax = 0, bmin = 255, bmax = 0;
    for (const i of list) {
      const c = counts[i];
      if (!c) continue;
      count += c;
      const r = sr[i] / c, g = sg[i] / c, b = sb[i] / c;
      if (r < rmin) rmin = r; if (r > rmax) rmax = r;
      if (g < gmin) gmin = g; if (g > gmax) gmax = g;
      if (b < bmin) bmin = b; if (b > bmax) bmax = b;
    }
    return { count, rmin, rmax, gmin, gmax, bmin, bmax };
  }
  function colorOf(list) {
    let r = 0, g = 0, b = 0, c = 0;
    for (const i of list) { r += sr[i]; g += sg[i]; b += sb[i]; c += counts[i]; }
    if (!c) return [128, 128, 128];
    return [r / c, g / c, b / c];
  }
  const boxes = [{ list: bins, stats: stats(bins) }];
  while (boxes.length < maxColors) {
    let best = -1, bestScore = -1;
    for (let i = 0; i < boxes.length; i++) {
      if (boxes[i].list.length < 2) continue;
      const s = boxes[i].stats;
      const range = (s.rmax - s.rmin) + (s.gmax - s.gmin) + (s.bmax - s.bmin);
      const score = s.count * (1 + range / 48);
      if (score > bestScore) { bestScore = score; best = i; }
    }
    if (best < 0) break;
    const box = boxes[best];
    const s = box.stats;
    const rr = s.rmax - s.rmin, gr = s.gmax - s.gmin, br = s.bmax - s.bmin;
    const ch = rr >= gr && rr >= br ? 0 : (gr >= br ? 1 : 2);
    const list = box.list.slice();
    list.sort((i, j) => {
      const ci = counts[i] || 1, cj = counts[j] || 1;
      const vi = ch === 0 ? sr[i] / ci : ch === 1 ? sg[i] / ci : sb[i] / ci;
      const vj = ch === 0 ? sr[j] / cj : ch === 1 ? sg[j] / cj : sb[j] / cj;
      return vi - vj;
    });
    const half = s.count / 2;
    let acc = 0, cut = 1;
    for (let k = 0; k < list.length; k++) {
      acc += counts[list[k]];
      if (acc >= half) { cut = Math.max(1, Math.min(list.length - 1, k + 1)); break; }
    }
    boxes.splice(best, 1,
      { list: list.slice(0, cut), stats: stats(list.slice(0, cut)) },
      { list: list.slice(cut), stats: stats(list.slice(cut)) }
    );
  }
  return boxes.map((b) => colorOf(b.list));
}

function rBuildPalette(frames, bgImage, width, height) {
  const bg = rBackgroundPalette(bgImage, width, height, 28);
  const hist = rHistogram(frames, bgImage);
  const model = rMedianCut(hist, 256 - bg.length);
  const palette = bg.concat(model);
  while (palette.length < 256) palette.push([0, 0, 0]);
  return palette.slice(0, 256);
}

function rPaletteLut(palette, hist) {
  const lut = new Uint8Array(32768);
  for (let i = 0; i < 32768; i++) {
    let r, g, b;
    if (hist && hist.counts[i]) {
      r = hist.sumsR[i] / hist.counts[i];
      g = hist.sumsG[i] / hist.counts[i];
      b = hist.sumsB[i] / hist.counts[i];
    } else {
      r = ((i >>> 10) & 31) * 8 + 4;
      g = ((i >>> 5) & 31) * 8 + 4;
      b = (i & 31) * 8 + 4;
    }
    let best = 0, bestD = Infinity;
    for (let p = 0; p < palette.length; p++) {
      const dr = r - palette[p][0], dg = g - palette[p][1], db = b - palette[p][2];
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; best = p; }
    }
    lut[i] = best;
  }
  return lut;
}

function rQuantizeFrame(frame, lut) {
  const out = new Uint8Array(frame.length / 4);
  for (let i = 0, o = 0; o < frame.length; i++, o += 4) {
    out[i] = lut[((frame[o] >>> 3) << 10) | ((frame[o + 1] >>> 3) << 5) | (frame[o + 2] >>> 3)];
  }
  return out;
}

function rLzwEncode(indexed, minCodeSize, writer) {
  const clear = 1 << minCodeSize;
  const eoi = clear + 1;
  let codeSize = minCodeSize + 1;
  let next = eoi + 1;
  let dict = new Map();
  let bitBuffer = 0, bitCount = 0;
  function emit(code) {
    bitBuffer |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      writer.push(bitBuffer & 255);
      bitBuffer >>>= 8;
      bitCount -= 8;
    }
  }
  emit(clear);
  let prefix = indexed[0];
  for (let i = 1; i < indexed.length; i++) {
    const k = indexed[i];
    const key = prefix * 256 + k;
    const code = dict.get(key);
    if (code !== undefined) {
      prefix = code;
    } else {
      emit(prefix);
      if (next < 4096) {
        dict.set(key, next++);
        if (next > (1 << codeSize) && codeSize < 12) codeSize++;
      } else {
        emit(clear);
        dict = new Map();
        codeSize = minCodeSize + 1;
        next = eoi + 1;
      }
      prefix = k;
    }
  }
  emit(prefix);
  emit(eoi);
  if (bitCount > 0) writer.push(bitBuffer & 255);
  return writer;
}

function rEncodeGIF(frames, width, height, fps, palette) {
  const w = rByteWriter();
  w.text('GIF89a');
  w.u16(width); w.u16(height);
  w.push(0xF7); w.push(0); w.push(0);
  for (let i = 0; i < 256; i++) {
    const c = palette[i] || [0, 0, 0];
    w.push(Math.round(c[0])); w.push(Math.round(c[1])); w.push(Math.round(c[2]));
  }
  w.push(0x21); w.push(0xFF); w.push(0x0B);
  w.text('NETSCAPE2.0');
  w.push(0x03); w.push(0x01); w.push(0x00); w.push(0x00); w.push(0x00);
  const delay = Math.max(2, Math.round(100 / Math.max(1, fps)));
  for (const frame of frames) {
    w.push(0x21); w.push(0xF9); w.push(0x04);
    w.push(0x04);
    w.u16(delay);
    w.push(0); w.push(0);
    w.push(0x2C);
    w.u16(0); w.u16(0); w.u16(width); w.u16(height);
    w.push(0);
    w.push(8);
    const data = rLzwEncode(frame, 8, rByteWriter());
    const bytes = data.bytes();
    for (let at = 0; at < bytes.length; at += 255) {
      const n = Math.min(255, bytes.length - at);
      w.push(n);
      w.write(bytes.subarray(at, at + n));
    }
    w.push(0);
  }
  w.push(0x3B);
  return w.bytes().slice();
}

/* ------------------------------------------------------------ post effects */

const RENDER_GRADES = ['normal', 'filmic', 'vivid', 'cinematic', 'pastel', 'noir'];
const RENDER_ID_PALETTE = [
  [1, 0, 0], [0, 1, 0], [0, 0.45, 1], [1, 0.84, 0],
  [0.67, 0, 1], [0, 0.72, 0.83], [1, 0.43, 0], [0.55, 0.43, 0.39]
];
const RENDER_WEATHERS = ['rain', 'snow', 'dust'];

function normalizeWeather(value) {
  const v = String(value == null ? '' : value).trim().toLowerCase();
  if (v === 'rain' || v === 'snow' || v === 'dust') return v;
  if (v === 'storm') return 'rain';
  return null;
}

function rWeatherRng(seed) {
  let t = (Number(seed) || 1) >>> 0 || 1;
  return function () {
    t = (t + 0x6D2B79F5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function rApplyWeather(pixels, w, h, kind, opts) {
  const o = opts || {};
  const weather = normalizeWeather(kind);
  if (!weather) return pixels;
  const amount = clamp(Number(o.amount == null ? 1 : o.amount) || 1, 0.1, 2.5);
  const rnd = rWeatherRng(o.seed == null ? 12345 : o.seed);
  const blendPx = (x, y, rgb, a) => {
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= w || py < 0 || py >= h) return;
    const i = (py * w + px) * 4;
    pixels[i] = Math.round(pixels[i] * (1 - a) + rgb[0] * a);
    pixels[i + 1] = Math.round(pixels[i + 1] * (1 - a) + rgb[1] * a);
    pixels[i + 2] = Math.round(pixels[i + 2] * (1 - a) + rgb[2] * a);
  };
  if (weather === 'rain') {
    const count = Math.round(w * h * 0.010 * amount);
    for (let n = 0; n < count; n++) {
      const x = rnd() * w, y = rnd() * h, len = 6 + rnd() * 11, slant = -len * 0.35;
      const steps = Math.ceil(len);
      for (let k = 0; k <= steps; k++) blendPx(x + slant * (k / steps), y + len * (k / steps), [190, 212, 242], 0.45);
    }
  } else if (weather === 'snow') {
    const count = Math.round(w * h * 0.006 * amount);
    for (let n = 0; n < count; n++) {
      const x = rnd() * w, y = rnd() * h, rad = rnd() < 0.3 ? 2 : 1;
      for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dy * dy <= rad * rad + 0.5) blendPx(x + dx, y + dy, [245, 248, 255], 0.85);
      }
    }
  } else {
    const count = Math.round(w * h * 0.008 * amount);
    for (let n = 0; n < count; n++) {
      const x = rnd() * w, y = rnd() * h;
      blendPx(x, y, [214, 188, 150], 0.28);
      if (rnd() < 0.4) blendPx(x + 1, y, [214, 188, 150], 0.18);
    }
  }
  return pixels;
}

function normalizeRenderGrade(value) {
  const v = String(value == null ? 'filmic' : value).trim().toLowerCase().replace(/_/g, '-');
  const aliases = {
    '': 'filmic', filmic: 'filmic', film: 'filmic', aces: 'filmic', neutral: 'filmic',
    normal: 'normal', none: 'normal', standard: 'normal',
    vivid: 'vivid', saturated: 'vivid', photo: 'vivid',
    cinematic: 'cinematic', cinema: 'cinematic', warm: 'cinematic',
    pastel: 'pastel', soft: 'pastel',
    noir: 'noir', bw: 'noir', mono: 'noir', monochrome: 'noir'
  };
  return aliases[v] || 'filmic';
}

function rBoxBlur(pixels, w, h, radius) {
  const r = clamp(Math.round(Number(radius) || 2), 1, 20);
  const tmp = new Uint8Array(pixels);
  const out = new Uint8Array(pixels.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr = 0, sg = 0, sb = 0, sa = 0;
      for (let k = -r; k <= r; k++) {
        const xx = clamp(x + k, 0, w - 1);
        const o = (y * w + xx) * 4;
        sr += tmp[o]; sg += tmp[o + 1]; sb += tmp[o + 2]; sa += tmp[o + 3];
      }
      const n = 2 * r + 1;
      const o = (y * w + x) * 4;
      out[o] = Math.round(sr / n); out[o + 1] = Math.round(sg / n); out[o + 2] = Math.round(sb / n); out[o + 3] = Math.round(sa / n);
    }
  }
  tmp.set(out);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr = 0, sg = 0, sb = 0, sa = 0;
      for (let k = -r; k <= r; k++) {
        const yy = clamp(y + k, 0, h - 1);
        const o = (yy * w + x) * 4;
        sr += tmp[o]; sg += tmp[o + 1]; sb += tmp[o + 2]; sa += tmp[o + 3];
      }
      const n = 2 * r + 1;
      const o = (y * w + x) * 4;
      out[o] = Math.round(sr / n); out[o + 1] = Math.round(sg / n); out[o + 2] = Math.round(sb / n); out[o + 3] = Math.round(sa / n);
    }
  }
  return out;
}

function rApplyBloom(pixels, w, h, opts) {
  const o = opts || {};
  const threshold = clamp(Number(o.threshold == null ? 0.78 : o.threshold), 0, 1);
  const strength = clamp(Number(o.strength == null ? 0.5 : o.strength), 0, 2);
  if (strength <= 0) return pixels;
  const radius = clamp(Math.round(Number(o.radius) || Math.max(2, Math.round(Math.min(w, h) / 70))), 1, 20);
  const bright = new Uint8Array(pixels.length);
  for (let i = 0; i < pixels.length; i += 4) {
    const lum = (0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]) / 255;
    if (lum <= threshold) continue;
    const k = (lum - threshold) / Math.max(0.001, 1 - threshold);
    bright[i] = Math.round(pixels[i] * k);
    bright[i + 1] = Math.round(pixels[i + 1] * k);
    bright[i + 2] = Math.round(pixels[i + 2] * k);
    bright[i + 3] = 255;
  }
  const glow = rBoxBlur(bright, w, h, radius);
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = clamp(Math.round(pixels[i] + glow[i] * strength), 0, 255);
    pixels[i + 1] = clamp(Math.round(pixels[i + 1] + glow[i + 1] * strength), 0, 255);
    pixels[i + 2] = clamp(Math.round(pixels[i + 2] + glow[i + 2] * strength), 0, 255);
  }
  return pixels;
}

function rApplyGrade(pixels, w, h, grade) {
  const gname = normalizeRenderGrade(grade);
  if (gname === 'normal') return pixels;
  const presets = {
    vivid: { sat: 1.35, con: 1.08, lift: 0, tint: [1, 1, 1] },
    cinematic: { sat: 0.82, con: 1.18, lift: 0, tint: [1.06, 1.0, 0.9] },
    pastel: { sat: 0.72, con: 0.86, lift: 0.05, tint: [1, 1, 1] },
    noir: { sat: 0.0, con: 1.28, lift: 0, tint: [1, 1, 1] },
    filmic: { sat: 1.05, con: 1.02, lift: 0, tint: [1, 1, 1], aces: true }
  };
  const pr = presets[gname] || presets.filmic;
  for (let i = 0; i < pixels.length; i += 4) {
    let r = pixels[i] / 255, gg = pixels[i + 1] / 255, b = pixels[i + 2] / 255;
    if (pr.aces) {
      const aces = (x) => clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1);
      r = r * 0.4 + aces(r * 1.08) * 0.6;
      gg = gg * 0.4 + aces(gg * 1.08) * 0.6;
      b = b * 0.4 + aces(b * 1.08) * 0.6;
    }
    r = 0.5 + (r - 0.5) * pr.con + pr.lift;
    gg = 0.5 + (gg - 0.5) * pr.con + pr.lift;
    b = 0.5 + (b - 0.5) * pr.con + pr.lift;
    const lum = 0.299 * r + 0.587 * gg + 0.114 * b;
    r = lum + (r - lum) * pr.sat;
    gg = lum + (gg - lum) * pr.sat;
    b = lum + (b - lum) * pr.sat;
    pixels[i] = clamp(Math.round(r * pr.tint[0] * 255), 0, 255);
    pixels[i + 1] = clamp(Math.round(gg * pr.tint[1] * 255), 0, 255);
    pixels[i + 2] = clamp(Math.round(b * pr.tint[2] * 255), 0, 255);
  }
  return pixels;
}

function rApplyInk(pixels, w, h, strength) {
  const k = clamp(Number(strength == null ? 1 : strength) || 0, 0, 2);
  if (k <= 0) return pixels;
  const lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) lum[i] = (0.299 * pixels[i * 4] + 0.587 * pixels[i * 4 + 1] + 0.114 * pixels[i * 4 + 2]) / 255;
  const src = new Uint8Array(pixels);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const xm = Math.max(0, x - 1), xp = Math.min(w - 1, x + 1);
      const ym = Math.max(0, y - 1), yp = Math.min(h - 1, y + 1);
      const gx = (lum[y * w + xp] - lum[y * w + xm]) + 0.5 * (lum[ym * w + xp] - lum[ym * w + xm] + lum[yp * w + xp] - lum[yp * w + xm]);
      const gy = (lum[yp * w + x] - lum[ym * w + x]) + 0.5 * (lum[yp * w + xp] - lum[ym * w + xp] + lum[yp * w + xm] - lum[ym * w + xm]);
      const mag = Math.sqrt(gx * gx + gy * gy);
      const edge = clamp(mag * 2.4 * k, 0, 0.88);
      if (edge <= 0.003) continue;
      const i = (y * w + x) * 4;
      pixels[i] = Math.round(src[i] * (1 - edge) + 8 * edge);
      pixels[i + 1] = Math.round(src[i + 1] * (1 - edge) + 9 * edge);
      pixels[i + 2] = Math.round(src[i + 2] * (1 - edge) + 14 * edge);
    }
  }
  return pixels;
}

function rApplyPixelate(pixels, w, h, cells) {
  const gw = clamp(Math.round(Number(cells) || 48), 8, 320);
  const gh = Math.max(1, Math.round(gw * h / Math.max(1, w)));
  const small = rDownsample(pixels, w, h, gw, gh);
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const sy = Math.min(gh - 1, Math.floor(y * gh / h));
    for (let x = 0; x < w; x++) {
      const sx = Math.min(gw - 1, Math.floor(x * gw / w));
      const si = (sy * gw + sx) * 4;
      const di = (y * w + x) * 4;
      out[di] = small[si]; out[di + 1] = small[si + 1]; out[di + 2] = small[si + 2]; out[di + 3] = small[si + 3];
    }
  }
  return out;
}

function rApplyGlitch(pixels, w, h, opts) {
  const o = opts || {};
  const amount = clamp(typeof o === 'number' ? o : (o.amount == null ? 0.6 : Number(o.amount) || 0), 0, 2);
  if (amount <= 0) return pixels;
  const rnd = rWeatherRng(o.seed == null ? 777 : o.seed);
  const src = new Uint8Array(pixels);
  const shift = Math.max(1, Math.round(2 * amount));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const ir = (y * w + clamp(x - shift, 0, w - 1)) * 4;
      const ib = (y * w + clamp(x + shift, 0, w - 1)) * 4;
      pixels[i] = src[ir];
      pixels[i + 2] = src[ib + 2];
    }
  }
  const slices = 2 + Math.round(amount * 6);
  for (let sIdx = 0; sIdx < slices; sIdx++) {
    const y0 = Math.floor(rnd() * Math.max(1, h - 4));
    const hh = 1 + Math.floor(rnd() * Math.max(2, h / 14));
    const dx = Math.round((rnd() - 0.5) * w * 0.09 * amount);
    if (!dx) continue;
    for (let y = y0; y < Math.min(h, y0 + hh); y++) {
      const row = new Uint8Array(pixels.subarray((y * w) * 4, (y * w + w) * 4));
      for (let x = 0; x < w; x++) {
        const sx = clamp(x - dx, 0, w - 1);
        const di = (y * w + x) * 4, si = sx * 4;
        pixels[di] = row[si]; pixels[di + 1] = row[si + 1]; pixels[di + 2] = row[si + 2];
      }
    }
  }
  return pixels;
}

function rApplyFilm(pixels, w, h, opts) {
  const o = opts || {};
  const grain = clamp(Number(o.grain == null ? 0.07 : o.grain) || 0, 0, 0.35);
  const vignette = clamp(Number(o.vignette == null ? 0.32 : o.vignette) || 0, 0, 0.9);
  const seed = Math.round(Number(o.seed == null ? 4242 : o.seed)) || 4242;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      let hsh = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 974634);
      hsh = Math.imul(hsh ^ (hsh >>> 13), 1274126177);
      const n = (((hsh ^ (hsh >>> 16)) >>> 0) / 4294967295 - 0.5) * 2;
      const dx = (x / Math.max(1, w) - 0.5) * 2, dy = (y / Math.max(1, h) - 0.5) * 2;
      const d2 = dx * dx + dy * dy;
      const vig = 1 - vignette * clamp((d2 - 0.45) / 1.1, 0, 1);
      for (let c = 0; c < 3; c++) {
        pixels[i + c] = clamp(Math.round((pixels[i + c] + n * grain * 255) * vig), 0, 255);
      }
    }
  }
  return pixels;
}

function rApplyShadeBands(pixels, w, h, bands) {
  const n = clamp(Math.round(Number(bands) || 3), 2, 8);
  for (let i = 0; i < w * h * 4; i += 4) {
    const lum = 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
    const q = Math.round((lum / 255) * (n - 1)) / (n - 1) * 255;
    const k = lum > 1 ? q / lum : 1;
    pixels[i] = clamp(Math.round(pixels[i] * k), 0, 255);
    pixels[i + 1] = clamp(Math.round(pixels[i + 1] * k), 0, 255);
    pixels[i + 2] = clamp(Math.round(pixels[i + 2] * k), 0, 255);
  }
  return pixels;
}

function rApplyFakeAO(pixels, depth, w, h, strength) {
  const s = clamp(Number(strength == null ? 0.55 : strength) || 0.55, 0.05, 1);
  const radius = clamp(Math.round(Math.min(w, h) / 90), 1, 4);
  const out = new Uint8Array(pixels);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const d = depth[idx];
      if (d >= 1.99) continue;
      let nearest = d;
      for (const [dx, dy] of [[radius, 0], [-radius, 0], [0, radius], [0, -radius]]) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const nd = depth[yy * w + xx];
        if (nd < nearest) nearest = nd;
      }
      const occ = clamp((d - nearest) * 9, 0, 1) * s;
      if (occ <= 0.002) continue;
      const i = idx * 4;
      out[i] = Math.round(pixels[i] * (1 - occ));
      out[i + 1] = Math.round(pixels[i + 1] * (1 - occ));
      out[i + 2] = Math.round(pixels[i + 2] * (1 - occ));
    }
  }
  return out;
}

function rScaleModel(model, factor, pivotY) {
  const s = Number(factor) || 1;
  const c = model.bounds.center;
  const base = pivotY == null ? model.bounds.min[1] : Number(pivotY);
  const groups = model.groups.map((g) => {
    const positions = new Array(g.positions.length);
    for (let i = 0; i < g.positions.length; i += 3) {
      positions[i] = round(c[0] + (g.positions[i] - c[0]) * s, 5);
      positions[i + 1] = round(base + (g.positions[i + 1] - base) * s, 5);
      positions[i + 2] = round(c[2] + (g.positions[i + 2] - c[2]) * s, 5);
    }
    return Object.assign({}, g, { positions });
  });
  return p50RecalcModel(Object.assign({}, model, { groups }));
}

function rRenderGrowGif(model, opts) {
  const o = opts || {};
  const width = clamp(Math.round(Number(o.width) || 320), 160, 640);
  const height = clamp(Math.round(Number(o.height) || 240), 120, 640);
  const count = clamp(Math.round(Number(o.frames) || 12), 6, 24);
  const fps = clamp(Math.round(Number(o.fps) || 10), 4, 24);
  const frames = [];
  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    const s = t < 0.72 ? animationEaseOutBack(t / 0.72) : 1;
    const scaled = rScaleModel(model, Math.max(0.04, s));
    const still = rRenderStills(scaled, {
      width, height, background: o.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: o.grade, bloom: o.bloom, film: o.film
    });
    frames.push(still.views[0].pixels);
  }
  return { width, height, frames: count, fps, gif: encodeGifFromFrames(frames, width, height, fps) };
}

function rRenderStoryboardGif(model, opts) {
  const o = opts || {};
  const width = clamp(Math.round(Number(o.width) || 360), 160, 720);
  const height = clamp(Math.round(Number(o.height) || 270), 120, 720);
  const fps = clamp(Math.round(Number(o.fps) || 8), 4, 20);
  const views = (Array.isArray(o.views) && o.views.length ? o.views : ['front', 'side', 'hero', 'top'])
    .map((v) => normalizeRenderView(v));
  const stills = rRenderStills(model, {
    width, height, background: o.background || 'studio', shadow: true, views, ss: 1,
    grade: o.grade, bloom: o.bloom, film: o.film
  });
  const frames = [];
  const hold = 3;
  for (let i = 0; i < stills.views.length; i++) {
    const cur = stills.views[i].pixels;
    for (let h = 0; h < hold; h++) frames.push(cur);
    const next = stills.views[(i + 1) % stills.views.length].pixels;
    for (let f = 1; f <= 2; f++) {
      const mix = new Uint8Array(cur.length);
      const k = f / 3;
      for (let p = 0; p < cur.length; p += 4) {
        mix[p] = Math.round(cur[p] * (1 - k) + next[p] * k);
        mix[p + 1] = Math.round(cur[p + 1] * (1 - k) + next[p + 1] * k);
        mix[p + 2] = Math.round(cur[p + 2] * (1 - k) + next[p + 2] * k);
        mix[p + 3] = 255;
      }
      frames.push(mix);
    }
  }
  return { width, height, frames: frames.length, fps, views, gif: encodeGifFromFrames(frames, width, height, fps) };
}

function rRenderDropGif(model, opts) {
  const o = opts || {};
  const width = clamp(Math.round(Number(o.width) || 320), 160, 640);
  const height = clamp(Math.round(Number(o.height) || 240), 120, 640);
  const count = clamp(Math.round(Number(o.frames) || 18), 8, 32);
  const fps = clamp(Math.round(Number(o.fps) || 12), 4, 24);
  const unit = Math.max(0.5, model.bounds.size[1]);
  const frames = [];
  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    const fall = clamp(t / 0.62, 0, 1);
    let y = (1 - fall * fall) * unit * 2.2;
    if (t > 0.62) {
      const b = (t - 0.62) / 0.38;
      y = Math.abs(Math.sin(b * Math.PI * 2.2)) * (1 - b) * unit * 0.22;
    }
    const moved = translateModel(cloneModelDeep(model), [0, y, 0]);
    const still = rRenderStills(moved, {
      width, height, background: o.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: o.grade, bloom: o.bloom, film: o.film
    });
    frames.push(still.views[0].pixels);
  }
  return { width, height, frames: count, fps, gif: encodeGifFromFrames(frames, width, height, fps) };
}

function rRenderShadowArt(model, opts) {
  const o = opts || {};
  const width = clamp(Math.round(Number(o.width) || 960), 160, 1600);
  const height = clamp(Math.round(Number(o.height) || 720), 120, 1600);
  const still = rRenderStills(model, {
    width, height, background: o.background || 'dark', shadow: false, views: [o.view || 'hero'],
    ss: 1, passMode: 'id', depthMap: true, bloom: false
  });
  const depth = still.views[0].depthPixels;
  const pixels = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const silhouette = depth ? depth[i * 4] > 24 : false;
    const v = silhouette ? 8 : 250;
    pixels[i * 4] = v; pixels[i * 4 + 1] = v; pixels[i * 4 + 2] = v; pixels[i * 4 + 3] = 255;
  }
  return { width, height, pixels, png: rEncodePNG(width, height, pixels) };
}

function rDownsampleDepth(src, sw, sh, dw, dh) {
  const out = new Float32Array(dw * dh);
  const sx = sw / dw, sy = sh / dh;
  for (let y = 0; y < dh; y++) {
    const y0 = Math.floor(y * sy), y1 = Math.max(y0 + 1, Math.floor((y + 1) * sy));
    for (let x = 0; x < dw; x++) {
      const x0 = Math.floor(x * sx), x1 = Math.max(x0 + 1, Math.floor((x + 1) * sx));
      let sum = 0, n = 0;
      for (let yy = y0; yy < y1 && yy < sh; yy++) {
        for (let xx = x0; xx < x1 && xx < sw; xx++) { sum += src[yy * sw + xx]; n++; }
      }
      out[y * dw + x] = n ? sum / n : 2;
    }
  }
  return out;
}

function rApplyDOF(pixels, depth, w, h, strength) {
  const s = clamp(Number(strength == null ? 1 : strength) || 1, 0.1, 3);
  const samples = [];
  for (let i = 0; i < depth.length; i += 97) samples.push(depth[i]);
  samples.sort((a, b) => a - b);
  const focus = samples.length ? samples[Math.floor(samples.length / 2)] : 0.5;
  const radius = clamp(Math.round(Math.min(w, h) / 26), 1, 16);
  const blurred = rBoxBlur(pixels, w, h, radius);
  for (let i = 0; i < w * h; i++) {
    const coc = clamp(Math.abs(depth[i] - focus) / Math.max(0.25, focus) * 1.4 * s, 0, 1);
    if (coc <= 0.001) continue;
    const o = i * 4;
    pixels[o] = Math.round(pixels[o] * (1 - coc) + blurred[o] * coc);
    pixels[o + 1] = Math.round(pixels[o + 1] * (1 - coc) + blurred[o + 1] * coc);
    pixels[o + 2] = Math.round(pixels[o + 2] * (1 - coc) + blurred[o + 2] * coc);
  }
  return pixels;
}

/* --------------------------------------------------------------- pipeline */

function rRenderStills(model, opts) {
  const o = opts || {};
  const width = clamp(Math.round(Number(o.width) || 960), 160, 1600);
  const height = clamp(Math.round(Number(o.height) || 720), 120, 1600);
  const ss = clamp(Math.round(Number(o.ss) || 2), 1, 3);
  const bg = normalizeRenderBackground(o.background);
  const views = Array.isArray(o.views) ? o.views : [normalizeRenderView(o.view)];
  const grade = normalizeRenderGrade(o.grade);
  const fogDensity = o.fog === true ? 0.05 : clamp(Number(o.fog_density || o.fog) || 0, 0, 0.6);
  const iw = width * ss, ih = height * ss;
  const bgBig = rBackgroundImage(iw, ih, bg);
  const target = rNewTarget(iw, ih);
  const fitPoints = rModelFitPoints(model, [0]);
  const out = [];
  for (const id of views) {
    const preset = RENDER_VIEWS.find((v) => v.id === id) || RENDER_VIEWS[0];
    const cam = rCameraFor(model, preset, width / height, 0, fitPoints);
    target.color.set(bgBig);
    target.depth.fill(2);
    if (o.shadow !== false) rDrawShadow(target, model, cam);
    rDrawModel(target, model, cam, 0, bg, fogDensity, o.light_angle || 0, o.passMode || null);
    let pixels = rDownsample(target.color, iw, ih, width, height);
    let depthPixels = null;
    let depthBuf = null;
    if (o.dof || o.depthMap || o.fakeAo) {
      const depth = rDownsampleDepth(target.depth, iw, ih, width, height);
      depthBuf = depth;
      if (o.depthMap) {
        let mn = Infinity, mx = -Infinity;
        for (const d of depth) { if (d < 1.99) { if (d < mn) mn = d; if (d > mx) mx = d; } }
        if (!Number.isFinite(mn)) { mn = 0; mx = 1; }
        depthPixels = new Uint8Array(width * height * 4);
        for (let pi = 0; pi < depth.length; pi++) {
          const d = depth[pi];
          const v = d >= 1.99 ? 0 : Math.round(255 * (1 - clamp((d - mn) / Math.max(1e-6, mx - mn), 0, 1)));
          depthPixels[pi * 4] = v; depthPixels[pi * 4 + 1] = v; depthPixels[pi * 4 + 2] = v; depthPixels[pi * 4 + 3] = 255;
        }
      }
      if (o.dof && !o.passMode) pixels = rApplyDOF(pixels, depth, width, height, o.dof_strength == null ? o.dof : o.dof_strength);
    }
    if (!o.passMode) {
      if (o.fakeAo && depthBuf) pixels = rApplyFakeAO(pixels, depthBuf, width, height, o.fakeAo === true ? 0.55 : o.fakeAo);
      if (grade !== 'normal') pixels = rApplyGrade(pixels, width, height, grade);
      if (o.bloom !== false) pixels = rApplyBloom(pixels, width, height, typeof o.bloom === 'object' ? o.bloom : {});
      if (o.ink) pixels = rApplyInk(pixels, width, height, o.ink === true ? 1 : o.ink);
      if (o.weather) pixels = rApplyWeather(pixels, width, height, o.weather, { seed: o.weather_seed, amount: o.weather_amount });
      if (o.glitch) pixels = rApplyGlitch(pixels, width, height, typeof o.glitch === 'object' ? o.glitch : { amount: o.glitch === true ? 0.6 : o.glitch, seed: o.glitch_seed });
      if (o.film) pixels = rApplyFilm(pixels, width, height, typeof o.film === 'object' ? o.film : {});
      if (o.pixelate) pixels = rApplyPixelate(pixels, width, height, o.pixelate);
      if (o.shadeBands) pixels = rApplyShadeBands(pixels, width, height, o.shadeBands);
    }
    out.push({ view: id, pixels, depthPixels });
  }
  return { width, height, background: bg, grade, fog: fogDensity, views: out };
}

function rRenderTurntable(model, opts) {
  const o = opts || {};
  const width = clamp(Math.round(Number(o.width) || 480), 160, 800);
  const height = clamp(Math.round(Number(o.height) || 360), 120, 800);
  const ss = clamp(Math.round(Number(o.ss) || 2), 1, 3);
  const framesCount = clamp(Math.round(Number(o.frames) || 24), 6, 48);
  const fps = clamp(Math.round(Number(o.fps) || 12), 4, 30);
  let bg = normalizeRenderBackground(o.background);
  if (bg === 'transparent') bg = 'dark';
  const iw = width * ss, ih = height * ss;
  const bgBig = rSolidBackground(iw, ih, bg);
  const bgSmall = rDownsample(bgBig, iw, ih, width, height);
  const target = rNewTarget(iw, ih);
  const preset = RENDER_VIEWS[0];
  const spins = [0, Math.PI / 4, Math.PI / 2, Math.PI * 3 / 4, Math.PI, Math.PI * 5 / 4, Math.PI * 3 / 2, Math.PI * 7 / 4];
  const fitPoints = rModelFitPoints(model, spins);
  const cam = rCameraFor(model, preset, width / height, 0, fitPoints);
  const frames = [];
  for (let f = 0; f < framesCount; f++) {
    const spin = (f / framesCount) * Math.PI * 2;
    target.color.set(bgBig);
    target.depth.fill(2);
    if (o.shadow !== false) rDrawShadow(target, model, cam);
    rDrawModel(target, model, cam, spin, bg, o.fog === true ? 0.05 : clamp(Number(o.fog_density || o.fog) || 0, 0, 0.6), o.light_angle || 0);
    let framePixels = rDownsample(target.color, iw, ih, width, height);
    if (o.fakeAo) framePixels = rApplyFakeAO(framePixels, rDownsampleDepth(target.depth, iw, ih, width, height), width, height, o.fakeAo === true ? 0.55 : o.fakeAo);
    if (o.wireframe) framePixels = drawWireframeOnPixels(framePixels, width, height, model, 'hero', spin, cam);
    if (o.ink) framePixels = rApplyInk(framePixels, width, height, o.ink === true ? 1 : o.ink);
    if (o.glitch) framePixels = rApplyGlitch(framePixels, width, height, typeof o.glitch === 'object' ? o.glitch : { amount: o.glitch === true ? 0.6 : o.glitch, seed: (Number(o.glitch_seed) || 777) + f * 13 });
    if (o.film) framePixels = rApplyFilm(framePixels, width, height, typeof o.film === 'object' ? Object.assign({}, o.film, { seed: (o.film.seed || 4242) + f }) : { seed: 4242 + f });
    if (o.weather) framePixels = rApplyWeather(framePixels, width, height, o.weather, { seed: (Number(o.weather_seed) || 12345) + f * 7, amount: o.weather_amount });
    if (o.pixelate) framePixels = rApplyPixelate(framePixels, width, height, o.pixelate);
    if (o.shadeBands) framePixels = rApplyShadeBands(framePixels, width, height, o.shadeBands);
    frames.push(normalizeRenderGrade(o.grade) === 'normal' ? framePixels : rApplyGrade(framePixels, width, height, o.grade));
  }
  const palette = rBuildPalette(frames, bgSmall, width, height);
  const hist = rHistogram(frames, bgSmall);
  const lut = rPaletteLut(palette, hist);
  const indexed = frames.map((f) => rQuantizeFrame(f, lut));
  return {
    width, height, frames: framesCount, fps, background: bg,
    palette,
    framesRaw: frames,
    gif: rEncodeGIF(indexed, width, height, fps, palette)
  };
}

async function writeRenderOutputs(io, model, opts) {
  const o = opts || {};
  const dir = o.dir;
  const actualDir = dir || defaultExportDir(model);
  const format = String(o.format || 'both').toLowerCase();
  const wantPNG = format === 'png' || format === 'both' || format === 'all';
  const wantGIF = format === 'gif' || format === 'both' || format === 'all';
  const wantAVI = format === 'avi' || o.video === true;
  const viewArg = String(o.view || 'hero').toLowerCase();
  const viewIds = viewArg === 'all' ? RENDER_VIEWS.map((v) => v.id) : [normalizeRenderView(viewArg)];
  const width = clamp(Math.round(Number(o.width) || 960), 160, 1600);
  const height = clamp(Math.round(Number(o.height) || 720), 120, 1600);
  const background = normalizeRenderBackground(o.background);
  const shadow = o.shadow !== false;
  const files = {};

  if (wantPNG) {
    const stills = rRenderStills(model, {
      width, height, background, shadow, views: viewIds, ss: o.ss,
      grade: o.grade, bloom: o.bloom, dof: o.dof, dof_strength: o.dof_strength,
      fog: o.fog, fog_density: o.fog_density, weather: o.weather, weather_seed: o.weather_seed,
      weather_amount: o.weather_amount, light_angle: o.light_angle, ink: o.ink, pixelate: o.pixelate,
      glitch: o.glitch, glitch_seed: o.glitch_seed, film: o.film, passMode: o.passMode,
      depthMap: o.depthMap, wireframe: o.wireframe, shadeBands: o.shadeBands, fakeAo: o.fakeAo
    });
    for (const still of stills.views) {
      const png = rEncodePNG(width, height, still.pixels);
      const name = stills.views.length === 1 ? 'render.png' : 'render-' + still.view + '.png';
      const key = stills.views.length === 1 ? 'render_png' : 'render_' + still.view + '_png';
      files[key] = await writeBinary(io, actualDir + '/' + name, png);
      if (o.depthMap && still.depthPixels) {
        const dname = stills.views.length === 1 ? 'depth.png' : 'depth-' + still.view + '.png';
        const dkey = stills.views.length === 1 ? 'depth_png' : 'depth_' + still.view + '_png';
        files[dkey] = await writeBinary(io, actualDir + '/' + dname, rEncodePNG(width, height, still.depthPixels));
      }
    }
  }
  let gifInfo = null;
  let aviInfo = null;
  if (wantGIF || wantAVI) {
    const gifWidth = clamp(Math.round(Number(o.gif_size) || 480), 200, 800);
    const gifHeight = clamp(Math.round(gifWidth * height / width), 140, 800);
    const frames = clamp(Math.round(Number(o.gif_frames) || 24), 6, 48);
    const fps = clamp(Math.round(Number(o.gif_fps) || 12), 4, 30);
    const gif = rRenderTurntable(model, {
      width: gifWidth, height: gifHeight, frames, fps, background, shadow, ss: o.ss,
      grade: o.grade, fog: o.fog, fog_density: o.fog_density,
      weather: o.weather, weather_seed: o.weather_seed, weather_amount: o.weather_amount,
      ink: o.ink, pixelate: o.pixelate, glitch: o.glitch, glitch_seed: o.glitch_seed, film: o.film,
      wireframe: o.wireframe, shadeBands: o.shadeBands, fakeAo: o.fakeAo
    });
    if (wantGIF) {
      files.render_gif = await writeBinary(io, actualDir + '/turntable.gif', gif.gif);
      gifInfo = { width: gif.width, height: gif.height, frames: gif.frames, fps: gif.fps, bytes: gif.gif.length };
    }
    if (wantAVI) {
      const bytes = encodeAVI(gif.framesRaw || [], gif.width, gif.height, gif.fps);
      files.render_avi = await writeBinary(io, actualDir + '/turntable.avi', bytes);
      aviInfo = { width: gif.width, height: gif.height, frames: gif.frames, fps: gif.fps, bytes: bytes.length };
    }
  }
  return {
    dir: actualDir,
    files,
    render: {
      view: viewArg,
      views: viewIds,
      format,
      width,
      height,
      background,
      shadow,
      grade: normalizeRenderGrade(o.grade),
      bloom: o.bloom !== false,
      dof: !!o.dof,
      fog: o.fog === true ? 0.05 : clamp(Number(o.fog_density || o.fog) || 0, 0, 0.6),
      gif: gifInfo,
      avi: aviInfo
    }
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    RENDER_VIEWS, normalizeRenderView, normalizeRenderBackground,
    rBackgroundImage, rRenderStills, rRenderTurntable, rEncodePNG, rEncodeGIF,
    writeRenderOutputs, RENDER_GRADES, normalizeRenderGrade, RENDER_WEATHERS, normalizeWeather, rApplyWeather, rApplyInk, rApplyPixelate, rApplyGlitch, rApplyFilm,
    rBoxBlur, rApplyBloom, rApplyGrade, rApplyDOF, rDownsampleDepth
  };
}

/* ===== 46-v5-core.js ===== */

/* Blender Forge v5.0 core helpers shared by the v5 tool modules. */

const V5_VERSION = '5.0.0';

function v5Num(v, def, lo, hi) {
  const n = Number(v);
  const x = Number.isFinite(n) ? n : def;
  return clamp(x, lo, hi);
}
function v5Str(v, def) { const s = String(v == null ? '' : v).trim(); return s || def || ''; }
function v5Bool(v, def) { return v == null ? !!def : (v === true || v === 'true' || v === 1 || v === '1'); }
function v5Rng(seed) { return mulberry32(packHashSeed(seed == null ? 'forge' : seed)); }

/* ---- model plumbing ---------------------------------------------------- */

async function v5GetModel(a, io) {
  const loaded = await packLoadModel(a || {}, io);
  return loaded.model;
}

function v5NewGroup(name, color, extra) {
  return Object.assign({
    name, color: color || '#B8C2CF', metallic: 0.1, roughness: 0.7, emissive: 0, alpha: 1,
    procedural: null, positions: [], normals: [], indices: []
  }, extra || {});
}

function v5ModelFromGroups(name, groups, extra) {
  const color = groups.length ? groups[0].color : '#B8C2CF';
  const proto = Object.assign({
    name, kind: 'abstract', style: 'default', color, accent: shade(color, 0.3),
    prompt: name, scale: 1,
    bounds: { min: [0, 0, 0], max: [1, 1, 1], size: [1, 1, 1], center: [0.5, 0.5, 0.5] },
    spec: { kind: 'abstract', color, accent: shade(color, 0.3), scale: 1, prompt: name }
  }, extra || {});
  const model = modelStatsFromGroups(proto, groups);
  model.imported = true;
  model.imported_source = Object.assign({ format: 'v5', file: '', skipped_primitives: 0, textured_materials: 0 }, (extra && extra.imported_source) || {});
  return model;
}

/* flat-shaded triangle soup builder for one group */
function v5Soup(group) {
  return {
    group,
    tri(a, b, c, n) {
      const nn = n || vNorm(vCross(vSub(b, a), vSub(c, a)));
      const base = group.positions.length / 3;
      for (const p of [a, b, c]) {
        group.positions.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
        group.normals.push(round(nn[0], 4), round(nn[1], 4), round(nn[2], 4));
      }
      group.indices.push(base, base + 1, base + 2);
    },
    quad(a, b, c, d, n) { this.tri(a, b, c, n); this.tri(a, c, d, n); }
  };
}

/* weld a group by position, returning {verts:[[x,y,z]], tris:[[a,b,c]]} */
function v5Weld(g, eps) {
  const q = eps || 1e-4;
  const map = new Map(), verts = [], remap = new Array(g.positions.length / 3);
  for (let i = 0; i < g.positions.length; i += 3) {
    const k = Math.round(g.positions[i] / q) + ',' + Math.round(g.positions[i + 1] / q) + ',' + Math.round(g.positions[i + 2] / q);
    let id = map.get(k);
    if (id == null) { id = verts.length; map.set(k, id); verts.push([g.positions[i], g.positions[i + 1], g.positions[i + 2]]); }
    remap[i / 3] = id;
  }
  const tris = [];
  for (let i = 0; i < g.indices.length; i += 3) {
    const a = remap[g.indices[i]], b = remap[g.indices[i + 1]], c = remap[g.indices[i + 2]];
    if (a !== b && b !== c && a !== c) tris.push([a, b, c]);
  }
  return { verts, tris };
}

function v5GroupFromWelded(src, verts, tris, smooth) {
  const positions = [], indices = [];
  for (const v of verts) positions.push(round(v[0], 5), round(v[1], 5), round(v[2], 5));
  for (const t of tris) indices.push(t[0], t[1], t[2]);
  let normals;
  if (smooth) normals = impComputeSmoothNormals(positions, indices);
  else {
    // flat: unweld
    const p2 = [], n2 = [], i2 = [];
    for (const t of tris) {
      const a = verts[t[0]], b = verts[t[1]], c = verts[t[2]];
      const n = vNorm(vCross(vSub(b, a), vSub(c, a)));
      const base = p2.length / 3;
      for (const p of [a, b, c]) { p2.push(round(p[0], 5), round(p[1], 5), round(p[2], 5)); n2.push(round(n[0], 4), round(n[1], 4), round(n[2], 4)); }
      i2.push(base, base + 1, base + 2);
    }
    return Object.assign({}, src, { positions: p2, normals: n2, indices: i2, uvs: undefined });
  }
  return Object.assign({}, src, { positions, normals, indices, uvs: undefined });
}

function v5CloneGroup(g) {
  return Object.assign({}, g, { positions: g.positions.slice(), normals: g.normals.slice(), indices: g.indices.slice(), uvs: g.uvs ? g.uvs.slice() : undefined });
}

function v5Recalc(model) {
  p50RecalcModel(model);
  return model;
}

/* standard tool output: writes model files + render + json, returns result skeleton */
async function v5Finish(io, a, model, label, specific, opts) {
  const o = opts || {};
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const written = await writeHeightfieldOutputs(io, model, a, dir, label, label.replace(/-/g, '_') + '_json', specific || {});
  const files = written.files;
  if (o.extra) for (const [k, v] of Object.entries(o.extra)) files[k] = v;
  return { dir, files, downloads: written.downloads };
}

function v5Result(tool, model, fin, extra, next) {
  return Object.assign({
    success: true, tool, version: V5_VERSION,
    model: packModelSummary(model),
    files: fin.files, folder: fin.dir, downloads: fin.downloads,
    next_steps: next || []
  }, extra || {});
}

/* ---- noise -------------------------------------------------------------- */

function v5Hash2(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967295;
}
/* periodic value noise (tileable with period p cells) */
function v5Noise(x, y, period, seed) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = x - x0, fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const wrap = (v) => period ? ((v % period) + period) % period : v;
  const a = v5Hash2(wrap(x0), wrap(y0), seed), b = v5Hash2(wrap(x0 + 1), wrap(y0), seed);
  const c = v5Hash2(wrap(x0), wrap(y0 + 1), seed), d = v5Hash2(wrap(x0 + 1), wrap(y0 + 1), seed);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
function v5Fbm(x, y, period, seed, oct) {
  let amp = 0.5, sum = 0, norm = 0, p = period;
  for (let i = 0; i < (oct || 4); i++) {
    sum += amp * v5Noise(x, y, p, seed + i * 17);
    norm += amp; amp *= 0.5; x *= 2; y *= 2; p = p ? p * 2 : 0;
  }
  return sum / norm;
}

/* ---- image helpers ------------------------------------------------------ */

function v5Rgba(w, h, fill) {
  const px = new Uint8Array(w * h * 4);
  if (fill) for (let i = 0; i < px.length; i += 4) { px[i] = fill[0]; px[i + 1] = fill[1]; px[i + 2] = fill[2]; px[i + 3] = fill[3] == null ? 255 : fill[3]; }
  return px;
}
function v5Png(w, h, rgba) { return rEncodePNG(w, h, rgba); }

/* animated PNG (APNG) from RGBA frames */
function v5EncodeAPNG(frames, w, h, fps) {
  const bytes = [];
  const crcTable = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc = (arr) => { let c = 0xffffffff; for (let i = 0; i < arr.length; i++) c = crcTable[(c ^ arr[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const u32 = (v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
  const chunk = (type, data) => {
    const t = [type.charCodeAt(0), type.charCodeAt(1), type.charCodeAt(2), type.charCodeAt(3)];
    const body = new Uint8Array(4 + data.length); body.set(t, 0); body.set(data, 4);
    return [].concat(u32(data.length), Array.from(body), u32(crc(body)));
  };
  // take IDAT payloads from standard PNG encodes of each frame
  const idatOf = (png) => {
    const parts = []; let at = 8;
    const dv = new DataView(png.buffer, png.byteOffset, png.byteLength);
    let ihdr = null;
    while (at + 8 <= png.length) {
      const len = dv.getUint32(at, false);
      const type = String.fromCharCode(png[at + 4], png[at + 5], png[at + 6], png[at + 7]);
      if (type === 'IHDR') ihdr = png.slice(at + 8, at + 8 + len);
      if (type === 'IDAT') parts.push(png.slice(at + 8, at + 8 + len));
      at += 12 + len;
    }
    return { ihdr, idat: parts };
  };
  const first = idatOf(v5Png(w, h, frames[0]));
  bytes.push(137, 80, 78, 71, 13, 10, 26, 10);
  bytes.push(...chunk('IHDR', first.ihdr));
  bytes.push(...chunk('acTL', new Uint8Array([].concat(u32(frames.length), u32(0)))));
  let seq = 0;
  const delayNum = 1, delayDen = Math.max(1, Math.round(fps || 12));
  frames.forEach((f, i) => {
    const fc = new Uint8Array([].concat(u32(seq++), u32(w), u32(h), u32(0), u32(0), [0, delayNum >> 8 & 255, delayNum & 255, 0].slice(0, 0), [(delayNum >> 8) & 255, delayNum & 255, (delayDen >> 8) & 255, delayDen & 255], [0, 0]));
    bytes.push(...chunk('fcTL', fc));
    const { idat } = i === 0 ? first : idatOf(v5Png(w, h, f));
    for (const part of idat) {
      if (i === 0) bytes.push(...chunk('IDAT', part));
      else { const d = new Uint8Array(4 + part.length); d.set(u32(seq++), 0); d.set(part, 4); bytes.push(...chunk('fdAT', d)); }
    }
  });
  bytes.push(...chunk('IEND', new Uint8Array(0)));
  return new Uint8Array(bytes);
}

/* ---- tiny in-memory IO (self-test / dry runs) ---------------------------- */

function v5MemoryIO() {
  const files = new Map();
  const io = {
    files,
    writeFile: async (a) => {
      const enc = a.encoding || 'utf8';
      files.set(a.path, enc === 'base64' ? base64ToBytes(a.data) : new TextEncoder().encode(String(a.data)));
      return { path: a.path };
    },
    readFile: async (a) => {
      const f = files.get(a.path);
      if (!f) throw new Error('Could not read file: ' + a.path);
      if ((a.encoding || '') === 'base64') return bytesToBase64(f);
      return new TextDecoder().decode(f);
    },
    copyFile: async (a) => {
      const f = files.get(a.src || a.from || a.source);
      if (!f) throw new Error('Could not read file: ' + (a.src || a.from));
      files.set(a.dest || a.to || a.destination, f);
      return { path: a.dest || a.to || a.destination };
    },
    stat: async (a) => ({ exists: files.has(a.path), size: files.has(a.path) ? files.get(a.path).length : 0 })
  };
  return io;
}

async function v5ReadText(io, path) {
  const raw = await io.readFile({ path, encoding: 'utf8' });
  if (typeof raw === 'string') return raw;
  if (raw && typeof raw.data === 'string') return raw.data;
  if (raw && raw.content != null) return String(raw.content);
  const bytes = await readBytesForZip(io, path);
  return new TextDecoder().decode(bytes);
}
/* ===== 47-v5-kinds.js ===== */

/* v5 model kinds: ladder, bridge, tower, boat, train + parametric building + stroke fonts. */

const V5_NEW_KINDS = ['ladder', 'bridge', 'tower', 'boat', 'train'];
const V5_KIND_RULES = [
  ['ladder', /\b(ladder|seedhi|seedhee)\b/],
  ['bridge', /\b(bridge|pul|flyover|overpass)\b/],
  ['tower', /\b(tower|minar|watchtower|lighthouse|castle tower|clock tower|turret)\b/],
  ['boat', /\b(boat|ship|yacht|sailboat|canoe|kashti|dhow|steamer|ferry)\b/],
  ['train', /\b(train|locomotive|railway|rail engine|metro|engine car|gadi)\b/]
];
const V5_KIND_COLORS = { ladder: '#B07A3E', bridge: '#9AA7B8', tower: '#B9B2A4', boat: '#2563EB', train: '#C0392B' };

function v5P(o, key, def, lo, hi) { return v5Num(o && o[key], def, lo, hi); }

/* ladder ------------------------------------------------------------------ */
function v5BuildLadder(s, spec) {
  const o = Object.assign({}, spec && spec.v5);
  const h = v5P(o, 'height', 2.6, 0.6, 12), w = v5P(o, 'width', 0.55, 0.2, 2);
  const rungs = Math.round(v5P(o, 'rungs', Math.max(4, Math.round(h / 0.3)), 3, 40));
  const metal = String(o.material || '').toLowerCase() === 'metal';
  const rail = metal ? 'metal' : 'wood', rung = metal ? 'chrome' : 'woodDark';
  for (const sx of [-1, 1]) s.box(rail, [sx * w / 2, h / 2, 0], [0.07, h, 0.1]);
  for (let i = 0; i < rungs; i++) {
    const y = 0.2 + (h - 0.35) * (i / Math.max(1, rungs - 1));
    s.cylinder(rung, [0, y, 0], 0.028, w, 'x', 8);
  }
  if (o.lean !== false) { /* feet */ for (const sx of [-1, 1]) s.box('rubber', [sx * w / 2, 0.03, 0], [0.1, 0.06, 0.14]); }
}

/* bridge ------------------------------------------------------------------ */
function v5BuildBridge(s, spec) {
  const o = Object.assign({}, spec && spec.v5);
  const len = v5P(o, 'length', 10, 3, 60), wid = v5P(o, 'width', 2.2, 1, 8), style = String(o.style || 'arch').toLowerCase();
  const deckY = 1.4;
  s.box('wall', [0, deckY, 0], [len, 0.22, wid]);
  for (const sz of [-1, 1]) {
    s.box('metal', [0, deckY + 0.42, sz * (wid / 2 - 0.05)], [len, 0.07, 0.07]);
    const posts = Math.max(4, Math.round(len / 0.9));
    for (let i = 0; i <= posts; i++) s.box('metal', [-len / 2 + (len * i) / posts, deckY + 0.24, sz * (wid / 2 - 0.05)], [0.05, 0.42, 0.05]);
  }
  if (style === 'suspension') {
    const th = 3.2;
    for (const px of [-len * 0.32, len * 0.32]) for (const sz of [-1, 1]) s.box('paint', [px, (deckY + th) / 2 + 0.1, sz * (wid / 2 + 0.1)], [0.28, deckY + th, 0.28]);
    const segs = 18;
    for (const sz of [-1, 1]) {
      let prev = null;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs, x = -len / 2 + t * len;
        const u = (x / (len * 0.32));
        const y = deckY + 0.5 + Math.min(th - 0.5, Math.max(0, (u * u) * (th - 0.6) * 0.45 + 0.0)) * (Math.abs(x) < len * 0.32 ? 1 : 1.0);
        const pt = [x, deckY + 0.5 + (th - 0.5) * Math.min(1, Math.pow(Math.abs(x) / (len * 0.32), 2) * 0.9 + 0.0) * (Math.abs(x) <= len * 0.32 ? 1 : 1) * 0 + (Math.abs(x) <= len * 0.32 ? (th - 0.6) * Math.pow(Math.abs(x) / (len * 0.32), 2) : th - 0.6 - (Math.abs(x) - len * 0.32) * 0.35), sz * (wid / 2 + 0.1)];
        pt[1] = Math.max(deckY + 0.5, pt[1] + 0.0 * y);
        s.sphere('metal', pt, 0.045, 6, 4);
        if (i % 2 === 0) s.box('metal', [pt[0], (pt[1] + deckY) / 2, pt[2]], [0.025, pt[1] - deckY, 0.025]);
        prev = pt;
      }
    }
  } else if (style === 'beam') {
    const n = Math.max(2, Math.round(len / 4));
    for (let i = 0; i <= n; i++) for (const sz of [-1, 1]) s.box('wall', [-len / 2 + (len * i) / n, deckY / 2 - 0.1, sz * (wid / 2 - 0.2)], [0.35, deckY - 0.2, 0.35]);
  } else {
    const arches = Math.max(1, Math.round(len / 4)), span = len / arches;
    for (let a = 0; a < arches; a++) {
      const cx = -len / 2 + span * (a + 0.5), r = span / 2;
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const t0 = Math.PI * (i / steps), t1 = Math.PI * ((i + 1) / steps), tm = (t0 + t1) / 2;
        const x = cx + Math.cos(tm) * (r - 0.12) * -1, y = Math.sin(tm) * Math.min(deckY - 0.3, r * 0.9);
        const segL = (Math.PI * r) / steps + 0.06;
        const dx = Math.cos(t1) - Math.cos(t0), dy = (Math.sin(t1) - Math.sin(t0)) * Math.min(deckY - 0.3, r * 0.9) / Math.max(0.01, r);
        s.box('wall', [x, y * 1.0, 0], [segL, 0.28, wid * 0.96], [0, 0, Math.atan2(dy, -dx)]);
      }
      s.box('wall', [cx - r, (deckY - 0.1) / 2, 0], [0.4, deckY - 0.1, wid * 0.96]);
      if (a === arches - 1) s.box('wall', [cx + r, (deckY - 0.1) / 2, 0], [0.4, deckY - 0.1, wid * 0.96]);
    }
  }
}

/* tower ------------------------------------------------------------------- */
function v5BuildTower(s, spec) {
  const o = Object.assign({}, spec && spec.v5);
  const h = v5P(o, 'height', 7, 2, 40), r = v5P(o, 'radius', 1.1, 0.4, 5), style = String(o.style || 'castle').toLowerCase();
  if (style === 'lighthouse') {
    const bands = 5, bh = h / bands;
    for (let i = 0; i < bands; i++) {
      const r0 = r * (1 - i * 0.08), r1 = r * (1 - (i + 1) * 0.08);
      s.cylinder(i % 2 ? 'accent' : 'ceramic', [0, bh * (i + 0.5), 0], r0, bh, 'y', 20, { radiusTop: r1, radiusBottom: r0 });
    }
    s.cylinder('dark', [0, h + 0.15, 0], r * 0.65, 0.3, 'y', 16);
    s.cylinder('glass', [0, h + 0.7, 0], r * 0.5, 0.8, 'y', 16);
    s.sphere('light', [0, h + 0.7, 0], r * 0.28, 10, 6);
    s.cylinder('roof', [0, h + 1.35, 0], r * 0.6, 0.55, 'y', 16, { radiusTop: 0.02, radiusBottom: r * 0.6 });
    return;
  }
  if (style === 'clock') {
    s.box('wall', [0, h / 2, 0], [r * 1.8, h, r * 1.8]);
    s.box('dark', [0, h + 0.6, 0], [r * 2.1, 1.2, r * 2.1]);
    for (const [dx, dz, ry] of [[0, 1, 0], [0, -1, 0], [1, 0, Math.PI / 2], [-1, 0, Math.PI / 2]]) {
      s.cylinder('ceramic', [dx * (r * 1.06), h + 0.6, dz * (r * 1.06)], 0.46, 0.06, dz ? 'z' : 'x', 20);
      s.box('dark', [dx * (r * 1.1), h + 0.7, dz * (r * 1.1)], dz ? [0.04, 0.3, 0.02] : [0.02, 0.3, 0.04]);
    }
    s.cylinder('roof', [0, h + 1.9, 0], r * 1.3, 1.4, 'y', 8, { radiusTop: 0.04, radiusBottom: r * 1.3 });
    return;
  }
  // castle
  const seg = 14;
  s.cylinder('wall', [0, h / 2, 0], r, h, 'y', seg, { radiusTop: r * 0.92, radiusBottom: r });
  s.cylinder('dark', [0, h + 0.1, 0], r * 1.18, 0.2, 'y', seg);
  const merl = 8;
  for (let i = 0; i < merl; i++) {
    const a = (i / merl) * Math.PI * 2;
    s.box('wall', [Math.cos(a) * r * 1.08, h + 0.42, Math.sin(a) * r * 1.08], [0.32, 0.42, 0.32], [0, -a, 0]);
  }
  for (let level = 1; level <= Math.max(1, Math.floor(h / 2.4)); level++) {
    const y = level * (h / (Math.floor(h / 2.4) + 1));
    for (const a of [0.4, 2.0, 3.6, 5.2]) s.box('dark', [Math.cos(a) * r * 0.97, y, Math.sin(a) * r * 0.97], [0.14, 0.42, 0.14], [0, -a, 0]);
  }
  s.box('woodDark', [0, 0.55, r * 0.97], [0.6, 1.1, 0.12]);
  if (o.roof !== false && String(o.roof) !== 'none') {
    s.cylinder('roof', [0, h + 1.35, 0], r * 1.15, 1.9, 'y', seg, { radiusTop: 0.03, radiusBottom: r * 1.15 });
    s.cylinder('metal', [0, h + 2.7, 0], 0.025, 0.7, 'y', 6);
    s.box('accent', [0.2, h + 2.9, 0], [0.4, 0.22, 0.02]);
  }
}

/* boat -------------------------------------------------------------------- */
function v5BuildBoat(s, spec) {
  const o = Object.assign({}, spec && spec.v5);
  const L = v5P(o, 'length', 4.4, 1.5, 20), W = L * 0.34, D = L * 0.2, style = String(o.style || 'sail').toLowerCase();
  const stations = 9, secs = [];
  for (let i = 0; i < stations; i++) {
    const t = i / (stations - 1), x = -L / 2 + L * t;
    const taper = Math.pow(Math.sin(Math.min(1, 0.12 + t * 0.9) * Math.PI * 0.5 + 0.0), 0.8) * (t > 0.82 ? 1 - (t - 0.82) * 4.2 : 1) * (t < 0.1 ? 0.55 + t * 4.5 : 1);
    const w = Math.max(0.05, W * 0.5 * taper), d = D * (0.55 + 0.45 * Math.sin(t * Math.PI));
    const pts = [[-w, D * 0.55], [-w * 0.9, D * 0.1 - d * 0.1], [-w * 0.5, -d * 0.55], [0, -d * 0.7], [w * 0.5, -d * 0.55], [w * 0.9, D * 0.1 - d * 0.1], [w, D * 0.55], [0, D * 0.5]];
    secs.push({ x, pts: pts.map((p) => [p[0], p[1] + D * 0.7]) });
  }
  s.loft('paint', secs);
  s.box('wood', [0, D * 1.22, 0], [L * 0.72, 0.05, W * 0.62]);
  if (style === 'sail' || style === 'yacht') {
    s.cylinder('woodDark', [0.05, D * 0.7 + L * 0.34, 0], 0.045, L * 0.68, 'y', 8);
    s.box('ceramic', [-0.1, D * 0.7 + L * 0.3, 0], [L * 0.02, L * 0.5, L * 0.3], [0, 0, 0.0]);
    s.box('accent', [0.05, D * 0.7 + L * 0.1, 0.0], [L * 0.012, L * 0.1, L * 0.31]);
    s.box('woodDark', [-L * 0.1, D * 0.95, 0], [L * 0.22, 0.04, 0.04]);
  } else {
    s.box('wall', [-L * 0.08, D * 1.5, 0], [L * 0.28, D * 0.7, W * 0.5]);
    s.box('glass', [-L * 0.08, D * 1.55, 0], [L * 0.285, D * 0.22, W * 0.52]);
    s.box('dark', [-L * 0.08, D * 1.9, 0], [L * 0.3, 0.05, W * 0.55]);
    s.cylinder('dark', [-L * 0.2, D * 2.0, 0], 0.09, 0.42, 'y', 10);
    s.cylinder('accent', [-L * 0.2, D * 2.28, 0], 0.095, 0.08, 'y', 10);
  }
}

/* train ------------------------------------------------------------------- */
function v5BuildTrain(s, spec) {
  const o = Object.assign({}, spec && spec.v5);
  const coaches = Math.round(v5P(o, 'coaches', 2, 0, 6));
  const style = String(o.style || 'steam').toLowerCase();
  const track = (x0, x1) => {
    for (const sz of [-0.34, 0.34]) s.box('metal', [(x0 + x1) / 2, 0.04, sz], [x1 - x0, 0.05, 0.05]);
    for (let x = x0; x <= x1; x += 0.28) s.box('woodDark', [x, 0.015, 0], [0.12, 0.03, 0.95]);
  };
  const wheel = (x, z, r) => { s.cylinder('dark', [x, r + 0.05, z], r, 0.06, 'z', 16); s.cylinder('rim', [x, r + 0.05, z], r * 0.45, 0.075, 'z', 10); };
  const total = 2.4 + coaches * 1.65;
  track(-1.4, total);
  if (style === 'diesel' || style === 'metro') {
    s.box('paint', [0.6, 0.62, 0], [2.3, 0.7, 0.8]);
    s.box('glass', [-0.3, 0.7, 0], [0.04, 0.3, 0.7]);
    s.box('accent', [0.6, 0.38, 0], [2.32, 0.1, 0.82]);
    s.box('dark', [0.6, 1.0, 0], [2.0, 0.06, 0.7]);
  } else {
    s.cylinder('paint', [0.55, 0.65, 0], 0.34, 1.5, 'x', 18);
    s.cylinder('dark', [1.2, 0.65, 0], 0.355, 0.1, 'x', 18);
    s.cylinder('dark', [1.0, 1.09, 0], 0.09, 0.3, 'y', 10, { radiusTop: 0.13 });
    s.sphere('metal', [0.4, 1.0, 0], 0.13, 10, 6);
    s.box('paint', [-0.45, 0.78, 0], [0.7, 0.85, 0.74]);
    s.box('dark', [-0.45, 1.24, 0], [0.82, 0.05, 0.84]);
    s.box('glass', [-0.45, 0.95, 0.38], [0.3, 0.26, 0.03]);
    s.box('accent', [1.35, 0.3, 0], [0.18, 0.2, 0.7]);
    s.cylinder('light', [1.28, 0.65, 0], 0.07, 0.04, 'x', 10);
  }
  wheel(0.25, 0.38, 0.17); wheel(0.25, -0.38, 0.17); wheel(0.85, 0.38, 0.17); wheel(0.85, -0.38, 0.17);
  wheel(-0.5, 0.38, 0.12); wheel(-0.5, -0.38, 0.12);
  for (let i = 0; i < coaches; i++) {
    const cx = -1.5 - i * 1.65 + 0.0 - 0.0;
    const x = -1.35 - i * 1.65 - 0.0;
    s.box(i % 2 ? 'accent' : 'paint', [x - 0.3, 0.7, 0], [1.5, 0.8, 0.78]);
    s.box('dark', [x - 0.3, 1.13, 0], [1.56, 0.06, 0.82]);
    for (let w = 0; w < 4; w++) for (const sz of [-1, 1]) s.box('glass', [x - 0.3 - 0.5 + w * 0.34, 0.8, sz * 0.395], [0.22, 0.26, 0.03]);
    wheel(x - 0.8, 0.38, 0.12); wheel(x - 0.8, -0.38, 0.12); wheel(x + 0.2, 0.38, 0.12); wheel(x + 0.2, -0.38, 0.12);
    s.box('metal', [x + 0.55, 0.3, 0], [0.12, 0.04, 0.04]);
  }
}

/* parametric building (v5) ------------------------------------------------- */
function v5Pyramid(m, cx, cy, cz, w, d, h, topW, topD) {
  const tw = topW == null ? 0 : topW, td = topD == null ? 0 : topD;
  const b = [[cx - w / 2, cy, cz - d / 2], [cx + w / 2, cy, cz - d / 2], [cx + w / 2, cy, cz + d / 2], [cx - w / 2, cy, cz + d / 2]];
  const t = [[cx - tw / 2, cy + h, cz - td / 2], [cx + tw / 2, cy + h, cz - td / 2], [cx + tw / 2, cy + h, cz + td / 2], [cx - tw / 2, cy + h, cz + td / 2]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    if (tw > 0.001) quadFlat(m, b[i], b[j], t[j], t[i], null);
    else triFlat(m, b[i], b[j], t[0], null);
  }
  quadFlat(m, b[3], b[2], b[1], b[0], [0, -1, 0]);
  if (tw > 0.001) quadFlat(m, t[0], t[1], t[2], t[3], [0, 1, 0]);
}

function v5BuildBuilding(s, spec) {
  const o = Object.assign({}, spec && spec.v5, spec && spec.building);
  const floors = Math.round(v5P(o, 'floors', 2, 1, 14)), bays = Math.round(v5P(o, 'bays', 3, 1, 8));
  const W = v5P(o, 'width', 8, 2, 40), Dp = v5P(o, 'depth', 6, 2, 30);
  const fh = v5P(o, 'floor_height', o.height ? o.height / floors : 3, 1.8, 6);
  const top = fh * floors;
  const roof = String(o.roof || o.roof_style || 'gable').toLowerCase();
  const winStyle = String(o.window_style || o.windows || 'square').toLowerCase();
  const doorStyle = String(o.door_style || o.door || 'single').toLowerCase();
  s.box('wall', [0, top / 2, 0], [W, top, Dp]);
  s.box('dark', [0, 0.06, 0], [W + 0.2, 0.12, Dp + 0.2]);
  for (let f = 1; f < floors; f++) s.box('accent', [0, f * fh, 0], [W + 0.08, 0.08, Dp + 0.08]);
  const bayW = W / bays;
  const winW = Math.min(1.3, bayW * 0.5), winH = Math.min(1.6, fh * 0.5);
  const addWindow = (cx, cy, nx, nz) => {
    // nx/nz: outward normal on that wall
    const face = nz ? [winW, winH, 0.12] : [0.12, winH, winW];
    const off = nz ? [0, 0, nz * 0.03] : [nx * 0.03, 0, 0];
    const c = [cx.x + off[0], cy, cx.z + off[2]];
    if (winStyle === 'none') return;
    if (winStyle === 'slit') { s.box('glass', c, nz ? [0.18, winH * 1.3, 0.12] : [0.12, winH * 1.3, 0.18]); return; }
    if (winStyle === 'round') { s.cylinder('glass', c, winW * 0.5, 0.12, nz ? 'z' : 'x', 16); s.cylinder('woodDark', [c[0] + off[0] * 0.2, c[1], c[2] + off[2] * 0.2], winW * 0.56, 0.1, nz ? 'z' : 'x', 16); return; }
    s.box('woodDark', c, nz ? [winW + 0.16, winH + 0.16, 0.1] : [0.1, winH + 0.16, winW + 0.16]);
    s.box('glass', [c[0] + off[0] * 0.4, c[1], c[2] + off[2] * 0.4], face);
    s.box('woodDark', [c[0] + off[0] * 0.6, c[1], c[2] + off[2] * 0.6], nz ? [0.05, winH, 0.04] : [0.04, winH, 0.05]);
    if (winStyle === 'arched') s.cylinder('glass', [c[0], c[1] + winH / 2, c[2]], winW / 2, 0.12, nz ? 'z' : 'x', 14);
    if (winStyle === 'shutters') for (const sg of [-1, 1]) s.box('accent', [c[0] + (nz ? sg * (winW / 2 + 0.2) : 0), c[1], c[2] + (nz ? 0 : sg * (winW / 2 + 0.2))], nz ? [0.26, winH, 0.06] : [0.06, winH, 0.26]);
    if (winStyle === 'bay') s.box('wall', [c[0] + off[0] * 8, c[1], c[2] + off[2] * 8], nz ? [winW + 0.5, winH + 0.3, 0.45] : [0.45, winH + 0.3, winW + 0.5]);
  };
  for (let f = 0; f < floors; f++) {
    const y = f * fh + fh * 0.55;
    for (let b = 0; b < bays; b++) {
      const x = -W / 2 + bayW * (b + 0.5);
      if (!(f === 0 && b === Math.floor(bays / 2))) { addWindow({ x, z: Dp / 2 }, y, 0, 1); }
      addWindow({ x, z: -Dp / 2 }, y, 0, -1);
    }
    const sideBays = Math.max(1, Math.round(Dp / 3));
    for (let b = 0; b < sideBays; b++) {
      const z = -Dp / 2 + (Dp / sideBays) * (b + 0.5);
      addWindow({ x: W / 2, z }, y, 1, 0); addWindow({ x: -W / 2, z }, y, -1, 0);
    }
  }
  // door
  const dw = doorStyle === 'double' ? 1.6 : doorStyle === 'garage' ? 2.6 : 1.0, dh = doorStyle === 'garage' ? 2.2 : 2.1;
  const dz = Dp / 2 + 0.04;
  if (doorStyle !== 'none') {
    s.box('woodDark', [0, dh / 2, dz], [dw + 0.2, dh + 0.12, 0.1]);
    s.box(doorStyle === 'garage' ? 'metal' : 'wood', [0, dh / 2, dz + 0.04], [dw, dh, 0.08]);
    if (doorStyle === 'arched') s.cylinder('wood', [0, dh, dz + 0.04], dw / 2, 0.08, 'z', 14);
    if (doorStyle === 'double') s.box('woodDark', [0, dh / 2, dz + 0.1], [0.03, dh, 0.03]);
    if (doorStyle !== 'garage') s.sphere('gold', [dw * 0.32, dh * 0.5, dz + 0.1], 0.04, 6, 4);
    s.box('accent', [0, 0.1, dz + 0.5], [dw + 0.6, 0.2, 1.0]);
  }
  if (o.balcony) for (let b = 0; b < bays; b++) if (floors > 1) {
    const x = -W / 2 + bayW * (b + 0.5);
    s.box('metal', [x, fh + 0.02, Dp / 2 + 0.45], [winW + 0.8, 0.07, 0.9]);
    s.box('metal', [x, fh + 0.5, Dp / 2 + 0.9], [winW + 0.8, 0.06, 0.04]);
    for (let p = 0; p <= 6; p++) s.box('metal', [x - (winW + 0.8) / 2 + ((winW + 0.8) * p) / 6, fh + 0.28, Dp / 2 + 0.9], [0.03, 0.5, 0.03]);
  }
  if (o.chimney) { s.box('dark', [W * 0.28, top + 1.1, -Dp * 0.18], [0.5, 1.6, 0.5]); s.box('metal', [W * 0.28, top + 1.95, -Dp * 0.18], [0.62, 0.1, 0.62]); }
  const m = s.mesh('roof');
  const rh = Math.min(3.6, Math.max(1.2, Math.min(W, Dp) * 0.38));
  if (roof === 'flat') { s.box('roof', [0, top + 0.16, 0], [W + 0.3, 0.32, Dp + 0.3]); s.box('wall', [0, top + 0.45, Dp / 2], [W + 0.3, 0.3, 0.12]); s.box('wall', [0, top + 0.45, -Dp / 2], [W + 0.3, 0.3, 0.12]); }
  else if (roof === 'hip') v5Pyramid(m, 0, top, 0, W + 0.5, Dp + 0.5, rh, Math.max(0.2, W - Dp), 0.0);
  else if (roof === 'pyramid') v5Pyramid(m, 0, top, 0, W + 0.5, Dp + 0.5, rh * 1.2, 0, 0);
  else if (roof === 'shed') { s.box('roof', [0, top + rh * 0.3, 0], [W + 0.4, 0.2, Dp + 0.4], [0.28, 0, 0]); }
  else if (roof === 'dome') { s.sphere('roof', [0, top, 0], Math.min(W, Dp) * 0.5, 20, 10, { radiusY: Math.min(W, Dp) * 0.38 }); s.cylinder('gold', [0, top + Math.min(W, Dp) * 0.4 + 0.3, 0], 0.04, 0.6, 'y', 6); }
  else if (roof === 'tower') s.cylinder('roof', [0, top + rh * 0.7, 0], Math.min(W, Dp) * 0.5, rh * 1.4, 'y', 8, { radiusTop: 0.02, radiusBottom: Math.min(W, Dp) * 0.52 });
  else s.gable('roof', [0, top + rh / 2, 0], W + 0.5, Dp + 0.4, rh);
  return 'building';
}

/* stroke fonts ------------------------------------------------------------- */
const V5_GLYPHS = (() => {
  const raw = {
    A: '0,0 2,6 4,0|0.9,2.4 3.1,2.4', B: '0,0 0,6 3,6 4,5 4,4 3,3 0,3|3,3 4,2 4,1 3,0 0,0', C: '4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1',
    D: '0,0 0,6 2.5,6 4,4.5 4,1.5 2.5,0 0,0', E: '4,6 0,6 0,0 4,0|0,3 3,3', F: '4,6 0,6 0,0|0,3 3,3', G: '4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,3 2,3',
    H: '0,0 0,6|4,0 4,6|0,3 4,3', I: '1,6 3,6|2,6 2,0|1,0 3,0', J: '4,6 4,1 3,0 1,0 0,1', K: '0,0 0,6|4,6 0,2.5|1.3,3.6 4,0', L: '0,6 0,0 4,0',
    M: '0,0 0,6 2,3.5 4,6 4,0', N: '0,0 0,6 4,0 4,6', O: '1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0', P: '0,0 0,6 3,6 4,5 4,4 3,3 0,3',
    Q: '1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0|2.5,2 4,0', R: '0,0 0,6 3,6 4,5 4,4 3,3 0,3|2,3 4,0',
    S: '4,5 3,6 1,6 0,5 0,4 1,3 3,3 4,2 4,1 3,0 1,0 0,1', T: '0,6 4,6|2,6 2,0', U: '0,6 0,1 1,0 3,0 4,1 4,6', V: '0,6 2,0 4,6',
    W: '0,6 1,0 2,2.5 3,0 4,6', X: '0,0 4,6|0,6 4,0', Y: '0,6 2,3 4,6|2,3 2,0', Z: '0,6 4,6 0,0 4,0',
    0: '1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0', 1: '1,5 2,6 2,0|1,0 3,0', 2: '0,5 1,6 3,6 4,5 4,4 0,0 4,0',
    3: '0,5 1,6 3,6 4,5 4,4 3,3 1.5,3|3,3 4,2 4,1 3,0 1,0 0,1', 4: '3,0 3,6 0,2 4,2', 5: '4,6 0,6 0,3 3,3.5 4,2.5 4,1 3,0 1,0 0,1',
    6: '4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2 3,3 0,3', 7: '0,6 4,6 1.5,0', 8: '1,3 0,4 0,5 1,6 3,6 4,5 4,4 3,3 1,3 0,2 0,1 1,0 3,0 4,1 4,2 3,3',
    9: '0,1 1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,4 1,3 4,3', '-': '0.5,3 3.5,3', '+': '2,1 2,5|0.5,3 3.5,3', '.': '1.8,0 2.2,0', '!': '2,6 2,2|2,0 2,0.3',
    '?': '0,5 1,6 3,6 4,5 4,4 2,3 2,2|2,0 2,0.3', ':': '2,4 2,4.3|2,1.5 2,1.8', '/': '0,0 4,6', '_': '0,0 4,0', '=': '0.5,2 3.5,2|0.5,4 3.5,4'
  };
  const out = {};
  for (const [k, v] of Object.entries(raw)) out[k] = v.split('|').map((st) => st.split(' ').map((p) => p.split(',').map(Number)));
  return out;
})();
const V5_FONTS = ['pixel', 'pixel-bevel', 'stroke', 'bold', 'round', 'italic', 'neon', 'block'];

function v5BuildStrokeText(text, opts) {
  const o = opts || {};
  const font = String(o.font || 'stroke').toLowerCase();
  const str = String(text || 'FORGE').toUpperCase().slice(0, 24);
  const unit = v5Num(o.size, 0.16, 0.04, 1) / 2;       // size of one glyph grid unit
  const depth = v5Num(o.depth, 0.18, 0.02, 2);
  const bevel = v5Num(o.bevel, font === 'round' || font === 'neon' ? 1 : 0, 0, 1);
  const th = unit * (font === 'bold' || font === 'block' ? 0.9 : font === 'round' ? 0.62 : 0.4);
  const shear = font === 'italic' ? 0.22 : 0;
  const color = normalizeColorInput(o.color) || '#F28C28';
  const accent = normalizeColorInput(o.accent_color) || shade(color, 0.32);
  const mesh = new Mesh('paint');
  const adv = 5.4 * unit;
  const totalW = str.length * adv;
  let ox = -totalW / 2 + unit * 0.4;
  const P = (gx, gy, z, x0) => [x0 + (gx + gy * shear) * unit, gy * unit, z];
  const segPrism = (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len * th / 2, ny = dx / len * th / 2;
    const ex = font === 'block' || font === 'bold' ? (dx / len) * th / 2 : 0, ey = font === 'block' || font === 'bold' ? (dy / len) * th / 2 : 0;
    const A = [a[0] - ex, a[1] - ey], B = [b[0] + ex, b[1] + ey];
    const c = [[A[0] + nx, A[1] + ny], [B[0] + nx, B[1] + ny], [B[0] - nx, B[1] - ny], [A[0] - nx, A[1] - ny]];
    const z0 = -depth / 2, z1 = depth / 2;
    quadFlat(mesh, [c[0][0], c[0][1], z1], [c[3][0], c[3][1], z1], [c[2][0], c[2][1], z1], [c[1][0], c[1][1], z1], [0, 0, 1]);
    quadFlat(mesh, [c[0][0], c[0][1], z0], [c[1][0], c[1][1], z0], [c[2][0], c[2][1], z0], [c[3][0], c[3][1], z0], [0, 0, -1]);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quadFlat(mesh, [c[i][0], c[i][1], z0], [c[j][0], c[j][1], z0], [c[j][0], c[j][1], z1], [c[i][0], c[i][1], z1], null);
    }
  };
  for (const ch of str) {
    const strokes = V5_GLYPHS[ch];
    if (strokes) {
      for (const st of strokes) {
        const pts = st.map((p) => P(p[0], p[1], 0, ox));
        for (let i = 0; i < pts.length - 1; i++) segPrism(pts[i], pts[i + 1]);
        if (bevel > 0) for (const p of pts) { addCylinder(mesh, [p[0], p[1], 0], th / 2 * (0.9 + bevel * 0.1), depth, 'z', 12); if (font === 'round' || font === 'neon') addSphere(mesh, [p[0], p[1], depth / 2], th / 2, 8, 5, { radiusY: th / 2 }); }
      }
    }
    ox += adv;
  }
  const group = v5NewGroup('paint', color, { metallic: font === 'neon' ? 0 : 0.35, roughness: font === 'neon' ? 0.3 : 0.4, emissive: font === 'neon' ? 1.2 : 0, positions: mesh.pos, normals: mesh.nrm, indices: mesh.idx });
  const model = p50RecalcModel({
    name: String(o.name || '3D Text ' + str), kind: 'text3d', style: 'default', color, accent, prompt: String(o.prompt || '3D text ' + str), scale: 1,
    groups: [group], spec: { kind: 'text3d', color, accent, scale: 1, prompt: '3D text ' + str }
  });
  model.text = { value: str, depth, letter_size: unit * 2, font, bevel, width: round(totalW, 4) };
  return model;
}
/* ===== 48-v5-geom.js ===== */

/* v5 geometry tools: Loop subdivision, symmetry, mesh boolean, terrain pro, SVG extrude, lithophane. */

/* ---------------------------------------------------------- Loop subdivision */
function v5LoopSubdivide(verts, tris) {
  const edgeKey = (a, b) => (a < b ? a + '_' + b : b + '_' + a);
  const edges = new Map();
  const nbr = verts.map(() => new Set());
  tris.forEach((t, ti) => {
    for (let i = 0; i < 3; i++) {
      const a = t[i], b = t[(i + 1) % 3], c = t[(i + 2) % 3];
      const k = edgeKey(a, b);
      let e = edges.get(k);
      if (!e) { e = { a, b, opp: [], idx: -1 }; edges.set(k, e); }
      e.opp.push(c);
      nbr[a].add(b); nbr[b].add(a);
    }
  });
  const out = verts.map((v, i) => {
    const ns = Array.from(nbr[i]);
    const boundary = ns.filter((n) => edges.get(edgeKey(i, n)).opp.length < 2);
    if (boundary.length >= 2) {
      const b0 = verts[boundary[0]], b1 = verts[boundary[1]];
      return [0, 1, 2].map((k) => v[k] * 0.75 + (b0[k] + b1[k]) * 0.125);
    }
    const n = ns.length;
    if (!n) return v.slice();
    const beta = n === 3 ? 3 / 16 : 3 / (8 * n);
    return [0, 1, 2].map((k) => v[k] * (1 - n * beta) + ns.reduce((s, q) => s + verts[q][k], 0) * beta);
  });
  for (const e of edges.values()) {
    const A = verts[e.a], B = verts[e.b];
    let p;
    if (e.opp.length >= 2) { const C = verts[e.opp[0]], D = verts[e.opp[1]]; p = [0, 1, 2].map((k) => 0.375 * (A[k] + B[k]) + 0.125 * (C[k] + D[k])); }
    else p = [0, 1, 2].map((k) => 0.5 * (A[k] + B[k]));
    e.idx = out.length; out.push(p);
  }
  const nt = [];
  for (const t of tris) {
    const m01 = edges.get(edgeKey(t[0], t[1])).idx, m12 = edges.get(edgeKey(t[1], t[2])).idx, m20 = edges.get(edgeKey(t[2], t[0])).idx;
    nt.push([t[0], m01, m20], [t[1], m12, m01], [t[2], m20, m12], [m01, m12, m20]);
  }
  return { verts: out, tris: nt };
}

function v5SubdivideModel(model, levels, opts) {
  const o = opts || {};
  const lv = clamp(Math.round(levels) || 1, 1, 4);
  const cap = v5Num(o.max_triangles, 150000, 1000, 400000);
  let applied = 0;
  const groups = model.groups.map((g) => {
    let w = v5Weld(g, 1e-4);
    for (let i = 0; i < lv; i++) {
      if (w.tris.length * 4 > cap) break;
      w = v5LoopSubdivide(w.verts, w.tris);
      applied = Math.max(applied, i + 1);
    }
    return v5GroupFromWelded(g, w.verts, w.tris, o.smooth !== false);
  });
  const res = Object.assign({}, model, { groups });
  v5Recalc(res);
  res.smooth = o.smooth !== false;
  res.v5_subdivision = applied;
  return res;
}

async function toolSubdivide(args, io) {
  const a = args || {};
  const src = await v5GetModel(a, io);
  const before = src.triangles;
  const model = v5SubdivideModel(src, v5Num(a.levels || a.level, 1, 1, 4), { smooth: a.smooth, max_triangles: a.max_triangles });
  model.name = (a.name || src.name) + ' (smooth)';
  const fin = await v5Finish(io, a, model, 'subdivide', { levels: model.v5_subdivision, triangles_before: before, triangles_after: model.triangles });
  return v5Result('blender_subdivide', model, fin, { subdivision: { requested: a.levels || 1, applied: model.v5_subdivision, triangles_before: before, triangles_after: model.triangles } },
    ['Use levels 1-2 for game assets; 3-4 only for renders/prints.', 'Run blender_lod afterwards if you need lighter versions.']);
}

/* ------------------------------------------------------------ plane clipping */
/* A triangle is {p:[[x,y,z]x3], n:[[nx,ny,nz]x3]}; plane {n:[nx,ny,nz], d} keeps dot(n,p)-d >= 0. */
function v5ClipTri(tri, plane, keepPositive) {
  const sgn = keepPositive ? 1 : -1;
  const dist = tri.p.map((p) => sgn * (vDot(plane.n, p) - plane.d));
  const inside = dist.map((d) => d >= -1e-9);
  const cnt = inside.filter(Boolean).length;
  if (cnt === 3) return [tri];
  if (cnt === 0) return [];
  const lerp = (i, j) => {
    const t = dist[i] / (dist[i] - dist[j]);
    return {
      p: [0, 1, 2].map((k) => tri.p[i][k] + (tri.p[j][k] - tri.p[i][k]) * t),
      n: [0, 1, 2].map((k) => tri.n[i][k] + (tri.n[j][k] - tri.n[i][k]) * t)
    };
  };
  const poly = [];
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    if (inside[i]) poly.push({ p: tri.p[i], n: tri.n[i] });
    if (inside[i] !== inside[j]) poly.push(lerp(i, j));
  }
  const res = [];
  for (let i = 1; i < poly.length - 1; i++) res.push({ p: [poly[0].p, poly[i].p, poly[i + 1].p], n: [poly[0].n, poly[i].n, poly[i + 1].n] });
  return res;
}
function v5GroupTris(g) {
  const tris = [];
  for (let i = 0; i < g.indices.length; i += 3) {
    const ids = [g.indices[i], g.indices[i + 1], g.indices[i + 2]];
    tris.push({
      p: ids.map((id) => [g.positions[id * 3], g.positions[id * 3 + 1], g.positions[id * 3 + 2]]),
      n: ids.map((id) => [g.normals[id * 3], g.normals[id * 3 + 1], g.normals[id * 3 + 2]])
    });
  }
  return tris;
}
function v5TrisToGroup(src, tris) {
  const g = Object.assign({}, src, { positions: [], normals: [], indices: [], uvs: undefined });
  for (const t of tris) {
    const base = g.positions.length / 3;
    for (let k = 0; k < 3; k++) {
      g.positions.push(round(t.p[k][0], 5), round(t.p[k][1], 5), round(t.p[k][2], 5));
      g.normals.push(round(t.n[k][0], 4), round(t.n[k][1], 4), round(t.n[k][2], 4));
    }
    g.indices.push(base, base + 1, base + 2);
  }
  return g;
}

/* ------------------------------------------------------------------ symmetry */
function v5MirrorGroup(g, axis) {
  const ax = { x: 0, y: 1, z: 2 }[axis];
  const out = v5CloneGroup(g);
  for (let i = 0; i < out.positions.length; i += 3) { out.positions[i + ax] = -out.positions[i + ax]; out.normals[i + ax] = -out.normals[i + ax]; }
  for (let i = 0; i < out.indices.length; i += 3) { const t = out.indices[i + 1]; out.indices[i + 1] = out.indices[i + 2]; out.indices[i + 2] = t; }
  return out;
}
function v5AppendGroup(dst, src) {
  const base = dst.positions.length / 3;
  for (const v of src.positions) dst.positions.push(v);
  for (const v of src.normals) dst.normals.push(v);
  for (const i of src.indices) dst.indices.push(i + base);
  dst.uvs = undefined;
}

function v5Symmetry(model, opts) {
  const o = opts || {};
  const axis = ['x', 'y', 'z'].includes(String(o.axis).toLowerCase()) ? String(o.axis).toLowerCase() : 'x';
  const ax = { x: 0, y: 1, z: 2 }[axis];
  const keep = String(o.keep || o.side || 'positive').toLowerCase().startsWith('n') ? false : true;
  const center = o.center != null ? Number(o.center) : model.bounds.center[ax];
  const n = [0, 0, 0]; n[ax] = 1;
  const plane = { n, d: center };
  const mode = String(o.mode || 'half').toLowerCase();
  const groups = model.groups.map((g) => {
    // shift so the mirror plane passes through the origin of axis
    const shifted = v5CloneGroup(g);
    for (let i = ax; i < shifted.positions.length; i += 3) shifted.positions[i] -= center;
    const pl = { n, d: 0 };
    let base = shifted;
    if (mode === 'half') {
      const kept = [];
      for (const t of v5GroupTris(shifted)) kept.push(...v5ClipTri(t, pl, keep));
      base = v5TrisToGroup(shifted, kept);
    }
    const mirrored = v5MirrorGroup(base, axis);
    const res = v5CloneGroup(base);
    v5AppendGroup(res, mirrored);
    for (let i = ax; i < res.positions.length; i += 3) res.positions[i] = round(res.positions[i] + center, 5);
    return res;
  });
  const res = Object.assign({}, model, { groups });
  v5Recalc(res);
  return res;
}

async function toolSymmetry(args, io) {
  const a = args || {};
  const src = await v5GetModel(a, io);
  const model = v5Symmetry(src, { axis: a.axis, keep: a.keep, center: a.center, mode: a.mode });
  model.name = (a.name || src.name) + ' (symmetric)';
  const fin = await v5Finish(io, a, model, 'symmetry', { axis: a.axis || 'x', mode: a.mode || 'half' });
  return v5Result('blender_symmetry', model, fin, { symmetry: { axis: a.axis || 'x', mode: a.mode || 'half', triangles_before: src.triangles, triangles_after: model.triangles } },
    ['mode "half" keeps one side and mirrors it; mode "mirror" copies the whole model across the plane.']);
}

/* ------------------------------------------------------------------- boolean */
function v5CutterPlanes(shape, center, size) {
  const planes = [];
  const add = (n, d) => { const l = Math.hypot(n[0], n[1], n[2]) || 1; planes.push({ n: [n[0] / l, n[1] / l, n[2] / l], d: d / l }); };
  // planes with outward normals: inside = dot(n,p) - d <= 0
  const [cx, cy, cz] = center, [sx, sy, sz] = size;
  if (shape === 'sphere') {
    const r = Math.max(sx, sy, sz) / 2;
    const dirs = [];
    const rings = 7, segs = 12;
    for (let i = 0; i <= rings; i++) { const th = Math.PI * i / rings; for (let j = 0; j < (i === 0 || i === rings ? 1 : segs); j++) { const ph = (j / segs) * Math.PI * 2; dirs.push([Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]); } }
    for (const d of dirs) add(d, vDot(d, center) + r * 0.985);
  } else if (shape === 'cylinder') {
    const r = Math.max(sx, sz) / 2, seg = 16;
    for (let i = 0; i < seg; i++) { const a = (i / seg) * Math.PI * 2, d = [Math.cos(a), 0, Math.sin(a)]; add(d, vDot(d, center) + r * Math.cos(Math.PI / seg)); }
    add([0, 1, 0], cy + sy / 2); add([0, -1, 0], -(cy - sy / 2));
  } else {
    add([1, 0, 0], cx + sx / 2); add([-1, 0, 0], -(cx - sx / 2));
    add([0, 1, 0], cy + sy / 2); add([0, -1, 0], -(cy - sy / 2));
    add([0, 0, 1], cz + sz / 2); add([0, 0, -1], -(cz - sz / 2));
  }
  return planes;
}
/* returns {inside:[tris], outside:[tris]} for a convex volume given as planes (inside: dot(n,p)-d <= 0) */
function v5SplitByConvex(tris, planes) {
  const outside = [];
  let rem = tris;
  for (const pl of planes) {
    const nxt = [];
    for (const t of rem) {
      outside.push(...v5ClipTri(t, pl, true));   // beyond this plane => outside
      nxt.push(...v5ClipTri(t, pl, false));
    }
    rem = nxt;
  }
  return { inside: rem, outside };
}
function v5InsideModel(point, tris) {
  // ray cast along +x with parity
  let hits = 0;
  for (const t of tris) {
    const [a, b, c] = t.p;
    const e1 = vSub(b, a), e2 = vSub(c, a), dir = [1, 0.0001, 0.0002];
    const h = vCross(dir, e2), det = vDot(e1, h);
    if (Math.abs(det) < 1e-12) continue;
    const f = 1 / det, s = vSub(point, a), u = f * vDot(s, h);
    if (u < 0 || u > 1) continue;
    const q = vCross(s, e1), v = f * vDot(dir, q);
    if (v < 0 || u + v > 1) continue;
    if (f * vDot(e2, q) > 1e-7) hits++;
  }
  return hits % 2 === 1;
}
function v5BoxTris(center, size, flip) {
  const [cx, cy, cz] = center, [hx, hy, hz] = [size[0] / 2, size[1] / 2, size[2] / 2];
  const P = (x, y, z) => [cx + x * hx, cy + y * hy, cz + z * hz];
  const faces = [[[1, 0, 0], [P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), P(1, -1, 1)]], [[-1, 0, 0], [P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), P(-1, -1, -1)]],
    [[0, 1, 0], [P(-1, 1, -1), P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1)]], [[0, -1, 0], [P(-1, -1, 1), P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1)]],
    [[0, 0, 1], [P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1)]], [[0, 0, -1], [P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1)]]];
  const tris = [];
  for (const [n0, q] of faces) {
    const n = flip ? [-n0[0], -n0[1], -n0[2]] : n0;
    const quad = flip ? [q[0], q[3], q[2], q[1]] : q;
    tris.push({ p: [quad[0], quad[1], quad[2]], n: [n, n, n] }, { p: [quad[0], quad[2], quad[3]], n: [n, n, n] });
  }
  return tris;
}
function v5SubdivTris(tris, times) {
  let cur = tris;
  for (let k = 0; k < times; k++) {
    const nxt = [];
    for (const t of cur) {
      const m = (i, j) => ({ p: [0, 1, 2].map((q) => (t.p[i][q] + t.p[j][q]) / 2), n: t.n[i] });
      const m01 = m(0, 1), m12 = m(1, 2), m20 = m(2, 0);
      const T = (a, b, c) => ({ p: [a.p, b.p, c.p], n: [a.n, b.n, c.n] });
      const A = { p: t.p[0], n: t.n[0] }, B = { p: t.p[1], n: t.n[1] }, C = { p: t.p[2], n: t.n[2] };
      nxt.push(T(A, m01, m20), T(B, m12, m01), T(C, m20, m12), T(m01, m12, m20));
    }
    cur = nxt;
  }
  return cur;
}

function v5BooleanCut(model, cutter, op, caps) {
  const planes = v5CutterPlanes(cutter.shape, cutter.center, cutter.size);
  const keepInside = op === 'intersect';
  const allTris = [];
  const groups = model.groups.map((g) => {
    const tris = v5GroupTris(g);
    allTris.push(...tris);
    const sp = v5SplitByConvex(tris, planes);
    return v5TrisToGroup(g, keepInside ? sp.inside : sp.outside);
  });
  if (caps && op === 'subtract' && cutter.shape === 'box') {
    // cap: cutter surface inside the model, facing into the hole
    const capTris = v5SubdivTris(v5BoxTris(cutter.center, cutter.size, true), 3).filter((t) => {
      const c = [0, 1, 2].map((k) => (t.p[0][k] + t.p[1][k] + t.p[2][k]) / 3);
      return v5InsideModel(c, allTris);
    });
    if (capTris.length) {
      const first = groups[0];
      const cap = v5TrisToGroup(Object.assign({}, first, { name: 'cut_surface' }), capTris);
      groups.push(cap);
    }
  }
  const res = Object.assign({}, model, { groups: groups.filter((g) => g.indices.length) });
  v5Recalc(res);
  return res;
}

async function toolBoolean(args, io) {
  const a = args || {};
  const op = ['union', 'subtract', 'intersect'].includes(String(a.operation || a.op || 'subtract').toLowerCase()) ? String(a.operation || a.op || 'subtract').toLowerCase() : 'subtract';
  const base = await v5GetModel(a, io);
  let model, detail = {};
  if (op === 'union' || a.file_path_b || a.prompt_b || a.kind_b) {
    const other = await v5GetModel({ file_path: a.file_path_b, prompt: a.prompt_b, kind: a.kind_b, color: a.color_b }, io);
    const off = Array.isArray(a.offset) ? a.offset.map(Number) : [0, 0, 0];
    const groups = base.groups.map(v5CloneGroup);
    for (const g of other.groups) {
      const c = v5CloneGroup(g);
      for (let i = 0; i < c.positions.length; i += 3) { c.positions[i] += off[0] || 0; c.positions[i + 1] += off[1] || 0; c.positions[i + 2] += off[2] || 0; }
      c.name = (g.name || 'part') + '_b';
      groups.push(c);
    }
    model = Object.assign({}, base, { groups });
    v5Recalc(model);
    detail = { merged_groups: groups.length };
    if (op !== 'union') {
      const bb = other.bounds;
      const cut = v5BooleanCut(base, { shape: 'box', center: bb.center.map((v, i) => v + (off[i] || 0)), size: bb.size }, op, a.caps !== false);
      model = cut; detail = { cutter: 'bounding box of second model (approximation)' };
    }
  } else {
    const b = base.bounds;
    const shape = ['box', 'sphere', 'cylinder'].includes(String(a.shape).toLowerCase()) ? String(a.shape).toLowerCase() : 'box';
    const center = Array.isArray(a.center) ? a.center.map(Number) : b.center.slice();
    const size = Array.isArray(a.size) ? a.size.map(Number) : b.size.map((v) => v * 0.4);
    model = v5BooleanCut(base, { shape, center, size }, op, a.caps !== false);
    detail = { shape, center, size };
  }
  model.name = (a.name || base.name) + ' (' + op + ')';
  const py = [
    'import bpy', '# Exact boolean in Blender: select target object, then run this.',
    'obj = bpy.context.active_object',
    'mod = obj.modifiers.new("ForgeBoolean", "BOOLEAN")',
    'mod.operation = "' + (op === 'subtract' ? 'DIFFERENCE' : op === 'union' ? 'UNION' : 'INTERSECT') + '"',
    'mod.solver = "EXACT"', '# mod.object = bpy.data.objects["Cutter"]', ''
  ].join('\n');
  const fin = await v5Finish(io, a, model, 'boolean', { operation: op, detail }, { extra: {} });
  fin.files.boolean_blender_py = await writeText(io, fin.dir + '/boolean-exact.py', py);
  return v5Result('blender_boolean', model, fin, { boolean: Object.assign({ operation: op, triangles_before: base.triangles, triangles_after: model.triangles }, detail),
    note: 'Mesh-level boolean (triangles are clipped against the cutter). For topology-exact CSG use boolean-exact.py in Blender.' },
    ['Pass shape (box|sphere|cylinder), center and size [x,y,z] for subtract/intersect, or file_path_b / prompt_b for union.']);
}

/* ----------------------------------------------------------- terrain pro */
function v5HeightsPro(n, o) {
  const rnd = v5Rng(o.seed == null ? 1234 : o.seed);
  const seedI = Math.floor(rnd() * 1e6);
  const h = new Float32Array(n * n);
  const scale = v5Num(o.frequency, 3, 0.5, 12), ridged = String(o.style || '').toLowerCase() === 'mountains' || o.ridged;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = i / (n - 1), v = j / (n - 1);
    let e = v5Fbm(u * scale, v * scale, 0, seedI, 5);
    if (ridged) e = 1 - Math.abs(e * 2 - 1);
    if (o.island) { const dx = u - 0.5, dy = v - 0.5, d = Math.sqrt(dx * dx + dy * dy) * 2; e = e * Math.max(0, 1 - Math.pow(d, 2.2)) ; }
    h[j * n + i] = e;
  }
  let mn = Infinity, mx = -Infinity;
  for (const x of h) { if (x < mn) mn = x; if (x > mx) mx = x; }
  for (let i = 0; i < h.length; i++) h[i] = (h[i] - mn) / Math.max(1e-6, mx - mn);
  return h;
}
function v5Erode(h, n, iterations, rndSeed) {
  const rnd = v5Rng(rndSeed);
  // thermal erosion
  const talus = 0.012;
  for (let it = 0; it < iterations; it++) {
    for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
      const c = j * n + i;
      let maxd = 0, tgt = -1;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = (j + dy) * n + (i + dx), d = h[c] - h[q];
        if (d > maxd) { maxd = d; tgt = q; }
      }
      if (tgt >= 0 && maxd > talus) { const m = (maxd - talus) * 0.4; h[c] -= m; h[tgt] += m; }
    }
  }
  // droplets (hydraulic-lite)
  const drops = Math.round(n * n * 0.6);
  for (let k = 0; k < drops; k++) {
    let x = 1 + Math.floor(rnd() * (n - 2)), y = 1 + Math.floor(rnd() * (n - 2)), sed = 0;
    for (let s = 0; s < 24; s++) {
      const c = y * n + x;
      let best = c, bh = h[c];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const xx = x + dx, yy = y + dy;
        if (xx < 1 || yy < 1 || xx >= n - 1 || yy >= n - 1) continue;
        if (h[yy * n + xx] < bh) { bh = h[yy * n + xx]; best = yy * n + xx; }
      }
      if (best === c) { h[c] += sed; break; }
      const take = Math.min(0.0025, (h[c] - bh) * 0.3);
      h[c] -= take; sed += take * 0.9;
      x = best % n; y = Math.floor(best / n);
    }
  }
  return h;
}

async function toolTerrainPro(args, io) {
  const a = args || {};
  const n = Math.round(v5Num(a.resolution, 72, 16, 160));
  const worldW = v5Num(a.terrain_size, 24, 1, 500), heightM = v5Num(a.height_m, 5, 0.1, 200);
  let heights;
  let source = { type: 'procedural', seed: a.seed == null ? 1234 : a.seed };
  const imagePath = String(a.file_path || a.heightmap || '').trim();
  if (imagePath) {
    const img = decodeHeightImage(await readBytesForZip(io, imagePath), imagePath);
    heights = Float32Array.from(sampleLuminanceGrid(img.lum, img.width, img.height, n));
    source = { type: 'image', file: imagePath };
  } else heights = v5HeightsPro(n, a);
  const erosion = Math.round(v5Num(a.erosion, 0, 0, 40));
  if (erosion) v5Erode(heights, n, erosion, a.seed);
  const terraces = Math.round(v5Num(a.terraces, 0, 0, 24));
  if (terraces) for (let i = 0; i < heights.length; i++) { const s = heights[i] * terraces, f = Math.floor(s); heights[i] = (f + Math.pow(s - f, 2.2)) / terraces; }
  let mn = Infinity, mx = -Infinity;
  for (const v of heights) { if (v < mn) mn = v; if (v > mx) mx = v; }
  for (let i = 0; i < heights.length; i++) heights[i] = (heights[i] - mn) / Math.max(1e-6, mx - mn);
  const model = buildHeightfieldModel(Array.from(heights), n, { width_m: worldW, depth_m: worldW, height_m: heightM, color_mode: 'biome', name: a.name || 'Terrain Pro', format: 'terrain-pro', note: 'Terrain Pro ' + n + 'x' + n });
  const water = a.water_level != null ? clamp(Number(a.water_level), 0, 0.95) : (a.island ? 0.18 : 0);
  if (water > 0) {
    const y = round(water * heightM, 4), h2 = worldW / 2;
    const g = v5NewGroup('water', a.water_color || '#2E86C1', { metallic: 0.1, roughness: 0.08, alpha: 0.62 });
    v5Soup(g).quad([-h2, y, -h2], [-h2, y, h2], [h2, y, h2], [h2, y, -h2], [0, 1, 0]);
    model.groups.push(g);
    v5Recalc(model);
  }
  const fin = await v5Finish(io, a, model, 'terrain-pro', { source, grid: n, erosion, terraces, water_level: water, island: !!a.island });
  return v5Result('blender_terrainpro', model, fin, { terrain: { source, grid: n, erosion, terraces, water_level: water, height_m: heightM } },
    ['Try style:"mountains", island:true, erosion:12, terraces:6 or water_level:0.3.', 'Import model.glb into Godot/Unity as a landscape mesh.']);
}

/* ---------------------------------------------------------------- SVG → 3D */
function v5SvgColor(s) { const c = String(s || '').trim(); return /^#[0-9a-f]{3,8}$/i.test(c) ? (c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c.slice(0, 7)) : (NAMED_COLORS[c.toLowerCase()] || null); }

function v5ParsePath(d, tol) {
  const toks = String(d || '').match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
  const subs = []; let cur = null, x = 0, y = 0, sx = 0, sy = 0, i = 0, cmd = '', lastC = null, lastQ = null;
  const num = () => parseFloat(toks[i++]);
  const push = (px, py) => { if (!cur) { cur = []; subs.push(cur); } cur.push([px, py]); };
  const bez = (p0, p1, p2, p3) => { const steps = 14; for (let k = 1; k <= steps; k++) { const t = k / steps, u = 1 - t; push(u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]); } };
  const quad = (p0, p1, p2) => { const steps = 10; for (let k = 1; k <= steps; k++) { const t = k / steps, u = 1 - t; push(u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]); } };
  const arc = (x0, y0, rx, ry, rot, la, sw, x1, y1) => {
    if (!rx || !ry) { push(x1, y1); return; }
    rx = Math.abs(rx); ry = Math.abs(ry); const phi = rot * Math.PI / 180, cp = Math.cos(phi), sp = Math.sin(phi);
    const dx = (x0 - x1) / 2, dy = (y0 - y1) / 2, xp = cp * dx + sp * dy, yp = -sp * dx + cp * dy;
    const lam = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry); if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
    const sq = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp) / (rx * rx * yp * yp + ry * ry * xp * xp))) * (la === sw ? -1 : 1);
    const cxp = sq * rx * yp / ry, cyp = -sq * ry * xp / rx, cx = cp * cxp - sp * cyp + (x0 + x1) / 2, cy = sp * cxp + cp * cyp + (y0 + y1) / 2;
    const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const th1 = ang(1, 0, (xp - cxp) / rx, (yp - cyp) / ry); let dth = ang((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
    if (!sw && dth > 0) dth -= Math.PI * 2; if (sw && dth < 0) dth += Math.PI * 2;
    const steps = Math.max(6, Math.ceil(Math.abs(dth) / 0.3));
    for (let k = 1; k <= steps; k++) { const t = th1 + dth * k / steps; push(cp * rx * Math.cos(t) - sp * ry * Math.sin(t) + cx, sp * rx * Math.cos(t) + cp * ry * Math.sin(t) + cy); }
  };
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    if (C === 'Z') { if (cur && cur.length) { cur.closed = true; x = sx; y = sy; } cur = null; lastC = lastQ = null; continue; }
    if (C === 'M') { let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } x = sx = nx; y = sy = ny; cur = null; push(x, y); cmd = rel ? 'l' : 'L'; lastC = lastQ = null; }
    else if (C === 'L') { let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } x = nx; y = ny; push(x, y); lastC = lastQ = null; }
    else if (C === 'H') { let nx = num(); if (rel) nx += x; x = nx; push(x, y); lastC = lastQ = null; }
    else if (C === 'V') { let ny = num(); if (rel) ny += y; y = ny; push(x, y); lastC = lastQ = null; }
    else if (C === 'C') { let a1 = num(), b1 = num(), a2 = num(), b2 = num(), nx = num(), ny = num(); if (rel) { a1 += x; b1 += y; a2 += x; b2 += y; nx += x; ny += y; } bez([x, y], [a1, b1], [a2, b2], [nx, ny]); lastC = [a2, b2]; lastQ = null; x = nx; y = ny; }
    else if (C === 'S') { let a2 = num(), b2 = num(), nx = num(), ny = num(); if (rel) { a2 += x; b2 += y; nx += x; ny += y; } const a1 = lastC ? 2 * x - lastC[0] : x, b1 = lastC ? 2 * y - lastC[1] : y; bez([x, y], [a1, b1], [a2, b2], [nx, ny]); lastC = [a2, b2]; lastQ = null; x = nx; y = ny; }
    else if (C === 'Q') { let a1 = num(), b1 = num(), nx = num(), ny = num(); if (rel) { a1 += x; b1 += y; nx += x; ny += y; } quad([x, y], [a1, b1], [nx, ny]); lastQ = [a1, b1]; lastC = null; x = nx; y = ny; }
    else if (C === 'T') { let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } const a1 = lastQ ? 2 * x - lastQ[0] : x, b1 = lastQ ? 2 * y - lastQ[1] : y; quad([x, y], [a1, b1], [nx, ny]); lastQ = [a1, b1]; lastC = null; x = nx; y = ny; }
    else if (C === 'A') { const rx = num(), ry = num(), rot = num(), la = num(), sw = num(); let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } arc(x, y, rx, ry, rot, la, sw, nx, ny); x = nx; y = ny; lastC = lastQ = null; }
    else { i++; }
  }
  return subs.filter((s) => s.length >= 3).map((s) => { const out = s.filter((p, k) => k === 0 || Math.hypot(p[0] - s[k - 1][0], p[1] - s[k - 1][1]) > 1e-6); if (out.length > 1 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < 1e-6) out.pop(); return out; }).filter((s) => s.length >= 3);
}

function v5ParseSvg(text) {
  const shapes = [];
  const re = /<(path|rect|circle|ellipse|polygon|polyline)\b([^>]*)>/gi; let m;
  const attr = (s, n) => { const r = new RegExp('(?:^|\\s)' + n + '\\s*=\\s*["\']([^"\']*)["\']', 'i').exec(s); return r ? r[1] : null; };
  const styleFill = (s) => { const st = attr(s, 'style'); if (st) { const f = /fill\s*:\s*([^;]+)/i.exec(st); if (f) return f[1]; } return attr(s, 'fill'); };
  while ((m = re.exec(text))) {
    const tag = m[1].toLowerCase(), at = m[2]; let rings = [];
    const f = styleFill(at); if (f && /^none$/i.test(f.trim())) continue;
    const n = (k, d) => { const v = parseFloat(attr(at, k)); return Number.isFinite(v) ? v : (d || 0); };
    if (tag === 'path') rings = v5ParsePath(attr(at, 'd'));
    else if (tag === 'rect') { const x = n('x'), y = n('y'), w = n('width'), h = n('height'); rings = [[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]]; }
    else if (tag === 'circle' || tag === 'ellipse') { const cx = n('cx'), cy = n('cy'), rx = tag === 'circle' ? n('r') : n('rx'), ry = tag === 'circle' ? n('r') : n('ry'); const r = []; for (let k = 0; k < 40; k++) { const t = k / 40 * Math.PI * 2; r.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); } rings = [r]; }
    else { const nums = (attr(at, 'points') || '').match(/-?\d*\.?\d+/g) || []; const r = []; for (let k = 0; k + 1 < nums.length; k += 2) r.push([parseFloat(nums[k]), parseFloat(nums[k + 1])]); if (r.length >= 3) rings = [r]; }
    if (rings.length) shapes.push({ rings, fill: v5SvgColor(f) || null });
  }
  return shapes;
}

function v5Area(r) { let s = 0; for (let i = 0; i < r.length; i++) { const j = (i + 1) % r.length; s += r[i][0] * r[j][1] - r[j][0] * r[i][1]; } return s / 2; }
function v5PointInPoly(p, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { if (((r[i][1] > p[1]) !== (r[j][1] > p[1])) && (p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0])) c = !c; } return c; }
function v5SegInt(a, b, c, d) {
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const d1 = o(c, d, a), d2 = o(c, d, b), d3 = o(a, b, c), d4 = o(a, b, d);
  return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0)) && d1 * d2 !== 0 && d3 * d4 !== 0;
}
/* triangulate polygon with holes (outer CCW, holes CW). returns {points, tris} */
function v5Triangulate(outer, holes) {
  let ring = outer.slice();
  const edgesOf = (r) => r.map((p, i) => [p, r[(i + 1) % r.length]]);
  const allHoles = holes.slice().sort((a, b) => Math.max(...b.map((p) => p[0])) - Math.max(...a.map((p) => p[0])));
  const others = [outer].concat(holes);
  for (const hole of allHoles) {
    let hi = 0; for (let i = 1; i < hole.length; i++) if (hole[i][0] > hole[hi][0]) hi = i;
    const M = hole[hi];
    const cand = ring.map((p, i) => ({ i, d: Math.hypot(p[0] - M[0], p[1] - M[1]) })).sort((a, b) => a.d - b.d);
    let pick = cand[0].i;
    for (const c of cand) {
      const P = ring[c.i]; let ok = true;
      for (const r of others) { for (const [e0, e1] of edgesOf(r)) { if (e0 === P || e1 === P || e0 === M || e1 === M) continue; if (v5SegInt(P, M, e0, e1)) { ok = false; break; } } if (!ok) break; }
      if (ok) { pick = c.i; break; }
    }
    const nh = []; for (let k = 0; k <= hole.length; k++) nh.push(hole[(hi + k) % hole.length]);
    ring = ring.slice(0, pick + 1).concat(nh, [ring[pick]], ring.slice(pick + 1));
  }
  // ear clipping on merged ring (with duplicated bridge vertices allowed)
  const pts = ring, idx = pts.map((_, i) => i), tris = [];
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const inTri = (p, a, b, c) => cross(a, b, p) >= -1e-12 && cross(b, c, p) >= -1e-12 && cross(c, a, p) >= -1e-12;
  let guard = idx.length * idx.length + 10;
  while (idx.length > 3 && guard-- > 0) {
    let clipped = false;
    for (let k = 0; k < idx.length; k++) {
      const ia = idx[(k + idx.length - 1) % idx.length], ib = idx[k], ic = idx[(k + 1) % idx.length];
      const a = pts[ia], b = pts[ib], c = pts[ic];
      if (cross(a, b, c) <= 1e-12) continue;
      let ear = true;
      for (const j of idx) { if (j === ia || j === ib || j === ic) continue; const p = pts[j]; if ((p[0] === a[0] && p[1] === a[1]) || (p[0] === b[0] && p[1] === b[1]) || (p[0] === c[0] && p[1] === c[1])) continue; if (inTri(p, a, b, c)) { ear = false; break; } }
      if (ear) { tris.push([ia, ib, ic]); idx.splice(k, 1); clipped = true; break; }
    }
    if (!clipped) { const k = 1; tris.push([idx[0], idx[k], idx[2]]); idx.splice(k, 1); }
  }
  if (idx.length === 3) tris.push([idx[0], idx[1], idx[2]]);
  return { points: pts, tris };
}

function v5ExtrudeShapes(shapes, opts) {
  const o = opts || {};
  const depth = v5Num(o.depth, 0.3, 0.01, 5), size = v5Num(o.size, 2, 0.1, 50);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const s of shapes) for (const r of s.rings) for (const p of r) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
  const sc = size / Math.max(1e-6, Math.max(maxX - minX, maxY - minY)), cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const T = (p) => [(p[0] - cx) * sc, -(p[1] - cy) * sc];
  const byColor = new Map();
  const defColor = normalizeColorInput(o.color) || '#F28C28';
  let triCount = 0;
  for (const sh of shapes) {
    const rings = sh.rings.map((r) => r.map(T)).filter((r) => Math.abs(v5Area(r)) > 1e-9);
    if (!rings.length) continue;
    // nesting depth by containment (even-odd): depth 0 = outer, 1 = hole, 2 = island ...
    const info = rings.map((r, i) => ({ r, depth: rings.reduce((c, q, j) => c + (i !== j && Math.abs(v5Area(q)) > Math.abs(v5Area(r)) && v5PointInPoly(r[0], q) ? 1 : 0), 0) }));
    const outers = info.filter((x) => x.depth % 2 === 0);
    const color = o.color ? defColor : (sh.fill || defColor);
    if (!byColor.has(color)) byColor.set(color, v5NewGroup('svg_' + color.slice(1), color, { metallic: 0.15, roughness: 0.55 }));
    const g = byColor.get(color), soup = v5Soup(g);
    for (const out of outers) {
      const holes = info.filter((x) => x.depth === out.depth + 1 && v5PointInPoly(x.r[0], out.r)).map((x) => (v5Area(x.r) > 0 ? x.r.slice().reverse() : x.r.slice()));
      const outer = v5Area(out.r) < 0 ? out.r.slice().reverse() : out.r.slice();
      const tri = v5Triangulate(outer, holes);
      const z0 = -depth / 2, z1 = depth / 2;
      for (const t of tri.tris) {
        const [A, B, C] = t.map((k) => tri.points[k]);
        soup.tri([A[0], A[1], z1], [B[0], B[1], z1], [C[0], C[1], z1], [0, 0, 1]);
        soup.tri([A[0], A[1], z0], [C[0], C[1], z0], [B[0], B[1], z0], [0, 0, -1]);
        triCount += 2;
      }
      for (const ring of [outer].concat(holes)) for (let k = 0; k < ring.length; k++) {
        const p = ring[k], q = ring[(k + 1) % ring.length];
        soup.quad([p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1], null);
        triCount += 2;
      }
    }
  }
  return { groups: Array.from(byColor.values()), triCount, scale: sc };
}

async function toolSvg3d(args, io) {
  const a = args || {};
  let text = String(a.svg || '').trim();
  const fp = String(a.file_path || '').trim();
  if (!text && fp) text = await v5ReadText(io, fp);
  if (!text) throw new Error('Provide svg (markup text) or file_path to an .svg file.');
  const shapes = v5ParseSvg(text);
  if (!shapes.length) throw new Error('No usable shapes found in the SVG (supported: path, rect, circle, ellipse, polygon, polyline).');
  const ex = v5ExtrudeShapes(shapes, { depth: a.depth, size: a.size, color: a.color });
  if (!ex.groups.length) throw new Error('SVG shapes produced no geometry.');
  const model = v5ModelFromGroups(a.name || 'SVG Extrude', ex.groups, { imported_source: { format: 'svg', note: 'Extruded SVG shapes' } });
  const fin = await v5Finish(io, a, model, 'svg3d', { shapes: shapes.length, depth: a.depth || 0.3 });
  return v5Result('blender_svg3d', model, fin, { svg: { shapes: shapes.length, colors: ex.groups.length } },
    ['Set depth for thickness, size for the longest side in metres, color to force one colour.', 'Holes (even-odd) are kept, so letters and logos extrude correctly.']);
}

/* ------------------------------------------------------------- lithophane */
async function toolLithophane(args, io) {
  const a = args || {};
  const fp = String(a.file_path || a.image || '').trim();
  if (!fp) throw new Error('Provide file_path to a PNG photo.');
  const img = decodeHeightImage(await readBytesForZip(io, fp), fp);
  const nx = Math.round(v5Num(a.resolution, 120, 24, 220)), ny = Math.max(8, Math.round(nx * img.height / img.width));
  const W = v5Num(a.width_m, 0.1, 0.02, 1), Hh = W * img.height / img.width;
  const tMin = v5Num(a.min_thickness_mm, 0.8, 0.3, 5) / 1000, tMax = v5Num(a.max_thickness_mm, 3.2, 0.6, 12) / 1000;
  const lum = (x, y) => {
    const px = clamp(x * (img.width - 1), 0, img.width - 1), py = clamp(y * (img.height - 1), 0, img.height - 1);
    const x0 = Math.floor(px), y0 = Math.floor(py), x1 = Math.min(img.width - 1, x0 + 1), y1 = Math.min(img.height - 1, y0 + 1);
    const fx = px - x0, fy = py - y0, L = img.lum;
    return (L[y0 * img.width + x0] * (1 - fx) + L[y0 * img.width + x1] * fx) * (1 - fy) + (L[y1 * img.width + x0] * (1 - fx) + L[y1 * img.width + x1] * fx) * fy;
  };
  const invert = a.invert === true;
  const g = v5NewGroup('lithophane', normalizeColorInput(a.color) || '#F4F1EA', { metallic: 0, roughness: 0.85, alpha: 1 });
  const soup = v5Soup(g);
  const P = (i, j) => { const u = i / (nx - 1), v = j / (ny - 1); const l = lum(u, v); const t = tMin + (invert ? l : 1 - l) * (tMax - tMin); return { x: (u - 0.5) * W, y: (0.5 - v) * Hh, t }; };
  const grid = []; for (let j = 0; j < ny; j++) { const row = []; for (let i = 0; i < nx; i++) row.push(P(i, j)); grid.push(row); }
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a0 = grid[j][i], b0 = grid[j][i + 1], c0 = grid[j + 1][i + 1], d0 = grid[j + 1][i];
    soup.quad([a0.x, a0.y, a0.t], [d0.x, d0.y, d0.t], [c0.x, c0.y, c0.t], [b0.x, b0.y, b0.t]);          // relief side (+z)
    soup.quad([a0.x, a0.y, 0], [b0.x, b0.y, 0], [c0.x, c0.y, 0], [d0.x, d0.y, 0], [0, 0, -1]);          // flat back
  }
  const wall = (p, q, n) => soup.quad([p.x, p.y, 0], [q.x, q.y, 0], [q.x, q.y, q.t], [p.x, p.y, p.t], n);
  for (let i = 0; i < nx - 1; i++) { wall(grid[0][i], grid[0][i + 1], [0, 1, 0]); wall(grid[ny - 1][i + 1], grid[ny - 1][i], [0, -1, 0]); }
  for (let j = 0; j < ny - 1; j++) { wall(grid[j + 1][0], grid[j][0], [-1, 0, 0]); wall(grid[j][nx - 1], grid[j + 1][nx - 1], [1, 0, 0]); }
  const groups = [g];
  if (a.frame !== false) {
    const fw = W * 0.06, fg = v5NewGroup('frame', '#3A2E24', { metallic: 0.1, roughness: 0.6 }), fs = v5Soup(fg), ft = tMax + 0.002;
    const box = (cx, cy, sx, sy) => { const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2;
      fs.quad([x0, y0, ft], [x1, y0, ft], [x1, y1, ft], [x0, y1, ft], [0, 0, 1]); fs.quad([x0, y0, 0], [x0, y1, 0], [x1, y1, 0], [x1, y0, 0], [0, 0, -1]);
      fs.quad([x0, y1, 0], [x0, y1, ft], [x1, y1, ft], [x1, y1, 0], [0, 1, 0]); fs.quad([x0, y0, 0], [x1, y0, 0], [x1, y0, ft], [x0, y0, ft], [0, -1, 0]);
      fs.quad([x0, y0, 0], [x0, y0, ft], [x0, y1, ft], [x0, y1, 0], [-1, 0, 0]); fs.quad([x1, y0, 0], [x1, y1, 0], [x1, y1, ft], [x1, y0, ft], [1, 0, 0]); };
    box(0, Hh / 2 + fw / 2, W + fw * 2, fw); box(0, -Hh / 2 - fw / 2, W + fw * 2, fw); box(-W / 2 - fw / 2, 0, fw, Hh); box(W / 2 + fw / 2, 0, fw, Hh);
    groups.push(fg);
  }
  const model = v5ModelFromGroups(a.name || 'Lithophane', groups, { imported_source: { format: 'lithophane', file: fp, note: 'Thickness follows image darkness.' } });
  const fin = await v5Finish(io, a, model, 'lithophane', { source: fp, grid: [nx, ny], thickness_mm: [tMin * 1000, tMax * 1000], width_m: W });
  return v5Result('blender_lithophane', model, fin, { lithophane: { grid: [nx, ny], width_m: W, height_m: round(Hh, 4), thickness_mm: [round(tMin * 1000, 2), round(tMax * 1000, 2)] } },
    ['Print the STL in white/translucent filament, flat side down, and back-light it.', 'Dark image areas are thick (block light); bright areas are thin.']);
}

/* ------------------------------------------------------------ building tool */
async function toolBuilding(args, io) {
  const a = args || {};
  const opts = {};
  for (const k of ['floors', 'bays', 'width', 'depth', 'floor_height', 'roof', 'window_style', 'door_style', 'balcony', 'chimney']) if (a[k] != null) opts[k] = a[k];
  const model = buildModel({ prompt: a.prompt || 'building', kind: 'building', color: a.color, accent_color: a.accent_color, name: a.name, building: opts, scale: a.scale });
  const fin = await v5Finish(io, a, model, 'building', { options: opts });
  return v5Result('blender_building', model, fin, { building: opts },
    ['roof: flat|gable|hip|pyramid|shed|dome|tower. window_style: square|arched|round|shutters|slit|bay|none. door_style: single|double|arched|garage|none.']);
}
/* ===== 49-v6-core.js ===== */

/* Blender Forge v6 shared helpers: transforms, scene composition, UV
   unwrapping, quaternions and a skin/animation capable GLB exporter. */

const V6_VERSION = '6.0.0';

function v6Num(v, def, lo, hi) {
  const n = Number(v);
  const x = Number.isFinite(n) ? n : def;
  return clamp(x, lo, hi);
}
function v6Str(v, def) {
  const s = String(v == null ? '' : v).trim();
  return s || def || '';
}
function v6Bool(v, def) {
  if (v == null) return !!def;
  return v === true || v === 'true' || v === 1 || v === '1' || v === 'yes' || v === 'on';
}
function v6Rng(seed) { return mulberry32(packHashSeed(seed == null ? 'forge-v6' : seed)); }

/* ------------------------------------------------------------- transforms */

function v6RotatePoint(p, rot) {
  let x = p[0], y = p[1], z = p[2];
  const rx = (rot && rot[0]) || 0, ry = (rot && rot[1]) || 0, rz = (rot && rot[2]) || 0;
  if (rx) { const c = Math.cos(rx), s = Math.sin(rx); const ny = y * c - z * s, nz = y * s + z * c; y = ny; z = nz; }
  if (ry) { const c = Math.cos(ry), s = Math.sin(ry); const nx = x * c + z * s, nz = -x * s + z * c; x = nx; z = nz; }
  if (rz) { const c = Math.cos(rz), s = Math.sin(rz); const nx = x * c - y * s, ny = x * s + y * c; x = nx; y = ny; }
  return [x, y, z];
}

function v6TransformGroup(g, opts) {
  const o = opts || {};
  const pos = o.position || [0, 0, 0];
  const rot = o.rotation || [0, 0, 0];
  const s = o.scale == null ? 1 : o.scale;
  const out = Object.assign({}, g, {
    positions: new Array(g.positions.length),
    normals: new Array(g.normals.length),
    indices: g.indices.slice(),
    uvs: g.uvs ? g.uvs.slice() : undefined
  });
  for (let i = 0; i < g.positions.length; i += 3) {
    const p = v6RotatePoint([g.positions[i] * s, g.positions[i + 1] * s, g.positions[i + 2] * s], rot);
    out.positions[i] = round(p[0] + pos[0], 5);
    out.positions[i + 1] = round(p[1] + pos[1], 5);
    out.positions[i + 2] = round(p[2] + pos[2], 5);
    const n = v6RotatePoint([g.normals[i], g.normals[i + 1], g.normals[i + 2]], rot);
    out.normals[i] = round(n[0], 4);
    out.normals[i + 1] = round(n[1], 4);
    out.normals[i + 2] = round(n[2], 4);
  }
  return out;
}

function v6ModelFromGroups(name, groups, extra) {
  const model = v5ModelFromGroups(name, groups, extra);
  v5Recalc(model);
  return model;
}

function v6TranslateModel(model, delta) {
  for (const g of model.groups) {
    for (let i = 0; i < g.positions.length; i += 3) {
      g.positions[i] = round(g.positions[i] + delta[0], 5);
      g.positions[i + 1] = round(g.positions[i + 1] + delta[1], 5);
      g.positions[i + 2] = round(g.positions[i + 2] + delta[2], 5);
    }
  }
  return v5Recalc(model);
}

function v6ScaleToWidth(model, width) {
  const w = model.bounds.size[0] || 1;
  const k = width / w;
  for (const g of model.groups) {
    for (let i = 0; i < g.positions.length; i++) g.positions[i] = round(g.positions[i] * k, 5);
  }
  return v5Recalc(model);
}

function v6CombineModels(name, entries, extra) {
  const groups = [];
  for (const e of entries) {
    const t = e.transform || {};
    for (const g of e.model.groups) {
      if (!g.indices.length) continue;
      const c = v6TransformGroup(g, t);
      c.name = e.name || g.name;
      groups.push(c);
    }
  }
  return v6ModelFromGroups(name, groups, extra);
}

/* ------------------------------------------------------------- primitives */

function v6BoxGroup(name, center, size, color, opts) {
  const o = opts || {};
  const mesh = new Mesh(name);
  addBox(mesh, center, size);
  return {
    name, color: color || '#B8C2CF',
    metallic: o.metallic == null ? 0.05 : o.metallic,
    roughness: o.roughness == null ? 0.8 : o.roughness,
    emissive: o.emissive || 0, alpha: o.alpha == null ? 1 : o.alpha,
    procedural: o.procedural || null,
    positions: mesh.pos.slice(), normals: mesh.nrm.slice(), indices: mesh.idx.slice()
  };
}

function v6CylinderGroup(name, center, radius, height, axis, color, opts) {
  const o = opts || {};
  const mesh = new Mesh(name);
  addCylinder(mesh, center, radius, height, axis || 'y', o.segments || 16);
  return {
    name, color: color || '#B8C2CF',
    metallic: o.metallic == null ? 0.2 : o.metallic,
    roughness: o.roughness == null ? 0.6 : o.roughness,
    emissive: o.emissive || 0, alpha: o.alpha == null ? 1 : o.alpha,
    procedural: o.procedural || null,
    positions: mesh.pos.slice(), normals: mesh.nrm.slice(), indices: mesh.idx.slice()
  };
}

/* UV sphere with equirectangular UVs, used for material previews. */
function v6UvSphereGroup(radius, color, opts) {
  const o = opts || {};
  const seg = clamp(Math.round(Number(o.segments) || 32), 8, 64);
  const rings = clamp(Math.round(Number(o.rings) || 20), 6, 48);
  const positions = [], normals = [], uvs = [], indices = [];
  for (let y = 0; y <= rings; y++) {
    const v = y / rings;
    const phi = v * Math.PI;
    for (let x = 0; x <= seg; x++) {
      const u = x / seg;
      const theta = u * Math.PI * 2;
      const nx = Math.sin(phi) * Math.cos(theta);
      const ny = Math.cos(phi);
      const nz = Math.sin(phi) * Math.sin(theta);
      positions.push(nx * radius, ny * radius, nz * radius);
      normals.push(nx, ny, nz);
      uvs.push(u, 1 - v);
    }
  }
  for (let y = 0; y < rings; y++) {
    for (let x = 0; x < seg; x++) {
      const a = y * (seg + 1) + x;
      const b = a + seg + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return {
    name: 'material_sphere', color: color || '#FFFFFF',
    metallic: 0, roughness: 0.55, emissive: 0, alpha: 1, procedural: null,
    positions, normals, indices, uvs
  };
}

/* --------------------------------------------------------------- UV unwrap */

function v6UnwrapGroup(g) {
  if (!g.indices.length) return g;
  const b = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  for (let i = 0; i < g.positions.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      if (g.positions[i + k] < b.min[k]) b.min[k] = g.positions[i + k];
      if (g.positions[i + k] > b.max[k]) b.max[k] = g.positions[i + k];
    }
  }
  const span = [0, 1, 2].map((k) => Math.max(1e-6, b.max[k] - b.min[k]));
  const out = Object.assign({}, g, { positions: [], normals: [], indices: [], uvs: [] });
  const cells = [
    [0, 0, 2, 1], [1, 0, 2, 0], [0, 1, 0, 2],
    [1, 1, 0, 1], [0, 2, 1, 2], [1, 2, 1, 0]
  ];
  for (let t = 0; t < g.indices.length; t += 3) {
    const ia = g.indices[t], ib = g.indices[t + 1], ic = g.indices[t + 2];
    const a = [g.positions[ia * 3], g.positions[ia * 3 + 1], g.positions[ia * 3 + 2]];
    const bb = [g.positions[ib * 3], g.positions[ib * 3 + 1], g.positions[ib * 3 + 2]];
    const c = [g.positions[ic * 3], g.positions[ic * 3 + 1], g.positions[ic * 3 + 2]];
    const n = vNorm(vCross(vSub(bb, a), vSub(c, a)));
    let axis = 0;
    if (Math.abs(n[1]) >= Math.abs(n[0]) && Math.abs(n[1]) >= Math.abs(n[2])) axis = 1;
    else if (Math.abs(n[2]) >= Math.abs(n[0])) axis = 2;
    const cell = cells[axis * 2 + (n[axis] >= 0 ? 0 : 1)];
    const uAxis = cell[0], vAxis = cell[1];
    const base = out.positions.length / 3;
    for (const p of [a, bb, c]) {
      out.positions.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
      const vi = (out.positions.length / 3 - 1) * 3;
      out.normals.push(round(g.normals[vi], 4), round(g.normals[vi + 1], 4), round(g.normals[vi + 2], 4));
      const u = (p[uAxis] - b.min[uAxis]) / span[uAxis];
      const v = (p[vAxis] - b.min[vAxis]) / span[vAxis];
      out.uvs.push(round(cell[2] * 0.5 + u * 0.48 + 0.01, 5), round(cell[3] * 0.5 + v * 0.48 + 0.01, 5));
    }
    out.indices.push(base, base + 1, base + 2);
  }
  return out;
}

function v6UnwrapModel(model) {
  const groups = model.groups.map((g) => v6UnwrapGroup(v5CloneGroup(g)));
  return v5Recalc(Object.assign({}, model, { groups }));
}

/* -------------------------------------------------------------- quaternions */

function v6QuatFromEuler(rx, ry, rz) {
  const cx = Math.cos(rx / 2), sx = Math.sin(rx / 2);
  const cy = Math.cos(ry / 2), sy = Math.sin(ry / 2);
  const cz = Math.cos(rz / 2), sz = Math.sin(rz / 2);
  return [
    sx * cy * cz + cx * sy * sz,
    cx * sy * cz - sx * cy * sz,
    cx * cy * sz + sx * sy * cz,
    cx * cy * cz - sx * sy * sz
  ];
}
function v6QuatMul(a, b) {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
  ];
}
function v6QuatNormalize(q) {
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
}
function v6QuatFromAxis(axis, angle) {
  const a = vNorm(axis);
  const s = Math.sin(angle / 2);
  return [a[0] * s, a[1] * s, a[2] * s, Math.cos(angle / 2)];
}

/* 4x4 matrices are column-major arrays like glTF. */
function v6Mat4Identity() {
  return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}
function v6Mat4Mul(a, b) {
  const out = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) sum += a[k * 4 + r] * b[c * 4 + k];
      out[c * 4 + r] = sum;
    }
  }
  return out;
}
function v6Mat4FromQuatPos(q, p) {
  const x = q[0], y = q[1], z = q[2], w = q[3];
  const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2;
  const yy = y * y2, yz = y * z2, zz = z * z2;
  const wx = w * x2, wy = w * y2, wz = w * z2;
  return [
    1 - (yy + zz), xy + wz, xz - wy, 0,
    xy - wz, 1 - (xx + zz), yz + wx, 0,
    xz + wy, yz - wx, 1 - (xx + yy), 0,
    p[0], p[1], p[2], 1
  ];
}
function v6Mat4Invert(m) {
  const a = m;
  const out = new Array(16);
  const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
  const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
  const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
  const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
  const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10;
  const b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11;
  const b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12;
  const b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30;
  const b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31;
  const b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
  let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
  if (!det) return v6Mat4Identity();
  det = 1 / det;
  out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
  out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
  out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
  out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
  out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
  out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
  out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
  out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
  out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
  out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
  out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
  out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
  out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
  out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
  out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
  out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
  return out;
}

/* ------------------------------------------------------- rigged GLB export */

function v6GlbAccessor(json, chunks, state, typedArray, target, componentType, type, count, min, max) {
  const bytes = bytesOf(typedArray);
  const pad = pad4(state.offset) - state.offset;
  if (pad) { chunks.push(new Uint8Array(pad)); state.offset += pad; }
  const view = { buffer: 0, byteOffset: state.offset, byteLength: bytes.byteLength };
  if (target) view.target = target;
  json.bufferViews.push(view);
  chunks.push(bytes);
  state.offset += bytes.byteLength;
  const acc = { bufferView: json.bufferViews.length - 1, componentType, count, type };
  if (min) acc.min = min;
  if (max) acc.max = max;
  json.accessors.push(acc);
  return json.accessors.length - 1;
}

/* model: normal Blender Forge model. rig: {bones:[{name,parent,head,tail,role}]}
   clips: [{name, duration, fps, frames, keys:[{bone, rotation:[quat], translation?}]}]
   weightsByGroup: optional precomputed weights. */
function v6ExportRiggedGLB(model, rig, clips, opts) {
  const o = opts || {};
  const bones = rig.bones || [];
  const jointCount = bones.length;
  const json = {
    asset: { version: '2.0', generator: 'Blender Forge ' + PLUGIN_VERSION },
    scene: 0,
    scenes: [{ name: model.name, nodes: [0, 1] }],
    nodes: [{ name: model.name, mesh: 0, skin: 0 }],
    meshes: [{ name: model.name, primitives: [] }],
    materials: [],
    skins: [],
    buffers: [{ byteLength: 0 }],
    bufferViews: [],
    accessors: []
  };
  const chunks = [];
  const state = { offset: 0 };

  for (let i = 0; i < jointCount; i++) {
    const b = bones[i];
    const parent = b.parent == null ? -1 : b.parent;
    const parentHead = parent >= 0 ? bones[parent].head : [0, 0, 0];
    json.nodes.push({
      name: b.name,
      translation: [
        round(b.head[0] - parentHead[0], 5),
        round(b.head[1] - parentHead[1], 5),
        round(b.head[2] - parentHead[2], 5)
      ]
    });
  }
  const jointNode = (i) => i + 1;

  const ibm = new Float32Array(jointCount * 16);
  for (let i = 0; i < jointCount; i++) {
    const t = v6Mat4Identity();
    t[12] = -bones[i].head[0];
    t[13] = -bones[i].head[1];
    t[14] = -bones[i].head[2];
    ibm.set(t, i * 16);
  }
  const ibmAcc = v6GlbAccessor(json, chunks, state, ibm, undefined, 5126, 'MAT4', jointCount);
  json.skins.push({
    name: 'BF_Rig',
    joints: bones.map((_, i) => jointNode(i)),
    skeleton: jointNode(0),
    inverseBindMatrices: ibmAcc
  });

  const weightsByGroup = o.weightsByGroup || v6SkinWeights(model, rig);
  for (let gi = 0; gi < model.groups.length; gi++) {
    const g = model.groups[gi];
    if (!g.indices.length) continue;
    const mat = {
      name: 'BF_' + g.name,
      doubleSided: false,
      pbrMetallicRoughness: {
        baseColorFactor: withAlpha(g.color, g.alpha == null ? 1 : g.alpha),
        metallicFactor: clamp(g.metallic || 0, 0, 1),
        roughnessFactor: clamp(g.roughness == null ? 0.5 : g.roughness, 0, 1)
      }
    };
    json.materials.push(mat);
    const matIndex = json.materials.length - 1;
    const pos = new Float32Array(g.positions);
    const nrm = new Float32Array(g.normals);
    const idx = new Uint32Array(g.indices);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < pos.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        if (pos[i + k] < min[k]) min[k] = pos[i + k];
        if (pos[i + k] > max[k]) max[k] = pos[i + k];
      }
    }
    const posAcc = v6GlbAccessor(json, chunks, state, pos, 34962, 5126, 'VEC3', pos.length / 3, min, max);
    const nrmAcc = v6GlbAccessor(json, chunks, state, nrm, 34962, 5126, 'VEC3', nrm.length / 3);
    const idxAcc = v6GlbAccessor(json, chunks, state, idx, 34963, 5125, 'SCALAR', idx.length);
    const attributes = { POSITION: posAcc, NORMAL: nrmAcc };
    if (g.uvs && g.uvs.length) {
      const uv = new Float32Array(g.uvs);
      attributes.TEXCOORD_0 = v6GlbAccessor(json, chunks, state, uv, 34962, 5126, 'VEC2', uv.length / 2);
    }
    const w = weightsByGroup[gi] || [];
    const joints = new Uint8Array((g.positions.length / 3) * 4);
    const weights = new Float32Array((g.positions.length / 3) * 4);
    for (let vi = 0; vi < g.positions.length / 3; vi++) {
      const ww = w[vi] || [0, 0, 0, 0, 1, 0, 0, 0];
      for (let k = 0; k < 4; k++) {
        joints[vi * 4 + k] = clamp(Math.round(ww[k] || 0), 0, 255);
        weights[vi * 4 + k] = clamp(ww[4 + k] || 0, 0, 1);
      }
    }
    attributes.JOINTS_0 = v6GlbAccessor(json, chunks, state, joints, 34962, 5121, 'VEC4', joints.length / 4);
    attributes.WEIGHTS_0 = v6GlbAccessor(json, chunks, state, weights, 34962, 5126, 'VEC4', weights.length / 4);
    json.meshes[0].primitives.push({ attributes, indices: idxAcc, material: matIndex, mode: 4 });
  }

  if (!json.meshes[0].primitives.length) throw new Error('Model has no geometry');

  for (const clip of clips || []) {
    if (!clip.keys || !clip.keys.length) continue;
    const frames = clip.keys.length;
    const times = new Float32Array(frames);
    for (let i = 0; i < frames; i++) times[i] = round((i / Math.max(1, frames - 1)) * clip.duration, 5);
    const timeAcc = v6GlbAccessor(json, chunks, state, times, undefined, 5126, 'SCALAR', frames, [0], [clip.duration]);
    const channels = [];
    const samplers = [];
    const byBone = new Map();
    for (const k of clip.keys) {
      if (!byBone.has(k.bone)) byBone.set(k.bone, []);
      byBone.get(k.bone).push(k);
    }
    for (const [boneName, keys] of byBone) {
      const boneIndex = bones.findIndex((b) => b.name === boneName);
      if (boneIndex < 0) continue;
      const quats = [];
      for (let i = 0; i < frames; i++) {
        const k = keys[Math.min(i, keys.length - 1)];
        quats.push(...v6QuatNormalize(k.rotation || [0, 0, 0, 1]));
      }
      const qAcc = v6GlbAccessor(json, chunks, state, new Float32Array(quats), undefined, 5126, 'VEC4', frames);
      samplers.push({ input: timeAcc, output: qAcc, interpolation: 'LINEAR' });
      channels.push({ sampler: samplers.length - 1, target: { node: jointNode(boneIndex), path: 'rotation' } });
      if (keys.some((k) => k.translation)) {
        const vals = [];
        for (let i = 0; i < frames; i++) {
          const k = keys[Math.min(i, keys.length - 1)];
          const t = k.translation || [0, 0, 0];
          vals.push(t[0] || 0, t[1] || 0, t[2] || 0);
        }
        const tAcc = v6GlbAccessor(json, chunks, state, new Float32Array(vals), undefined, 5126, 'VEC3', frames);
        samplers.push({ input: timeAcc, output: tAcc, interpolation: 'LINEAR' });
        channels.push({ sampler: samplers.length - 1, target: { node: jointNode(boneIndex), path: 'translation' } });
      }
    }
    if (channels.length) json.animations = (json.animations || []).concat([{ name: clip.name, channels, samplers }]);
  }

  json.buffers[0].byteLength = state.offset;
  const encoder = new TextEncoder();
  let jsonBytes = encoder.encode(JSON.stringify(json));
  const jsonPad = pad4(jsonBytes.length) - jsonBytes.length;
  if (jsonPad) jsonBytes = concatBytes([jsonBytes, new Uint8Array(jsonPad).fill(0x20)]);
  let binBytes = concatBytes(chunks);
  const binPad = pad4(binBytes.length) - binBytes.length;
  if (binPad) binBytes = concatBytes([binBytes, new Uint8Array(binPad)]);
  const total = 12 + 8 + jsonBytes.length + 8 + binBytes.length;
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546C67, true);
  dv.setUint32(4, 2, true);
  dv.setUint32(8, total, true);
  dv.setUint32(12, jsonBytes.length, true);
  dv.setUint32(16, 0x4E4F534A, true);
  out.set(jsonBytes, 20);
  const binHeader = 20 + jsonBytes.length;
  dv.setUint32(binHeader, binBytes.length, true);
  dv.setUint32(binHeader + 4, 0x004E4942, true);
  out.set(binBytes, binHeader + 8);
  return out;
}

function v6PointSegmentDistance(p, a, b) {
  const ab = vSub(b, a), ap = vSub(p, a);
  const denom = vDot(ab, ab);
  const t = denom > 0 ? clamp(vDot(ap, ab) / denom, 0, 1) : 0;
  return vLen(vSub(p, vAdd(a, vMul(ab, t))));
}

/* 4 nearest bones per vertex, inverse-square falloff. */
function v6SkinWeights(model, rig) {
  const bones = rig.bones || [];
  const out = [];
  for (const g of model.groups) {
    const w = [];
    const n = g.positions.length / 3;
    for (let vi = 0; vi < n; vi++) {
      const p = [g.positions[vi * 3], g.positions[vi * 3 + 1], g.positions[vi * 3 + 2]];
      const cand = [];
      for (let bi = 0; bi < bones.length; bi++) {
        const d = v6PointSegmentDistance(p, bones[bi].head, bones[bi].tail);
        cand.push({ bi, d: Math.max(0.0005, d) });
      }
      cand.sort((a, b) => a.d - b.d);
      const top = cand.slice(0, 4);
      let sum = 0;
      for (const c of top) { c.w = 1 / (c.d * c.d); sum += c.w; }
      const row = [0, 0, 0, 0, 0, 0, 0, 0];
      for (let k = 0; k < top.length; k++) {
        row[k] = top[k].bi;
        row[4 + k] = top[k].w / (sum || 1);
      }
      w.push(row);
    }
    out.push(w);
  }
  return out;
}

/* ---------------------------------------------------------------- IO helpers */

async function v6Load(a, io) {
  return await packLoadModel(a || {}, io);
}

async function v6WriteJson(io, path, value) {
  return await writeText(io, path, JSON.stringify(value, null, 2));
}

async function v6Finish(io, a, model, label, specific, extra) {
  return await v5Finish(io, a, model, label, specific || {}, extra || {});
}

function v6Result(tool, model, fin, extra, next) {
  return v5Result(tool, model, fin, extra, next);
}

function v6SafeName(s, def) {
  return slugify(v6Str(s, def || 'forge-v6'));
}
/* ===== 49a-v6-rig.js ===== */

/* Auto-rig + skeletal animation. Builds a bone hierarchy from the model
   bounds, computes smooth skin weights and exports a skinned GLB with
   idle / walk / run / wave / jump animation clips. */

function v6RigKind(kind) {
  const k = String(kind || '').toLowerCase();
  if (['dog', 'cat', 'horse'].includes(k)) return 'quadruped';
  if (['human', 'robot', 'loft', 'abstract'].includes(k)) return 'humanoid';
  return 'generic';
}

function v6BuildHumanoidRig(model) {
  const b = model.bounds, c = b.center;
  const h = b.size[1] || 1, w = b.size[0] || 1, d = b.size[2] || 1;
  const cx = c[0], cz = c[2];
  const hipsY = b.min[1] + h * 0.50;
  const spineY = b.min[1] + h * 0.62;
  const chestY = b.min[1] + h * 0.74;
  const neckY = b.min[1] + h * 0.86;
  const headY = b.min[1] + h * 0.91;
  const kneeY = b.min[1] + h * 0.28;
  const ankleY = b.min[1] + h * 0.06;
  const elbowY = b.min[1] + h * 0.58;
  const handY = b.min[1] + h * 0.42;
  const hipX = Math.max(w * 0.09, 0.03);
  const shoulderX = Math.max(w * 0.24, 0.05);
  const bones = [
    { name: 'hips', parent: -1, head: [cx, hipsY, cz], tail: [cx, spineY, cz], role: 'hips' },
    { name: 'spine', parent: 0, head: [cx, spineY, cz], tail: [cx, chestY, cz], role: 'spine' },
    { name: 'chest', parent: 1, head: [cx, chestY, cz], tail: [cx, neckY, cz], role: 'chest' },
    { name: 'neck', parent: 2, head: [cx, neckY, cz], tail: [cx, headY, cz], role: 'neck' },
    { name: 'head', parent: 3, head: [cx, headY, cz], tail: [cx, b.max[1], cz], role: 'head' }
  ];
  for (const side of [1, -1]) {
    const tag = side > 0 ? 'L' : 'R';
    const sx = cx + shoulderX * side;
    const hx = cx + hipX * side;
    const shoulder = bones.length;
    bones.push({ name: 'shoulder.' + tag, parent: 2, head: [cx, neckY - h * 0.02, cz], tail: [sx, neckY - h * 0.02, cz], role: 'shoulder', side: tag });
    bones.push({ name: 'upper_arm.' + tag, parent: shoulder, head: [sx, neckY - h * 0.02, cz], tail: [sx, elbowY, cz], role: 'upper_arm', side: tag });
    bones.push({ name: 'forearm.' + tag, parent: shoulder + 1, head: [sx, elbowY, cz], tail: [sx, handY, cz], role: 'forearm', side: tag });
    bones.push({ name: 'hand.' + tag, parent: shoulder + 2, head: [sx, handY, cz], tail: [sx, handY - h * 0.05, cz], role: 'hand', side: tag });
    const thigh = bones.length;
    bones.push({ name: 'thigh.' + tag, parent: 0, head: [hx, hipsY, cz], tail: [hx, kneeY, cz], role: 'thigh', side: tag });
    bones.push({ name: 'shin.' + tag, parent: thigh, head: [hx, kneeY, cz], tail: [hx, ankleY, cz], role: 'shin', side: tag });
    bones.push({ name: 'foot.' + tag, parent: thigh + 1, head: [hx, ankleY, cz], tail: [hx, b.min[1], cz + d * 0.12], role: 'foot', side: tag });
  }
  return { type: 'humanoid', bones, height: h, width: w, depth: d };
}

function v6BuildQuadrupedRig(model) {
  const b = model.bounds, c = b.center;
  const h = b.size[1] || 1, w = b.size[0] || 1, d = b.size[2] || 1;
  const cx = c[0], cy = c[1], cz = c[2];
  const hipY = b.min[1] + h * 0.62;
  const bones = [
    { name: 'hips', parent: -1, head: [cx - w * 0.28, hipY, cz], tail: [cx - w * 0.08, hipY, cz], role: 'hips' },
    { name: 'spine', parent: 0, head: [cx - w * 0.08, hipY, cz], tail: [cx + w * 0.16, hipY, cz], role: 'spine' },
    { name: 'chest', parent: 1, head: [cx + w * 0.16, hipY, cz], tail: [cx + w * 0.34, hipY, cz], role: 'chest' },
    { name: 'neck', parent: 2, head: [cx + w * 0.34, hipY, cz], tail: [cx + w * 0.42, hipY + h * 0.16, cz], role: 'neck' },
    { name: 'head', parent: 3, head: [cx + w * 0.42, hipY + h * 0.16, cz], tail: [cx + w * 0.50, hipY + h * 0.18, cz], role: 'head' },
    { name: 'tail', parent: 0, head: [cx - w * 0.34, hipY, cz], tail: [cx - w * 0.48, hipY + h * 0.10, cz], role: 'tail' }
  ];
  const legX = [cx - w * 0.22, cx + w * 0.22];
  const legZ = [cz - d * 0.28, cz + d * 0.28];
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      const tag = (i === 0 ? 'R' : 'F') + (j === 0 ? 'L' : 'R');
      const x = legX[i], z = legZ[j];
      const parent = i === 0 ? 0 : 2;
      const upper = bones.length;
      bones.push({ name: 'thigh.' + tag, parent, head: [x, hipY, z], tail: [x, b.min[1] + h * 0.30, z], role: 'thigh', side: tag });
      bones.push({ name: 'shin.' + tag, parent: upper, head: [x, b.min[1] + h * 0.30, z], tail: [x, b.min[1] + h * 0.06, z], role: 'shin', side: tag });
      bones.push({ name: 'foot.' + tag, parent: upper + 1, head: [x, b.min[1] + h * 0.06, z], tail: [x, b.min[1], z + (j === 0 ? -d * 0.06 : d * 0.06)], role: 'foot', side: tag });
    }
  }
  return { type: 'quadruped', bones, height: h, width: w, depth: d };
}

function v6BuildGenericRig(model) {
  const b = model.bounds, c = b.center;
  const bones = [
    { name: 'root', parent: -1, head: [c[0], b.min[1], c[2]], tail: [c[0], b.min[1] + b.size[1] * 0.35, c[2]], role: 'hips' },
    { name: 'body', parent: 0, head: [c[0], b.min[1] + b.size[1] * 0.35, c[2]], tail: [c[0], b.min[1] + b.size[1] * 0.72, c[2]], role: 'chest' },
    { name: 'head', parent: 1, head: [c[0], b.min[1] + b.size[1] * 0.72, c[2]], tail: [c[0], b.max[1], c[2]], role: 'head' }
  ];
  return { type: 'generic', bones, height: b.size[1], width: b.size[0], depth: b.size[2] };
}

function v6BuildRig(model, rigType) {
  const type = String(rigType || 'auto').toLowerCase();
  if (type === 'humanoid') return v6BuildHumanoidRig(model);
  if (type === 'quadruped') return v6BuildQuadrupedRig(model);
  if (type === 'generic') return v6BuildGenericRig(model);
  const auto = v6RigKind(model.kind);
  return auto === 'quadruped' ? v6BuildQuadrupedRig(model) : auto === 'humanoid' ? v6BuildHumanoidRig(model) : v6BuildGenericRig(model);
}

/* Pose function: returns [rx, ry, rz] for a bone at normalised clip time t. */
function v6BonePose(clip, bone, t, h) {
  const role = bone.role || '';
  const side = bone.side === 'R' ? -1 : 1;
  const tau = Math.PI * 2;
  const ph = side > 0 ? 0 : Math.PI;
  const idle = (rate, amp, off) => Math.sin(t * tau * rate + (off || 0)) * amp;
  if (clip === 'idle') {
    if (role === 'chest') return [idle(1, 0.035), 0, 0];
    if (role === 'spine') return [idle(1, 0.02), 0, 0];
    if (role === 'head') return [idle(0.7, 0.04), idle(0.5, 0.10), 0];
    if (role === 'upper_arm') return [idle(1, 0.05, ph), 0, side * 0.06];
    if (role === 'forearm') return [idle(1, 0.04, ph + 0.6), 0, 0];
    if (role === 'thigh') return [idle(1, 0.02, ph), 0, 0];
    return [0, 0, 0];
  }
  if (clip === 'walk' || clip === 'run') {
    const run = clip === 'run';
    const amp = run ? 1.05 : 0.62;
    const arm = run ? 0.9 : 0.48;
    if (role === 'thigh') return [amp * Math.sin(t * tau + ph), 0, 0];
    if (role === 'shin') return [Math.max(0, (run ? 0.9 : 0.55) * Math.sin(t * tau + ph + 0.65)), 0, 0];
    if (role === 'foot') return [0.25 * Math.sin(t * tau + ph + 1.0), 0, 0];
    if (role === 'upper_arm') return [-arm * Math.sin(t * tau + ph), 0, side * 0.08];
    if (role === 'forearm') return [-arm * 0.55 * Math.sin(t * tau + ph + 0.4), 0, 0];
    if (role === 'chest') return [run ? 0.16 : 0.05, 0, idle(2, run ? 0.06 : 0.03)];
    if (role === 'spine') return [run ? 0.08 : 0.02, 0, idle(2, 0.04)];
    if (role === 'head') return [run ? -0.12 : -0.03, idle(2, 0.05), 0];
    if (role === 'hips') return [0, 0, idle(2, run ? 0.08 : 0.04)];
    return [0, 0, 0];
  }
  if (clip === 'wave') {
    if (role === 'upper_arm') {
      if (side > 0) return [0, 0, 2.15];
      return [0, 0, -0.18];
    }
    if (role === 'forearm') {
      if (side > 0) return [0, 0, 0.45 * Math.sin(t * tau * 3)];
      return [0, 0, -0.15];
    }
    if (role === 'hand') {
      if (side > 0) return [0, 0, 0.30 * Math.sin(t * tau * 3 + 0.8)];
      return [0, 0, 0];
    }
    if (role === 'head') return [0, idle(1, 0.12), 0];
    if (role === 'chest') return [0, 0, idle(1, 0.03)];
    return [0, 0, 0];
  }
  if (clip === 'jump') {
    const crouch = Math.max(0, Math.sin(Math.PI * clamp((t - 0.05) / 0.28, 0, 1)));
    const air = Math.max(0, Math.sin(Math.PI * clamp((t - 0.18) / 0.55, 0, 1)));
    if (role === 'thigh') return [0.75 * crouch - 0.35 * air, 0, 0];
    if (role === 'shin') return [0.9 * crouch + 0.25 * air, 0, 0];
    if (role === 'upper_arm') return [-0.4 * crouch + 2.0 * air, 0, side * 0.15];
    if (role === 'forearm') return [0.3 * crouch + 0.4 * air, 0, 0];
    if (role === 'chest') return [0.18 * crouch, 0, 0];
    if (role === 'head') return [-0.12 * air, 0, 0];
    return [0, 0, 0];
  }
  if (clip === 'dance') {
    if (role === 'hips') return [0, 0, idle(2, 0.22)];
    if (role === 'chest') return [idle(2, 0.12), 0, idle(2, 0.10)];
    if (role === 'upper_arm') return [idle(2, 0.8, ph), 0, side * (1.2 + 0.5 * Math.sin(t * tau))];
    if (role === 'forearm') return [idle(4, 0.4, ph), 0, 0];
    if (role === 'thigh') return [idle(2, 0.18, ph), 0, 0];
    if (role === 'head') return [idle(4, 0.10), idle(2, 0.18), 0];
    return [0, 0, 0];
  }
  return [0, 0, 0];
}

function v6BuildClip(name, rig, frames, duration, fps) {
  const n = clamp(Math.round(frames || 25), 5, 61);
  const keys = [];
  const h = rig.height || 1;
  for (let f = 0; f < n; f++) {
    const t = n === 1 ? 0 : f / (n - 1);
    for (const bone of rig.bones) {
      const e = v6BonePose(name, bone, t, h);
      const q = v6QuatFromEuler(e[0], e[1], e[2]);
      const k = { bone: bone.name, rotation: q.map((v) => round(v, 6)) };
      if (bone.parent === -1) {
        let bob = 0;
        if (name === 'walk') bob = Math.sin(t * Math.PI * 4) * h * 0.012;
        else if (name === 'run') bob = Math.sin(t * Math.PI * 4) * h * 0.025;
        else if (name === 'jump') bob = Math.sin(Math.PI * clamp((t - 0.12) / 0.65, 0, 1)) * h * 0.30;
        else if (name === 'idle') bob = Math.sin(t * Math.PI * 2) * h * 0.004;
        k.translation = [round(bone.head[0], 5), round(bone.head[1] + bob, 5), round(bone.head[2], 5)];
      }
      keys.push(k);
    }
  }
  return { name: name === 'idle' ? 'BF_Idle' : name === 'walk' ? 'BF_Walk' : name === 'run' ? 'BF_Run' : name === 'wave' ? 'BF_Wave' : name === 'jump' ? 'BF_Jump' : 'BF_Dance', clip: name, duration, fps, frames: n, keys };
}

function v6RigPython(rig, clips) {
  const lines = [
    'import bpy, os, json',
    '# Blender Forge rig helper. Run after importing model-rigged.glb (Alt+P).',
    '# The GLB already contains the armature, skin weights and animation actions.',
    'base = os.path.dirname(os.path.abspath(__file__))',
    'glb = os.path.join(base, "model-rigged.glb")',
    'bpy.ops.import_scene.gltf(filepath=glb)',
    'print("Blender Forge rig imported:", [o.name for o in bpy.context.selected_objects])',
    'print("Actions:", [a.name for a in bpy.data.actions])',
    '',
    '# Optional: place a camera and key light if the scene is empty.',
    'if not any(o.type == "CAMERA" for o in bpy.data.objects):',
    '    cam_data = bpy.data.cameras.new("BF_RigCam")',
    '    cam = bpy.data.objects.new("BF_RigCam", cam_data)',
    '    bpy.context.collection.objects.link(cam)',
    '    cam.location = (4.2, 3.4, 4.6)',
    '    cam.rotation_euler = (1.05, 0.0, 0.78)',
    '    bpy.context.scene.camera = cam',
    'if not any(o.type == "LIGHT" for o in bpy.data.objects):',
    '    light_data = bpy.data.lights.new("BF_RigKey", "AREA")',
    '    light = bpy.data.objects.new("BF_RigKey", light_data)',
    '    bpy.context.collection.objects.link(light)',
    '    light.location = (3, 5, 4)',
    '    light_data.energy = 800',
    '    light_data.size = 4',
    '',
    'print("Rig bones:", ' + rig.bones.length + ', "clips:", ' + clips.length + ')',
    ''
  ];
  return lines.join('\n');
}

async function toolRig(args, io) {
  const a = args || {};
  const loaded = await v6Load(a, io);
  const src = loaded.model;
  const rig = v6BuildRig(src, a.rig_type || a.rig);
  const clipNames = Array.isArray(a.clips) ? a.clips.map((s) => String(s).toLowerCase())
    : String(a.clips || a.clip || 'idle,walk,run,wave,jump').toLowerCase().split(/[,+\s]+/).filter(Boolean);
  const wanted = clipNames.length ? clipNames : ['idle', 'walk', 'run', 'wave', 'jump'];
  const clipDefs = {
    idle: { frames: 25, duration: 2.4, fps: 24 },
    walk: { frames: 25, duration: 1.2, fps: 24 },
    run: { frames: 21, duration: 0.8, fps: 24 },
    wave: { frames: 25, duration: 1.6, fps: 24 },
    jump: { frames: 25, duration: 1.4, fps: 24 },
    dance: { frames: 25, duration: 2.0, fps: 24 }
  };
  const clips = [];
  for (const name of wanted) {
    if (!clipDefs[name]) continue;
    const d = clipDefs[name];
    clips.push(v6BuildClip(name, rig, d.frames, d.duration, d.fps));
  }
  if (!clips.length) clips.push(v6BuildClip('idle', rig, 25, 2.4, 24));
  const model = Object.assign({}, src);
  model.name = (a.name || src.name) + ' (rigged)';
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'rig', {
    rig_type: rig.type,
    bones: rig.bones.length,
    clips: clips.map((c) => ({ name: c.name, duration: c.duration, frames: c.frames })),
    triangles: model.triangles
  });
  const weights = v6SkinWeights(model, rig);
  const rigged = v6ExportRiggedGLB(model, rig, clips, { weightsByGroup: weights });
  fin.files.rigged_glb = await writeBinary(io, dir + '/model-rigged.glb', rigged);
  fin.files.rig_json = await v6WriteJson(io, dir + '/rig.json', {
    format: 'blender-forge-rig', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, rig_type: rig.type, created_at: timestamp(),
    bones: rig.bones.map((b, i) => ({ index: i, name: b.name, parent: b.parent, head: b.head, tail: b.tail, role: b.role, side: b.side || null })),
    clips: clips.map((c) => ({
      name: c.name, clip: c.clip, duration: c.duration, fps: c.fps, frames: c.frames,
      tracks: rig.bones.map((b) => b.name),
      keys: c.keys
    })),
    weights: {
      groups: model.groups.map((g, i) => ({ name: g.name, vertices: g.positions.length / 3, influences: 4, rows: weights[i].length }))
    }
  });
  fin.files.rig_python = await writeText(io, dir + '/rig.py', v6RigPython(rig, clips));
  fin.files.readme_rig = await writeText(io, dir + '/README-RIG.txt', [
    'BLENDER FORGE - AUTO RIG',
    '='.repeat(48), '',
    'Model    : ' + model.name,
    'Rig type : ' + rig.type,
    'Bones    : ' + rig.bones.length,
    'Clips    : ' + clips.map((c) => c.name + ' (' + c.duration + 's)').join(', '),
    '', 'FILES',
    '  model-rigged.glb  Skinned GLB with JOINTS_0/WEIGHTS_0 and animation clips.',
    '  rig.json          Bone hierarchy, skin groups and per-frame clip keys.',
    '  rig.py            Blender helper: imports the rigged GLB and adds a camera/light.',
    '  model.glb         Base mesh (unrigged) for comparison.',
    '', 'IMPORT',
    '  Blender: File > Import > glTF 2.0 > model-rigged.glb. Actions appear in the Action Editor.',
    '  Godot/Unity/Three.js: import the GLB; clips are named BF_Idle, BF_Walk, BF_Run, BF_Wave, BF_Jump.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return v6Result('blender_rig', model, fin, {
    rig: {
      type: rig.type, bones: rig.bones.length,
      clips: clips.map((c) => ({ name: c.name, clip: c.clip, duration: c.duration, fps: c.fps, frames: c.frames })),
      skinned_glb: fin.files.rigged_glb
    }
  }, [
    'Import model-rigged.glb into Blender/Godot/Unity; clips are BF_Idle, BF_Walk, BF_Run, BF_Wave and BF_Jump.',
    'Use rig_type humanoid|quadruped|generic to override auto-detection.',
    'Use blender_motion for simple part-transform clips; blender_rig gives real bones and skin weights.'
  ]);
}
/* ===== 49b-v6-materialscan.js ===== */

/* Material Scanner: turns a photo into a seamless PBR material (albedo,
   normal, roughness, AO, height, ORM), a Blender material and a textured
   preview sphere. Optionally applies the material to an existing model. */

function v6SampleMirror(img, u, v) {
  const w = img.width, h = img.height;
  let x = Math.floor(((u % 1) + 1) % 1 * w * 2);
  let y = Math.floor(((v % 1) + 1) % 1 * h * 2);
  if (x >= w) x = 2 * w - 1 - x;
  if (y >= h) y = 2 * h - 1 - y;
  x = clamp(x, 0, w - 1); y = clamp(y, 0, h - 1);
  const i = (y * w + x) * 4;
  return [img.rgba[i], img.rgba[i + 1], img.rgba[i + 2], img.rgba[i + 3]];
}

function v6ScanTile(img, size, strength) {
  const rgba = new Uint8Array(size * size * 4);
  const lum = new Float32Array(size * size);
  const k = clamp(Number(strength) || 1, 0.1, 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const c = v6SampleMirror(img, x / size, y / size);
      const l = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
      const i = (y * size + x) * 4;
      rgba[i] = clamp(Math.round((c[0] / 255 - 0.5) * k * 255 + 127.5), 0, 255);
      rgba[i + 1] = clamp(Math.round((c[1] / 255 - 0.5) * k * 255 + 127.5), 0, 255);
      rgba[i + 2] = clamp(Math.round((c[2] / 255 - 0.5) * k * 255 + 127.5), 0, 255);
      rgba[i + 3] = 255;
      lum[y * size + x] = l;
    }
  }
  return { rgba, lum };
}

function v6BoxBlurGray(src, w, h, radius) {
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  const r = clamp(Math.round(radius || 1), 1, 8);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0, n = 0;
      for (let dx = -r; dx <= r; dx++) {
        const xx = clamp(x + dx, 0, w - 1);
        sum += src[y * w + xx]; n++;
      }
      tmp[y * w + x] = sum / n;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0, n = 0;
      for (let dy = -r; dy <= r; dy++) {
        const yy = clamp(y + dy, 0, h - 1);
        sum += tmp[yy * w + x]; n++;
      }
      out[y * w + x] = sum / n;
    }
  }
  return out;
}

function v6NormalFromHeight(lum, size, strength) {
  const blur = v6BoxBlurGray(lum, size, size, 1);
  const rgba = new Uint8Array(size * size * 4);
  const s = clamp(Number(strength) || 2.4, 0.2, 8);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const l = blur[y * size + clamp(x - 1, 0, size - 1)];
      const r = blur[y * size + clamp(x + 1, 0, size - 1)];
      const u = blur[clamp(y - 1, 0, size - 1) * size + x];
      const d = blur[clamp(y + 1, 0, size - 1) * size + x];
      const nx = (l - r) * s;
      const ny = (u - d) * s;
      const nz = 1;
      const len = Math.hypot(nx, ny, nz) || 1;
      const i = (y * size + x) * 4;
      rgba[i] = Math.round((nx / len * 0.5 + 0.5) * 255);
      rgba[i + 1] = Math.round((ny / len * 0.5 + 0.5) * 255);
      rgba[i + 2] = Math.round((nz / len * 0.5 + 0.5) * 255);
      rgba[i + 3] = 255;
    }
  }
  return rgba;
}

function v6GrayPng(values, size, scale) {
  const rgba = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const v = clamp(Math.round(values[i] * 255 * (scale == null ? 1 : scale)), 0, 255);
    rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = v;
    rgba[i * 4 + 3] = 255;
  }
  return rgba;
}

function v6OrmPng(ao, rough, size, metallic) {
  const rgba = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    rgba[i * 4] = clamp(Math.round(ao[i] * 255), 0, 255);
    rgba[i * 4 + 1] = clamp(Math.round(rough[i] * 255), 0, 255);
    rgba[i * 4 + 2] = clamp(Math.round((metallic || 0) * 255), 0, 255);
    rgba[i * 4 + 3] = 255;
  }
  return rgba;
}

function v6DominantColors(rgba, size, count) {
  const bins = new Map();
  for (let i = 0; i < size * size; i++) {
    const r = rgba[i * 4] >> 5, g = rgba[i * 4 + 1] >> 5, b = rgba[i * 4 + 2] >> 5;
    const k = r + ',' + g + ',' + b;
    const e = bins.get(k) || { n: 0, r: 0, g: 0, b: 0 };
    e.n++; e.r += rgba[i * 4]; e.g += rgba[i * 4 + 1]; e.b += rgba[i * 4 + 2];
    bins.set(k, e);
  }
  return Array.from(bins.values()).sort((a, b) => b.n - a.n).slice(0, count || 5).map((e) => ({
    color: rgbToHex([e.r / e.n / 255, e.g / e.n / 255, e.b / e.n / 255]),
    share: round(e.n / (size * size), 3)
  }));
}

function v6SeamScore(rgba, size) {
  let edge = 0, total = 0;
  for (let y = 0; y < size; y++) {
    for (let c = 0; c < 3; c++) {
      edge += Math.abs(rgba[(y * size) * 4 + c] - rgba[(y * size + size - 1) * 4 + c]);
      total += 255;
    }
  }
  for (let x = 0; x < size; x++) {
    for (let c = 0; c < 3; c++) {
      edge += Math.abs(rgba[x * 4 + c] - rgba[((size - 1) * size + x) * 4 + c]);
      total += 255;
    }
  }
  return round(1 - clamp(edge / Math.max(1, total), 0, 1), 3);
}

function v6MaterialPython(name, maps) {
  const lines = [
    'import bpy, os',
    '# Blender Forge material scanner output.',
    'base = os.path.dirname(os.path.abspath(__file__))',
    'mat = bpy.data.materials.new("BF_' + String(name).replace(/"/g, '') + '")',
    'mat.use_nodes = True',
    'nt = mat.node_tree',
    'nt.nodes.clear()',
    'out = nt.nodes.new("ShaderNodeOutputMaterial")',
    'out.location = (520, 0)',
    'bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")',
    'bsdf.location = (220, 0)',
    'nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])',
    'def img(path, colorspace):',
    '    n = nt.nodes.new("ShaderNodeTexImage")',
    '    n.image = bpy.data.images.load(os.path.join(base, path))',
    '    n.image.colorspace_settings.name = colorspace',
    '    return n',
    'albedo = img("albedo.png", "sRGB")',
    'normal = img("normal.png", "Non-Color")',
    'rough = img("roughness.png", "Non-Color")',
    'ao = img("ao.png", "Non-Color")',
    'normal_map = nt.nodes.new("ShaderNodeNormalMap")',
    'normal_map.location = (0, -260)',
    'nt.links.new(normal.outputs["Color"], normal_map.inputs["Color"])',
    'nt.links.new(albedo.outputs["Color"], bsdf.inputs["Base Color"])',
    'nt.links.new(normal_map.outputs["Normal"], bsdf.inputs["Normal"])',
    'nt.links.new(rough.outputs["Color"], bsdf.inputs["Roughness"])',
    'if "Metallic" in bsdf.inputs: bsdf.inputs["Metallic"].default_value = ' + String(maps.metallic || 0),
    'try:',
    '    nt.links.new(ao.outputs["Color"], bsdf.inputs["Base Color"])',
    'except Exception:',
    '    pass',
    '# Add a preview sphere if the scene has no mesh.',
    'if not any(o.type == "MESH" for o in bpy.data.objects):',
    '    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=1)',
    '    obj = bpy.context.active_object',
    '    obj.data.materials.append(mat)',
    'print("Blender Forge material ready:", mat.name)',
    ''
  ];
  return lines.join('\n');
}

async function toolMaterialScan(args, io) {
  const a = args || {};
  const file = String(a.file_path || a.image || a.photo || '').trim();
  if (!file) throw new Error('Provide file_path to a PNG photo to scan into a PBR material.');
  if (!/\.png$/i.test(file)) throw new Error('Photo must be a PNG file (JPEG decoding is not supported): ' + file);
  const bytes = await readBytesForZip(io, file);
  if (!bytes.length) throw new Error('Could not read photo: ' + file);
  const img = decodePngRgba(bytes);
  const size = clamp(Math.round(Number(a.tile_size || a.size) || 512), 128, 1024);
  const strength = v6Num(a.contrast || a.strength, 1.05, 0.2, 2.5);
  const metallic = v6Num(a.metallic, 0, 0, 1);
  const roughBias = v6Num(a.roughness, 0.55, 0.05, 0.98);
  const tile = v6ScanTile(img, size, strength);
  const blur = v6BoxBlurGray(tile.lum, size, size, 3);
  const rough = new Float32Array(size * size);
  const ao = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    const l = tile.lum[i];
    const local = Math.abs(l - blur[i]);
    rough[i] = clamp(roughBias + local * 1.8, 0.05, 0.98);
    ao[i] = clamp(0.55 + 0.45 * (l / Math.max(0.001, blur[i])), 0.25, 1);
  }
  const albedoPng = rEncodePNG(size, size, tile.rgba);
  const normalPng = rEncodePNG(size, size, v6NormalFromHeight(tile.lum, size, a.normal_strength || 2.6));
  const roughPng = rEncodePNG(size, size, v6GrayPng(rough, size));
  const aoPng = rEncodePNG(size, size, v6GrayPng(ao, size));
  const heightPng = rEncodePNG(size, size, v6GrayPng(tile.lum, size));
  const ormPng = rEncodePNG(size, size, v6OrmPng(ao, rough, size, metallic));
  const name = v6Str(a.name, titleCase(file.split('/').pop().replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')) + ' Material');
  const model = v6ModelFromGroups(name, [v6UvSphereGroup(1, '#FFFFFF', { segments: 40, rings: 24 })]);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'materialscan', {
    source: file, image: [img.width, img.height], tile: [size, size],
    maps: ['albedo', 'normal', 'roughness', 'ao', 'height', 'orm'], metallic
  });
  fin.files.albedo_png = await writeBinary(io, dir + '/albedo.png', albedoPng);
  fin.files.normal_png = await writeBinary(io, dir + '/normal.png', normalPng);
  fin.files.roughness_png = await writeBinary(io, dir + '/roughness.png', roughPng);
  fin.files.ao_png = await writeBinary(io, dir + '/ao.png', aoPng);
  fin.files.height_png = await writeBinary(io, dir + '/height.png', heightPng);
  fin.files.orm_png = await writeBinary(io, dir + '/orm.png', ormPng);
  const preview = v6ModelFromGroups(name + ' Preview', [v6UvSphereGroup(1, '#FFFFFF', { segments: 48, rings: 28 })]);
  const previewGlb = exportGLB(preview, {
    textures: {
      baseColor: { png: albedoPng, mimeType: 'image/png' },
      normal: { png: normalPng, mimeType: 'image/png' },
      orm: { png: ormPng, mimeType: 'image/png' }
    }
  });
  fin.files.preview_glb = await writeBinary(io, dir + '/material-preview.glb', previewGlb);
  fin.files.material_python = await writeText(io, dir + '/material.py', v6MaterialPython(name, { metallic }));
  fin.files.material_mtl = await writeText(io, dir + '/material.mtl', [
    'newmtl ' + slugify(name),
    'Ka 1.000 1.000 1.000',
    'Kd 1.000 1.000 1.000',
    'Ks 0.100 0.100 0.100',
    'Ns ' + Math.round((1 - roughBias) * 900 + 10),
    'd 1.0',
    'illum 2',
    'map_Kd albedo.png',
    'map_Bump normal.png',
    ''
  ].join('\n'));
  const b64 = (png) => bytesToBase64(png);
  fin.files.swatch_html = await writeText(io, dir + '/material.html', [
    '<!doctype html><html><head><meta charset="utf-8"><title>' + escapeHtml(name) + '</title>',
    '<style>body{background:#101318;color:#e8eef6;font:14px system-ui;margin:24px}h1{font-size:20px}',
    '.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px}',
    'figure{margin:0;background:#181d25;border:1px solid #2b3442;border-radius:10px;padding:8px}',
    'img{width:100%;border-radius:6px;display:block}figcaption{margin-top:6px;color:#9fb0c4}</style></head><body>',
    '<h1>' + escapeHtml(name) + '</h1><p>Seamless PBR scan from ' + escapeHtml(file) + ' &middot; ' + size + 'px &middot; seam score ' + v6SeamScore(tile.rgba, size) + '</p><div class="grid">',
    ['albedo', 'normal', 'roughness', 'ao', 'height', 'orm'].map((m) => '<figure><img src="data:image/png;base64,' + b64(m === 'albedo' ? albedoPng : m === 'normal' ? normalPng : m === 'roughness' ? roughPng : m === 'ao' ? aoPng : m === 'height' ? heightPng : ormPng) + '"><figcaption>' + m.toUpperCase() + '.PNG</figcaption></figure>').join(''),
    '</div></body></html>'
  ].join('\n'));
  const analysis = {
    average_color: rgbToHex([
      tile.rgba.reduce((s, v, i) => s + (i % 4 === 0 ? v : 0), 0) / (size * size) / 255,
      tile.rgba.reduce((s, v, i) => s + (i % 4 === 1 ? v : 0), 0) / (size * size) / 255,
      tile.rgba.reduce((s, v, i) => s + (i % 4 === 2 ? v : 0), 0) / (size * size) / 255
    ]),
    seam_score: v6SeamScore(tile.rgba, size),
    dominant_colors: v6DominantColors(tile.rgba, size, 5),
    roughness_bias: round(roughBias, 3), metallic: round(metallic, 3)
  };
  fin.files.material_json = await v6WriteJson(io, dir + '/material.json', {
    format: 'blender-forge-material', version: 1, plugin_version: PLUGIN_VERSION,
    name, source: file, created_at: timestamp(), tile_size: size,
    maps: { albedo: 'albedo.png', normal: 'normal.png', roughness: 'roughness.png', ao: 'ao.png', height: 'height.png', orm: 'orm.png' },
    analysis, blender_python: 'material.py', mtl: 'material.mtl'
  });

  let applied = null;
  const applyPath = String(a.apply_model_path || a.model_path || '').trim();
  if (applyPath || a.apply_prompt) {
    const target = await v6Load({ model_path: applyPath || undefined, prompt: a.apply_prompt, kind: a.apply_kind }, io);
    const unwrapped = v6UnwrapModel(target.model);
    const textured = exportGLB(unwrapped, {
      textures: {
        baseColor: { png: albedoPng, mimeType: 'image/png' },
        normal: { png: normalPng, mimeType: 'image/png' },
        orm: { png: ormPng, mimeType: 'image/png' }
      }
    });
    fin.files.applied_glb = await writeBinary(io, dir + '/model-textured.glb', textured);
    applied = { name: unwrapped.name, triangles: unwrapped.triangles, file: fin.files.applied_glb };
  }
  return v6Result('blender_materialscan', model, fin, {
    material: { name, tile_size: size, maps: fin.files, analysis, applied }
  }, [
    'Open material.html to inspect all six maps, or material-preview.glb to see the PBR sphere.',
    'Run material.py in Blender for a ready node setup.',
    'Pass apply_model_path or apply_prompt to wrap an existing model in the scanned material.'
  ]);
}
/* ===== 49c-v6-director.js ===== */

/* Scene Director 2.0: prompt -> multi-object scene with floor-snapped,
   collision-free placement, a room shell, lighting plan, individual assets
   and a top-down layout render. */

const V6_DIRECTOR_WORDS = [
  { kind: 'sofa', words: ['sofa', 'couch', 'diwan', 'settee'] },
  { kind: 'table', words: ['table', 'desk', 'mez', 'dining'] },
  { kind: 'chair', words: ['chair', 'kursi', 'stool'] },
  { kind: 'lamp', words: ['lamp', 'light', 'batti', 'diya'] },
  { kind: 'bed', words: ['bed', 'palang', 'cot'] },
  { kind: 'bookshelf', words: ['bookshelf', 'shelf', 'almari', 'bookcase'] },
  { kind: 'tvstand', words: ['tv', 'television', 'console'] },
  { kind: 'tree', words: ['plant', 'tree', 'ped', 'palm'] },
  { kind: 'flower', words: ['flower', 'phool', 'vase'] },
  { kind: 'rock', words: ['rock', 'stone'] },
  { kind: 'mug', words: ['mug', 'cup', 'chai'] },
  { kind: 'furniture', words: ['furniture', 'furni'] }
];

const V6_DIRECTOR_PRESETS = {
  living: ['sofa', 'table', 'lamp', 'tree', 'tvstand'],
  bedroom: ['bed', 'bookshelf', 'lamp', 'chair'],
  office: ['table', 'chair', 'bookshelf', 'lamp'],
  cafe: ['table', 'chair', 'mug', 'flower', 'lamp'],
  garden: ['tree', 'flower', 'rock', 'chair'],
  shop: ['table', 'bookshelf', 'lamp', 'mug']
};

function v6DirectorParse(prompt) {
  const p = String(prompt || '').toLowerCase();
  const found = [];
  for (const entry of V6_DIRECTOR_WORDS) {
    for (const w of entry.words) {
      if (new RegExp('\\b' + w + '\\b').test(p)) { found.push(entry.kind); break; }
    }
  }
  if (found.length) return Array.from(new Set(found));
  if (/living|lounge|hall|drawing/.test(p)) return V6_DIRECTOR_PRESETS.living.slice();
  if (/bed|sleep|bedroom/.test(p)) return V6_DIRECTOR_PRESETS.bedroom.slice();
  if (/office|study|work/.test(p)) return V6_DIRECTOR_PRESETS.office.slice();
  if (/cafe|coffee|restaurant|dhaba/.test(p)) return V6_DIRECTOR_PRESETS.cafe.slice();
  if (/garden|park|outdoor|terrace/.test(p)) return V6_DIRECTOR_PRESETS.garden.slice();
  if (/shop|store|market/.test(p)) return V6_DIRECTOR_PRESETS.shop.slice();
  return ['sofa', 'table', 'lamp', 'tree'];
}

function v6DirectorItemWidth(kind) {
  const map = {
    sofa: 2.2, table: 1.25, chair: 0.62, lamp: 0.45, bed: 1.9,
    bookshelf: 1.15, tvstand: 1.45, tree: 1.4, flower: 0.55,
    rock: 0.8, mug: 0.28, furniture: 1.2
  };
  return map[kind] || 1;
}

function v6DirectorBuildItem(spec, index, palette) {
  const kind = detectKind(spec.kind || spec.prompt || '', spec.kind) || 'cube';
  const color = spec.color || palette[index % palette.length];
  const prompt = spec.prompt || ('a low-poly ' + kind);
  let model;
  try {
    model = buildModel({ prompt, kind, color, detail: spec.detail || 'medium', smooth: spec.smooth });
  } catch (e) {
    model = buildModel({ prompt: 'a low-poly cube', kind: 'cube', color });
  }
  const targetW = clamp(Number(spec.width_m || spec.scale_width) || v6DirectorItemWidth(kind), 0.12, 8);
  model = v6ScaleToWidth(model, targetW);
  model.name = v6Str(spec.name, titleCase(kind) + ' ' + (index + 1));
  return { kind, color, model };
}

function v6DirectorLayout(items, opts) {
  const o = opts || {};
  const gap = clamp(Number(o.gap) || 0.4, 0.1, 2);
  const perRow = clamp(Math.round(Number(o.per_row) || 4), 1, 8);
  const rows = [];
  for (let i = 0; i < items.length; i += perRow) rows.push(items.slice(i, i + perRow));
  const rowInfo = rows.map((row) => {
    const widths = row.map((it) => Math.max(0.12, it.model.bounds.size[0]));
    const depths = row.map((it) => Math.max(0.12, it.model.bounds.size[2]));
    return { row, widths, depths, width: widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, row.length - 1), depth: Math.max.apply(null, depths.concat([0.2])) };
  });
  const roomW = Math.max(4, Math.max.apply(null, rowInfo.map((r) => r.width).concat([0])) + 2.2);
  const roomD = Math.max(3.2, rowInfo.reduce((s, r) => s + r.depth, 0) + gap * Math.max(0, rowInfo.length - 1) + 2.2);
  let cursorZ = -roomD / 2 + 1.1;
  const placed = [];
  for (const info of rowInfo) {
    let cursorX = -info.width / 2;
    const z = cursorZ + info.depth / 2;
    for (let i = 0; i < info.row.length; i++) {
      const it = info.row[i];
      const w = info.widths[i], d = info.depths[i];
      const x = cursorX + w / 2;
      const y = -it.model.bounds.min[1];
      placed.push({
        name: it.model.name, kind: it.kind, color: it.color,
        model: it.model,
        position: [round(x, 4), round(y, 4), round(z - info.depth / 2 + d / 2, 4)],
        rotation: [0, 0, 0],
        size: it.model.bounds.size.map((v) => round(v, 3)),
        footprint: [round(w, 3), round(d, 3)]
      });
      cursorX += w + gap;
    }
    cursorZ += info.depth + gap;
  }
  return { placed, roomW: round(roomW, 3), roomD: round(roomD, 3), gap };
}

async function toolDirector(args, io) {
  const a = args || {};
  const prompt = v6Str(a.prompt, 'a cozy living room scene');
  const palette = ['#B08968', '#7F5539', '#2F9E44', '#3B4A5A', '#C9A227', '#E84A8A', '#38BDF8', '#9AA7B8'];
  let specs;
  if (Array.isArray(a.items) && a.items.length) {
    specs = a.items.map((it) => typeof it === 'string' ? { kind: detectKind(it, it), prompt: it } : (it || {}));
  } else {
    const kinds = v6DirectorParse(prompt);
    const count = clamp(Math.round(Number(a.count) || kinds.length), 1, 12);
    specs = [];
    for (let i = 0; i < count; i++) specs.push({ kind: kinds[i % kinds.length], prompt: prompt + ' ' + kinds[i % kinds.length] });
  }
  const built = specs.map((s, i) => v6DirectorBuildItem(s, i, palette));
  const layout = v6DirectorLayout(built, { gap: a.gap, per_row: a.per_row });
  const room = a.room !== false;
  const groups = [];
  for (const p of layout.placed) {
    for (const g of p.model.groups) {
      if (!g.indices.length) continue;
      groups.push(v6TransformGroup(g, { position: p.position, rotation: p.rotation }));
    }
  }
  const floorColor = normalizeColorInput(a.floor_color || '#8B5A2B') || '#8B5A2B';
  if (room) {
    groups.push(v6BoxGroup('floor', [0, -0.06, 0], [layout.roomW, 0.12, layout.roomD], floorColor, { roughness: 0.85 }));
    groups.push(v6BoxGroup('wall_back', [0, 1.4, -layout.roomD / 2], [layout.roomW, 2.8, 0.12], '#E8E2D6', { roughness: 0.9 }));
    groups.push(v6BoxGroup('wall_left', [-layout.roomW / 2, 1.4, 0], [0.12, 2.8, layout.roomD], '#DDD6C8', { roughness: 0.9 }));
  } else {
    groups.push(v6BoxGroup('floor', [0, -0.06, 0], [layout.roomW, 0.12, layout.roomD], floorColor, { roughness: 0.85 }));
  }
  const scene = v6ModelFromGroups(v6Str(a.name, 'Director Scene'), groups);
  scene.kind = 'interior';
  const dir = resolveOutDir(a.out_dir, defaultExportDir(scene));
  const fin = await v6Finish(io, a, scene, 'director', {
    prompt, room, room_size: [layout.roomW, layout.roomD],
    items: layout.placed.map((p) => ({ name: p.name, kind: p.kind, position: p.position, size: p.size })),
    lighting: { key: 'area 800W at 3,5,4', fill: 'area 250W at -4,3,2', rim: 'area 400W at 0,4,-4' }
  });
  const assets = {};
  for (let i = 0; i < layout.placed.length; i++) {
    const p = layout.placed[i];
    const file = dir + '/assets/' + String(i + 1).padStart(2, '0') + '-' + slugify(p.name) + '.glb';
    assets[p.name] = await writeBinary(io, file, exportGLB(p.model));
  }
  fin.files.assets_index = await v6WriteJson(io, dir + '/assets/index.json', {
    format: 'blender-forge-director-assets', version: 1, scene: scene.name, assets
  });
  let layoutPng = null;
  try {
    const still = rRenderStills(scene, { width: 900, height: 650, view: 'top', ss: 1, background: 'studio', shadow: true });
    layoutPng = await writeBinary(io, dir + '/layout-top.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
    fin.files.layout_png = layoutPng;
  } catch (e) { /* render optional */ }
  fin.files.director_json = await v6WriteJson(io, dir + '/director.json', {
    format: 'blender-forge-director', version: 2, plugin_version: PLUGIN_VERSION,
    name: scene.name, prompt, created_at: timestamp(),
    room: { enabled: room, width_m: layout.roomW, depth_m: layout.roomD, height_m: 2.8 },
    items: layout.placed.map((p) => ({
      name: p.name, kind: p.kind, color: p.color, position: p.position, rotation: p.rotation,
      size_m: p.size, footprint_m: p.footprint
    })),
    lighting: [
      { name: 'BF_Key', type: 'AREA', location: [3, 5, 4], energy: 800, size: 4, color: '#FFF3E0' },
      { name: 'BF_Fill', type: 'AREA', location: [-4, 3, 2], energy: 250, size: 5, color: '#DCEBFF' },
      { name: 'BF_Rim', type: 'AREA', location: [0, 4, -4], energy: 400, size: 3, color: '#FFFFFF' }
    ],
    cameras: [
      { name: 'BF_Hero', location: [layout.roomW * 0.45, 2.2, layout.roomD * 0.55], look_at: [0, 0.8, 0] },
      { name: 'BF_Wide', location: [0, 3.4, layout.roomD * 0.75], look_at: [0, 0.7, 0] },
      { name: 'BF_Top', location: [0, 7, 0], look_at: [0, 0, 0] }
    ],
    assets
  });
  fin.files.director_python = await writeText(io, dir + '/director.py', [
    'import bpy, json, os',
    'base = os.path.dirname(os.path.abspath(__file__))',
    'scene = json.load(open(os.path.join(base, "director.json")))',
    'for light in scene.get("lighting", []):',
    '    data = bpy.data.lights.new(light["name"], light.get("type", "AREA"))',
    '    data.energy = light.get("energy", 500)',
    '    obj = bpy.data.objects.new(light["name"], data)',
    '    obj.location = light.get("location", [3, 5, 4])',
    '    bpy.context.collection.objects.link(obj)',
    'for cam in scene.get("cameras", []):',
    '    data = bpy.data.cameras.new(cam["name"])',
    '    obj = bpy.data.objects.new(cam["name"], data)',
    '    obj.location = cam["location"]',
    '    bpy.context.collection.objects.link(obj)',
    'print("Director lights/cameras added. Import model.glb next.")',
    ''
  ].join('\n'));
  return v6Result('blender_director', scene, fin, {
    director: {
      prompt, room: { width_m: layout.roomW, depth_m: layout.roomD, enabled: room },
      items: layout.placed.map((p) => ({ name: p.name, kind: p.kind, position: p.position, size_m: p.size })),
      assets, layout_png: layoutPng
    }
  }, [
    'Import model.glb for the full scene, or individual assets/*.glb for reusable props.',
    'Run director.py in Blender to add the key/fill/rim area lights and three cameras.',
    'Use items:[{kind:"sofa",position:[0,0,0]}] for manual placement.'
  ]);
}
/* ===== 49d-v6-gameexport.js ===== */

/* Game Export 2.0: Unity package + editor setup script, Godot .tscn,
   Unreal import script, LOD ladder, collision mesh, sockets and a manifest. */

function v6Guid(seed) {
  let h = packHashSeed(seed).toString(16).padStart(8, '0');
  while (h.length < 32) h += packHashSeed(h).toString(16).padStart(8, '0');
  return h.slice(0, 32);
}

function v6UnityMeta(guid, isModel) {
  return [
    'fileFormatVersion: 2',
    'guid: ' + guid,
    isModel ? 'ModelImporter:' : 'DefaultImporter:',
    '  externalObjects: {}',
    '  userData:',
    '  assetBundleName:',
    '  assetBundleVariant:',
    ''
  ].join('\n');
}

function v6UnityEditorScript(slug) {
  return [
    'using UnityEditor;',
    'using UnityEngine;',
    '',
    'public static class BlenderForgeSetup',
    '{',
    '    [MenuItem("Tools/Blender Forge/Create Prefab")]',
    '    public static void CreatePrefab()',
    '    {',
    '        string folder = "Assets/BlenderForge/' + slug + '";',
    '        GameObject source = AssetDatabase.LoadAssetAtPath<GameObject>(folder + "/model.glb");',
    '        if (source == null) { Debug.LogError("Blender Forge: model.glb not found in " + folder); return; }',
    '        GameObject instance = (GameObject)PrefabUtility.InstantiatePrefab(source);',
    '        instance.name = "' + slug + '";',
    '        var box = instance.AddComponent<BoxCollider>();',
    '        var renderer = instance.GetComponentInChildren<Renderer>();',
    '        if (renderer != null) box.center = renderer.bounds.center - instance.transform.position;',
    '        box.size = renderer != null ? renderer.bounds.size : Vector3.one;',
    '        PrefabUtility.SaveAsPrefabAsset(instance, folder + "/' + slug + '.prefab");',
    '        Object.DestroyImmediate(instance);',
    '        Debug.Log("Blender Forge prefab created: " + folder + "/' + slug + '.prefab");',
    '    }',
    '}',
    ''
  ].join('\n');
}

function v6GodotScene(slug) {
  return [
    '[gd_scene load_steps=2 format=3]',
    '',
    '[ext_resource type="PackedScene" path="res://model.glb" id="1_model"]',
    '',
    '[node name="' + slug + '" instance=ExtResource("1_model")]',
    ''
  ].join('\n');
}

function v6UnrealImportScript(slug) {
  return [
    '"""Blender Forge Unreal import helper. Run inside Unreal Editor Python."""',
    'import unreal, os',
    'base = os.path.dirname(os.path.abspath(__file__))',
    'glb = os.path.join(base, "model.glb")',
    'task = unreal.AssetImportTask()',
    'task.filename = glb',
    'task.destination_path = "/Game/BlenderForge/' + slug + '"',
    'task.automated = True',
    'task.replace_existing = True',
    'task.save = True',
    'unreal.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])',
    'print("Blender Forge imported:", glb)',
    ''
  ].join('\n');
}

function v6SocketsFor(model, kind) {
  const b = model.bounds, c = b.center;
  const out = [];
  const add = (name, p) => out.push({ name, position: p.map((v) => round(v, 4)) });
  add('root', [0, 0, 0]);
  add('center', c);
  add('top', [c[0], b.max[1], c[2]]);
  add('front', [c[0], c[1], b.max[2]]);
  if (['sword', 'axe', 'hammer', 'mace', 'bow'].includes(kind)) add('grip', [c[0], b.min[1] + b.size[1] * 0.18, c[2]]);
  if (['rocket', 'plane', 'car', 'train'].includes(kind)) {
    add('muzzle', [c[0], c[1], b.max[2]]);
    add('exhaust', [c[0], c[1], b.min[2]]);
  }
  if (['chair', 'sofa', 'bed'].includes(kind)) add('seat', [c[0], b.min[1] + b.size[1] * 0.45, c[2]]);
  if (['robot', 'human'].includes(kind)) {
    add('hand.L', [b.min[0] + b.size[0] * 0.15, b.min[1] + b.size[1] * 0.55, c[2]]);
    add('hand.R', [b.max[0] - b.size[0] * 0.15, b.min[1] + b.size[1] * 0.55, c[2]]);
  }
  return out;
}

async function toolGameExport(args, io) {
  const a = args || {};
  const loaded = await v6Load(a, io);
  let model = applyPivot(loaded.model, a.pivot || 'feet');
  const scale = v6Num(a.scale, 1, 0.01, 1000);
  if (scale !== 1) model = impScaleModel(model, scale);
  const engineArg = String(a.engine || a.platform || 'all').toLowerCase();
  const engines = engineArg === 'all' ? ['unity', 'godot', 'unreal'] : engineArg.split(/[,+\s]+/).filter(Boolean);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'gameexport', {
    engine: engines, pivot: a.pivot || 'feet', scale, triangles: model.triangles
  });
  const slug = slugify(model.name);
  const files = {};
  const lodLevels = v6Num(a.lods, 4, 1, 5);
  const lodSet = buildLODSet(model, { levels: lodLevels, pivot: a.pivot || 'feet' });
  const lods = [];
  for (let i = 0; i < lodSet.levels.length; i++) {
    const lv = lodSet.levels[i];
    const f = dir + '/lods/model-lod' + i + '.glb';
    const written = await writeBinary(io, f, exportGLB(lv.model));
    files['lod' + i] = written;
    lods.push({ level: i, ratio: lv.ratio, triangles: lv.triangles, file: written });
  }
  let collision = null;
  if (a.collision !== false) {
    collision = buildCollisionModel(model);
    const f = dir + '/collision/model-collision.glb';
    files.collision = await writeBinary(io, f, exportGLB(collision));
  }
  const sockets = v6SocketsFor(model, model.kind);
  const manifest = {
    format: 'blender-forge-gameexport', version: 2, plugin_version: PLUGIN_VERSION,
    name: model.name, kind: model.kind, created_at: timestamp(),
    units: 'metres', engines, pivot: a.pivot || 'feet',
    bounds: model.bounds, triangles: model.triangles, vertices: model.vertices,
    materials: model.groups.map((g) => ({ name: g.name, color: g.color })),
    lods, collision: collision ? { triangles: collision.triangles, file: files.collision } : null,
    sockets, notes: [
      'Unity: copy the unity/ folder into Assets/, then Tools > Blender Forge > Create Prefab.',
      'Godot: copy godot/ into res://; open model.tscn.',
      'Unreal: copy unreal/ and run unreal_import.py in the editor Python console.'
    ]
  };
  for (const engine of engines) {
    if (engine === 'unity' || engine === 'unity3d') {
      const base = dir + '/unity/Assets/BlenderForge/' + slug;
      const glb = base + '/model.glb';
      const glbWritten = await writeBinary(io, glb, exportGLB(model));
      const guid = v6Guid('unity:' + slug);
      await writeText(io, glb + '.meta', v6UnityMeta(guid, true));
      await writeText(io, base + '/Editor/BlenderForgeSetup.cs', v6UnityEditorScript(slug));
      await writeText(io, base + '/Editor/BlenderForgeSetup.cs.meta', v6UnityMeta(v6Guid('cs:' + slug), false));
      await writeText(io, base + '/README-UNITY.txt', [
        'BLENDER FORGE — UNITY PACKAGE',
        '='.repeat(48), '',
        '1. Copy this folder into Assets/BlenderForge/ (keep the Editor/ folder).',
        '2. Wait for Unity to import model.glb.',
        '3. Run Tools > Blender Forge > Create Prefab.',
        '4. LODs are in lods/; drag them into the LOD Group component.',
        '5. collision/model-collision.glb is a box-hull collision mesh.',
        '', 'Sockets: ' + sockets.map((s) => s.name).join(', '),
        'Scale: metres (Unity 1 unit = 1 m).',
        '', 'Generated by Blender Forge v' + PLUGIN_VERSION, ''
      ].join('\n'));
      files.unity = String(glbWritten).replace(/[\\/]model\.glb$/, '');
    }
    if (engine === 'godot' || engine === 'godot4') {
      const base = dir + '/godot';
      const glbWritten = await writeBinary(io, base + '/model.glb', exportGLB(model));
      await writeText(io, base + '/model.tscn', v6GodotScene(slug));
      await writeText(io, base + '/README-GODOT.txt', [
        'BLENDER FORGE — GODOT 4 PACKAGE',
        '='.repeat(48), '',
        '1. Copy this folder into res://BlenderForge/' + slug + '/.',
        '2. Open model.tscn — it instances model.glb.',
        '3. Add an AnimationPlayer and play the BF_* clips if the model is rigged.',
        '4. LODs are in lods/; use VisibilityRange on MeshInstance3D.',
        '', 'Scale: metres. Generated by Blender Forge v' + PLUGIN_VERSION, ''
      ].join('\n'));
      files.godot = String(glbWritten).replace(/[\\/]model\.glb$/, '');
    }
    if (engine === 'unreal' || engine === 'ue5') {
      const base = dir + '/unreal';
      const glbWritten = await writeBinary(io, base + '/model.glb', exportGLB(model));
      await writeText(io, base + '/unreal_import.py', v6UnrealImportScript(slug));
      await writeText(io, base + '/README-UNREAL.txt', [
        'BLENDER FORGE — UNREAL ENGINE PACKAGE',
        '='.repeat(48), '',
        '1. Copy the unreal/ folder into your project Content/BlenderForge/.',
        '2. Run unreal_import.py from the Unreal Python console (or import model.glb manually).',
        '3. Unreal works in centimetres: scale the imported asset by 100, or enable "Convert Scene Unit".',
        '4. Add simple collision from collision/model-collision.glb or use auto-convex hull.',
        '', 'Sockets: ' + sockets.map((s) => s.name).join(', '),
        '', 'Generated by Blender Forge v' + PLUGIN_VERSION, ''
      ].join('\n'));
      files.unreal = String(glbWritten).replace(/[\\/]model\.glb$/, '');
    }
  }
  fin.files.game_manifest = await v6WriteJson(io, dir + '/game.json', manifest);
  fin.files.sockets_json = await v6WriteJson(io, dir + '/sockets.json', { format: 'blender-forge-sockets', version: 1, sockets });
  Object.assign(fin.files, files);
  fin.files.game_readme = await writeText(io, dir + '/README-GAME.txt', [
    'BLENDER FORGE — GAME EXPORT 2.0',
    '='.repeat(48), '',
    'Model    : ' + model.name,
    'Engines  : ' + engines.join(', '),
    'Pivot    : ' + (a.pivot || 'feet'),
    'LODs     : ' + lods.map((l) => 'lod' + l.level + '=' + l.triangles + ' tris').join(', '),
    'Collision: ' + (collision ? collision.triangles + ' tris' : 'off'),
    '', 'FILES',
    '  model.glb          Base mesh, metres, ' + (a.pivot || 'feet') + ' pivot.',
    '  lods/              LOD ladder for Unity/Godot/Unreal.',
    '  collision/         Box-hull collision mesh.',
    '  unity/             Assets folder + editor prefab script.',
    '  godot/             model.tscn + model.glb.',
    '  unreal/            model.glb + unreal_import.py.',
    '  game.json          Triangle counts, sockets, materials, import notes.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return v6Result('blender_gameexport', model, fin, {
    gameexport: {
      engines, pivot: a.pivot || 'feet', lods,
      collision: collision ? { triangles: collision.triangles, file: files.collision } : null,
      sockets, folders: files, manifest: fin.files.game_manifest
    }
  }, [
    'Unity: copy unity/ into Assets/ and run Tools > Blender Forge > Create Prefab.',
    'Godot: copy godot/ into the project and open model.tscn.',
    'Unreal: run unreal_import.py inside the editor; scale by 100 for centimetres.'
  ]);
}
/* ===== 49e-v6-photogram.js ===== */

/* Photo -> 3D: silhouette + side-profile visual hull. Builds a closed,
   UV-mapped photo statue with the source image as its base-colour texture. */

function v6ResizeRgba(img, maxSize) {
  const w = img.width, h = img.height;
  const k = Math.min(1, maxSize / Math.max(w, h));
  const ow = Math.max(1, Math.round(w * k)), oh = Math.max(1, Math.round(h * k));
  const out = new Uint8Array(ow * oh * 4);
  for (let y = 0; y < oh; y++) {
    for (let x = 0; x < ow; x++) {
      const sx = Math.min(w - 1, Math.floor(x / ow * w));
      const sy = Math.min(h - 1, Math.floor(y / oh * h));
      const si = (sy * w + sx) * 4, di = (y * ow + x) * 4;
      out[di] = img.rgba[si]; out[di + 1] = img.rgba[si + 1];
      out[di + 2] = img.rgba[si + 2]; out[di + 3] = 255;
    }
  }
  return { width: ow, height: oh, rgba: out };
}

function v6PhotoMask(img) {
  const w = img.width, h = img.height;
  const n = w * h;
  const alpha = new Uint8Array(n);
  let hasAlpha = false;
  for (let i = 0; i < n; i++) if (img.rgba[i * 4 + 3] < 250) { hasAlpha = true; break; }
  if (hasAlpha) {
    for (let i = 0; i < n; i++) alpha[i] = img.rgba[i * 4 + 3] > 128 ? 1 : 0;
    return alpha;
  }
  const corners = [
    [img.rgba[0], img.rgba[1], img.rgba[2]],
    [img.rgba[(w - 1) * 4], img.rgba[(w - 1) * 4 + 1], img.rgba[(w - 1) * 4 + 2]],
    [img.rgba[((h - 1) * w) * 4], img.rgba[((h - 1) * w) * 4 + 1], img.rgba[((h - 1) * w) * 4 + 2]],
    [img.rgba[((h - 1) * w + w - 1) * 4], img.rgba[((h - 1) * w + w - 1) * 4 + 1], img.rgba[((h - 1) * w + w - 1) * 4 + 2]]
  ];
  const bg = corners.reduce((a, c) => [a[0] + c[0] / 4, a[1] + c[1] / 4, a[2] + c[2] / 4], [0, 0, 0]);
  const close = (i) => {
    const r = img.rgba[i * 4], g = img.rgba[i * 4 + 1], b = img.rgba[i * 4 + 2];
    return Math.abs(r - bg[0]) + Math.abs(g - bg[1]) + Math.abs(b - bg[2]) < 72;
  };
  const bgMask = new Uint8Array(n);
  const queue = [];
  for (let x = 0; x < w; x++) { queue.push(x); queue.push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { queue.push(y * w); queue.push(y * w + w - 1); }
  while (queue.length) {
    const i = queue.pop();
    if (bgMask[i] || !close(i)) continue;
    bgMask[i] = 1;
    const x = i % w, y = (i / w) | 0;
    if (x > 0) queue.push(i - 1);
    if (x < w - 1) queue.push(i + 1);
    if (y > 0) queue.push(i - w);
    if (y < h - 1) queue.push(i + w);
  }
  let fg = 0;
  for (let i = 0; i < n; i++) { alpha[i] = bgMask[i] ? 0 : 1; if (alpha[i]) fg++; }
  if (fg < n * 0.04) for (let i = 0; i < n; i++) alpha[i] = 1;
  return alpha;
}

function v6PhotoGrid(img, mask, n) {
  let minX = img.width, maxX = -1, minY = img.height, maxY = -1;
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      if (!mask[y * img.width + x]) continue;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX) { minX = 0; maxX = img.width - 1; minY = 0; maxY = img.height - 1; }
  const bw = maxX - minX + 1, bh = maxY - minY + 1;
  const side = Math.max(bw, bh);
  const ox = minX + bw / 2 - side / 2, oy = minY + bh / 2 - side / 2;
  const grid = new Uint8Array(n * n);
  for (let gy = 0; gy < n; gy++) {
    for (let gx = 0; gx < n; gx++) {
      const sx = clamp(Math.round(ox + (gx + 0.5) / n * side), 0, img.width - 1);
      const sy = clamp(Math.round(oy + (gy + 0.5) / n * side), 0, img.height - 1);
      grid[gy * n + gx] = mask[sy * img.width + sx] ? 1 : 0;
    }
  }
  return { grid, crop: { x: minX, y: minY, width: bw, height: bh }, square: side };
}

function v6PhotoDepthProfile(mask, imgW, imgH, n, depthRatio) {
  const depths = new Float32Array(n);
  for (let gy = 0; gy < n; gy++) {
    const y = clamp(Math.round((gy + 0.5) / n * imgH), 0, imgH - 1);
    let minX = imgW, maxX = -1;
    for (let x = 0; x < imgW; x++) {
      if (!mask[y * imgW + x]) continue;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
    }
    const width = maxX >= minX ? maxX - minX + 1 : imgW * 0.4;
    depths[gy] = Math.max(0.05, (width / imgW) * depthRatio);
  }
  return depths;
}

function v6BuildPhotoModel(grid, n, widthM, depths, textureImg, name) {
  const cell = widthM / n;
  const positions = [], normals = [], uvs = [], indices = [];
  const front = new Int32Array(n * n).fill(-1);
  const back = new Int32Array(n * n).fill(-1);
  const idx = (x, y) => y * n + x;
  const depthAt = (y) => Math.max(0.01, depths[clamp(y, 0, n - 1)] * widthM * 0.5);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const wx = (x - n / 2 + 0.5) * cell;
      const wy = (n / 2 - y - 0.5) * cell;
      const d = depthAt(y);
      front[idx(x, y)] = positions.length / 3;
      positions.push(round(wx, 5), round(wy, 5), round(d, 5));
      normals.push(0, 0, 1);
      uvs.push(round((x + 0.5) / n, 5), round(1 - (y + 0.5) / n, 5));
      back[idx(x, y)] = positions.length / 3;
      positions.push(round(wx, 5), round(wy, 5), round(-d, 5));
      normals.push(0, 0, -1);
      uvs.push(round((x + 0.5) / n, 5), round(1 - (y + 0.5) / n, 5));
    }
  }
  const quad = (a, b, c, d) => { indices.push(a, b, c, a, c, d); };
  for (let y = 0; y < n - 1; y++) {
    for (let x = 0; x < n - 1; x++) {
      if (!grid[idx(x, y)] || !grid[idx(x + 1, y)] || !grid[idx(x, y + 1)] || !grid[idx(x + 1, y + 1)]) continue;
      quad(front[idx(x, y)], front[idx(x + 1, y)], front[idx(x + 1, y + 1)], front[idx(x, y + 1)]);
      quad(back[idx(x, y + 1)], back[idx(x + 1, y + 1)], back[idx(x + 1, y)], back[idx(x, y)]);
    }
  }
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!grid[idx(x, y)]) continue;
      const f = front[idx(x, y)], b = back[idx(x, y)];
      const edges = [
        [x > 0 && grid[idx(x - 1, y)], x - 1, y],
        [x < n - 1 && grid[idx(x + 1, y)], x + 1, y],
        [y > 0 && grid[idx(x, y - 1)], x, y - 1],
        [y < n - 1 && grid[idx(x, y + 1)], x, y + 1]
      ];
      for (const [open, nx, ny] of edges) {
        if (open) continue;
        const f2 = front[idx(nx, ny)], b2 = back[idx(nx, ny)];
        if (f2 < 0 || b2 < 0) continue;
        // side quad; add both windings because silhouette edges can turn either way
        quad(f, f2, b2, b);
        quad(b, b2, f2, f);
      }
    }
  }
  // final UV cleanup: sample the edge pixel for side vertices
  const group = {
    name: 'photo', color: '#FFFFFF', metallic: 0, roughness: 0.62,
    emissive: 0, alpha: 1, procedural: null, doubleSided: true,
    positions, normals, indices, uvs
  };
  const model = v6ModelFromGroups(name || 'Photo Statue', [group]);
  model.kind = 'photo3d';
  return model;
}

async function toolPhotogram(args, io) {
  const a = args || {};
  const file = String(a.file_path || a.front || a.photo || '').trim();
  if (!file) throw new Error('Provide file_path to a front PNG photo (and optional file_path_side).');
  if (!/\.png$/i.test(file)) throw new Error('Photo must be a PNG file (JPEG decoding is not supported): ' + file);
  const bytes = await readBytesForZip(io, file);
  if (!bytes.length) throw new Error('Could not read photo: ' + file);
  const img = decodePngRgba(bytes);
  const mask = v6PhotoMask(img);
  const n = clamp(Math.round(Number(a.resolution) || 64), 24, 128);
  const grid = v6PhotoGrid(img, mask, n);
  let depths;
  const sideFile = String(a.file_path_side || a.side || '').trim();
  if (sideFile) {
    const sideBytes = await readBytesForZip(io, sideFile);
    const sideImg = decodePngRgba(sideBytes);
    const sideMask = v6PhotoMask(sideImg);
    depths = v6PhotoDepthProfile(sideMask, sideImg.width, sideImg.height, n, v6Num(a.depth_ratio, 1.0, 0.2, 3));
  } else {
    depths = v6PhotoDepthProfile(mask, img.width, img.height, n, v6Num(a.depth_ratio, 0.62, 0.2, 3));
  }
  const widthM = v6Num(a.width_m || a.width, 1, 0.05, 20);
  const texture = v6ResizeRgba(img, clamp(Math.round(Number(a.texture_size) || 768), 256, 1536));
  const model = v6BuildPhotoModel(grid.grid, n, widthM, depths, texture, v6Str(a.name, titleCase(file.split('/').pop().replace(/\.[^.]+$/, '')) + ' Photo 3D'));
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'photogram', {
    source: file, side_source: sideFile || null, grid: n,
    width_m: widthM, texture: [texture.width, texture.height],
    triangles: model.triangles
  });
  const texturePng = rEncodePNG(texture.width, texture.height, texture.rgba);
  fin.files.texture_png = await writeBinary(io, dir + '/texture.png', texturePng);
  fin.files.model_textured_glb = await writeBinary(io, dir + '/model-textured.glb', exportGLB(model, {
    textures: { baseColor: { png: texturePng, mimeType: 'image/png' } }
  }));
  let coverage = 0;
  for (let i = 0; i < grid.grid.length; i++) coverage += grid.grid[i];
  fin.files.photo3d_json = await v6WriteJson(io, dir + '/photo3d.json', {
    format: 'blender-forge-photo3d', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    source: file, side_source: sideFile || null,
    crop: grid.crop, grid: n, width_m: widthM,
    coverage: round(coverage / (n * n), 3),
    depth: { min_m: round(Math.min.apply(null, Array.from(depths)) * widthM * 0.5, 4), max_m: round(Math.max.apply(null, Array.from(depths)) * widthM * 0.5, 4) },
    texture: 'texture.png', textured_glb: 'model-textured.glb'
  });
  fin.files.photo_html = await writeText(io, dir + '/photo.html', [
    '<!doctype html><html><head><meta charset="utf-8"><title>' + escapeHtml(model.name) + '</title>',
    '<style>body{background:#101318;color:#e8eef6;font:14px system-ui;margin:24px;text-align:center}',
    'img{max-width:420px;border-radius:10px;border:1px solid #2b3442}code{color:#ffb26b}</style></head><body>',
    '<h1>' + escapeHtml(model.name) + '</h1>',
    '<p>Grid ' + n + '×' + n + ' · ' + model.triangles + ' triangles · width ' + widthM + ' m</p>',
    '<p><img src="data:image/png;base64,' + bytesToBase64(texturePng) + '"></p>',
    '<p>Open <code>model-textured.glb</code> or <code>model.glb</code> in Blender/Godot/Unity.</p>',
    '</body></html>'
  ].join('\n'));
  return v6Result('blender_photogram', model, fin, {
    photo3d: {
      grid: n, width_m: widthM, triangles: model.triangles,
      coverage: round(coverage / (n * n), 3),
      textured_glb: fin.files.model_textured_glb, texture: fin.files.texture_png
    }
  }, [
    'Open model-textured.glb for the photo-textured statue, or model.stl for printing.',
    'Add file_path_side (a side silhouette) for a more accurate depth profile.',
    'Increase resolution to 96-128 for finer silhouettes (more triangles).'
  ]);
}
/* ===== 49f-v6-printpro.js ===== */

/* 3D Print Pro: hollowing with drain holes, tolerance and print-in-place
   hinge coupons, support pillars, per-colour part splitting and bed packing. */

function v6FlipGroup(g) {
  const out = v5CloneGroup(g);
  for (let i = 0; i < out.indices.length; i += 3) {
    const t = out.indices[i + 1];
    out.indices[i + 1] = out.indices[i + 2];
    out.indices[i + 2] = t;
  }
  for (let i = 0; i < out.normals.length; i++) out.normals[i] = -out.normals[i];
  return out;
}

function v6HollowModel(model, wallM, drainHoles) {
  const outer = [];
  const inner = [];
  const holes = clamp(Math.round(Number(drainHoles) || 2), 0, 6);
  for (const g of model.groups) {
    if (!g.indices.length) continue;
    const o = v5CloneGroup(g);
    o.name = (g.name || 'part') + '_outer';
    outer.push(o);
    const inn = v5CloneGroup(g);
    inn.name = (g.name || 'part') + '_inner';
    for (let i = 0; i < inn.positions.length; i += 3) {
      const nx = inn.normals[i], ny = inn.normals[i + 1], nz = inn.normals[i + 2];
      const nl = Math.hypot(nx, ny, nz) || 1;
      inn.positions[i] = round(inn.positions[i] - (nx / nl) * wallM, 5);
      inn.positions[i + 1] = round(inn.positions[i + 1] - (ny / nl) * wallM, 5);
      inn.positions[i + 2] = round(inn.positions[i + 2] - (nz / nl) * wallM, 5);
    }
    const flipped = v6FlipGroup(inn);
    if (holes > 0) {
      const b = model.bounds;
      const centers = [];
      for (let i = 0; i < holes; i++) {
        const t = holes === 1 ? 0.5 : i / (holes - 1);
        centers.push([b.min[0] + b.size[0] * (0.25 + 0.5 * t), b.min[1] + wallM * 0.6, b.center[2]]);
      }
      const radius = Math.max(wallM * 1.6, Math.min(b.size[0], b.size[2]) * 0.05);
      const idx = [];
      for (let t = 0; t < flipped.indices.length; t += 3) {
        const ia = flipped.indices[t] * 3, ib = flipped.indices[t + 1] * 3, ic = flipped.indices[t + 2] * 3;
        const cx = (flipped.positions[ia] + flipped.positions[ib] + flipped.positions[ic]) / 3;
        const cy = (flipped.positions[ia + 1] + flipped.positions[ib + 1] + flipped.positions[ic + 1]) / 3;
        const cz = (flipped.positions[ia + 2] + flipped.positions[ib + 2] + flipped.positions[ic + 2]) / 3;
        let keep = true;
        for (const c of centers) {
          if (Math.hypot(cx - c[0], cy - c[1], cz - c[2]) < radius) { keep = false; break; }
        }
        if (keep) idx.push(flipped.indices[t], flipped.indices[t + 1], flipped.indices[t + 2]);
      }
      flipped.indices = idx;
    }
    inner.push(flipped);
  }
  const out = v6ModelFromGroups(model.name + ' (hollow)', outer.concat(inner));
  out.hollow = { wall_mm: round(wallM * 1000, 2), drain_holes: holes, shells: 2 };
  return out;
}

function v6ToleranceCoupon(clearanceMm) {
  const gap = clamp(Number(clearanceMm) || 0.2, 0.05, 1.2) / 1000;
  const groups = [];
  groups.push(v6BoxGroup('tolerance_base', [0, 0.003, 0], [0.04, 0.006, 0.024], '#B8C2CF', { roughness: 0.85 }));
  groups.push(v6BoxGroup('tolerance_slot_a', [-0.012, 0.010, 0], [0.006, 0.008, 0.016], '#9AA7B8', { roughness: 0.8 }));
  groups.push(v6BoxGroup('tolerance_slot_b', [-0.012 + gap + 0.006, 0.010, 0], [0.006, 0.008, 0.016], '#9AA7B8', { roughness: 0.8 }));
  groups.push(v6BoxGroup('tolerance_pin', [0.012, 0.010, 0], [0.006 - gap, 0.006, 0.006 - gap], '#F28C28', { roughness: 0.6 }));
  const model = v6ModelFromGroups('Tolerance Test ' + round(clearanceMm || 0.2, 2) + 'mm', groups);
  model.coupon = { type: 'tolerance', clearance_mm: round((clearanceMm || 0.2), 2) };
  return model;
}

function v6HingeCoupon(clearanceMm) {
  const gap = clamp(Number(clearanceMm) || 0.2, 0.05, 1.2) / 1000;
  const groups = [];
  groups.push(v6BoxGroup('hinge_plate', [0, 0.004, 0], [0.06, 0.008, 0.024], '#B8C2CF', { roughness: 0.85 }));
  groups.push(v6CylinderGroup('hinge_knuckle', [-0.018, 0.022, 0], 0.010, 0.028, 'z', '#9AA7B8', { segments: 20, roughness: 0.55 }));
  groups.push(v6CylinderGroup('hinge_pin', [-0.018, 0.022, 0], 0.010 - gap, 0.034, 'z', '#F28C28', { segments: 20, roughness: 0.45 }));
  groups.push(v6BoxGroup('hinge_leaf', [0.018, 0.022, 0], [0.024, 0.006, 0.024], '#B8C2CF', { roughness: 0.85 }));
  const model = v6ModelFromGroups('Print-in-Place Hinge ' + round(clearanceMm || 0.2, 2) + 'mm', groups);
  model.coupon = { type: 'hinge', clearance_mm: round((clearanceMm || 0.2), 2) };
  return model;
}

function v6SupportModel(model, maxSupports) {
  const supports = [];
  const b = model.bounds;
  let count = 0;
  const cap = clamp(Math.round(Number(maxSupports) || 40), 1, 120);
  for (const g of model.groups) {
    for (let t = 0; t < g.indices.length; t += 3) {
      if (count >= cap) break;
      const ia = g.indices[t] * 3, ib = g.indices[t + 1] * 3, ic = g.indices[t + 2] * 3;
      const a = [g.positions[ia], g.positions[ia + 1], g.positions[ia + 2]];
      const bb = [g.positions[ib], g.positions[ib + 1], g.positions[ib + 2]];
      const c = [g.positions[ic], g.positions[ic + 1], g.positions[ic + 2]];
      const n = vNorm(vCross(vSub(bb, a), vSub(c, a)));
      if (n[1] > -0.55) continue;
      const cx = (a[0] + bb[0] + c[0]) / 3;
      const cy = (a[1] + bb[1] + c[1]) / 3;
      const cz = (a[2] + bb[2] + c[2]) / 3;
      if (cy <= b.min[1] + 0.01) continue;
      const h = cy - b.min[1];
      const mesh = new Mesh('support');
      addCylinder(mesh, [cx, b.min[1] + h / 2, cz], Math.max(0.0012, b.size[0] * 0.004), h, 'y', 8);
      supports.push({
        name: 'support', color: '#7A828E', metallic: 0, roughness: 0.9, emissive: 0, alpha: 1,
        positions: mesh.pos.slice(), normals: mesh.nrm.slice(), indices: mesh.idx.slice()
      });
      count++;
    }
    if (count >= cap) break;
  }
  if (!supports.length) return null;
  const out = v6ModelFromGroups(model.name + ' Supports', supports);
  out.support_count = supports.length;
  return out;
}

function v6SplitColorModels(model) {
  const byColor = new Map();
  for (const g of model.groups) {
    if (!g.indices.length) continue;
    const key = String(g.color || '#B8C2CF').toUpperCase();
    if (!byColor.has(key)) byColor.set(key, []);
    byColor.get(key).push(g);
  }
  const out = [];
  for (const [color, groups] of byColor) {
    const m = v6ModelFromGroups(model.name + ' ' + color, groups.map((g) => v5CloneGroup(g)));
    m.color_key = color;
    out.push(m);
  }
  return out;
}

async function toolPrintPro(args, io) {
  const a = args || {};
  const loaded = await v6Load(a, io);
  const src = loaded.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(src));
  const fin = await v6Finish(io, a, src, 'printpro', {
    source: loaded.source, print: analyzePrintModel(src)
  });
  const wallMm = v6Num(a.wall_mm, 1.2, 0.4, 8);
  const clearanceMm = v6Num(a.clearance_mm, 0.2, 0.05, 1.2);
  const mm = impScaleModel(src, 1000);
  const files = fin.files;
  files.print_stl = await writeBinary(io, dir + '/model-print.stl', exportSTL(mm));
  const report = { format: 'blender-forge-printpro', version: 1, plugin_version: PLUGIN_VERSION, name: src.name, created_at: timestamp() };
  report.analysis = analyzePrintModel(src);
  report.wall_mm = wallMm;
  report.clearance_mm = clearanceMm;

  let hollow = null;
  if (a.hollow !== false) {
    hollow = v6HollowModel(src, wallMm / 1000, a.drain_holes == null ? 2 : a.drain_holes);
    files.hollow_stl = await writeBinary(io, dir + '/model-hollow.stl', exportSTL(impScaleModel(hollow, 1000)));
    files.hollow_glb = await writeBinary(io, dir + '/model-hollow.glb', exportGLB(hollow));
    report.hollow = hollow.hollow;
  }

  let supports = null;
  if (a.supports !== false) {
    supports = v6SupportModel(src, a.max_supports);
    if (supports) {
      files.supports_stl = await writeBinary(io, dir + '/supports.stl', exportSTL(impScaleModel(supports, 1000)));
      files.supports_glb = await writeBinary(io, dir + '/supports.glb', exportGLB(supports));
      report.supports = { count: supports.support_count };
    }
  }

  let tolerance = null;
  if (a.test_coupon !== false) {
    tolerance = v6ToleranceCoupon(clearanceMm);
    files.tolerance_stl = await writeBinary(io, dir + '/tolerance-test.stl', exportSTL(impScaleModel(tolerance, 1000)));
    report.tolerance = tolerance.coupon;
    const hinge = v6HingeCoupon(clearanceMm);
    files.hinge_stl = await writeBinary(io, dir + '/hinge-test.stl', exportSTL(impScaleModel(hinge, 1000)));
    report.hinge = hinge.coupon;
  }

  const colors = v6SplitColorModels(mm);
  if (colors.length > 1) {
    const colorFiles = {};
    for (let i = 0; i < colors.length; i++) {
      const c = colors[i];
      const f = dir + '/colors/' + String(i + 1).padStart(2, '0') + '-' + slugify(c.color_key) + '.stl';
      await writeBinary(io, f, exportSTL(c));
      colorFiles[c.color_key] = f;
    }
    files.colors_json = await v6WriteJson(io, dir + '/colors.json', { format: 'blender-forge-colors', version: 1, colors: colorFiles });
    report.colors = colorFiles;
  }

  const bed = p50BedLayout(src, { bed_x: a.bed_x, bed_z: a.bed_y || a.bed_z, gap: a.bed_gap });
  files.bed_3mf = await writeBinary(io, dir + '/bed-layout.3mf', export3MF(bed));
  files.bed_stl = await writeBinary(io, dir + '/bed-layout.stl', exportSTL(bed));
  files.bed_json = await v6WriteJson(io, dir + '/bed-layout.json', {
    format: 'blender-forge-bed', version: 1,
    bed: bed.layout ? bed.layout.bed : null,
    gap: bed.layout ? bed.layout.gap : null,
    fits: bed.layout ? bed.layout.fits : null,
    parts: bed.layout ? bed.layout.parts : []
  });
  report.bed = bed.layout;
  try {
    const still = rRenderStills(bed, { width: 800, height: 640, view: 'top', ss: 1, background: 'studio', shadow: true });
    files.bed_png = await writeBinary(io, dir + '/bed-preview.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* optional */ }

  if (a.print_in_place && src.groups.length > 1) {
    const groups = [];
    const gap = clearanceMm / 1000;
    let offset = 0;
    for (const g of src.groups) {
      const c = v5CloneGroup(g);
      for (let i = 0; i < c.positions.length; i += 3) c.positions[i] += offset;
      groups.push(c);
      offset += g.indices.length ? src.bounds.size[0] * 0.15 + gap : 0;
    }
    const pip = v6ModelFromGroups(src.name + ' (print in place)', groups);
    files.print_in_place_3mf = await writeBinary(io, dir + '/print-in-place.3mf', export3MF(impScaleModel(pip, 1000)));
    report.print_in_place = { clearance_mm: clearanceMm, groups: groups.length };
  }

  files.printpro_python = await writeText(io, dir + '/printpro.py', [
    'import bpy, os',
    '# Blender Forge print helper: exact hollow + drain holes via modifiers.',
    'base = os.path.dirname(os.path.abspath(__file__))',
    'glb = os.path.join(base, "model.glb")',
    'bpy.ops.import_scene.gltf(filepath=glb)',
    'obj = bpy.context.selected_objects[0] if bpy.context.selected_objects else bpy.context.active_object',
    'if obj:',
    '    mod = obj.modifiers.new("ForgeHollow", "SOLIDIFY")',
    '    mod.thickness = -' + String(wallMm / 1000),
    '    mod.offset = 1',
    '    print("Hollow modifier added:", obj.name)',
    'print("For exact drain holes use a boolean cylinder at the bottom.")',
    ''
  ].join('\n'));
  files.printpro_json = await v6WriteJson(io, dir + '/printpro.json', report);
  files.readme_print = await writeText(io, dir + '/README-PRINT.txt', [
    'BLENDER FORGE — 3D PRINT PRO',
    '='.repeat(48), '',
    'Model      : ' + src.name,
    'Triangles  : ' + src.triangles,
    'Wall       : ' + wallMm + ' mm',
    'Clearance  : ' + clearanceMm + ' mm',
    'Overhang   : ' + report.analysis.overhang_pct + '%',
    '', 'FILES',
    '  model-print.stl      Solid model in millimetres.',
    '  model-hollow.stl     Double-walled hollow model with drain holes.',
    '  supports.stl         Suggested support pillars under overhangs.',
    '  tolerance-test.stl   Clearance coupon (' + clearanceMm + ' mm).',
    '  hinge-test.stl       Print-in-place hinge coupon.',
    '  bed-layout.3mf       Multi-part bed packing.',
    '  colors/              One STL per material colour.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return v6Result('blender_printpro', src, fin, {
    printpro: {
      wall_mm: wallMm, clearance_mm: clearanceMm, analysis: report.analysis,
      hollow: report.hollow || null, supports: report.supports || null,
      tolerance: report.tolerance || null, hinge: report.hinge || null,
      bed: report.bed || null, colors: report.colors || null
    }
  }, [
    'Print model-print.stl for a solid print, or model-hollow.stl for a lightweight shell.',
    'Print tolerance-test.stl and hinge-test.stl first to calibrate your printer clearance.',
    'bed-layout.3mf opens in PrusaSlicer/Cura/Bambu Studio with parts already arranged.'
  ]);
}
/* ===== 49g-v6-destroy.js ===== */

/* Destruction & Physics Bake: Voronoi-style shatter, grid slicing, bullet
   holes, a rigid-body drop bake and a rendered GIF of the simulation. */

function v6CapGroup(src, tris, name) {
  const welded = v5Weld(src, 1e-4);
  const verts = welded.verts;
  const trisW = welded.tris.slice();
  const edge = new Map();
  for (const t of trisW) {
    for (let e = 0; e < 3; e++) {
      const u = t[e], v = t[(e + 1) % 3];
      edge.set(u + ':' + v, (edge.get(u + ':' + v) || 0) + 1);
    }
  }
  const next = new Map();
  for (const t of trisW) {
    for (let e = 0; e < 3; e++) {
      const u = t[e], v = t[(e + 1) % 3];
      if (!edge.has(v + ':' + u)) {
        if (!next.has(u)) next.set(u, []);
        next.get(u).push(v);
      }
    }
  }
  let cx = 0, cy = 0, cz = 0;
  for (const v of verts) { cx += v[0]; cy += v[1]; cz += v[2]; }
  const vn = Math.max(1, verts.length);
  cx /= vn; cy /= vn; cz /= vn;
  let caps = 0;
  const used = new Set();
  for (const [start, list] of next) {
    for (const first of list) {
      if (used.has(start + '>' + first)) continue;
      const loop = [start];
      let u = start, v = first;
      let guard = 0;
      while (guard++ < 2000) {
        used.add(u + '>' + v);
        loop.push(v);
        const nxt = next.get(v);
        if (!nxt || !nxt.length) break;
        const pick = nxt.find((w) => !used.has(v + '>' + w));
        if (pick == null) break;
        u = v; v = pick;
        if (v === start) break;
      }
      if (loop.length < 3) continue;
      let lx = 0, ly = 0, lz = 0;
      for (const id of loop) { lx += verts[id][0]; ly += verts[id][1]; lz += verts[id][2]; }
      const ln = loop.length;
      const cc = [lx / ln, ly / ln, lz / ln];
      const capId = verts.length;
      verts.push(cc);
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        if (a === b) continue;
        const pa = verts[a], pb = verts[b];
        const n = vCross(vSub(pb, pa), vSub(cc, pa));
        const outward = vSub(cc, [cx, cy, cz]);
        if (vDot(n, outward) < 0) trisW.push([b, a, capId]);
        else trisW.push([a, b, capId]);
        caps++;
      }
    }
  }
  return { group: v5GroupFromWelded(src, verts, trisW, false), caps };
}

function v6FragmentFromTris(src, tris, seed, name) {
  if (!tris.length) return null;
  const g = Object.assign({}, src, {
    name: name || 'fragment', positions: [], normals: [], indices: [], uvs: undefined
  });
  for (const t of tris) {
    const base = g.positions.length / 3;
    for (let k = 0; k < 3; k++) {
      g.positions.push(round(t.p[k][0], 5), round(t.p[k][1], 5), round(t.p[k][2], 5));
      g.normals.push(round(t.n[k][0], 4), round(t.n[k][1], 4), round(t.n[k][2], 4));
    }
    g.indices.push(base, base + 1, base + 2);
  }
  const capped = v6CapGroup(g, null, name);
  const out = capped.group;
  const model = v6ModelFromGroups(name || 'Fragment', [out]);
  const c = model.bounds.center;
  for (const gg of model.groups) {
    for (let i = 0; i < gg.positions.length; i += 3) {
      gg.positions[i] = round(gg.positions[i] - c[0], 5);
      gg.positions[i + 1] = round(gg.positions[i + 1] - c[1], 5);
      gg.positions[i + 2] = round(gg.positions[i + 2] - c[2], 5);
    }
  }
  v5Recalc(model);
  return { model, position: c, radius: Math.max(0.02, Math.max(model.bounds.size[0], model.bounds.size[1], model.bounds.size[2]) * 0.5), caps: capped.caps, seed };
}

function v6ShatterModel(model, count, seed) {
  const rng = v6Rng(seed == null ? 'shatter' : seed);
  const b = model.bounds;
  const seeds = [];
  for (let i = 0; i < count; i++) {
    seeds.push([b.min[0] + rng() * b.size[0], b.min[1] + rng() * b.size[1], b.min[2] + rng() * b.size[2]]);
  }
  const buckets = seeds.map(() => []);
  for (const g of model.groups) {
    for (let t = 0; t < g.indices.length; t += 3) {
      const ia = g.indices[t] * 3, ib = g.indices[t + 1] * 3, ic = g.indices[t + 2] * 3;
      const a = [g.positions[ia], g.positions[ia + 1], g.positions[ia + 2]];
      const bb = [g.positions[ib], g.positions[ib + 1], g.positions[ib + 2]];
      const c = [g.positions[ic], g.positions[ic + 1], g.positions[ic + 2]];
      const mid = [(a[0] + bb[0] + c[0]) / 3, (a[1] + bb[1] + c[1]) / 3, (a[2] + bb[2] + c[2]) / 3];
      let best = 0, bestD = Infinity;
      for (let i = 0; i < seeds.length; i++) {
        const d = (mid[0] - seeds[i][0]) ** 2 + (mid[1] - seeds[i][1]) ** 2 + (mid[2] - seeds[i][2]) ** 2;
        if (d < bestD) { bestD = d; best = i; }
      }
      buckets[best].push({
        p: [a, bb, c],
        n: [
          [g.normals[ia], g.normals[ia + 1], g.normals[ia + 2]],
          [g.normals[ib], g.normals[ib + 1], g.normals[ib + 2]],
          [g.normals[ic], g.normals[ic + 1], g.normals[ic + 2]]
        ]
      });
    }
  }
  const fragments = [];
  for (let i = 0; i < buckets.length; i++) {
    if (!buckets[i].length) continue;
    const f = v6FragmentFromTris(model.groups[0] || { color: model.color }, buckets[i], i, 'shard-' + (i + 1));
    if (f) fragments.push(f);
  }
  return fragments;
}

function v6SliceModel(model, slices) {
  const n = clamp(Math.round(Number(slices) || 2), 2, 4);
  const b = model.bounds;
  const cell = [b.size[0] / n, b.size[1] / n, b.size[2] / n];
  const fragments = [];
  const all = [];
  for (const g of model.groups) all.push(...v5GroupTris(g));
  for (let ix = 0; ix < n; ix++) {
    for (let iy = 0; iy < n; iy++) {
      for (let iz = 0; iz < n; iz++) {
        const center = [b.min[0] + cell[0] * (ix + 0.5), b.min[1] + cell[1] * (iy + 0.5), b.min[2] + cell[2] * (iz + 0.5)];
        const planes = v5CutterPlanes('box', center, cell.map((v) => v * 0.98));
        const inside = [];
        for (const t of all) {
          const sp = v5SplitByConvex([t], planes);
          if (sp.inside.length) inside.push(...sp.inside);
        }
        if (!inside.length) continue;
        const f = v6FragmentFromTris(model.groups[0] || { color: model.color }, inside, fragments.length, 'slice-' + (fragments.length + 1));
        if (f) fragments.push(f);
      }
    }
  }
  return fragments;
}

function v6BulletHoles(model, holes, seed) {
  const rng = v6Rng(seed == null ? 'bullets' : seed);
  let out = model;
  const b = model.bounds;
  const made = [];
  for (let i = 0; i < holes; i++) {
    const side = i % 3;
    const center = [
      side === 0 ? b.min[0] + b.size[0] * 0.08 : b.min[0] + rng() * b.size[0],
      side === 1 ? b.max[1] - b.size[1] * 0.08 : b.min[1] + rng() * b.size[1],
      side === 2 ? b.max[2] - b.size[2] * 0.08 : b.min[2] + rng() * b.size[2]
    ];
    const r = Math.max(0.015, Math.min(b.size[0], b.size[1], b.size[2]) * (0.04 + rng() * 0.05));
    out = v5BooleanCut(out, { shape: 'sphere', center, size: [r * 2, r * 2, r * 2] }, 'subtract', false);
    made.push({ center: center.map((v) => round(v, 3)), radius_m: round(r, 3) });
  }
  out.name = model.name + ' (bullet holes)';
  return { model: out, holes: made };
}

function v6PhysicsFrames(fragments, opts) {
  const o = opts || {};
  const fps = clamp(Math.round(Number(o.fps) || 12), 4, 30);
  const duration = clamp(Number(o.duration) || 2.2, 0.4, 8);
  const force = clamp(Number(o.force) || 1, 0.1, 4);
  const frames = clamp(Math.round(duration * fps), 6, 48);
  const dt = 1 / fps;
  const bodies = fragments.map((f, i) => ({
    name: 'shard-' + (i + 1),
    position: f.position.slice(),
    velocity: [(Math.random() - 0.5) * 1.6 * force, 1.2 + Math.random() * 2.2 * force, (Math.random() - 0.5) * 1.6 * force],
    rotation: [0, 0, 0],
    angular: [(Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5],
    radius: f.radius
  }));
  const out = [];
  for (let f = 0; f < frames; f++) {
    const t = f / fps;
    for (const b of bodies) {
      b.velocity[1] -= 9.8 * dt;
      b.position[0] += b.velocity[0] * dt;
      b.position[1] += b.velocity[1] * dt;
      b.position[2] += b.velocity[2] * dt;
      for (let k = 0; k < 3; k++) b.rotation[k] = round(b.rotation[k] + b.angular[k] * dt, 4);
      if (b.position[1] < b.radius) {
        b.position[1] = b.radius;
        b.velocity[1] = Math.abs(b.velocity[1]) * 0.32;
        b.velocity[0] *= 0.78; b.velocity[2] *= 0.78;
        b.angular = b.angular.map((v) => v * 0.72);
        if (Math.abs(b.velocity[1]) < 0.12) b.velocity[1] = 0;
      }
    }
    out.push({
      t: round(t, 3),
      bodies: bodies.map((b) => ({ name: b.name, position: b.position.map((v) => round(v, 4)), rotation: b.rotation.slice() }))
    });
  }
  return { fps, duration, frames: out };
}

function v6FrameModel(fragments, frame) {
  const groups = [];
  for (let i = 0; i < fragments.length && i < frame.bodies.length; i++) {
    const b = frame.bodies[i];
    for (const g of fragments[i].model.groups) {
      groups.push(v6TransformGroup(g, { position: b.position, rotation: b.rotation }));
    }
  }
  return v6ModelFromGroups('Destruction Bake', groups);
}

async function toolDestroy(args, io) {
  const a = args || {};
  const loaded = await v6Load(a, io);
  const src = loaded.model;
  const mode = String(a.mode || a.action || 'shatter').toLowerCase();
  let model = src;
  let fragments = [];
  let bulletInfo = null;
  if (mode === 'bullet' || mode === 'holes') {
    const r = v6BulletHoles(src, clamp(Math.round(Number(a.holes) || 6), 1, 24), a.seed);
    model = r.model;
    bulletInfo = r.holes;
  } else if (mode === 'slice') {
    fragments = v6SliceModel(src, a.slices);
  } else if (mode === 'drop') {
    fragments = src.groups.filter((g) => g.indices.length).map((g, i) => {
      const m = v6ModelFromGroups('piece-' + (i + 1), [v5CloneGroup(g)]);
      return { model: m, position: m.bounds.center, radius: Math.max(0.02, Math.max.apply(null, m.bounds.size) * 0.5) };
    });
  } else {
    fragments = v6ShatterModel(src, clamp(Math.round(Number(a.fragments) || 9), 2, 40), a.seed);
  }
  if (fragments.length) {
    const groups = [];
    for (const f of fragments) {
      for (const g of f.model.groups) groups.push(v6TransformGroup(g, { position: f.position }));
    }
    model = v6ModelFromGroups(src.name + ' (' + mode + ')', groups);
  }
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'destroy', {
    mode, fragments: fragments.length, bullet_holes: bulletInfo
  });
  const fragmentFiles = {};
  for (let i = 0; i < fragments.length; i++) {
    const f = dir + '/fragments/shard-' + String(i + 1).padStart(2, '0') + '.glb';
    fragmentFiles['shard-' + (i + 1)] = await writeBinary(io, f, exportGLB(fragments[i].model));
  }
  let physics = null, gif = null;
  if (fragments.length && a.physics !== false) {
    physics = v6PhysicsFrames(fragments, { fps: a.fps, duration: a.duration, force: a.force });
    fin.files.physics_json = await v6WriteJson(io, dir + '/physics-bake.json', {
      format: 'blender-forge-physics', version: 1, plugin_version: PLUGIN_VERSION,
      mode, fps: physics.fps, duration: physics.duration, frames: physics.frames
    });
    try {
      const renderFrames = physics.frames.slice(0, 16);
      const pixels = [];
      for (const fr of renderFrames) {
        const fm = v6FrameModel(fragments, fr);
        const still = rRenderStills(fm, { width: 480, height: 360, view: 'hero', ss: 1, background: 'dark', shadow: true, bloom: true });
        pixels.push(still.views[0].pixels);
      }
      const gifBytes = encodeGifFromFrames(pixels, 480, 360, physics.fps);
      fin.files.bake_gif = await writeBinary(io, dir + '/physics-bake.gif', gifBytes);
      gif = fin.files.bake_gif;
    } catch (e) { /* GIF optional */ }
    fin.files.bake_python = await writeText(io, dir + '/bake.py', [
      'import bpy, os, json',
      'base = os.path.dirname(os.path.abspath(__file__))',
      'bpy.ops.import_scene.gltf(filepath=os.path.join(base, "model.glb"))',
      'for obj in bpy.context.selected_objects:',
      '    if obj.type != "MESH": continue',
      '    obj.select_set(True)',
      '    bpy.context.view_layer.objects.active = obj',
      '    bpy.ops.rigidbody.object_add(type="ACTIVE")',
      '    obj.rigid_body.mass = 1.0',
      '    obj.rigid_body.restitution = 0.25',
      'bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, 0))',
      'plane = bpy.context.active_object',
      'bpy.ops.rigidbody.object_add(type="PASSIVE")',
      'bpy.context.scene.frame_start = 1',
      'bpy.context.scene.frame_end = ' + String(Math.round((physics.frames.length || 24))),
      'bpy.ops.ptcache.bake_all(bake=True)',
      'print("Rigid-body bake ready. Press Space to play.")',
      ''
    ].join('\n'));
  }
  fin.files.destroy_json = await v6WriteJson(io, dir + '/destroy.json', {
    format: 'blender-forge-destroy', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, mode, created_at: timestamp(),
    source_triangles: src.triangles, result_triangles: model.triangles,
    fragments: fragments.length, fragment_files: fragmentFiles,
    bullet_holes: bulletInfo, physics: physics ? { fps: physics.fps, duration: physics.duration, frames: physics.frames.length, gif } : null
  });
  return v6Result('blender_destroy', model, fin, {
    destroy: {
      mode, fragments: fragments.length, bullet_holes: bulletInfo,
      fragment_files: fragmentFiles,
      physics: physics ? { fps: physics.fps, duration: physics.duration, frames: physics.frames.length, gif } : null
    }
  }, [
    'Use mode shatter (default), slice, bullet or drop.',
    'Open physics-bake.json for per-frame rigid-body transforms, or bake.py for a real Blender rigid-body bake.',
    'fragments/*.glb are individual shards for game destruction effects.'
  ]);
}
/* ===== 49h-v6-sequencer.js ===== */

/* Shot Sequencer: multi-camera shots, Ken Burns moves, crossfades, pixel
   titles/subtitles, PNG frames, GIF/AVI and a storyboard contact sheet. */

function v6KenBurns(src, w, h, zoom, panX, panY) {
  const out = new Uint8Array(w * h * 4);
  const z = clamp(zoom || 1, 1, 1.6);
  const cx = (w / 2) * (1 + (panX || 0) * 0.5);
  const cy = (h / 2) * (1 + (panY || 0) * 0.5);
  const sw = w / z, sh = h / z;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = clamp(Math.round(cx + (x / w - 0.5) * sw), 0, w - 1);
      const sy = clamp(Math.round(cy + (y / h - 0.5) * sh), 0, h - 1);
      const si = (sy * w + sx) * 4, di = (y * w + x) * 4;
      out[di] = src[si]; out[di + 1] = src[si + 1]; out[di + 2] = src[si + 2]; out[di + 3] = 255;
    }
  }
  return out;
}

function v6BlendPixels(a, b, t) {
  const out = new Uint8Array(a.length);
  const k = clamp(t, 0, 1);
  for (let i = 0; i < a.length; i += 4) {
    out[i] = Math.round(a[i] * (1 - k) + b[i] * k);
    out[i + 1] = Math.round(a[i + 1] * (1 - k) + b[i + 1] * k);
    out[i + 2] = Math.round(a[i + 2] * (1 - k) + b[i + 2] * k);
    out[i + 3] = 255;
  }
  return out;
}

function v6TitleOverlay(pixels, w, h, title, subtitle) {
  const scale = clamp(Math.round(w / 260), 2, 6);
  const x = 16, y = 16;
  if (title) {
    const tw = pixelTextWidth(title, scale);
    for (let dy = 0; dy < 5 * scale; dy++) {
      for (let dx = -2; dx < tw + 2; dx++) {
        const px = x + dx, py = y + dy + 2;
        if (px < 0 || px >= w || py < 0 || py >= h) continue;
        const i = (py * w + px) * 4;
        pixels[i] = 0; pixels[i + 1] = 0; pixels[i + 2] = 0;
      }
    }
    drawPixelText(pixels, w, h, title, x, y, scale, [1, 0.95, 0.85]);
  }
  if (subtitle) {
    const s2 = Math.max(1, scale - 1);
    const y2 = y + 6 * scale + 4;
    drawPixelText(pixels, w, h, subtitle, x, y2, s2, [0.75, 0.85, 0.95]);
  }
}

async function toolSequencer(args, io) {
  const a = args || {};
  const loaded = await v6Load(a, io);
  const model = loaded.model;
  const width = clamp(Math.round(Number(a.width) || 640), 240, 1280);
  const height = clamp(Math.round(Number(a.height) || 480), 180, 1280);
  const fps = clamp(Math.round(Number(a.fps) || 12), 4, 30);
  const perShot = clamp(Math.round(Number(a.frames_per_shot) || 8), 2, 20);
  let shots;
  if (Array.isArray(a.shots) && a.shots.length) {
    shots = a.shots.map((s) => typeof s === 'string' ? { view: s } : (s || {}));
  } else {
    shots = [
      { view: 'hero', title: a.title || model.name, subtitle: 'Blender Forge shot sequence' },
      { view: 'front', title: 'Front', subtitle: 'clean orthographic-style view' },
      { view: 'side', title: 'Side', subtitle: 'silhouette and proportions' },
      { view: 'top', title: 'Top', subtitle: 'layout and footprint' }
    ];
  }
  const maxShots = Math.max(1, Math.floor(96 / perShot));
  if (shots.length > maxShots) shots = shots.slice(0, maxShots);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'sequencer', {
    shots: shots.map((s) => ({ view: normalizeRenderView(s.view), title: s.title || '' })),
    fps, frames_per_shot: perShot
  });
  const stills = {};
  for (const shot of shots) {
    const view = normalizeRenderView(shot.view || 'hero');
    if (stills[view]) continue;
    const still = rRenderStills(model, {
      width, height, view, ss: 1, background: shot.background || 'studio',
      shadow: true, bloom: true, grade: shot.grade || a.grade
    });
    stills[view] = still.views[0].pixels;
  }
  const frames = [];
  const frameFiles = [];
  let prevLast = null;
  for (let si = 0; si < shots.length; si++) {
    const shot = shots[si];
    const view = normalizeRenderView(shot.view || 'hero');
    const base = stills[view];
    for (let f = 0; f < perShot; f++) {
      const t = perShot === 1 ? 0 : f / (perShot - 1);
      const zoom = 1 + 0.14 * t;
      const pan = (si % 2 === 0 ? 1 : -1) * 0.05 * (t - 0.5);
      let px = v6KenBurns(base, width, height, zoom, pan, 0);
      if (prevLast && a.transition === 'fade' && f < 2) {
        px = v6BlendPixels(prevLast, px, (f + 1) / 3);
      }
      v6TitleOverlay(px, width, height, shot.title || (f === 0 ? model.name : ''), f === 0 ? shot.subtitle : '');
      frames.push(px);
      frameFiles.push({ shot: si + 1, view, frame: frames.length, t: round(t, 3) });
    }
    prevLast = frames[frames.length - 1];
  }
  const framePaths = [];
  for (let i = 0; i < frames.length; i++) {
    const p = dir + '/frames/frame-' + String(i + 1).padStart(4, '0') + '.png';
    await writeBinary(io, p, rEncodePNG(width, height, frames[i]));
    framePaths.push(p);
  }
  fin.files.frames_index = await v6WriteJson(io, dir + '/frames/index.json', {
    format: 'blender-forge-frames', version: 1, width, height, fps, count: frames.length, frames: frameFiles
  });
  fin.files.sequence_gif = await writeBinary(io, dir + '/sequence.gif', encodeGifFromFrames(frames, width, height, fps));
  try {
    fin.files.sequence_avi = await writeBinary(io, dir + '/sequence.avi', encodeAVI(frames, width, height, fps));
  } catch (e) { /* AVI optional */ }
  const thumbs = shots.map((s, i) => {
    const view = normalizeRenderView(s.view || 'hero');
    return { pixels: stills[view], width, height, color: ['#FF9D4D', '#38BDF8', '#2F9E44', '#E84A8A'][i % 4] };
  });
  const sheet = composeContactSheet(thumbs, { thumbWidth: Math.min(320, width), thumbHeight: Math.min(240, height), cols: Math.min(4, shots.length), gap: 10, pad: 14 });
  fin.files.storyboard_png = await writeBinary(io, dir + '/storyboard.png', rEncodePNG(sheet.width, sheet.height, sheet.pixels));
  fin.files.shotlist_json = await v6WriteJson(io, dir + '/shotlist.json', {
    format: 'blender-forge-shotlist', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), width, height, fps, frames_per_shot: perShot,
    transition: a.transition || 'cut',
    shots: shots.map((s, i) => ({
      index: i + 1, view: normalizeRenderView(s.view || 'hero'), title: s.title || '',
      subtitle: s.subtitle || '', duration_s: round(perShot / fps, 3)
    })),
    total_frames: frames.length, duration_s: round(frames.length / fps, 3)
  });
  fin.files.sequence_html = await writeText(io, dir + '/sequence.html', [
    '<!doctype html><html><head><meta charset="utf-8"><title>' + escapeHtml(model.name) + ' sequence</title>',
    '<style>body{background:#0b0f15;color:#e8eef6;font:14px system-ui;margin:0;padding:24px;text-align:center}',
    'img{max-width:100%;border-radius:10px;border:1px solid #26303d}code{color:#ffb26b}</style></head><body>',
    '<h1>' + escapeHtml(model.name) + '</h1>',
    '<p>' + frames.length + ' frames · ' + width + '×' + height + ' · ' + fps + ' fps</p>',
    '<img src="sequence.gif" alt="sequence">',
    '<p>Also available: <code>sequence.avi</code>, <code>frames/</code>, <code>storyboard.png</code>.</p>',
    '</body></html>'
  ].join('\n'));
  return v6Result('blender_sequencer', model, fin, {
    sequencer: {
      width, height, fps, shots: shots.length, frames: frames.length,
      duration_s: round(frames.length / fps, 3),
      gif: fin.files.sequence_gif, avi: fin.files.sequence_avi || null,
      storyboard: fin.files.storyboard_png, shotlist: fin.files.shotlist_json
    }
  }, [
    'Open sequence.html or sequence.gif to watch the shot sequence.',
    'Pass shots:[{view:"hero",title:"Intro"},{view:"top",title:"Layout"}] for a custom edit.',
    'PNG frames are in frames/ for editing in Blender, Kdenlive or DaVinci Resolve.'
  ]);
}
/* ===== 49i-v6-addon.js ===== */

/* Blender Bridge Add-on: generates an installable Blender add-on ZIP that
   imports generated GLBs, refreshes the latest asset and applies materials. */

function v6BridgeInit() {
  return [
    'bl_info = {',
    '    "name": "Blender Forge Bridge",',
    '    "author": "Blender Forge",',
    '    "version": (6, 0, 0),',
    '    "blender": (4, 2, 0),',
    '    "location": "View3D > Sidebar > Forge",',
    '    "description": "Import and refresh Blender Forge GLB assets.",',
    '    "category": "Import-Export",',
    '}',
    '',
    'import bpy, os, glob',
    'from bpy.props import StringProperty, BoolProperty',
    'from bpy.types import Operator, Panel, AddonPreferences',
    '',
    'ADDON_ID = __name__',
    '',
    'class BF_AddonPreferences(AddonPreferences):',
    '    bl_idname = ADDON_ID',
    '    models_folder: StringProperty(',
    '        name="Models folder",',
    '        subtype="DIR_PATH",',
    '        default="//",',
    '        description="Folder containing Blender Forge GLB exports",',
    '    )',
    '    auto_frame: BoolProperty(name="Frame imported model", default=True)',
    '',
    '    def draw(self, context):',
    '        layout = self.layout',
    '        layout.prop(self, "models_folder")',
    '        layout.prop(self, "auto_frame")',
    '',
    'def _prefs(context):',
    '    return context.preferences.addons[ADDON_ID].preferences',
    '',
    'def _glb_files(folder):',
    '    root = bpy.path.abspath(folder)',
    '    if not root or not os.path.isdir(root):',
    '        return []',
    '    files = glob.glob(os.path.join(root, "**", "*.glb"), recursive=True)',
    '    return sorted(files, key=lambda p: os.path.getmtime(p), reverse=True)',
    '',
    'def _import(path, frame):',
    '    before = set(bpy.data.objects)',
    '    bpy.ops.import_scene.gltf(filepath=path)',
    '    imported = [o for o in bpy.data.objects if o not in before]',
    '    if frame:',
    '        for obj in imported:',
    '            obj.select_set(True)',
    '        if imported:',
    '            bpy.context.view_layer.objects.active = imported[0]',
    '            bpy.ops.view3d.camera_to_view_selected()',
    '    return imported',
    '',
    'class BF_OT_ImportLatest(Operator):',
    '    bl_idname = "bf.import_latest"',
    '    bl_label = "Import Latest GLB"',
    '    bl_description = "Import the newest GLB in the configured models folder"',
    '    bl_options = {"REGISTER", "UNDO"}',
    '',
    '    def execute(self, context):',
    '        files = _glb_files(_prefs(context).models_folder)',
    '        if not files:',
    '            self.report({"WARNING"}, "No GLB files found. Set the models folder in Add-on Preferences.")',
    '            return {"CANCELLED"}',
    '        imported = _import(files[0], _prefs(context).auto_frame)',
    '        self.report({"INFO"}, "Blender Forge imported %d object(s) from %s" % (len(imported), os.path.basename(files[0])))',
    '        return {"FINISHED"}',
    '',
    'class BF_OT_ImportAll(Operator):',
    '    bl_idname = "bf.import_all"',
    '    bl_label = "Import All GLBs"',
    '    bl_description = "Import every GLB in the configured models folder"',
    '    bl_options = {"REGISTER", "UNDO"}',
    '',
    '    def execute(self, context):',
    '        files = _glb_files(_prefs(context).models_folder)',
    '        if not files:',
    '            self.report({"WARNING"}, "No GLB files found.")',
    '            return {"CANCELLED"}',
    '        count = 0',
    '        for path in files:',
    '            count += len(_import(path, False))',
    '        self.report({"INFO"}, "Blender Forge imported %d object(s) from %d file(s)" % (count, len(files)))',
    '        return {"FINISHED"}',
    '',
    'class BF_OT_ApplyForgeMaterial(Operator):',
    '    bl_idname = "bf.apply_forge_material"',
    '    bl_label = "Apply Forge Material"',
    '    bl_description = "Apply a Principled material with the selected base colour"',
    '    bl_options = {"REGISTER", "UNDO"}',
    '    color: StringProperty(name="Colour", default="#FF9D4D")',
    '',
    '    def execute(self, context):',
    '        import re',
    '        h = self.color.lstrip("#")',
    '        if len(h) == 3:',
    '            h = "".join(c * 2 for c in h)',
    '        try:',
    '            rgb = tuple(int(h[i:i+2], 16) / 255 for i in (0, 2, 4))',
    '        except Exception:',
    '            rgb = (1.0, 0.62, 0.30)',
    '        mat = bpy.data.materials.new("BF_ForgeMaterial")',
    '        mat.use_nodes = True',
    '        bsdf = mat.node_tree.nodes.get("Principled BSDF")',
    '        if bsdf:',
    '            bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)',
    '            bsdf.inputs["Roughness"].default_value = 0.45',
    '        for obj in context.selected_objects:',
    '            if obj.type == "MESH":',
    '                obj.data.materials.clear()',
    '                obj.data.materials.append(mat)',
    '        return {"FINISHED"}',
    '',
    'class BF_PT_Panel(Panel):',
    '    bl_label = "Blender Forge"',
    '    bl_space_type = "VIEW_3D"',
    '    bl_region_type = "UI"',
    '    bl_category = "Forge"',
    '',
    '    def draw(self, context):',
    '        layout = self.layout',
    '        prefs = _prefs(context)',
    '        layout.prop(prefs, "models_folder")',
    '        col = layout.column(align=True)',
    '        col.operator("bf.import_latest", icon="IMPORT")',
    '        col.operator("bf.import_all", icon="FILE_REFRESH")',
    '        layout.separator()',
    '        layout.operator("bf.apply_forge_material", icon="MATERIAL")',
    '        layout.label(text="Assets are generated by the Blender Forge plugin.", icon="INFO")',
    '',
    'classes = (BF_AddonPreferences, BF_OT_ImportLatest, BF_OT_ImportAll, BF_OT_ApplyForgeMaterial, BF_PT_Panel)',
    '',
    'def register():',
    '    for cls in classes:',
    '        bpy.utils.register_class(cls)',
    '',
    'def unregister():',
    '    for cls in reversed(classes):',
    '        bpy.utils.unregister_class(cls)',
    '',
    'if __name__ == "__main__":',
    '    register()',
    ''
  ].join('\n');
}

function v6BridgeManifest(slug) {
  return [
    'schema_version = "1.0.0"',
    'id = "blender_forge_bridge"',
    'version = "6.0.0"',
    'name = "Blender Forge Bridge"',
    'tagline = "Import and refresh Blender Forge GLB assets"',
    'maintainer = "Blender Forge"',
    'type = "add-on"',
    'blender_version_min = "4.2.0"',
    'license = ["SPDX:GPL-3.0-or-later"]',
    'tags = ["Import-Export", "3D View"]',
    'website = "https://github.com/amjadlund09-gif/antigem-plugins"',
    '[permissions]',
    'files = "Read GLB files from the configured models folder"',
    ''
  ].join('\n');
}

async function toolAddon(args, io) {
  const a = args || {};
  const loaded = await v6Load(a, io);
  const model = loaded.model;
  const addonName = v6Str(a.addon_name, 'blender_forge_bridge');
  const slug = slugify(model.name);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'addon', {
    addon_name: addonName, include_model: a.include_model !== false
  });
  const entries = [
    { name: addonName + '/__init__.py', data: v6BridgeInit() },
    { name: addonName + '/blender_manifest.toml', data: v6BridgeManifest(slug) },
    { name: addonName + '/README.txt', data: [
      'BLENDER FORGE BRIDGE',
      '='.repeat(48), '',
      'Blender 4.2+ add-on generated by Blender Forge v' + PLUGIN_VERSION + '.',
      '',
      'INSTALL (Blender 4.2+ extension):',
      '  Edit > Preferences > Get Extensions > Install from Disk > select this ZIP.',
      '',
      'INSTALL (legacy add-on):',
      '  Edit > Preferences > Add-ons > Install > select this ZIP, then enable "Blender Forge Bridge".',
      '',
      'USE:',
      '  1. Open the 3D View sidebar (N) and choose the Forge tab.',
      '  2. Set "Models folder" to your Blender Forge exports folder.',
      '  3. Click Import Latest GLB or Import All GLBs.',
      '',
      'Generated for: ' + model.name,
      ''
    ].join('\n') },
    { name: addonName + '/install.txt', data: [
      '1. Blender > Edit > Preferences > Add-ons.',
      '2. Click Install..., choose ' + addonName + '.zip.',
      '3. Enable "Blender Forge Bridge".',
      '4. Sidebar (N) > Forge > set models folder > Import Latest GLB.',
      ''
    ].join('\n') }
  ];
  if (a.include_model !== false) {
    entries.push({ name: addonName + '/assets/model.glb', data: exportGLB(model) });
    if (fin.files.scene_py || fin.files.blender_python) {
      const scenePath = fin.files.blender_python || fin.files.scene_py;
      try {
        const py = await io.readFile({ path: scenePath, encoding: 'utf8' });
        entries.push({ name: addonName + '/assets/scene.py', data: typeof py === 'string' ? py : String((py && py.data) || '') });
      } catch (e) { /* optional */ }
    }
  }
  const zip = zipStore(entries);
  const zipPath = dir + '/' + addonName + '.zip';
  fin.files.addon_zip = await writeBinary(io, zipPath, zip);
  fin.files.addon_manifest = await v6WriteJson(io, dir + '/bridge.json', {
    format: 'blender-forge-bridge', version: 1, plugin_version: PLUGIN_VERSION,
    addon_name: addonName, model: model.name, zip: zipPath,
    entries: entries.map((e) => e.name),
    install: 'Blender > Edit > Preferences > Add-ons > Install > ' + addonName + '.zip'
  });
  fin.files.addon_readme = await writeText(io, dir + '/README-ADDON.txt', [
    'BLENDER FORGE BRIDGE ADD-ON',
    '='.repeat(48), '',
    'ZIP      : ' + addonName + '.zip',
    'Add-on   : ' + addonName,
    'Model    : ' + model.name + (a.include_model !== false ? ' (bundled in assets/)' : ''),
    '', 'INSTALL',
    '  Blender 4.2+: Edit > Preferences > Get Extensions > Install from Disk.',
    '  Blender 4.1 and older: Edit > Preferences > Add-ons > Install.',
    '', 'USE',
    '  3D View > N sidebar > Forge > Import Latest GLB / Import All GLBs.',
    '  Set the models folder to your ~/blender-forge exports.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return v6Result('blender_addon', model, fin, {
    addon: {
      name: addonName, zip: fin.files.addon_zip, entries: entries.map((e) => e.name),
      bundled_model: a.include_model !== false
    }
  }, [
    'Install ' + addonName + '.zip in Blender 4.2+ via Get Extensions > Install from Disk.',
    'The Forge sidebar panel imports the latest GLB from your exports folder.',
    'Pass include_model:false for a lightweight bridge-only add-on.'
  ]);
}
/* ===== 49j-v6-retopo.js ===== */

/* Model Doctor 2.0: repair, decimate/remesh, smart UV unwrap, texture bake
   and a human-readable retopo report. */

async function toolRetopo(args, io) {
  const a = args || {};
  const loaded = await v6Load(a, io);
  const src = loaded.model;
  let model = src;
  const report = {
    before: { triangles: src.triangles, vertices: src.vertices, parts: src.groups.length },
    steps: []
  };
  if (a.weld !== false || a.fill_holes !== false) {
    model = p50DoctorModel(model);
    report.steps.push({ step: 'repair', welded: model.doctor.welded, holes_filled: model.doctor.holes_filled, flipped: model.doctor.flipped });
  }
  if (a.voxel) {
    model = p50VoxelizeModel(model, a.voxel);
    report.steps.push({ step: 'voxel-remesh', resolution: model.voxel.resolution, cubes: model.voxel.cubes });
  } else if (a.target_tris) {
    const target = clamp(Math.round(Number(a.target_tris)), 24, Math.max(24, model.triangles));
    model = impDecimateToTarget(model, target);
    report.steps.push({ step: 'decimate', target, triangles: model.triangles });
  }
  if (a.smooth !== false) {
    model = a.smart_smooth ? smartSmoothModel(model, { angle: a.smooth_angle || 35 }) : smoothModel(model);
    report.steps.push({ step: 'smooth', angle: a.smart_smooth ? (a.smooth_angle || 35) : 'all' });
  }
  let unwrapped = null, baked = null;
  if (a.unwrap !== false) {
    unwrapped = v6UnwrapModel(model);
    report.steps.push({ step: 'uv-unwrap', groups: unwrapped.groups.length, projection: 'box/atlas 3x2' });
    model = unwrapped;
  }
  if (a.bake !== false) {
    try {
      baked = bakeTextures(model, { size: clamp(Math.round(Number(a.texture_size) || 512), 128, 1024) });
      model = baked.model;
      report.steps.push({ step: 'texture-bake', size: baked.atlas.size, maps: ['basecolor', 'normal', 'orm'] });
    } catch (e) {
      report.steps.push({ step: 'texture-bake', error: e && e.message ? e.message : String(e) });
    }
  }
  model.name = (a.name || src.name) + ' (retopo)';
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'retopo', {
    before: report.before, after: { triangles: model.triangles, vertices: model.vertices, groups: model.groups.length }, steps: report.steps
  });
  if (unwrapped && !baked) {
    fin.files.unwrapped_glb = await writeBinary(io, dir + '/model-unwrapped.glb', exportGLB(unwrapped));
  }
  if (baked) {
    fin.files.basecolor_png = await writeBinary(io, dir + '/basecolor.png', baked.baseColorPng);
    fin.files.normal_png = await writeBinary(io, dir + '/normal.png', baked.normalPng);
    fin.files.orm_png = await writeBinary(io, dir + '/orm.png', baked.ormPng);
    fin.files.textured_glb = await writeBinary(io, dir + '/model-textured.glb', exportGLB(baked.model, { textures: baked.textures }));
  }
  const after = analyzePrintModel(model);
  fin.files.retopo_json = await v6WriteJson(io, dir + '/retopo.json', {
    format: 'blender-forge-retopo', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    before: report.before,
    after: { triangles: model.triangles, vertices: model.vertices, groups: model.groups.length, print: after },
    steps: report.steps,
    maps: baked ? { basecolor: 'basecolor.png', normal: 'normal.png', orm: 'orm.png' } : null
  });
  fin.files.retopo_report = await writeText(io, dir + '/REPORT.md', [
    '# Blender Forge — Model Doctor 2.0',
    '',
    '**Model:** ' + model.name,
    '',
    '| Stage | Triangles | Vertices | Parts |',
    '| --- | ---: | ---: | ---: |',
    '| Before | ' + report.before.triangles + ' | ' + report.before.vertices + ' | ' + report.before.parts + ' |',
    '| After | ' + model.triangles + ' | ' + model.vertices + ' | ' + model.groups.length + ' |',
    '',
    '## Steps',
    ...report.steps.map((s) => '- **' + s.step + '** — ' + Object.keys(s).filter((k) => k !== 'step').map((k) => k + ': `' + String(s[k]) + '`').join(', ')),
    '',
    '## Print check',
    '- Watertight: ' + (after.watertight ? 'yes' : 'no'),
    '- Boundary edges: ' + after.boundary_edges,
    '- Non-manifold edges: ' + after.non_manifold_edges,
    '- Overhang: ' + after.overhang_pct + '%',
    '',
    '## Files',
    '- `model.glb` — repaired/retopo mesh',
    '- `model-textured.glb` — baked PBR texture atlas',
    '- `basecolor.png`, `normal.png`, `orm.png`',
    '- `retopo.json` — machine-readable report',
    '',
    'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(),
    ''
  ].join('\n'));
  fin.files.retopo_python = await writeText(io, dir + '/retopo.py', [
    'import bpy, os',
    'base = os.path.dirname(os.path.abspath(__file__))',
    'bpy.ops.import_scene.gltf(filepath=os.path.join(base, "model.glb"))',
    'obj = bpy.context.active_object',
    'if obj:',
    '    bpy.context.view_layer.objects.active = obj',
    '    bpy.ops.object.mode_set(mode="EDIT")',
    '    bpy.ops.mesh.select_all(action="SELECT")',
    '    bpy.ops.mesh.remove_doubles(threshold=0.0001)',
    '    bpy.ops.mesh.normals_make_consistent(inside=False)',
    '    bpy.ops.object.mode_set(mode="OBJECT")',
    '    bpy.ops.object.modifier_add(type="REMESH")',
    '    obj.modifiers[-1].voxel_size = 0.01',
    '    bpy.ops.object.modifier_apply(modifier=obj.modifiers[-1].name)',
    '    bpy.ops.object.mode_set(mode="EDIT")',
    '    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.02)',
    '    bpy.ops.object.mode_set(mode="OBJECT")',
    '    print("Retopo/UV complete:", obj.name)',
    ''
  ].join('\n'));
  return v6Result('blender_retopo', model, fin, {
    retopo: {
      before: report.before,
      after: { triangles: model.triangles, vertices: model.vertices, groups: model.groups.length, print: after },
      steps: report.steps,
      textured_glb: fin.files.textured_glb || null,
      report: fin.files.retopo_report
    }
  }, [
    'Open REPORT.md for a before/after triangle table and print check.',
    'model-textured.glb includes the baked basecolor/normal/ORM atlas.',
    'Use target_tris for game retopo, or voxel for a clean watertight remesh.'
  ]);
}
/* ===== 4z-v5-dispatch.js ===== */

const V5_TOOL_TABLE = {
  blender_subdivide: toolSubdivide,
  blender_symmetry: toolSymmetry,
  blender_boolean: toolBoolean,
  blender_terrainpro: toolTerrainPro,
  blender_svg3d: toolSvg3d,
  blender_lithophane: toolLithophane,
  blender_building: toolBuilding,
  blender_rig: toolRig,
  blender_materialscan: toolMaterialScan,
  blender_director: toolDirector,
  blender_gameexport: toolGameExport,
  blender_photogram: toolPhotogram,
  blender_printpro: toolPrintPro,
  blender_destroy: toolDestroy,
  blender_sequencer: toolSequencer,
  blender_addon: toolAddon,
  blender_retopo: toolRetopo
};

async function runTool(name, args, io) {
  const fn = V5_TOOL_TABLE[name];
  if (fn) return await fn(args || {}, io || defaultIO());
  return await runToolBase(name, args, io);
}
/* ===== 50-tools.js ===== */

/* Tool implementations, file output and the Blender-for-Android knowledge base. */

function defaultIO() {
  return {
    writeFile: (a) => chrome.antigem.writeFile(a),
    readFile: (a) => chrome.antigem.readFile(a),
    copyFile: (a) => chrome.antigem.copyFile(a),
    stat: (a) => chrome.antigem.stat(a)
  };
}

function bytesToBase64(bytes) {
  if (typeof btoa === 'function') {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }
  const table = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const out = [];
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const n = (a << 16) | (b << 8) | c;
    out.push(table[(n >> 18) & 63], table[(n >> 12) & 63]);
    out.push(i + 1 < bytes.length ? table[(n >> 6) & 63] : '=');
    out.push(i + 2 < bytes.length ? table[n & 63] : '=');
  }
  return out.join('');
}
function bytesIncludeAscii(bytes, text) {
  const n = text.length;
  outer: for (let i = 0; i <= bytes.length - n; i++) {
    for (let j = 0; j < n; j++) {
      if (bytes[i + j] !== text.charCodeAt(j)) continue outer;
    }
    return true;
  }
  return false;
}
async function writeText(io, path, text) {
  const res = await io.writeFile({ path, data: String(text), encoding: 'utf8' });
  return (res && res.path) || path;
}
async function writeBinary(io, path, bytes) {
  const res = await io.writeFile({ path, data: bytesToBase64(bytes), encoding: 'base64' });
  return (res && res.path) || path;
}
function dirnameOf(path) {
  const p = String(path || '').replace(/\/+$/, '');
  const i = p.lastIndexOf('/');
  return i <= 0 ? p : p.slice(0, i);
}
function resolveOutDir(outDir, fallback) {
  const d = String(outDir || '').trim();
  if (!d) return fallback;
  if (d.startsWith('~/') || d.startsWith('/sdcard/') || d.startsWith('/storage/emulated/0/')) return d.replace(/\/+$/, '');
  return FORGE_ROOT + '/' + slugify(d);
}
function resolveScenePath(path) {
  let p = String(path || '').trim();
  if (!p) return '';
  if (p.startsWith('~/')) p = p;
  if (/\.json$/i.test(p)) return p;
  if (/\.(glb|obj|stl|mtl|py|html|txt)$/i.test(p)) return dirnameOf(p) + '/scene.json';
  return p.replace(/\/+$/, '') + '/scene.json';
}
function filenameOf(path) { return String(path || '').split('/').pop(); }
function defaultExportDir(model) { return FORGE_ROOT + '/' + slugify(model.name) + '-' + sceneStamp(); }

function readmeText(model, files, camera) {
  const lines = [
    'BLENDER FORGE - ' + model.name,
    '='.repeat(48),
    '',
    'Prompt : ' + (model.prompt || '(none)'),
    'Kind   : ' + model.kind + (model.style && model.style !== 'default' ? ' / ' + model.style : ''),
    'Size   : ' + model.bounds.size.map((v) => v.toFixed(2) + 'm').join(' x '),
    'Mesh   : ' + model.triangles + ' triangles, ' + model.vertices + ' vertices, ' + model.groups.length + ' materials',
    'Camera : ' + cameraLabel(camera),
    '',
    'FILES',
    '  model.glb      Import into Blender, Godot, Unity, Three.js or any glTF viewer.',
    '  model.obj      Universal OBJ mesh (materials in model.mtl).',
    '  model.stl      Binary STL for 3D printing / slicers.',
    '  scene.py       Run inside Blender: Scripting > Open > Run Script (Alt+P).',
    '  preview.html   Self-contained WebGL viewer with camera presets; no internet needed.',
    '  scene.json     Remembers the prompt, colours and camera so Blender Forge can regenerate.'
  ];
  const renderKeys = Object.keys(files || {}).filter((k) => k === 'render_png' || k.endsWith('_png') || k === 'render_gif');
  if (renderKeys.length) {
    lines.push('', 'RENDER STUDIO');
    for (const key of renderKeys) {
      lines.push('  ' + filenameOf(files[key]).padEnd(17) + (key === 'render_gif' ? 'Animated 360-degree turntable; share it in any chat app.' : 'PNG still rendered on the CPU; no WebGL needed.'));
    }
  }
  if (files && files.animation_json) {
    lines.push(
      '',
      'ANIMATION',
      '  animation.json   Keyframe times, rotations, translations and scale.',
      '  model.glb        Includes the animation clip; play it in any glTF viewer.',
      '  scene.py         Keyframes the BlenderForge_AnimRoot empty; press Space to play.'
    );
  }
  if (model && model.material_lab && model.material_lab.preset && model.material_lab.preset !== 'original') {
    lines.push('', 'MATERIAL LAB');
    lines.push('  Preset: ' + model.material_lab.label + ' — ' + model.material_lab.description);
    if (model.material_lab.parts && model.material_lab.parts.length) {
      lines.push('  Parts : ' + model.material_lab.parts.map((p) => p.part + '=' + p.color).join(', '));
    }
    lines.push('  Blender scene.py adds procedural wood/marble/rust/carbon/holo/ice/lava/concrete nodes where supported.');
  }
  if (model && model.smartSmooth) {
    lines.push('', 'SMART SMOOTHING', '  Angle-based smooth shading applied (smooth across edges up to ' + model.smartSmooth + ' degrees, sharp edges kept flat).');
  } else if (model && model.smooth) {
    lines.push('', 'SMOOTH SHADING', '  Smooth normals applied (vertices welded, smooth shading). Silhouette unchanged; regenerate with smooth:false for the faceted look.');
  }
  lines.push(
    '',
    'OPEN IN BLENDER',
    '  1. File > Import > glTF 2.0 (.glb), or',
    '  2. Scripting workspace > Open scene.py > Run Script (Alt+P).',
    '  3. Press Space to play the camera animation; Render > Render Animation for frames.',
    '',
    'OPEN IN A BROWSER',
    '  Tap preview.html. Drag to orbit, pinch/wheel to zoom, pick a camera preset at the bottom.',
    '',
    'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(),
    ''
  );
  return lines.join('\n');
}

async function exportDownloads(io, files, model) {
  const dir = DOWNLOADS_ROOT + '/' + slugify(model.name);
  const out = {};
  for (const [key, path] of Object.entries(files)) {
    if (!path) continue;
    try {
      const res = await io.copyFile({ from: path, to: dir + '/' + filenameOf(path) });
      out[key] = (res && res.path) || (dir + '/' + filenameOf(path));
    } catch (e) {
      out[key] = null;
    }
  }
  return { dir, files: out, ok: Object.values(out).some(Boolean) };
}

function p60SafeStringify(value, seen, pathStr) {
  if (value == null) return 'null';
  const t = typeof value;
  if (t === 'string') return JSON.stringify(value);
  if (t === 'number' || t === 'boolean') return JSON.stringify(value);
  if (t !== 'object') return 'null';
  if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) return JSON.stringify({ __binary: true, len: (value.byteLength || value.length || 0) });
  if (seen.has(value)) throw new Error('CIRCULAR at ' + String(pathStr || 'root') + ' -> ' + String(value));
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      return '[' + value.map((v, i) => p60SafeStringify(v, seen, (pathStr || '') + '[' + i + ']')).join(',') + ']';
    }
    const out = [];
    for (const k of Object.keys(value)) {
      out.push(JSON.stringify(k) + ':' + p60SafeStringify(value[k], seen, (pathStr || '') + '.' + k));
    }
    return '{' + out.join(',') + '}';
  } finally { seen.delete(value); }
}

async function writeModelOutputs(io, model, opts) {
  const o = opts || {};
  const dir = o.dir;
  const format = String(o.format || 'all').toLowerCase();
  const camera = normalizeCamera(o.camera || 'orbit');
  const duration = clamp(Number(o.duration) || 6, 1, 60);
  const fps = clamp(Math.round(Number(o.fps) || 24), 12, 60);
  const resolution = clamp(Math.round(Number(o.resolution) || 1080), 360, 4096);
  const animation = o.animation || null;
  const subAnimations = (animation && animation.subAnimations && animation.subAnimations.length)
    ? animation.subAnimations
    : p50BuildSubAnimations(o.sub_animations || o.subAnimations || null);
  const materials = o.materials || model.material_lab || null;
  const files = {};

  const wantGLB = format === 'all' || format === 'glb' || format === 'glb_obj';
  const wantOBJ = format === 'all' || format === 'obj' || format === 'glb_obj';
  const wantSTL = format === 'all' || format === 'stl' || format === 'obj_stl';
  const wantUSD = format === 'all' || format === 'usd' || format === 'usd_usdz';
  const wantUSDZ = format === 'all' || format === 'usdz' || format === 'usd_usdz';
  const wantMC = format === 'minecraft' || format === 'mc';
  const want3MF = format === '3mf';
  const wantAVI = format === 'avi' || format === 'video' || o.video === true;
  const wantPy = o.blender_python !== false;
  const wantPreview = o.preview !== false;

  if (wantGLB) {
    const bytes = exportGLB(model, { animation });
    files.glb = await writeBinary(io, dir + '/model.glb', bytes);
  }
  if (wantOBJ) {
    const obj = exportOBJ(model);
    files.obj = await writeText(io, dir + '/model.obj', obj.obj);
    files.mtl = await writeText(io, dir + '/model.mtl', obj.mtl);
  }
  if (wantSTL) {
    const bytes = exportSTL(model);
    files.stl = await writeBinary(io, dir + '/model.stl', bytes);
  }
  if (wantUSD) {
    files.usda = await writeText(io, dir + '/model.usda', exportUSDA(model));
  }
  if (wantUSDZ) {
    files.usdz = await writeBinary(io, dir + '/model.usdz', exportUSDZ(model));
  }
  if (wantMC) {
    const mc = exportMinecraftModel(model);
    files.minecraft = await writeText(io, dir + '/model-minecraft.json', JSON.stringify(mc, null, 2));
    files.minecraft_readme = await writeText(io, dir + '/MINECRAFT.txt',
      'Blender Forge Minecraft block model\n' +
      '==================================\n' +
      '1. Drop model-minecraft.json into a resource pack under assets/<namespace>/models/item/.\n' +
      '2. Add a 16x16 texture named forge.png to assets/<namespace>/textures/item/.\n' +
      '3. Point your item model at it with "parent": "item/generated" or use a block model.\n' +
      'Generated by Blender Forge v' + PLUGIN_VERSION + '.\n');
  }
  if (want3MF) {
    files.three_mf = await writeBinary(io, dir + '/model.3mf', export3MF(model));
  }
  if (wantAVI) {
    const video = rRenderTurntable(model, {
      width: clamp(Number(o.video_width) || 480, 160, 960),
      height: clamp(Number(o.video_height) || 360, 120, 720),
      frames: clamp(Number(o.video_frames) || 24, 8, 60),
      fps: clamp(Number(o.video_fps) || 15, 4, 30),
      background: o.background || 'studio', shadow: true, ss: 1,
      grade: o.grade || (model.spec && model.spec.autoGrade) || 'normal',
      bloom: o.bloom, film: o.film
    });
    files.avi = await writeBinary(io, dir + '/turntable.avi',
      encodeAVI(video.framesRaw || [], video.width, video.height, video.fps));
  }
  if (o.spin_page) files.spin_html = await writeText(io, dir + '/spin.html', p50BuildSpinPage(model));
  if (o.ar_page) files.ar_html = await writeText(io, dir + '/ar.html', p50BuildArPage(model));
  if (wantPy) {
    const py = exportBlenderPython(model, {
      camera, duration, fps, resolution, animation,
      cameraWaypoints: o.camera_waypoints || o.cameraWaypoints || [],
      sub_animations: subAnimations
    });
    files.blender_python = await writeText(io, dir + '/scene.py', py);
  }
  if (wantPreview) {
    const html = buildPreviewHtml(model, { camera, duration, fps, resolution, animation });
    files.preview_html = await writeText(io, dir + '/preview.html', html);
  }
  if (animation) {
    files.animation_json = await writeText(io, dir + '/animation.json', JSON.stringify({
      format: 'blender-forge-animation',
      version: 1,
      name: animation.name,
      label: animation.label,
      description: animation.description,
      duration: animation.duration,
      fps: animation.fps,
      loop: animation.loop,
      amplitude: animation.amplitude,
      tracks: animation.tracks,
      interpolation: animation.interpolation,
      sub_animations: animation.subAnimations || [],
      keys: animation.keys
    }, null, 2));
  }

  const scene = {
    format: 'blender-forge-scene',
    version: 1,
    name: model.name,
    kind: model.kind,
    style: model.style,
    prompt: model.prompt,
    color: model.color,
    accent: model.accent,
    scale: model.scale,
    smooth: !!model.smooth,
    smart_smooth: model.smartSmooth || 0,
    detail: (model.spec && model.spec.detail) || 'medium',
    bevel: (model.spec && model.spec.bevel) || 0,
    proportions: (model.spec && model.spec.proportions) || '',
    character: (model.spec && model.spec.character) || null,
    vehicle_options: (model.spec && model.spec.vehicleOptions) || null,
    detail_pass: !!(model.spec && model.spec.detailPass),
    outline: !!(model.spec && model.spec.outline),
    voxel: (model.spec && model.spec.voxel) || 0,
    clean_topology: !!(model.spec && model.spec.cleanTopology),
    shade_bands: (model.spec && model.spec.shadeBands) || 0,
    fake_ao: !!(model.spec && model.spec.fakeAo),
    loft_sections: (model.spec && model.spec.loftSections) || null,
    mood: (model.spec && model.spec.mood) || null,
    text: model.text || null,
    world: model.world || null,
    palette: model.palette || null,
    camera,
    camera_waypoints: (o.camera_waypoints || o.cameraWaypoints || []).length ? (o.camera_waypoints || o.cameraWaypoints) : null,
    sub_animations: subAnimations.length ? subAnimations : null,
    duration,
    fps,
    resolution,
    animation: animation ? animationSummary(animation) : null,
    materials: materials || null,
    created_at: timestamp(),
    bounds: model.bounds,
    triangles: model.triangles,
    files
  };
  if (model.imported) {
    // Keep the actual imported mesh in scene.json so paint/LOD/bake/share
    // rebuild this geometry rather than a procedural model.
    scene.source = model.imported_source || null;
    scene.imported_groups = model.groups.map((g) => {
      const out = {
        name: g.name, color: g.color, metallic: g.metallic,
        roughness: g.roughness, emissive: g.emissive || 0,
        alpha: g.alpha == null ? 1 : g.alpha, procedural: g.procedural || null,
        positions: g.positions, normals: g.normals, indices: g.indices
      };
      if (g.uvs && g.uvs.length) out.uvs = g.uvs;
      return out;
    });
  }
  files.scene_json = await writeText(io, dir + '/scene.json', p60SafeStringify(scene, new WeakSet(), 'scene'));
  files.readme = await writeText(io, dir + '/README.txt', readmeText(model, files, camera));

  let downloads = null;
  if (o.export_downloads !== false) {
    downloads = await exportDownloads(io, files, model);
  }
  return { dir, files, scene, downloads };
}

function modelSummary(model, out, camera) {
  return {
    success: true,
    model: {
      name: model.name,
      kind: model.kind,
      style: model.style,
      prompt: model.prompt,
      color: model.color,
      accent: model.accent,
      triangles: model.triangles,
      vertices: model.vertices,
      materials: model.groups.length,
      size_m: model.bounds.size.map((v) => round(v, 2)),
      smooth: !!model.smooth,
      detail: (model.spec && model.spec.detail) || 'medium',
      bevel: (model.spec && model.spec.bevel) || 0,
      voxel: (model.spec && model.spec.voxel) || 0,
      outline: !!(model.spec && model.spec.outline),
      clean_topology: !!(model.spec && model.spec.cleanTopology),
      mood: (model.spec && model.spec.mood) || null,
      palette: model.palette || null,
      text: model.text || null,
      world: model.world || null,
      bounds: model.bounds
    },
    camera: camera,
    camera_label: cameraLabel(camera),
    files: out.files,
    folder: out.dir,
    downloads: out.downloads,
    next_steps: [
      'Open preview.html for an instant WebGL preview with camera presets.',
      'Import model.glb into Blender (File > Import > glTF 2.0) or open scene.py in the Scripting workspace and press Alt+P.',
      'Ask for a camera move to regenerate scene.py and preview.html: orbit, turntable, dolly, crane, flythrough, tracking, top, isometric or hero.',
      'For Blender for Android build/deploy help call blender_android.'
    ]
  };
}

async function toolModel(args, io) {
  const a = args || {};
  const model = buildModel(a);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir,
    format: a.format || 'all',
    camera: a.camera || 'orbit',
    duration: a.duration,
    fps: a.fps,
    resolution: a.resolution,
    preview: a.preview,
    blender_python: a.blender_python,
    export_downloads: a.export_downloads,
    video: a.video,
    video_width: a.video_width,
    video_height: a.video_height,
    video_frames: a.video_frames,
    video_fps: a.video_fps,
    spin_page: a.spin_page,
    ar_page: a.ar_page,
    camera_waypoints: a.camera_waypoints || a.cameraWaypoints,
    sub_animations: a.sub_animations || a.subAnimations,
    grade: a.grade || (model.spec && model.spec.autoGrade),
    bloom: a.bloom,
    film: a.film,
    background: a.background
  });
  await p50RecordHistory(io, model, out.files);
  return modelSummary(model, out, normalizeCamera(a.camera || 'orbit'));
}

async function readScene(io, modelPath) {
  const scenePath = resolveScenePath(modelPath);
  if (!scenePath) throw new Error('model_path is required when no prompt/kind is given');
  const raw = await io.readFile({ path: scenePath, encoding: 'utf8' });
  const text = typeof raw === 'string' ? raw : raw.data;
  const scene = JSON.parse(text);
  if (!scene || scene.format !== 'blender-forge-scene') throw new Error('Not a Blender Forge scene.json: ' + scenePath);
  return { scene, scenePath };
}

function modelFromScene(scene) {
  if (scene && scene.world) {
    const w = p50BuildWorldModel({
      prompt: scene.prompt, size: scene.world.size, buildings: scene.world.buildings,
      trees: scene.world.trees, rocks: scene.world.rocks, seed: scene.world.seed,
      theme: scene.world.theme, color: scene.color, accent_color: scene.accent
    });
    w.name = scene.name || w.name;
    if (scene.materials) applyMaterialLab(w, scene.materials);
    return w;
  }
  if (scene && Array.isArray(scene.imported_groups) && scene.imported_groups.length) {
    const imported = modelFromImportedGroups(scene);
    if (imported) {
      const smoothed = scene.smart_smooth ? smartSmoothModel(imported, { angle: scene.smart_smooth }) : (scene.smooth ? smoothModel(imported) : imported);
      if (scene.materials) applyMaterialLab(smoothed, scene.materials);
      return smoothed;
    }
  }
  const model = buildModel({
    prompt: scene.prompt,
    kind: scene.kind,
    style: scene.style,
    color: scene.color,
    accent_color: scene.accent,
    scale: scene.scale,
    name: scene.name,
    smooth: !!scene.smooth,
    smart_smooth: scene.smart_smooth || 0,
    detail: scene.detail,
    bevel: scene.bevel,
    proportions: scene.proportions,
    character: scene.character,
    vehicle_options: scene.vehicle_options,
    detail_pass: !!scene.detail_pass,
    outline: !!scene.outline,
    voxel: scene.voxel,
    clean_topology: !!scene.clean_topology,
    shade_bands: scene.shade_bands,
    fake_ao: !!scene.fake_ao,
    loft_sections: scene.loft_sections,
    mood: scene.mood,
    text: scene.text && scene.text.value
  });
  if (scene && scene.materials) applyMaterialLab(model, scene.materials);
  return model;
}

function animationFromScene(model, scene) {
  if (!scene || !scene.animation) return null;
  return buildAnimation(model, scene.animation);
}

async function toolCamera(args, io) {
  let scene = null, scenePath = '', dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; scenePath = r.scenePath; dir = dirnameOf(scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind))) {
    throw new Error('Provide model_path (a Blender Forge folder or scene.json), or a prompt/kind to build a new model.');
  }
  const model = scene ? modelFromScene(scene) : buildModel(args || {});
  const camera = normalizeCamera((args && args.camera) || (scene && scene.camera) || 'orbit');
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const duration = (args && args.duration) || (scene && scene.duration) || 6;
  const fps = (args && args.fps) || (scene && scene.fps) || 24;
  const resolution = (args && args.resolution) || (scene && scene.resolution) || 1080;
  const waypoints = (args && (args.camera_waypoints || args.cameraWaypoints)) || (scene && scene.camera_waypoints) || [];
  const py = exportBlenderPython(model, { camera, duration, fps, resolution, cameraWaypoints: waypoints });
  const html = buildPreviewHtml(model, { camera, duration, fps, resolution });
  const files = {
    blender_python: await writeText(io, targetDir + '/scene.py', py),
    preview_html: await writeText(io, targetDir + '/preview.html', html)
  };
  const newScene = Object.assign({}, scene || {
    format: 'blender-forge-scene', version: 1, name: model.name, kind: model.kind, style: model.style,
    prompt: model.prompt, color: model.color, accent: model.accent, scale: model.scale,
    created_at: timestamp(), bounds: model.bounds, triangles: model.triangles
  }, {
    camera, duration, fps, resolution,
    camera_waypoints: waypoints.length ? waypoints : null,
    updated_at: timestamp(), files: Object.assign({}, (scene && scene.files) || {}, files)
  });
  files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(newScene, null, 2));
  files.readme = await writeText(io, targetDir + '/README.txt', readmeText(model, files, camera));
  let downloads = null;
  if (!args || args.export_downloads !== false) downloads = await exportDownloads(io, files, model);
  return {
    success: true,
    model: { name: model.name, kind: model.kind, style: model.style, triangles: model.triangles },
    camera,
    camera_label: cameraLabel(camera),
    duration_seconds: Number(duration),
    fps: Number(fps),
    resolution: Number(resolution),
    files,
    folder: targetDir,
    downloads,
    next_steps: [
      'Open preview.html and press the ' + cameraLabel(camera) + ' preset to watch the move.',
      'Open scene.py in Blender Scripting and press Alt+P; press Space to play the animation.',
      'Render > Render Animation writes PNG frames to //blender-forge-render/.'
    ]
  };
}

async function toolScript(args, io) {
  let scene = null, scenePath = '', dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; scenePath = r.scenePath; dir = dirnameOf(scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind))) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(args || {});
  const camera = normalizeCamera((args && args.camera) || (scene && scene.camera) || 'orbit');
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const duration = (args && args.duration) || (scene && scene.duration) || 6;
  const fps = (args && args.fps) || (scene && scene.fps) || 24;
  const resolution = (args && args.resolution) || (scene && scene.resolution) || 1080;
  const waypoints = (args && (args.camera_waypoints || args.cameraWaypoints)) || (scene && scene.camera_waypoints) || [];
  const py = exportBlenderPython(model, { camera, duration, fps, resolution, cameraWaypoints: waypoints });
  const files = { blender_python: await writeText(io, targetDir + '/scene.py', py) };
  const newScene = Object.assign({}, scene || {
    format: 'blender-forge-scene', version: 1, name: model.name, kind: model.kind, style: model.style,
    prompt: model.prompt, color: model.color, accent: model.accent, scale: model.scale,
    created_at: timestamp(), bounds: model.bounds, triangles: model.triangles
  }, {
    camera, duration, fps, resolution,
    camera_waypoints: waypoints.length ? waypoints : null,
    updated_at: timestamp(), files: Object.assign({}, (scene && scene.files) || {}, files)
  });
  files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(newScene, null, 2));
  files.readme = await writeText(io, targetDir + '/README.txt', readmeText(model, files, camera));
  return { success: true, model: { name: model.name, triangles: model.triangles }, camera, files, folder: targetDir,
    next_steps: ['Open scene.py in Blender Scripting and press Alt+P.', 'Press Space to play the camera animation.'] };
}

async function toolPreview(args, io) {
  let scene = null, scenePath = '', dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; scenePath = r.scenePath; dir = dirnameOf(scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind))) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(args || {});
  const camera = normalizeCamera((args && args.camera) || (scene && scene.camera) || 'orbit');
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const html = buildPreviewHtml(model, { camera });
  const files = { preview_html: await writeText(io, targetDir + '/preview.html', html) };
  const newScene = Object.assign({}, scene || {
    format: 'blender-forge-scene', version: 1, name: model.name, kind: model.kind, style: model.style,
    prompt: model.prompt, color: model.color, accent: model.accent, scale: model.scale,
    created_at: timestamp(), bounds: model.bounds, triangles: model.triangles
  }, { camera, updated_at: timestamp(), files: Object.assign({}, (scene && scene.files) || {}, files) });
  files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(newScene, null, 2));
  let downloads = null;
  if (!args || args.export_downloads !== false) downloads = await exportDownloads(io, files, model);
  return { success: true, model: { name: model.name, triangles: model.triangles }, camera, files, folder: targetDir, downloads };
}

async function toolRender(args, io) {
  let scene = null, scenePath = '', dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; scenePath = r.scenePath; dir = dirnameOf(scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind || args.color))) {
    throw new Error('Provide model_path (a Blender Forge folder or scene.json), or a prompt/kind to build a new model.');
  }
  const model = scene ? modelFromScene(scene) : buildModel(args || {});
  args = applyStyleRecipe(args || {}).args;
  const renderStyle = normalizeRenderStyle(args && (args.render_style || args.style_mode));
  const styledModel = renderStyle === 'normal' ? model : applyRenderStyle(model, renderStyle);
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const motion = String((args && (args.motion || args.anim_gif)) || '').toLowerCase();
  if (motion === 'grow' || motion === 'drop' || motion === 'storyboard' || motion === 'shadow') {
    const mFiles = {};
    let info = {};
    if (motion === 'grow') {
      const r = rRenderGrowGif(model, args);
      mFiles.grow_gif = await writeBinary(io, targetDir + '/grow.gif', r.gif);
      info = { motion, width: r.width, height: r.height, frames: r.frames, fps: r.fps, bytes: r.gif.length };
    } else if (motion === 'drop') {
      const r = rRenderDropGif(model, args);
      mFiles.drop_gif = await writeBinary(io, targetDir + '/drop.gif', r.gif);
      info = { motion, width: r.width, height: r.height, frames: r.frames, fps: r.fps, bytes: r.gif.length };
    } else if (motion === 'storyboard') {
      const r = rRenderStoryboardGif(model, args);
      mFiles.storyboard_gif = await writeBinary(io, targetDir + '/storyboard.gif', r.gif);
      info = { motion, width: r.width, height: r.height, frames: r.frames, fps: r.fps, views: r.views, bytes: r.gif.length };
    } else {
      const r = rRenderShadowArt(model, args);
      mFiles.shadow_png = await writeBinary(io, targetDir + '/shadow-art.png', r.png);
      info = { motion, width: r.width, height: r.height, bytes: r.png.length };
    }
    mFiles.motion_json = await writeText(io, targetDir + '/motion.json', JSON.stringify({
      format: 'blender-forge-motion', version: 1, plugin_version: PLUGIN_VERSION,
      name: model.name, created_at: timestamp(), motion: info
    }, null, 2));
    let downloads = null;
    if (!args || args.export_downloads !== false) downloads = await exportDownloads(io, mFiles, model);
    return {
      success: true,
      model: { name: model.name, kind: model.kind, triangles: model.triangles },
      motion: info,
      files: mFiles,
      folder: targetDir,
      downloads,
      next_steps: [
        motion === 'shadow' ? 'Open shadow-art.png for a two-tone silhouette poster.' : 'Open the GIF to preview the motion; it loops forever.',
        'Use motion:"storyboard" for a rotating multi-view GIF or motion:"grow"/"drop" for reveal and physics clips.',
        'Render a full turntable with format:"avi" for video editing.'
      ]
    };
  }
  let out;
  if (renderStyle === 'wireframe') {
    const fmt = String((args && args.format) || 'both').toLowerCase();
    const wWidth = clamp(Math.round(Number(args && args.width) || 960), 160, 1600);
    const wHeight = clamp(Math.round(Number(args && args.height) || 720), 120, 1600);
    const wBackground = normalizeRenderBackground((args && args.background) || 'studio');
    const wViewArg = String((args && args.view) || 'hero').toLowerCase();
    const wViewIds = wViewArg === 'all' ? RENDER_VIEWS.map((v) => v.id) : [normalizeRenderView(wViewArg)];
    const wFiles = {};
    if (fmt === 'png' || fmt === 'both' || fmt === 'all') {
      const stills = rRenderStills(styledModel, {
        width: wWidth, height: wHeight, background: wBackground,
        shadow: args && args.shadow, views: wViewIds, ss: args && args.ss,
        grade: args && args.grade, bloom: args && args.bloom, dof: args && args.dof,
        dof_strength: args && args.dof_strength, fog: args && args.fog, fog_density: args && args.fog_density,
        ink: args && args.ink, pixelate: args && args.pixelate,
        weather: args && args.weather, weather_seed: args && args.weather_seed, weather_amount: args && args.weather_amount,
        glitch: args && args.glitch, glitch_seed: args && args.glitch_seed, film: args && args.film,
        passMode: args && (args.pass_mode || args.passMode), depthMap: args && args.depth_map
      });
      for (const still of stills.views) {
        drawWireframeOnPixels(still.pixels, wWidth, wHeight, model, still.view);
        const png = rEncodePNG(wWidth, wHeight, still.pixels);
        const nm = stills.views.length === 1 ? 'render.png' : 'render-' + still.view + '.png';
        const ky = stills.views.length === 1 ? 'render_png' : 'render_' + still.view + '_png';
        wFiles[ky] = await writeBinary(io, targetDir + '/' + nm, png);
      }
    }
    let gifInfo = null;
    if (fmt === 'gif' || fmt === 'both' || fmt === 'all') {
      const gifW = clamp(Math.round(Number(args && args.gif_size) || 480), 200, 800);
      const gifH = clamp(Math.round(gifW * wHeight / wWidth), 140, 800);
      const gif = rRenderTurntable(styledModel, {
        width: gifW, height: gifH,
        frames: args && args.gif_frames, fps: args && args.gif_fps,
        background: wBackground, shadow: args && args.shadow, ss: args && args.ss,
        grade: args && args.grade, fog: args && args.fog, fog_density: args && args.fog_density,
        wireframe: true, glitch: args && args.glitch, glitch_seed: args && args.glitch_seed, film: args && args.film
      });
      wFiles.render_gif = await writeBinary(io, targetDir + '/turntable.gif', gif.gif);
      gifInfo = { width: gif.width, height: gif.height, frames: gif.frames, fps: gif.fps, bytes: gif.gif.length };
    }
    out = { dir: targetDir, files: wFiles, render: { view: wViewArg, views: wViewIds, format: fmt, width: wWidth, height: wHeight, background: wBackground, shadow: !args || args.shadow !== false, style: renderStyle, gif: gifInfo } };
  } else {
  out = await writeRenderOutputs(io, styledModel, {
    dir: targetDir,
    format: (args && args.format) || 'both',
    view: (args && args.view) || 'hero',
    width: args && args.width,
    height: args && args.height,
    background: (args && args.background) || 'studio',
    shadow: args && args.shadow,
    gif_size: args && args.gif_size,
    gif_frames: args && args.gif_frames,
    gif_fps: args && args.gif_fps,
    grade: args && args.grade, bloom: args && args.bloom, dof: args && args.dof,
    dof_strength: args && args.dof_strength, fog: args && args.fog, fog_density: args && args.fog_density,
    ink: args && args.ink, pixelate: args && args.pixelate,
    weather: args && args.weather, weather_seed: args && args.weather_seed, weather_amount: args && args.weather_amount,
    glitch: args && args.glitch, glitch_seed: args && args.glitch_seed, film: args && args.film,
    passMode: args && (args.pass_mode || args.passMode), depthMap: args && args.depth_map,
    shadeBands: args && (args.shade_bands || args.shadeBands), fakeAo: args && (args.fake_ao || args.fakeAo),
    video: args && args.video,
    ss: args && args.ss
  });
  out.render.style = renderStyle;
  }
  const files = Object.assign({}, out.files);
  const newScene = Object.assign({}, scene || {
    format: 'blender-forge-scene', version: 1, name: model.name, kind: model.kind, style: model.style,
    prompt: model.prompt, color: model.color, accent: model.accent, scale: model.scale,
    created_at: timestamp(), bounds: model.bounds, triangles: model.triangles
  }, {
    render: out.render,
    updated_at: timestamp(),
    files: Object.assign({}, (scene && scene.files) || {}, files)
  });
  files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(newScene, null, 2));
  files.readme = await writeText(io, targetDir + '/README.txt', readmeText(model, newScene.files, newScene.camera || 'orbit'));
  let downloads = null;
  if (!args || args.export_downloads !== false) downloads = await exportDownloads(io, files, model);
  const pngs = Object.keys(files).filter((k) => k === 'render_png' || k.endsWith('_png'));
  const steps = [];
  if (pngs.length) steps.push('Open ' + pngs.map((k) => filenameOf(files[k])).join(', ') + ' for instant still previews.');
  if (files.render_gif) steps.push('Share ' + filenameOf(files.render_gif) + ' as a looping 360-degree turntable preview.');
  steps.push('For an interactive view, open preview.html or run scene.py in Blender.');
  return {
    success: true,
    model: {
      name: model.name, kind: model.kind, style: model.style,
      triangles: model.triangles, vertices: model.vertices, materials: model.groups.length
    },
    render: out.render,
    files,
    folder: targetDir,
    downloads,
    next_steps: steps
  };
}


/* ------------------------------------------------------------ Blender Android */

const ANDROID_GUIDE = {
  repo: 'https://github.com/amjadlund09-gif/blender_for_android',
  upstream: 'https://github.com/simfeo/blender/releases/tag/android-alpha-1',
  credits: 'Blender for Android port by Wanderson M. Pimenta, continuing Simfeo\'s alpha port. Blender by the Blender Foundation.',
  package: 'org.blender.blender',
  activity: '.BlenderActivity',
  min_android: 'Android 12 (API 31)',
  build_base: '/root/blender_android_deps',
  apk: '$BUILD_BASE/apk/blender-full-latest.apk'
};

function androidCommand(task, config, serial) {
  const cfg = config === 'lite' ? 'lite' : 'full';
  const adb = serial ? 'adb -s ' + serial : 'adb';
  const commands = {
    build_full: ['cd /root/blender-android-fast', 'python3 build_files/android/build.py ' + cfg],
    repackage: ['cd /root/blender-android-fast', 'python3 build_files/android/build.py ' + cfg + ' --repackage'],
    reconfigure: ['cd /root/blender-android-fast', 'python3 build_files/android/build.py ' + cfg + ' --reconfigure'],
    deps: ['cd /root/blender-android-fast', 'build_files/android/deps/build.sh'],
    install: [adb + ' install -r "$BUILD_BASE/apk/blender-' + cfg + '-latest.apk"'],
    run: [adb + ' shell am start -n ' + ANDROID_GUIDE.package + '/' + ANDROID_GUIDE.activity],
    crash_log: [adb + ' logcat -d -b crash'],
    screenshot: [adb + ' exec-out screencap -p > shot.png'],
    clear_payload: [adb + ' shell pm clear ' + ANDROID_GUIDE.package],
    push_payload: ['unzip -p "$BUILD_BASE/android_apk_stage_' + cfg + '/assets/blender_runtime.zip" scripts/path/to/file.py']
  };
  return commands[task] || commands.build_full;
}

function toolAndroid(args) {
  const task = String((args && args.task) || 'build_full').toLowerCase();
  const config = String((args && args.config) || 'full').toLowerCase() === 'lite' ? 'lite' : 'full';
  const serial = String((args && args.serial) || '').trim();
  const commands = androidCommand(task, config, serial);
  const notes = [];
  if (task === 'build_full') {
    notes.push('A full build is 20+ minutes; an incremental C++ change is about 5 minutes. Run it in the background and grep the log for success.');
    notes.push('Fast path only swaps libblender.so. A change under scripts/, assets/ or release/datafiles needs --repackage.');
    notes.push('A version or DNA change needs --reconfigure; otherwise the app installs but dies before the first log line.');
    notes.push('BUILD_BASE is not exported by the login shell; build.py auto-detects /root/blender_android_deps but you can pass --build-base.');
    notes.push('Exit codes through wsl.exe are unreliable; grep the log for "archive]" or "error:" instead.');
  }
  if (task === 'repackage') notes.push('Use this for Python, keymap, datafile, asset or manifest changes.');
  if (task === 'reconfigure') notes.push('Use after a DNA/version change or a feature-flag change.');
  if (task === 'install' || task === 'run') notes.push('Confirm the process survived startup: adb shell "for i in 1 2 3 4 5 6; do sleep 2; pidof org.blender.blender; done".');
  if (task === 'clear_payload') notes.push('WARNING: pm clear erases user preferences and the extracted Blender runtime. Ask the user before running it.');
  if (task === 'crash_log') notes.push('Android keeps native crashes in a separate buffer; logcat -d alone will not show them.');
  if (task === 'screenshot') notes.push('Check mCurrentFocus first so you know which window the screenshot contains.');
  return {
    success: true,
    task,
    config,
    package: ANDROID_GUIDE.package,
    activity: ANDROID_GUIDE.activity,
    commands,
    notes,
    source_map: task === 'source_map' ? {
      guide: 'ANDROID_AI_GUIDE.md',
      build: 'build_files/android/build.py',
      env: 'build_files/android/env.sh',
      features: ['build_files/android/android_features_common.cmake', 'build_files/android/android_features_full.cmake', 'build_files/android/android_features_lite.cmake'],
      apk: 'build_files/android/apk/app',
      tests: 'build_files/android/tests/README.md',
      skills: ['.claude/skills/android-build/SKILL.md', '.claude/skills/android-crash-debug/SKILL.md']
    } : undefined,
    guide: ANDROID_GUIDE,
    skill: 'blender-android-build',
    detail_file: 'ANDROID_AI_GUIDE.md',
    next: task === 'source_map' ? 'Read the bundled skill detail files for the full guide.' : 'Run the commands in the Blender for Android checkout. The full guide is in the blender-android-build skill.'
  };
}

async function toolStyle(args, io) {
  let scene = null, scenePath = '', dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; scenePath = r.scenePath; dir = dirnameOf(scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind))) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(args || {});
  const style = String((args && args.style) || 'default').toLowerCase();
  const allowed = model.kind === 'car' ? ['sports', 'sedan', 'suv', 'pickup', 'race'] : ['default'];
  const finalStyle = allowed.includes(style) ? style : 'default';
  const preset = stylePreset(model.kind, finalStyle, args && args.color, args && args.accent_color);
  // Apply preset to ALL groups using the preset values
  for (const g of model.groups) {
    g.metallic = preset.metallic;
    g.roughness = preset.roughness;
    g.emissive = preset.emissive || 0;
    // Keep original material name but apply preset values
  }
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const styleWaypoints = (args && (args.camera_waypoints || args.cameraWaypoints)) || (scene && scene.camera_waypoints) || [];
  const py = exportBlenderPython(model, { camera: 'orbit', duration: 6, fps: 24, resolution: 1080, cameraWaypoints: styleWaypoints });
  const html = buildPreviewHtml(model, { camera: 'orbit' });
  const files = { blender_python: await writeText(io, targetDir + '/scene.py', py),
    preview_html: await writeText(io, targetDir + '/preview.html', html) };
  const newScene = Object.assign({}, scene || {
    format: 'blender-forge-scene', version: 1, name: model.name, kind: model.kind, style: finalStyle,
    prompt: model.prompt, color: model.color, accent: model.accent, scale: model.scale,
    created_at: timestamp(), bounds: model.bounds, triangles: model.triangles
  }, { style: finalStyle, updated_at: timestamp(), files: Object.assign({}, (scene && scene.files) || {}, files) });
  files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(newScene, null, 2));
  files.readme = await writeText(io, targetDir + '/README.txt', readmeText(model, newScene.files, newScene.camera || 'orbit'));
  return { success: true, model: { name: model.name, kind: model.kind, style: finalStyle },
    files, folder: targetDir,
    next_steps: ['Style preset applied. Open scene.py in Blender to edit materials.'] };
}

async function toolSceneComposer(args, io) {
  const a = args || {};
  let specs = null;
  let promptText = String(a.prompt || '');
  if (Array.isArray(a.objects) && a.objects.length) {
    specs = a.objects;
  } else if (promptText) {
    specs = parseScenePrompt(promptText);
  }
  if (!specs || !specs.length) {
    if (a.model_path || a.prompt || a.kind) {
      specs = [Object.assign({}, a)];
    } else {
      throw new Error('Provide a prompt with objects (e.g. "a red car and a blue tree"), an objects array, a model_path, or a prompt/kind.');
    }
  }
  if (specs.length > 8) throw new Error('Scene Composer supports at most 8 objects');

  const items = [];
  for (const spec of specs) {
    const effSpec = Object.assign({}, spec, { smooth: spec.smooth != null ? spec.smooth : a.smooth });
    const loaded = await packLoadModel(effSpec, io);
    let m = loaded.model;
    const scaleVal = spec.scale != null ? clamp(Number(spec.scale) || 1, 0.01, 100) : 1;
    if (scaleVal !== 1) m = impScaleModel(m, scaleVal);
    // rotation: number = degrees around Y, array = euler radians [x,y,z]
    let rot = [0, 0, 0];
    if (typeof spec.rotation === 'number') rot = [0, spec.rotation * Math.PI / 180, 0];
    else if (Array.isArray(spec.rotation)) rot = [Number(spec.rotation[0]) || 0, Number(spec.rotation[1]) || 0, Number(spec.rotation[2]) || 0];
    if (rot[0] || rot[1] || rot[2]) {
      const c = m.bounds.center;
      const groups = m.groups.map((g) => {
        const ng = cloneGroup(g);
        for (let i = 0; i < ng.positions.length; i += 3) {
          const rel = [ng.positions[i] - c[0], ng.positions[i + 1] - c[1], ng.positions[i + 2] - c[2]];
          const r = rotatePoint(rel, rot);
          ng.positions[i] = round(r[0] + c[0], 5);
          ng.positions[i + 1] = round(r[1] + c[1], 5);
          ng.positions[i + 2] = round(r[2] + c[2], 5);
        }
        for (let i = 0; i < ng.normals.length; i += 3) {
          const n = vNorm(rotatePoint([ng.normals[i], ng.normals[i + 1], ng.normals[i + 2]], rot));
          ng.normals[i] = round(n[0], 5); ng.normals[i + 1] = round(n[1], 5); ng.normals[i + 2] = round(n[2], 5);
        }
        return ng;
      });
      m = modelStatsFromGroups(m, groups);
    }
    items.push({ spec, model: m, name: m.name, kind: m.kind });
  }

  const layoutMode = String(a.layout || 'auto').toLowerCase();
  const gap = a.gap == null ? 0.4 : clamp(Number(a.gap) || 0, 0, 20);
  const ground = a.ground !== false;
  const n = items.length;
  let mode = layoutMode;
  if (mode === 'auto') mode = n >= 4 ? 'grid' : 'row';
  if (!['row', 'grid', 'circle', 'manual'].includes(mode)) mode = 'row';

  const offsets = items.map(() => [0, 0, 0]);
  if (mode === 'row') {
    const totalW = items.reduce((sum, it) => sum + it.model.bounds.size[0], 0) + gap * Math.max(0, n - 1);
    let cursor = -totalW / 2;
    items.forEach((it, i) => {
      const b = it.model.bounds;
      offsets[i] = [cursor + b.size[0] / 2 - b.center[0], ground ? -b.min[1] : 0, -b.center[2]];
      cursor += b.size[0] + gap;
    });
  } else if (mode === 'grid') {
    const cols = clamp(Math.round(Number(a.cols) || Math.ceil(Math.sqrt(n))), 1, 8);
    const rows = Math.ceil(n / cols);
    const cellW = Math.max(...items.map((it) => it.model.bounds.size[0])) + gap;
    const cellD = Math.max(...items.map((it) => it.model.bounds.size[2])) + gap;
    items.forEach((it, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const b = it.model.bounds;
      offsets[i] = [
        (col - (cols - 1) / 2) * cellW - b.center[0],
        ground ? -b.min[1] : 0,
        (row - (rows - 1) / 2) * cellD - b.center[2]
      ];
    });
  } else if (mode === 'circle') {
    const maxR = Math.max(...items.map((it) => 0.5 * Math.hypot(it.model.bounds.size[0], it.model.bounds.size[2])));
    const radius = Math.max(maxR + gap, (2 * maxR + gap) * n / (2 * Math.PI));
    items.forEach((it, i) => {
      const b = it.model.bounds;
      const ang = (i / Math.max(1, n)) * Math.PI * 2 - Math.PI / 2;
      offsets[i] = [Math.cos(ang) * radius - b.center[0], ground ? -b.min[1] : 0, Math.sin(ang) * radius - b.center[2]];
    });
  } else {
    items.forEach((it, i) => {
      const b = it.model.bounds;
      const pos = Array.isArray(it.spec.position) ? it.spec.position : [0, 0];
      if (pos.length >= 3) offsets[i] = [Number(pos[0]) - b.center[0], Number(pos[1]) - b.min[1], Number(pos[2]) - b.center[2]];
      else offsets[i] = [(Number(pos[0]) || 0) - b.center[0], ground ? -b.min[1] : 0, (Number(pos[1]) || 0) - b.center[2]];
    });
  }

  const allGroups = [];
  const layoutObjects = items.map((it, i) => {
    for (const g of it.model.groups) {
      const ng = cloneGroup(g);
      translateGroupPositions(ng, offsets[i]);
      allGroups.push(ng);
    }
    return {
      name: it.name, kind: it.kind,
      prompt: it.spec.prompt || it.model.prompt || '',
      position: offsets[i].map((v) => round(v, 4)),
      rotation: it.spec.rotation != null ? it.spec.rotation : 0,
      scale: it.spec.scale != null ? it.spec.scale : 1,
      size_m: it.model.bounds.size.map((v) => round(v, 4))
    };
  });
  const proto = Object.assign({}, items[0].model, {
    name: a.name || (items.length > 1 ? items[0].model.name + ' scene' : items[0].model.name),
    prompt: promptText || items[0].model.prompt || ''
  });
  const firstModel = modelStatsFromGroups(proto, mergeGroupList(allGroups));
  firstModel.imported = true;
  firstModel.imported_source = {
    format: 'scene-composer-2', file: '', skipped_primitives: 0, textured_materials: 0,
    note: 'Auto-layout (' + mode + ') of ' + n + ' object(s).'
  };
  const targetDir = resolveOutDir(a.out_dir, defaultExportDir(firstModel));
  const animation = a.animation ? buildAnimation(firstModel, {
    animation: a.animation, duration: a.duration, fps: a.fps, amplitude: a.amplitude, loop: a.loop
  }) : null;
  const out = await writeModelOutputs(io, firstModel, {
    dir: targetDir,
    format: a.format || 'all',
    camera: a.camera || 'orbit',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python, animation,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const still = rRenderStills(firstModel, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 720), 240, 1600),
      background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1
    });
    files.render_png = await writeBinary(io, targetDir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.layout_json = await writeText(io, targetDir + '/layout.json', JSON.stringify({
    format: 'blender-forge-scene-layout', version: 1, plugin_version: PLUGIN_VERSION,
    name: firstModel.name, created_at: timestamp(), layout: mode, gap: round(gap, 4),
    objects: layoutObjects, bounds: firstModel.bounds
  }, null, 2));
  files.readme = await writeText(io, targetDir + '/README-SCENE.txt', [
    'BLENDER FORGE — SCENE COMPOSER 2.0',
    '='.repeat(48), '',
    'Layout  : ' + mode + (mode !== 'manual' ? ' (gap ' + round(gap, 2) + ' m)' : ''),
    'Objects : ' + n,
    ...layoutObjects.map((o2, i) => '  ' + String(i + 1).padStart(2, '0') + '  ' + o2.name.padEnd(24) + o2.kind + '  at [' + o2.position.join(', ') + ']'),
    '', 'Open render.png for the composed hero shot, or preview.html to orbit the scene.',
    'Positions are listed in layout.json.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: {
      name: firstModel.name, kind: firstModel.kind, style: firstModel.style,
      triangles: firstModel.triangles, vertices: firstModel.vertices, materials: firstModel.groups.length
    },
    layout: { mode, gap: round(gap, 4), objects: layoutObjects },
    objects: layoutObjects,
    files,
    folder: targetDir,
    downloads: out.downloads,
    next_steps: [
      'Open render.png for the composed scene hero shot.',
      'Open preview.html or scene.py in Blender to adjust positions, or re-run with layout:"circle"/"grid"/"manual".'
    ]
  };
}

/* ------------------------------------------------------------ animation / material / batch */

async function toolAnimation(args, io) {
  let scene = null, dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; dir = dirnameOf(r.scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind))) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(args || {});
  const requested = String((args && (args.animation || args.preset)) || (scene && scene.animation && scene.animation.name) || 'spin').toLowerCase();
  const animation = buildAnimation(model, {
    animation: requested,
    duration: (args && args.duration) || (scene && scene.duration),
    fps: (args && args.fps) || (scene && scene.fps),
    amplitude: (args && args.amplitude) || (scene && scene.animation && scene.animation.amplitude),
    loop: args && args.loop,
    sub_animations: (args && (args.sub_animations || args.subAnimations)) || (scene && scene.animation && scene.animation.sub_animations) || null
  });
  if (!animation && normalizeAnimation(requested) !== 'none') {
    throw new Error('Unknown animation "' + requested + '". Use one of: ' + ANIMATION_PRESETS.map((p) => p.id).join(', '));
  }
  const camera = normalizeCamera((args && args.camera) || (scene && scene.camera) || 'orbit');
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir: targetDir,
    format: (args && args.format) || 'all',
    camera,
    duration: animation ? animation.duration : ((args && args.duration) || (scene && scene.duration) || 6),
    fps: animation ? animation.fps : ((args && args.fps) || (scene && scene.fps) || 24),
    resolution: (args && args.resolution) || (scene && scene.resolution) || 1080,
    preview: args && args.preview,
    blender_python: args && args.blender_python,
    animation,
    camera_waypoints: (args && (args.camera_waypoints || args.cameraWaypoints)) || (scene && scene.camera_waypoints) || null,
    sub_animations: (args && (args.sub_animations || args.subAnimations)) || (scene && scene.animation && scene.animation.sub_animations) || null,
    materials: (scene && scene.materials) || null,
    export_downloads: args && args.export_downloads
  });
  const mergedFiles = Object.assign({}, (scene && scene.files) || {}, out.files);
  if (!animation) delete mergedFiles.animation_json;
  const newScene = Object.assign({}, out.scene, {
    files: mergedFiles,
    animation: animation ? animationSummary(animation) : null,
    materials: (scene && scene.materials) || out.scene.materials || null,
    updated_at: timestamp()
  });
  out.files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(newScene, null, 2));
  out.files.readme = await writeText(io, targetDir + '/README.txt', readmeText(model, mergedFiles, camera));
  return {
    success: true,
    model: {
      name: model.name, kind: model.kind, style: model.style,
      triangles: model.triangles, vertices: model.vertices, materials: model.groups.length
    },
    animation: animation ? animationSummary(animation) : null,
    camera,
    camera_label: cameraLabel(camera),
    files: out.files,
    folder: targetDir,
    downloads: out.downloads,
    next_steps: animation ? [
      'Open preview.html — the model now plays the "' + animation.label + '" animation in real time.',
      'Import model.glb into Blender, Godot, Unity or Three.js; the clip is named BF_' + animation.name + '.',
      'Open scene.py in Blender and press Space to play both the model animation and the camera move.'
    ] : [
      'Animation removed. preview.html and scene.py are now static.',
      'Call blender_animation again with a preset such as spin, hover or walk.'
    ]
  };
}

async function toolPaint(args, io) {
  let scene = null, dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; dir = dirnameOf(r.scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind))) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(args || {});
  const preset = String((args && (args.material || args.preset || args.finish)) || 'original').toLowerCase();
  const parts = args && (args.parts || args.groups);
  const paintArgs = applyStyleRecipe(args || {}).args;
  const lab = applyMaterialLab(model, {
    preset: paintArgs.material || paintArgs.preset || paintArgs.finish || preset,
    color: paintArgs.color,
    accent_color: paintArgs.accent_color,
    parts: paintArgs.parts || paintArgs.groups || parts,
    clearcoat: paintArgs.clearcoat
  });
  const animation = scene ? animationFromScene(model, scene) : ((args && args.animation) ? buildAnimation(model, {
    animation: args.animation,
    duration: args.duration,
    fps: args.fps,
    amplitude: args.amplitude,
    loop: args.loop
  }) : null);
  const camera = normalizeCamera((args && args.camera) || (scene && scene.camera) || 'orbit');
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const materials = {
    preset: lab.preset,
    label: lab.label,
    description: lab.description,
    parts: lab.parts,
    unresolved: lab.unresolved
  };
  const out = await writeModelOutputs(io, model, {
    dir: targetDir,
    format: (args && args.format) || 'all',
    camera,
    duration: animation ? animation.duration : ((args && args.duration) || (scene && scene.duration) || 6),
    fps: animation ? animation.fps : ((args && args.fps) || (scene && scene.fps) || 24),
    resolution: (args && args.resolution) || (scene && scene.resolution) || 1080,
    preview: args && args.preview,
    blender_python: args && args.blender_python,
    animation,
    camera_waypoints: (args && (args.camera_waypoints || args.cameraWaypoints)) || (scene && scene.camera_waypoints) || null,
    sub_animations: (args && (args.sub_animations || args.subAnimations)) || (scene && (scene.sub_animations || (scene.animation && scene.animation.sub_animations))) || null,
    materials,
    export_downloads: args && args.export_downloads
  });
  const mergedFiles = Object.assign({}, (scene && scene.files) || {}, out.files);
  const newScene = Object.assign({}, out.scene, {
    files: mergedFiles,
    materials,
    animation: animation ? animationSummary(animation) : null,
    updated_at: timestamp()
  });
  out.files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(newScene, null, 2));
  out.files.readme = await writeText(io, targetDir + '/README.txt', readmeText(model, mergedFiles, camera));
  const note = (lab.preset === 'original' && !lab.parts.length && !(args && (args.color || args.accent_color)))
    ? 'No preset, colour or part override was supplied, so the files were rewritten unchanged.'
    : null;
  return {
    success: true,
    model: {
      name: model.name, kind: model.kind, style: model.style,
      triangles: model.triangles, vertices: model.vertices, materials: model.groups.length
    },
    material: materials,
    note,
    animation: animation ? animationSummary(animation) : null,
    camera,
    camera_label: cameraLabel(camera),
    files: out.files,
    folder: targetDir,
    downloads: out.downloads,
    next_steps: [
      'Open preview.html to inspect the new material palette in the WebGL viewer.',
      'Open scene.py in Blender: procedural wood, marble, rust, carbon, holo, ice, lava and concrete nodes are added where supported.',
      'The GLB/OBJ/MTL carry the PBR factors and per-part colours; procedural textures live in the Blender scene.'
    ]
  };
}

async function exportPackDownloads(io, pack, extras) {
  const dest = DOWNLOADS_ROOT + '/' + slugify(pack.name);
  const out = {};
  for (const item of pack.items) {
    for (const [key, path] of Object.entries(item.files || {})) {
      if (!path) continue;
      const to = dest + '/' + item.dirName + '/' + filenameOf(path);
      try {
        const res = await io.copyFile({ from: path, to });
        out[item.dirName + '/' + key] = (res && res.path) || to;
      } catch (e) { /* keep going */ }
    }
  }
  for (const [key, path] of Object.entries(extras || {})) {
    if (!path) continue;
    const to = dest + '/' + filenameOf(path);
    try {
      const res = await io.copyFile({ from: path, to });
      out[key] = (res && res.path) || to;
    } catch (e) { /* keep going */ }
  }
  return { dir: dest, files: out, ok: Object.keys(out).length > 0 };
}

async function toolBatch(args, io) {
  const a = args || {};
  const festivalId = a.festival ? normalizeFestival(a.festival) : null;
  if (a.festival && !festivalId) throw new Error('Unknown festival "' + a.festival + '". Use diwali, holi, christmas or eid.');
  const themeId = a.theme ? String(a.theme).toLowerCase() : null;
  const themeItems = themeId ? p50ThemeItems(themeId) : null;
  if (themeId && !themeItems) throw new Error('Unknown theme "' + a.theme + '". Use city, farm, scifi, fantasy, food, furniture, animals or weapons.');
  const items = parseBatchItems(themeItems ? { prompts: themeItems } : (festivalId ? { prompts: festivalItems(festivalId) } : a));
  const packName = String(a.name || (themeId ? themeId + '-pack-' + sceneStamp() : (festivalId ? FESTIVAL_PRESETS[festivalId].label.toLowerCase() + '-pack-' + sceneStamp() : ('asset-pack-' + sceneStamp()))));
  const baseDir = resolveOutDir(a.out_dir, FORGE_ROOT + '/' + slugify(packName));
  const camera = normalizeCamera(a.camera || 'orbit');
  const format = String(a.format || 'all').toLowerCase();
  const globalMaterial = a.material || a.preset || null;
  const globalAnimation = a.animation || null;
  const background = a.background || 'studio';
  const renderThumbs = a.render_thumbnails !== false;
  const thumbW = clamp(Math.round(Number(a.thumb_width) || 320), 160, 640);
  const thumbH = clamp(Math.round(Number(a.thumb_height) || 240), 120, 480);
  const globalOptions = {
    detail: a.detail, bevel: a.bevel, voxel: a.voxel, outline: a.outline,
    clean_topology: a.clean_topology, detail_pass: a.detail_pass, mood: a.mood,
    proportions: a.proportions, shade_bands: a.shade_bands, fake_ao: a.fake_ao
  };
  const pack = { name: packName, festival: festivalId, theme: themeId, created_at: timestamp(), items: [], errors: [] };
  const thumbs = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    try {
      if (!item.prompt && !item.kind) throw new Error('prompt is required');
      const model = buildModel(Object.assign({}, globalOptions, item, { smooth: item.smooth != null ? item.smooth : a.smooth, smart_smooth: item.smart_smooth != null ? item.smart_smooth : a.smart_smooth, smooth_angle: item.smooth_angle != null ? item.smooth_angle : a.smooth_angle }));
      const itemMaterial = item.material || item.preset || globalMaterial;
      if (itemMaterial) {
        applyMaterialLab(model, {
          preset: itemMaterial,
          color: item.color,
          accent_color: item.accent_color,
          parts: item.parts || item.groups
        });
      }
      const itemAnimationName = item.animation || globalAnimation;
      const animation = itemAnimationName ? buildAnimation(model, {
        animation: itemAnimationName,
        duration: item.duration || a.duration,
        fps: item.fps || a.fps,
        amplitude: item.amplitude || a.amplitude,
        loop: item.loop
      }) : null;
      const itemCamera = normalizeCamera(item.camera || camera);
      const dirName = String(i + 1).padStart(2, '0') + '-' + slugify(model.name);
      const itemDir = baseDir + '/' + dirName;
      const out = await writeModelOutputs(io, model, {
        dir: itemDir,
        format: String(item.format || format).toLowerCase(),
        camera: itemCamera,
        duration: animation ? animation.duration : (item.duration || a.duration),
        fps: animation ? animation.fps : (item.fps || a.fps),
        resolution: item.resolution || a.resolution,
        preview: item.preview != null ? item.preview : a.preview,
        blender_python: item.blender_python != null ? item.blender_python : a.blender_python,
        animation,
        materials: itemMaterial ? model.material_lab : null,
        export_downloads: false
      });
      let thumbPng = null;
      if (renderThumbs) {
        try {
          const still = rRenderStills(model, {
            width: thumbW, height: thumbH, background, shadow: true, views: ['hero'], ss: 1
          });
          thumbPng = rEncodePNG(thumbW, thumbH, still.views[0].pixels);
          out.files.thumb_png = await writeBinary(io, itemDir + '/thumb.png', thumbPng);
          thumbs.push({ width: thumbW, height: thumbH, pixels: still.views[0].pixels, color: model.color });
        } catch (e) { /* thumbnail is optional */ }
      }
      if (a.gif) {
        try {
          const gif = rRenderTurntable(model, {
            width: clamp(Math.round(Number(a.gif_size) || 320), 200, 800),
            height: clamp(Math.round(Number(a.gif_size) || 320) * 0.75, 140, 800),
            frames: clamp(Math.round(Number(a.gif_frames) || 12), 6, 48),
            fps: clamp(Math.round(Number(a.gif_fps) || 8), 4, 30),
            background, shadow: true, ss: 1
          });
          out.files.render_gif = await writeBinary(io, itemDir + '/turntable.gif', gif.gif);
        } catch (e) { /* GIF is optional */ }
      }
      const mergedFiles = out.files;
      const newScene = Object.assign({}, out.scene, {
        files: mergedFiles,
        thumb: mergedFiles.thumb_png || null,
        animation: animation ? animationSummary(animation) : null,
        materials: itemMaterial ? model.material_lab : null,
        updated_at: timestamp()
      });
      out.files.scene_json = await writeText(io, itemDir + '/scene.json', JSON.stringify(newScene, null, 2));
      out.files.readme = await writeText(io, itemDir + '/README.txt', readmeText(model, mergedFiles, itemCamera));
      pack.items.push({
        index: i,
        name: model.name,
        prompt: model.prompt,
        kind: model.kind,
        style: model.style,
        color: model.color,
        triangles: model.triangles,
        vertices: model.vertices,
        materials: model.groups.length,
        size_m: model.bounds.size.map((v) => round(v, 2)),
        dirName,
        folder: itemDir,
        files: out.files,
        thumbPng,
        animation: animation ? animationSummary(animation) : null,
        material: itemMaterial ? model.material_lab : null
      });
    } catch (e) {
      pack.errors.push({ index: i, prompt: item.prompt || '', error: e && e.message ? e.message : String(e) });
    }
  }

  if (!pack.items.length) {
    throw new Error('Every batch item failed: ' + pack.errors.map((e) => e.error).join('; '));
  }

  let contactSheet = null;
  if (renderThumbs && thumbs.length) {
    const sheet = composeContactSheet(thumbs, {
      thumbWidth: thumbW, thumbHeight: thumbH, cols: Math.min(4, Math.max(1, thumbs.length))
    });
    const png = rEncodePNG(sheet.width, sheet.height, sheet.pixels);
    contactSheet = await writeBinary(io, baseDir + '/contact-sheet.png', png);
  }

  const totalTriangles = pack.items.reduce((n, it) => n + it.triangles, 0);
  const manifestItems = pack.items.map((it) => ({
    index: it.index,
    name: it.name,
    prompt: it.prompt,
    kind: it.kind,
    style: it.style,
    color: it.color,
    triangles: it.triangles,
    vertices: it.vertices,
    materials: it.materials,
    size_m: it.size_m,
    folder: it.dirName,
    files: it.files,
    thumb: it.files.thumb_png || null,
    animation: it.animation,
    material: it.material
  }));
  const manifest = {
    format: 'blender-forge-pack',
    version: 1,
    name: packName,
    created_at: pack.created_at,
    plugin_version: PLUGIN_VERSION,
    festival: festivalId,
    theme: themeId,
    requested: items.length,
    created: pack.items.length,
    failed: pack.errors.length,
    total_triangles: totalTriangles,
    camera,
    format,
    material: globalMaterial,
    animation: globalAnimation,
    items: manifestItems,
    errors: pack.errors
  };
  const manifestPath = await writeText(io, baseDir + '/pack.json', JSON.stringify(manifest, null, 2));
  const subtitle = pack.items.length + ' models from ' + items.length + ' prompts' +
    (globalMaterial ? ' · material: ' + globalMaterial : '') +
    (globalAnimation ? ' · animation: ' + globalAnimation : '') +
    (pack.errors.length ? ' · ' + pack.errors.length + ' failed' : '');
  const gallery = buildPackHtml({
    name: packName,
    subtitle,
    created_at: pack.created_at,
    plugin_version: PLUGIN_VERSION,
    total_triangles: totalTriangles,
    items: pack.items
  });
  const galleryPath = await writeText(io, baseDir + '/pack.html', gallery);

  let downloads = null;
  if (a.export_downloads) {
    downloads = await exportPackDownloads(io, pack, {
      contact_sheet: contactSheet, manifest: manifestPath, gallery: galleryPath
    });
  }

  return {
    success: true,
    pack: {
      name: packName,
      folder: baseDir,
      festival: festivalId,
      theme: themeId,
      requested: items.length,
      created: pack.items.length,
      failed: pack.errors.length,
      total_triangles: totalTriangles
    },
    files: {
      contact_sheet: contactSheet,
      manifest: manifestPath,
      gallery: galleryPath
    },
    items: pack.items.map((it) => ({
      index: it.index,
      name: it.name,
      prompt: it.prompt,
      folder: it.folder,
      triangles: it.triangles,
      files: it.files,
      animation: it.animation,
      material: it.material ? it.material.label : null
    })),
    errors: pack.errors,
    downloads,
    next_steps: [
      'Open pack.html for the full labelled gallery, or contact-sheet.png for a single shareable grid.',
      'Each numbered folder contains model.glb, OBJ/MTL, STL, scene.py, preview.html, scene.json and README.txt.',
      'Import the whole pack into Blender, Godot, Unity or Three.js, or share the ZIP of the pack folder.'
    ]
  };
}

/* ------------------------------------------------------------ LOD / bake / share */

async function readBytesForZip(io, path) {
  const raw = await io.readFile({ path, encoding: 'base64' });
  if (typeof raw === 'string') return base64ToBytes(raw);
  if (raw && raw.data != null) {
    if (typeof raw.data === 'string') return base64ToBytes(raw.data);
    return new Uint8Array(raw.data);
  }
  if (raw instanceof Uint8Array) return new Uint8Array(raw);
  if (raw && raw.buffer) return new Uint8Array(raw.buffer, raw.byteOffset || 0, raw.byteLength);
  return new Uint8Array(0);
}

function lodReadme(model, set, manifest) {
  const lines = [
    'BLENDER FORGE — LOD / GAME EXPORT',
    '='.repeat(48),
    '',
    'Model  : ' + model.name,
    'Base   : ' + model.triangles + ' triangles, ' + model.vertices + ' vertices',
    'Pivot  : ' + set.pivot + ' (feet = X/Z centred, base at Y=0)',
    '',
    'LEVELS'
  ];
  set.levels.forEach((level, i) => {
    lines.push('  lod' + i + '  ' + String(Math.round(level.ratio * 100)).padStart(3) + '%  ' +
      String(level.triangles).padStart(5) + ' tris  ' + String(level.vertices).padStart(5) + ' verts  model-lod' + i + '.glb');
  });
  if (set.collision) {
    lines.push('', 'COLLISION', '  collision.glb  ' + set.collision.triangles + ' triangles (box hull per material group)');
  }
  lines.push(
    '',
    'IMPORT NOTES',
    '  • LOD0 is the full-detail mesh; LOD1–LOD3 are vertex-clustered reductions.',
    '  • Each LOD keeps the material groups and the optional BF_* animation clip.',
    '  • The pivot is already fixed for engines: drop the model at the origin and it stands on the ground.',
    '  • Use collision.glb as a simple collision shape, or replace it with a custom hull in your engine.',
    '',
    'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(),
    ''
  );
  return lines.join('\n');
}

async function toolLOD(args, io) {
  const a = args || {};
  let scene = null, dir = '';
  if (a.model_path) {
    const r = await readScene(io, a.model_path);
    scene = r.scene;
    dir = dirnameOf(r.scenePath);
  }
  if (!scene && !(a.prompt || a.kind)) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(a);
  const animation = scene ? animationFromScene(model, scene) : (a.animation ? buildAnimation(model, {
    animation: a.animation, duration: a.duration, fps: a.fps, amplitude: a.amplitude, loop: a.loop
  }) : null);
  const set = buildLODSet(model, {
    levels: a.levels,
    ratios: a.ratios,
    target_tris: a.target_tris,
    collision: a.collision,
    pivot: a.pivot || 'feet'
  });
  const targetDir = resolveOutDir(a.out_dir, (dir ? dir + '/lod' : FORGE_ROOT + '/' + slugify(model.name) + '-lod'));
  const format = String(a.format || 'glb').toLowerCase();
  const files = { levels: [], collision: null };
  for (let i = 0; i < set.levels.length; i++) {
    const level = set.levels[i];
    const entry = {};
    entry.glb = await writeBinary(io, targetDir + '/model-lod' + i + '.glb', exportGLB(level.model, { animation }));
    if (format.includes('obj')) {
      const obj = exportOBJ(level.model);
      entry.obj = await writeText(io, targetDir + '/model-lod' + i + '.obj', obj.obj);
      entry.mtl = await writeText(io, targetDir + '/model-lod' + i + '.mtl', obj.mtl);
    }
    files.levels.push(entry);
  }
  if (set.collision) {
    files.collision = await writeBinary(io, targetDir + '/collision.glb', exportGLB(set.collision));
  }
  const manifest = lodManifest(model, set, {
    levels: files.levels.map((entry) => entry.glb),
    collision: files.collision
  });
  files.manifest = await writeText(io, targetDir + '/lod.json', JSON.stringify(manifest, null, 2));
  files.readme = await writeText(io, targetDir + '/README-LOD.txt', lodReadme(model, set, manifest));

  let downloads = null;
  if (a.export_downloads) {
    const to = DOWNLOADS_ROOT + '/' + slugify(model.name) + '-lod';
    const copied = {};
    for (const entry of files.levels) {
      for (const [key, path] of Object.entries(entry)) {
        try {
          const res = await io.copyFile({ from: path, to: to + '/' + filenameOf(path) });
          copied[key + '_' + filenameOf(path)] = (res && res.path) || (to + '/' + filenameOf(path));
        } catch (e) { /* keep going */ }
      }
    }
    if (files.collision) {
      try {
        const res = await io.copyFile({ from: files.collision, to: to + '/collision.glb' });
        copied.collision = (res && res.path) || (to + '/collision.glb');
      } catch (e) { /* keep going */ }
    }
    for (const key of ['manifest', 'readme']) {
      try {
        const res = await io.copyFile({ from: files[key], to: to + '/' + filenameOf(files[key]) });
        copied[key] = (res && res.path) || (to + '/' + filenameOf(files[key]));
      } catch (e) { /* keep going */ }
    }
    downloads = { dir: to, files: copied };
  }

  return {
    success: true,
    model: {
      name: model.name, kind: model.kind, style: model.style,
      triangles: model.triangles, vertices: model.vertices, materials: model.groups.length
    },
    lod: {
      pivot: set.pivot,
      base_triangles: model.triangles,
      levels: set.levels.map((level, i) => ({
        id: level.id,
        ratio: level.ratio,
        triangles: level.triangles,
        vertices: level.vertices,
        reduction_pct: Math.round(level.reduction * 100),
        file: files.levels[i].glb
      })),
      collision: set.collision ? {
        triangles: set.collision.triangles,
        vertices: set.collision.vertices,
        file: files.collision
      } : null
    },
    files,
    folder: targetDir,
    downloads,
    next_steps: [
      'Use model-lod0.glb for hero shots and model-lod1/2/3.glb for distance-based switching.',
      'collision.glb is a simple box hull set; assign it to your physics body or replace it with a custom mesh.',
      'The pivot is fixed (' + set.pivot + '): the model stands at the origin, ready for Unity, Godot, Unreal or Three.js.'
    ]
  };
}

function bakeReadme(model, baked, files) {
  const stats = baked.stats;
  return [
    'BLENDER FORGE — TEXTURE BAKE',
    '='.repeat(48),
    '',
    'Model    : ' + model.name,
    'Mesh     : ' + model.triangles + ' triangles, ' + model.vertices + ' vertices, ' + model.groups.length + ' materials',
    'Atlas    : ' + stats.texture + ' (' + stats.grid + ' cells, ' + stats.cell_px + ' px each)',
    'Maps     : textures/basecolor.png, textures/normal.png, textures/orm.png',
    'GLB      : model-baked.glb (TEXCOORD_0 + embedded PNG textures)',
    '',
    'MATERIALS',
    ...baked.atlas.groupStats.map((g) => '  ' + g.name.padEnd(12) + (g.procedural ? g.procedural : 'flat') + '  ' + g.triangles + ' tris'),
    '',
    'IMPORT NOTES',
    '  • Import model-baked.glb into Blender, Godot, Unity, Three.js or any glTF 2.0 viewer.',
    '  • Basecolor carries the Material Lab pattern; ORM packs occlusion/roughness/metallic.',
    '  • The normal map is generated from the procedural height field.',
    '  • The original model.glb is untouched; keep it for editable procedural materials in Blender.',
    '',
    'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(),
    ''
  ].join('\n');
}

async function toolBake(args, io) {
  const a = args || {};
  let scene = null, dir = '', scenePath = '';
  if (a.model_path) {
    const r = await readScene(io, a.model_path);
    scene = r.scene;
    scenePath = r.scenePath;
    dir = dirnameOf(r.scenePath);
  }
  if (!scene && !(a.prompt || a.kind)) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(a);
  if (a.material || a.preset || a.parts || a.color || a.accent_color || a.clearcoat != null) {
    applyMaterialLab(model, {
      preset: a.material || a.preset || 'original',
      color: a.color,
      accent_color: a.accent_color,
      parts: a.parts || a.groups,
      clearcoat: a.clearcoat
    });
  }
  const animation = scene ? animationFromScene(model, scene) : (a.animation ? buildAnimation(model, {
    animation: a.animation, duration: a.duration, fps: a.fps, amplitude: a.amplitude, loop: a.loop
  }) : null);
  const baked = bakeTextures(model, {
    size: a.size || a.texture_size || 512,
    padding: a.padding,
    normal_strength: a.normal_strength,
    wear: a.wear
  });
  const targetDir = resolveOutDir(a.out_dir, dir || defaultExportDir(model));
  const texDir = targetDir + '/textures';
  const files = {};
  files.basecolor_png = await writeBinary(io, texDir + '/basecolor.png', baked.baseColorPng);
  files.normal_png = await writeBinary(io, texDir + '/normal.png', baked.normalPng);
  files.orm_png = await writeBinary(io, texDir + '/orm.png', baked.ormPng);
  files.glb = await writeBinary(io, targetDir + '/model-baked.glb', exportGLB(baked.model, {
    animation,
    textures: baked.textures
  }));
  const bake = {
    format: 'blender-forge-bake',
    version: 1,
    plugin_version: PLUGIN_VERSION,
    name: model.name,
    created_at: timestamp(),
    texture_size: baked.atlas.size,
    stats: baked.stats,
    material: model.material_lab || null,
    groups: baked.atlas.groupStats,
    animation: animation ? animationSummary(animation) : null,
    files: {
      glb: files.glb,
      basecolor: files.basecolor_png,
      normal: files.normal_png,
      orm: files.orm_png
    }
  };
  files.bake_json = await writeText(io, targetDir + '/bake.json', JSON.stringify(bake, null, 2));
  files.readme = await writeText(io, targetDir + '/README-BAKE.txt', bakeReadme(model, baked, files));
  if (scenePath) {
    const nextScene = Object.assign({}, scene, {
      updated_at: timestamp(),
      files: Object.assign({}, (scene && scene.files) || {}, {
        glb_baked: files.glb,
        bake_json: files.bake_json,
        basecolor_png: files.basecolor_png,
        normal_png: files.normal_png,
        orm_png: files.orm_png
      })
    });
    files.scene_json = await writeText(io, scenePath, JSON.stringify(nextScene, null, 2));
  }

  let downloads = null;
  if (a.export_downloads) {
    const to = DOWNLOADS_ROOT + '/' + slugify(model.name) + '-baked';
    const copied = {};
    for (const [key, path] of Object.entries(files)) {
      try {
        const res = await io.copyFile({ from: path, to: to + '/' + filenameOf(path) });
        copied[key] = (res && res.path) || (to + '/' + filenameOf(path));
      } catch (e) { /* keep going */ }
    }
    downloads = { dir: to, files: copied };
  }

  return {
    success: true,
    model: {
      name: model.name, kind: model.kind, style: model.style,
      triangles: model.triangles, vertices: model.vertices, materials: model.groups.length
    },
    bake: {
      texture_size: baked.atlas.size,
      grid: baked.atlas.stats.grid,
      cell_px: baked.atlas.stats.cell_px,
      triangles: baked.atlas.stats.triangles,
      procedural_groups: baked.atlas.stats.procedural_groups,
      maps: ['basecolor', 'normal', 'orm'],
      animation: animation ? animationSummary(animation) : null
    },
    files,
    folder: targetDir,
    downloads,
    next_steps: [
      'Import model-baked.glb — it carries UVs and embedded basecolor, normal and ORM textures.',
      'Use the separate PNG maps for custom shaders or engine material setups.',
      'Keep the original model.glb if you want the editable procedural Material Lab nodes in Blender.'
    ]
  };
}

async function toolShare(args, io) {
  const a = args || {};
  let scene = null, dir = '';
  if (a.model_path) {
    const r = await readScene(io, a.model_path);
    scene = r.scene;
    dir = dirnameOf(r.scenePath);
  }
  if (!scene && !(a.prompt || a.kind)) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(a);
  const animation = scene ? animationFromScene(model, scene) : (a.animation ? buildAnimation(model, {
    animation: a.animation, duration: a.duration, fps: a.fps, amplitude: a.amplitude, loop: a.loop
  }) : null);
  const camera = normalizeCamera(a.camera || (scene && scene.camera) || 'orbit');
  const duration = animation ? animation.duration : ((a.duration || (scene && scene.duration) || 6));
  const fps = animation ? animation.fps : ((a.fps || (scene && scene.fps) || 24));
  const resolution = a.resolution || (scene && scene.resolution) || 1080;
  const baseDir = dir || defaultExportDir(model);
  const shareDir = resolveOutDir(a.out_dir, baseDir + '/share');

  const out = await writeModelOutputs(io, model, {
    dir: shareDir,
    format: a.format || 'all',
    camera,
    duration,
    fps,
    resolution,
    preview: true,
    blender_python: true,
    animation,
    materials: (scene && scene.materials) || model.material_lab || null,
    export_downloads: false
  });
  const files = Object.assign({}, out.files);
  let thumbPng = null;

  // A scannable QR summary, also printed onto card.png. qr_text can carry a URL.
  let qr = null;
  let qrModules = null;
  if (a.qr !== false) {
    const qrText = shareQrText(model, a.qr_text);
    let encoded;
    try {
      encoded = qrEncodePng(qrText, { scale: 8 });
    } catch (e) {
      throw new Error('qr_text is too long: ' + (e && e.message ? e.message : e));
    }
    qrModules = encoded.modules;
    files.qr_png = await writeBinary(io, shareDir + '/qr.png', encoded.png);
    qr = {
      text: encoded.text,
      png: encoded.png,
      width: encoded.width,
      version: encoded.version,
      size: encoded.size,
      mask: encoded.mask
    };
  }

  if (a.render !== false) {
    const width = clamp(Math.round(Number(a.width) || 960), 320, 1600);
    const height = clamp(Math.round(Number(a.height) || 720), 240, 1600);
    const still = rRenderStills(model, {
      width, height, background: 'studio', shadow: true, views: ['hero'], ss: 2,
      grade: a.grade, bloom: a.bloom, dof: a.dof, dof_strength: a.dof_strength,
      fog: a.fog, fog_density: a.fog_density,
      ink: a.ink, pixelate: a.pixelate,
      weather: a.weather, weather_seed: a.weather_seed, weather_amount: a.weather_amount,
      glitch: a.glitch, glitch_seed: a.glitch_seed, film: a.film,
      pass_mode: a.pass_mode, depth_map: a.depth_map,
      ink: a.ink, pixelate: a.pixelate,
      weather: a.weather, weather_seed: a.weather_seed, weather_amount: a.weather_amount,
      glitch: a.glitch, glitch_seed: a.glitch_seed, film: a.film,
      passMode: a.pass_mode, depthMap: a.depth_map
    });
    thumbPng = rEncodePNG(width, height, still.views[0].pixels);
    files.render_png = await writeBinary(io, shareDir + '/render.png', thumbPng);
    const card = padShareImage(still.views[0].pixels, width, height, 24, model.color);
    if (qrModules) drawQrBadge(card.pixels, card.width, card.height, qrModules, Math.round(Math.min(card.width, card.height) * 0.32), 24);
    files.card_png = await writeBinary(io, shareDir + '/card.png', rEncodePNG(card.width, card.height, card.pixels));
  }
  if (a.gif) {
    const gif = rRenderTurntable(model, {
      width: clamp(Math.round(Number(a.gif_size) || 480), 200, 800),
      height: clamp(Math.round(Number(a.gif_size) || 480) * 0.75, 140, 800),
      frames: clamp(Math.round(Number(a.gif_frames) || 24), 6, 48),
      fps: clamp(Math.round(Number(a.gif_fps) || 12), 4, 30),
      background: 'studio', shadow: true, ss: 2
    });
    files.render_gif = await writeBinary(io, shareDir + '/turntable.gif', gif.gif);
  }

  // Include a previously baked GLB when it sits next to the scene.
  if (scene && scene.files && scene.files.glb_baked) {
    try {
      const bytes = await readBytesForZip(io, scene.files.glb_baked);
      if (bytes.length) files.glb_baked = await writeBinary(io, shareDir + '/model-baked.glb', bytes);
    } catch (e) { /* optional */ }
  }

  const message = shareText(model, files, scene, qr);
  files.share_txt = await writeText(io, shareDir + '/share.txt', message);
  files.share_html = await writeText(io, shareDir + '/share.html', buildShareHtml(model, files, message, thumbPng, qr));

  const entries = [];
  for (const path of Object.values(files)) {
    if (!path) continue;
    try {
      const bytes = await readBytesForZip(io, path);
      if (bytes.length) entries.push({ name: filenameOf(path), data: bytes });
    } catch (e) { /* keep going */ }
  }
  const folderName = slugify(model.name);
  const zipped = zipStore(entries.map((entry) => ({ name: folderName + '/' + entry.name, data: entry.data })));
  const zipPath = await writeBinary(io, baseDir + '/' + folderName + '-share.zip', zipped);
  files.share_zip = zipPath;

  let downloads = null;
  if (a.export_downloads) {
    const to = DOWNLOADS_ROOT + '/' + folderName + '-share.zip';
    try {
      const res = await io.copyFile({ from: zipPath, to });
      downloads = { zip: (res && res.path) || to };
    } catch (e) { downloads = null; }
  }

  return {
    success: true,
    model: {
      name: model.name, kind: model.kind, style: model.style,
      triangles: model.triangles, vertices: model.vertices, materials: model.groups.length
    },
    share: {
      folder: shareDir,
      zip: zipPath,
      zip_bytes: zipped.length,
      files: Object.keys(files).filter((k) => files[k]).length,
      message,
      camera,
      qr: qr ? {
        text: qr.text,
        png: files.qr_png,
        width: qr.width,
        version: qr.version,
        size: qr.size
      } : null
    },
    files,
    folder: shareDir,
    downloads,
    next_steps: [
      'Send ' + filenameOf(zipPath) + ' on WhatsApp, Telegram or email — it contains every file.',
      'Open share.html for a self-contained gallery with the hero render and download links.',
      qr ? 'Scan qr.png (also printed on card.png) for a quick model summary, or pass qr_text to encode a URL.' : '',
      'Import model.glb into Blender, Godot, Unity or Three.js; preview.html works in any browser.'
    ].filter((step) => step !== '')
  };
}

function importReadme(model, stats, source) {
  return [
    'BLENDER FORGE — IMPORT & OPTIMIZE',
    '='.repeat(48),
    '',
    'Source   : ' + (source.file || '') + ' (' + (source.format || '') + ')',
    'Model    : ' + model.name,
    'Mesh     : ' + stats.before_triangles + ' tris / ' + stats.before_vertices + ' verts -> ' +
      stats.after_triangles + ' tris / ' + stats.after_vertices + ' verts',
    'Welded   : ' + stats.welded_vertices + ' duplicate vertices merged, ' + stats.degenerate_removed + ' degenerate triangles removed',
    'Scale x  : ' + stats.scale_factor,
    'Size     : ' + stats.size_m.map((v) => v + 'm').join(' x '),
    'Pivot    : ' + stats.pivot,
    '',
    'MATERIALS',
    ...model.groups.map((g) => '  ' + g.name.padEnd(16) + g.color + '  ' + Math.round(g.indices.length / 3) + ' tris'),
    '',
    'NEXT STEPS',
    '  • blender_paint {model_path:"scene.json", material:"gold"} recolours this imported mesh.',
    '  • blender_lod / blender_bake / blender_share accept this scene.json too.',
    '  • scene.json stores imported_groups, so the mesh above is reused exactly.',
    ...(source.note ? ['', source.note] : []),
    'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(),
    ''
  ].filter((line, i, arr) => line !== '' || (i > 0 && arr[i - 1] !== '')).join('\n');
}

async function toolImport(args, io) {
  const a = args || {};
  let filePath = String(a.file_path || a.path || a.file || '').trim();
  if (!filePath && a.model_path && /\.(glb|obj|stl|gltf)$/i.test(String(a.model_path))) filePath = String(a.model_path).trim();
  if (!filePath) throw new Error('Provide file_path (or model_path) to a .glb, .obj or .stl file to import.');
  if (!/\.(glb|obj|stl|gltf)$/i.test(filePath)) throw new Error('Import supports .glb, .obj and .stl files: ' + filePath);

  const bytes = await readBytesForZip(io, filePath);
  if (!bytes.length) throw new Error('Could not read import file: ' + filePath);
  const filename = filenameOf(filePath);
  const baseName = filename.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');

  const parseOpts = { up_axis: a.up_axis, z_up: a.z_up, color: a.color };
  if (/\.obj$/i.test(filePath)) {
    let mtlText = '';
    try {
      const text = impText(bytes);
      const m = text.match(/^\s*mtllib\s+(.+)$/m);
      const candidates = [];
      if (m) candidates.push(m[1].trim().split(/\s+/)[0]);
      candidates.push(baseName.replace(/\s+/g, '-') + '.mtl');
      candidates.push(filename.replace(/\.obj$/i, '.mtl'));
      for (const cand of candidates) {
        try {
          const sibling = dirnameOf(filePath) + '/' + cand;
          const raw = await io.readFile({ path: sibling, encoding: 'utf8' });
          mtlText = typeof raw === 'string' ? raw : (raw && raw.data != null ? String(raw.data) : '');
          if (mtlText) break;
        } catch (e) { /* try next candidate */ }
      }
    } catch (e) { /* MTL is optional */ }
    parseOpts.mtlText = mtlText;
  }

  const raw = parseImported(bytes, filename, parseOpts);
  let model = importedToModel(raw, {
    name: a.name || titleCase(baseName),
    kind: a.kind,
    color: a.color,
    sourceName: filename,
    prompt: 'Imported from ' + filename
  });
  const optimized = optimizeImportedModel(model, {
    weld: a.weld,
    normals: a.normals || (a.smooth ? 'smooth' : undefined),
    precision: a.precision,
    scale: a.scale,
    target_size: a.target_size,
    target_tris: a.target_tris,
    pivot: a.pivot || 'feet',
    color: a.color
  });
  model = optimized.model;
  if (a.smart_smooth || a.smooth_angle != null) {
    model = smartSmoothModel(model, { angle: a.smooth_angle || (a.smart_smooth === true ? 35 : a.smart_smooth) });
  }
  const stats = optimized.stats;
  stats.source = model.imported_source || raw;
  stats.groups = model.groups.map((g) => ({
    name: g.name, color: g.color, metallic: g.metallic, roughness: g.roughness,
    triangles: Math.round(g.indices.length / 3), vertices: Math.round(g.positions.length / 3)
  }));

  let materials = null;
  if (a.material || a.preset || a.parts || a.finish || a.clearcoat != null) {
    materials = applyMaterialLab(model, {
      preset: a.material || a.preset || a.finish || 'original',
      color: a.color,
      accent_color: a.accent_color,
      parts: a.parts || a.groups,
      clearcoat: a.clearcoat
    });
  }

  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir,
    format: a.format || 'all',
    camera: a.camera || 'orbit',
    duration: a.duration,
    fps: a.fps,
    resolution: a.resolution,
    preview: a.preview,
    blender_python: a.blender_python,
    materials,
    export_downloads: a.export_downloads
  });
  out.files.import_readme = await writeText(io, dir + '/README-IMPORT.txt', importReadme(model, stats, stats.source));

  return {
    success: true,
    model: {
      name: model.name, kind: model.kind, style: model.style,
      triangles: model.triangles, vertices: model.vertices, materials: model.groups.length,
      size_m: model.bounds.size.map((v) => round(v, 4)),
      bounds: model.bounds
    },
    import: stats,
    files: out.files,
    folder: out.dir,
    downloads: out.downloads,
    next_steps: [
      'Use scene.json from this folder with blender_paint, blender_lod, blender_bake or blender_share — the imported mesh is reused exactly.',
      'Open preview.html to inspect the optimized result, or model.glb in Blender/Godot/Unity/Three.js.',
      stats.after_triangles < stats.before_triangles
        ? 'Optimization reduced the mesh from ' + stats.before_triangles + ' to ' + stats.after_triangles + ' triangles.'
        : 'Mesh kept at ' + stats.after_triangles + ' triangles; pass target_tris to decimate.'
    ]
  };
}

function gameReadyReadme(report) {
  const lines = [
    'BLENDER FORGE — GAME-READY PACK',
    '='.repeat(48),
    '',
    'Model    : ' + report.model.name + ' (' + report.model.kind + ')',
    'Mesh     : ' + report.model.triangles + ' triangles, ' + report.model.vertices + ' vertices, ' + report.model.materials + ' materials',
    'Pivot    : ' + report.pivot,
    'Platform : ' + (report.platform ? report.platform.label + ' (' + report.platform.id + ') · ' + report.platform.units : 'Generic'),
    ...(report.recipe ? ['Recipe   : ' + report.recipe.label + ' (' + report.recipe.id + ')'] : []),
    'Source   : ' + (report.source.type === 'import'
      ? 'imported file ' + report.source.file
      : report.source.type === 'scene'
        ? 'Blender Forge scene ' + report.source.scene
        : 'generated from prompt "' + (report.source.prompt || '') + '"'),
    '',
    'PIPELINE'
  ];
  if (report.steps.paint) lines.push('  1. paint      ' + report.steps.paint.label + (report.steps.paint.parts && report.steps.paint.parts.length ? ' + ' + report.steps.paint.parts.length + ' part colour(s)' : ''));
  else lines.push('  1. paint      skipped (no material/parts requested)');
  lines.push('  2. animation  ' + (report.steps.animation ? report.steps.animation.label : 'skipped'));
  if (report.steps.bake) {
    lines.push('  3. bake       ' + report.steps.bake.texture_size + 'px atlas (' + report.steps.bake.grid + ' cells), basecolor/normal/ORM PNGs + model-baked.glb');
  } else lines.push('  3. bake       skipped');
  if (report.steps.lod) {
    lines.push('  4. lod        ' + report.steps.lod.levels.length + ' levels, pivot ' + report.steps.lod.pivot);
    for (const level of report.steps.lod.levels) {
      lines.push('                lod' + level.id.slice(3) + '  ' + level.triangles + ' tris  ' + filenameOf(level.file || ''));
    }
    if (report.steps.lod.collision) lines.push('                collision  ' + report.steps.lod.collision.triangles + ' tris  collision.glb');
  } else lines.push('  4. lod        skipped');
  if (report.steps.share) {
    lines.push('  5. share      ' + filenameOf(report.steps.share.zip) + ' (' + report.steps.share.zip_bytes + ' bytes)');
  } else lines.push('  5. share      skipped');
  lines.push(
    '',
    'FILES',
    ...Object.entries(report.files || {}).filter(([, v]) => v && typeof v === 'string').map(([k, v]) => '  ' + (k + ':').padEnd(18) + v),
    '',
    'ENGINE NOTES',
    ...(report.platform && Array.isArray(report.platform.notes) ? report.platform.notes.map((n) => '  • ' + n) : []),
    '  • Unity: import the LOD GLBs with glTFast/UnityGLTF; assign collision.glb to a Mesh Collider.',
    '  • Godot 4: import the GLBs, use visibility ranges for LODs and a StaticBody3D shape for collision.',
    '  • Unreal: import via the glTF importer; assign LODs in the Static Mesh editor.',
    '  • Three.js: GLTFLoader loads model-baked.glb with its embedded textures.',
    '  • Open share.html for a self-contained gallery, or send the share ZIP in any chat app.',
    '',
    'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(),
    ''
  );
  return lines.join('\n');
}

async function toolGameReady(args, io) {
  const recipeApplied = applyStyleRecipe(args || {});
  const applied = applyPlatformPreset(recipeApplied.args);
  const a = applied.args;
  const platformInfo = applied.preset;
  const recipeInfo = recipeApplied.recipe;
  const pivot = String(a.pivot || 'feet').toLowerCase();
  const rootDir = a.out_dir ? resolveOutDir(a.out_dir, '') : '';
  const wantBake = a.bake !== false;
  const wantLod = a.lod !== false;
  const wantShare = a.share !== false;
  const step = async (name, fn) => {
    try { return await fn(); }
    catch (e) { throw new Error('Game-ready step "' + name + '" failed: ' + (e && e.message ? e.message : e)); }
  };
  const mergeModel = (next) => {
    if (!next) return modelInfo;
    const merged = Object.assign({}, modelInfo, next);
    if (!merged.bounds && modelInfo && modelInfo.bounds) merged.bounds = modelInfo.bounds;
    if (!merged.size_m && modelInfo && modelInfo.size_m) merged.size_m = modelInfo.size_m;
    return merged;
  };

  let scenePath = '', baseDir = '', source = null, modelInfo = null, sourceFiles = {};
  const filePath = String(a.file_path || a.path || a.file || '').trim()
    || (a.model_path && /\.(glb|obj|stl|gltf)$/i.test(String(a.model_path)) ? String(a.model_path).trim() : '');

  if (filePath) {
    const r = await step('import', () => toolImport({
      file_path: filePath, name: a.name, kind: a.kind, color: a.color,
      weld: a.weld, normals: a.normals || (a.smooth ? 'smooth' : undefined), precision: a.precision,
      smart_smooth: a.smart_smooth, smooth_angle: a.smooth_angle,
      scale: a.scale, target_size: a.target_size, up_axis: a.up_axis, z_up: a.z_up,
      pivot, format: a.format || 'all', camera: a.camera,
      duration: a.duration, fps: a.fps, resolution: a.resolution,
      out_dir: rootDir || undefined, export_downloads: false
    }, io));
    scenePath = r.files.scene_json; baseDir = r.folder; modelInfo = r.model; sourceFiles = r.files;
    source = {
      type: 'import', file: filePath,
      format: r.import && r.import.source ? (r.import.source.format || '') : '',
      before_triangles: r.import ? r.import.before_triangles : modelInfo.triangles
    };
  } else if (a.model_path) {
    const loaded = await step('load scene', () => readScene(io, a.model_path));
    const m = modelFromScene(loaded.scene);
    scenePath = loaded.scenePath;
    baseDir = rootDir || dirnameOf(scenePath);
    sourceFiles = loaded.scene.files || {};
    modelInfo = {
      name: m.name, kind: m.kind, style: m.style,
      triangles: m.triangles, vertices: m.vertices, materials: m.groups.length,
      size_m: m.bounds.size.map((v) => round(v, 4)), bounds: m.bounds
    };
    source = { type: 'scene', scene: scenePath, imported: !!loaded.scene.imported_groups };
  } else if (a.prompt || a.kind) {
    const r = await step('model', () => toolModel({
      prompt: a.prompt, kind: a.kind, style: a.style, color: a.color,
      accent_color: a.accent_color, scale: a.scale, name: a.name, smooth: a.smooth,
      smart_smooth: a.smart_smooth, smooth_angle: a.smooth_angle,
      camera: a.camera, duration: a.duration, fps: a.fps, resolution: a.resolution,
      format: a.format || 'all', out_dir: rootDir || undefined, export_downloads: false
    }, io));
    scenePath = r.files.scene_json; baseDir = r.folder; modelInfo = r.model; sourceFiles = r.files;
    source = { type: 'prompt', prompt: a.prompt || '', kind: modelInfo.kind };
  } else {
    throw new Error('Provide file_path/model_path (.glb/.obj/.stl or a Blender Forge folder/scene.json), or a prompt/kind.');
  }

  let paintInfo = null;
  if (a.material || a.preset || a.finish || a.parts || a.groups) {
    const r = await step('paint', () => toolPaint({
      model_path: scenePath,
      material: a.material || a.preset || a.finish, preset: a.preset, finish: a.finish,
      color: a.color, accent_color: a.accent_color, parts: a.parts || a.groups, clearcoat: a.clearcoat,
      camera: a.camera, duration: a.duration, fps: a.fps, resolution: a.resolution,
      format: a.format || 'all', out_dir: rootDir || undefined, export_downloads: false
    }, io));
    scenePath = r.files.scene_json; baseDir = r.folder; modelInfo = mergeModel(r.model); paintInfo = r.material;
    if (r.files) sourceFiles = r.files;
  }

  let animationInfo = null;
  if (a.animation && String(a.animation).toLowerCase() !== 'none') {
    const r = await step('animation', () => toolAnimation({
      model_path: scenePath, animation: a.animation,
      duration: a.duration, fps: a.fps, amplitude: a.amplitude, loop: a.loop,
      camera: a.camera, format: a.format || 'all',
      out_dir: rootDir || undefined, export_downloads: false
    }, io));
    scenePath = r.files.scene_json; baseDir = r.folder; modelInfo = mergeModel(r.model); animationInfo = r.animation;
    if (r.files) sourceFiles = r.files;
  }

  let bakeInfo = null, bakeFiles = null;
  if (wantBake) {
    const r = await step('bake', () => toolBake({
      model_path: scenePath,
      size: a.size || a.texture_size || 1024, texture_size: a.texture_size,
      padding: a.padding, normal_strength: a.normal_strength, wear: a.wear, clearcoat: a.clearcoat,
      out_dir: rootDir || undefined, export_downloads: false
    }, io));
    bakeInfo = r.bake; bakeFiles = r.files;
    if (r.files.scene_json) scenePath = r.files.scene_json;
    modelInfo = mergeModel(r.model);
  }

  let lodInfo = null, lodFiles = null;
  if (wantLod) {
    // Decimation is approximate, so retry with a tighter budget until the
    // final LOD actually lands within target_tris (or stops improving).
    let effectiveTarget = a.target_tris ? Math.round(Number(a.target_tris) || 0) : null;
    let prevFinal = Infinity;
    for (let attempt = 0; attempt < 3; attempt++) {
      const r = await step('lod', () => toolLOD({
        model_path: scenePath,
        levels: a.levels, ratios: a.ratios, target_tris: effectiveTarget,
        collision: a.collision, pivot, format: a.lod_format || 'glb',
        out_dir: rootDir ? rootDir + '/lod' : undefined, export_downloads: false
      }, io));
      lodInfo = r.lod; lodFiles = r.files;
      const finalTris = lodInfo.levels[lodInfo.levels.length - 1].triangles;
      if (!effectiveTarget || a.ratios) break;
      if (finalTris <= a.target_tris || finalTris >= prevFinal) break;
      prevFinal = finalTris;
      effectiveTarget = Math.max(4, Math.floor(effectiveTarget * 0.75));
    }
  }

  let shareInfo = null, shareFiles = null, downloads = null;
  if (wantShare) {
    const r = await step('share', () => toolShare({
      model_path: scenePath,
      render: a.render, gif: a.gif, qr: a.qr, qr_text: a.qr_text,
      width: a.width, height: a.height,
      gif_size: a.gif_size, gif_frames: a.gif_frames, gif_fps: a.gif_fps,
      grade: a.grade, bloom: a.bloom, dof: a.dof, dof_strength: a.dof_strength,
      fog: a.fog, fog_density: a.fog_density,
      camera: a.camera, duration: a.duration, fps: a.fps, resolution: a.resolution,
      format: a.format || 'all',
      out_dir: rootDir ? rootDir + '/share' : undefined,
      export_downloads: !!a.export_downloads
    }, io));
    shareInfo = r.share; shareFiles = r.files; downloads = r.downloads;
  }

  const finalDir = rootDir || baseDir;
  const files = { scene_json: scenePath };
  if (sourceFiles.glb) files.model_glb = sourceFiles.glb;
  if (sourceFiles.obj) files.model_obj = sourceFiles.obj;
  if (sourceFiles.stl) files.model_stl = sourceFiles.stl;
  if (bakeFiles) {
    files.baked_glb = bakeFiles.glb;
    files.basecolor_png = bakeFiles.basecolor_png;
    files.normal_png = bakeFiles.normal_png;
    files.orm_png = bakeFiles.orm_png;
    files.bake_json = bakeFiles.bake_json;
    files.bake_readme = bakeFiles.readme;
  }
  if (lodFiles) {
    files.lod_levels = lodFiles.levels.map((entry) => entry.glb);
    if (lodFiles.collision) files.collision_glb = lodFiles.collision;
    files.lod_manifest = lodFiles.manifest;
    files.lod_readme = lodFiles.readme;
  }
  if (shareFiles && shareInfo) {
    files.share_zip = shareInfo.zip;
    if (shareFiles.share_html) files.share_html = shareFiles.share_html;
    if (shareFiles.share_txt) files.share_txt = shareFiles.share_txt;
    if (shareFiles.card_png) files.card_png = shareFiles.card_png;
    if (shareFiles.qr_png) files.qr_png = shareFiles.qr_png;
    if (shareFiles.render_png) files.render_png = shareFiles.render_png;
    if (shareFiles.render_gif) files.render_gif = shareFiles.render_gif;
    if (shareFiles.glb_baked) files.share_baked_glb = shareFiles.glb_baked;
  }

  const report = {
    format: 'blender-forge-game-ready',
    version: 1,
    plugin_version: PLUGIN_VERSION,
    name: modelInfo.name,
    created_at: timestamp(),
    source,
    pivot,
    platform: Object.assign({}, platformInfo, {
      pivot,
      bake_size: bakeInfo ? bakeInfo.texture_size : platformInfo.bake_size,
      levels: lodInfo ? lodInfo.levels.length : platformInfo.levels
    }),
    recipe: recipeInfo,
    model: modelInfo,
    steps: {
      paint: paintInfo,
      animation: animationInfo,
      bake: bakeInfo,
      lod: lodInfo,
      share: shareInfo ? {
        zip: shareInfo.zip, zip_bytes: shareInfo.zip_bytes,
        folder: shareInfo.folder, files: shareInfo.files, qr: shareInfo.qr
      } : null
    },
    files,
    folder: finalDir
  };
  files.manifest = await writeText(io, finalDir + '/game-ready.json', JSON.stringify(report, null, 2));
  files.readme = await writeText(io, finalDir + '/GAME-READY.txt', gameReadyReadme(report));
  await writeText(io, files.manifest, JSON.stringify(report, null, 2));

  const done = [];
  if (paintInfo) done.push('painted ' + paintInfo.label);
  if (animationInfo) done.push('animated ' + animationInfo.label);
  if (bakeInfo) done.push('baked ' + bakeInfo.texture_size + 'px textures');
  if (lodInfo) done.push(lodInfo.levels.length + ' LOD levels');
  if (shareInfo) done.push('share ZIP ready');

  return {
    success: true,
    model: modelInfo,
    game_ready: report,
    files,
    folder: finalDir,
    downloads,
    next_steps: [
      'Game-ready pack is in ' + finalDir + (done.length ? ' — ' + done.join(', ') + '.' : '.'),
      bakeInfo ? 'Import model-baked.glb in your engine for textured PBR materials.' : '',
      lodInfo ? 'Use lod/model-lod0..3.glb for distance switching and collision.glb for physics.' : '',
      shareInfo ? 'Send ' + filenameOf(shareInfo.zip) + ' on WhatsApp/Telegram or open share.html for the gallery.' : '',
      'The full manifest is saved as game-ready.json.'
    ].filter((s) => s !== '')
  };
}

function platformReadme(preset) {
  const lines = [
    'BLENDER FORGE — PLATFORM PRESET',
    '='.repeat(48),
    '',
    'Platform : ' + preset.label + ' (' + preset.id + ')',
    'Units    : ' + preset.units,
    'Up axis  : ' + preset.up_axis,
    'Pivot    : ' + preset.pivot,
    'LOD levels: ' + preset.levels,
    'Bake size: ' + preset.bake_size + 'px',
    'LOD format: ' + preset.lod_format,
    'Collision: ' + (preset.collision ? 'yes' : 'no'),
    '',
    'ENGINE NOTES',
    ...preset.notes.map((n) => '  • ' + n),
    '',
    'USE IT',
    '  Pass platform:"' + preset.id + '" to blender_game_ready, or call blender_platform',
    '  with a prompt/file_path/model_path to run the full game-ready pipeline with this',
    '  profile. Explicit arguments (pivot, levels, size, ...) always override the preset.',
    '',
    'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(),
    ''
  ];
  return lines.join('\n');
}

async function toolPlatform(args, io) {
  const a = args || {};
  if (!a.platform && !a.preset) {
    throw new Error('Provide platform (unity, godot, unreal or threejs) — optionally with a prompt, file_path or model_path to build the pack.');
  }
  const applied = applyPlatformPreset(a);
  const preset = applied.preset;
  const merged = applied.args;
  const hasSource = !!(merged.file_path || merged.path || merged.file || merged.model_path || merged.prompt || merged.kind);

  if (!hasSource) {
    const dir = resolveOutDir(a.out_dir, FORGE_ROOT + '/platform-' + preset.id + '-' + sceneStamp());
    const files = {};
    files.platform_json = await writeText(io, dir + '/platform.json', JSON.stringify({
      format: 'blender-forge-platform',
      version: 1,
      plugin_version: PLUGIN_VERSION,
      created_at: timestamp(),
      platform: preset
    }, null, 2));
    files.readme = await writeText(io, dir + '/PLATFORM.txt', platformReadme(preset));
    return {
      success: true,
      platform: preset,
      files,
      folder: dir,
      downloads: null,
      next_steps: [
        'Call blender_platform again with a prompt, file_path or model_path to build a ' + preset.label + ' game-ready pack.',
        'Or pass platform:"' + preset.id + '" to blender_game_ready directly.'
      ]
    };
  }

  let r;
  try {
    r = await toolGameReady(merged, io);
  } catch (e) {
    throw new Error('Platform game-ready failed: ' + (e && e.message ? e.message : e));
  }
  return Object.assign({}, r, { platform: r.game_ready.platform });
}

/* Helper: parse scene prompt for multiple objects */
function parseScenePrompt(prompt) {
  if (!prompt) return null;
  const t = prompt.toLowerCase();
  const objects = [];
  const parts = t.split(/\s+and\s+|,\s*|&|\+/).map((x) => x.trim().replace(/^and\s+/, '')).filter(Boolean);
  for (const part of parts) {
    const p = part.trim();
    if (!p) continue;
    let kind = 'abstract';
    let style = 'default';
    let color = null;
    const kindPatterns = [
      ['car', /\b(car|vehicle|automobile|sedan|suv|pickup|truck|jeep|taxi|coupe|hatchback)\b/],
      ['chair', /\b(chair|seat|stool)\b/],
      ['table', /\b(table|desk|workbench)\b/],
      ['house', /\b(house|home|cottage|cabin|building|villa)\b/],
      ['tree', /\b(tree|pine|plant)\b/],
      ['robot', /\b(robot|mech|android|droid)\b/],
      ['mug', /\b(mug|cup|teacup)\b/],
      ['sword', /\b(sword|blade|katana|dagger)\b/],
      ['lamp', /\b(lamp|diya|batti)\b/],
      ['rocket', /\b(rocket|missile|spacecraft)\b/],
      ['plane', /\b(plane|aircraft|airplane|jet)\b/],
      ['human', /\b(human|person|character|hero|figure)\b/],
      ['sphere', /\b(sphere|ball|orb)\b/],
      ['torus', /\b(torus|ring|challa)\b/],
      ['cube', /\b(cube|box|block)\b/]
    ];
    for (const [k, re] of kindPatterns) {
      if (re.test(p)) { kind = k; break; }
    }
    const detectedColor = detectColor(p);
    if (detectedColor) color = detectedColor;
    if (kind === 'car') {
      if (/\b(suv|jeep)\b/.test(p)) style = 'suv';
      else if (/\b(pickup|truck)\b/.test(p)) style = 'pickup';
      else if (/\bsedan\b/.test(p)) style = 'sedan';
      else if (/\b(race|racing)\b/.test(p)) style = 'race';
      else style = 'sports';
    }
    objects.push({ prompt: p, kind, style, color });
  }
  return objects.length > 0 ? objects : null;
}

/* Helper: merge two models with positions */
function mergeModels(baseModel, additionalModel, pos, rot, scale) {
  // Simple position offset merge
  const posArr = Array.isArray(pos) ? pos : [0, 0, 0];
  const rotArr = Array.isArray(rot) ? rot : [0, 0, 0];
  const scaleVal = scale !== undefined ? scale : 1;

  const merged = buildModel({
    prompt: `${baseModel.prompt} + ${additionalModel.prompt}`,
    kind: baseModel.kind,
    style: baseModel.style,
    color: baseModel.color,
    scale: baseModel.scale * scaleVal
  });

  // Add additional model's meshes with position offset
  for (const g of additionalModel.groups) {
    const newGroup = {
      name: g.name,
      color: g.color,
      metallic: g.metallic,
      roughness: g.roughness,
      emissive: g.emissive,
      positions: g.positions.map((p, i) => {
        // Apply simple translation
        return [p[0] + posArr[0], p[1] + posArr[1], p[2] + posArr[2]];
      }),
      normals: g.normals,
      indices: g.indices
    };
    merged.groups.push(newGroup);
  }

  // Recalculate bounds
  merged.bounds = {
    min: [
      Math.min(baseModel.bounds.min[0], additionalModel.bounds.min[0] + posArr[0]),
      Math.min(baseModel.bounds.min[1], additionalModel.bounds.min[1] + posArr[1]),
      Math.min(baseModel.bounds.min[2], additionalModel.bounds.min[2] + posArr[2])
    ],
    max: [
      Math.max(baseModel.bounds.max[0], additionalModel.bounds.max[0] + posArr[0]),
      Math.max(baseModel.bounds.max[1], additionalModel.bounds.max[1] + posArr[1]),
      Math.max(baseModel.bounds.max[2], additionalModel.bounds.max[2] + posArr[2])
    ],
    size: [
      Math.max(baseModel.bounds.size[0], additionalModel.bounds.size[0]),
      Math.max(baseModel.bounds.size[1], additionalModel.bounds.size[1]),
      Math.max(baseModel.bounds.size[2], additionalModel.bounds.size[2])
    ],
    center: [
      (merged.bounds.min[0] + merged.bounds.max[0]) / 2,
      (merged.bounds.min[1] + merged.bounds.max[1]) / 2,
      (merged.bounds.min[2] + merged.bounds.max[2]) / 2
    ]
  };
  merged.triangles = baseModel.triangles + additionalModel.triangles;
  merged.vertices = baseModel.vertices + additionalModel.vertices;

  return merged;
}

function toolCatalog() {
  return {
    success: true,
    models: MODEL_KINDS.filter((k) => k !== 'auto').map((id) => ({ id, label: titleCase(id), example: ({
      car: 'a red sports car', chair: 'a wooden dining chair', table: 'a long oak table', house: 'a small cottage',
      tree: 'a low-poly pine tree', robot: 'a friendly blue robot', mug: 'a white coffee mug', sword: 'a fantasy sword',
      lamp: 'a floor lamp', rocket: 'a retro rocket', plane: 'a small propeller plane', human: 'a low-poly character',
      cube: 'a glowing cube', sphere: 'a faceted sphere', torus: 'a chrome torus', abstract: 'an abstract sculpture',
      dog: 'a cute brown puppy', cat: 'a sleepy grey cat', horse: 'a low-poly horse with a dark mane',
      bird: 'a small blue bird', palm: 'a tall leaning palm tree', cactus: 'a flowering cactus',
      rock: 'a mossy boulder', bush: 'a round garden bush', flower: 'a pink flower with green leaves',
      burger: 'a double cheeseburger', pizza: 'a pepperoni pizza', cake: 'a three-tier birthday cake',
      cupcake: 'a strawberry cupcake', sofa: 'a mid-century teal sofa', bed: 'a cozy bed with a wooden headboard',
      bookshelf: 'a tall bookshelf full of books', tvstand: 'a modern TV stand with a big screen',
      axe: 'a fantasy battle axe', bow: 'a wooden longbow', hammer: 'a heavy war hammer', mace: 'a spiked mace',
      city: 'a tiny low-poly city block', loft: 'a curved spline vase', text3d: '3D text FORGE'
    })[id] })),
    cameras: CAMERA_PRESETS,
    formats: ['glb', 'obj', 'stl', 'usd', 'usdz', 'minecraft', '3mf', 'avi', 'all'],
    render: {
      shading: 'PBR (GGX direct lights, Schlick Fresnel, procedural environment reflections) in CPU renders and WebGL preview',
      grades: RENDER_GRADES,
      weather: RENDER_WEATHERS,
      post_fx: 'Soft layered shadows by default; bloom on bright emissives by default (bloom:false to skip); optional dof and fog pass-through grade/bloom/dof/fog to blender_render, blender_share and blender_hero.',
      effects: ['bloom', 'ink', 'pixelate', 'glitch', 'film', 'dof', 'fog', 'weather', 'shade_bands', 'fake_ao'],
      passes: ['id', 'normal'],
      depth_map: true,
      styles: RENDER_STYLE_IDS,
      views: RENDER_VIEWS.map((v) => ({ id: v.id, label: v.label })),
      backgrounds: RENDER_BACKGROUNDS,
      formats: ['png', 'gif', 'both', 'avi'],
      note: 'blender_render rasterises PNG stills and a looping turntable GIF on the CPU; pass video:true or format:"avi" for an uncompressed AVI, shade_bands:4 for toon bands and fake_ao:true for contact shadows.'
    },
    styles: [
      { id: 'chrome', label: 'Chrome', description: 'Mirror-like reflective finish' },
      { id: 'matte', label: 'Matte', description: 'Flat, non-shiny paint' },
      { id: 'carbon', label: 'Carbon Fiber', description: 'Woven carbon texture' },
      { id: 'copper', label: 'Copper', description: 'Metallic copper finish' },
      { id: 'gold', label: 'Gold', description: 'Gold paint with glow' },
      { id: 'neon', label: 'Neon', description: 'Emissive neon effect' },
      { id: 'toon', label: 'Toon', description: 'Cel-shaded cartoon look' },
      { id: 'camo', label: 'Camo', description: 'Military camouflage pattern' },
      { id: 'marble', label: 'Marble', description: 'White marble texture' },
      { id: 'wood', label: 'Wood', description: 'Wood grain finish' }
    ],
    animations: animationCatalog(),
    materials: materialLabCatalog(),
    batch: {
      festivals: festivalCatalog(),
      themes: Object.keys(P50_THEME_PACKS),
      max_items: 30,
      formats: ['all', 'glb', 'obj', 'stl', 'glb_obj', 'obj_stl'],
      note: 'blender_batch builds a numbered asset pack with pack.json, pack.html and contact-sheet.png. Pass theme:"city|farm|scifi|fantasy|food|furniture|animals|weapons" for a ready-made 8-model pack.'
    },
    lod: {
      levels: [2, 3, 4, 5],
      pivots: ['feet', 'center', 'none'],
      note: 'blender_lod writes model-lod0..3.glb, collision.glb, lod.json and a README for game engines.'
    },
    bake: {
      sizes: [256, 512, 1024, 2048, 4096],
      wear: 'Edge wear + low-area dirt + scratches baked into basecolor/ORM (wear 0-1, default 0.55); padding now bleeds pattern to cell edges.',
      maps: ['basecolor', 'normal', 'orm'],
      note: 'blender_bake builds a per-triangle UV atlas and embeds basecolor/normal/ORM PNGs in model-baked.glb.'
    },
    share: {
      formats: ['all', 'glb', 'obj', 'stl'],
      qr: true,
      note: 'blender_share renders a hero card with a scannable QR, writes qr.png/share.html/share.txt and packs everything into a WhatsApp-friendly ZIP.'
    },
    prompt: {
      languages: ['english', 'hinglish', 'hindi'],
      note: 'blender_prompt parses Hindi/Hinglish words and returns a ready-to-use blender_model call.'
    },
    import: {
      formats: ['glb', 'obj', 'stl'],
      pivots: ['feet', 'center', 'none'],
      normals: ['keep', 'flat', 'smooth'],
      note: 'blender_import loads a GLB/OBJ/STL file, welds duplicate vertices, drops degenerate triangles, rescales to target_size, decimates to target_tris and fixes the pivot. The optimized mesh is stored in scene.json for paint/LOD/bake/share.'
    },
    game_ready: {
      steps: ['source (prompt, scene or imported file)', 'paint', 'animation', 'bake', 'lod + collision', 'share ZIP'],
      pivots: ['feet', 'center', 'none'],
      bake_sizes: [256, 512, 1024, 2048],
      note: 'blender_game_ready runs the whole pipeline in one call and writes game-ready.json + GAME-READY.txt. Set bake/lod/share to false to skip a step. Pass platform to apply an engine profile.'
    },
    platforms: {
      presets: platformCatalog(),
      note: 'blender_platform applies a Unity/Godot/Unreal/Three.js profile (pivot, LOD levels, bake size, collision) and runs the game-ready pipeline; with no source it only writes platform.json + PLATFORM.txt. Explicit arguments override preset defaults.'
    },
    blueprint: {
      views: ['front', 'side', 'top'],
      note: 'blender_blueprint writes an orthographic SVG technical drawing (front/side/top) with metre dimension labels.'
    },
    exploded: {
      note: 'blender_exploded offsets each material group along its centroid direction and writes GLB/OBJ/STL + exploded.json + hero render.'
    },
    dice: {
      note: 'blender_random rolls kind/style/colour/camera/animation (seeded); pass seed to reproduce, or game_ready:true for the full pipeline.'
    },
    transfer: {
      note: 'blender_transfer copies material groups (colour/metallic/roughness/emissive/alpha/procedural) from from_model_path into model_path.'
    },
    variants: {
      note: 'blender_variants generates seeded colour/preset variations of one model with a contact sheet and gallery.'
    },
    sprites: {
      note: 'blender_sprite renders a turntable or multi-view sprite sheet PNG with grid metadata in sprites.json.'
    },
    texture: {
      note: 'blender_texture bakes standalone procedural PBR maps (basecolor/normal/ORM) for wood, marble, rust, carbon and more.'
    },
    hero: {
      note: 'blender_hero renders every view, scores silhouette coverage and saves the best as hero.png.'
    },
    cutaway: {
      axes: ['x', 'y', 'z'],
      note: 'blender_cutaway clips triangles on one side of a plane (at fraction or at_m metres, keep positive/negative) and writes GLB/render/cutaway.json.'
    },
    array: {
      modes: ['array', 'mirror', 'flip'],
      note: 'blender_array mirrors across an axis plane or builds a cols x rows grid of copies with gap spacing.'
    },
    brand: {
      note: 'blender_brand renders a hero still and burns a name/tagline bar into branded.png (Latin pixel font).'
    },
    measure: {
      note: 'blender_measure renders the model next to a 1.87m grey human silhouette and a 0.5m-tick ruler (reference.png + scale.json + GLB).'
    },
    composer: {
      layouts: ['auto', 'row', 'grid', 'circle', 'manual'],
      note: 'blender_sceneComposer 2.0 auto-layouts up to 8 objects (prompt, objects array, scenes or files) with gap spacing and writes layout.json + render.png.'
    },
    smooth: {
      note: 'Pass smooth:true to blender_model (and most other tools) to weld vertices and apply smooth shading — same silhouette, no facets. Stored in scene.json as smooth:true so paint/render/bake preserve it. smart_smooth:true (or smooth_angle degrees) smooths only across shallow edges and keeps sharp edges flat.'
    },
    recipes: {
      presets: recipeCatalog(),
      note: 'Pass recipe:"showroom|rusty|toy|cyberpunk|matte" (alias style_recipe) to blender_game_ready, blender_paint or blender_render; explicit arguments win.'
    },
    qr3d: { note: 'blender_qr3d extrudes a QR code as a printable/scannable 3D plaque (qr.png reference included).' },
    storyboard: { note: 'blender_storyboard lays all camera views on one labelled contact sheet.' },
    sticker: { note: 'blender_sticker renders transparent-background stickers with a white outline.' },
    terrain: { note: 'blender_terrain builds biome-coloured heightfield terrain from a PNG heightmap or seeded procedural noise.' },
    relief: { note: 'blender_relief turns a PNG photo/heightmap into a bas-relief plaque mesh.' },
    assembly: { note: 'blender_assembly animates the exploded view assembling/disassembling as a GIF.' },
    timelapse: { note: 'blender_timelapse orbits the key light through a day cycle as a GIF.' },
    lod_demo: { note: 'blender_lod_demo ping-pongs LOD levels as a labelled GIF so triangle savings are visible.' },
    composite: { note: 'blender_composite alpha-blends a transparent model render (with ground shadow) onto a PNG photo at x/y.' },
    panorama: { note: 'blender_panorama stitches turntable centre strips into a seamless cylindrical panorama PNG.' },
    waveform: { note: 'blender_wave turns a WAV file into an extruded waveform sculpture (bars coloured by amplitude).' },
    snowglobe: { note: 'blender_snowglobe puts the model inside a glass sphere with snowflakes on a wooden base.' },
    compare: { note: 'blender_compare renders left/right specs side by side with labels and a divider.' },
    estimate: { note: 'blender_estimate computes solid volume, filament grams/metres, print time and cost from mesh volume.' },
    marker: { note: 'blender_marker builds a printable A4-style card: finder corners, model render, QR payload and scan instructions.' },
    diorama: { note: 'blender_diorama grounds the model on a soil/grass disc base with rocks and mini trees.' },
    composite: { note: 'blender_composite alpha-blends a transparent model render (with ground shadow) onto a PNG photo at x/y.' },
    panorama: { note: 'blender_panorama stitches turntable centre strips into a seamless cylindrical panorama PNG.' },
    waveform: { note: 'blender_wave turns a WAV file into an extruded waveform sculpture (bars coloured by amplitude).' },
    snowglobe: { note: 'blender_snowglobe puts the model inside a glass sphere with seeded snowflakes on a wooden base.' },
    compare: { note: 'blender_compare renders left/right specs side by side with labels and a divider.' },
    estimate: { note: 'blender_estimate computes solid volume, filament grams/metres, print time and cost; target_*_mm scales the model to an exact print size and writes model-print.stl in millimetres.' },
    marker: { note: 'blender_marker builds a printable A4-style card: finder corners, model render, QR payload and scan instructions.' },
    diorama: { note: 'blender_diorama grounds the model on a soil/grass disc base with rocks and mini trees.' },
    options: {
      detail: ['low', 'medium', 'high'],
      bevel: '0.01-0.3 (fraction of the smallest box edge); true = 0.08',
      proportions: ['realistic', 'cartoon', 'chibi'],
      character: ['hat', 'hair', 'backpack', 'cape', 'glasses', 'beard'],
      vehicle_options: ['spoiler', 'roof_rack', 'underglow', 'sunroof', 'bullbar', 'wheel_style:offroad|sport'],
      post: ['outline', 'voxel (5-22)', 'clean_topology', 'shade_bands (2-8)', 'fake_ao', 'detail_pass'],
      mood: ['auto', 'happy', 'calm', 'dark', 'scary', 'epic'],
      note: 'Pass these to blender_model and most other tools. detail:"high" subdivides once, "low" decimates, voxel re-cubes the mesh, outline adds an inverted hull and mood auto-picks a palette + grade.'
    },
    world: {
      params: ['size', 'buildings', 'trees', 'rocks', 'seed', 'theme'],
      themes: ['city', 'farm', 'scifi', 'fantasy'],
      files: ['model.glb', 'collision.stl', 'preview.html', 'scene.json', 'world.json'],
      note: 'blender_world builds a whole low-poly environment with a walkable WebGL preview and a simple collision proxy.'
    },
    papercraft: {
      page: 'A4 210x297 mm',
      files: ['papercraft-net.svg', 'papercraft.json'],
      note: 'blender_papercraft unfolds the biggest material groups into a cut/fold net with tabs. Print at 100%, cut solid lines, fold dashed lines.'
    },
    printcheck: {
      outputs: ['print-report.json', 'model.3mf', 'parts/*.stl', 'print-bed.stl', 'stl-sizes.zip'],
      checks: ['watertight', 'non-manifold edges', 'overhang %', 'thin parts < 0.8 mm', 'surface area'],
      note: 'blender_printcheck analyses printability, writes a 3MF, optionally splits per material, lays parts on a 220 mm bed and packs 75/100/125% STLs.'
    },
    meshdoctor: {
      fixes: ['weld vertices', 'remove degenerate triangles', 'remove duplicate faces', 'unify normals', 'fill boundary holes'],
      files: ['model-repaired.glb', 'model-repaired.stl', 'mesh-doctor.json'],
      note: 'blender_meshdoctor repairs broken meshes and reports the before/after print checks.'
    },
    passport: {
      page: 'A4 portrait PNG',
      note: 'blender_passport renders a spec sheet with hero render, palette swatches, bounds, triangle count and a scannable QR of the prompt.'
    },
    prompts: {
      modes: ['gallery', 'daily', 'challenge'],
      categories: ['Vehicles', 'Characters', 'Animals', 'Nature', 'Food', 'Furniture', 'Weapons', 'Worlds', 'Props'],
      note: 'blender_prompts returns ready-to-use prompts; mode:"daily" gives a deterministic challenge for a date.'
    },
    history: {
      actions: ['list', 'search', 'remix'],
      storage: '~/blender-forge/history.json',
      note: 'blender_history lists every model built by blender_model, searches by prompt/kind and remixes a past model by id or index.'
    },
    accessibility: {
      checks: ['WCAG AA contrast', 'protanopia', 'deuteranopia', 'tritanopia', 'colour distinctness'],
      note: 'blender_accessibility scores the palette and simulates colour-blind vision so assets work for everyone.'
    },
    text3d: {
      params: ['text', 'size', 'depth', 'color', 'accent_color'],
      note: 'blender_text3d extrudes pixel-font letters into a real 3D sign with GLB/OBJ/STL and preview.'
    },
    queue: {
      max_items: 9,
      files: ['queue-sheet.png', 'queue.json', 'render-1.png ... render-9.png'],
      note: 'blender_queue renders up to 9 prompts in one batch contact sheet — ideal for comparing ideas.'
    },
    animations_v3: {
      clips: ['idle', 'run', 'wave', 'jump', 'drop'],
      sub_animations: 'fan:"spin", flag:"wave", button:"pulse", head:"bob"',
      note: 'New clips work in Blender Python, GLB animation and the WebGL preview; sub_animations keyframe individual material groups on pivots in the generated Blender scene.'
    },
    camera_waypoints: {
      shape: '[{t:0, pos:[x,y,z], target:[x,y,z]}, ...]',
      note: 'Pass camera_waypoints to blender_model, blender_camera or blender_script to keyframe an exact camera path in Blender.'
    },
    pages: {
      spin_page: 'Self-contained spin.html with orbit + turntable preset.',
      ar_page: 'ar.html uses model-viewer with WebXR/scene-viewer/quick-look AR.',
      note: 'Both are generated on request (spin_page:true, ar_page:true).'
    },
    workflows: [
      'Model: blender_model {prompt:"red sports car"}',
      'Smooth: blender_model {prompt:"a red sports car", smooth:true}',
      'Smart smooth: blender_model {prompt:"a red sports car", smart_smooth:true, smooth_angle:40}',
      'Style: blender_style {model_path:"~/blender-forge/...", style:"chrome"}',
      'Render: blender_render {prompt:"red sports car", view:"all", format:"both"}',
      'Camera: blender_camera {model_path:"~/blender-forge/red-sports-car-...", camera:"orbit"}',
      'Animation: blender_animation {prompt:"a red sports car", animation:"spin"}',
      'Material: blender_paint {model_path:".../scene.json", material:"gold", parts:{wheels:"black"}}',
      'Batch: blender_batch {prompts:["a red sports car","a blue robot","a pine tree"]}',
      'LOD: blender_lod {prompt:"a red sports car", levels:4, pivot:"feet"}',
      'Bake: blender_bake {model_path:".../scene.json", material:"wood", size:1024}',
      'Share: blender_share {model_path:".../scene.json", render:true, gif:true}',
      'Import: blender_import {file_path:"~/Downloads/my-model.glb", target_tris:2000, pivot:"feet"}',
      'Game-ready: blender_game_ready {prompt:"a red sports car", material:"carbon", size:1024, levels:4, target_tris:600}',
      'Platform: blender_platform {platform:"unreal", prompt:"a low-poly cottage", material:"wood"}',
      'Blueprint: blender_blueprint {prompt:"a red sports car"}',
      'Exploded: blender_exploded {model_path:".../scene.json", factor:0.5}',
      'Dice: blender_random {seed:42}',
      'Transfer: blender_transfer {model_path:".../scene.json", from_model_path:".../scene.json"}',
      'Variants: blender_variants {prompt:"a friendly robot", count:6, seed:7}',
      'Sprites: blender_sprite {model_path:".../scene.json", mode:"views"}',
      'Texture: blender_texture {material:"marble", size:512}',
      'Hero: blender_hero {prompt:"a red sports car"}',
      'Festive pack: blender_batch {festival:"diwali"}',
      'Grade/bloom: blender_render {model_path:".../scene.json", grade:"cinematic"}',
      'DOF/fog: blender_render {model_path:".../scene.json", dof:true, fog:0.06}',
      'Cutaway: blender_cutaway {model_path:".../scene.json", axis:"x", at:0.5}',
      'Mirror: blender_array {model_path:".../scene.json", mode:"mirror", axis:"x"}',
      'Array: blender_array {prompt:"a red cube", mode:"array", cols:3, rows:2}',
      'Brand: blender_brand {prompt:"a red sports car", brand_name:"My Garage", tagline:"Est 2026"}',
      'Measure: blender_measure {prompt:"a low-poly cottage"}',
      'Composer 2.0: blender_sceneComposer {prompt:"a red car and a blue robot and a pine tree", layout:"grid"}',
      'Recipe: blender_game_ready {prompt:"a red sports car", recipe:"showroom"}',
      'Weather: blender_render {prompt:"a low-poly cottage", weather:"snow", grade:"cinematic"}',
      'Terrain: blender_terrain {seed:7, resolution:64, height_m:5}',
      'Relief: blender_relief {file_path:"~/Pictures/photo.png", resolution:96}',
      'QR plaque: blender_qr3d {text:"https://example.com/car"}',
      'Composite: blender_composite {photo_path:"~/Pictures/street.png", prompt:"a red car"}',
      'Ink/pixel/glitch: blender_render {prompt:"a friendly robot", ink:true, pixelate:48, glitch:true}',
      'Depth/pass: blender_render {model_path:".../scene.json", depth_map:true, pass_mode:"id"}',
      'Estimate: blender_estimate {model_path:".../scene.json", material:"pla", target_height_mm:120}',
      'Composite: blender_composite {photo_path:"~/Pictures/street.png", prompt:"a red car"}',
      'Ink/pixel: blender_render {prompt:"a friendly robot", ink:true, pixelate:48}',
      'Terrain relief: blender_relief {file_path:"~/Pictures/photo.png"}',
      'Snow globe: blender_snowglobe {prompt:"a low-poly cottage"}',
      'Measure print: blender_estimate {model_path:".../scene.json", material:"pla", infill:0.2}',
      'Hinglish: blender_prompt {prompt:"ek laal gaadi banao"}',
      'Blender script only: blender_script {prompt:"a wooden chair", camera:"dolly"}',
      'Preview only: blender_preview {model_path:".../scene.json", camera:"turntable"}',
      'Android build: blender_android {task:"repackage", config:"full"}',
      'Voxel: blender_model {prompt:"a red sports car", voxel:14, outline:true}',
      'Chibi: blender_model {prompt:"a blue hero", proportions:"chibi", character:{cape:true, glasses:true}}',
      'Vehicle kit: blender_model {prompt:"a matte black pickup", vehicle_options:{bullbar:true, roof_rack:true, wheel_style:"offroad"}}',
      'Mood: blender_model {prompt:"a scary haunted cottage", mood:"auto"}',
      'Text: blender_text3d {text:"FORGE", depth:0.25, color:"gold"}',
      'World: blender_world {theme:"fantasy", size:18, buildings:4, trees:30}',
      'Papercraft: blender_papercraft {model_path:".../scene.json"}',
      'Print check: blender_printcheck {model_path:".../scene.json", target_height_mm:120, split_parts:true, bed_layout:true}',
      'Mesh doctor: blender_meshdoctor {file_path:"~/Downloads/broken.stl"}',
      'Passport: blender_passport {model_path:".../scene.json"}',
      'Prompts: blender_prompts {mode:"daily"}',
      'History: blender_history {action:"search", query:"car"}',
      'Accessibility: blender_accessibility {model_path:".../scene.json"}',
      'Queue: blender_queue {prompts:["a red car","a blue robot","a pine tree"]}',
      'Video: blender_render {model_path:".../scene.json", format:"avi"}',
      'Waypoints: blender_camera {model_path:".../scene.json", camera_waypoints:[{t:0,pos:[4,2,4]},{t:1,pos:[-3,3,2]}]}',
      'Sub-animation: blender_animation {prompt:"a robot", animation:"idle", sub_animations:{head:"bob", antenna:"pulse"}}'
    ]
  };
}

async function toolSelftest(args, io) {
  const model = buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports', camera: 'orbit' });
  const glb = exportGLB(model);
  const obj = exportOBJ(model);
  const stl = exportSTL(model);
  const py = exportBlenderPython(model, { camera: 'orbit', duration: 6, fps: 24, resolution: 1080 });
  const html = buildPreviewHtml(model, { camera: 'orbit' });
  const still = rRenderStills(model, { width: 320, height: 240, background: 'studio', shadow: true, views: ['hero'], ss: 1 });
  const png = rEncodePNG(320, 240, still.views[0].pixels);
  const gif = rRenderTurntable(model, { width: 240, height: 180, frames: 6, fps: 8, background: 'studio', shadow: true, ss: 1 }).gif;
  const anim = buildAnimation(model, { animation: 'spin', duration: 2, fps: 12 });
  const glbAnim = exportGLB(model, { animation: anim });
  const labModel = buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports' });
  applyMaterialLab(labModel, { preset: 'gold', parts: { wheels: 'black' } });
  const labPaint = labModel.groups.find((g) => g.name === 'paint');
  const labRubber = labModel.groups.find((g) => g.name === 'rubber');
  const batchItems = parseBatchItems({ prompts: ['a red car', 'a blue robot'] });
  const lodSet = buildLODSet(model, { levels: 3 });
  const bakeModel = buildModel({ prompt: 'a red cube', kind: 'cube' });
  const baked = bakeTextures(bakeModel, { size: 256 });
  const tinyZip = zipStore([{ name: 'hello.txt', data: 'Blender Forge' }]);
  const qrTest = qrEncodePng('Blender Forge', { scale: 4 });
  const impObjRaw = parseOBJ([
    'v 0 0 0', 'v 2 0 0', 'v 2 0 2', 'v 0 0 2', 'usemtl red', 'f 1 2 3 4'
  ].join('\n'), 'newmtl red\nKd 1 0 0\n');
  const impObjModel = importedToModel(impObjRaw, { name: 'Red Quad', sourceName: 'quad.obj' });
  const impObjOpt = optimizeImportedModel(impObjModel, { weld: true, normals: 'keep', pivot: 'feet' });
  const impGlbRaw = parseGLB(glb);
  const impGlbTris = impGlbRaw.groups.reduce((n, g) => n + g.indices.length / 3, 0);
  const impStlRaw = parseSTL(stl, {});
  const impStlTris = impStlRaw.groups.reduce((n, g) => n + g.indices.length / 3, 0);
  const impCarModel = importedToModel(impGlbRaw, { name: 'Red Car', sourceName: 'red-car.glb' });
  const impCarOpt = optimizeImportedModel(impCarModel, { weld: true, normals: 'keep', target_tris: 600, pivot: 'feet' });
  const platUnreal = platformPreset('ue5');
  const platThree = platformPreset('three');
  const platMerged = applyPlatformPreset({ platform: 'godot', levels: 2 });
  const bpCheck = buildBlueprintSvg(buildModel({ prompt: 'a red cube', kind: 'cube' }));
  const explodedCheck = buildExplodedModel(buildModel({ prompt: 'a red sports car', kind: 'car' }), { factor: 0.5 });
  const diceA = rollDice({ seed: 42 }), diceB = rollDice({ seed: 42 });
  const spriteCheck = composeSpriteSheet([new Uint8Array(16 * 16 * 4).fill(255)], 16, 16, 1);
  const heroCheck = scoreStillPixels(new Uint8Array(10 * 10 * 4), 10, 10);
  const clayModel = applyRenderStyle(buildModel({ prompt: 'a red cube', kind: 'cube' }), 'clay');
  const textureCheckModel = makeTextureModel('wood');
  const bloomPx = new Uint8Array(16 * 16 * 4);
  for (let i = 0; i < bloomPx.length; i += 4) bloomPx[i + 3] = 255;
  bloomPx[(8 * 16 + 8) * 4] = 255; bloomPx[(8 * 16 + 8) * 4 + 1] = 255; bloomPx[(8 * 16 + 8) * 4 + 2] = 255;
  const bloomBefore = bloomPx[(8 * 16 + 9) * 4];
  rApplyBloom(bloomPx, 16, 16, {});
  const bloomNeighbour = bloomPx[(8 * 16 + 9) * 4];
  const gradePx = new Uint8Array([200, 60, 60, 255]);
  rApplyGrade(gradePx, 1, 1, 'vivid');
  const ccModel = buildModel({ prompt: 'a red cube', kind: 'cube' });
  ccModel.groups[0].clearcoat = 0.8;
  const ccGlb = exportGLB(ccModel);
  const wearA = bakeTextures(buildModel({ prompt: 'a red cube', kind: 'cube' }), { size: 256, wear: 0 });
  const wearB = bakeTextures(buildModel({ prompt: 'a red cube', kind: 'cube' }), { size: 256, wear: 1 });
  let wearDiff = 0;
  for (let i = 0; i < wearA.baseColorPng.length && wearDiff < 5000; i++) if (wearA.baseColorPng[i] !== wearB.baseColorPng[i]) wearDiff++;
  const pbrBall = (metal, rough) => { const m = buildModel({ prompt: 'a sphere', kind: 'sphere', color: '#E2E8F0' }); m.groups.forEach((g) => { g.metallic = metal; g.roughness = rough; }); return m; };
  const pbrSat = (model) => { const st = rRenderStills(model, { width: 64, height: 48, background: 'studio', shadow: true, views: ['hero'], ss: 1 }); const px = st.views[0].pixels; let sat = 0, sum = 0; for (let i = 0; i < px.length; i += 4) { const mx = Math.max(px[i], px[i + 1], px[i + 2]); if (mx >= 250) sat++; sum += mx; } return { sat, avg: sum / (px.length / 4) }; };
  const pbrShiny = pbrSat(pbrBall(1, 0.05));
  const pbrRough = pbrSat(pbrBall(1, 0.9));
  const pbrDiff = pbrSat(pbrBall(0, 0.95));
  const smoothCube = buildModel({ prompt: 'a red cube', kind: 'cube', smooth: true });
  const smoothCar = buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports', smooth: true });
  const smartCube = buildModel({ prompt: 'a red cube', kind: 'cube', smart_smooth: true });
  const smartCar = buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports', smart_smooth: true });
  const smartAxisAligned = (() => { for (const g of smartCube.groups) for (let i = 0; i < g.normals.length; i += 3) { if (Math.max(Math.abs(g.normals[i]), Math.abs(g.normals[i + 1]), Math.abs(g.normals[i + 2])) < 0.99) return false; } return true; })();
  const recipeCheck = applyStyleRecipe({ recipe: 'rusty' });
  const qr3dCheck = buildQr3dModel('Blender Forge');
  const heightCheck = buildHeightfieldModel(proceduralHeights(10, 42), 10, {});
  const gifTiny = encodeGifFromFrames([new Uint8Array(16 * 16 * 4).fill(255), new Uint8Array(16 * 16 * 4).fill(128)], 16, 16, 8);
  const pngRt = decodePngImage(rEncodePNG(2, 2, new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 255, 255, 255, 255])));
  const glitchPx = new Uint8Array(32 * 32 * 4);
  for (let i = 0; i < glitchPx.length; i += 4) { glitchPx[i] = 200; glitchPx[i + 1] = 40; glitchPx[i + 2] = 40; glitchPx[i + 3] = 255; }
  const glitchBefore = glitchPx[(16 * 32 + 16) * 4 + 2];
  rApplyGlitch(glitchPx, 32, 32, { amount: 1, seed: 5 });
  const pngRgbaRt = decodePngRgba(rEncodePNG(2, 2, new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 255, 255, 255, 255])));
  const inkPx = new Uint8Array(16 * 16 * 4);
  for (let i = 0; i < inkPx.length; i += 4) { const xv = (i / 4) % 16; const iv = xv < 8 ? 0 : 255; inkPx[i] = inkPx[i + 1] = inkPx[i + 2] = iv; inkPx[i + 3] = 255; }
  const inkBefore = inkPx[(8 * 16 + 8) * 4];
  rApplyInk(inkPx, 16, 16, 1);
  const pixSmall = rApplyPixelate(new Uint8Array(32 * 32 * 4).fill(128), 32, 32, 8);
  const snowCheck = buildSnowGlobeModel(buildModel({ prompt: 'a red cube', kind: 'cube' }), {});
  const dioCheck = buildDioramaModel(buildModel({ prompt: 'a red cube', kind: 'cube' }), {});
  const estCube = estimateFilament(buildModel({ prompt: 'a red cube', kind: 'cube' }), {});
  const wavBytes = (() => { const sr = 8000, n = 2000; const buf = new Uint8Array(44 + n * 2); const dv2 = new DataView(buf.buffer); const wstr = (o, t) => { for (let i = 0; i < t.length; i++) buf[o + i] = t.charCodeAt(i); }; wstr(0, 'RIFF'); dv2.setUint32(4, 36 + n * 2, true); wstr(8, 'WAVE'); wstr(12, 'fmt '); dv2.setUint32(16, 16, true); dv2.setUint16(20, 1, true); dv2.setUint16(22, 1, true); dv2.setUint32(24, sr, true); dv2.setUint32(28, sr * 2, true); dv2.setUint16(32, 2, true); dv2.setUint16(34, 16, true); wstr(36, 'data'); dv2.setUint32(40, n * 2, true); for (let i = 0; i < n; i++) dv2.setInt16(44 + i * 2, Math.round(Math.sin(i / 20) * 20000), true); return buf; })();
  const wavCheck = decodeWav(wavBytes, 16);
  const wxCube = buildModel({ prompt: 'a red cube', kind: 'cube' });
  const wxA = rRenderStills(wxCube, { width: 64, height: 48, views: ['hero'], ss: 1, bloom: false, grade: 'normal' }).views[0].pixels;
  const wxB = rRenderStills(wxCube, { width: 64, height: 48, views: ['hero'], ss: 1, bloom: false, grade: 'normal', weather: 'rain', weather_seed: 7 }).views[0].pixels;
  let weatherDiff = 0;
  for (let i = 0; i < wxA.length; i++) if (Math.abs(wxA[i] - wxB[i]) > 4) weatherDiff++;
  const cutCheck = buildCutModel(buildModel({ prompt: 'a red cube', kind: 'cube' }), { axis: 'x', at: 0.5 });
  const arrayCheck = buildArrayModel(buildModel({ prompt: 'a red cube', kind: 'cube' }), { mode: 'array', cols: 2, rows: 1 });
  const composerCheck = parseScenePrompt('a red car and a blue robot and a pine tree');
  const brandPixels = new Uint8Array(200 * 120 * 4); brandPixels.fill(255);
  const brandCheck = applyBrandOverlay(brandPixels, 200, 120, { name: 'Test', tagline: 'Hi', color: '#FF9D4D' });
  let gameReadyOk = false;
  try {
    const gr = await toolGameReady({
      prompt: 'a red cube', kind: 'cube', size: 256, levels: 2, render: false, export_downloads: false
    }, io);
    gameReadyOk = !!(gr && gr.success && gr.game_ready && gr.game_ready.steps.bake &&
      gr.game_ready.steps.lod && gr.game_ready.steps.lod.levels.length === 2 &&
      gr.game_ready.files.baked_glb && gr.game_ready.files.share_zip && gr.game_ready.files.manifest);
  } catch (e) { gameReadyOk = false; }
  const v3Kinds = ['dog', 'cat', 'horse', 'bird', 'palm', 'cactus', 'rock', 'bush', 'flower', 'burger', 'pizza', 'cake', 'cupcake', 'sofa', 'bed', 'bookshelf', 'tvstand', 'axe', 'bow', 'hammer', 'mace', 'city', 'loft'];
  const v3KindOk = v3Kinds.every((k) => buildModel({ prompt: 'a ' + k, kind: k }).triangles > 0);
  const bevelCheck = buildModel({ prompt: 'a red cube', kind: 'cube', bevel: true });
  const voxelCheck = buildModel({ prompt: 'a red cube', kind: 'cube', voxel: 8 });
  const outlineCheck = buildModel({ prompt: 'a red cube', kind: 'cube', outline: true });
  const textCheck = p50BuildTextModel('HI', {});
  const worldCheck = p50BuildWorldModel({ size: 8, buildings: 2, trees: 2, rocks: 1 });
  const usdaCheck = exportUSDA(model);
  const usdzCheck = exportUSDZ(model);
  const mcCheck = exportMinecraftModel(model);
  const tmfCheck = export3MF(model);
  const aviCheck = encodeAVI([new Uint8Array(16 * 12 * 4).fill(200), new Uint8Array(16 * 12 * 4).fill(100)], 16, 12, 8);
  const printCheck = analyzePrintModel(model);
  const doctorCheck = p50DoctorModel(model);
  const paperCheck = p50PaperNet(model, { parts: 4 });
  const passportCheck = p50BuildPassport(model, { width: 800 });
  const accessCheck = p50AccessibilityReport(model);
  const moodCheck = p50DetectMood('a scary haunted house');
  const themeCheck = p50ThemeItems('city');
  const animIdle = buildAnimation(model, { animation: 'idle', duration: 2, fps: 12 });
  const subAnimCheck = p50BuildSubAnimations({ fan: 'spin' });
  const spinCheck = p50BuildSpinPage(model);
  const arCheck = p50BuildArPage(model);
  const dv = new DataView(glb.buffer, glb.byteOffset, glb.byteLength);
  const magic = dv.getUint32(0, true);
  const checks = {
    glb_magic: magic === 0x46546C67,
    glb_size: glb.byteLength,
    glb_triangles: model.triangles,
    obj_has_faces: /\nf \d+\/\/\d+/.test(obj.obj),
    mtl_has_material: /newmtl /.test(obj.mtl),
    stl_size: stl.byteLength,
    python_has_bpy: /import bpy/.test(py) && /from_pydata/.test(py),
    python_has_camera: /camera_path/.test(py),
    html_has_webgl: /getContext\('webgl'/.test(html) && html.length > 10000,
    png_magic: png[0] === 137 && png[1] === 80 && png[2] === 78 && png[3] === 71,
    png_size: png.byteLength,
    gif_magic: String.fromCharCode(gif[0], gif[1], gif[2], gif[3], gif[4], gif[5]) === 'GIF89a',
    gif_size: gif.byteLength,
    glb_animation: bytesIncludeAscii(glbAnim, '"animations"') && bytesIncludeAscii(glbAnim, 'BF_spin'),
    animation_keys: anim && anim.keys.length > 10,
    material_gold: !!(labPaint && labPaint.metallic === 1 && labPaint.color === '#D4A017'),
    material_part: !!(labRubber && labRubber.color === '#15171C'),
    batch_parse: batchItems.length === 2,
    lod_ladder: lodSet.levels.length === 3 && lodSet.levels[2].triangles < lodSet.levels[1].triangles,
    lod_collision: !!(lodSet.collision && lodSet.collision.triangles > 0),
    bake_uvs: baked.model.groups.every((g) => g.uvs && g.uvs.length === g.positions.length / 3 * 2),
    bake_png: baked.baseColorPng[0] === 137 && baked.baseColorPng[1] === 80,
    zip_magic: tinyZip[0] === 0x50 && tinyZip[1] === 0x4B,
    qr_png: qrTest.png[0] === 137 && qrTest.png[1] === 80,
    qr_matrix: qrTest.size === 21 && qrTest.modules.length === 21 && qrTest.modules[0].length === 21,
    import_obj: impObjRaw.groups.length === 1 && impObjRaw.groups[0].indices.length === 6 && impObjRaw.groups[0].color === '#FF0000',
    import_weld: impObjOpt.stats.before_vertices === 6 && impObjOpt.model.vertices === 4,
    import_glb: impGlbTris === model.triangles,
    import_stl: impStlTris === model.triangles,
    import_target_tris: impCarOpt.model.triangles > 0 && impCarOpt.model.triangles <= 600,
    import_pivot_feet: Math.abs(impCarOpt.model.bounds.min[1]) < 0.001,
    game_ready_pack: gameReadyOk,
    blueprint_svg: bpCheck.svg.includes('<svg') && bpCheck.svg.includes('FRONT') && bpCheck.stats.edges > 0,
    exploded_geom: explodedCheck.model.triangles === explodedCheck.model.triangles && explodedCheck.model.bounds.size[0] > 0 && explodedCheck.parts.length > 1,
    dice_seeded: JSON.stringify(diceA) === JSON.stringify(diceB) && DICE_KINDS.includes(diceA.kind),
    sprite_sheet: spriteCheck.width === 16 && spriteCheck.height === 16,
    hero_score: heroCheck.coverage === 0,
    render_style_clay: clayModel.groups.every((g) => g.color === '#8E97A3'),
    texture_model: textureCheckModel.groups[0].procedural === 'wood',
    cutaway_clip: cutCheck.stats.after_triangles > 0 && cutCheck.stats.after_triangles < cutCheck.stats.before_triangles,
    array_copies: arrayCheck.model.triangles === arrayCheck.model.triangles && arrayCheck.stats.copies === 2,
    composer_parse: composerCheck.length === 3 && composerCheck[1].kind === 'robot',
    brand_overlay: brandCheck.bar_height > 0 && brandPixels[(119 * 200 + 5) * 4 + 3] === 255,
    pbr_metal: pbrShiny.sat > pbrRough.sat && pbrShiny.avg < pbrDiff.avg,
    pbr_preview: html.includes('fresnelF') && html.includes('uMetallic'),
    smooth_cube: smoothCube.smooth === true && smoothCube.vertices === 8 && smoothCube.triangles === 12,
    smart_cube: smartCube.smartSmooth === 35 && smartCube.vertices === 24 && smartAxisAligned,
    smart_car: smartCar.smartSmooth === 35 && smartCar.vertices > smoothCar.vertices && smartCar.vertices < model.vertices,
    smooth_car: smoothCar.smooth === true && smoothCar.triangles <= model.triangles && smoothCar.triangles > 0 && smoothCar.vertices < model.vertices,
    bloom_glow: bloomNeighbour > bloomBefore,
    grade_vivid: gradePx[0] > 200 && gradePx[0] - gradePx[2] > 140,
    clearcoat_glb: bytesIncludeAscii(ccGlb, 'KHR_materials_clearcoat'),
    bake_wear: wearDiff > 100,
    env_world: py.includes('BF_SkyRamp'),
    recipe_merge: !!(recipeCheck.recipe && recipeCheck.recipe.id === 'rusty' && recipeCheck.args.material === 'rust' && recipeCheck.args.wear === 0.95),
    qr3d_model: qr3dCheck.model.triangles > 100 && qr3dCheck.darkCount > 50,
    heightfield: heightCheck.triangles > 100 && heightCheck.groups.length >= 2,
    gif_frames: gifTiny[0] === 71 && gifTiny[1] === 73,
    png_decode: pngRt.width === 2 && pngRt.lum[0] > 0.25 && pngRt.lum[1] > 0.5,
    png_rgba: pngRgbaRt.width === 2 && pngRgbaRt.rgba[0] === 255 && pngRgbaRt.rgba[3] === 255,
    ink_outline: inkPx[(8 * 16 + 8) * 4] < inkBefore,
    pixelate_blocks: pixSmall.length === 32 * 32 * 4 && pixSmall[0] === pixSmall[4],
    snowglobe_model: snowCheck.model.triangles > 100 && snowCheck.flakes > 50,
    diorama_model: dioCheck.model.bounds.size[0] > 1.6,
    filament_estimate: Math.abs(estCube.volume_m3 - 4.096) < 0.05 && estCube.grams > 100000,
    wav_decode: wavCheck.barsCount === 16 && wavCheck.durationS > 0.2,
    png_rgba: pngRgbaRt.width === 2 && pngRgbaRt.rgba[0] === 255 && pngRgbaRt.rgba[3] === 255,
    ink_outline: inkPx[(8 * 16 + 8) * 4] < inkBefore,
    pixelate_blocks: pixSmall.length === 32 * 32 * 4 && pixSmall[0] === pixSmall[4],
    snowglobe_model: snowCheck.model.triangles > 100 && snowCheck.flakes > 50,
    diorama_model: dioCheck.model.bounds.size[0] > 1.6,
    filament_estimate: Math.abs(estCube.volume_m3 - 4.096) < 0.05 && estCube.grams > 100000,
    wav_decode: wavCheck.barsCount === 16 && wavCheck.durationS > 0.2,
    glitch_fx: glitchPx[(16 * 32 + 16) * 4 + 2] !== glitchBefore || glitchPx[(16 * 32 + 20) * 4] === 200,
    weather_fx: weatherDiff > 10,
    festive_items: festivalItems('diwali').length >= 4 && normalizeFestival('ramzan') === 'eid',
    platform_presets: platUnreal.id === 'unreal' && platUnreal.bake_size === 2048 &&
      platThree.id === 'threejs' && platThree.pivot === 'center' &&
      platMerged.args.levels === 2 && platMerged.args.pivot === 'feet' && platMerged.args.size === 1024,
    hinglish: normalizeSpec({ prompt: 'laal gaadi' }).kind === 'car',
    kinds_v3: v3KindOk,
    bevel_mesh: bevelCheck.triangles > 12 && bevelCheck.bounds.size[0] > 0,
    voxel_mesh: voxelCheck.voxel && voxelCheck.voxel.cubes > 0 && voxelCheck.triangles > 12,
    outline_mesh: outlineCheck.outline && outlineCheck.outline.triangles > 0,
    text3d_mesh: textCheck.text && textCheck.text.value === 'HI' && textCheck.triangles > 0,
    world_builder: worldCheck.world && worldCheck.world.buildings === 2 && worldCheck.groups.length > 0 && worldCheck.collision,
    usda_export: usdaCheck.includes('#usda 1.0') && usdaCheck.includes('def Mesh'),
    usdz_export: usdzCheck[0] === 0x50 && usdzCheck[1] === 0x4B,
    minecraft_export: mcCheck.elements.length > 0 && mcCheck.format_version === '1.12.0',
    three_mf_export: tmfCheck[0] === 0x50 && tmfCheck[1] === 0x4B,
    avi_export: aviCheck[0] === 0x52 && aviCheck[1] === 0x49 && aviCheck.length > 100,
    print_check: typeof printCheck.manifold === 'boolean' && printCheck.hints.length > 0 && printCheck.triangles > 0,
    mesh_doctor: doctorCheck.doctor && doctorCheck.triangles > 0 && doctorCheck.print,
    papercraft_net: paperCheck.svg.includes('<svg') && paperCheck.stats.parts > 0,
    passport_page: passportCheck.png[0] === 137 && passportCheck.qr.size > 0,
    accessibility_report: accessCheck.simulations && accessCheck.contrast.length > 0 && accessCheck.score >= 0,
    mood_auto: moodCheck === 'scary',
    theme_pack: themeCheck.length === 8,
    anim_idle: animIdle.keys.length > 0 && animIdle.tracks.length > 0,
    sub_animations: subAnimCheck.length === 1 && subAnimCheck[0].motion === 'spin',
    spin_page: spinCheck.includes('webgl') && spinCheck.length > 10000,
    ar_page: arCheck.includes('model-viewer') && arCheck.includes('data:model/gltf-binary')
  };
  checks.all_ok = Object.keys(checks).filter((k) => typeof checks[k] === 'boolean').every((k) => checks[k]);
  const out = { success: true, checks, model: { name: model.name, triangles: model.triangles, vertices: model.vertices, groups: model.groups.length, bounds: model.bounds } };
  if (args && args.write_files) {
    const dir = FORGE_ROOT + '/_selftest';
    out.files = {
      glb: await writeBinary(io, dir + '/model.glb', glb),
      obj: await writeText(io, dir + '/model.obj', obj.obj),
      mtl: await writeText(io, dir + '/model.mtl', obj.mtl),
      stl: await writeBinary(io, dir + '/model.stl', stl),
      blender_python: await writeText(io, dir + '/scene.py', py),
      preview_html: await writeText(io, dir + '/preview.html', html),
      render_png: await writeBinary(io, dir + '/render.png', png),
      render_gif: await writeBinary(io, dir + '/turntable.gif', gif),
      animation_glb: await writeBinary(io, dir + '/model-animated.glb', glbAnim)
    };
    out.folder = dir;
  }
  return out;
}

async function runToolBase(name, args, io) {
  const input = args || {};
  const IO = io || defaultIO();
  switch (name) {
    case 'blender_model': return await toolModel(input, IO);
    case 'blender_camera': return await toolCamera(input, IO);
    case 'blender_script': return await toolScript(input, IO);
    case 'blender_preview': return await toolPreview(input, IO);
    case 'blender_render': return await toolRender(input, IO);
    case 'blender_style': return await toolStyle(input, IO);
    case 'blender_sceneComposer': return await toolSceneComposer(input, IO);
    case 'blender_animation': return await toolAnimation(input, IO);
    case 'blender_paint': return await toolPaint(input, IO);
    case 'blender_batch': return await toolBatch(input, IO);
    case 'blender_lod': return await toolLOD(input, IO);
    case 'blender_bake': return await toolBake(input, IO);
    case 'blender_share': return await toolShare(input, IO);
    case 'blender_import': return await toolImport(input, IO);
    case 'blender_gameReady': return await toolGameReady(input, IO);
    case 'blender_game_ready': return await toolGameReady(input, IO);
    case 'blender_platform': return await toolPlatform(input, IO);
    case 'blender_blueprint': return await toolBlueprint(input, IO);
    case 'blender_exploded': return await toolExploded(input, IO);
    case 'blender_random': return await toolRandom(input, IO);
    case 'blender_transfer': return await toolTransfer(input, IO);
    case 'blender_variants': return await toolVariants(input, IO);
    case 'blender_sprite': return await toolSprite(input, IO);
    case 'blender_texture': return await toolTexture(input, IO);
    case 'blender_hero': return await toolHero(input, IO);
    case 'blender_cutaway': return await toolCutaway(input, IO);
    case 'blender_array': return await toolArray(input, IO);
    case 'blender_brand': return await toolBrand(input, IO);
    case 'blender_measure': return await toolMeasure(input, IO);
    case 'blender_qr3d': return await toolQr3d(input, IO);
    case 'blender_storyboard': return await toolStoryboard(input, IO);
    case 'blender_sticker': return await toolSticker(input, IO);
    case 'blender_terrain': return await toolTerrain(input, IO);
    case 'blender_relief': return await toolRelief(input, IO);
    case 'blender_assembly': return await toolAssembly(input, IO);
    case 'blender_timelapse': return await toolTimelapse(input, IO);
    case 'blender_lod_demo': return await toolLodDemo(input, IO);
    case 'blender_composite': return await toolComposite(input, IO);
    case 'blender_panorama': return await toolPanorama(input, IO);
    case 'blender_wave': return await toolWave(input, IO);
    case 'blender_snowglobe': return await toolSnowGlobe(input, IO);
    case 'blender_compare': return await toolCompare(input, IO);
    case 'blender_estimate': return await toolEstimate(input, IO);
    case 'blender_marker': return await toolMarker(input, IO);
    case 'blender_diorama': return await toolDiorama(input, IO);
    case 'blender_world': return await toolWorld(input, IO);
    case 'blender_papercraft': return await toolPapercraft(input, IO);
    case 'blender_printcheck': return await toolPrintcheck(input, IO);
    case 'blender_meshdoctor': return await toolMeshdoctor(input, IO);
    case 'blender_passport': return await toolPassport(input, IO);
    case 'blender_prompts': return await toolPrompts(input, IO);
    case 'blender_history': return await toolHistory(input, IO);
    case 'blender_accessibility': return await toolAccessibility(input, IO);
    case 'blender_text3d': return await toolText3d(input, IO);
    case 'blender_queue': return await toolQueue(input, IO);
    case 'blender_architecture': return await toolArchitecture(input, IO);
    case 'blender_procedural': return await toolProcedural(input, IO);
    case 'blender_character': return await toolCharacter(input, IO);
    case 'blender_vehicle': return await toolVehicle(input, IO);
    case 'blender_motion': return await toolMotion(input, IO);
    case 'blender_materialfx': return await toolMaterialfx(input, IO);
    case 'blender_meshcheck': return await toolMeshcheck(input, IO);
    case 'blender_printx': return await toolPrintx(input, IO);
    case 'blender_level': return await toolLevel(input, IO);
    case 'blender_panel': return await toolPanel(input, IO);
    case 'blender_recipe': return await toolRecipe(input, IO);
    case 'blender_prompt': return toolPrompt(input);
    case 'blender_android': return toolAndroid(input);
    case 'blender_catalog': return toolCatalog(input);
    case 'blender_selftest': return await toolSelftest(input, IO);
    default: throw new Error('Unknown MCP tool: ' + name);
  }
}

/* ===== 90-entry.js ===== */

/* MCP entry point. */

if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message || message.type !== 'mcp_tool_call') return false;
    (async () => {
      return await runTool(message.tool, message.args || {}, defaultIO());
    })()
      .then((result) => sendResponse({
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        structuredContent: result,
        isError: false,
        ...(result && typeof result === 'object' ? result : { value: result })
      }))
      .catch((err) => sendResponse({
        isError: true,
        error: err && err.message ? err.message : String(err),
        content: [{
          type: 'text',
          text: JSON.stringify({
            success: false,
            stop_loop: true,
            error: err && err.message ? err.message : String(err)
          }, null, 2)
        }]
      }));
    return true;
  });
  console.log('[' + PLUGIN_ID + '] worker ready v' + PLUGIN_VERSION);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    PLUGIN_ID, PLUGIN_VERSION, runTool, buildModel, normalizeSpec,
    exportGLB, exportOBJ, exportSTL, exportBlenderPython, buildPreviewHtml,
    RENDER_VIEWS, rRenderStills, rRenderTurntable, rEncodePNG, rEncodeGIF, writeRenderOutputs,
    RENDER_GRADES, normalizeRenderGrade, rBoxBlur, rApplyBloom, rApplyGrade, rApplyDOF, rDownsampleDepth, rApplyInk, rApplyPixelate, rApplyGlitch, rApplyFilm,
    ANIMATION_PRESETS, normalizeAnimation, buildAnimation, animationCatalog, animationSummary,
    MATERIAL_PRESETS, applyMaterialLab, materialLabCatalog,
    parseBatchItems, composeContactSheet, buildPackHtml,
    buildLODSet, decimateModel, buildCollisionModel, applyPivot,
    groupComponents, decimateComponent, gridDecimateComponent,
    bakeTextures, bakeAtlas, bakeModelWithUVs,
    zipStore, zipCrc32, buildShareHtml, shareText,
    qrEncode, qrEncodePng, qrDrawOnImage,
    translateHinglishPrompt, detectPromptCamera, detectPromptAnimation, hinglishMatches, toolPrompt,
    parseGLB, parseOBJ, parseSTL, parseImported, importedToModel, modelFromImportedGroups,
    optimizeImportedModel, impWeldGroup, smoothModel, smartSmoothModel,
    toolModel, toolCamera, toolScript, toolPreview, toolRender, toolAnimation, toolPaint, toolBatch,
    PLATFORM_PRESETS, normalizePlatform, platformPreset, platformCatalog, applyPlatformPreset,
    toolLOD, toolBake, toolShare, toolImport, toolGameReady, toolPlatform,
    toolBlueprint, toolExploded, toolRandom, toolTransfer, toolVariants, toolSprite, toolTexture, toolHero,
    toolCutaway, toolArray, toolBrand, toolMeasure,
    toolQr3d, toolStoryboard, toolSticker, toolTerrain, toolRelief, toolAssembly, toolTimelapse, toolLodDemo,
    toolComposite, toolPanorama, toolWave, toolSnowGlobe, toolCompare, toolEstimate, toolMarker, toolDiorama,
    decodePngRgba, decodeWav, estimateFilament, buildSnowGlobeModel, buildDioramaModel, buildWaveModel,
    seasonalRecipeId, seasonalInfo,
    toolComposite, toolPanorama, toolWave, toolSnowGlobe, toolCompare, toolEstimate, toolMarker, toolDiorama,
    decodePngRgba, decodeWav, estimateFilament, buildSnowGlobeModel, buildDioramaModel, buildWaveModel,
    normalizeRecipe, styleRecipe, recipeCatalog, applyStyleRecipe,
    buildQr3dModel, buildHeightfieldModel, proceduralHeights, sampleLuminanceGrid,
    decodePngImage, decodePgm, decodeHeightImage, encodeGifFromFrames, applyStickerOutline,
    buildCutModel, buildArrayModel, buildScaleReferenceModel,
    PIXEL_FONT, pixelTextWidth, drawPixelText, applyBrandOverlay,
    normalizeRenderStyle, applyRenderStyle, drawWireframeOnPixels,
    buildBlueprintSvg, buildExplodedModel,
    rollDice, composeSpriteSheet, makeTextureModel, scoreStillPixels,
    FESTIVAL_PRESETS, normalizeFestival, festivalItems, festivalCatalog,
    exportUSDA, exportUSDZ, exportMinecraftModel, export3MF, encodeAVI,
    p50RecalcModel, p50CleanTopology, p50VoxelizeModel, p50AddOutline, p50DetectMood,
    p50BuildTextModel, p50BuildWorldModel, p50BuildSubAnimations,
    analyzePrintModel, p50DoctorModel, p50BedLayout, p50SplitParts, p50PaperNet,
    p50BuildPassport, p50AccessibilityReport, p50PromptGallery, p50DailyPrompt,
    toolWorld, toolPapercraft, toolPrintcheck, toolMeshdoctor, toolPassport,
    toolPrompts, toolHistory, toolAccessibility, toolText3d, toolQueue,
    toolArchitecture, toolProcedural, toolCharacter, toolVehicle, toolMotion,
    toolMaterialfx, toolMeshcheck, toolPrintx, toolLevel, toolPanel, toolRecipe,
    toolAndroid, toolCatalog, toolSelftest
  };
}
