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

