/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import * as THREE from 'three';

export function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createBenchSurfaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#E8E3F6';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle ceramic lab bench grid & calibrated ruler ticks
  ctx.strokeStyle = 'rgba(76, 29, 149, 0.09)';
  ctx.lineWidth = 1.5;
  const step = 64;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Subtle surface speckling for epoxy resin bench look
  for (let i = 0; i < 650; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
    const px = Math.abs(x) * 512;
    const py = Math.abs(y) * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(46, 16, 101, 0.04)' : 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(px, py, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

export function createScaleLabelTexture(lines: string[], accent = '#0891B2'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 120);

  ctx.fillStyle = '#67E8F9';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  lines.forEach((line, idx) => {
    ctx.fillStyle = idx === 0 ? '#A5F3FC' : '#FFFFFF';
    ctx.font = idx === 0 ? 'bold 18px sans-serif' : 'bold 30px monospace';
    ctx.fillText(line, 128, 42 + idx * 44);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBeakerScaleTexture(maxMl = 100): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(46, 16, 101, 0.72)';
  ctx.fillStyle = 'rgba(46, 16, 101, 0.85)';
  ctx.font = 'bold 16px monospace';

  for (let i = 1; i <= 4; i++) {
    const y = 220 - i * 42;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(95, y);
    ctx.lineTo(140, y);
    ctx.stroke();
    ctx.fillText(`${Math.round((maxMl / 4) * i)} мл`, 146, y + 5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeGlassMaterial(isSoftwareGl: boolean, tint = 0xeff6ff, opacity?: number): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: opacity ?? (isSoftwareGl ? 0.34 : 0.38),
    depthWrite: false,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    side: THREE.DoubleSide,
  });
}

export function buildGlassBeakerGroup(
  radius: number,
  height: number,
  isSoftwareGl: boolean,
  scaleTex?: THREE.CanvasTexture,
): {
  group: THREE.Group;
  liquidMesh: THREE.Mesh;
  liquidMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const glassMat = makeGlassMaterial(isSoftwareGl);

  // Outer cylindrical glass wall (Lathe profile with flared lip)
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(radius, 0),
    new THREE.Vector2(radius, height * 0.92),
    new THREE.Vector2(radius * 1.09, height),
    new THREE.Vector2(radius * 1.03, height),
    new THREE.Vector2(radius * 0.94, height * 0.91),
    new THREE.Vector2(radius * 0.94, 0.04),
    new THREE.Vector2(0.01, 0.04),
  ];
  const wallGeo = new THREE.LatheGeometry(pts, 28);
  const wallMesh = new THREE.Mesh(wallGeo, glassMat);
  wallMesh.renderOrder = 3;
  group.add(wallMesh);

  // Heavy circular rim collar for silhouette definition
  const rimGeo = new THREE.TorusGeometry(radius * 1.05, 0.025, 8, 28);
  const rimMesh = new THREE.Mesh(rimGeo, glassMat);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = height;
  rimMesh.renderOrder = 3;
  group.add(rimMesh);

  // Inner liquid column
  const liquidMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.18,
    metalness: 0.04,
    transparent: true,
    opacity: 0.78,
  });
  const liqGeo = new THREE.CylinderGeometry(radius * 0.9, radius * 0.9, 1, 24);
  liqGeo.translate(0, 0.5, 0);
  const liquidMesh = new THREE.Mesh(liqGeo, liquidMat);
  liquidMesh.position.y = 0.05;
  liquidMesh.scale.y = height * 0.55;
  liquidMesh.renderOrder = 1;
  group.add(liquidMesh);

  // Graduated measurement strip overlay
  if (scaleTex) {
    const labelGeo = new THREE.CylinderGeometry(
      radius * 1.01,
      radius * 1.01,
      height * 0.72,
      16,
      1,
      true,
      -0.65,
      1.3,
    );
    const labelMat = new THREE.MeshBasicMaterial({
      map: scaleTex,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = height * 0.45;
    labelMesh.renderOrder = 4;
    group.add(labelMesh);
  }

  return { group, liquidMesh, liquidMat };
}

export function buildAlcoholBurnerGroup(): {
  group: THREE.Group;
  flameGroup: THREE.Group;
} {
  const group = new THREE.Group();

  // Glass alcohol reservoir
  const baseGeo = new THREE.CylinderGeometry(0.42, 0.52, 0.48, 20);
  const baseMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.15,
    transparent: true,
    opacity: 0.75,
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = 0.24;
  group.add(baseMesh);

  // Brass neck & wick holder
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.28,
    metalness: 0.85,
  });
  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.14, 16), brassMat);
  neckMesh.position.y = 0.54;
  group.add(neckMesh);

  // Cotton wick
  const wickMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.04, 0.12, 10),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 }),
  );
  wickMesh.position.y = 0.65;
  group.add(wickMesh);

  // Dual-layer flame (outer orange/amber, inner blue-cyan core)
  const flameGroup = new THREE.Group();
  flameGroup.position.y = 0.72;
  const outerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.44, 14),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.85 }),
  );
  outerFlame.position.y = 0.22;
  flameGroup.add(outerFlame);

  const innerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.24, 12),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.95 }),
  );
  innerFlame.position.y = 0.14;
  flameGroup.add(innerFlame);

  flameGroup.visible = false;
  group.add(flameGroup);

  return { group, flameGroup };
}

