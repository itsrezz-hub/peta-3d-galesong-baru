import * as THREE from 'three';

function createFestivalBannerTexture(title, subTitle, bgHex = '#111827', accentHex = '#f59e0b') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, bgHex);
  grad.addColorStop(0.5, '#3b0764');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Decorative concert light rays
  ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(60, 0);
  ctx.lineTo(180, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(340, 0);
  ctx.lineTo(460, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 112);

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 22px Segoe UI, sans-serif';
  ctx.fillText(subTitle, 256, 174);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Conical Food Tent (Tenda Kerucut / Sarnafil) facing +Z locally
 */
export function createConicalTent(accentColor, mats) {
  const group = new THREE.Group();
  const size = 2.95;
  const wallH = 2.25;
  const peakH = 1.65;

  const whiteCanvas = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72, side: THREE.DoubleSide });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.55 });

  // Corner steel posts
  for (const px of [-size / 2 + 0.08, size / 2 - 0.08]) {
    for (const pz of [-size / 2 + 0.08, size / 2 - 0.08]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, wallH, 8), mats.darkMetal);
      post.position.set(px, wallH / 2, pz);
      post.castShadow = true;
      group.add(post);
    }
  }

  // Conical 4-sided pyramid roof
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(size * 0.76, peakH, 4),
    whiteCanvas
  );
  roof.position.y = wallH + peakH / 2;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  // Colored valance trim strip around eaves
  const valance = new THREE.Mesh(
    new THREE.BoxGeometry(size + 0.1, 0.28, size + 0.1),
    accentMat
  );
  valance.position.y = wallH;
  valance.castShadow = true;
  group.add(valance);

  // Back & half-side fabric skirt
  const backCloth = new THREE.Mesh(new THREE.PlaneGeometry(size, wallH * 0.85), whiteCanvas);
  backCloth.position.set(0, wallH * 0.43, -size / 2 + 0.06);
  group.add(backCloth);

  // Food serving counter table inside tent
  const table = new THREE.Mesh(new THREE.BoxGeometry(size - 0.45, 0.82, 0.75), mats.teakWood);
  table.position.set(0, 0.41, size / 2 - 0.55);
  table.castShadow = true;
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(size - 0.4, 0.78, 0.78), accentMat);
  cloth.position.set(0, 0.39, size / 2 - 0.55);
  group.add(cloth, table);

  // Food display trays on counter
  for (const tx of [-0.65, 0, 0.65]) {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.35), mats.concrete);
    tray.position.set(tx, 0.88, size / 2 - 0.55);
    group.add(tray);
  }

  // Warm interior tent lamp
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffc864, emissiveIntensity: 0.4 })
  );
  bulb.position.set(0, wallH - 0.12, 0);
  bulb.material.userData.isFestoonBulb = true;
  group.add(bulb);

  return group;
}

/**
 * Large Concert-Scale Mainstage facing +Z locally
 */
