import * as THREE from 'three';

function makePitchedRoof(width, depth, roofHeight, material, overhang = 0.6) {
  const hw = width / 2 + overhang;
  const hd = depth / 2 + overhang;

  const vertices = new Float32Array([
    -hw, 0, hd, hw, 0, hd, hw, roofHeight, 0,
    -hw, 0, hd, hw, roofHeight, 0, -hw, roofHeight, 0,
    hw, 0, -hd, -hw, 0, -hd, -hw, roofHeight, 0,
    hw, 0, -hd, -hw, roofHeight, 0, hw, roofHeight, 0,
    hw, 0, hd, hw, 0, -hd, hw, roofHeight, 0,
    -hw, 0, -hd, -hw, 0, hd, -hw, roofHeight, 0,
  ]);

  const uvs = new Float32Array([
    0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1,
    0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1,
    0, 0, 1, 0, 0.5, 1,
    0, 0, 1, 0, 0.5, 1,
  ]);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.computeVertexNormals();

  const mesh = new THREE.Mesh(geom, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeHipRoof(width, depth, roofHeight, material, overhang = 0.5) {
  const hw = width / 2 + overhang;
  const hd = depth / 2 + overhang;
  const ridgeHalf = Math.max(0.2, Math.abs(hw - hd) * 0.85);
  const alongX = hw >= hd;

  const r1 = alongX ? [-ridgeHalf, roofHeight, 0] : [0, roofHeight, -ridgeHalf];
  const r2 = alongX ? [ridgeHalf, roofHeight, 0] : [0, roofHeight, ridgeHalf];

  const fl = [-hw, 0, hd];
  const fr = [hw, 0, hd];
  const br = [hw, 0, -hd];
  const bl = [-hw, 0, -hd];

  let tris;
  if (alongX) {
    tris = [
      ...fl, ...fr, ...r2, ...fl, ...r2, ...r1,
      ...br, ...bl, ...r1, ...br, ...r1, ...r2,
      ...fr, ...br, ...r2,
      ...bl, ...fl, ...r1,
    ];
  } else {
    tris = [
      ...fl, ...fr, ...r2,
      ...br, ...bl, ...r1,
      ...fr, ...br, ...r1, ...fr, ...r1, ...r2,
      ...bl, ...fl, ...r2, ...bl, ...r2, ...r1,
    ];
  }

  const uvs = [];
  for (let i = 0; i < tris.length / 3; i++) {
    uvs.push((tris[i * 3] + hw) / (2 * hw), (tris[i * 3 + 2] + hd) / (2 * hd));
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(tris, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();

  const mesh = new THREE.Mesh(geom, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createFacadeSign(text, bgHex, stripeHex, textHex = '#ffffff', w = 4.2, h = 0.7) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = stripeHex;
  ctx.fillRect(0, 52, 256, 12);
  ctx.fillStyle = textHex;
  ctx.font = 'bold 26px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 0.14),
    new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: 0xffffff,
      emissiveIntensity: 0.38,
      roughness: 0.35,
    })
  );
}

/**
 * Authentic Makassar Balla Lompoa Galesong (Rumah Panggung Adat)
 * Local +X faces the front courtyard & Jl. Poros Galesong Utara.
 */
export function createBallaLompoa(mats) {
  const group = new THREE.Group();

  const stiltH = 2.0;
  const bodyW = 16.5;
  const bodyD = 10.6;
  const bodyH = 3.6;

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW + 6.5, 0.25, bodyD + 3.2),
    mats.stonePlinth
  );
  pad.position.set(1.2, 0.12, 0);
  pad.receiveShadow = true;
  group.add(pad);

  const pillarGeo = new THREE.BoxGeometry(0.32, stiltH, 0.32);
  for (let ix = -3; ix <= 3; ix++) {
    for (let iz = -2; iz <= 2; iz++) {
      const p = new THREE.Mesh(pillarGeo, mats.darkWood);
      p.position.set((ix / 3) * (bodyW / 2 - 0.5), stiltH / 2, (iz / 2) * (bodyD / 2 - 0.5));
      p.castShadow = true;
      p.receiveShadow = true;
      group.add(p);
    }
  }

  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW + 0.6, 0.28, bodyD + 0.6),
    mats.darkWood
  );
  deck.position.set(0, stiltH + 0.1, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW, bodyH, bodyD),
    mats.teakWood
  );
  body.position.set(0, stiltH + 0.2 + bodyH / 2, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Carved gold horizontal Makassar band trim around upper wall
  const trimBand = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW + 0.12, 0.22, bodyD + 0.12),
    mats.goldTrim
  );
  trimBand.position.set(0, stiltH + bodyH - 0.1, 0);
  group.add(trimBand);

  const winGeo = new THREE.BoxGeometry(1.1, 1.35, 0.12);
  for (const xOff of [-5.2, -2.6, 0, 2.6, 5.2]) {
    for (const side of [-1, 1]) {
      const win = new THREE.Mesh(winGeo, mats.warmWindow);
      win.position.set(xOff, stiltH + 2.05, side * (bodyD / 2 + 0.04));
      group.add(win);
    }
  }

  const mainRoof = makePitchedRoof(bodyW, bodyD, 4.4, mats.terracottaRoof, 0.9);
  mainRoof.position.set(0, stiltH + 0.2 + bodyH, 0);
  group.add(mainRoof);

  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW + 2.0, 0.28, 0.34),
    mats.darkWood
  );
  ridge.position.set(0, stiltH + 0.2 + bodyH + 4.45, 0);
  group.add(ridge);

  // Crossed Ulu Tedong / Makassar ridge finials on front & back gable peaks
  for (const gx of [-bodyW / 2 - 0.7, bodyW / 2 + 0.7]) {
    for (const ang of [-0.45, 0.45]) {
      const horn = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), mats.goldTrim);
      horn.position.set(gx, stiltH + 0.2 + bodyH + 4.7, 0);
      horn.rotation.x = ang;
      group.add(horn);
    }
  }

  // Stepped Timpalaja (noble Makassar tiered gable facing +X)
  const tierWidths = [bodyD + 0.4, bodyD * 0.78, bodyD * 0.56, bodyD * 0.34];
  tierWidths.forEach((tw, idx) => {
    const tier = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.36, tw),
      idx % 2 === 0 ? mats.goldTrim : mats.darkWood
    );
    tier.position.set(bodyW / 2 + 0.18 + idx * 0.14, stiltH + 0.2 + bodyH + 0.25 + idx * 0.92, 0);
    tier.castShadow = true;
    group.add(tier);
  });

  // Front Dego-dego (covered veranda) with wooden railing
  const porchW = 4.2;
  const porchD = 6.8;
  const porchFloor = new THREE.Mesh(
    new THREE.BoxGeometry(porchW, 0.26, porchD),
    mats.darkWood
  );
  porchFloor.position.set(bodyW / 2 + porchW / 2, stiltH + 0.1, 0);
  porchFloor.castShadow = true;
  group.add(porchFloor);

  for (const px of [bodyW / 2 + porchW - 0.35]) {
    for (const pz of [-porchD / 2 + 0.35, 0, porchD / 2 - 0.35]) {
      const stilt = new THREE.Mesh(new THREE.BoxGeometry(0.26, stiltH, 0.26), mats.darkWood);
      stilt.position.set(px, stiltH / 2, pz);
      stilt.castShadow = true;
      group.add(stilt);

      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.7, 0.24), mats.teakWood);
      col.position.set(px, stiltH + 1.5, pz);
      col.castShadow = true;
      group.add(col);
    }
  }

  // Side veranda railings
  for (const rz of [-porchD / 2 + 0.15, porchD / 2 - 0.15]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(porchW, 0.75, 0.12), mats.teakWood);
    rail.position.set(bodyW / 2 + porchW / 2, stiltH + 0.6, rz);
    group.add(rail);
  }

  const porchRoof = makePitchedRoof(porchW, porchD, 2.1, mats.terracottaRoof, 0.55);
  porchRoof.position.set(bodyW / 2 + porchW / 2, stiltH + 2.8, 0);
  group.add(porchRoof);

  const stairSteps = 7;
  const stairRun = 3.2;
  for (let i = 0; i < stairSteps; i++) {
    const t = i / (stairSteps - 1);
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 2.8), mats.darkWood);
    step.position.set(bodyW / 2 + porchW + 0.3 + t * stairRun, stiltH * (1 - t) + 0.12, 0);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);
  }

  for (const side of [-1.45, 1.45]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 0.12), mats.goldTrim);
    rail.position.set(bodyW / 2 + porchW + 1.8, stiltH * 0.62 + 0.65, side);
    rail.rotation.z = -0.52;
    group.add(rail);
  }

  // Remove heavy PointLight on Balla Lompoa & Monument (night glow handled by emissives + ambient)
  return group;
}

