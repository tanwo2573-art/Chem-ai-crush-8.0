import * as THREE from 'three';

export interface NucleonTransform {
  x: number;
  y: number;
  z: number;
  isProton: boolean;
}

/**
 * Generates deterministic 3D Fibonacci-sphere packed positions for protons + neutrons
 * interleaved so protons and neutrons form a cohesive realistic atomic nucleus.
 */
export function generateNucleonLayout(protons: number, neutrons: number): NucleonTransform[] {
  const total = protons + neutrons;
  if (total === 0) return [];

  // Interleave protons and neutrons evenly across the cluster
  const sequence: boolean[] = [];
  let pLeft = protons;
  let nLeft = neutrons;
  for (let i = 0; i < total; i++) {
    const pickProton = pLeft > 0 && (nLeft === 0 || (i % 2 === 0 && pLeft >= nLeft) || pLeft / (pLeft + nLeft) > 0.5);
    if (pickProton) {
      sequence.push(true);
      pLeft--;
    } else {
      sequence.push(false);
      nLeft--;
    }
  }

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const result: NucleonTransform[] = [];

  if (total === 1) {
    return [{ x: 0, y: 0, z: 0, isProton: sequence[0] }];
  }

  for (let i = 0; i < total; i++) {
    const t = (i + 0.5) / total;
    const yNorm = 1 - 2 * t;
    const radialNorm = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
    const theta = goldenAngle * i;

    // Dense nuclear packing radius grows as cube root of nucleon count
    const shellRadius = 0.24 * Math.cbrt(i + 0.45);
    result.push({
      x: Math.cos(theta) * radialNorm * shellRadius,
      y: yNorm * shellRadius,
      z: Math.sin(theta) * radialNorm * shellRadius,
      isProton: sequence[i],
    });
  }

  return result;
}

/**
 * Creates a crisp procedural polar coordinate measurement plate texture (SRGBColorSpace).
 */
export function createPolarStageTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    // Alabaster-lavender base
    const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, size * 0.5);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.55, '#F5F2FC');
    grad.addColorStop(1, '#E6DFF8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Concentric calibration rings
    const radii = [110, 200, 290, 380, 465];
    radii.forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 4 ? 'rgba(76, 29, 149, 0.35)' : 'rgba(91, 33, 182, 0.16)';
      ctx.lineWidth = idx === 4 ? 3 : 1.5;
      if (idx % 2 === 1) {
        ctx.setLineDash([8, 8]);
      } else {
        ctx.setLineDash([]);
      }
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Radial angle lines (every 30 deg)
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * 70, cy + Math.sin(rad) * 70);
      ctx.lineTo(cx + Math.cos(rad) * 465, cy + Math.sin(rad) * 465);
      ctx.strokeStyle = deg % 90 === 0 ? 'rgba(8, 145, 178, 0.25)' : 'rgba(91, 33, 182, 0.1)';
      ctx.lineWidth = deg % 90 === 0 ? 2 : 1;
      ctx.stroke();
    }

    // Subtle degree ticks around outer ring
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const inner = deg % 15 === 0 ? 446 : 456;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner);
      ctx.lineTo(cx + Math.cos(rad) * 465, cy + Math.sin(rad) * 465);
      ctx.strokeStyle = 'rgba(76, 29, 149, 0.35)';
      ctx.lineWidth = deg % 15 === 0 ? 2 : 1;
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Creates a soft radial contact shadow texture for grounding the 3D atom above the pedestal.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    grad.addColorStop(0, 'rgba(46, 16, 101, 0.28)');
    grad.addColorStop(0.5, 'rgba(76, 29, 149, 0.10)');
    grad.addColorStop(1, 'rgba(76, 29, 149, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Creates a procedural p-orbital dumbbell lobe geometry using LatheGeometry.
 */
export function createOrbitalLobeGeometry(length = 2.1, width = 0.85): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = t * length;
    // Teardrop / p-orbital probability envelope: r = sin(pi * t) * t^0.55
    const r = Math.sin(Math.PI * t) * Math.pow(t, 0.5) * width;
    points.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  return new THREE.LatheGeometry(points, 24);
}
