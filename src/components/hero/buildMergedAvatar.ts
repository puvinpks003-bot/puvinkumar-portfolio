import * as THREE from "three";

export interface MergedAvatarAssets {
  geometry: THREE.BufferGeometry;
  frontTexture: THREE.CanvasTexture;
  backTexture: THREE.CanvasTexture;
}

const GRID_W = 160;
const GRID_H = 240;
const WORLD_W = 2.24;
const WORLD_H = 3.36;

function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

function drawImageToCanvas(
  img: HTMLImageElement,
  width: number,
  height: number,
  flipX = false,
  shiftX = 0,
  shiftY = 0
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.translate(shiftX, shiftY);
  if (flipX) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, 0, 0, width, height);
  ctx.restore();
  return canvas;
}

/**
 * Finds the horizontal/vertical pixel shift that best aligns mirrored back silhouette to front silhouette.
 */
function findBestBackAlignment(
  frontImg: HTMLImageElement,
  backImg: HTMLImageElement
): { shiftXFrac: number; shiftYFrac: number } {
  const sampleW = 104;
  const sampleH = 156;
  const frontData = drawImageToCanvas(frontImg, sampleW, sampleH)
    .getContext("2d", { willReadFrequently: true })
    ?.getImageData(0, 0, sampleW, sampleH).data;
  const backFlippedData = drawImageToCanvas(backImg, sampleW, sampleH, true)
    .getContext("2d", { willReadFrequently: true })
    ?.getImageData(0, 0, sampleW, sampleH).data;

  if (!frontData || !backFlippedData) {
    return { shiftXFrac: 0, shiftYFrac: 0 };
  }

  let bestDx = 0;
  let bestDy = 0;
  let bestIou = -1;

  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      let inter = 0;
      let union = 0;
      for (let y = 0; y < sampleH; y++) {
        const by = y - dy;
        for (let x = 0; x < sampleW; x++) {
          const fOpaque = frontData[(y * sampleW + x) * 4 + 3] >= 135;
          const bx = x - dx;
          const bOpaque =
            bx >= 0 && bx < sampleW && by >= 0 && by < sampleH
              ? backFlippedData[(by * sampleW + bx) * 4 + 3] >= 135
              : false;
          if (fOpaque && bOpaque) inter++;
          if (fOpaque || bOpaque) union++;
        }
      }
      const iou = union > 0 ? inter / union : 0;
      if (iou > bestIou) {
        bestIou = iou;
        bestDx = dx;
        bestDy = dy;
      }
    }
  }

  return {
    shiftXFrac: bestDx / sampleW,
    shiftYFrac: bestDy / sampleH,
  };
}

/**
 * Dilates interior RGB outward so the closed side rim and edges never show white halos.
 */
function createDilatedCanvasTexture(
  img: HTMLImageElement,
  flipX: boolean,
  shiftXFrac: number,
  shiftYFrac: number
): THREE.CanvasTexture {
  const w = img.naturalWidth || img.width || 832;
  const h = img.naturalHeight || img.height || 1248;
  const canvas = drawImageToCanvas(
    img,
    w,
    h,
    flipX,
    Math.round(shiftXFrac * w),
    Math.round(shiftYFrac * h)
  );
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  if (ctx) {
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const total = w * h;
    const dist = new Int16Array(total).fill(-1);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    for (let y = 3; y < h - 3; y++) {
      for (let x = 3; x < w - 3; x++) {
        const i = y * w + x;
        const r = data[i * 4];
        const g = data[i * 4 + 1];
        const b = data[i * 4 + 2];
        const isSoleWhite = y > h * 0.92 && Math.min(r, g, b) > 175;
        const deepOpaque =
          data[i * 4 + 3] >= 250 &&
          (isSoleWhite ||
            (data[(i - 3) * 4 + 3] >= 250 &&
              data[(i + 3) * 4 + 3] >= 250 &&
              data[(i - w * 3) * 4 + 3] >= 250 &&
              data[(i + w * 3) * 4 + 3] >= 250));
        if (deepOpaque) {
          dist[i] = 0;
          queue[tail++] = i;
        }
      }
    }

    const maxSteps = 28;
    const dx4 = [1, -1, 0, 0];
    const dy4 = [0, 0, 1, -1];

    while (head < tail) {
      const idx = queue[head++];
      const d = dist[idx];
      if (d >= maxSteps) continue;

      const x = idx % w;
      const y = (idx - x) / w;
      const r = data[idx * 4];
      const g = data[idx * 4 + 1];
      const b = data[idx * 4 + 2];

      for (let k = 0; k < 4; k++) {
        const nx = x + dx4[k];
        const ny = y + dy4[k];
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
        const nIdx = ny * w + nx;
        if (dist[nIdx] !== -1) continue;
        dist[nIdx] = d + 1;
        data[nIdx * 4] = r;
        data[nIdx * 4 + 1] = g;
        data[nIdx * 4 + 2] = b;
        queue[tail++] = nIdx;
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function cleanBinaryMask(solid: Uint8Array, w: number, h: number): Uint8Array {
  const cleaned = new Uint8Array(solid);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      let count = 0;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (ox === 0 && oy === 0) continue;
          if (solid[(y + oy) * w + (x + ox)]) count++;
        }
      }
      if (!solid[idx] && count >= 6) cleaned[idx] = 1;
      if (solid[idx] && count <= 1) cleaned[idx] = 0;
    }
  }
  return cleaned;
}