export function createConcertMainstage(mats) {
  const group = new THREE.Group();
  const sw = 12.2;
  const sd = 6.2;
  const deckH = 1.25;
  const rigH = 5.4;

  // Heavy steel & timber stage deck
  const stageBase = new THREE.Mesh(
    new THREE.BoxGeometry(sw, deckH, sd),
    new THREE.MeshStandardMaterial({ color: 0x1e222a, roughness: 0.75 })
  );
  stageBase.position.y = deckH / 2;
  stageBase.castShadow = true;
  stageBase.receiveShadow = true;
  group.add(stageBase);

  const stageFloor = new THREE.Mesh(new THREE.BoxGeometry(sw - 0.3, 0.06, sd - 0.3), mats.darkWood);
  stageFloor.position.y = deckH + 0.03;
  stageFloor.receiveShadow = true;
  group.add(stageFloor);

  // Stage front LED skirt trim
  const skirtGlow = new THREE.Mesh(
    new THREE.BoxGeometry(sw - 0.4, 0.12, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.9 })
  );
  skirtGlow.position.set(0, deckH - 0.15, sd / 2 + 0.02);
  group.add(skirtGlow);

  // Side access stairs
  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 0.45), mats.darkMetal);
    step.position.set(sw / 2 + 0.7, 0.15 + i * 0.3, -1.5 + i * 0.45);
    step.castShadow = true;
    group.add(step);
  }

  // Concert Rigging Truss Towers (4 corners + PA wing arms)
  const trussMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.65 });
  for (const px of [-sw / 2 + 0.3, sw / 2 - 0.3]) {
    for (const pz of [-sd / 2 + 0.3, sd / 2 - 0.3]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(0.42, rigH, 0.42), trussMat);
      tower.position.set(px, deckH + rigH / 2, pz);
      tower.castShadow = true;
      group.add(tower);
    }
  }

  // Overhead Box Truss Grid & Concert Roof Canopy
  for (const pz of [-sd / 2 + 0.3, 0, sd / 2 - 0.3]) {
    const beamX = new THREE.Mesh(new THREE.BoxGeometry(sw + 2.6, 0.38, 0.38), trussMat);
    beamX.position.set(0, deckH + rigH - 0.2, pz);
    beamX.castShadow = true;
    group.add(beamX);
  }
  for (const px of [-sw / 2 + 0.3, sw / 2 - 0.3]) {
    const beamZ = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, sd), trussMat);
    beamZ.position.set(px, deckH + rigH - 0.2, 0);
    group.add(beamZ);
  }

  const roofMembrane = new THREE.Mesh(
    new THREE.BoxGeometry(sw + 0.6, 0.14, sd + 0.6),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 })
  );
  roofMembrane.position.set(0, deckH + rigH + 0.1, 0);
  roofMembrane.castShadow = true;
  group.add(roofMembrane);

  // Giant LED Videotron Backdrop ("TU GALESONG FEST")
  const screenTex = createFestivalBannerTexture('tu GALESONG FEST', 'KONSER & KULINER • BALLA LOMPOA');
  const ledScreen = new THREE.Mesh(
    new THREE.BoxGeometry(sw - 3.2, 3.6, 0.2),
    new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.72,
      roughness: 0.2,
    })
  );
  ledScreen.position.set(0, deckH + 2.3, -sd / 2 + 0.55);
  group.add(ledScreen);

  // Flown Line Array PA Speakers (left & right wing overhangs) + Ground Subwoofer Stacks
  for (const side of [-1, 1]) {
    const paX = side * (sw / 2 + 0.75);
    for (let s = 0; s < 4; s++) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.65), mats.darkMetal);
      box.position.set(paX, deckH + rigH - 0.9 - s * 0.46, sd / 2 - 0.35 + s * 0.06);
      box.rotation.x = 0.08 * s;
      box.castShadow = true;
      group.add(box);
    }

    // Ground subwoofers stacking on left & right front wings
    for (let b = 0; b < 2; b++) {
      const sub = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.9), mats.darkMetal);
      sub.position.set(side * (sw / 2 - 0.8), 0.38 + b * 0.78, sd / 2 + 0.45);
      sub.castShadow = true;
      group.add(sub);
    }
  }

  // Band Setup on Stage Deck
  const y0 = deckH + 0.06;
  // Drum Riser + Kit
  const riser = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.35, 2.2), mats.darkMetal);
  riser.position.set(0, y0 + 0.17, -0.9);
  group.add(riser);

  const kick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.48, 16),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 })
  );
  kick.rotation.x = Math.PI / 2;
  kick.position.set(0, y0 + 0.76, -0.75);
  group.add(kick);

  for (const cx of [-0.95, 0.95]) {
    const cym = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 12), mats.goldTrim);
    cym.position.set(cx, y0 + 1.45, -0.75);
    group.add(cym);
  }

  // Guitar & Bass Amp Stacks + Keyboards + Mic Stands + Monitors
  for (const ax of [-3.4, 3.4]) {
    const amp = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.55), mats.darkMetal);
    amp.position.set(ax, y0 + 0.67, -1.2);
    amp.castShadow = true;
    group.add(amp);
  }

  const kb = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.42), mats.whiteWall);
  kb.position.set(-2.2, y0 + 0.9, 0.3);
  const kbStand = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.85, 0.35), mats.darkMetal);
  kbStand.position.set(-2.2, y0 + 0.42, 0.3);
  group.add(kb, kbStand);

  for (const mx of [-1.4, 0, 1.4]) {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 1.5, 6), mats.darkMetal);
    stand.position.set(mx, y0 + 0.75, 1.65);
    const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.32, 0.44), mats.darkMetal);
    wedge.position.set(mx, y0 + 0.16, 2.35);
    wedge.rotation.x = -0.35;
    group.add(stand, wedge);
  }

  // Concert Moving-Head Beams & single shared Stage PointLight (optimized shader cost)
  const beamColors = [0xff2a85, 0x38bdf8, 0xfacc15, 0xa855f7];
  beamColors.forEach((col, idx) => {
    const bx = -3.9 + idx * 2.6;
    const head = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 0.3, 8),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.0 })
    );
    head.position.set(bx, deckH + rigH - 0.42, sd / 2 - 0.5);
    head.rotation.x = 0.65;
    group.add(head);

    const coneMat = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.04,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    coneMat.userData.isConcertBeam = true;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5.2, 8, 1, true), coneMat);
    cone.position.set(bx, deckH + rigH - 2.6, sd / 2 + 0.8);
    cone.rotation.x = -0.48;
    group.add(cone);
  });

  const stageLight = new THREE.PointLight(0xe879f9, 0, 28, 1.4);
  stageLight.position.set(0, deckH + 3.4, 1.2);
  stageLight.userData.isNightLight = true;
  stageLight.userData.isStageLight = true;
  stageLight.userData.nightIntensity = 4.2;
  group.add(stageLight);

  // Front Crowd Mojo Barricade along stage front
  for (let x = -sw / 2; x <= sw / 2; x += 1.5) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.05, 0.16), trussMat);
    bar.position.set(x, 0.52, sd / 2 + 1.85);
    bar.castShadow = true;
    group.add(bar);
  }

  return group;
}

