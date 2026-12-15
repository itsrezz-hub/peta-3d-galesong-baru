import * as THREE from 'three';

function createCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function makeTexture(canvas, repeatX = 1, repeatY = 1, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 2;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGroundTexture() {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = '#4e6f3d';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 1 + Math.random() * 5;
    const shade = Math.random();
    ctx.fillStyle =
      shade < 0.33
        ? 'rgba(65, 97, 47, 0.25)'
        : shade < 0.66
          ? 'rgba(98, 122, 68, 0.22)'
          : 'rgba(130, 122, 86, 0.14)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return makeTexture(canvas, 14, 10);
}

export function createFootballPitchTexture() {
  const w = 512;
  const h = 704;
  const { canvas, ctx } = createCanvas(w, h);

  // Base field turf with mowed stripes
  const stripeCount = 16;
  const stripeH = h / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#558242' : '#4d773c';
    ctx.fillRect(0, i * stripeH, w, stripeH);
  }

  // Subtle natural sandy wear around center circle & goal boxes
  const patches = [
    { x: w * 0.5, y: h * 0.5, rx: 70, ry: 85, alpha: 0.26 },
    { x: w * 0.5, y: h * 0.14, rx: 55, ry: 35, alpha: 0.22 },
    { x: w * 0.5, y: h * 0.86, rx: 55, ry: 35, alpha: 0.22 },
    { x: w * 0.22, y: h * 0.35, rx: 70, ry: 110, alpha: 0.14 },
  ];
  for (const p of patches) {
    const grad = ctx.createRadialGradient(p.x, p.y, 5, p.x, p.y, Math.max(p.rx, p.ry));
    grad.addColorStop(0, `rgba(155, 142, 102, ${p.alpha})`);
    grad.addColorStop(1, 'rgba(155, 142, 102, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp white pitch lines
  const padX = 27;
  const padY = 32;
  const pitchW = w - padX * 2;
  const pitchH = h - padY * 2;

  ctx.strokeStyle = 'rgba(245, 248, 244, 0.88)';
  ctx.lineWidth = 3.5;

  // Outer boundary
  ctx.strokeRect(padX, padY, pitchW, pitchH);

  // Halfway line
  ctx.beginPath();
  ctx.moveTo(padX, h / 2);
  ctx.lineTo(w - padX, h / 2);
  ctx.stroke();

  // Center circle & spot
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 57, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(245, 248, 244, 0.9)';
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 4, 0, Math.PI * 2);
  ctx.fill();

  // Penalty boxes (North & South)
  const penW = pitchW * 0.56;
  const penH = pitchH * 0.165;
  const goalW = pitchW * 0.27;
  const goalH = pitchH * 0.06;

  // Top penalty + goal box
  ctx.strokeRect((w - penW) / 2, padY, penW, penH);
  ctx.strokeRect((w - goalW) / 2, padY, goalW, goalH);
  ctx.beginPath();
  ctx.arc(w / 2, padY + pitchH * 0.11, 45, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();

  // Bottom penalty + goal box
  ctx.strokeRect((w - penW) / 2, h - padY - penH, penW, penH);
  ctx.strokeRect((w - goalW) / 2, h - padY - goalH, goalW, goalH);
  ctx.beginPath();
  ctx.arc(w / 2, h - padY - pitchH * 0.11, 45, 1.22 * Math.PI, 1.78 * Math.PI);
  ctx.stroke();

  // Corner arcs
  const cr = 12;
  ctx.beginPath();
  ctx.arc(padX, padY, cr, 0, Math.PI / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w - padX, padY, cr, Math.PI / 2, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w - padX, h - padY, cr, Math.PI, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(padX, h - padY, cr, Math.PI * 1.5, Math.PI * 2);
  ctx.stroke();

  const tex = makeTexture(canvas, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createAsphaltTexture(hasCenterLine = true) {
  const { canvas, ctx } = createCanvas(256, 512);
  ctx.fillStyle = '#404347';
  ctx.fillRect(0, 0, 256, 512);

  for (let i = 0; i < 3500; i++) {
    const shade = 45 + Math.floor(Math.random() * 35);
    ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 5})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 512, 2, 2);
  }

  // Subtle edge curbs/shoulders
  ctx.fillStyle = 'rgba(210, 205, 192, 0.35)';
  ctx.fillRect(4, 0, 5, 512);
  ctx.fillRect(247, 0, 5, 512);

  if (hasCenterLine) {
    ctx.fillStyle = 'rgba(242, 240, 228, 0.85)';
    for (let y = 16; y < 512; y += 64) {
      ctx.fillRect(125, y, 6, 34);
    }
  }

  return makeTexture(canvas, 1, 8);
}

export function createCourtyardLawnTexture() {
  const { canvas, ctx } = createCanvas(512, 512);
  ctx.fillStyle = '#5c8a47';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3200; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(116, 158, 86, 0.25)' : 'rgba(62, 102, 46, 0.25)';
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  return makeTexture(canvas, 4, 4);
}

export function createPavingTexture() {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = '#b9b2a4';
  ctx.fillRect(0, 0, 256, 256);

  const step = 32;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const offset = (y / step) % 2 === 0 ? 0 : step / 2;
      const v = 172 + Math.floor(Math.random() * 20);
      ctx.fillStyle = `rgb(${v}, ${v - 5}, ${v - 12})`;
      ctx.fillRect((x + offset) % 256, y, step - 2, step - 2);
    }
  }
  return makeTexture(canvas, 6, 6);
}

export function createRoofTileTexture(baseHex = '#a85239') {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let x = 0; x < 256; x += 24) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(x, 0, 6, 256);
  }
  return makeTexture(canvas, 3, 3);
}

export function createMetalRoofTexture(baseHex = '#7c90a0') {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 12) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(x, 0, 4, 256);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(x + 6, 0, 3, 256);
  }
  return makeTexture(canvas, 4, 2);
}

export function createSandPlazaTexture() {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = '#9e9278';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3000; i++) {
    const shade = 128 + Math.floor(Math.random() * 48);
    ctx.fillStyle = `rgba(${shade}, ${shade - 10}, ${shade - 26}, 0.32)`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  return makeTexture(canvas, 4, 6);
}
