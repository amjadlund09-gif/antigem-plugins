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

