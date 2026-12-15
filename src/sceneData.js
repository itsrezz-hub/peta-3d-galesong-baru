import * as THREE from 'three';
import { uvToWorld, TILT_RAD, worldToLatLon } from './coords.js';
import {
  createGroundTexture,
  createFootballPitchTexture,
  createAsphaltTexture,
  createCourtyardLawnTexture,
  createPavingTexture,
  createRoofTileTexture,
  createMetalRoofTexture,
  createSandPlazaTexture,
} from './textures.js';
import {
  createBallaLompoa,
  createLongPavilion,
  createAlfamart,
  createKantorDesa,
  createKomudCafe,
  createBengkel,
  createPolsekGalesong,
  createFencedEmptyYard,
  createSimpleBoundaryFence,
  createHouse,
  createSchoolBlock,
  createMonument,
  createGoalpost,
  createTropicalTree,
  createCoconutPalm,
  createStreetLamp,
  createVehicle,
} from './buildings.js';
import { createFoodcourtArea } from './foodcourt.js';
import { createGalesongFestArea, createStadiumFloodlight } from './festival.js';

function createRoadStrip(u1, v1, u2, v2, width, mat, yOffset = 0.04) {
  const p1 = uvToWorld(u1, v1);
  const p2 = uvToWorld(u2, v2);
  const dx = p2.x - p1.x;
  const dz = p2.z - p1.z;
  const len = Math.hypot(dx, dz);

  const holder = new THREE.Group();
  holder.position.set((p1.x + p2.x) / 2, yOffset, (p1.z + p2.z) / 2);
  holder.rotation.y = Math.atan2(dx, dz);

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, len), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  holder.add(mesh);
  return holder;
}

