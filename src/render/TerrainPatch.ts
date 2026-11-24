/**
 * Real terrain around a landing site (catalog/terrains.json, tiles from tools/terrain/build.ts in
 * public/terrain/<id>/): a quadtree of height and colour tiles on the plane tangent at the terrain's centre
 * (src/astro/terrainFrame.ts), drawn in place of the body's sphere inside a square bounded by four great circles.
 *
 * - Ground: each vertex lies along its gnomonic direction at the body's drawn facet (the sphere's flat triangles,
 *   `BodyMesh.facetsNear`) plus its height; heights fade to 0 at the edge, so the patch meets the sphere exactly.
 * - Precision: vertices are stored relative to their tile's centre (Float64 on the CPU), the tiles placed by
 *   the matrices, as the body's local patch does.
 * - Light: the body's own uniforms (Sun, ambient, relief normal map): the day/night mix from the local vertical,
 *   diffuse light from the terrain's normal, easing into the body's relief shading at the edge.
 * - Detail: tiles refined while their vertex spacing exceeds REFINE_PX on screen (twice that below the high tier); a parent stays drawn in the
 *   quadrants whose child is missing or still loading (a `skip` mask), skirts hide the cracks between levels.
 * - Fade: the patch fades in and out with a screen-door dither shared with the body's cut-out, so nothing pops.
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Mesh,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector4,
  type IUniform,
  type Texture,
} from 'three';
import {
  dirToLocal,
  edgeWeight,
  localToDir,
  terrainFrame,
  tileBoundsM,
  tileKey,
  type TerrainFrame,
} from '../astro/terrainFrame';
import { length, sub, type Vec3 } from '../astro/vec3';
import type { TerrainIndex } from '../data/schemas';
import { decodeHeights } from '../data/terrainHeights';
import { STARLIGHT_SHARE, STARLIGHT_UNIFORM } from './lightAdaptation';

/**
 * Vertex spacing on screen beyond which a tile gives way to its children (CSS px): 5 on the high tier, twice that
 * below (about a quarter of the tiles near the camera: phones drew ~400 tiles, 14 M triangles, on the ground).
 */
const REFINE_PX = 5;
const REFINE_PX_MEDIUM = 10;
/** Tiles loaded at once, and kept in memory. */
const MAX_LOADING = 6;
/** Extra downloads allowed for the tiles under the focus (the followed rover), so they never wait in line. */
const FOCUS_LOADING = 2;
const MAX_TILES = 260;
/** Tiles turned into meshes per frame at most. */
const BUILDS_PER_FRAME = 2;
/** Fade in or out (s). */
const FADE_S = 1;

const vertexShader = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  attribute vec3 up;
  attribute float edge;
  uniform vec3 sunDirection;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vUpW;
  varying vec3 vUpBody;
  varying vec3 vSunBody;
  varying float vEdge;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vUpW = normalize(mat3(modelMatrix) * up);
    vUpBody = up;
    vSunBody = transpose(mat3(modelMatrix)) * sunDirection;
    vEdge = edge;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vViewDir = cameraPosition - worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
    #include <logdepthbuf_vertex>
  }