export function createLongPavilion(length, width, mats) {
  const group = new THREE.Group();
  const wallH = 3.2;

  const base = new THREE.Mesh(new THREE.BoxGeometry(width + 1.2, 0.25, length + 1.2), mats.stonePlinth);
  base.position.y = 0.12;
  base.receiveShadow = true;
  group.add(base);

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, wallH, length), mats.creamWall);
  body.position.y = 0.25 + wallH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const colCount = Math.max(4, Math.floor(length / 4.2));
  for (let i = 0; i <= colCount; i++) {
    const z = -length / 2 + 0.6 + (i / colCount) * (length - 1.2);
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, wallH, 0.24), mats.darkWood);
    col.position.set(width / 2 + 1.1, 0.25 + wallH / 2, z);
    col.castShadow = true;
    group.add(col);
  }

  const roof = makeHipRoof(length, width + 1.6, 2.4, mats.terracottaRoof, 0.65);
  roof.rotation.y = Math.PI / 2;
  roof.position.set(0.4, 0.25 + wallH, 0);
  group.add(roof);

  return group;
}

/**
 * Alfamart Galesong — signature red/blue/yellow minimarket with parking apron
 */
export function createAlfamart(mats) {
  const group = new THREE.Group();
  const w = 11.5;
  const d = 9.0;
  const h = 4.2;

  const apron = new THREE.Mesh(new THREE.BoxGeometry(w + 3.2, 0.14, d + 4.2), mats.concrete);
  apron.position.set(0, 0.07, 1.0);
  apron.receiveShadow = true;
  group.add(apron);

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.whiteWall);
  body.position.y = 0.14 + h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Signature Alfamart Blue & Red fascia band
  const blueBand = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.3, 0.9, d + 0.3),
    new THREE.MeshStandardMaterial({ color: 0x0b4ea2, roughness: 0.45 })
  );
  blueBand.position.y = 0.14 + h + 0.35;
  blueBand.castShadow = true;

  const redStripe = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.36, 0.24, d + 0.36),
    new THREE.MeshStandardMaterial({ color: 0xd92626, roughness: 0.45 })
  );
  redStripe.position.y = 0.14 + h - 0.05;

  const yellowStripe = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.34, 0.14, d + 0.34),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
  );
  yellowStripe.position.y = 0.14 + h - 0.24;

  // Front glass entrance
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.65, 2.5, 0.14),
    mats.warmWindow
  );
  glass.position.set(0, 0.14 + 1.35, d / 2 + 0.04);

  const sign = createFacadeSign('ALFAMART', '#0b4ea2', '#d92626', '#ffffff', 5.2, 0.85);
  sign.position.set(0, 0.14 + h + 0.38, d / 2 + 0.22);

  // Red bollards in front parking
  for (const bx of [-4.2, -1.4, 1.4, 4.2]) {
    const bollard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.75, 8),
      mats.redBanner
    );
    bollard.position.set(bx, 0.5, d / 2 + 1.8);
    group.add(bollard);
  }

  group.add(blueBand, redStripe, yellowStripe, glass, sign);
  return group;
}

