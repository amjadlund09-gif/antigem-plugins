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

