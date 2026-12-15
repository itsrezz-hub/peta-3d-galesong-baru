import * as THREE from 'three';

function createStandSignTexture(label, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#18202c';
  ctx.fillRect(0, 0, 256, 64);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 256, 8);
  ctx.fillRect(0, 56, 256, 8);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodDeckTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#7b5336';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, y, 256, 14);
    ctx.fillStyle = 'rgba(28, 16, 8, 0.35)';
    ctx.fillRect(0, y + 14, 256, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Single culinary booth/stand facing +Z locally
 */
function createFoodStand(label, bodyColor, accentHex, mats) {
  const group = new THREE.Group();
  const w = 3.7;
  const d = 2.4;
  const h = 2.65;

  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.55, metalness: 0.15 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.45 });

  // Base platform
  const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.14, d + 0.4), mats.darkMetal);
  base.position.y = 0.07;
  base.receiveShadow = true;
  group.add(base);

  // Back & side container walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.2), bodyMat);
  backWall.position.set(0, 0.14 + h / 2, -d / 2 + 0.1);
  backWall.castShadow = true;
  backWall.receiveShadow = true;

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, h, d), bodyMat);
  leftWall.position.set(-w / 2 + 0.09, 0.14 + h / 2, 0);
  leftWall.castShadow = true;

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, h, d), bodyMat);
  rightWall.position.set(w / 2 - 0.09, 0.14 + h / 2, 0);
  rightWall.castShadow = true;

  // Lower front counter wall + warm wood serving counter
  const frontLower = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.98, 0.18), bodyMat);
  frontLower.position.set(0, 0.14 + 0.49, d / 2 - 0.15);
  frontLower.castShadow = true;

  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.1, 0.65), mats.teakWood);
  counterTop.position.set(0, 0.14 + 1.0, d / 2 - 0.05);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;

  // Glowing interior warm backdrop (looks cozy in dusk/night!)
  const innerGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 0.5, 1.35),
    new THREE.MeshStandardMaterial({
      color: 0x3b2f26,
      emissive: 0xffc675,
      emissiveIntensity: 0.35,
      roughness: 0.8,
    })
  );
  innerGlow.position.set(0, 0.14 + 1.75, -d / 2 + 0.22);
  innerGlow.userData.isFoodcourtGlow = true;
  group.add(innerGlow);

  // Roof & slanted front awning
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.18, d + 0.4), mats.darkMetal);
  roof.position.set(0, 0.14 + h + 0.06, 0.05);
  roof.castShadow = true;

  const awning = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.08, 1.05), accentMat);
  awning.position.set(0, 0.14 + h - 0.25, d / 2 + 0.42);
  awning.rotation.x = 0.32;
  awning.castShadow = true;

  // Illuminated signboard above counter
  const signTex = createStandSignTexture(label, accentHex);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.78, 0.46, 0.1),
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    })
  );
  sign.position.set(0, 0.14 + h + 0.36, d / 2 + 0.05);
  sign.userData.isFoodcourtSign = true;

  // Two counter stools in front of stand
  for (const sx of [-0.9, 0.9]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.62, 8), mats.darkMetal);
    leg.position.set(sx, 0.31, d / 2 + 0.55);
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 12), mats.teakWood);
    seat.position.set(sx, 0.64, d / 2 + 0.55);
    seat.castShadow = true;
    group.add(leg, seat);
  }

  group.add(backWall, leftWall, rightWall, frontLower, counterTop, roof, awning, sign);
  return group;
}

/**
 * Dining table + 4 chairs + optional cafe parasol umbrella
 */
