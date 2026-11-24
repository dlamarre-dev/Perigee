/**
 * A rover's path driven, drawn on the body's surface (body frame, km). The vertices are stored relative to the
 * path's centre, subtracted in Float64 (as the local surface patch does): a path of tens of kilometres keeps
 * millimetres in Float32, and the large translation stays in the matrices.
 *
 * The line is raised along the local vertical by a few metres, more when seen from afar, so the logarithmic depth
 * buffer (whose resolution is ~1.6e-6 of the distance) never lets the ground cover it.
 */
import { BufferAttribute, BufferGeometry, LineBasicMaterial, LineSegments, type Line } from 'three';
import { latLonToUnit } from '../astro/frames';
import { add, normalize, scale, sub, type Vec3 } from '../astro/vec3';

const DEG = Math.PI / 180;
/** Height above the ground at close range (km). */
const MIN_LIFT_KM = 0.002;
/** Height per km of viewing distance, above the depth buffer's resolution. */
const LIFT_PER_KM = 4e-6;

export class TraverseLine {
  readonly line: Line<BufferGeometry, LineBasicMaterial>;
  /** Centre of the path on the ground (body frame, km). */
  readonly centreKm: Vec3;
  private readonly up: Vec3;

  /**
   * @param lonLatDeg flat [lon, lat, …], planetocentric, east-positive
   * @param groundKm distance from the body's centre to the drawn ground along a body-frame unit direction
   * @param breaks points (pair indices) starting a new piece: no segment joins them to the point before
   */
  constructor(
    lonLatDeg: readonly number[],
    groundKm: (up: Vec3) => number,
    color: string,
    breaks: readonly number[] = [],
  ) {
    const n = Math.floor(lonLatDeg.length / 2);
    const points: Vec3[] = [];
    let sum: Vec3 = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      const up = latLonToUnit((lonLatDeg[2 * i + 1] ?? 0) * DEG, (lonLatDeg[2 * i] ?? 0) * DEG);
      points.push(scale(up, groundKm(up)));
      sum = add(sum, up);
    }
    this.up = normalize(sum);
    this.centreKm = scale(this.up, groundKm(this.up));
    const positions = new Float32Array(n * 3);
    points.forEach((p, i) => {
      const r = sub(p, this.centreKm);
      positions.set(r, i * 3);
    });
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    const cut = new Set(breaks);
    const index: number[] = [];
    for (let i = 1; i < n; i++) if (!cut.has(i)) index.push(i - 1, i);
    geometry.setIndex(index);
    geometry.computeBoundingSphere();
    this.line = new LineSegments(geometry, new LineBasicMaterial({ color, transparent: true, opacity: 0.9 }));
    this.line.name = 'traverse';
    this.line.frustumCulled = false;
    this.setViewDistance(0);
  }

  /** Raises the line above the ground for a camera this far away (km). */
  setViewDistance(distanceKm: number): void {
    const lift = Math.max(MIN_LIFT_KM, distanceKm * LIFT_PER_KM);
    const p = add(this.centreKm, scale(this.up, lift));
    this.line.position.set(p[0], p[1], p[2]);
  }

  dispose(): void {
    this.line.removeFromParent();
    this.line.geometry.dispose();
    this.line.material.dispose();
  }
}