/**
 * Elevated FOH (Front of House) Sound & Lighting Engineer Tower at the rear
 * Locally faces -Z toward the Mainstage.
 */
export function createFohTower(mats) {
  const group = new THREE.Group();
  const w = 4.6;
  const d = 3.4;
  const elevH = 2.65; // Elevated higher than the crowd!
  const canopyH = 2.5;

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.6 });

  // Steel Scaffolding Legs & Cross-Braces
  for (const px of [-w / 2 + 0.15, w / 2 - 0.15]) {
    for (const pz of [-d / 2 + 0.15, d / 2 - 0.15]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, elevH, 0.18), steelMat);
      leg.position.set(px, elevH / 2, pz);
      leg.castShadow = true;
      group.add(leg);
    }
  }

  // Lower equipment rack / power generator box underneath FOH deck
  const genRack = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.35, 1.4), mats.darkMetal);
  genRack.position.set(0, 0.68, 0.4);
  genRack.castShadow = true;
  group.add(genRack);

  // Elevated Operator Deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), mats.darkWood);
  deck.position.y = elevH;
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // Rear access stairs up to FOH platform (+Z side)
  for (let i = 0; i < 6; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 0.4), steelMat);
    step.position.set(w / 2 - 0.8, 0.22 + i * 0.42, d / 2 + 1.5 - i * 0.28);
    step.castShadow = true;
    group.add(step);
  }

  // Safety Railings around elevated deck
  const railH = 1.0;
  const frontRail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.08), steelMat);
  frontRail.position.set(0, elevH + railH, -d / 2 + 0.1);
  const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, d), steelMat);
  leftRail.position.set(-w / 2 + 0.1, elevH + railH, 0);
  const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, d), steelMat);
  rightRail.position.set(w / 2 - 0.1, elevH + railH, 0);
  group.add(frontRail, leftRail, rightRail);

  // Upper Canopy Roof on FOH Tower
  for (const px of [-w / 2 + 0.15, w / 2 - 0.15]) {
    for (const pz of [-d / 2 + 0.15, d / 2 - 0.15]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, canopyH, 0.12), steelMat);
      post.position.set(px, elevH + canopyH / 2, pz);
      group.add(post);
    }
  }
  const fohRoof = new THREE.Mesh(
    new THREE.ConeGeometry(3.2, 1.1, 4),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 })
  );
  fohRoof.position.y = elevH + canopyH + 0.55;
  fohRoof.rotation.y = Math.PI / 4;
  fohRoof.castShadow = true;
  group.add(fohRoof);

  // FOH Mixing Consoles on Elevated Deck (Audio Console + DMX Lighting Desk!)
  const y0 = elevH + 0.1;
  const deskTable = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.85, 0.95), mats.darkMetal);
  deskTable.position.set(0, y0 + 0.42, -0.75);
  group.add(deskTable);

  // Digital Audio Mixer with glowing fader bank & screens
  const audioConsole = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.18, 0.72), mats.concrete);
  audioConsole.position.set(-0.8, y0 + 0.9, -0.75);
  audioConsole.rotation.x = 0.22;
  const mixerLeds = new THREE.Mesh(
    new THREE.PlaneGeometry(1.25, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x22c55e, emissiveIntensity: 0.9 })
  );
  mixerLeds.rotation.x = -Math.PI / 2 + 0.22;
  mixerLeds.position.set(-0.8, y0 + 1.01, -0.75);
  group.add(audioConsole, mixerLeds);

  // DMX Lighting Desk + Dual Screens
  const lightDesk = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.16, 0.68), mats.darkMetal);
  lightDesk.position.set(0.85, y0 + 0.9, -0.75);
  lightDesk.rotation.x = 0.22;
  const lightScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.48, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.95 })
  );
  lightScreen.position.set(0.85, y0 + 1.25, -1.05);
  group.add(lightDesk, lightScreen);

  // Two Engineers (Sound & Lighting Technicians) standing behind consoles
  for (const [ex, shirtCol] of [[-0.8, 0x38bdf8], [0.85, 0xf59e0b]]) {
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.22, 0.72, 8),
      new THREE.MeshStandardMaterial({ color: shirtCol, roughness: 0.7 })
    );
    torso.position.set(ex, y0 + 1.05, 0.05);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), mats.peachWall);
    head.position.set(ex, y0 + 1.56, 0.05);
    group.add(torso, head);
  }

  // FOH Sign on back/front & Follow-Spotlights aiming at Stage
  const fohBanner = createFestivalBannerTexture('FOH AUDIO & LIGHTING', 'SOUND & DMX CONTROL', '#0f172a', '#38bdf8');
  const fohSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.55, 0.1),
    new THREE.MeshStandardMaterial({ map: fohBanner, emissiveMap: fohBanner, emissive: 0xffffff, emissiveIntensity: 0.45 })
  );
  fohSign.position.set(0, elevH + canopyH - 0.15, -d / 2 + 0.12);
  group.add(fohSign);

  return group;
}