/**
 * Atika Bakery Cake & Donuts (distinctive cobalt-blue roof + modern white cafe wing)
 */
export function createAtikaBakery(mats) {
  const group = new THREE.Group();

  const base = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.18, 9.5), mats.concrete);
  base.position.y = 0.09;
  base.receiveShadow = true;
  group.add(base);

  // Main cobalt-blue roofed bakery building (left/west half)
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(8.5, 3.6, 7.6), mats.creamWall);
  mainBody.position.set(-2.8, 0.18 + 1.8, 0);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;

  const cobaltMat = new THREE.MeshStandardMaterial({ color: 0x2557a7, roughness: 0.45, metalness: 0.2 });
  const mainRoof = makeHipRoof(8.5, 7.6, 2.3, cobaltMat, 0.55);
  mainRoof.position.set(-2.8, 0.18 + 3.6, 0);

  // Modern white-roofed east display wing
  const eastBody = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.2, 7.2), mats.whiteWall);
  eastBody.position.set(4.2, 0.18 + 1.6, 0.2);
  eastBody.castShadow = true;
  const eastRoof = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.24, 7.8), mats.whiteWall);
  eastRoof.position.set(4.2, 0.18 + 3.3, 0.2);
  eastRoof.castShadow = true;

  // Bakery glass vitrine & striped awning facing west/south
  const glass = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.8, 0.12), mats.warmWindow);
  glass.position.set(-2.8, 0.18 + 1.4, 3.85);
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.1, 1.4),
    new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.55 })
  );
  awning.position.set(-2.8, 0.18 + 2.65, 4.4);
  awning.rotation.x = 0.28;

  const sign = createFacadeSign('ATIKA BAKERY', '#be185d', '#f9a8d4', '#ffffff', 4.4, 0.68);
  sign.position.set(-2.8, 0.18 + 3.25, 3.9);

  group.add(mainBody, mainRoof, eastBody, eastRoof, glass, awning, sign);
  return group;
}

/**
 * Kantor Desa Galesong Baru — civic Bugis-Makassar portico hall
 */
export function createKantorDesa(mats) {
  const group = new THREE.Group();
  const w = 14.5;
  const d = 9.5;
  const h = 3.8;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 2.5, 0.35, d + 4.0), mats.stonePlinth);
  plinth.position.set(0, 0.175, 0.8);
  plinth.receiveShadow = true;
  group.add(plinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.whiteWall);
  body.position.y = 0.35 + h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Two-tier civic roof
  const lowerRoof = makeHipRoof(w, d, 2.2, mats.terracottaRoof, 0.7);
  lowerRoof.position.y = 0.35 + h;
  const upperRoof = makeHipRoof(w * 0.5, d * 0.5, 1.5, mats.darkTerracottaRoof, 0.4);
  upperRoof.position.y = 0.35 + h + 1.8;
  group.add(lowerRoof, upperRoof);

  // Front grand portico with 4 columns
  const porticoRoof = makePitchedRoof(6.2, 3.2, 1.6, mats.terracottaRoof, 0.4);
  porticoRoof.rotation.y = Math.PI / 2;
  porticoRoof.position.set(0, 0.35 + h - 0.1, d / 2 + 1.6);
  group.add(porticoRoof);

  for (const px of [-2.4, -0.8, 0.8, 2.4]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, h, 10), mats.creamWall);
    col.position.set(px, 0.35 + h / 2, d / 2 + 2.5);
    col.castShadow = true;
    group.add(col);
  }

  const sign = createFacadeSign('KANTOR DESA', '#7c2d12', '#f59e0b', '#ffffff', 4.6, 0.65);
  sign.position.set(0, 0.35 + h - 0.15, d / 2 + 3.05);
  group.add(sign);

  // Flagpole in front courtyard
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 7.0, 8), mats.concrete);
  pole.position.set(-5.8, 3.5, d / 2 + 3.5);
  const flagR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.4, 0.04), mats.redBanner);
  flagR.position.set(-5.1, 6.7, d / 2 + 3.5);
  const flagW = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.4, 0.04), mats.whiteWall);
  flagW.position.set(-5.1, 6.3, d / 2 + 3.5);
  group.add(pole, flagR, flagW);

  return group;
}

/**
 * KOMUD Cafe & Resto — modern industrial-tropical coffee house with outdoor pergola
 */
export function createKomudCafe(mats) {
  const group = new THREE.Group();

  const deck = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.18, 10.5), mats.concrete);
  deck.position.y = 0.09;
  deck.receiveShadow = true;
  group.add(deck);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 3.6, 6.8),
    new THREE.MeshStandardMaterial({ color: 0x333a45, roughness: 0.65 })
  );
  body.position.set(-0.6, 0.18 + 1.8, -0.8);
  body.castShadow = true;
  group.add(body);

  // Slanted modern metal roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.22, 7.6), mats.greyMetalRoof);
  roof.position.set(-0.6, 0.18 + 3.75, -0.8);
  roof.rotation.x = 0.1;
  roof.castShadow = true;
  group.add(roof);

  // Warm timber front glass wall + pergola patio
  const glass = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.5, 0.14), mats.warmWindow);
  glass.position.set(-0.6, 0.18 + 1.45, 2.65);
  group.add(glass);

  for (const px of [-4.2, -1.4, 1.4, 4.2]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.8, 0.16), mats.darkWood);
    post.position.set(px, 0.18 + 1.4, 4.4);
    post.castShadow = true;
    group.add(post);
  }
  const pergola = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.12, 2.2), mats.teakWood);
  pergola.position.set(0, 0.18 + 2.85, 3.5);
  pergola.castShadow = true;
  group.add(pergola);

  const sign = createFacadeSign('KOMUD CAFE', '#1e293b', '#f59e0b', '#fde68a', 4.0, 0.68);
  sign.position.set(-0.6, 0.18 + 3.4, 2.75);
  group.add(sign);

  return group;
}