export function buildGalesongScene(scene) {
  const interactiveObjects = [];
  const landmarks = [];

  const groundTex = createGroundTexture();
  const pitchTex = createFootballPitchTexture();
  const asphaltTex = createAsphaltTexture(true);
  const sideRoadTex = createAsphaltTexture(false);
  const lawnTex = createCourtyardLawnTexture();
  const pavingTex = createPavingTexture();
  const terracottaTex = createRoofTileTexture('#a64d36');
  const darkTerracottaTex = createRoofTileTexture('#7f3c2c');
  const blueMetalTex = createMetalRoofTexture('#6d8ca6');
  const greyMetalTex = createMetalRoofTexture('#8b9094');
  const rustMetalTex = createMetalRoofTexture('#8c5b49');
  const sandTex = createSandPlazaTexture();

  const mats = {
    ground: new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.95 }),
    pitch: new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 0.88 }),
    asphalt: new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.82 }),
    sideRoad: new THREE.MeshStandardMaterial({ map: sideRoadTex, roughness: 0.86 }),
    lawn: new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 0.92 }),
    paving: new THREE.MeshStandardMaterial({ map: pavingTex, roughness: 0.85 }),
    sand: new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.94 }),
    terracottaRoof: new THREE.MeshStandardMaterial({ map: terracottaTex, roughness: 0.72 }),
    darkTerracottaRoof: new THREE.MeshStandardMaterial({ map: darkTerracottaTex, roughness: 0.75 }),
    blueMetalRoof: new THREE.MeshStandardMaterial({ map: blueMetalTex, roughness: 0.5, metalness: 0.25 }),
    greyMetalRoof: new THREE.MeshStandardMaterial({ map: greyMetalTex, roughness: 0.48, metalness: 0.3 }),
    rustMetalRoof: new THREE.MeshStandardMaterial({ map: rustMetalTex, roughness: 0.65, metalness: 0.2 }),
    teakWood: new THREE.MeshStandardMaterial({ color: 0x6f4328, roughness: 0.75 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x3f2617, roughness: 0.8 }),
    goldTrim: new THREE.MeshStandardMaterial({ color: 0xd4a448, roughness: 0.4, metalness: 0.35 }),
    stonePlinth: new THREE.MeshStandardMaterial({ color: 0x9b958b, roughness: 0.88 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0xb6b2aa, roughness: 0.86 }),
    creamWall: new THREE.MeshStandardMaterial({ color: 0xebe3d3, roughness: 0.85 }),
    whiteWall: new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.8 }),
    peachWall: new THREE.MeshStandardMaterial({ color: 0xe6cbb5, roughness: 0.85 }),
    sageWall: new THREE.MeshStandardMaterial({ color: 0xcfdad0, roughness: 0.85 }),
    warmWindow: new THREE.MeshStandardMaterial({
      color: 0x2f3b47,
      emissive: 0xffb85c,
      emissiveIntensity: 0.08,
      roughness: 0.25,
    }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x5c4b37, roughness: 0.4, metalness: 0.6 }),
    redBanner: new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.6 }),
    treeTrunk: new THREE.MeshStandardMaterial({ color: 0x5b4433, roughness: 0.92 }),
    foliageDark: new THREE.MeshStandardMaterial({ color: 0x38662c, roughness: 0.88 }),
    foliageLight: new THREE.MeshStandardMaterial({ color: 0x4f8439, roughness: 0.86 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x2c323a, roughness: 0.5, metalness: 0.5 }),
    lampBulb: new THREE.MeshStandardMaterial({
      color: 0xfff3d1,
      emissive: 0xffd27d,
      emissiveIntensity: 0.2,
    }),
    yellowTruck: new THREE.MeshStandardMaterial({ color: 0xe2b13c, roughness: 0.5 }),
  };

  function registerLandmark(
    id,
    name,
    category,
    description,
    group,
    focusOffset = { x: 24, y: 18, z: 24 },
    priority = 2
  ) {
    group.userData.poiId = id;
    group.traverse((child) => {
      if (child.isMesh) child.userData.poiId = id;
    });
    interactiveObjects.push(group);

    const worldPos = new THREE.Vector3();
    group.getWorldPosition(worldPos);
    const geo = worldToLatLon(worldPos.x, worldPos.z);

    landmarks.push({
      id,
      name,
      category,
      description,
      position: worldPos,
      lat: geo.lat,
      lon: geo.lon,
      focusOffset,
      priority,
    });
  }

  // 1. Base Ground Plane
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 380), mats.ground);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.name = 'ground';
  scene.add(ground);

  // 2. Road Network calibrated to Google Maps & Google Earth screenshots
  scene.add(createRoadStrip(0.566, -0.04, 0.358, 1.04, 8.2, mats.asphalt, 0.08));
  scene.add(createRoadStrip(0.566, -0.04, 0.358, 1.04, 11.2, mats.sand, 0.035));

  // Jl. Siddik (West) + Northern Field Avenue (East, cleanly NORTH of Atika Bakery & Lapangan)
  scene.add(createRoadStrip(0.12, 0.06, 0.506, 0.305, 5.6, mats.sideRoad, 0.072));
  scene.add(createRoadStrip(0.492, 0.288, 1.02, 0.615, 5.0, mats.sideRoad, 0.068));

  // Jl. Jempang (NE road)
  scene.add(createRoadStrip(0.57, -0.02, 1.02, 0.27, 5.0, mats.sideRoad, 0.068));

  // East Field Road
  scene.add(createRoadStrip(0.70, 0.37, 0.535, 1.02, 4.8, mats.sideRoad, 0.066));

  // South Field Road (between Lapangan & SMPN 2 Galsel)
  scene.add(createRoadStrip(0.422, 0.675, 0.88, 0.96, 4.8, mats.sideRoad, 0.066));

  // Jl. Abdul Gani & Jl. Johan
  scene.add(createRoadStrip(-0.04, 0.505, 0.402, 0.790, 5.6, mats.sideRoad, 0.072));
  scene.add(createRoadStrip(0.03, 0.80, 0.23, 1.02, 4.4, mats.sideRoad, 0.065));

  // Street lamps along the MAIN ROAD (Jl. Poros Galesong Utara) ONLY
  const roadStart = uvToWorld(0.566, -0.04);
  const roadEnd = uvToWorld(0.358, 1.04);
  const rdx = roadEnd.x - roadStart.x;
  const rdz = roadEnd.z - roadStart.z;
  const rLen = Math.hypot(rdx, rdz);
  const rux = rdx / rLen;
  const ruz = rdz / rLen;
  const rnx = -ruz; // Perpendicular normal East
  const rnz = rux;
  const roadYaw = Math.atan2(rdx, rdz);

  for (let d = 18; d < rLen - 18; d += 28) {
    const cx = roadStart.x + rux * d;
    const cz = roadStart.z + ruz * d;
    for (const side of [-1, 1]) {
      const lamp = createStreetLamp(mats);
      lamp.position.set(cx + rnx * side * 5.2, 0, cz + rnz * side * 5.2);
      // Point lamp arm inward over the main road
      lamp.rotation.y = roadYaw + (side > 0 ? -Math.PI / 2 : Math.PI / 2);
      scene.add(lamp);
    }
  }

  // Vehicles along Jl. Poros
  const truckPos = uvToWorld(0.495, 0.36);
  const truck = createVehicle(0xd8a836, true, mats);
  truck.position.set(truckPos.x - 1.5, 0.08, truckPos.z);
  truck.rotation.y = TILT_RAD + Math.PI;
  scene.add(truck);

  const car1Pos = uvToWorld(0.478, 0.43);
  const car1 = createVehicle(0x3a495c, false, mats);
  car1.position.set(car1Pos.x + 1.5, 0.08, car1Pos.z);
  car1.rotation.y = TILT_RAD;
  scene.add(car1);

  const car2Pos = uvToWorld(0.418, 0.72);
  const car2 = createVehicle(0xdedede, false, mats);
  car2.position.set(car2Pos.x - 1.4, 0.08, car2Pos.z);
  car2.rotation.y = TILT_RAD + Math.PI;
  scene.add(car2);

  // =========================================================================
  // 3. BALLA LOMPOA GALESONG COMPLEX (West of Jl. Poros)
  // =========================================================================
  const ballaCenter = uvToWorld(0.392, 0.53);
  const ballaCompound = new THREE.Group();
  ballaCompound.position.set(ballaCenter.x, 0, ballaCenter.z);
  ballaCompound.rotation.y = TILT_RAD;
  scene.add(ballaCompound);

  const yardW = 50;
  const yardD = 66;
  const courtyardLawn = new THREE.Mesh(new THREE.BoxGeometry(yardW, 0.08, yardD), mats.lawn);
  courtyardLawn.position.set(0, 0.04, 0);
  courtyardLawn.receiveShadow = true;
  ballaCompound.add(courtyardLawn);

  // Paved walkways from BOTH East Gates (Left/North gate & Right/South gate) — NO middle gate
  const gateNorthWalk = new THREE.Mesh(new THREE.BoxGeometry(11, 0.1, 3.8), mats.paving);
  gateNorthWalk.position.set(20.0, 0.06, -28.25);
  gateNorthWalk.receiveShadow = true;
  ballaCompound.add(gateNorthWalk);

  const gateSouthWalk = new THREE.Mesh(new THREE.BoxGeometry(17, 0.1, 4.0), mats.paving);
  gateSouthWalk.position.set(17.0, 0.06, 23.5);
  gateSouthWalk.receiveShadow = true;
  ballaCompound.add(gateSouthWalk);

  // Connecting front courtyard path from South Gate up to Balla Lompoa stairs
  const innerPath = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.1, 24.5), mats.paving);
  innerPath.position.set(10.5, 0.06, 13.2);
  innerPath.receiveShadow = true;
  ballaCompound.add(innerPath);

  const wallH = 1.45;
  const wallThick = 0.35;
  const nWall = new THREE.Mesh(new THREE.BoxGeometry(yardW, wallH, wallThick), mats.creamWall);
  nWall.position.set(0, wallH / 2, -yardD / 2);
  nWall.castShadow = true;
  const sWall = new THREE.Mesh(new THREE.BoxGeometry(yardW, wallH, wallThick), mats.creamWall);
  sWall.position.set(0, wallH / 2, yardD / 2);
  sWall.castShadow = true;
  const wWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, yardD), mats.creamWall);
  wWall.position.set(-yardW / 2, wallH / 2, 0);
  wWall.castShadow = true;

  // East wall along Jl. Poros with TWO gates (Left/North at z=-31..-25.5 & Right/South at z=+20..+27)
  const eWallTopCap = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, 2), mats.creamWall);
  eWallTopCap.position.set(yardW / 2, wallH / 2, -32.0);
  eWallTopCap.castShadow = true;

  const eWallMid = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, 45.5), mats.creamWall);
  eWallMid.position.set(yardW / 2, wallH / 2, -2.75);
  eWallMid.castShadow = true;

  const eWallBotCap = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, 6), mats.creamWall);
  eWallBotCap.position.set(yardW / 2, wallH / 2, 30.0);
  eWallBotCap.castShadow = true;

  for (const gz of [-31.0, -25.5, 20.0, 27.0]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.8, 0.9), mats.creamWall);
    pillar.position.set(yardW / 2, 1.4, gz);
    pillar.castShadow = true;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.7, 4), mats.terracottaRoof);
    cap.position.set(yardW / 2, 3.15, gz);
    cap.rotation.y = Math.PI / 4;
    ballaCompound.add(pillar, cap);
  }
  ballaCompound.add(nWall, sWall, wWall, eWallTopCap, eWallMid, eWallBotCap);

  const ballaHouse = createBallaLompoa(mats);
  ballaHouse.position.set(-6.5, 0, 3.0);
  ballaCompound.add(ballaHouse);
  registerLandmark(
    'balla-lompoa',
    'Balla Lompoa Galesong',
    'Situs Budaya / Rumah Adat',
    'Rumah adat bersejarah kediaman Karaeng Galesong di tepi barat Jl. Poros Galesong Utara dengan arsitektur panggung kayu ulin, dego-dego, ukiran ulu tedong, dan atap timpalaja.',
    ballaHouse,
    { x: 28, y: 20, z: 26 },
    1
  );

  // "tu Galesong Fest" Event Area in the open northeast courtyard of Balla Lompoa
  // Mainstage pushed all the way back to West (-X) near westWing, giving ~24m deep festival plaza!
  const festArea = createGalesongFestArea(mats);
  festArea.position.set(3.5, 0.04, -14.5);
  ballaCompound.add(festArea);
  registerLandmark(
    'tu-galesong-fest',
    'tu Galesong Fest',
    'Event & Konser Musik',
    'Area festival di halaman Balla Lompoa dengan mainstage skala konser (rigging truss, LED screen, line array PA, lighting beams), tenda kerucut kuliner kiri-kanan, dan menara FOH teknisi suara & lighting yang ditinggikan di bagian belakang.',
    festArea,
    { x: 24, y: 16, z: 24 },
    1
  );

  const westWing = createLongPavilion(46, 6.8, mats);
  westWing.position.set(-19.5, 0, 1.5);
  ballaCompound.add(westWing);

  const southAnnex = createHouse(
    { w: 12, d: 6.5, h: 3.0, roofH: 2.0, roofType: 'hip', roofMat: mats.terracottaRoof, wallMat: mats.creamWall, variant: 4 },
    mats
  );
  southAnnex.position.set(-6.5, 0, 16.5);
  ballaCompound.add(southAnnex);

  const yardPalms = [
    [2, 23], [9, 25], [16, 26],
    [22.5, -28], [22.5, 16],
  ];
  for (const [px, pz] of yardPalms) {
    const palm = createCoconutPalm(0.95, mats);
    palm.position.set(px, 0, pz);
    ballaCompound.add(palm);
  }
  for (let tx = -20; tx <= 18; tx += 7.5) {
    const t = createTropicalTree(1.05, Math.abs(tx), mats);
    t.position.set(tx, 0, -30.5);
    ballaCompound.add(t);
  }

  // Fenced Empty Yard between Toko Emas Zam Zam and Balla Lompoa North Wall (clear of both!)
  const fencedYard = createFencedEmptyYard(32.5, 14.5, mats);
  fencedYard.position.set(8.5, 0, -41.5);
  ballaCompound.add(fencedYard);
  registerLandmark(
    'halaman-kosong-berpagar',
    'Halaman Kosong Berpagar',
    'Lahan Terbuka',
    'Area halaman kosong berpagar di antara Toko Emas Zam Zam dan tembok utara kompleks Balla Lompoa Galesong.',
    fencedYard,
    { x: 24, y: 18, z: 22 },
    2
  );

  // Toko Emas Zam Zam Hj. Rhia — placed inside ballaCompound grid strictly between Polsek and Fenced Yard
  const tokoEmas = createHouse(
    {
      w: 10.5,
      d: 8.0,
      h: 3.3,
      roofH: 2.0,
      roofType: 'hip',
      roofMat: mats.rustMetalRoof,
      wallMat: mats.peachWall,
      variant: 1,
      signText: 'TOKO EMAS ZAM ZAM',
      signColor: '#78350f',
    },
    mats
  );
  tokoEmas.position.set(17.5, 0, -56.5);
  tokoEmas.rotation.y = Math.PI / 2; // Facing East onto Jl. Poros
  ballaCompound.add(tokoEmas);
  registerLandmark(
    'toko-emas',
    'Toko Emas Zam Zam Hj. Rhia',
    'Pertokoan',
    'Pertokoan di tepi barat Jl. Poros Galesong Utara, di antara Polsek Galesong dan halaman kosong berpagar.',
    tokoEmas,
    { x: 18, y: 14, z: 18 },
    2
  );

  // =========================================================================
  // 4. LAPANGAN GALESONG + FOODCOURT + SPACE KOSONG + MONUMEN + ATIKA + ANGKRINGAN
  // =========================================================================
  const fieldCenter = uvToWorld(0.570, 0.565);
  const fieldGroup = new THREE.Group();
  fieldGroup.position.set(fieldCenter.x, 0, fieldCenter.z);
  fieldGroup.rotation.y = TILT_RAD;
  scene.add(fieldGroup);

  const pitchW = 63;
  const pitchL = 98;

  // West apron strip kept cleanly east of Jl. Poros curb (never overlaps asphalt)
  const westApron = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.05, pitchL + 8), mats.sand);
  westApron.position.set(-pitchW / 2 - 11.0, 0.025, -4);
  westApron.receiveShadow = true;
  fieldGroup.add(westApron);

  const curb = new THREE.Mesh(new THREE.BoxGeometry(pitchW + 2.4, 0.12, pitchL + 2.4), mats.concrete);
  curb.position.y = 0.06;
  curb.receiveShadow = true;
  fieldGroup.add(curb);

  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(pitchW, pitchL), mats.pitch);
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.y = 0.22;
  pitch.receiveShadow = true;
  fieldGroup.add(pitch);

  const goalN = createGoalpost(mats);
  goalN.position.set(0, 0.22, -pitchL / 2 + 4.2);
  fieldGroup.add(goalN);

  const goalS = createGoalpost(mats);
  goalS.position.set(0, 0.22, pitchL / 2 - 4.2);
  goalS.rotation.y = Math.PI;
  fieldGroup.add(goalS);

  // 4 Stadium Floodlight Towers at EVERY corner of Lapangan Galesong
  const cornerCoords = [
    [-pitchW / 2 - 2.4, -pitchL / 2 - 2.4],
    [pitchW / 2 + 2.4, -pitchL / 2 - 2.4],
    [-pitchW / 2 - 2.4, pitchL / 2 + 2.4],
    [pitchW / 2 + 2.4, pitchL / 2 + 2.4],
  ];
  for (const [cx, cz] of cornerCoords) {
    const tower = createStadiumFloodlight(mats);
    tower.position.set(cx, 0, cz);
    tower.rotation.y = Math.atan2(-cx, -cz); // Aim directly at pitch center
    fieldGroup.add(tower);
  }

  for (let i = 0; i < 14; i++) {
    const tz = -pitchL / 2 + 4 + i * 7.0;
    const t = createTropicalTree(1.0 + (i % 3) * 0.16, i, mats);
    t.position.set(pitchW / 2 + 3.2, 0, tz);
    fieldGroup.add(t);
  }
  for (let i = 0; i < 7; i++) {
    const tx = -pitchW / 2 + 6 + i * 8.5;
    const t = createTropicalTree(0.9, i + 2, mats);
    t.position.set(tx, 0, -pitchL / 2 - 3.2);
    fieldGroup.add(t);
  }

  registerLandmark(
    'lapangan-galesong',
    'Lapangan Galesong',
    'Fasilitas Olahraga & Ruang Terbuka',
    'Lapangan sepak bola utama Desa Galesong Baru yang dikelilingi jalan lingkungan di sisi utara, timur, dan selatan, serta deretan pepohonan peneduh.',
    fieldGroup,
    { x: 48, y: 45, z: 58 },
    1
  );

  // FOODCOURT AREA (Yellow Polygon) — shifted cleanly east of Jl. Poros curb
  const foodcourt = createFoodcourtArea(mats);
  foodcourt.position.set(-44.3, 0.05, -24.5);
  fieldGroup.add(foodcourt);
  registerLandmark(
    'foodcourt',
    'Foodcourt & Live Music Galesong',
    'Area Kuliner & Hiburan',
    'Area foodcourt (5°19\'03.8"S 119°22\'01.6"E) dengan 12 stand kuliner berjejer di setiap pinggir, meja & kursi payung kafe di tengah dengan lampu gantung, serta panggung live music di sisi utara.',
    foodcourt,
    { x: -24, y: 18, z: 24 },
    1
  );

  // SPACE KOSONG (Grey Polygon) — narrowed & shifted east, with simple boundary fence
  const emptySpaceGroup = new THREE.Group();
  emptySpaceGroup.position.set(-43.5, 0.05, 5.0);
  const emptyBorder = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.05, 22.0), mats.concrete);
  emptyBorder.position.y = 0.025;
  emptyBorder.receiveShadow = true;
  const emptyPad = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.08, 21.6), mats.sand);
  emptyPad.position.y = 0.04;
  emptyPad.receiveShadow = true;
  const parkingFence = createSimpleBoundaryFence(16.6, 21.8, mats, { openWest: true, openNorth: true });
  parkingFence.position.y = 0.05;
  emptySpaceGroup.add(emptyBorder, emptyPad, parkingFence);
  fieldGroup.add(emptySpaceGroup);
  registerLandmark(
    'space-kosong',
    'Space Kosong (Area Parkir)',
    'Lahan Terbuka',
    'Area parkir foodcourt berpagar batas di selatan Foodcourt dan utara Monumen A. Hamzah Tuppu.',
    emptySpaceGroup,
    { x: -22, y: 16, z: 20 },
    2
  );

  // MONUMEN PATUNG A. HAMZAH TUPPU (shifted cleanly east of Jl. Poros curb, with simple boundary fence)
  const monument = createMonument(mats);
  monument.position.set(-42.2, 0.05, 31.5);
  const monumentFence = createSimpleBoundaryFence(16.2, 17.0, mats, { openWest: true, openNorth: false });
  monumentFence.position.set(-42.2, 0.05, 31.5);
  fieldGroup.add(monument, monumentFence);
  registerLandmark(
    'monumen-hamzah-tuppu',
    'Monumen Patung A. Hamzah Tuppu',
    'Monumen Sejarah',
    'Tugu penghormatan Kolonel Laut (Purn.) A. Hamzah Tuppu berpagar batas di sisi barat daya Lapangan Galesong.',
    monument,
    { x: 16, y: 12, z: 16 },
    1
  );
  for (const [dx, dz] of [[-5.8, -5], [5.8, 5], [-5.2, 5.8]]) {
    const tr = createTropicalTree(0.8, Math.abs(dx), mats);
    tr.position.set(-42.2 + dx, 0, 31.5 + dz);
    fieldGroup.add(tr);
  }

  // (Atika Bakery & Angkringan Dua Pohon areas cleared)
  // Untagged building across the street from Polsek Galesong, right behind/north of Foodcourt, facing Jl. Poros
  const northFoodcourtShop = createHouse(
    {
      w: 12.0,
      d: 8.5,
      h: 3.4,
      roofH: 2.1,
      roofType: 'hip',
      roofMat: mats.blueMetalRoof,
      wallMat: mats.whiteWall,
      hasAwning: true,
      variant: 4,
    },
    mats
  );
  northFoodcourtShop.position.set(-48.0, 0, -49.5);
  northFoodcourtShop.rotation.y = -Math.PI / 2; // Facing West toward Jl. Poros Galesong Utara
  fieldGroup.add(northFoodcourtShop);

  // =========================================================================
  // 5. SMPN 2 GALSEL (South of South Field Road, East of Jl. Poros)
  // =========================================================================
  const schoolCenter = uvToWorld(0.495, 0.805);
  const schoolGroup = new THREE.Group();
  schoolGroup.position.set(schoolCenter.x, 0, schoolCenter.z);
  schoolGroup.rotation.y = TILT_RAD;
  scene.add(schoolGroup);

  const schoolYard = new THREE.Mesh(new THREE.BoxGeometry(58, 0.08, 30), mats.concrete);
  schoolYard.position.y = 0.04;
  schoolYard.receiveShadow = true;
  schoolGroup.add(schoolYard);

  const wingMain = createSchoolBlock(42, 8.5, mats.blueMetalRoof, mats);
  wingMain.position.set(4, 0, -3);
  schoolGroup.add(wingMain);

  const wingSouth = createSchoolBlock(32, 8.0, mats.greyMetalRoof, mats);
  wingSouth.position.set(8, 0, 9.5);
  wingSouth.rotation.y = Math.PI;
  schoolGroup.add(wingSouth);

  const wingWest = createSchoolBlock(22, 8.0, mats.terracottaRoof, mats);
  wingWest.position.set(-22, 0, 2);
  wingWest.rotation.y = Math.PI / 2;
  schoolGroup.add(wingWest);

  registerLandmark(
    'smpn-2-galsel',
    'SMPN 2 Galsel',
    'Fasilitas Pendidikan',
    'Kompleks SMPN 2 Galesong Selatan di seberang selatan Lapangan Galesong dan timur Jl. Poros Galesong Utara.',
    schoolGroup,
    { x: 35, y: 26, z: 38 },
    1
  );

  // =========================================================================
  // 6. SMA NEGERI 1 GALESONG SELATAN (South of Jl. Siddik, NW of Balla Lompoa)
  // =========================================================================
  const smaCenter = uvToWorld(0.352, 0.285);
  const smaGroup = new THREE.Group();
  smaGroup.position.set(smaCenter.x, 0, smaCenter.z);
  smaGroup.rotation.y = -0.34;
  scene.add(smaGroup);

  const smaYard = new THREE.Mesh(new THREE.BoxGeometry(58, 0.08, 30), mats.concrete);
  smaYard.position.y = 0.04;
  smaYard.receiveShadow = true;
  smaGroup.add(smaYard);

  const smaWing1 = createSchoolBlock(40, 8.5, mats.blueMetalRoof, mats);
  smaWing1.position.set(-6, 0, -1);
  smaGroup.add(smaWing1);

  // Signature bright terracotta hipped principal/admin pavilion at NE corner near Jl. Poros
  const smaAdmin = createHouse(
    { w: 14, d: 11, h: 3.8, roofH: 2.6, roofType: 'hip', roofMat: mats.terracottaRoof, wallMat: mats.creamWall, variant: 4 },
    mats
  );
  smaAdmin.position.set(20, 0, -3);
  smaGroup.add(smaAdmin);

  const smaWing2 = createSchoolBlock(22, 8.0, mats.rustMetalRoof, mats);
  smaWing2.position.set(-14, 0, -11);
  smaWing2.rotation.y = Math.PI;
  smaGroup.add(smaWing2);

  registerLandmark(
    'sman-1-galsel',
    'SMA Negeri 1 Galesong Selatan',
    'Fasilitas Pendidikan',
    'Kompleks SMA Negeri 1 Galesong Selatan dengan bangunan utama beratap genteng oranye dan deretan ruang kelas atap biru di selatan Jl. Siddik.',
    smaGroup,
    { x: 38, y: 28, z: 36 },
    1
  );

  // =========================================================================
  // 7. BESPOKE LANDMARK BUILDINGS AROUND THE TOWN
  // =========================================================================
  // Polsek Galesong Selatan — fenced compound set back from Jl. Poros (gate on roadside, spacious parking yard, office behind)
  const polsek = createPolsekGalesong(mats);
  polsek.position.set(-21.2, 0, -54.8);
  polsek.rotation.y = TILT_RAD + Math.PI / 2; // Face East onto Jl. Poros
  scene.add(polsek);
  registerLandmark(
    'polsek-galesong',
    'Polsek Galesong Selatan',
    'Keamanan & Fasilitas Umum',
    'Kompleks Kepolisian Sektor (Polsek) Galesong berpagar di samping perempatan Jl. Siddik, dengan gerbang tepi jalan, halaman parkir luas motor & mobil patroli, serta gedung kantor di bagian belakang.',
    polsek,
    { x: 26, y: 18, z: 24 },
    1
  );

  // Alfamart Galesong (West of Jl. Poros, north of Jl. Siddik)
  const alfaPos = uvToWorld(0.492, 0.228);
  const alfamart = createAlfamart(mats);
  alfamart.position.set(alfaPos.x, 0, alfaPos.z);
  alfamart.rotation.y = TILT_RAD + Math.PI / 2; // Face East onto Jl. Poros
  scene.add(alfamart);
  registerLandmark(
    'alfamart',
    'Alfamart Galesong',
    'Minimarket',
    'Gerai Alfamart di tepi barat Jl. Poros Galesong Utara tepat di utara simpang Jl. Siddik.',
    alfamart,
    { x: 18, y: 12, z: 18 },
    2
  );

  // Kantor Desa Galesong Baru (NE civic building)
  const kadesPos = uvToWorld(0.618, 0.145);
  const kantorDesa = createKantorDesa(mats);
  kantorDesa.position.set(kadesPos.x, 0, kadesPos.z);
  kantorDesa.rotation.y = TILT_RAD - Math.PI / 2; // Face West toward Jl. Poros
  scene.add(kantorDesa);
  registerLandmark(
    'kantor-desa',
    'Kantor Desa Galesong Baru',
    'Pemerintahan',
    'Kantor pelayanan masyarakat Desa Galesong Baru dengan pendopo berpilar dan tiang bendera di kawasan timur laut.',
    kantorDesa,
    { x: -20, y: 15, z: 20 },
    2
  );

  // KOMUD Cafe & Resto (Corner of Jl. Abdul Gani & Jl. Poros)
  const komudPos = uvToWorld(0.382, 0.748);
  const komud = createKomudCafe(mats);
  komud.position.set(komudPos.x, 0, komudPos.z);
  komud.rotation.y = TILT_RAD + Math.PI / 2; // Face East onto Jl. Poros
  scene.add(komud);
  registerLandmark(
    'komud',
    'KOMUD Cafe & Resto',
    'Kuliner & Kafe',
    'Kafe modern dengan area teras pergola kayu di sudut Jl. Abdul Gani dan Jl. Poros Galesong Utara.',
    komud,
    { x: 18, y: 12, z: 18 },
    2
  );

  // Bengkel Galesong Putra Mandiri (East of Lapangan; Raja Tawon Racing Fams area cleared & left empty)
  const bengkel1Pos = uvToWorld(0.690, 0.475);
  const bengkel1 = createBengkel('PUTRA MANDIRI', '#38bdf8', mats);
  bengkel1.position.set(bengkel1Pos.x, 0, bengkel1Pos.z);
  bengkel1.rotation.y = TILT_RAD - Math.PI / 2;
  scene.add(bengkel1);
  registerLandmark(
    'bengkel-putra',
    'Bengkel Galesong Putra Mandiri',
    'Jasa Otomotif',
    'Bengkel di tepi jalan timur Lapangan Galesong.',
    bengkel1,
    { x: -18, y: 13, z: 18 },
    3
  );

  // =========================================================================
  // 8. VARIED NON-TEMPLATE NEIGHBORHOOD BUILDINGS & TAGGED SHOPS/FACILITIES
  // =========================================================================
  const buildingDefs = [
    // West of Jl. Poros north (Ruko north of Alfamart)
    { u: 0.488, v: 0.145, w: 12, d: 8.5, roof: 'greyMetalRoof', wall: 'creamWall', variant: 1 },
    { u: 0.515, v: 0.075, w: 13, d: 8.5, roof: 'terracottaRoof', wall: 'peachWall', variant: 0 },
    { u: 0.41, v: 0.14, w: 11, d: 8, roof: 'rustMetalRoof', wall: 'creamWall', variant: 3 },
    { u: 0.34, v: 0.11, w: 12, d: 8.5, roof: 'terracottaRoof', wall: 'whiteWall', variant: 4 },
    { u: 0.25, v: 0.09, w: 11, d: 8, roof: 'greyMetalRoof', wall: 'creamWall', variant: 2 },

    // North of Lapangan / NE (Kursus Sempoa ASMA, Apotik Winning Farma, Sop Ayam Inayah)
    { u: 0.562, v: 0.22, w: 11.5, d: 8.5, roof: 'darkTerracottaRoof', wall: 'creamWall', variant: 4, sign: 'KURSUS SEMPOA', signColor: '#0f766e', poi: ['kursus-sempoa', 'Kursus Sempoa ASMA Galesong', 'Pendidikan', 3] },
    { u: 0.658, v: 0.21, w: 12, d: 9, roof: 'greyMetalRoof', wall: 'whiteWall', variant: 1, sign: 'APOTIK WINNING', signColor: '#065f46', poi: ['apotik-winning', 'Apotik Winning Farma', 'Kesehatan', 3] },
    { u: 0.605, v: 0.26, w: 12, d: 8.5, roof: 'terracottaRoof', wall: 'peachWall', variant: 0 },
    { u: 0.725, v: 0.285, w: 14, d: 9.5, roof: 'terracottaRoof', wall: 'creamWall', variant: 4 },
    { u: 0.79, v: 0.21, w: 12.5, d: 9, roof: 'greyMetalRoof', wall: 'whiteWall', variant: 0, awning: true, poi: ['sop-inayah', 'Warung Sop Ayam Inayah', 'Kuliner', 3] },
    { u: 0.695, v: 0.145, w: 11, d: 8, roof: 'rustMetalRoof', wall: 'sageWall', variant: 2 },
    { u: 0.75, v: 0.11, w: 12, d: 8.5, roof: 'terracottaRoof', wall: 'creamWall', variant: 3 },
    { u: 0.87, v: 0.28, w: 13, d: 9, roof: 'terracottaRoof', wall: 'peachWall', variant: 0 },

    // South of Balla Lompoa (Warung Teh Dhaw)
    { u: 0.398, v: 0.675, w: 11, d: 8, roof: 'terracottaRoof', wall: 'peachWall', variant: 4, awning: true, sign: 'WARUNG TEH DHAW', signColor: '#9a3412', poi: ['teh-dhaw', 'Warung Makan Teh Dhaw', 'Kuliner', 2] },
    { u: 0.315, v: 0.675, w: 11, d: 8, roof: 'rustMetalRoof', wall: 'creamWall', variant: 2 },
    { u: 0.295, v: 0.59, w: 12, d: 8.5, roof: 'terracottaRoof', wall: 'peachWall', variant: 0 },

    // Jl. Abdul Gani West (PKBM Khoiru Ummah, Badan Gizi & Nils Hidroponik)
    { u: 0.215, v: 0.575, w: 14, d: 9, roof: 'blueMetalRoof', wall: 'whiteWall', variant: 4, sign: 'PKBM KHOIRU UMMAH', signColor: '#1d4ed8', poi: ['pkbm-khoiru', 'PKBM Khoiru Ummah', 'Pendidikan', 2] },
    { u: 0.145, v: 0.50, w: 12, d: 8.5, roof: 'terracottaRoof', wall: 'creamWall', variant: 0 },
    { u: 0.085, v: 0.66, w: 12, d: 9, roof: 'greyMetalRoof', wall: 'whiteWall', variant: 1, poi: ['badan-gizi', 'Badan Gizi & Nils Hidroponik', 'Fasilitas Umum', 3] },
    { u: 0.175, v: 0.695, w: 11, d: 8, roof: 'terracottaRoof', wall: 'creamWall', variant: 3 },
    { u: 0.26, v: 0.72, w: 12, d: 8.5, roof: 'rustMetalRoof', wall: 'peachWall', variant: 2 },

    // South of Jl. Abdul Gani (Hisana Fried Chicken, Warkop M, Yotta Galesong Kota)
    { u: 0.335, v: 0.865, w: 12, d: 8.5, roof: 'terracottaRoof', wall: 'peachWall', variant: 1, sign: 'HISANA CHICKEN', signColor: '#b91c1c', poi: ['hisana', 'Hisana Fried Chicken & Warkop', 'Kuliner', 3] },
    { u: 0.405, v: 0.915, w: 12, d: 8.5, roof: 'blueMetalRoof', wall: 'whiteWall', variant: 1, sign: 'YOTTA GALESONG', signColor: '#0369a1', poi: ['yotta', 'Yotta Galesong Kota', 'Kuliner & Minuman', 3] },
    { u: 0.255, v: 0.84, w: 12, d: 9, roof: 'greyMetalRoof', wall: 'whiteWall', variant: 0 },
    { u: 0.16, v: 0.86, w: 12, d: 8.5, roof: 'terracottaRoof', wall: 'creamWall', variant: 4 },
    { u: 0.31, v: 0.955, w: 12, d: 8, roof: 'rustMetalRoof', wall: 'sageWall', variant: 3 },
    { u: 0.12, v: 0.77, w: 11, d: 8, roof: 'darkTerracottaRoof', wall: 'creamWall', variant: 2 },

    // East neighborhood dense residential & BLK Al-Abrar
    { u: 0.675, v: 0.532, w: 12, d: 8.5, roof: 'terracottaRoof', wall: 'peachWall', variant: 0 },
    { u: 0.625, v: 0.685, w: 11, d: 8, roof: 'terracottaRoof', wall: 'creamWall', variant: 2 },
    { u: 0.745, v: 0.565, w: 13, d: 9, roof: 'greyMetalRoof', wall: 'whiteWall', variant: 4 },
    { u: 0.72, v: 0.66, w: 12, d: 8.5, roof: 'terracottaRoof', wall: 'peachWall', variant: 3 },
    { u: 0.67, v: 0.78, w: 12, d: 8.5, roof: 'darkTerracottaRoof', wall: 'creamWall', variant: 0 },
    { u: 0.61, v: 0.86, w: 13, d: 9, roof: 'terracottaRoof', wall: 'creamWall', variant: 4 },
    { u: 0.84, v: 0.568, w: 15, d: 10, roof: 'blueMetalRoof', wall: 'whiteWall', variant: 1, sign: 'BLK AL-ABRAR', signColor: '#1e40af', poi: ['blk-alabrar', 'BLK Komunitas Al-Abrar', 'Pendidikan', 3] },
    { u: 0.82, v: 0.405, w: 11, d: 8, roof: 'rustMetalRoof', wall: 'creamWall', variant: 2 },
    { u: 0.81, v: 0.68, w: 12, d: 8.5, roof: 'terracottaRoof', wall: 'peachWall', variant: 0 },
  ];

  buildingDefs.forEach((b, idx) => {
    const pos = uvToWorld(b.u, b.v);
    const house = createHouse(
      {
        w: b.w,
        d: b.d,
        h: 3.1 + (idx % 3) * 0.25,
        roofH: 1.9 + (idx % 2) * 0.35,
        roofType: b.roofType || (idx % 3 === 0 ? 'gable' : 'hip'),
        roofMat: mats[b.roof],
        wallMat: mats[b.wall],
        hasAwning: Boolean(b.awning),
        variant: b.variant !== undefined ? b.variant : idx % 5,
        signText: b.sign || null,
        signColor: b.signColor || '#1e293b',
      },
      mats
    );
    house.position.set(pos.x, 0, pos.z);
    house.rotation.y = TILT_RAD + (b.u < 0.48 ? Math.PI / 2 : -Math.PI / 2);
    scene.add(house);

    if (b.poi) {
      registerLandmark(
        b.poi[0],
        b.poi[1],
        b.poi[2],
        `Lokasi bangunan penting (${b.poi[2]}) di kawasan Desa Galesong Baru sesuai peta Google Maps.`,
        house,
        { x: 18, y: 14, z: 18 },
        b.poi[3] || 3
      );
    }
  });

  // Dense Tropical Tree Groves
  const treeClusters = [
    [0.24, 0.36], [0.28, 0.37], [0.31, 0.36], [0.35, 0.37], [0.39, 0.38],
    [0.22, 0.41], [0.26, 0.42], [0.30, 0.41], [0.24, 0.46], [0.28, 0.47],
    [0.21, 0.50], [0.26, 0.52], [0.30, 0.53], [0.18, 0.45], [0.15, 0.39],
    [0.06, 0.34], [0.10, 0.42], [0.05, 0.56], [0.12, 0.62], [0.21, 0.78],
    [0.77, 0.44], [0.81, 0.47], [0.76, 0.72], [0.74, 0.82], [0.89, 0.42],
    [0.91, 0.66], [0.85, 0.75], [0.68, 0.12],
  ];

  treeClusters.forEach(([u, v], idx) => {
    const p = uvToWorld(u, v);
    const tree = idx % 5 === 0 ? createCoconutPalm(1.1, mats) : createTropicalTree(0.95 + (idx % 3) * 0.22, idx, mats);
    tree.position.set(p.x, 0, p.z);
    scene.add(tree);
  });

  return { landmarks, interactiveObjects, mats };
}