`;

const fragmentShader = /* glsl */ `
  #include <logdepthbuf_pars_fragment>
  uniform sampler2D map;
  uniform sampler2D dayMap;
  uniform sampler2D normalMap;
  uniform vec3 atmosphereColor;
  uniform float atmosphereStrength;
  uniform float relief;
  uniform float reliefStrength;
  uniform float hasRelief;
  uniform vec3 sunDirection;
  uniform float ambient;
  uniform float starlight;
  uniform float fade;
  uniform vec4 skip;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vUpW;
  varying vec3 vUpBody;
  varying vec3 vSunBody;
  varying float vEdge;
  varying vec3 vViewDir;

  // The body's map coordinates at this point.
  vec2 bodyUv(vec3 p) {
    return vec2(atan(p.y, p.x) / 6.28318531 + 0.5, asin(clamp(p.z, -1.0, 1.0)) / 3.14159265 + 0.5);
  }

  // The body's relief shading at this point (BodyMesh's reliefCosSun, from the direction instead of its UV).
  float bodyCosSun() {
    vec3 p = normalize(vUpBody);
    vec3 s = normalize(vSunBody);
    if (hasRelief < 0.5 || relief <= 0.0) return dot(p, s);
    vec2 uv = bodyUv(p);
    vec2 h = vec2(-p.y, p.x);
    float hl = length(h);
    vec3 east = hl > 1e-5 ? vec3(h / hl, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 north = cross(p, east);
    vec3 t = texture2D(normalMap, uv).xyz * 2.0 - 1.0;
    t.xy *= reliefStrength;
    vec3 nb = normalize(east * t.x + north * t.y + p * max(t.z, 0.05));
    return mix(dot(p, s), dot(nb, s), relief);
  }

  void main() {
    float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    if (dither >= fade) discard;
    vec2 q = step(vec2(0.5), vUv);
    int quadrant = int(q.x + 2.0 * q.y);
    if (skip[quadrant] > 0.5) discard;
    #include <logdepthbuf_fragment>
    // Towards the edge the ground takes the globe's own map (whatever its resolution), so the two meet exactly.
    vec3 day = texture2D(map, vUv).rgb;
    if (vEdge < 1.0) day = mix(texture2D(dayMap, bodyUv(normalize(vUpBody))).rgb, day, vEdge);
    float cosUp = dot(normalize(vUpW), sunDirection);
    float dayMix = smoothstep(-0.09, 0.09, cosUp);
    float cosLight = mix(bodyCosSun(), dot(normalize(vNormalW), sunDirection), vEdge);
    float starAmbient = starlight * ${STARLIGHT_SHARE.toFixed(3)};
    float amb = ambient + starAmbient;
    vec3 lit = day * (amb + (1.0 - amb) * clamp(cosLight * 1.15 + 0.1, 0.0, 1.0));
    vec3 dark = day * (ambient * 0.25 + starAmbient);
    vec3 color = mix(dark, lit, dayMix);
    // The body's atmosphere glow, from the sphere's normal like the body draws it.
    float rim = pow(1.0 - max(dot(normalize(vUpW), normalize(vViewDir)), 0.0), 3.0);
    color += atmosphereColor * rim * atmosphereStrength * smoothstep(-0.2, 0.3, cosUp);
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface Tile {
  readonly key: string;
  readonly level: number;
  readonly i: number;
  readonly j: number;
  mesh: Mesh<BufferGeometry, ShaderMaterial> | undefined;
  heights: Float32Array | undefined;
  /** Centre of the tile on the ground (body frame, km) and the radius enclosing it (km). */
  centreKm: Vec3;
  radiusKm: number;
  state: 'idle' | 'loading' | 'ready' | 'failed';
  lastUsed: number;
}

/** Ray from the body's centre along `d` against triangle `k` (offset in `tris`): the distance, or NaN on a miss. */
function hitFacet(tris: Float64Array, k: number, d: Vec3): number {
  const ax = tris[k] ?? 0;
  const ay = tris[k + 1] ?? 0;
  const az = tris[k + 2] ?? 0;
  const e1x = (tris[k + 3] ?? 0) - ax;
  const e1y = (tris[k + 4] ?? 0) - ay;
  const e1z = (tris[k + 5] ?? 0) - az;
  const e2x = (tris[k + 6] ?? 0) - ax;
  const e2y = (tris[k + 7] ?? 0) - ay;
  const e2z = (tris[k + 8] ?? 0) - az;
  const px = d[1] * e2z - d[2] * e2y;
  const py = d[2] * e2x - d[0] * e2z;
  const pz = d[0] * e2y - d[1] * e2x;
  const det = e1x * px + e1y * py + e1z * pz;
  if (Math.abs(det) < 1e-12) return NaN;
  const inv = 1 / det;
  const u = (-ax * px - ay * py - az * pz) * inv;
  if (u < -1e-9 || u > 1 + 1e-9) return NaN;
  const qx = -ay * e1z + az * e1y;
  const qy = -az * e1x + ax * e1z;
  const qz = -ax * e1y + ay * e1x;
  const v = (d[0] * qx + d[1] * qy + d[2] * qz) * inv;
  if (v < -1e-9 || u + v > 1 + 1e-9) return NaN;
  const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
  return t > 0 ? t : NaN;
}

/**
 * Ray from the body's centre along `d` against a list of triangles (flat, km): the distance to the first hit.
 * `hint.k` (the last triangle hit) is tried first: neighbouring rays nearly always cross the same facet.
 */
function facetDistance(tris: Float64Array, d: Vec3, fallback: number, hint?: { k: number }): number {
  if (hint) {
    const t = hitFacet(tris, hint.k, d);
    if (!Number.isNaN(t)) return t;
  }
  for (let k = 0; k + 8 < tris.length; k += 9) {
    const t = hitFacet(tris, k, d);
    if (!Number.isNaN(t)) {
      if (hint) hint.k = k;
      return t;
    }
  }
  return fallback;
}

async function gunzip(buf: ArrayBuffer): Promise<ArrayBuffer> {
  const stream = new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}

export class TerrainPatch {
  /** Child of the body's mesh: body frame, km. */
  readonly group = new Group();
  readonly frame: TerrainFrame;
  /** Half-side of the square in units of the radius (the body's cut-out). */
  readonly tanHalf: number;
  private readonly tiles = new Map<string, Tile>();
  private readonly facets: Float64Array;
  private readonly loader = new TextureLoader();
  private readonly indexBuffer: BufferAttribute;
  private readonly shared: Record<string, IUniform>;
  private readonly hasReliefUniform = { value: 0 };
  private readonly fadeUniform = { value: 0 };
  private loading = 0;
  private fadeValue = 0;
  private target = 1;
  private frameNo = 0;
  private drawn: Tile[] = [];
  private readonly drawnSet = new Set<Tile>();
  private readonly groundHint = { k: 0 };
  /** Tiles downloaded, built a few per frame so arrivals never stall one frame. */
  private readonly toBuild: { tile: Tile; bin: ArrayBuffer; texture: Texture }[] = [];
  private built = 0;
  private builds = 0;
  private readonly refinePx: number;
  private drawnKey = '';
  private disposed = false;
  /** Called when the drawn tiles change (the ground under the sites may have moved). */
  onChange: (() => void) | undefined;
  /**
   * Body-frame direction whose tiles come first (the selected site): requested first, with extra download slots,
   * and built before the others.
   */
  focus: Vec3 | undefined;
  private focusLocal: readonly [number, number] | undefined;

  constructor(
    readonly index: TerrainIndex,
    private readonly tileUrl: (file: string) => string,
    facetsNear: (dir: Vec3, angleRad: number) => Float64Array,
    bodyUniforms: Record<string, IUniform>,
    private readonly anisotropy: number,
    highTier = true,
  ) {
    this.refinePx = highTier ? REFINE_PX : REFINE_PX_MEDIUM;
    this.frame = terrainFrame(index.centre.latDeg, index.centre.lonDeg, index.radiusM);
    this.tanHalf = index.sizeM / 2 / index.radiusM;
    this.facets = facetsNear(this.frame.c, Math.atan(this.tanHalf * Math.SQRT2) + 0.04);
    for (const key of index.tiles) {
      const [level, i, j] = key.split('-').map(Number) as [number, number, number];
      const { x0, y0, sideM } = tileBoundsM(index.sizeM, level, i, j);
      const centreKm = this.groundKm(x0 + sideM / 2, y0 + sideM / 2, 0);
      this.tiles.set(key, {
        key,
        level,
        i,
        j,
        centreKm,
        // Until its heights are known (the relief may reach kilometres); set from its vertices once built.
        radiusKm: (sideM / 1000) * 0.75 + 2,
        mesh: undefined,
        heights: undefined,
        state: 'idle',
        lastUsed: 0,
      });
    }
    // One index buffer for every tile: the grid, then a skirt down from each edge.
    const g = index.grid;
    const idx: number[] = [];
    for (let j = 0; j < g - 1; j++)
      for (let i = 0; i < g - 1; i++) {
        const a = j * g + i;
        idx.push(a, a + 1, a + g, a + 1, a + g + 1, a + g);
      }
    const edges = this.edgeLoops();
    edges.forEach((loop, e) => {
      const base = g * g + e * g;
      for (let k = 0; k < g - 1; k++) {
        const a = loop[k] ?? 0;
        const b = loop[k + 1] ?? 0;
        idx.push(a, base + k, b, b, base + k, base + k + 1);
      }
    });
    this.indexBuffer = new BufferAttribute(new Uint32Array(idx), 1);
    this.shared = {
      sunDirection: bodyUniforms['sunDirection'] ?? { value: null },
      ambient: bodyUniforms['ambient'] ?? { value: 0 },
      starlight: STARLIGHT_UNIFORM,
      normalMap: bodyUniforms['normalMap'] ?? { value: null },
      dayMap: bodyUniforms['dayMap'] ?? { value: null },
      atmosphereColor: bodyUniforms['atmosphereColor'] ?? { value: new Color(0, 0, 0) },
      atmosphereStrength: bodyUniforms['atmosphereStrength'] ?? { value: 0 },
      relief: bodyUniforms['relief'] ?? { value: 0 },
      reliefStrength: bodyUniforms['reliefStrength'] ?? { value: 1 },
      hasRelief: this.hasReliefUniform,
      fade: this.fadeUniform,
    };
    this.group.name = `terrain:${index.id}`;
  }

  /** The four edges of the grid as vertex index lists (south, east, north, west). */
  private edgeLoops(): number[][] {
    const g = this.index.grid;
    const r = Array.from({ length: g }, (_, k) => k);
    return [r.map((k) => k), r.map((k) => k * g + g - 1), r.map((k) => (g - 1) * g + k), r.map((k) => k * g)];
  }

  /** Ground point (body frame, km) of local (x, y) at height h (m). */
  private groundKm(xM: number, yM: number, hM: number): Vec3 {
    const d = localToDir(this.frame, xM, yM);
    const r = facetDistance(this.facets, d, this.index.radiusM / 1000) + hM / 1000;
    return [d[0] * r, d[1] * r, d[2] * r];
  }

  /** Fade (0–1) the body's cut-out should use. */
  get fade(): number {
    return this.fadeValue;
  }

  /** Whether it has faded out after `release()`. */
  get finished(): boolean {
    return this.target === 0 && this.fadeValue <= 0;
  }

  /** Starts fading out; `finished` once gone. */
  release(): void {
    this.target = 0;
  }

  /** Fades back in after `release()` (the camera came back before it was gone). */
  retain(): void {
    this.target = 1;
  }

  /**
   * Per frame: picks the tiles for a camera at `cameraKm` (body frame), loads the missing ones, fades.
   * @param focalPx the projection's focal length in pixels
   */
  update(cameraKm: Vec3, focalPx: number, dtS: number, hasRelief: boolean): void {
    this.frameNo++;
    this.hasReliefUniform.value = hasRelief ? 1 : 0;
    this.focusLocal = this.focus ? dirToLocal(this.frame, this.focus) : undefined;
    for (let n = 0; n < BUILDS_PER_FRAME; n++) {
      const next = this.toBuild.shift();
      if (!next) break;
      this.build(next.tile, next.bin, next.texture);
      this.builds++;
      next.tile.state = 'ready';
    }
    const root = this.tiles.get(tileKey(0, 0, 0));
    if (!root) return;
    for (const t of this.drawn) if (t.mesh) t.mesh.visible = false;
    const drawn: Tile[] = [];
    if (this.target > 0) this.cover(root, cameraKm, focalPx, drawn);
    else drawn.push(...this.drawn.filter((t) => t.mesh));
    for (const t of drawn) if (t.mesh) t.mesh.visible = true;
    this.drawn = drawn;
    this.drawnSet.clear();
    for (const t of drawn) this.drawnSet.add(t);
    const ready = root.state === 'ready';
    const step = dtS / FADE_S;
    this.fadeValue =
      this.target > 0 ? (ready ? Math.min(1, this.fadeValue + step) : 0) : Math.max(0, this.fadeValue - step);
    this.fadeUniform.value = this.fadeValue;
    const key = drawn.map((t) => t.key).join(',');
    if (key !== this.drawnKey) {
      this.drawnKey = key;
      this.onChange?.();
    }
    if (this.built > MAX_TILES) this.evict();
  }

  /** Draws `tile` or its children over its area; false when nothing of it can be drawn yet. */
  private cover(tile: Tile, cameraKm: Vec3, focalPx: number, drawn: Tile[]): boolean {
    tile.lastUsed = this.frameNo;
    if (tile.state !== 'ready') {
      this.request(tile, this.holdsFocus(tile));
      return false;
    }
    const dist = Math.max(length(sub(cameraKm, tile.centreKm)) - tile.radiusKm, 1e-3);
    const spacingKm = tileBoundsM(this.index.sizeM, tile.level, 0, 0).sideM / 1000 / (this.index.grid - 1);
    const children = (
      [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ] as const
    ).map(([di, dj]) => this.tiles.get(tileKey(tile.level + 1, 2 * tile.i + di, 2 * tile.j + dj)));
    const refine = (spacingKm / dist) * focalPx > this.refinePx && children.some((c) => c);
    const skip: [number, number, number, number] = [0, 0, 0, 0];
    if (refine) {
      // The child under the focus first, so its request takes the first free slot.
      const order = [0, 1, 2, 3].sort(
        (a, b) => Number(this.holdsFocus(children[b])) - Number(this.holdsFocus(children[a])),
      );
      for (const q of order) {
        const c = children[q];
        if (c && this.cover(c, cameraKm, focalPx, drawn)) skip[q] = 1;
      }
    }
    if (skip.some((s) => s === 0) && tile.mesh) {
      (tile.mesh.material.uniforms['skip']?.value as Vector4).set(...skip);
      drawn.push(tile);
    }
    return true;
  }

  /** Whether a tile's square holds the focus point. */
  private holdsFocus(tile: Tile | undefined): boolean {
    const f = this.focusLocal;
    if (!tile || !f) return false;
    const { x0, y0, sideM } = tileBoundsM(this.index.sizeM, tile.level, tile.i, tile.j);
    return f[0] >= x0 && f[0] < x0 + sideM && f[1] >= y0 && f[1] < y0 + sideM;
  }

  private request(tile: Tile, priority = false): void {
    if (tile.state !== 'idle' || this.loading >= MAX_LOADING + (priority ? FOCUS_LOADING : 0)) return;
    tile.state = 'loading';
    this.loading++;
    const binUrl = this.tileUrl(`${tile.key}.bin`);
    const texUrl = this.tileUrl(`${tile.key}.webp`);
    Promise.all([
      fetch(binUrl).then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} for ${binUrl}`);
        return gunzip(await res.arrayBuffer());
      }),
      this.loader.loadAsync(texUrl),
    ])
      .then(([bin, texture]) => {
        this.loading--;
        if (this.disposed) {
          texture.dispose();
          return;
        }
        const job = { tile, bin, texture };
        if (this.holdsFocus(tile)) this.toBuild.unshift(job);
        else this.toBuild.push(job);
      })
      .catch((err: unknown) => {
        this.loading--;
        tile.state = 'failed';
        console.warn(`Terrain tile ${tile.key} unavailable:`, err);
      });
  }

  private build(tile: Tile, bin: ArrayBuffer, texture: Texture): void {
    const g = this.index.grid;
    const heights = decodeHeights(bin, g);
    tile.heights = heights;
    const { x0, y0, sideM } = tileBoundsM(this.index.sizeM, tile.level, tile.i, tile.j);
    const origin = tile.centreKm;
    const n = g * g + 4 * g;
    const pos = new Float32Array(n * 3);
    const up = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2);
    const edge = new Float32Array(n);
    const nor = new Float32Array(n * 3);
    const world: Vec3[] = [];
    const hint = { k: 0 };
    for (let j = 0; j < g; j++)
      for (let i = 0; i < g; i++) {
        const k = j * g + i;
        const x = x0 + (i * sideM) / (g - 1);
        const y = y0 + (j * sideM) / (g - 1);
        const d = localToDir(this.frame, x, y);
        const r = facetDistance(this.facets, d, this.index.radiusM / 1000, hint) + (heights[k] ?? 0) / 1000;
        const p: Vec3 = [d[0] * r, d[1] * r, d[2] * r];
        world.push(p);
        pos.set(sub(p, origin), k * 3);
        up.set(d, k * 3);
        uv.set([i / (g - 1), j / (g - 1)], k * 2);
        edge[k] = edgeWeight(this.index.sizeM, this.index.feather, x, y);
      }
    // True bound from the vertices: the 2 km allowance for unknown relief made every tile within 2 km of the
    // camera look under it, so all their children were drawn (~190 finest tiles on the ground instead of ~10).
    let radiusKm = 0;
    for (const p of world) radiusKm = Math.max(radiusKm, length(sub(p, origin)));
    tile.radiusKm = radiusKm;
    // Normals from the neighbours (body frame).
    for (let j = 0; j < g; j++)
      for (let i = 0; i < g; i++) {
        const at = (ii: number, jj: number): Vec3 =>
          world[Math.min(g - 1, Math.max(0, jj)) * g + Math.min(g - 1, Math.max(0, ii))] ?? [0, 0, 0];
        const dx = sub(at(i + 1, j), at(i - 1, j));
        const dy = sub(at(i, j + 1), at(i, j - 1));
        const cx = dx[1] * dy[2] - dx[2] * dy[1];
        const cy = dx[2] * dy[0] - dx[0] * dy[2];
        const cz = dx[0] * dy[1] - dx[1] * dy[0];
        const l = Math.hypot(cx, cy, cz) || 1;
        nor.set([cx / l, cy / l, cz / l], (j * g + i) * 3);
      }
    // Skirts: each edge vertex repeated lower, with its normal and colour.
    const skirtKm = Math.max(0.01, (4 * sideM) / (g - 1) / 1000);
    this.edgeLoops().forEach((loop, e) => {
      loop.forEach((v, k) => {
        const s = g * g + e * g + k;
        const d: Vec3 = [up[v * 3] ?? 0, up[v * 3 + 1] ?? 0, up[v * 3 + 2] ?? 0];
        const p = world[v] ?? [0, 0, 0];
        pos.set(sub([p[0] - d[0] * skirtKm, p[1] - d[1] * skirtKm, p[2] - d[2] * skirtKm], origin), s * 3);
        up.set(d, s * 3);
        nor.set(nor.subarray(v * 3, v * 3 + 3), s * 3);
        uv.set(uv.subarray(v * 2, v * 2 + 2), s * 2);
        edge[s] = edge[v] ?? 0;
      });
    });
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(pos, 3));
    geometry.setAttribute('normal', new BufferAttribute(nor, 3));
    geometry.setAttribute('up', new BufferAttribute(up, 3));
    geometry.setAttribute('uv', new BufferAttribute(uv, 2));
    geometry.setAttribute('edge', new BufferAttribute(edge, 1));
    geometry.setIndex(this.indexBuffer);
    geometry.computeBoundingSphere();
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = this.anisotropy;
    const material = new ShaderMaterial({
      uniforms: { ...this.shared, map: { value: texture }, skip: { value: new Vector4() } },
      vertexShader,
      fragmentShader,
      // The skirts hang down from all four edges: seen from either side, so no crack shows through.
      side: DoubleSide,
    });
    const mesh = new Mesh(geometry, material);
    mesh.name = `terrain-tile:${tile.key}`;
    mesh.position.set(origin[0], origin[1], origin[2]);
    mesh.visible = false;
    mesh.renderOrder = 0;
    this.group.add(mesh);
    tile.mesh = mesh;
    this.built++;
  }

  /** Releases the least recently used tiles beyond MAX_TILES (never a drawn one, nor the root). */
  private evict(): void {
    const ready = [...this.tiles.values()].filter((t) => t.mesh && t.level > 0);
    if (ready.length <= MAX_TILES) return;
    ready.sort((a, b) => a.lastUsed - b.lastUsed);
    for (const t of ready.slice(0, ready.length - MAX_TILES)) {
      if (t.lastUsed === this.frameNo) continue;
      this.releaseTile(t);
      this.built--;
    }
  }

  private releaseTile(t: Tile): void {
    if (!t.mesh) return;
    t.mesh.removeFromParent();
    t.mesh.geometry.dispose();
    (t.mesh.material.uniforms['map']?.value as Texture | undefined)?.dispose();
    t.mesh.material.dispose();
    t.mesh = undefined;
    t.heights = undefined;
    t.state = 'idle';
  }

  /**
   * Distance from the body's centre to the ground drawn along a body-frame direction (km), from the finest tile
   * drawn there; undefined outside the square or before any tile is drawn.
   */
  groundDistanceKm(dirBody: Vec3): number | undefined {
    if (this.fadeValue <= 0) return undefined;
    const local = dirToLocal(this.frame, dirBody);
    if (!local) return undefined;
    const [x, y] = local;
    const best = this.drawnTileAt(x, y);
    if (!best?.heights) return undefined;
    const g = this.index.grid;
    const { x0, y0, sideM } = tileBoundsM(this.index.sizeM, best.level, best.i, best.j);
    const fx = ((x - x0) / sideM) * (g - 1);
    const fy = ((y - y0) / sideM) * (g - 1);
    const i = Math.min(g - 2, Math.max(0, Math.floor(fx)));
    const j = Math.min(g - 2, Math.max(0, Math.floor(fy)));
    const tx = fx - i;
    const ty = fy - j;
    const h = best.heights;
    const hM =
      ((h[j * g + i] ?? 0) * (1 - tx) + (h[j * g + i + 1] ?? 0) * tx) * (1 - ty) +
      ((h[(j + 1) * g + i] ?? 0) * (1 - tx) + (h[(j + 1) * g + i + 1] ?? 0) * tx) * ty;
    const n = Math.hypot(dirBody[0], dirBody[1], dirBody[2]);
    const d: Vec3 = [dirBody[0] / n, dirBody[1] / n, dirBody[2] / n];
    return facetDistance(this.facets, d, this.index.radiusM / 1000, this.groundHint) + hM / 1000;
  }

  /** Tiles drawn in the last update (tests, `?debug`). */
  get drawnTiles(): number {
    return this.drawnSet.size;
  }

  /** The finest drawn tile over a point of the square (m), down the quadtree; its quadrant there is drawn. */
  private drawnTileAt(x: number, y: number): Tile | undefined {
    const half = this.index.sizeM / 2;
    if (Math.abs(x) >= half || Math.abs(y) >= half) return undefined;
    let best: Tile | undefined;
    let level = 0;
    for (let t = this.tiles.get(tileKey(0, 0, 0)); t?.heights;) {
      const { x0, y0, sideM } = tileBoundsM(this.index.sizeM, t.level, t.i, t.j);
      const qx = x - x0 > sideM / 2 ? 1 : 0;
      const qy = y - y0 > sideM / 2 ? 1 : 0;
      if (this.drawnSet.has(t)) {
        const skip = t.mesh?.material.uniforms['skip']?.value as Vector4 | undefined;
        if (!skip || ([skip.x, skip.y, skip.z, skip.w][qx + 2 * qy] ?? 0) <= 0.5) best = t;
      }
      level++;
      t = this.tiles.get(tileKey(level, 2 * t.i + qx, 2 * t.j + qy));
    }
    return best;
  }

  /** Tiles drawn per level (tests, performance). */
  get drawnLevels(): number[] {
    const levels: number[] = [];
    for (const t of this.drawnSet) levels[t.level] = (levels[t.level] ?? 0) + 1;
    return [...levels].map((n) => n ?? 0);
  }

  /** Tiles built since the start, rebuilds after an eviction included (tests, performance). */
  get buildCount(): number {
    return this.builds;
  }

  /**
   * Whether the drawn ground stands across a ray (the Sun behind a crater rim): from `fromKm` (body frame, km from
   * the body's centre) along the unit direction `dirBody`, in steps growing with the distance (12 %), until the ray
   * rises above `topKm` (the highest ground) or leaves the square.
   */
  rayHitsGround(fromKm: Vec3, dirBody: Vec3, topKm: number): boolean {
    const maxKm = (this.index.sizeM / 1000) * 1.5;
    for (let t = 0.002; t < maxKm; t *= 1.12) {
      const p: Vec3 = [fromKm[0] + dirBody[0] * t, fromKm[1] + dirBody[1] * t, fromKm[2] + dirBody[2] * t];
      const r = Math.hypot(p[0], p[1], p[2]);
      if (r > topKm) return false;
      const ground = this.groundDistanceKm([p[0] / r, p[1] / r, p[2] / r]);
      if (ground === undefined) return false;
      if (r < ground) return true;
    }
    return false;
  }

  dispose(): void {
    this.disposed = true;
    for (const { texture } of this.toBuild.splice(0)) texture.dispose();
    for (const t of this.tiles.values()) this.releaseTile(t);
    this.group.removeFromParent();
  }
}