/**
 * Angkringan Dua Pohon — cozy open wooden shelter under two big shade trees
 */
export function createAngkringanDuaPohon(mats) {
  const group = new THREE.Group();

  const pad = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.12, 7.5), mats.sand);
  pad.position.y = 0.06;
  pad.receiveShadow = true;
  group.add(pad);

  // Wooden open gazebo shelter
  for (const px of [-2.4, 2.4]) {
    for (const pz of [-1.4, 1.4]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.6, 6), mats.darkWood);
      post.position.set(px, 1.3, pz);
      post.castShadow = true;
      group.add(post);
    }
  }

  const roof = makePitchedRoof(5.4, 3.4, 1.4, mats.terracottaRoof, 0.45);
  roof.position.set(0, 2.6, 0);
  group.add(roof);

  const cart = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.0, 1.0), mats.teakWood);
  cart.position.set(0, 0.6, -0.4);
  cart.castShadow = true;
  group.add(cart);

  // Two signature shade trees ("Dua Pohon")
  const tree1 = createTropicalTree(1.15, 0, mats);
  tree1.position.set(-3.4, 0, -1.6);
  const tree2 = createTropicalTree(1.05, 1, mats);
  tree2.position.set(3.4, 0, 1.4);
  group.add(tree1, tree2);

  return group;
}

/**
 * Bengkel / Racing Garage (Bengkel Putra Mandiri / Raja Tawon Racing Fams)
 */
export function createBengkel(label, accentHex, mats) {
  const group = new THREE.Group();
  const w = 11.5;
  const d = 8.5;
  const h = 3.8;

  const apron = new THREE.Mesh(new THREE.BoxGeometry(w + 2.0, 0.12, d + 3.0), mats.concrete);
  apron.position.set(0, 0.06, 0.8);
  apron.receiveShadow = true;
  group.add(apron);

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.creamWall);
  body.position.y = 0.12 + h / 2;
  body.castShadow = true;
  group.add(body);

  const roof = makePitchedRoof(w, d, 1.7, mats.greyMetalRoof, 0.5);
  roof.position.y = 0.12 + h;
  group.add(roof);

  // Wide rolling garage shutter bays
  for (const gx of [-2.8, 2.6]) {
    const bay = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 2.7, 0.15),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.5 })
    );
    bay.position.set(gx, 0.12 + 1.35, d / 2 + 0.04);
    group.add(bay);
  }

  const sign = createFacadeSign(label, '#1e293b', accentHex, '#ffffff', 5.4, 0.72);
  sign.position.set(0, 0.12 + h - 0.35, d / 2 + 0.15);
  group.add(sign);

  return group;
}

/**
 * Polsek Galesong Selatan — Fenced Police Compound beside Jl. Siddik & Jl. Poros intersection
 * Front (+Z) sits along the roadside with entrance gate, spacious car/motorcycle parking, and office set back.
 */
