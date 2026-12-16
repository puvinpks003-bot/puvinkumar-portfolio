import * as THREE from "three";

export interface MergedAvatarAssets {
  geometry: THREE.BufferGeometry;
  frontTexture: THREE.CanvasTexture;
  backTexture: THREE.CanvasTexture;
}

const GRID_W = 160;
const GRID_H = 240;
const WORLD_W = 2.28;
const WORLD_H = 3.42;

function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Computes natural front-to-back anatomical half-depth (world units) along normalized body height (0=top, 1=bottom).
 */
function getAnatomicalHalfDepth(yNorm: number): number {
  const head = 0.19;
  const neck = 0.125;
  const torso = 0.24;
  const hips = 0.20;
  const legs = 0.15;
  const shoes = 0.205;

  if (yNorm < 0.19) return head;
  if (yNorm < 0.23) return THREE.MathUtils.lerp(head, neck, smoothstep(0.19, 0.23, yNorm));
  if (yNorm < 0.29) return THREE.MathUtils.lerp(neck, torso, smoothstep(0.23, 0.29, yNorm));
  if (yNorm < 0.50) return torso;
  if (yNorm < 0.60) return THREE.MathUtils.lerp(torso, hips, smoothstep(0.50, 0.60, yNorm));
  if (yNorm < 0.70) return THREE.MathUtils.lerp(hips, legs, smoothstep(0.60, 0.70, yNorm));
  if (yNorm < 0.89) return legs;
  return THREE.MathUtils.lerp(legs, shoes, smoothstep(0.89, 0.94, yNorm));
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
 * Finds the horizontal/vertical pixel shift (normalized 0..1) that best aligns the mirrored back silhouette to the front silhouette.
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
 * Dilates RGB from opaque body pixels outward into transparent regions (keeping A intact)
 * so seams and differing front/back boundaries never sample black/white halo colors.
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
    const dist = new Int16Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const i = y * w + x;
        // Require solid neighbors slightly inward above sneaker soles so 1-2px white JPEG halo is replaced cleanly
        const deepOpaque =
          data[i * 4 + 3] >= 245 &&
          (y > h * 0.9 ||
            (data[(i - 2) * 4 + 3] >= 245 &&
              data[(i + 2) * 4 + 3] >= 245 &&
              data[(i - w * 2) * 4 + 3] >= 245 &&
              data[(i + w * 2) * 4 + 3] >= 245));
        if (deepOpaque) {
          dist[i] = 0;
          queue[tail++] = i;
        } else {
          dist[i] = -1;
        }
      }
    }
    for (let x = 0; x < w; x++) {
      dist[x] = -1;
      dist[(h - 1) * w + x] = -1;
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

/**
 * Cleans up small detached ground shadow specks and single-pixel gaps on the binary silhouette grid.
 */
function cleanBinaryMask(solid: Uint8Array, w: number, h: number): Uint8Array {
  const cleaned = new Uint8Array(solid);

  // Fill 1-cell pinholes and prune 1-cell spikes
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

  // Keep connected components >= 20 cells to drop detached floor shadows
  const visited = new Uint8Array(w * h);
  const compQueue = new Int32Array(w * h);
  const dx4 = [1, -1, 0, 0];
  const dy4 = [0, 0, 1, -1];

  for (let i = 0; i < w * h; i++) {
    if (!cleaned[i] || visited[i]) continue;
    let qHead = 0;
    let qTail = 0;
    compQueue[qTail++] = i;
    visited[i] = 1;

    while (qHead < qTail) {
      const cur = compQueue[qHead++];
      const x = cur % w;
      const y = (cur - x) / w;
      for (let k = 0; k < 4; k++) {
        const nx = x + dx4[k];
        const ny = y + dy4[k];
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
        const nIdx = ny * w + nx;
        if (!cleaned[nIdx] || visited[nIdx]) continue;
        visited[nIdx] = 1;
        compQueue[qTail++] = nIdx;
      }
    }

    if (qTail < 20) {
      for (let j = 0; j < qTail; j++) {
        cleaned[compQueue[j]] = 0;
      }
    }
  }

  return cleaned;
}

/**
 * Builds one watertight closed 3D manifold mesh by merging front and back silhouettes along a shared z=0 perimeter.
 */
function createWatertightBodyGeometry(
  frontRgba: Uint8ClampedArray,
  backRgba: Uint8ClampedArray
): THREE.BufferGeometry {
  const gw = GRID_W;
  const gh = GRID_H;
  const vw = gw + 1;
  const vh = gh + 1;
  const cellW = WORLD_W / gw;
  const cellH = WORLD_H / gh;

  const rawSolid = new Uint8Array(gw * gh);
  for (let i = 0; i < gw * gh; i++) {
    const aF = frontRgba[i * 4 + 3];
    const aB = backRgba[i * 4 + 3];
    if (aF >= 135 || aB >= 135) rawSolid[i] = 1;
  }
  const solid = cleanBinaryMask(rawSolid, gw, gh);

  const isCellSolid = (cx: number, cy: number): boolean =>
    cx >= 0 && cx < gw && cy >= 0 && cy < gh && solid[cy * gw + cx] === 1;

  // Vertex classification on (gw+1) x (gh+1) lattice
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

  // Initial world (x, y) coordinates and gentle boundary smoothing to avoid staircase rims
  const vxPos = new Float32Array(vCount);
  const vyPos = new Float32Array(vCount);
  for (let vy = 0; vy < vh; vy++) {
    for (let vx = 0; vx < vw; vx++) {
      const vi = vy * vw + vx;
      vxPos[vi] = (vx / gw - 0.5) * WORLD_W;
      vyPos[vi] = (0.5 - vy / gh) * WORLD_H;
    }
  }

  // Gentle boundary curve smoothing (preserving crisp flat sneaker soles near bottom)
  const nextX = new Float32Array(vxPos);
  const nextY = new Float32Array(vyPos);
  for (let pass = 0; pass < 2; pass++) {
    for (let vy = 1; vy < Math.floor(vh * 0.89); vy++) {
      for (let vx = 1; vx < vw - 1; vx++) {
        const vi = vy * vw + vx;
        if (!boundary[vi]) continue;
        let sumX = 0;
        let sumY = 0;
        let n = 0;
        const adj = [
          vi - 1,
          vi + 1,
          vi - vw,
          vi + vw,
          vi - vw - 1,
          vi - vw + 1,
          vi + vw - 1,
          vi + vw + 1,
        ];
        for (const a of adj) {
          if (boundary[a]) {
            sumX += vxPos[a];
            sumY += vyPos[a];
            n++;
          }
        }
        if (n >= 2) {
          nextX[vi] = vxPos[vi] * 0.72 + (sumX / n) * 0.28;
          nextY[vi] = vyPos[vi] * 0.72 + (sumY / n) * 0.28;
        }
      }
    }
    vxPos.set(nextX);
    vyPos.set(nextY);
  }

  // 2D Euclidean-approximated Chamfer distance transform inward from boundary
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

  // Compute horizontal connected span half-width per vertex so separated arms/legs round cleanly
  const spanHalfW = new Float32Array(vCount);
  for (let vy = 0; vy < vh; vy++) {
    let vx = 0;
    while (vx < vw) {
      if (!active[vy * vw + vx]) {
        vx++;
        continue;
      }
      const start = vx;
      while (vx < vw && active[vy * vw + vx]) vx++;
      const halfSpan = Math.max((vx - 1 - start) * 0.5, 1.5);
      for (let k = start; k < vx; k++) {
        spanHalfW[vy * vw + k] = halfSpan;
      }
    }
  }

  // Smooth spanHalfW across neighboring rows/cols to eliminate horizontal silhouette banding
  const spanTmp = new Float32Array(spanHalfW);
  for (let pass = 0; pass < 6; pass++) {
    for (let vy = 1; vy < vh - 1; vy++) {
      for (let vx = 1; vx < vw - 1; vx++) {
        const vi = vy * vw + vx;
        if (!active[vi]) continue;
        let sum = spanHalfW[vi] * 2;
        let weight = 2;
        const adj = [vi - vw, vi + vw, vi - 1, vi + 1];
        for (const a of adj) {
          if (active[a]) {
            sum += spanHalfW[a];
            weight += 1;
          }
        }
        spanTmp[vi] = sum / weight;
      }
    }
    spanHalfW.set(spanTmp);
  }

  // Elliptical volumetric Z height per vertex
  const zHeight = new Float32Array(vCount);
  for (let vy = 0; vy < vh; vy++) {
    const yNorm = vy / gh;
    const anatDepth = getAnatomicalHalfDepth(yNorm);
    for (let vx = 0; vx < vw; vx++) {
      const vi = vy * vw + vx;
      if (!active[vi] || boundary[vi]) continue;
      const hw = spanHalfW[vi];
      const maxLocalDepth = Math.min(anatDepth, Math.max(hw * cellW * 1.12, 0.04));
      const u = clamp(dist[vi] / Math.max(hw * 0.86, 1.6), 0, 1);
      zHeight[vi] = maxLocalDepth * Math.sqrt(Math.max(0, 2 * u - u * u));
    }
  }

  // Smooth Z interior depth across 8 Laplacian passes while keeping boundary locked at z = 0
  const zTmp = new Float32Array(zHeight);
  for (let pass = 0; pass < 8; pass++) {
    for (let vy = 1; vy < vh - 1; vy++) {
      for (let vx = 1; vx < vw - 1; vx++) {
        const vi = vy * vw + vx;
        if (!active[vi] || boundary[vi]) continue;
        zTmp[vi] =
          zHeight[vi] * 0.48 +
          (zHeight[vi - 1] + zHeight[vi + 1] + zHeight[vi - vw] + zHeight[vi + vw]) * 0.13;
      }
    }
    zHeight.set(zTmp);
  }

  // Emit unified watertight vertices: front (+z), back (-z), shared seam (z=0)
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
        // Shared seam vertex stitches front & back identically with zero gap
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

  // Emit closed triangle shells (front CCW +Z, back CCW -Z)
  const indices: number[] = [];
  for (let cy = 0; cy < gh; cy++) {
    for (let cx = 0; cx < gw; cx++) {
      if (!solid[cy * gw + cx]) continue;
      const v00 = cy * vw + cx;
      const v10 = v00 + 1;
      const v01 = v00 + vw;
      const v11 = v01 + 1;

      const f00 = frontIdx[v00];
      const f10 = frontIdx[v10];
      const f01 = frontIdx[v01];
      const f11 = frontIdx[v11];
      indices.push(f00, f01, f11, f00, f11, f10);

      const b00 = backIdx[v00];
      const b10 = backIdx[v10];
      const b01 = backIdx[v01];
      const b11 = backIdx[v11];
      indices.push(b00, b11, b01, b00, b10, b11);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute("aSide", new THREE.Float32BufferAttribute(sides, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  void cellH;
  return geometry;
}

/**
 * Generates aligned, edge-dilated textures and a merged, watertight 3D avatar BufferGeometry.
 */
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
      ? createWatertightBodyGeometry(frontGridData, backGridData)
      : new THREE.BoxGeometry(0.8, 2.8, 0.4);

  return { geometry, frontTexture, backTexture };
}
