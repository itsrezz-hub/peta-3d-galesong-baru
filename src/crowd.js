import * as THREE from 'three';
import { uvToWorld, TILT_RAD } from './coords.js';

/**
 * Lightweight InstancedMesh crowd + vehicles so 100+ animated people run in only 3 draw calls!
 * Zero castShadow on moving figures keeps GPU shadow map caching intact (no FPS drop).
 */
export function createLivingWorld(scene) {
  const group = new THREE.Group();
  scene.add(group);

  const agents = [];

  // Helper: convert local point inside a rotated group to world (x, z)
  function localToWorld(origin, yaw, lx, lz) {
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    return {
      x: origin.x + lx * c + lz * s,
      z: origin.z - lx * s + lz * c,
    };
  }

  const shirtPalette = [
    0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0xec4899,
    0x8b5cf6, 0xf8fafc, 0x06b6d4, 0xf97316, 0x14b8a6,
  ];
  const skinTones = [0xd6a57c, 0xc68b59, 0xe0b592, 0xb6784e];

  const ballaOrigin = uvToWorld(0.392, 0.53);
  const festOrigin = localToWorld(ballaOrigin, TILT_RAD, 3.5, -14.5);
  const fieldOrigin = uvToWorld(0.570, 0.565);
  const fcOrigin = localToWorld(fieldOrigin, TILT_RAD, -44.3, -24.5);

  // 1) tu Galesong Fest — Band Members on Mainstage (facing East +X in fest local)
  const stageMembers = [
    { lx: -12.4, lz: 0.0, y: 1.32, color: 0xf43f5e },
    { lx: -13.1, lz: 2.3, y: 1.32, color: 0x38bdf8 },
    { lx: -13.6, lz: -2.2, y: 1.32, color: 0xfacc15 },
    { lx: -15.0, lz: 0.0, y: 1.15, color: 0xa855f7 },
  ];
  stageMembers.forEach((m, i) => {
    const w = localToWorld(festOrigin, TILT_RAD, m.lx, m.lz);
    agents.push({
      type: 'concert',
      x: w.x,
      y: m.y,
      z: w.z,
      yaw: TILT_RAD + Math.PI / 2,
      phase: i * 1.4,
      amp: 0.14,
      color: m.color,
      skin: skinTones[i % skinTones.length],
    });
  });

  // 2) tu Galesong Fest — Concert Audience (36 people swaying & facing Mainstage West -X)
  for (let i = 0; i < 36; i++) {
    const row = Math.floor(i / 6);
    const col = i % 6;
    const lx = -7.6 + row * 3.1 + ((i % 3) - 1) * 0.45;
    const lz = -5.6 + col * 2.15 + (((i * 7) % 5) - 2) * 0.25;
    const w = localToWorld(festOrigin, TILT_RAD, lx, lz);
    agents.push({
      type: 'concert',
      x: w.x,
      y: 0.05,
      z: w.z,
      yaw: TILT_RAD - Math.PI / 2 + (((i % 5) - 2) * 0.08),
      phase: i * 0.73,
      amp: 0.12 + (i % 3) * 0.04,
      color: shirtPalette[i % shirtPalette.length],
      skin: skinTones[i % skinTones.length],
    });
  }

  // 3) tu Galesong Fest — Vendors & Visitors near Conical Food Tents
  [-6.0, -1.6, 2.8, 7.2, 11.6].forEach((tx, idx) => {
    const wN = localToWorld(festOrigin, TILT_RAD, tx, -7.2);
    agents.push({
      type: 'idle',
      x: wN.x,
      y: 0.05,
      z: wN.z,
      yaw: TILT_RAD + Math.PI,
      phase: idx * 1.1,
      amp: 0.04,
      color: shirtPalette[(idx + 2) % shirtPalette.length],
      skin: skinTones[idx % skinTones.length],
    });
    const wS = localToWorld(festOrigin, TILT_RAD, tx, 6.6);
    agents.push({
      type: 'idle',
      x: wS.x,
      y: 0.05,
      z: wS.z,
      yaw: TILT_RAD,
      phase: idx * 1.5,
      amp: 0.04,
      color: shirtPalette[(idx + 5) % shirtPalette.length],
      skin: skinTones[(idx + 1) % skinTones.length],
    });
  });

  // 4) Foodcourt & Live Music — Musicians + Seated Diners + Stand Patrons
  for (let m = 0; m < 2; m++) {
    const wm = localToWorld(fcOrigin, TILT_RAD, -1.2 + m * 2.4, -13.1);
    agents.push({
      type: 'concert',
      x: wm.x,
      y: 0.7,
      z: wm.z,
      yaw: TILT_RAD,
      phase: m * 1.7,
      amp: 0.1,
      color: m === 0 ? 0xf43f5e : 0x38bdf8,
      skin: skinTones[m],
    });
  }

  // Seated diners at central Foodcourt tables (y = -0.18 slightly lower for seated look)
  const fcTables = [
    [-2.7, -6.0], [2.7, -6.0],
    [-2.7, -1.6], [2.7, -1.6],
    [-2.7, 2.8], [2.7, 2.8],
    [-2.7, 7.2], [2.7, 7.2],
  ];
  fcTables.forEach(([tx, tz], idx) => {
    for (const side of [-0.78, 0.78]) {
      const wd = localToWorld(fcOrigin, TILT_RAD, tx + (side > 0 ? 0.38 : -0.38), tz + side);
      agents.push({
        type: 'idle',
        x: wd.x,
        y: 0.02,
        z: wd.z,
        yaw: TILT_RAD + (side > 0 ? Math.PI : 0),
        phase: idx * 0.9 + side,
        amp: 0.03,
        color: shirtPalette[(idx + (side > 0 ? 3 : 0)) % shirtPalette.length],
        skin: skinTones[idx % skinTones.length],
      });
    }
  });

  // Patrons ordering at Foodcourt East & West stands
  for (let i = 0; i < 6; i++) {
    const isEast = i < 4;
    const lx = isEast ? 6.2 : -6.2;
    const lz = isEast ? -8 + i * 5.2 : -6 + (i - 4) * 10;
    const wp = localToWorld(fcOrigin, TILT_RAD, lx, lz);
    agents.push({
      type: 'idle',
      x: wp.x,
      y: 0.05,
      z: wp.z,
      yaw: TILT_RAD + (isEast ? -Math.PI / 2 : Math.PI / 2),
      phase: i * 1.3,
      amp: 0.05,
      color: shirtPalette[(i + 4) % shirtPalette.length],
      skin: skinTones[i % skinTones.length],
    });
  }

  // 5) Lapangan Galesong — 12 Football Players (Red vs Blue) running on pitch
  for (let p = 0; p < 12; p++) {
    const isRed = p < 6;
    const baseLx = -20 + ((p * 11) % 40);
    const baseLz = isRed ? -28 + (p % 3) * 14 : 6 + (p % 3) * 14;
    const w1 = localToWorld(fieldOrigin, TILT_RAD, baseLx - 5, baseLz - 7);
    const w2 = localToWorld(fieldOrigin, TILT_RAD, baseLx + 5, baseLz + 7);
    agents.push({
      type: 'walk',
      x1: w1.x,
      z1: w1.z,
      x2: w2.x,
      z2: w2.z,
      x: w1.x,
      z: w1.z,
      y: 0.22,
      speed: 0.28 + (p % 4) * 0.06,
      phase: p * 0.9,
      amp: 0.12,
      color: isRed ? 0xdc2626 : 0x2563eb,
      skin: skinTones[p % skinTones.length],
    });
  }

  // 6) Pedestrians along Jl. Poros Galesong Utara sidewalks & Balla Lompoa courtyard
  const roadStart = uvToWorld(0.566, -0.04);
  const roadEnd = uvToWorld(0.358, 1.04);
  const rdx = roadEnd.x - roadStart.x;
  const rdz = roadEnd.z - roadStart.z;
  const rLen = Math.hypot(rdx, rdz);
  const rux = rdx / rLen;
  const ruz = rdz / rLen;
  const rnx = -ruz;
  const rnz = rux;

  for (let w = 0; w < 10; w++) {
    const side = w % 2 === 0 ? -5.8 : 5.6;
    const startD = 25 + w * 26;
    const endD = startD + 22;
    agents.push({
      type: 'walk',
      x1: roadStart.x + rux * startD + rnx * side,
      z1: roadStart.z + ruz * startD + rnz * side,
      x2: roadStart.x + rux * endD + rnx * side,
      z2: roadStart.z + ruz * endD + rnz * side,
      x: 0,
      z: 0,
      y: 0.06,
      speed: 0.14 + (w % 3) * 0.03,
      phase: w * 1.2,
      amp: 0.07,
      color: shirtPalette[(w + 1) % shirtPalette.length],
      skin: skinTones[w % skinTones.length],
    });
  }

  // Balla Lompoa south courtyard & Monument visitors
  const strollCoords = [
    [ballaOrigin, 12, 12, 16, 22],
    [ballaOrigin, 4, 18, 13, 18],
    [fieldOrigin, -45, 25, -40, 36],
    [fieldOrigin, -40, 34, -46, 29],
  ];
  strollCoords.forEach(([orig, x1, z1, x2, z2], idx) => {
    const p1 = localToWorld(orig, TILT_RAD, x1, z1);
    const p2 = localToWorld(orig, TILT_RAD, x2, z2);
    agents.push({
      type: 'walk',
      x1: p1.x,
      z1: p1.z,
      x2: p2.x,
      z2: p2.z,
      x: p1.x,
      z: p1.z,
      y: 0.08,
      speed: 0.12,
      phase: idx * 1.5,
      amp: 0.06,
      color: shirtPalette[(idx + 3) % shirtPalette.length],
      skin: skinTones[idx % skinTones.length],
    });
  });

  // Build 3 InstancedMeshes for ALL agents (Torso, Head, Legs)
  const count = agents.length;
  const torsoGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.72, 6);
  const headGeo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
  const legsGeo = new THREE.BoxGeometry(0.3, 0.56, 0.22);

  const torsoMat = new THREE.MeshStandardMaterial({ roughness: 0.75 });
  const headMat = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const legsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });

  const torsosMesh = new THREE.InstancedMesh(torsoGeo, torsoMat, count);
  const headsMesh = new THREE.InstancedMesh(headGeo, headMat, count);
  const legsMesh = new THREE.InstancedMesh(legsGeo, legsMat, count);

  const tmpColor = new THREE.Color();
  agents.forEach((a, i) => {
    torsosMesh.setColorAt(i, tmpColor.setHex(a.color));
    headsMesh.setColorAt(i, tmpColor.setHex(a.skin));
  });
  torsosMesh.instanceColor.needsUpdate = true;
  headsMesh.instanceColor.needsUpdate = true;

  group.add(torsosMesh, headsMesh, legsMesh);

  // 7) Moving Vehicles driving smoothly along Jl. Poros Galesong Utara
  const roadYaw = Math.atan2(rdx, rdz);
  const vehicles = [
    { d: 35, dir: 1, lane: -1.8, speed: 9.5, color: 0xef4444 },
    { d: 145, dir: 1, lane: -1.8, speed: 11.0, color: 0xf8fafc },
    { d: 90, dir: -1, lane: 1.8, speed: 10.2, color: 0x38bdf8 },
    { d: 230, dir: -1, lane: 1.8, speed: 8.8, color: 0xfacc15 },
  ];
  const carMeshes = vehicles.map((v) => {
    const car = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.7, 3.7),
      new THREE.MeshStandardMaterial({ color: v.color, roughness: 0.35 })
    );
    body.position.y = 0.58;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.58, 1.9),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25 })
    );
    cabin.position.set(0, 1.2, -0.15);
    car.add(body, cabin);
    group.add(car);
    return { mesh: car, data: v };
  });

  const dummy = new THREE.Object3D();

  function update(dt, elapsedSec) {
    if (!group.visible) return;

    for (let i = 0; i < count; i++) {
      const a = agents[i];
      let bounce = 0;
      let yaw = a.yaw || 0;

      if (a.type === 'walk') {
        const t = (Math.sin(elapsedSec * a.speed + a.phase) + 1) * 0.5;
        const forward = Math.cos(elapsedSec * a.speed + a.phase) >= 0;
        a.x = a.x1 + (a.x2 - a.x1) * t;
        a.z = a.z1 + (a.z2 - a.z1) * t;
        const dx = a.x2 - a.x1;
        const dz = a.z2 - a.z1;
        yaw = Math.atan2(forward ? dx : -dx, forward ? dz : -dz);
        bounce = Math.abs(Math.sin(elapsedSec * 7.5 + a.phase)) * a.amp;
      } else {
        bounce = Math.max(0, Math.sin(elapsedSec * 5.2 + a.phase)) * a.amp;
      }

      // Legs
      dummy.position.set(a.x, a.y + 0.28, a.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      legsMesh.setMatrixAt(i, dummy.matrix);

      // Torso (bounces subtly)
      dummy.position.set(a.x, a.y + 0.9 + bounce, a.z);
      dummy.rotation.set(0, yaw, a.type === 'concert' ? Math.sin(elapsedSec * 3.5 + a.phase) * 0.08 : 0);
      dummy.updateMatrix();
      torsosMesh.setMatrixAt(i, dummy.matrix);

      // Head
      dummy.position.set(a.x, a.y + 1.44 + bounce, a.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      headsMesh.setMatrixAt(i, dummy.matrix);
    }

    legsMesh.instanceMatrix.needsUpdate = true;
    torsosMesh.instanceMatrix.needsUpdate = true;
    headsMesh.instanceMatrix.needsUpdate = true;

    // Move vehicles smoothly along Jl. Poros
    for (const v of carMeshes) {
      v.data.d += v.data.dir * v.data.speed * dt;
      if (v.data.d > rLen - 10) v.data.d = 10;
      if (v.data.d < 10) v.data.d = rLen - 10;
      const wx = roadStart.x + rux * v.data.d + rnx * v.data.lane;
      const wz = roadStart.z + ruz * v.data.d + rnz * v.data.lane;
      v.mesh.position.set(wx, 0.08, wz);
      v.mesh.rotation.y = roadYaw + (v.data.dir > 0 ? 0 : Math.PI);
    }
  }

  // Initial pose at t=0
  update(0, 0);

  return {
    group,
    count,
    setVisible(vis) {
      group.visible = vis;
    },
    update,
  };
}