export function createPolsekGalesong(mats) {
  const group = new THREE.Group();
  const w = 17.5; // North-South along road
  const d = 24.0; // East-West depth (z: -12 back to +12 roadside gate)

  // Paved spacious courtyard / parking lot covering the whole compound
  const yard = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, 0.1, d - 0.4), mats.concrete);
  yard.position.set(0, 0.05, 0);
  yard.receiveShadow = true;
  group.add(yard);

  // Parking bay white stripes in the front parking area (kept cleanly inside w/2 = 8.75)
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  for (let i = -1; i <= 1; i++) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 3.6), stripeMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(-4.2 + i * 2.2, 0.11, 5.2);
    group.add(line);
  }
  for (let i = 0; i <= 4; i++) {
    const mLine = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 2.0), stripeMat);
    mLine.rotation.x = -Math.PI / 2;
    mLine.position.set(2.5 + i * 1.15, 0.11, 6.0);
    group.add(mLine);
  }

  // Police Patrol Car parked in front lot (car bay)
  const patrolCar = new THREE.Group();
  patrolCar.position.set(-4.1, 0.1, 5.2);
  const carBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.72, 3.8),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  );
  carBody.position.y = 0.56;
  carBody.castShadow = true;
  const carStripe = new THREE.Mesh(
    new THREE.BoxGeometry(1.78, 0.24, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.4 })
  );
  carStripe.position.y = 0.56;
  const carCab = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.62, 1.9),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25 })
  );
  carCab.position.set(0, 1.2, -0.15);
  const lightBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.14, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x38bdf8, emissiveIntensity: 0.7 })
  );
  lightBar.position.set(0, 1.56, -0.1);
  patrolCar.add(carBody, carStripe, carCab, lightBar);
  group.add(patrolCar);

  // 3 Motorcycles parked neatly in the motorcycle bay
  for (let m = 0; m < 3; m++) {
    const moto = new THREE.Group();
    moto.position.set(3.1 + m * 1.15, 0.1, 6.0);
    const motoBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.58, 1.55),
      new THREE.MeshStandardMaterial({ color: m === 1 ? 0x1e293b : 0x475569, roughness: 0.4 })
    );
    motoBody.position.y = 0.46;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.7), mats.darkMetal);
    seat.position.set(0, 0.76, -0.15);
    moto.add(motoBody, seat);
    group.add(moto);
  }

  // Main Polsek Office Building set far back in the West half (z = -6.8)
  const ow = 12.6;
  const od = 7.4;
  const oh = 3.7;
  const officeGroup = new THREE.Group();
  officeGroup.position.set(0, 0.1, -6.8);

  const body = new THREE.Mesh(new THREE.BoxGeometry(ow, oh, od), mats.creamWall);
  body.position.y = oh / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  officeGroup.add(body);

  const policeBand = new THREE.Mesh(
    new THREE.BoxGeometry(ow + 0.12, 0.45, od + 0.12),
    new THREE.MeshStandardMaterial({ color: 0x5c2b1e, roughness: 0.6 })
  );
  policeBand.position.y = oh - 0.35;
  officeGroup.add(policeBand);

  const roof = makeHipRoof(ow, od, 2.2, mats.greyMetalRoof, 0.6);
  roof.position.y = oh;
  officeGroup.add(roof);

  // Front portico + 4 columns
  const porticoRoof = makePitchedRoof(5.0, 2.4, 1.25, mats.darkTerracottaRoof, 0.3);
  porticoRoof.rotation.y = Math.PI / 2;
  porticoRoof.position.set(0, oh - 0.25, od / 2 + 1.2);
  officeGroup.add(porticoRoof);

  for (const px of [-2.0, -0.65, 0.65, 2.0]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, oh - 0.1, 8), mats.whiteWall);
    col.position.set(px, (oh - 0.1) / 2, od / 2 + 1.9);
    officeGroup.add(col);
  }

  for (const wx of [-4.4, -2.7, 2.7, 4.4]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.1), mats.warmWindow);
    win.position.set(wx, 2.0, od / 2 + 0.04);
    officeGroup.add(win);
  }

  // Sign mounted clearly above portico eave so it's never occluded
  const sign = createFacadeSign('POLSEK GALESONG', '#1e293b', '#facc15', '#ffffff', 5.2, 0.68);
  sign.position.set(0, oh + 1.25, od / 2 + 0.45);
  officeGroup.add(sign);
  group.add(officeGroup);

  // Indonesian Flagpole in front courtyard
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 6.8, 8), mats.concrete);
  pole.position.set(-6.5, 3.4, 0.5);
  const flagR = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.38, 0.04), mats.redBanner);
  flagR.position.set(-5.85, 6.5, 0.5);
  const flagW = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.38, 0.04), mats.whiteWall);
  flagW.position.set(-5.85, 6.12, 0.5);
  group.add(pole, flagR, flagW);

  // Perimeter Fence around ALL 4 sides + Main Roadside Gate (+Z)
  const wallH = 1.25;
  const railMat = mats.darkMetal;
  function addFence(len, fx, fz, alongZ) {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(alongZ ? 0.26 : len, 0.6, alongZ ? len : 0.26),
      mats.creamWall
    );
    base.position.set(fx, 0.3, fz);
    base.castShadow = true;
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(alongZ ? 0.08 : len, 0.08, alongZ ? len : 0.08),
      railMat
    );
    rail.position.set(fx, wallH, fz);
    group.add(base, rail);
    const cnt = Math.max(2, Math.floor(len / 4.2));
    for (let i = 0; i <= cnt; i++) {
      const off = -len / 2 + (i / cnt) * len;
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.42, wallH + 0.22, 0.42), mats.creamWall);
      pil.position.set(alongZ ? fx : fx + off, (wallH + 0.22) / 2, alongZ ? fz + off : fz);
      group.add(pil);
    }
  }

  // Back (West -Z), North (-X), South (+X) fences
  addFence(w, 0, -d / 2, false);
  addFence(d, -w / 2, 0, true);
  addFence(d, w / 2, 0, true);

  // Front roadside fence (+Z) split for wide entrance gate (6.2m wide)
  const sideGateLen = (w - 6.2) / 2;
  addFence(sideGateLen, -w / 2 + sideGateLen / 2, d / 2, false);
  addFence(sideGateLen, w / 2 - sideGateLen / 2, d / 2, false);

  for (const gx of [-3.1, 3.1]) {
    const gp = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.4, 0.7), mats.creamWall);
    gp.position.set(gx, 1.2, d / 2);
    gp.castShadow = true;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.5, 4), mats.darkTerracottaRoof);
    cap.position.set(gx, 2.65, d / 2);
    cap.rotation.y = Math.PI / 4;
    group.add(gp, cap);
  }

  return group;
}

/**
 * Fenced Empty Yard (Halaman Kosong Berpagar) between Toko Emas and Balla Lompoa
 */
