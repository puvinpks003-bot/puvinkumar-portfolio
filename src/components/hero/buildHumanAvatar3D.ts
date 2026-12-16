import * as THREE from "three";

export interface LoftRing {
  y: number;
  cx?: number;
  cz?: number;
  rx: number;
  rz: number;
  flattenFront?: number;
  pinchBack?: number;
}

export interface HumanAvatarTextures {
  faceMap: THREE.CanvasTexture;
  denimMap: THREE.CanvasTexture;
  denimBump: THREE.CanvasTexture;
  jacketMap: THREE.CanvasTexture;
  jacketBump: THREE.CanvasTexture;
  hairMap: THREE.CanvasTexture;
  skinToneHex: string;
  dispose: () => void;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Generates an organic lofted closed 3D mesh across cross-section rings with smooth vertex normals.
 */
export function createLoftGeometry(
  rings: LoftRing[],
  radialSegs = 28,
  capBottom = true,
  capTop = true
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const ringCount = rings.length;
  const cols = radialSegs + 1;

  for (let r = 0; r < ringCount; r++) {
    const ring = rings[r];
    const cx = ring.cx ?? 0;
    const cz = ring.cz ?? 0;
    const v = r / Math.max(ringCount - 1, 1);

    for (let s = 0; s <= radialSegs; s++) {
      const u = s / radialSegs;
      const theta = u * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      let localZ = sinT * ring.rz;
      if (ring.flattenFront && sinT > 0) {
        localZ *= 1 - ring.flattenFront * Math.pow(sinT, 2);
      }
      if (ring.pinchBack && sinT < 0) {
        localZ *= 1 - ring.pinchBack * Math.pow(-sinT, 2);
      }

      positions.push(cx + cosT * ring.rx, ring.y, cz + localZ);
      uvs.push(u, v);
    }
  }

  for (let r = 0; r < ringCount - 1; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = r * cols + s;
      const b = a + 1;
      const c = (r + 1) * cols + s;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  if (capBottom && ringCount > 0) {
    const first = rings[0];
    const centerIdx = positions.length / 3;
    positions.push(first.cx ?? 0, first.y - 0.008, first.cz ?? 0);
    uvs.push(0.5, 0);
    for (let s = 0; s < radialSegs; s++) {
      indices.push(centerIdx, s + 1, s);
    }
  }

  if (capTop && ringCount > 0) {
    const last = rings[ringCount - 1];
    const centerIdx = positions.length / 3;
    positions.push(last.cx ?? 0, last.y + 0.008, last.cz ?? 0);
    uvs.push(0.5, 1);
    const base = (ringCount - 1) * cols;
    for (let s = 0; s < radialSegs; s++) {
      indices.push(centerIdx, base + s, base + s + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an open-front overshirt jacket shell wrapping outside the torso so the inner tee reads in 3D.
 */
export function createOpenJacketGeometry(
  rings: LoftRing[],
  halfGapRad = 0.36,
  radialSegs = 28
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const arcStart = Math.PI * 0.5 + halfGapRad;
  const arcSpan = Math.PI * 2 - halfGapRad * 2;
  const ringCount = rings.length;
  const cols = radialSegs + 1;

  // Outer shell + subtle inner thickness for realistic open lapel depth
  const layers = [1.0, 0.91];
  for (let l = 0; l < 2; l++) {
    const scale = layers[l];
    for (let r = 0; r < ringCount; r++) {
      const ring = rings[r];
      const cx = ring.cx ?? 0;
      const cz = ring.cz ?? 0;
      const v = r / Math.max(ringCount - 1, 1);

      for (let s = 0; s <= radialSegs; s++) {
        const u = s / radialSegs;
        const theta = arcStart + u * arcSpan;
        const rx = ring.rx * scale;
        const rz = ring.rz * scale;
        positions.push(cx + Math.cos(theta) * rx, ring.y, cz + Math.sin(theta) * rz);
        uvs.push(u, v);
      }
    }
  }

  const layerOffset = ringCount * cols;

  // Outer surface (facing out) & inner lining surface (facing in)
  for (let r = 0; r < ringCount - 1; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = r * cols + s;
      const b = a + 1;
      const c = (r + 1) * cols + s;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);

      const ia = layerOffset + a;
      const ib = layerOffset + b;
      const ic = layerOffset + c;
      const id = layerOffset + d;
      indices.push(ia, ib, ic, ib, id, ic);
    }
  }

  // Stitch left & right vertical front opening edges + bottom hem + top shoulder edge
  for (let r = 0; r < ringCount - 1; r++) {
    const oL0 = r * cols;
    const oL1 = (r + 1) * cols;
    const iL0 = layerOffset + oL0;
    const iL1 = layerOffset + oL1;
    indices.push(oL0, iL0, oL1, oL1, iL0, iL1);

    const oR0 = r * cols + radialSegs;
    const oR1 = (r + 1) * cols + radialSegs;
    const iR0 = layerOffset + oR0;
    const iR1 = layerOffset + oR1;
    indices.push(oR0, oR1, iR0, oR1, iR1, iR0);
  }

  for (let s = 0; s < radialSegs; s++) {
    const ob0 = s;
    const ob1 = s + 1;
    const ib0 = layerOffset + s;
    const ib1 = layerOffset + s + 1;
    indices.push(ob0, ob1, ib0, ob1, ib1, ib0);

    const topBase = (ringCount - 1) * cols;
    const ot0 = topBase + s;
    const ot1 = topBase + s + 1;
    const it0 = layerOffset + topBase + s;
    const it1 = layerOffset + topBase + s + 1;
    indices.push(ot0, it0, ot1, ot1, it0, it1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an organic tapered tube limb along a smooth 3D Catmull-Rom curve.
 */
export function createSculptedLimbGeometry(
  points: THREE.Vector3[],
  radii: number[],
  tubularSegs = 28,
  radialSegs = 20,
  capStart = true,
  capEnd = true
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const cols = radialSegs + 1;

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const pt = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    // Linearly interpolate radius profile
    const scaledIdx = t * (radii.length - 1);
    const i0 = Math.floor(scaledIdx);
    const i1 = Math.min(radii.length - 1, i0 + 1);
    const frac = scaledIdx - i0;
    const rad = THREE.MathUtils.lerp(radii[i0], radii[i1], frac);

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const vx = pt.x + (cosT * N.x + sinT * B.x) * rad;
      const vy = pt.y + (cosT * N.y + sinT * B.y) * rad;
      const vz = pt.z + (cosT * N.z + sinT * B.z) * rad;

      positions.push(vx, vy, vz);
      uvs.push(u, t);
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * cols + j;
      const b = a + 1;
      const c = (i + 1) * cols + j;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  if (capStart) {
    const startPt = curve.getPointAt(0);
    const tan = curve.getTangentAt(0);
    const centerIdx = positions.length / 3;
    positions.push(
      startPt.x - tan.x * 0.01,
      startPt.y - tan.y * 0.01,
      startPt.z - tan.z * 0.01
    );
    uvs.push(0.5, 0);
    for (let j = 0; j < radialSegs; j++) {
      indices.push(centerIdx, j + 1, j);
    }
  }

  if (capEnd) {
    const endPt = curve.getPointAt(1);
    const tan = curve.getTangentAt(1);
    const centerIdx = positions.length / 3;
    positions.push(
      endPt.x + tan.x * 0.012,
      endPt.y + tan.y * 0.012,
      endPt.z + tan.z * 0.012
    );
    uvs.push(0.5, 1);
    const base = tubularSegs * cols;
    for (let j = 0; j < radialSegs; j++) {
      indices.push(centerIdx, base + j, base + j + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a sculpted 3D anatomical human head mesh with craniofacial landmarks (brow, nose bridge, cheekbones, jaw)
 * and planar-feathered UVs aligned to the cropped portrait face texture.
 */
export function createSculptedHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 64, 56);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;

  const rx = 0.145;
  const ry = 0.192;
  const rz = 0.165;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Narrow temples and naturally taper jawline downward
    const templePinch = smoothstep(0.05, 0.72, y) * (1 - Math.abs(z)) * 0.08;
    const jawTaper = y < 0 ? smoothstep(0, -1, y) * 0.30 : 0;
    x *= 1 - templePinch - jawTaper;

    // Subtle brow ridge & zygomatic cheekbones on front hemisphere
    const frontMask = smoothstep(0.1, 0.85, z);
    const brow = Math.exp(-Math.pow((y - 0.22) / 0.14, 2)) * (1 - Math.pow(x / 0.7, 2)) * 0.055;
    const eyeSocket =
      Math.exp(-Math.pow((y - 0.08) / 0.12, 2)) *
      Math.exp(-Math.pow((Math.abs(x) - 0.28) / 0.18, 2)) *
      -0.045;

    // 3D sculpted nose bridge & tip protruding cleanly forward
    const noseBridge =
      Math.exp(-Math.pow(x / 0.13, 2)) *
      smoothstep(0.24, -0.05, y) *
      smoothstep(-0.34, -0.10, y) *
      0.16;

    // Subtle mouth & chin projection
    const chinProj = Math.exp(-Math.pow((y + 0.72) / 0.24, 2)) * Math.exp(-Math.pow(x / 0.35, 2)) * 0.07;
    const backSkull = z < -0.25 ? Math.exp(-Math.pow((y - 0.05) / 0.55, 2)) * 0.08 * smoothstep(-0.25, -0.85, z) : 0;

    z += frontMask * (brow + eyeSocket + noseBridge + chinProj) + backSkull;

    if (y < 0) y *= 1.03;

    pos.setXYZ(i, x * rx, y * ry, z * rz);

    // Map front-hemisphere vertices cleanly to cropped face portrait UV zone
    if (z > 0.02) {
      const u = clamp(0.5 + (x / 0.84) * 0.36, 0.06, 0.94);
      const v = clamp(0.14 + ((y - -0.94) / (0.68 - -0.94)) * 0.72, 0.06, 0.94);
      uv.setXY(i, u, v);
    } else {
      uv.setXY(i, 0.04, 0.04);
    }
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an organic multi-layered sculpted curly dark hair crown and back-of-head volume.
 */
export function createSculptedHairGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 56, 44);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Keep hair fitted naturally to crown, temples, and nape (no high beanie offset)
    const frontTempDip = Math.abs(x) > 0.48 ? smoothstep(0.48, 0.85, Math.abs(x)) * 0.16 : 0;
    const keepHair =
      y > 0.30 - frontTempDip ||
      (z < -0.08 && y > -0.58) ||
      (Math.abs(x) > 0.56 && y > -0.22 && z < 0.34);

    if (!keepHair) {
      x *= 0.62;
      z *= 0.62;
      y = Math.min(y, 0.20);
    } else {
      // Natural textured curly locks tapering smoothly at sides and nape
      const curlA = Math.sin(x * 18 + z * 13) * Math.cos(y * 16 - x * 10);
      const curlB = Math.sin(x * 28 - y * 22 + z * 21);
      const topLift = smoothstep(0.32, 0.95, y) * 0.11;
      const napeFade = z < -0.15 && y < -0.2 ? smoothstep(-0.58, -0.15, y) : 1;
      const disp =
        1.03 +
        (topLift + (curlA * 0.045 + curlB * 0.025) * smoothstep(-0.45, 0.55, y)) * napeFade;

      x *= disp * (Math.abs(x) > 0.65 && y < 0.25 ? 0.97 : 1.01);
      y *= disp * 1.01;
      z *= disp * (z > 0.2 && y > 0.4 ? 1.04 : 1.01);
    }

    pos.setXYZ(i, x * 0.146, y * 0.192 + 0.004, z * 0.166);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an anatomical sneaker mesh with rounded toe box, heel cup, padded collar, and white rubber outsole.
 */
export function createSneakerPartGeometry(isSole: boolean): THREE.BufferGeometry {
  if (isSole) {
    return createLoftGeometry(
      [
        { y: -0.028, cz: 0.04, rx: 0.058, rz: 0.156 },
        { y: -0.014, cz: 0.042, rx: 0.061, rz: 0.160 },
        { y: 0.0, cz: 0.04, rx: 0.059, rz: 0.156 },
      ],
      28,
      true,
      true
    );
  }

  return createLoftGeometry(
    [
      { y: -0.002, cz: 0.04, rx: 0.058, rz: 0.154 },
      { y: 0.024, cz: 0.032, rx: 0.057, rz: 0.146 },
      { y: 0.050, cz: 0.012, rx: 0.054, rz: 0.120 },
      { y: 0.078, cz: -0.020, rx: 0.049, rz: 0.082 },
      { y: 0.105, cz: -0.034, rx: 0.046, rz: 0.064 },
    ],
    28,
    true,
    true
  );
}

/**
 * Creates face texture blended seamlessly into sampled skin tone, plus realistic procedural fabric & hair maps.
 */
export function createHumanAvatarTextures(frontImg: HTMLImageElement): HumanAvatarTextures {
  // 1. Sample skin tone and crop/feather face oval into a clean 512x512 seamless skin texture
  const imgW = frontImg.naturalWidth || 832;
  const imgH = frontImg.naturalHeight || 1248;
  const tmpCanvas = document.createElement("canvas");
  tmpCanvas.width = imgW;
  tmpCanvas.height = imgH;
  const tmpCtx = tmpCanvas.getContext("2d", { willReadFrequently: true });

  let skinR = 198;
  let skinG = 142;
  let skinB = 109;

  if (tmpCtx) {
    tmpCtx.drawImage(frontImg, 0, 0, imgW, imgH);
    const cheekSample = tmpCtx.getImageData(
      Math.round(imgW * 0.455),
      Math.round(imgH * 0.146),
      18,
      14
    ).data;
    let sr = 0;
    let sg = 0;
    let sb = 0;
    const count = cheekSample.length / 4;
    for (let i = 0; i < cheekSample.length; i += 4) {
      sr += cheekSample[i];
      sg += cheekSample[i + 1];
      sb += cheekSample[i + 2];
    }
    if (count > 0) {
      // Slightly ground skin tone luminance so key lighting never washes out temples/neck
      skinR = Math.round((sr / count) * 0.84);
      skinG = Math.round((sg / count) * 0.82);
      skinB = Math.round((sb / count) * 0.80);
    }
  }

  const skinToneHex = `rgb(${skinR}, ${skinG}, ${skinB})`;

  const faceCanvas = document.createElement("canvas");
  faceCanvas.width = 512;
  faceCanvas.height = 512;
  const faceCtx = faceCanvas.getContext("2d");

  if (faceCtx) {
    faceCtx.fillStyle = skinToneHex;
    faceCtx.fillRect(0, 0, 512, 512);

    // Draw cropped portrait face with soft elliptical alpha radial mask into base skin color
    const patchCanvas = document.createElement("canvas");
    patchCanvas.width = 512;
    patchCanvas.height = 512;
    const patchCtx = patchCanvas.getContext("2d");
    if (patchCtx) {
      const sx = Math.round(imgW * (352 / 832));
      const sy = Math.round(imgH * (120 / 1248));
      const sw = Math.round(imgW * (110 / 832));
      const sh = Math.round(imgH * (118 / 1248));

      patchCtx.drawImage(frontImg, sx, sy, sw, sh, 66, 66, 380, 380);
      patchCtx.globalCompositeOperation = "destination-in";
      const grad = patchCtx.createRadialGradient(256, 256, 140, 256, 256, 188);
      grad.addColorStop(0, "rgba(0,0,0,1)");
      grad.addColorStop(0.78, "rgba(0,0,0,0.96)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      patchCtx.fillStyle = grad;
      patchCtx.fillRect(0, 0, 512, 512);

      faceCtx.drawImage(patchCanvas, 0, 0);
    }
  }

  const faceMap = new THREE.CanvasTexture(faceCanvas);
  faceMap.colorSpace = THREE.SRGBColorSpace;
  faceMap.needsUpdate = true;

  // 2. Indigo denim twill diffuse + bump
  const denimCanvas = document.createElement("canvas");
  denimCanvas.width = 512;
  denimCanvas.height = 512;
  const dCtx = denimCanvas.getContext("2d");
  const denimBumpCanvas = document.createElement("canvas");
  denimBumpCanvas.width = 512;
  denimBumpCanvas.height = 512;
  const dbCtx = denimBumpCanvas.getContext("2d");

  if (dCtx && dbCtx) {
    const grad = dCtx.createLinearGradient(0, 0, 512, 0);
    grad.addColorStop(0, "#183358");
    grad.addColorStop(0.25, "#24497a");
    grad.addColorStop(0.5, "#1b3a63");
    grad.addColorStop(0.75, "#234674");
    grad.addColorStop(1, "#183358");
    dCtx.fillStyle = grad;
    dCtx.fillRect(0, 0, 512, 512);

    dbCtx.fillStyle = "#808080";
    dbCtx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 6000; i++) {
      const x = (i * 73) % 512;
      const y = (i * 139) % 512;
      dCtx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.045)" : "rgba(8,14,28,0.06)";
      dCtx.fillRect(x, y, 2, 1);
      dbCtx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.16)";
      dbCtx.fillRect(x, y, 2, 2);
    }
  }

  const denimMap = new THREE.CanvasTexture(denimCanvas);
  denimMap.colorSpace = THREE.SRGBColorSpace;
  denimMap.wrapS = THREE.RepeatWrapping;
  denimMap.wrapT = THREE.RepeatWrapping;
  denimMap.repeat.set(2, 3);

  const denimBump = new THREE.CanvasTexture(denimBumpCanvas);
  denimBump.wrapS = THREE.RepeatWrapping;
  denimBump.wrapT = THREE.RepeatWrapping;
  denimBump.repeat.set(4, 6);

  // 3. Brushed slate-charcoal cotton overshirt diffuse + bump
  const jCanvas = document.createElement("canvas");
  jCanvas.width = 512;
  jCanvas.height = 512;
  const jCtx = jCanvas.getContext("2d");
  const jbCanvas = document.createElement("canvas");
  jbCanvas.width = 512;
  jbCanvas.height = 512;
  const jbCtx = jbCanvas.getContext("2d");

  if (jCtx && jbCtx) {
    jCtx.fillStyle = "#262b38";
    jCtx.fillRect(0, 0, 512, 512);
    jbCtx.fillStyle = "#808080";
    jbCtx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 7000; i++) {
      const x = (i * 97) % 512;
      const y = (i * 179) % 512;
      jCtx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.045)";
      jCtx.fillRect(x, y, 2, 2);
      jbCtx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.14)";
      jbCtx.fillRect(x, y, 2, 2);
    }
  }

  const jacketMap = new THREE.CanvasTexture(jCanvas);
  jacketMap.colorSpace = THREE.SRGBColorSpace;
  jacketMap.wrapS = THREE.RepeatWrapping;
  jacketMap.wrapT = THREE.RepeatWrapping;
  jacketMap.repeat.set(2, 2);

  const jacketBump = new THREE.CanvasTexture(jbCanvas);
  jacketBump.wrapS = THREE.RepeatWrapping;
  jacketBump.wrapT = THREE.RepeatWrapping;
  jacketBump.repeat.set(4, 4);

  // 4. Anisotropic dark curly hair strand texture
  const hCanvas = document.createElement("canvas");
  hCanvas.width = 256;
  hCanvas.height = 256;
  const hCtx = hCanvas.getContext("2d");
  if (hCtx) {
    hCtx.fillStyle = "#141317";
    hCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      const x = (i * 53) % 256;
      const y = (i * 101) % 256;
      hCtx.fillStyle = i % 3 === 0 ? "rgba(58,52,64,0.22)" : "rgba(4,4,6,0.35)";
      hCtx.fillRect(x, y, 1, 6);
    }
  }
  const hairMap = new THREE.CanvasTexture(hCanvas);
  hairMap.colorSpace = THREE.SRGBColorSpace;
  hairMap.wrapS = THREE.RepeatWrapping;
  hairMap.wrapT = THREE.RepeatWrapping;

  return {
    faceMap,
    denimMap,
    denimBump,
    jacketMap,
    jacketBump,
    hairMap,
    skinToneHex,
    dispose: () => {
      faceMap.dispose();
      denimMap.dispose();
      denimBump.dispose();
      jacketMap.dispose();
      jacketBump.dispose();
      hairMap.dispose();
    },
  };
}