/**
 * Builds a sleek, watertight closed 3D silhouette mesh (subtle 0.052 bevel thickness)
 * so front and back render identically sharp to the portrait images while keeping zero gap at 90 deg.
 */
function createSleekWatertightGeometry(
  frontRgba: Uint8ClampedArray,
  backRgba: Uint8ClampedArray
): THREE.BufferGeometry {
  const gw = GRID_W;
  const gh = GRID_H;
  const vw = gw + 1;
  const vh = gh + 1;

  const rawSolid = new Uint8Array(gw * gh);
  for (let i = 0; i < gw * gh; i++) {
    if (frontRgba[i * 4 + 3] >= 145 || backRgba[i * 4 + 3] >= 145) {
      rawSolid[i] = 1;
    }
  }
  const solid = cleanBinaryMask(rawSolid, gw, gh);

  const isCellSolid = (cx: number, cy: number): boolean =>
    cx >= 0 && cx < gw && cy >= 0 && cy < gh && solid[cy * gw + cx] === 1;

  const vCount = vw * vh;
  const active = new Uint8Array(vCount);
  const boundary = new Uint8Array(vCount);

  for (let vy = 0; vy < vh; vy++) {
    for (let vx = 0; vx < vw; vx++) {
      let touch = 0;
      if (isCellSolid(vx - 1, vy - 1)) touch++;
      if (isCellSolid(vx, vy - 1)) touch++;
      if (isCellSolid(vx - 1, vy)) touch++;
      if (isCellSolid(vx, vy)) touch++;
      const vi = vy * vw + vx;
      if (touch > 0) active[vi] = 1;
      if (touch > 0 && touch < 4) boundary[vi] = 1;
    }
  }

  const vxPos = new Float32Array(vCount);
  const vyPos = new Float32Array(vCount);
  for (let vy = 0; vy < vh; vy++) {
    for (let vx = 0; vx < vw; vx++) {
      const vi = vy * vw + vx;
      vxPos[vi] = (vx / gw - 0.5) * WORLD_W;
      vyPos[vi] = (0.5 - vy / gh) * WORLD_H;
    }
  }

  // Distance field for gentle sleek chamfered depth (no body distortion!)
  const dist = new Float32Array(vCount);
  const INF = 1e6;
  for (let i = 0; i < vCount; i++) {
    dist[i] = active[i] && !boundary[i] ? INF : 0;
  }

  for (let vy = 1; vy < vh - 1; vy++) {
    for (let vx = 1; vx < vw - 1; vx++) {
      const vi = vy * vw + vx;
      if (dist[vi] === 0) continue;
      dist[vi] = Math.min(
        dist[vi],
        dist[vi - 1] + 1,
        dist[vi - vw] + 1,
        dist[vi - vw - 1] + 1.414,
        dist[vi - vw + 1] + 1.414
      );
    }
  }
  for (let vy = vh - 2; vy >= 1; vy--) {
    for (let vx = vw - 2; vx >= 1; vx--) {
      const vi = vy * vw + vx;
      if (dist[vi] === 0) continue;
      dist[vi] = Math.min(
        dist[vi],
        dist[vi + 1] + 1,
        dist[vi + vw] + 1,
        dist[vi + vw + 1] + 1.414,
        dist[vi + vw - 1] + 1.414
      );
    }
  }

  // Smooth 0.135 half-depth gives solid 3D presence at 45/90 deg while keeping front/back planar-true
  const zHeight = new Float32Array(vCount);
  const maxHalfDepth = 0.135;
  for (let i = 0; i < vCount; i++) {
    if (!active[i] || boundary[i]) continue;
    const u = clamp(dist[i] / 9.0, 0, 1);
    zHeight[i] = maxHalfDepth * Math.sqrt(Math.max(0, 2 * u - u * u));
  }

  const frontIdx = new Int32Array(vCount).fill(-1);
  const backIdx = new Int32Array(vCount).fill(-1);
  const positions: number[] = [];
  const uvs: number[] = [];
  const sides: number[] = [];

  const pushVertex = (x: number, y: number, z: number, u: number, v: number, side: number): number => {
    const idx = positions.length / 3;
    positions.push(x, y, z);
    uvs.push(u, v);
    sides.push(side);
    return idx;
  };

  for (let vy = 0; vy < vh; vy++) {
    const vCoord = 1 - vy / gh;
    for (let vx = 0; vx < vw; vx++) {
      const vi = vy * vw + vx;
      if (!active[vi]) continue;
      const uCoord = vx / gw;
      const x = vxPos[vi];
      const y = vyPos[vi];

      if (boundary[vi]) {
        const shared = pushVertex(x, y, 0, uCoord, vCoord, 0);
        frontIdx[vi] = shared;
        backIdx[vi] = shared;
      } else {
        const z = zHeight[vi];
        frontIdx[vi] = pushVertex(x, y, z, uCoord, vCoord, 1);
        backIdx[vi] = pushVertex(x, y, -z, uCoord, vCoord, -1);
      }
    }
  }

  const indices: number[] = [];
  for (let cy = 0; cy < gh; cy++) {
    for (let cx = 0; cx < gw; cx++) {
      if (!solid[cy * gw + cx]) continue;
      const v00 = cy * vw + cx;
      const v10 = v00 + 1;
      const v01 = v00 + vw;
      const v11 = v01 + 1;

      indices.push(frontIdx[v00], frontIdx[v01], frontIdx[v11], frontIdx[v00], frontIdx[v11], frontIdx[v10]);
      indices.push(backIdx[v00], backIdx[v11], backIdx[v01], backIdx[v00], backIdx[v10], backIdx[v11]);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute("aSide", new THREE.Float32BufferAttribute(sides, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function buildMergedAvatarAssets(
  frontImg: HTMLImageElement,
  backImg: HTMLImageElement
): MergedAvatarAssets {
  const { shiftXFrac, shiftYFrac } = findBestBackAlignment(frontImg, backImg);

  const frontTexture = createDilatedCanvasTexture(frontImg, false, 0, 0);
  const backTexture = createDilatedCanvasTexture(backImg, true, shiftXFrac, shiftYFrac);

  const frontGridData = drawImageToCanvas(frontImg, GRID_W, GRID_H)
    .getContext("2d", { willReadFrequently: true })
    ?.getImageData(0, 0, GRID_W, GRID_H).data;
  const backGridData = drawImageToCanvas(
    backImg,
    GRID_W,
    GRID_H,
    true,
    Math.round(shiftXFrac * GRID_W),
    Math.round(shiftYFrac * GRID_H)
  )
    .getContext("2d", { willReadFrequently: true })
    ?.getImageData(0, 0, GRID_W, GRID_H).data;

  const geometry =
    frontGridData && backGridData
      ? createSleekWatertightGeometry(frontGridData, backGridData)
      : new THREE.BoxGeometry(0.8, 2.8, 0.08);

  return { geometry, frontTexture, backTexture };
}