export function createFencedEmptyYard(w, d, mats) {
  const group = new THREE.Group();

  // Clean open grass lawn inside
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), mats.lawn);
  lawn.position.y = 0.04;
  lawn.receiveShadow = true;
  group.add(lawn);

  const wallH = 1.15;
  const wallT = 0.28;
  const railMat = mats.darkMetal;

  function addFenceRun(len, x, z, alongZ) {
    const baseWall = new THREE.Mesh(
      new THREE.BoxGeometry(alongZ ? wallT : len, 0.55, alongZ ? len : wallT),
      mats.creamWall
    );
    baseWall.position.set(x, 0.275, z);
    baseWall.castShadow = true;
    group.add(baseWall);

    // Top iron rail bar
    const topRail = new THREE.Mesh(
      new THREE.BoxGeometry(alongZ ? 0.08 : len, 0.08, alongZ ? len : 0.08),
      railMat
    );
    topRail.position.set(x, wallH, z);
    group.add(topRail);

    // Pillars along the fence run
    const count = Math.max(2, Math.floor(len / 4.2));
    for (let i = 0; i <= count; i++) {
      const offset = -len / 2 + (i / count) * len;
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.45, wallH + 0.25, 0.45), mats.creamWall);
      pillar.position.set(alongZ ? x : x + offset, (wallH + 0.25) / 2, alongZ ? z + offset : z);
      pillar.castShadow = true;
      group.add(pillar);
    }
  }

  // North, South, West fences
  addFenceRun(w, 0, -d / 2, false);
  addFenceRun(w, 0, d / 2, false);
  addFenceRun(d, -w / 2, 0, true);

  // East fence along Jl. Poros with a small gated entrance in the middle
  const segLen = (d - 4.0) / 2;
  addFenceRun(segLen, w / 2, -d / 2 + segLen / 2, true);
  addFenceRun(segLen, w / 2, d / 2 - segLen / 2, true);

  // Two gate pillars on the East roadside fence
  for (const gz of [-2.0, 2.0]) {
    const gp = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.8, 0.6), mats.creamWall);
    gp.position.set(w / 2, 0.9, gz);
    gp.castShadow = true;
    group.add(gp);
  }

  return group;
}

/**
 * Simple low boundary fence (pagar batas sederhana) for parking & monument zones
 */
export function createSimpleBoundaryFence(w, d, mats, { openWest = true, openNorth = false } = {}) {
  const group = new THREE.Group();
  const railH = 0.85;

  function addSimpleRun(len, x, z, alongZ) {
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(alongZ ? 0.18 : len, 0.24, alongZ ? len : 0.18),
      mats.concrete
    );
    curb.position.set(x, 0.12, z);
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(alongZ ? 0.07 : len, 0.07, alongZ ? len : 0.07),
      mats.darkMetal
    );
    bar.position.set(x, railH, z);
    group.add(curb, bar);

    const cnt = Math.max(2, Math.floor(len / 3.8));
    for (let i = 0; i <= cnt; i++) {
      const off = -len / 2 + (i / cnt) * len;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, railH + 0.12, 0.24), mats.creamWall);
      post.position.set(alongZ ? x : x + off, (railH + 0.12) / 2, alongZ ? z + off : z);
      group.add(post);
    }
  }

  // East & South sides
  addSimpleRun(d, w / 2, 0, true);
  addSimpleRun(w, 0, d / 2, false);

  // North side (optionally split for walkway into Foodcourt)
  if (openNorth) {
    const seg = (w - 6.0) / 2;
    addSimpleRun(seg, -w / 2 + seg / 2, -d / 2, false);
    addSimpleRun(seg, w / 2 - seg / 2, -d / 2, false);
  } else {
    addSimpleRun(w, 0, -d / 2, false);
  }

  // West roadside (split for vehicle/pedestrian entrance)
  if (openWest) {
    const seg = (d - 4.8) / 2;
    addSimpleRun(seg, -w / 2, -d / 2 + seg / 2, true);
    addSimpleRun(seg, -w / 2, d / 2 - seg / 2, true);
  } else {
    addSimpleRun(d, -w / 2, 0, true);
  }

  return group;
}

/**
 * Non-template Varied Residential & Shophouse Archetypes (5 distinct character styles)
 */
