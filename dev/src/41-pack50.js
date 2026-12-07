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