/**
 * Complete "tu Galesong Fest" Event Area inside Balla Lompoa's Courtyard
 * Mainstage sits ALL THE WAY BACK on West (-X) facing East (+X) toward Jl. Poros
 * to maximize the open festival plaza & audience area!
 */
export function createGalesongFestArea(mats) {
  const group = new THREE.Group();

  // Festival Mainstage pushed all the way back to West (-X) facing East (+X)
  const stage = createConcertMainstage(mats);
  stage.position.set(-14.2, 0.05, 0);
  stage.rotation.y = Math.PI / 2;
  group.add(stage);

  // 10 Conical Food Tents (5 North + 5 South) framing the spacious concert plaza
  const northColors = [0xdc2626, 0xf59e0b, 0x059669, 0x2563eb, 0xe11d48];
  const southColors = [0xec4899, 0x0284c7, 0xd97706, 0x7c3aed, 0x16a34a];

  [-6.0, -1.6, 2.8, 7.2, 11.6].forEach((tx, idx) => {
    // North row facing South (+Z) into festival plaza
    const tentN = createConicalTent(northColors[idx], mats);
    tentN.position.set(tx, 0.05, -9.2);
    tentN.rotation.y = 0;
    group.add(tentN);

    // South row facing North (-Z) into festival plaza
    const tentS = createConicalTent(southColors[idx], mats);
    tentS.position.set(tx, 0.05, 8.6);
    tentS.rotation.y = Math.PI;
    group.add(tentS);
  });

  // Elevated FOH Sound & Lighting Engineer Tower at the far East rear (+X) facing West (-X) at Mainstage
  const foh = createFohTower(mats);
  foh.position.set(16.2, 0.05, 0);
  foh.rotation.y = -Math.PI / 2;
  group.add(foh);

  // Snake cable ramp connecting FOH tower to Mainstage
  const cableRamp = new THREE.Mesh(new THREE.BoxGeometry(25.0, 0.06, 0.32), mats.darkMetal);
  cableRamp.position.set(1.5, 0.08, 0);
  group.add(cableRamp);

  return group;
}

/**
 * Stadium Corner Floodlight Tower for Lapangan Galesong
 * Locally aims toward +Z (caller rotates to point at pitch center)
 */
export function createStadiumFloodlight(mats) {
  const group = new THREE.Group();
  const h = 15.5;
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.6 });

  const basePad = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.4, 1.4), mats.concrete);
  basePad.position.y = 0.2;
  group.add(basePad);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, h, 10), steelMat);
  pole.position.y = h / 2;
  pole.castShadow = true;
  group.add(pole);

  // Cross-bar frame at top
  const headFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.2, 0.28), steelMat);
  headFrame.position.set(0, h + 0.3, 0.25);
  headFrame.rotation.x = 0.48;
  group.add(headFrame);

  // 6 LED floodlight lamps
  for (let row = 0; row < 2; row++) {
    for (let col = -1; col <= 1; col++) {
      const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.42, 0.16),
        new THREE.MeshStandardMaterial({
          color: 0xf8fafc,
          emissive: 0xfff7ed,
          emissiveIntensity: 0.35,
        })
      );
      lamp.material.userData.isFloodLamp = true;
      lamp.position.set(col * 0.98, h + 0.05 + row * 0.52, 0.42 - row * 0.22);
      lamp.rotation.x = 0.48;
      group.add(lamp);
    }
  }

  // Lightweight pitch glow decal (avoids 4 heavy PointLights across the scene)
  const fieldGlow = new THREE.Mesh(
    new THREE.CircleGeometry(18, 16),
    new THREE.MeshBasicMaterial({
      color: 0xfff7e6,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    })
  );
  fieldGlow.rotation.x = -Math.PI / 2;
  fieldGlow.position.set(0, 0.25, 18);
  fieldGlow.material.userData.isFloodPool = true;
  group.add(fieldGlow);

  return group;
}