export function createHouse(opts, mats) {
  const {
    w = 9,
    d = 7,
    h = 3.2,
    roofH = 2.0,
    roofType = 'hip',
    roofMat = mats.terracottaRoof,
    wallMat = mats.creamWall,
    hasAwning = false,
    variant = 0,
    signText = null,
    signColor = '#1e293b',
    signAccent = '#f59e0b',
  } = opts;

  const group = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.2, d + 0.8), mats.concrete);
  plinth.position.y = 0.1;
  plinth.receiveShadow = true;
  group.add(plinth);

  if (variant === 1) {
    // 2-story modern ruko / townhouse with balcony & flat/slanted spandek roof
    const h2 = 5.8;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h2, d), wallMat);
    body.position.y = 0.2 + h2 / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const balcony = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.2, 1.3), mats.concrete);
    balcony.position.set(0, 3.2, d / 2 + 0.65);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.7, 0.08), mats.darkMetal);
    rail.position.set(0, 3.65, d / 2 + 1.25);
    group.add(balcony, rail);

    for (const wy of [1.8, 4.4]) {
      for (const wx of [-w * 0.26, w * 0.26]) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 0.1), mats.warmWindow);
        win.position.set(wx, wy, d / 2 + 0.04);
        group.add(win);
      }
    }

    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.22, d + 1.0), roofMat);
    roof.position.set(0, 0.2 + h2 + 0.15, 0.15);
    roof.rotation.x = 0.08;
    roof.castShadow = true;
    group.add(roof);
  } else if (variant === 2) {
    // Traditional wooden stilt kampung house (rumah panggung sederhana)
    const stiltH = 1.15;
    for (const sx of [-w * 0.4, 0, w * 0.4]) {
      for (const sz of [-d * 0.38, d * 0.38]) {
        const stilt = new THREE.Mesh(new THREE.BoxGeometry(0.22, stiltH, 0.22), mats.darkWood);
        stilt.position.set(sx, 0.2 + stiltH / 2, sz);
        stilt.castShadow = true;
        group.add(stilt);
      }
    }
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, 2.8, d), mats.teakWood);
    body.position.y = 0.2 + stiltH + 1.4;
    body.castShadow = true;
    group.add(body);

    const roof = makePitchedRoof(w, d, roofH, roofMat, 0.55);
    roof.position.y = 0.2 + stiltH + 2.8;
    group.add(roof);

    const steps = new THREE.Mesh(new THREE.BoxGeometry(1.6, stiltH, 1.2), mats.darkWood);
    steps.position.set(0, 0.2 + stiltH / 2, d / 2 + 0.6);
    group.add(steps);
  } else {
    // Standard / L-shaped / Porch-columned bungalow variants (0, 3, 4)
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    body.position.y = 0.2 + h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Optional L-wing / side carport extension for variant 0 & 4
    if (variant === 0) {
      const sideWing = new THREE.Mesh(new THREE.BoxGeometry(w * 0.42, h * 0.82, d * 0.55), mats.creamWall);
      sideWing.position.set(w * 0.38, 0.2 + h * 0.41, d * 0.35);
      sideWing.castShadow = true;
      const sideRoof = makePitchedRoof(w * 0.42, d * 0.55, 1.1, roofMat, 0.35);
      sideRoof.position.set(w * 0.38, 0.2 + h * 0.82, d * 0.35);
      group.add(sideWing, sideRoof);
    } else if (variant === 4) {
      // Front porch canopy + columns + rooftop water tank (toren)
      const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.58, 0.14, 1.8), roofMat);
      porchRoof.position.set(0, 0.2 + h * 0.78, d / 2 + 0.85);
      porchRoof.rotation.x = 0.16;
      group.add(porchRoof);
      for (const px of [-w * 0.22, w * 0.22]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, h * 0.75, 8), mats.whiteWall);
        col.position.set(px, 0.2 + h * 0.375, d / 2 + 1.5);
        group.add(col);
      }
    }

    const winW = Math.min(1.1, w * 0.18);
    const winGeo = new THREE.BoxGeometry(winW, 0.95, 0.1);
    const sideWinGeo = new THREE.BoxGeometry(0.1, 0.95, winW);
    const count = w > 10 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      const wx = -w * 0.3 + (i / Math.max(1, count - 1)) * w * 0.6;
      const winF = new THREE.Mesh(winGeo, mats.warmWindow);
      winF.position.set(wx, 0.2 + h * 0.58, d / 2 + 0.04);
      const winB = new THREE.Mesh(winGeo, mats.warmWindow);
      winB.position.set(wx, 0.2 + h * 0.58, -d / 2 - 0.04);
      group.add(winF, winB);
    }
    for (const sx of [-w / 2 - 0.04, w / 2 + 0.04]) {
      const winS = new THREE.Mesh(sideWinGeo, mats.warmWindow);
      winS.position.set(sx, 0.2 + h * 0.58, 0);
      group.add(winS);
    }

    const roof =
      roofType === 'gable'
        ? makePitchedRoof(w, d, roofH, roofMat, 0.45)
        : makeHipRoof(w, d, roofH, roofMat, 0.45);
    roof.position.y = 0.2 + h;
    group.add(roof);
  }

  if (hasAwning) {
    const awning = new THREE.Mesh(new THREE.BoxGeometry(w * 0.85, 0.12, 1.8), mats.blueMetalRoof);
    awning.position.set(0, 0.2 + h * 0.72, d / 2 + 0.9);
    awning.rotation.x = 0.18;
    awning.castShadow = true;
    group.add(awning);
  }

  if (signText) {
    const signY = variant === 1 ? 5.35 : 0.2 + h * 0.92;
    const sign = createFacadeSign(signText, signColor, signAccent, '#ffffff', Math.min(4.6, w * 0.68), 0.62);
    sign.position.set(0, signY, d / 2 + 0.15);
    group.add(sign);
  }

  return group;
}

export function createSchoolBlock(length, width, roofMat, mats) {
  const group = new THREE.Group();
  const h = 3.6;

  const base = new THREE.Mesh(new THREE.BoxGeometry(length + 1.4, 0.3, width + 2.2), mats.concrete);
  base.position.y = 0.15;
  base.receiveShadow = true;
  group.add(base);

  const body = new THREE.Mesh(new THREE.BoxGeometry(length, h, width), mats.whiteWall);
  body.position.y = 0.3 + h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const cols = Math.max(4, Math.floor(length / 4));
  for (let i = 0; i <= cols; i++) {
    const x = -length / 2 + 0.8 + (i / cols) * (length - 1.6);
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, h, 0.24), mats.whiteWall);
    pillar.position.set(x, 0.3 + h / 2, width / 2 + 1.1);
    pillar.castShadow = true;
    group.add(pillar);

    if (i < cols) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.2, 0.12), mats.warmWindow);
      win.position.set(x + length / cols / 2, 0.3 + h * 0.58, width / 2 + 0.04);
      group.add(win);
    }
  }

  const roof = makePitchedRoof(length, width + 1.8, 2.2, roofMat, 0.6);
  roof.position.set(0, 0.3 + h, 0.4);
  group.add(roof);

  return group;
}