function createDiningSet(umbrellaColor, mats) {
  const group = new THREE.Group();

  // Table top & central leg
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.08, 1.05), mats.teakWood);
  tableTop.position.y = 0.76;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;

  const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.74, 0.8), mats.darkMetal);
  leg1.position.set(-0.55, 0.37, 0);
  const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.74, 0.8), mats.darkMetal);
  leg2.position.set(0.55, 0.37, 0);

  group.add(tableTop, leg1, leg2);

  // 4 chairs (2 north, 2 south)
  const chairSpots = [
    [-0.42, -0.78, 0],
    [0.42, -0.78, 0],
    [-0.42, 0.78, Math.PI],
    [0.42, 0.78, Math.PI],
  ];
  for (const [cx, cz, rot] of chairSpots) {
    const chair = new THREE.Group();
    chair.position.set(cx, 0, cz);
    chair.rotation.y = rot;

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.42), mats.teakWood);
    seat.position.y = 0.46;
    seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.06), mats.teakWood);
    back.position.set(0, 0.68, -0.18);
    back.castShadow = true;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.44, 0.38), mats.darkMetal);
    frame.position.y = 0.22;

    chair.add(seat, back, frame);
    group.add(chair);
  }

  // Optional market umbrella
  if (umbrellaColor) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.35, 8), mats.darkMetal);
    pole.position.y = 1.18;
    pole.castShadow = true;

    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(1.48, 0.52, 8),
      new THREE.MeshStandardMaterial({ color: umbrellaColor, roughness: 0.7, side: THREE.DoubleSide })
    );
    canopy.position.y = 2.32;
    canopy.castShadow = true;
    group.add(pole, canopy);
  }

  return group;
}

/**
 * Live Music Acoustic Stage facing +Z
 */