export function buildTripodWithGauze(): THREE.Group {
  const tripod = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.45,
    metalness: 0.75,
  });

  // Top ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 10, 28), ironMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 1.28;
  tripod.add(ring);

  // 3 splayed legs grounded at y = 0
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 + 0.3;
    const topPos = new THREE.Vector3(Math.cos(angle) * 0.66, 1.26, Math.sin(angle) * 0.66);
    const botPos = new THREE.Vector3(Math.cos(angle) * 0.85, 0, Math.sin(angle) * 0.85);
    const len = topPos.distanceTo(botPos);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, len, 10), ironMat);
    leg.position.copy(topPos).add(botPos).multiplyScalar(0.5);
    leg.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      topPos.clone().sub(botPos).normalize(),
    );
    tripod.add(leg);
  }

  // Wire gauze pad
  const gauze = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.7, 0.03, 24),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75, metalness: 0.35 }),
  );
  gauze.position.y = 1.32;
  tripod.add(gauze);

  return tripod;
}

export function buildRetortStandAndFunnel(isSoftwareGl: boolean): {
  group: THREE.Group;
  funnelAssembly: THREE.Group;
  filterSandMesh: THREE.Mesh;
  flaskLiquidMesh: THREE.Mesh;
} {
  const group = new THREE.Group();

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.4,
    metalness: 0.7,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.25,
    metalness: 0.85,
  });

  // Heavy baseplate
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.09, 1.15), ironMat);
  base.position.set(0, 0.045, 0);
  group.add(base);

  // Vertical stainless rod
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.25, 14), steelMat);
  rod.position.set(-0.52, 1.65, -0.25);
  group.add(rod);

  // Receiving Erlenmeyer flask on baseplate
  const flaskGlassMat = makeGlassMaterial(isSoftwareGl);
  const flaskPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.54, 0),
    new THREE.Vector2(0.54, 0.22),
    new THREE.Vector2(0.2, 0.95),
    new THREE.Vector2(0.2, 1.32),
    new THREE.Vector2(0.25, 1.36),
    new THREE.Vector2(0.17, 1.36),
    new THREE.Vector2(0.17, 0.95),
    new THREE.Vector2(0.49, 0.22),
    new THREE.Vector2(0.01, 0.04),
  ];
  const flaskMesh = new THREE.Mesh(new THREE.LatheGeometry(flaskPts, 24), flaskGlassMat);
  flaskMesh.position.set(0.14, 0.09, 0.08);
  flaskMesh.renderOrder = 3;
  group.add(flaskMesh);

  // Filtrate inside Erlenmeyer
  const flaskLiquidMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.48, 0.56, 20),
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.8,
      roughness: 0.15,
    }),
  );
  flaskLiquidMesh.position.set(0.14, 0.4, 0.08);
  flaskLiquidMesh.visible = false;
  flaskLiquidMesh.renderOrder = 1;
  group.add(flaskLiquidMesh);

  // Clamp + Funnel + Filter Paper Group
  const funnelAssembly = new THREE.Group();
  funnelAssembly.position.set(0.14, 1.88, 0.08);

  // Clamp arm to vertical rod
  const clampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 10), steelMat);
  clampArm.rotation.z = Math.PI / 2;
  clampArm.rotation.y = 0.42;
  clampArm.position.set(-0.32, 0, -0.15);
  funnelAssembly.add(clampArm);

  const clampRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.026, 8, 24), ironMat);
  clampRing.rotation.x = Math.PI / 2;
  funnelAssembly.add(clampRing);

  // Conical glass funnel + stem
  const coneFunnel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.06, 0.62, 22, 1, true),
    flaskGlassMat,
  );
  coneFunnel.position.y = 0.22;
  coneFunnel.renderOrder = 3;
  funnelAssembly.add(coneFunnel);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.58, 12), flaskGlassMat);
  stem.position.y = -0.34;
  stem.renderOrder = 3;
  funnelAssembly.add(stem);

  // White filter paper cone inside funnel
  const filterPaper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.39, 0.04, 0.55, 22, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, side: THREE.DoubleSide }),
  );
  filterPaper.position.y = 0.25;
  filterPaper.renderOrder = 2;
  funnelAssembly.add(filterPaper);

  // Trapped brown SiO2 sand residue inside filter paper
  const filterSandMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.28, 18),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.92 }),
  );
  filterSandMesh.rotation.x = Math.PI;
  filterSandMesh.position.y = 0.17;
  filterSandMesh.visible = false;
  filterSandMesh.renderOrder = 2;
  funnelAssembly.add(filterSandMesh);

  group.add(funnelAssembly);

  return { group, funnelAssembly, filterSandMesh, flaskLiquidMesh };
}

export function buildBondBetweenPoints(
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  order: 1 | 2 | 3,
  bondMat: THREE.Material,
): THREE.Group {
  const grp = new THREE.Group();
  const dir = p2.clone().sub(p1);
  const len = dir.length();
  const mid = p1.clone().add(p2).multiplyScalar(0.5);
  const up = new THREE.Vector3(0, 1, 0);
  const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());

  // Perpendicular offset axis
  const ortho = new THREE.Vector3(0, 0, 1);
  if (Math.abs(dir.clone().normalize().dot(ortho)) > 0.9) {
    ortho.set(1, 0, 0);
  }
  const perp = new THREE.Vector3().crossVectors(dir, ortho).normalize();

  const offsets =
    order === 1 ? [0] : order === 2 ? [-0.085, 0.085] : [-0.11, 0, 0.11];
  const radius = order === 1 ? 0.075 : order === 2 ? 0.055 : 0.044;

  for (const off of offsets) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 14), bondMat);
    cyl.position.copy(mid).addScaledVector(perp, off);
    cyl.quaternion.copy(quat);
    grp.add(cyl);
  }

  return grp;
}