export function createMonument(mats) {
  const group = new THREE.Group();

  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.1, 0.26, 8), mats.paving);
  plaza.position.y = 0.13;
  plaza.receiveShadow = true;
  group.add(plaza);

  const dais1 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 5.6), mats.whiteWall);
  dais1.position.y = 0.48;
  dais1.castShadow = true;
  dais1.receiveShadow = true;
  group.add(dais1);

  const dais2 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.7, 3.6), mats.whiteWall);
  dais2.position.y = 1.05;
  dais2.castShadow = true;
  group.add(dais2);

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.25, 3.2, 4), mats.whiteWall);
  pedestal.rotation.y = Math.PI / 4;
  pedestal.position.y = 3.0;
  pedestal.castShadow = true;
  group.add(pedestal);

  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.14), mats.goldTrim);
  plaque.position.set(0, 2.4, 0.88);
  group.add(plaque);

  const statueGroup = new THREE.Group();
  statueGroup.position.y = 4.65;

  const boots = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.9, 10), mats.bronze);
  boots.position.y = 0.45;
  statueGroup.add(boots);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 1.1, 10), mats.bronze);
  torso.position.y = 1.4;
  statueGroup.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), mats.bronze);
  head.position.y = 2.15;
  statueGroup.add(head);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 0.14, 12), mats.bronze);
  cap.position.y = 2.34;
  statueGroup.add(cap);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.85, 8), mats.bronze);
  arm.position.set(-0.42, 1.85, 0.18);
  arm.rotation.z = 1.15;
  arm.rotation.y = 0.3;
  statueGroup.add(arm);

  statueGroup.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  group.add(statueGroup);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 7.5, 8), mats.concrete);
  pole.position.set(3.2, 3.75, -2.5);
  pole.castShadow = true;
  group.add(pole);

  const flagRed = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 0.04), mats.redBanner);
  flagRed.position.set(4.0, 7.1, -2.5);
  const flagWhite = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 0.04), mats.whiteWall);
  flagWhite.position.set(4.0, 6.65, -2.5);
  group.add(flagRed, flagWhite);

  return group;
}

export function createGoalpost(mats) {
  const group = new THREE.Group();
  const w = 7.3;
  const h = 2.5;
  const d = 1.8;

  const postGeo = new THREE.CylinderGeometry(0.08, 0.08, h, 8);
  const left = new THREE.Mesh(postGeo, mats.whiteWall);
  left.position.set(-w / 2, h / 2, 0);
  const right = new THREE.Mesh(postGeo, mats.whiteWall);
  right.position.set(w / 2, h / 2, 0);

  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, w + 0.16, 8), mats.whiteWall);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.set(0, h, 0);

  const net = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.25 })
  );
  net.position.set(0, h / 2, -d / 2);

  group.add(left, right, crossbar, net);
  return group;
}

export function createTropicalTree(scale = 1, variant = 0, mats) {
  const group = new THREE.Group();

  const trunkH = (2.8 + (variant % 3) * 0.7) * scale;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.3 * scale, trunkH, 7),
    mats.treeTrunk
  );
  trunk.position.y = trunkH / 2;
  trunk.castShadow = true;
  group.add(trunk);

  const leafMat = variant % 2 === 0 ? mats.foliageDark : mats.foliageLight;
  const spheres = [
    [0, trunkH + 1.1 * scale, 0, 1.8 * scale],
    [0.9 * scale, trunkH + 0.6 * scale, 0.6 * scale, 1.3 * scale],
    [-0.9 * scale, trunkH + 0.7 * scale, -0.5 * scale, 1.35 * scale],
    [0.2 * scale, trunkH + 1.8 * scale, -0.4 * scale, 1.2 * scale],
  ];

  for (const [x, y, z, r] of spheres) {
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), leafMat);
    crown.position.set(x, y, z);
    crown.castShadow = true;
    crown.receiveShadow = true;
    group.add(crown);
  }

  return group;
}

export function createCoconutPalm(scale = 1, mats) {
  const group = new THREE.Group();
  const segs = 5;
  let curY = 0;
  let curX = 0;

  for (let i = 0; i < segs; i++) {
    const segH = 1.45 * scale;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16 * scale, 0.2 * scale, segH, 6),
      mats.treeTrunk
    );
    seg.position.set(curX + i * 0.08 * scale, curY + segH / 2, 0);
    seg.rotation.z = -0.05 * i;
    seg.castShadow = true;
    group.add(seg);
    curY += segH - 0.05;
    curX += 0.1 * scale;
  }

  const headPos = new THREE.Vector3(curX + 0.3 * scale, curY, 0);
  const fronds = 7;
  for (let i = 0; i < fronds; i++) {
    const angle = (i / fronds) * Math.PI * 2;
    const frond = new THREE.Mesh(
      new THREE.ConeGeometry(0.55 * scale, 3.1 * scale, 4),
      mats.foliageLight
    );
    frond.position.copy(headPos);
    frond.rotation.z = Math.PI / 2.4;
    frond.rotation.y = angle;
    frond.translateY(1.3 * scale);
    frond.castShadow = true;
    group.add(frond);
  }

  return group;
}

export function createStreetLamp(mats) {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 5.2, 8), mats.darkMetal);
  pole.position.y = 2.6;
  pole.castShadow = true;
  group.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.08), mats.darkMetal);
  arm.position.set(0.5, 5.1, 0);
  group.add(arm);

  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.22), mats.lampBulb);
  bulb.position.set(0.95, 5.02, 0);
  group.add(bulb);

  // Lightweight ground light pool instead of heavy per-lamp PointLight
  const pool = new THREE.Mesh(
    new THREE.CircleGeometry(4.2, 12),
    new THREE.MeshBasicMaterial({
      color: 0xffd28a,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(1.2, 0.09, 0);
  pool.material.userData.isLampPool = true;
  group.add(pool);

  return group;
}

export function createVehicle(colorHex = 0xd9483b, isTruck = false, mats) {
  const group = new THREE.Group();
  if (isTruck) {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.8, 2.0), new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4 }));
    cab.position.set(0, 1.15, 1.5);
    cab.castShadow = true;
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.5, 3.6), mats.yellowTruck);
    bed.position.set(0, 1.1, -1.2);
    bed.castShadow = true;
    group.add(cab, bed);
  } else {
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.75, 3.9), new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35 }));
    body.position.y = 0.62;
    body.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 2.0), new THREE.MeshStandardMaterial({ color: 0x2a313a, roughness: 0.2 }));
    cabin.position.set(0, 1.28, -0.15);
    cabin.castShadow = true;
    group.add(body, cabin);
  }
  return group;
}