function createLiveMusicStage(mats) {
  const group = new THREE.Group();
  const sw = 8.8;
  const sd = 4.6;
  const deckH = 0.65;

  // Stage Deck
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(sw, deckH, sd),
    new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.7 })
  );
  deck.position.y = deckH / 2;
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // Warm wood floor surface on top of stage
  const woodTop = new THREE.Mesh(
    new THREE.BoxGeometry(sw - 0.3, 0.05, sd - 0.3),
    mats.teakWood
  );
  woodTop.position.y = deckH + 0.025;
  woodTop.receiveShadow = true;
  group.add(woodTop);

  // Glowing LED front edge strip
  const edgeStrip = new THREE.Mesh(
    new THREE.BoxGeometry(sw - 0.4, 0.07, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
  );
  edgeStrip.position.set(0, deckH - 0.08, sd / 2 + 0.02);
  group.add(edgeStrip);

  // Side steps
  for (let i = 0; i < 2; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 0.45), mats.darkMetal);
    step.position.set(sw / 2 - 1.2, 0.11 + i * 0.22, sd / 2 + 0.45 - i * 0.22);
    group.add(step);
  }

  // Truss Pillars & Canopy Roof
  const trussH = 3.5;
  for (const px of [-sw / 2 + 0.25, sw / 2 - 0.25]) {
    for (const pz of [-sd / 2 + 0.25, sd / 2 - 0.25]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, trussH, 0.18), mats.darkMetal);
      post.position.set(px, deckH + trussH / 2, pz);
      post.castShadow = true;
      group.add(post);
    }
  }

  // Slanted modern roof canopy
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(sw + 0.6, 0.16, sd + 0.8),
    mats.darkMetal
  );
  canopy.position.set(0, deckH + trussH + 0.1, 0.1);
  canopy.rotation.x = -0.08;
  canopy.castShadow = true;
  group.add(canopy);

  // Backdrop wall with neon "LIVE MUSIC" ring & acoustic slats
  const backdrop = new THREE.Mesh(
    new THREE.BoxGeometry(sw - 0.8, 2.7, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.8 })
  );
  backdrop.position.set(0, deckH + 1.45, -sd / 2 + 0.3);
  backdrop.castShadow = true;
  group.add(backdrop);

  const neonRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.9, 0.06, 10, 32),
    new THREE.MeshStandardMaterial({ color: 0xff5a8a, emissive: 0xff3b7f, emissiveIntensity: 1.2 })
  );
  neonRing.position.set(0, deckH + 1.85, -sd / 2 + 0.42);
  group.add(neonRing);

  const stageSignTex = createStandSignTexture('LIVE MUSIC', '#f43f5e');
  const stageSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.6, 0.1),
    new THREE.MeshStandardMaterial({
      map: stageSignTex,
      emissiveMap: stageSignTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.7,
    })
  );
  stageSign.position.set(0, deckH + trussH - 0.15, sd / 2 - 0.15);
  group.add(stageSign);

  // Stage Instruments (on top of deckH)
  const y0 = deckH + 0.05;

  // 1) Drum kit (center-back)
  const kick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.48, 16),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35 })
  );
  kick.rotation.x = Math.PI / 2;
  kick.position.set(0, y0 + 0.42, -0.7);
  kick.castShadow = true;
  group.add(kick);

  for (const [tx, ty, tz, r] of [[-0.55, 0.72, -0.5, 0.22], [0.55, 0.72, -0.5, 0.24]]) {
    const tom = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.24, 12), mats.whiteWall);
    tom.position.set(tx, y0 + ty, tz);
    group.add(tom);
  }
  for (const cx of [-0.85, 0.85]) {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 1.15, 6), mats.darkMetal);
    stand.position.set(cx, y0 + 0.58, -0.65);
    const cymbal = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 14), mats.goldTrim);
    cymbal.position.set(cx, y0 + 1.15, -0.65);
    cymbal.rotation.z = cx < 0 ? 0.18 : -0.18;
    group.add(stand, cymbal);
  }

  // 2) Keyboard on X-stand (stage right / -X)
  const kbStand = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.78, 0.35), mats.darkMetal);
  kbStand.position.set(-2.3, y0 + 0.39, -0.2);
  const kbBody = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.1, 0.38), mats.whiteWall);
  kbBody.position.set(-2.3, y0 + 0.82, -0.2);
  kbBody.castShadow = true;
  group.add(kbStand, kbBody);

  // 3) Guitar on stand + Speaker Amp (stage left / +X)
  const amp = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.7, 0.45), mats.darkMetal);
  amp.position.set(2.5, y0 + 0.35, -0.7);
  amp.castShadow = true;
  const guitar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.08), mats.terracottaRoof);
  guitar.position.set(1.8, y0 + 0.55, 0.1);
  guitar.rotation.x = -0.15;
  group.add(amp, guitar);

  // 4) Center Vocal Mic + Front Wedge Monitors
  const micStand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 1.45, 6), mats.darkMetal);
  micStand.position.set(0, y0 + 0.72, 1.05);
  const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), mats.goldTrim);
  micHead.position.set(0, y0 + 1.48, 1.05);
  group.add(micStand, micHead);

  for (const mx of [-1.6, 1.6]) {
    const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.32, 0.42), mats.darkMetal);
    wedge.position.set(mx, y0 + 0.16, 1.55);
    wedge.rotation.x = -0.35;
    group.add(wedge);
  }

  // Single shared Stage Spotlight instead of 3 separate PointLights (huge shader speedup)
  const spotColors = [0xff4d8d, 0xffb703, 0x38bdf8];
  spotColors.forEach((col, idx) => {
    const sx = -2.4 + idx * 2.4;
    const fixture = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.16, 0.25, 8),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.0 })
    );
    fixture.position.set(sx, deckH + trussH - 0.18, sd / 2 - 0.4);
    fixture.rotation.x = 0.75;
    group.add(fixture);
  });

  const stageLight = new THREE.PointLight(0xff8fab, 0, 18, 1.5);
  stageLight.position.set(0, deckH + 2.4, 0.5);
  stageLight.userData.isNightLight = true;
  stageLight.userData.isStageLight = true;
  stageLight.userData.nightIntensity = 3.2;
  group.add(stageLight);

  return group;
}

/**
 * Complete Foodcourt Area (stands around every edge, dining tables in middle, 1 live music stage)
 */
