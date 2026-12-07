/* ===== 00-util.js ===== */

'use strict';

const PLUGIN_ID = 'blender-forge';
const PLUGIN_VERSION = '5.0.0-beta';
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