export function createFoodcourtArea(mats) {
  const group = new THREE.Group();
  const fcW = 20.5;
  const fcL = 34.5;

  // Base dark curb border
  const border = new THREE.Mesh(new THREE.BoxGeometry(fcW, 0.12, fcL), mats.darkMetal);
  border.position.y = 0.06;
  border.receiveShadow = true;
  group.add(border);

  // Main patterned paving floor
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(fcW - 0.7, 0.14, fcL - 0.7), mats.paving);
  plaza.position.y = 0.08;
  plaza.receiveShadow = true;
  group.add(plaza);

  // Warm timber central dining deck
  const woodDeckTex = createWoodDeckTexture();
  const centerDeck = new THREE.Mesh(
    new THREE.BoxGeometry(10.2, 0.16, 20.5),
    new THREE.MeshStandardMaterial({ map: woodDeckTex, roughness: 0.78 })
  );
  centerDeck.position.set(0, 0.09, 2.0);
  centerDeck.receiveShadow = true;
  group.add(centerDeck);

  // Entrance Arch on West side (-X) facing Jl. Poros Galesong Utara
  const archGroup = new THREE.Group();
  archGroup.position.set(-fcW / 2 + 0.3, 0.14, 0);
  for (const az of [-2.4, 2.4]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.8, 0.35), mats.darkMetal);
    col.position.set(0, 1.9, az);
    col.castShadow = true;
    archGroup.add(col);
  }
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 5.4), mats.darkMetal);
  archBeam.position.set(0, 3.8, 0);
  archBeam.castShadow = true;
  const archTex = createStandSignTexture('GALESONG FOODCOURT', '#f59e0b');
  const archSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.54, 4.4),
    new THREE.MeshStandardMaterial({
      map: archTex,
      emissiveMap: archTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.55,
    })
  );
  archSign.position.set(0, 3.8, 0);
  archGroup.add(archBeam, archSign);
  group.add(archGroup);

  // Live Music Stage at the North end (facing South +Z toward central tables)
  const stage = createLiveMusicStage(mats);
  stage.position.set(0, 0.14, -13.3);
  group.add(stage);

  // Culinary Stands lining the East, West, and South perimeters
  const eastStands = [
    ['KOPI GALESONG', 0x2a4d59, '#f59e0b', -9.2],
    ['BAKSO & MIE', 0x8f3929, '#fb923c', -4.7],
    ['SATE TAICHAN', 0x32475b, '#38bdf8', -0.2],
    ['THAI TEA & BOBA', 0x7c2d6e, '#f472b6', 4.3],
    ['AYAM GEPREK', 0x8d4a25, '#facc15', 8.8],
    ['NASI GORENG', 0x2f5d46, '#4ade80', 13.3],
  ];
  for (const [lbl, col, acc, zPos] of eastStands) {
    const stand = createFoodStand(lbl, col, acc, mats);
    stand.position.set(fcW / 2 - 1.85, 0.14, zPos);
    stand.rotation.y = -Math.PI / 2; // Facing West into courtyard
    group.add(stand);
  }

  const westStands = [
    ['ES PISANG IJO', 0x275943, '#4ade80', -8.8],
    ['DIMSUM BAR', 0x7b2c2c, '#f87171', -4.3],
    ['MARTABAK', 0x453b6e, '#a78bfa', 5.2],
    ['SEBLAK HOT', 0x92400e, '#fbbf24', 9.7],
  ];
  for (const [lbl, col, acc, zPos] of westStands) {
    const stand = createFoodStand(lbl, col, acc, mats);
    stand.position.set(-fcW / 2 + 1.85, 0.14, zPos);
    stand.rotation.y = Math.PI / 2; // Facing East into courtyard
    group.add(stand);
  }

  const southStands = [
    ['COTO MAKASSAR', 0x5b3a29, '#f59e0b', -5.4],
    ['JUS & SNACK', 0x1e5266, '#22d3ee', 4.4],
  ];
  for (const [lbl, col, acc, xPos] of southStands) {
    const stand = createFoodStand(lbl, col, acc, mats);
    stand.position.set(xPos, 0.14, fcL / 2 - 1.85);
    stand.rotation.y = Math.PI; // Facing North toward stage
    group.add(stand);
  }

  // Central Dining Tables & Chairs (2 neat columns leaving central walkway)
  const umbrellaPalette = [0xe07a5f, 0xf2cc8f, 0x3d8a7a, 0xe9c46a, null, null, 0xd95d39, 0x4ea8de];
  const tablePositions = [
    [-2.7, -6.0], [2.7, -6.0],
    [-2.7, -1.6], [2.7, -1.6],
    [-2.7, 2.8],  [2.7, 2.8],
    [-2.7, 7.2],  [2.7, 7.2],
  ];
  tablePositions.forEach(([tx, tz], idx) => {
    const tableSet = createDiningSet(umbrellaPalette[idx], mats);
    tableSet.position.set(tx, 0.17, tz);
    group.add(tableSet);
  });

  // Overhead Festoon String Lights criss-crossing the dining courtyard
  const poleCoords = [
    [-5.4, -8.5], [5.4, -8.5],
    [-5.4, 0.5],  [5.4, 0.5],
    [-5.4, 9.5],  [5.4, 9.5],
  ];
  const poleH = 4.2;
  for (const [px, pz] of poleCoords) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, poleH, 8), mats.darkMetal);
    pole.position.set(px, 0.14 + poleH / 2, pz);
    pole.castShadow = true;
    group.add(pole);
  }

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: 0xffc864,
    emissiveIntensity: 0.35,
  });
  bulbMat.userData.isFestoonBulb = true;

  const wirePairs = [
    [[-5.4, -8.5], [5.4, -8.5]],
    [[-5.4, 0.5], [5.4, 0.5]],
    [[-5.4, 9.5], [5.4, 9.5]],
    [[-5.4, -8.5], [5.4, 0.5]],
    [[5.4, -8.5], [-5.4, 0.5]],
    [[-5.4, 0.5], [5.4, 9.5]],
    [[5.4, 0.5], [-5.4, 9.5]],
  ];

  const wireMat = new THREE.LineBasicMaterial({ color: 0x1e293b });
  const bulbGeo = new THREE.SphereGeometry(0.085, 8, 8);

  for (const [p1, p2] of wirePairs) {
    const pts = [];
    const segs = 8;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = p1[0] + (p2[0] - p1[0]) * t;
      const z = p1[1] + (p2[1] - p1[1]) * t;
      const sag = Math.sin(t * Math.PI) * 0.45;
      const y = 0.14 + poleH - sag;
      pts.push(new THREE.Vector3(x, y, z));

      if (i > 0 && i < segs) {
        const bulb = new THREE.Mesh(bulbGeo, bulbMat);
        bulb.position.set(x, y - 0.08, z);
        group.add(bulb);
      }
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    group.add(new THREE.Line(lineGeo, wireMat));
  }

  // Single central overhead dining night light
  const diningLight = new THREE.PointLight(0xffcb77, 0, 26, 1.4);
  diningLight.position.set(0, 4.6, 0);
  diningLight.userData.isNightLight = true;
  diningLight.userData.nightIntensity = 3.4;
  group.add(diningLight);

  // Corner decorative planter boxes
  for (const [px, pz] of [[-8.2, -14.8], [8.2, -14.8], [-8.4, 15.2], [8.4, 15.2]]) {
    const planter = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 1.8), mats.concrete);
    planter.position.set(px, 0.39, pz);
    planter.castShadow = true;
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), mats.foliageLight);
    bush.position.set(px, 1.0, pz);
    bush.castShadow = true;
    group.add(planter, bush);
  }

  return group;
}
