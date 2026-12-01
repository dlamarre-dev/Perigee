/** View A — Earth: every active catalogued satellite, propagated with SGP4 (CLAUDE.md §5.1). */
import launchSitesJson from '../../catalog/launch-sites.json';
import earthScienceJson from '../../catalog/earth-science.json';
import operatorsJson from '../../catalog/operators.json';
import { DEG_TO_RAD, EARTH_EQUATORIAL_RADIUS_KM } from '../astro/constants';
import { latLonToUnit, rotZ } from '../astro/frames';
import { earthOrientation, geoMoonKm, geoSunKm, MOON_RADIUS_KM } from '../astro/bodies';
import { Astronomy } from '../astro/astronomy';
import { moonPhase } from '../astro/moonPhase';
import { alignAxes, axisVector } from '../astro/attitude';
import { QUAT_IDENTITY, quatConjugate, quatMultiply, quatRotate, type Quat } from '../astro/quat';
import { BufferGeometry, Float32BufferAttribute, Line, LineDashedMaterial } from 'three';
import { sunDirectionEci } from '../astro/sun';
import { SUN_RADIUS_KM } from '../astro/planets';
import { gmstRad } from '../astro/time';
import { cross, dot, length, normalize, scale, sub, type Vec3 } from '../astro/vec3';
import { bodyFollow, orbitStateLookingFrom, type CameraObstacle } from '../camera/orbitMath';
import type { MessageKey } from '../i18n';
import { pickRadiusPx } from '../render/pointer';
import type { View, ViewFactory, ViewFrame, ViewHost } from '../app/View';
import { datasetKey } from '../app/updates';
import { snapshotFor } from '../data/history';
import { loadBulkDataset, loadBulkFile, loadManifest, loadOptionalDataset } from '../data/loader';
import {
  GroupsSchema,
  EarthScienceCatalogSchema,
  LaunchSitesSchema,
  OperatorsCatalogSchema,
  type DatasetEntry,
  type EarthSnapshot,
  type Groups,
  type LaunchSite,
  type Manifest,
  type Omm,
  type SatcatRecord,
} from '../data/schemas';
import type { BodyMesh } from '../render/BodyMesh';
import { createEarthMesh } from '../render/earthMesh';
import { DistantSun } from '../render/SunMesh';
import { LabelLayer, LabelPriority, type OccluderSphere } from '../render/Labels';
import { eqdFromEqj, MoonInSky } from './MoonInSky';
import { SceneModel, modelFollowDistanceKm, modelFor, modelMinDistance } from '../render/models';
import { countryName } from '../ui/countries';
import { DetailPanel, type DetailContent } from '../ui/DetailPanel';
import { h } from '../ui/dom';
import { FilterPanel } from '../ui/FilterPanel';
import { InfoPanel } from '../ui/InfoPanel';
import { buildCatalog, type SatCatalog, type SatObject } from './catalog';
import { EarthSatellites } from './EarthSatellites';
import { parseEarthUrl, writeEarthUrl } from './earthUrl';
import { EMPTY_FILTERS, type FilterState } from './filters';
import { LaunchSiteLayer } from './LaunchSiteLayer';
import { ObserverLayer } from './ObserverLayer';
import type { ObserverPlace } from '../app/embedApi';
import { withImage } from '../render/images';
import { makeSatrec, propagateTeme } from './sgp4';

const R = EARTH_EQUATORIAL_RADIUS_KM;
const FOLLOW_DISTANCE_KM = 1500;
const SITE_FOLLOW_DISTANCE_KM = 2500;
/** A launch site this close to the pointer wins over satellites (they are dense near the Earth). */
const SITE_PRIORITY_PX = 8;
const MOON_PICK_PX = 14;
const LIGHT_SPEED_KM_S = 299_792.458;
/** A past date must call for the same element set this long (wall ms) before the satellites are rebuilt. */
const SET_SETTLE_MS = 500;
/** Wait before loading an element set again after a failure. */
const SET_RETRY_MS = 60_000;
/** Daily element sets kept decoded in memory. */
const ARCHIVED_SETS = 2;
/** Sidereal and synodic months (days), NASA Moon fact sheet. */
const MOON_SIDEREAL_DAYS = 27.3217;
const MOON_SYNODIC_DAYS = 29.5306;

/**
 * A viewpoint showing the Earth and the Moon together (body-fixed frame): from behind the Earth, raised out of the
 * Moon's orbit plane and to the side, the Earth large in the foreground and the Moon beyond it, the line between them
 * crossing the screen diagonally.
 */
export function earthMoonViewpoint(date: Date): {
  directionBody: Vec3;
  distanceKm: number;
  targetBody: Vec3;
  upBody: Vec3;
} {
  const bodyFromEqd = quatConjugate(earthOrientation(date));
  const moonAt = (d: Date): Vec3 => quatRotate(eqdFromEqj(d), geoMoonKm(d));
  const m0 = moonAt(date);
  const n = normalize(cross(m0, moonAt(new Date(date.getTime() + 3_600_000))));
  const m = quatRotate(bodyFromEqd, m0);
  const mHat = normalize(m);
  const nB = normalize(quatRotate(bodyFromEqd, n));
  const side = cross(nB, mHat);
  const raise = 33 * DEG_TO_RAD;
  const swing = 35 * DEG_TO_RAD;
  const off: Vec3 = normalize([
    -Math.cos(raise) * mHat[0] + Math.sin(raise) * (Math.cos(swing) * nB[0] + Math.sin(swing) * side[0]),
    -Math.cos(raise) * mHat[1] + Math.sin(raise) * (Math.cos(swing) * nB[1] + Math.sin(swing) * side[1]),
    -Math.cos(raise) * mHat[2] + Math.sin(raise) * (Math.cos(swing) * nB[2] + Math.sin(swing) * side[2]),
  ]);
  const camera = scale(off, 6 * R);
  const toEarth = normalize(scale(camera, -1));
  const toMoon = normalize(sub(m, camera));
  const axis = normalize([toEarth[0] + toMoon[0], toEarth[1] + toMoon[1], toEarth[2] + toMoon[2]]);
  // Screen direction from the Earth to the Moon, then "up" turned so that line rises at 25° across the screen.
  const along = sub(toMoon, toEarth);
  const u = normalize(sub(along, scale(axis, dot(along, axis))));
  const w = cross(axis, u);
  const tilt = 25 * DEG_TO_RAD;
  const upBody = normalize([
    Math.sin(tilt) * u[0] + Math.cos(tilt) * w[0],
    Math.sin(tilt) * u[1] + Math.cos(tilt) * w[1],
    Math.sin(tilt) * u[2] + Math.cos(tilt) * w[2],
  ]);
  const distanceKm = dot(scale(camera, -1), axis);
  const targetBody = sub(camera, scale(axis, -distanceKm));
  return { directionBody: scale(axis, -1), distanceKm, targetBody, upBody };
}

class EarthView implements View {
  readonly id = 'earth' as const;
  /** Far enough to frame the Earth and the Moon together. */
  readonly limits = { minDistanceKm: R * 1.02, maxDistanceKm: R * 100 };
  /** Beyond ×10,000, bulk SGP4 samples would be more than an orbit apart for low satellites. */
  readonly maxRate = 10_000;
  readonly maxRateHint = 'time.maxRate.earth' as const;
  readonly bodyRadiusKm = R;
  /** Over the Americas, north up; URL `dist=<km>` sets the distance (guide pages framing far orbits). */
  get homeDirectionBody(): Vec3 {
    return this.earthMoonHome?.()?.directionBody ?? latLonToUnit(20 * DEG_TO_RAD, -73 * DEG_TO_RAD);
  }
  get homeDistanceKm(): number {
    return this.earthMoonHome?.()?.distanceKm ?? this.homeDistanceParamKm ?? R * 3.4;
  }
  get homeTargetBody(): Vec3 | undefined {
    return this.earthMoonHome?.()?.targetBody;
  }
  get homeUpBody(): Vec3 | undefined {
    return this.earthMoonHome?.()?.upBody;
  }
  /** Highly elliptical orbits reach beyond 400 000 km. */
  /** Up to the Sun (aphelion + radius): it is drawn at its true distance. */
  readonly farKm = 1.53e8;

  private readonly earth: BodyMesh;
  private readonly operators = OperatorsCatalogSchema.parse(operatorsJson);
  private readonly infoPanel: InfoPanel;
  private readonly siteDetail: DetailPanel;
  /** The Moon, when selected (URL `sel=moon`). */
  private readonly moonDetail: DetailPanel;
  private moonSelected = false;
  private readonly launchSites: readonly LaunchSite[];
  private readonly launchVerified: string;
  private readonly launch: LaunchSiteLayer;
  private readonly observer: ObserverLayer;
  private selectedSite: LaunchSite | undefined;
  private catalog: SatCatalog | undefined;
  private sats: EarthSatellites | undefined;
  private filterPanel: FilterPanel | undefined;
  private filters: FilterState;
  private selectedNorad: number | undefined;
  /** Unit direction of the Sun (scene frame). */
  private sunScene: Vec3 = [1, 0, 0];
  /** Sun centre in the scene frame (km). */
  private sunSceneKm: Vec3 = [1.496e8, 0, 0];
  private readonly moon: MoonInSky;
  /** URL `sats=0`: no satellites (not even loaded). */
  private readonly satellitesShown: boolean;
  private readonly homeDistanceParamKm: number | undefined;
  /** URL `pts=<px>`: larger satellite points (guide pages framing a few far satellites). */
  private readonly pointSizePx: number | undefined;
  /** URL `inc=<deg>`: only satellites inclined less than this (the geostationary guide page). */
  private readonly maxInclinationDeg: number | undefined;
  /**
   * URL `earthmoon=1` (guide page on the Earth–Moon distance): the Earth named like the Moon, a dashed line between
   * their surfaces, and a default viewpoint showing both.
   */
  private readonly earthMoon: boolean;
  private readonly earthMoonHome: (() => ReturnType<typeof earthMoonViewpoint>) | undefined;
  private readonly earthLabel: LabelLayer | undefined;
  private readonly earthMoonLine: Line<BufferGeometry, LineDashedMaterial> | undefined;
  private get moonSceneKm(): Vec3 {
    return this.moon.sceneKm;
  }
  private readonly distantSun: DistantSun;
  /** NASA 3D model of the selected satellite, drawn once it covers a few pixels. */
  private readonly sceneModel: SceneModel;
  private frameAngleRad = 0;
  private readonly bare: boolean;
  /** scene ← EQD (the inertial frame of SGP4, of date) ← EQJ, for tracked objects placed by the engine. */
  private sceneFromEqjQ: Quat = QUAT_IDENTITY;
  private disposed = false;
  /** Frame the selection once its position is known (next update). */
  private pendingFrame = false;
  private readonly loadedData = new Map<string, string>();
  /** What the satellites were built from, to rebuild them from another element set (past dates). */
  private bulk:
    | {
        readonly manifest: Manifest;
        readonly gp: { readonly entry: DatasetEntry; readonly data: readonly Omm[] };
        readonly satcat: readonly SatcatRecord[] | undefined;
        readonly groups: Groups | undefined;
      }
    | undefined;
  /** Element set drawn: "current" or the date of a daily copy (src/data/history.ts). */
  private activeSet = 'current';
  /** Element sets that failed to load, with when (performance.now()). */
  private readonly failedSets = new Map<string, number>();
  /** The set the shown date calls for, since when (wall ms): a switch waits for it to settle (scrubbing). */
  private wantedSet: { readonly key: string; readonly sinceMs: number } | undefined;
  private switchingSet = false;
  /** Daily copies decoded, at most ARCHIVED_SETS kept (oldest dropped). */
  private readonly archivedSets = new Map<string, Promise<readonly Omm[]>>();

  constructor(private readonly host: ViewHost) {
    const initial = parseEarthUrl(host.initialParams);
    this.filters = initial.filters;
    this.selectedNorad = initial.selected;
    this.earth = createEarthMesh(host.renderer, host.baseUrl);
    host.renderer.scene.add(this.earth.mesh);
    this.sceneModel = new SceneModel(host.renderer.scene, host.renderer.renderer, host.baseUrl);
    this.distantSun = new DistantSun(host.renderer.scene, SUN_RADIUS_KM);
    this.moon = new MoonInSky(host.renderer.scene, host.renderer, host.baseUrl, host.i18n.t('earth.moon'));
    host.mount(this.moon.labels.element);
    this.satellitesShown = host.initialParams.get('sats') !== '0';
    const dist = Number(host.initialParams.get('dist'));
    this.homeDistanceParamKm = dist > R * 1.1 && dist < R * 100 ? dist : undefined;
    const pts = Number(host.initialParams.get('pts'));
    this.pointSizePx = pts >= 1 && pts <= 10 ? pts : undefined;
    const inc = Number(host.initialParams.get('inc'));
    this.maxInclinationDeg = inc > 0 && inc < 180 ? inc : undefined;
    this.earthMoon = host.initialParams.get('earthmoon') === '1';
    if (this.earthMoon) {
      this.earthMoonHome = () => earthMoonViewpoint(host.clock.nowUtc());
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new Float32BufferAttribute(new Float32Array(6), 3));
      this.earthMoonLine = new Line(
        geometry,
        new LineDashedMaterial({
          color: 0x7fe3ff,
          dashSize: 6_000,
          gapSize: 4_000,
          transparent: true,
          opacity: 0.8,
        }),
      );
      this.earthMoonLine.frustumCulled = false;
      host.renderer.scene.add(this.earthMoonLine);
      this.earthLabel = new LabelLayer();
      this.earthLabel.setItems([
        { id: 'earth', text: host.i18n.t('earth.earth'), className: 'label-natural' },
      ]);
      host.mount(this.earthLabel.element);
    }
    this.infoPanel = new InfoPanel(host.i18n, this.operators, {
      onClose: () => this.select(undefined),
      onToggleFollow: () => (host.follow.active ? host.follow.stop() : this.startFollowing()),
    });
    host.mount(this.infoPanel.element);

    const sites = LaunchSitesSchema.parse(launchSitesJson);
    this.launchSites = sites.sites;
    this.launchVerified = sites.verified;
    this.launch = new LaunchSiteLayer(this.launchSites);
    this.earth.mesh.add(this.launch.group);
    this.launch.setLanguage(host.i18n.lang);
    host.i18n.onChange((lang) => {
      if (this.disposed) return;
      this.launch.setLanguage(lang);
      this.observer.setLabel(host.i18n.t('earth.observer'));
      this.moon.setLabel(host.i18n.t('earth.moon'));
      this.earthLabel?.setItems([
        { id: 'earth', text: host.i18n.t('earth.earth'), className: 'label-natural' },
      ]);
      if (this.selectedSite) this.showSite(this.selectedSite, false);
      if (this.moonSelected) this.moonDetail.show(this.moonContent(), false);
    });
    host.mount(this.launch.labels.element);
    this.observer = new ObserverLayer(host.i18n.t('earth.observer'));
    this.earth.mesh.add(this.observer.group);
    host.mount(this.observer.labels.element);
    // `bare=1` (embed, the browser extension): the satellites without the launch sites' labels.
    this.bare = host.initialParams.get('bare') === '1';
    this.launch.visible = host.initialParams.get('ls') !== '0' && !this.bare;
    this.siteDetail = new DetailPanel(host.i18n, {
      onClose: () => this.selectSite(undefined),
      onToggleFollow: () => (host.follow.active ? host.follow.stop() : this.followSite()),
    });
    host.mount(this.siteDetail.element);
    this.moonDetail = new DetailPanel(host.i18n, {
      onClose: () => this.selectMoon(false),
      onToggleFollow: () => (host.follow.active ? host.follow.stop() : this.followMoon()),
    });
    host.mount(this.moonDetail.element);
    const sel = host.initialParams.get('sel');
    if (sel === 'moon') this.selectMoon(true);
    if (sel?.startsWith('site:')) {
      const site = this.launchSites.find((x) => x.id === sel.slice(5));
      if (site) this.selectSite(site);
    }
    if (this.satellitesShown) void this.loadSatellites();
  }

  /** Closest surface other than the Earth (the Moon), for the near clipping plane. */
  nearestSurfaceKm(originKm: Vec3): number {
    return this.moon.surfaceDistanceKm(originKm);
  }

  cameraObstacles(): readonly CameraObstacle[] {
    return [
      { centreKm: [0, 0, 0], radiusKm: this.earth.radiusKm },
      { centreKm: this.moon.sceneKm, radiusKm: MOON_RADIUS_KM },
    ];
  }

  bodyOrientation(date: Date): Quat {
    return earthOrientation(date);
  }

  trackedScenePosition(id: string): Vec3 | undefined {
    if (id === 'moon:moon') return this.moon.sceneKm;
    return id.startsWith('launch:') ? this.launch.scenePosition(id.slice(7)) : undefined;
  }

  sceneFromEqj(eqjKm: Vec3): Vec3 {
    return quatRotate(this.sceneFromEqjQ, eqjKm);
  }

  update(f: ViewFrame): void {
    const date = new Date(f.nowMs);
    const gmst = gmstRad(date);
    this.earth.setOrientation(quatMultiply(f.sceneFromInertial, f.bodyQ));
    this.sunScene = quatRotate(f.sceneFromInertial, sunDirectionEci(date));
    this.sunSceneKm = scale(this.sunScene, length(geoSunKm(date)));
    this.earth.setSunDirection(this.sunScene);
    this.moon.update(date, f.sceneFromInertial, this.sunScene);
    this.frameAngleRad = f.frame === 'fixed' ? -gmst : 0;
    this.sceneFromEqjQ = quatMultiply(f.sceneFromInertial, eqdFromEqj(date));
    this.sats?.update(f.nowMs, f.rate, f.clockEpoch, this.frameAngleRad);
    this.followElementSet(f.nowMs);
    if (this.pendingFrame && this.sats) {
      const pos = this.sats.selectedWorldPositionKm(this.frameAngleRad);
      if (pos) this.host.frameObject(pos);
      this.pendingFrame = false;
    }
    this.launch.update(quatMultiply(f.sceneFromInertial, f.bodyQ));
    this.observer.update(quatMultiply(f.sceneFromInertial, f.bodyQ));
  }

  placeOrigin(originKm: Vec3): void {
    this.earth.mesh.position.set(-originKm[0], -originKm[1], -originKm[2]);
    // 8k maps once the camera is within one radius of the surface.
    if (length(originKm) < 2 * this.earth.radiusKm) this.earth.requestDetail();
    this.sats?.placeOrigin(originKm);
    this.distantSun.place(this.sunSceneKm, originKm);
    const canvasEl = this.host.renderer.canvas;
    // The selected satellite's 3D model (as drawn last frame) hides the markers and labels behind it.
    const occluders = this.modelOccluders();
    this.moon.labels.occluders = occluders;
    // The Sun's glare: the Earth and the Moon in front of it, and the selected satellite's model.
    const model = occluders[0];
    this.distantSun.glare.update(
      originKm,
      this.sunSceneKm,
      this.cameraObstacles(),
      model ? (p) => this.sceneModel.blocks(originKm, p, model.centreKm) : undefined,
    );
    if (this.earthLabel) this.earthLabel.occluders = occluders;
    this.moon.place(
      originKm,
      this.host.renderer.camera,
      this.earth.radiusKm,
      canvasEl.clientWidth,
      canvasEl.clientHeight,
    );
    const canvas = this.host.renderer.canvas;
    this.launch.placeOrigin(
      originKm,
      this.host.renderer.camera,
      canvas.clientWidth,
      canvas.clientHeight,
      occluders,
    );
    this.observer.placeOrigin(
      originKm,
      this.host.renderer.camera,
      canvas.clientWidth,
      canvas.clientHeight,
      occluders,
    );
    this.placeModel(originKm);
    if (this.earthMoonLine) {
      // Surface to surface, camera-relative.
      const m = this.moon.sceneKm;
      const u = normalize(m);
      const a = sub(scale(u, R), originKm);
      const b = sub(sub(m, scale(u, MOON_RADIUS_KM)), originKm);
      const pos = this.earthMoonLine.geometry.getAttribute('position') as Float32BufferAttribute;
      pos.setXYZ(0, a[0], a[1], a[2]);
      pos.setXYZ(1, b[0], b[1], b[2]);
      pos.needsUpdate = true;
      this.earthMoonLine.computeLineDistances();
    }
    if (this.earthLabel) {
      const w = canvas.clientWidth;
      const hgt = canvas.clientHeight;
      this.earthLabel.begin();
      // Anchored at the centre, no occluder: the label names the globe drawn around it.
      const centre: Vec3 = [0, 0, 0];
      this.earthLabel.place(
        'earth',
        sub(centre, originKm),
        centre,
        this.host.renderer.camera,
        originKm,
        0,
        w,
        hgt,
        LabelPriority.Orbiting,
      );
      this.earthLabel.layout(w, hgt);
    }
  }

  /** The selected satellite's 3D model while drawn (its mesh, at this frame's position). */
  private modelOccluders(): OccluderSphere[] {
    if (this.sceneModel.shownSizePx === 0 || this.selectedNorad === undefined) return [];
    const entry = modelFor(`norad:${this.selectedNorad}`);
    const pos = entry ? this.sats?.selectedWorldPositionKm(this.frameAngleRad) : undefined;
    return entry && pos
      ? [
          {
            centreKm: pos,
            radiusKm: entry.sizeM / 2000,
            hides: (cameraKm, pointKm, key) => this.sceneModel.hides(cameraKm, pointKm, pos, key),
          },
        ]
      : [];
  }

  /** The selected satellite's 3D model (LVLH attitude: nadir axis down, front along the velocity). */
  private placeModel(originKm: Vec3): void {
    const camera = this.host.renderer.camera;
    const focalPx = this.host.renderer.canvas.clientHeight / 2 / Math.tan((camera.fov * Math.PI) / 360);
    const entry = this.selectedNorad !== undefined ? modelFor(`norad:${this.selectedNorad}`) : undefined;
    const pos = entry ? this.sats?.selectedWorldPositionKm(this.frameAngleRad) : undefined;
    const vel = entry ? this.sats?.selectedWorldVelocityKmS(this.frameAngleRad) : undefined;
    if (!entry || !pos || !vel) {
      this.sceneModel.update(undefined, undefined, QUAT_IDENTITY, this.sunScene, focalPx);
      this.sats?.setSelectedPointHidden(false);
      return;
    }
    const q = alignAxes(
      axisVector(entry.nadirAxis ?? '-y'),
      normalize(scale(pos, -1)),
      axisVector(entry.forwardAxis ?? '+z'),
      vel,
    );
    const shown = this.sceneModel.update(entry, sub(pos, originKm), q, this.sunScene, focalPx, {
      centreKm: scale(originKm, -1),
      radiusKm: this.earth.radiusKm,
      sunDistanceKm: length(sub(this.sunSceneKm, pos)),
    });
    this.sats?.setSelectedPointHidden(shown);
  }

  uiTick(nowMs: number): void {
    if (this.moonSelected) this.moonDetail.show(this.moonContent(), false);
    if (!this.sats) return;
    this.filterPanel?.updateStats(this.sats.stats);
    this.infoPanel.update(this.sats.selection?.state, nowMs);
  }

  click(xCss: number, yCss: number, double: boolean): void {
    const { renderer } = this.host;
    const w = renderer.canvas.clientWidth;
    const hgt = renderer.canvas.clientHeight;
    const site = this.launch.pick(xCss, yCss, renderer.camera, w, hgt);
    if (site && site.distancePx <= SITE_PRIORITY_PX) {
      this.selectSite(site.site, { follow: double });
      return;
    }
    const obj = this.sats?.pick(renderer.scene, renderer.camera, xCss, yCss);
    if (obj) this.select(obj, { follow: double });
    else if (site) this.selectSite(site.site, { follow: double });
    else if (
      this.moon.hit(
        xCss,
        yCss,
        this.host.controls.cameraPositionKm,
        renderer.camera,
        this.earth.radiusKm,
        w,
        hgt,
        pickRadiusPx(MOON_PICK_PX),
      )
    )
      this.selectMoon(true, { follow: double });
  }

  dataVersions(): ReadonlyMap<string, string> {
    return this.loadedData;
  }

  setObserver(place: ObserverPlace | undefined): void {
    this.observer.set(place);
  }

  writeUrl(p: URLSearchParams): void {
    writeEarthUrl({ filters: this.filters, selected: this.selectedNorad }, p);
    if (this.selectedSite) p.set('sel', `site:${this.selectedSite.id}`);
    if (this.moonSelected) p.set('sel', 'moon');
    if (!this.launch.visible && !this.bare) p.set('ls', '0');
    if (!this.satellitesShown) p.set('sats', '0');
    if (this.earthMoon) p.set('earthmoon', '1');
    if (this.homeDistanceParamKm !== undefined) p.set('dist', String(this.homeDistanceParamKm));
    if (this.pointSizePx !== undefined) p.set('pts', String(this.pointSizePx));
    if (this.maxInclinationDeg !== undefined) p.set('inc', String(this.maxInclinationDeg));
  }

  dispose(): void {
    this.disposed = true;
    this.host.renderer.scene.remove(this.earth.mesh);
    this.earth.dispose();
    this.sceneModel.dispose();
    this.distantSun.dispose();
    this.moon.dispose();
    this.earthLabel?.dispose();
    if (this.earthMoonLine) {
      this.host.renderer.scene.remove(this.earthMoonLine);
      this.earthMoonLine.geometry.dispose();
      this.earthMoonLine.material.dispose();
    }
    this.launch.dispose();
    this.observer.dispose();
    if (this.sats) {
      this.host.renderer.scene.remove(this.sats.group);
      this.sats.dispose();
    }
    delete (window as { __perigeeTest?: unknown }).__perigeeTest;
  }

  toggleFollow(): void {
    // Following supersedes a framing requested by the selection but not applied yet.
    this.pendingFrame = false;
    if (this.host.follow.active) this.host.follow.stop();
    else if (this.selectedSite) this.followSite();
    else if (this.moonSelected) this.followMoon();
    else this.startFollowing();
  }

  private startFollowing(): void {
    const sats = this.sats;
    if (!sats?.selection) return;
    const started = this.host.follow.start(
      () => sats.selectedWorldPositionKm(this.frameAngleRad),
      modelFollowDistanceKm(`norad:${this.selectedNorad ?? 0}`) ?? FOLLOW_DISTANCE_KM,
      () => (this.infoPanel.following = false),
      modelMinDistance(`norad:${this.selectedNorad ?? 0}`),
    );
    this.infoPanel.following = started;
  }

  selectId(sel: string | undefined): boolean {
    if (sel === undefined) {
      this.select(undefined);
      this.selectSite(undefined);
      this.selectMoon(false);
      return true;
    }
    if (sel === 'moon') {
      this.selectMoon(true);
      return true;
    }
    if (sel.startsWith('site:')) {
      const site = this.launchSites.find((x) => x.id === sel.slice(5));
      if (site) this.selectSite(site);
      return site !== undefined;
    }
    if (!/^\d+$/.test(sel)) return false;
    const norad = Number(sel);
    // Before the satellites have loaded, the loader selects it.
    if (!this.catalog) {
      this.selectedNorad = norad;
      return true;
    }
    const obj = this.catalog.byNorad.get(norad);
    if (obj) this.select(obj, { frame: true });
    return obj !== undefined;
  }

  private select(
    obj: SatObject | undefined,
    options: { follow?: boolean; focus?: boolean; frame?: boolean } = {},
  ): void {
    if (!this.sats) return;
    if (!obj || obj.noradId !== this.selectedNorad) this.host.follow.stop();
    if (obj && this.selectedSite) this.clearSite();
    if (obj && this.moonSelected) this.clearMoon();
    this.sats.select(obj);
    this.selectedNorad = obj?.noradId;
    this.infoPanel.show(obj, options.focus ?? false);
    this.filterPanel?.setSelected(obj?.noradId);
    this.pendingFrame = obj !== undefined && (options.frame ?? false) && !options.follow;
    if (obj && options.follow) {
      // The selected state is computed on the next update; follow once it exists.
      this.sats.update(
        this.host.clock.nowMs(),
        this.host.clock.rate,
        this.host.clock.epoch,
        this.frameAngleRad,
      );
      this.startFollowing();
    }
    this.host.syncUrl();
  }

  private clearSite(): void {
    this.selectedSite = undefined;
    this.launch.select(undefined);
    this.siteDetail.hide();
  }

  private selectSite(site: LaunchSite | undefined, options: { follow?: boolean } = {}): void {
    if (site?.id !== this.selectedSite?.id) this.host.follow.stop();
    if (site && this.moonSelected) this.clearMoon();
    if (site && this.selectedNorad !== undefined) {
      this.sats?.select(undefined);
      this.selectedNorad = undefined;
      this.infoPanel.show(undefined);
    }
    if (!site) {
      this.clearSite();
    } else {
      this.selectedSite = site;
      this.launch.select(site.id);
      this.showSite(site, true);
      if (options.follow) this.followSite();
    }
    this.host.syncUrl();
  }

  private clearMoon(): void {
    this.moonSelected = false;
    this.moon.setSelected(false);
    this.moonDetail.hide();
  }

  private selectMoon(selected: boolean, options: { follow?: boolean } = {}): void {
    if (selected !== this.moonSelected) this.host.follow.stop();
    if (!selected) {
      this.clearMoon();
    } else {
      if (this.selectedNorad !== undefined) {
        this.sats?.select(undefined);
        this.selectedNorad = undefined;
        this.infoPanel.show(undefined);
        this.filterPanel?.setSelected(undefined);
      }
      if (this.selectedSite) this.clearSite();
      this.moonSelected = true;
      this.moon.setSelected(true);
      this.moonDetail.show(this.moonContent(), true);
      if (options.follow) this.followMoon();
    }
    this.host.syncUrl();
  }

  /** Follows the Moon from its day side, framed by its size (as bodies are in the other views). */
  private followMoon(): void {
    if (!this.moonSelected) return;
    const body = bodyFollow(MOON_RADIUS_KM);
    const toSun = normalize(sub(this.sunSceneKm, this.moon.sceneKm));
    this.moonDetail.following = this.host.follow.start(
      () => (this.moonSelected ? this.moon.sceneKm : undefined),
      body.distanceKm,
      () => (this.moonDetail.following = false),
      {
        viewFrom: normalize([toSun[0], toSun[1], toSun[2] + 1]),
        minDistanceKm: body.minDistanceKm,
        surfaceRadiusKm: body.surfaceRadiusKm,
      },
    );
  }

  /** The Moon: distance and light time, phase, size, months (positions from astronomy-engine). */
  private moonContent(): DetailContent {
    const { i18n } = this.host;
    const t = (k: MessageKey): string => i18n.t(k);
    const date = new Date(this.host.clock.nowMs());
    const distanceKm = length(geoMoonKm(date));
    const lightS = distanceKm / LIGHT_SPEED_KM_S;
    const elongation = Astronomy.MoonPhase(date);
    const lit = Astronomy.Illumination(Astronomy.Body.Moon, date).phase_fraction;
    return {
      title: t('earth.moon'),
      badge: { text: t('moon.model.theory'), state: 'fresh' },
      rows: [
        [
          t('info.distEarth'),
          `${i18n.number(distanceKm)} km · ${t('info.lightTime')} ${i18n.number(lightS, 2)} s`,
        ],
        [
          t('info.phase'),
          `${t(`moonPhase.${moonPhase(elongation)}`)} · ${i18n.format('moonPhase.lit', { pct: i18n.number(lit * 100, 0) })}`,
          'moonPhase',
        ],
        [t('info.radius'), `${i18n.number(MOON_RADIUS_KM, 1)} km`],
        [
          t('info.orbitalPeriod'),
          i18n.format('moonPhase.months', {
            sidereal: i18n.number(MOON_SIDEREAL_DAYS, 2),
            synodic: i18n.number(MOON_SYNODIC_DAYS, 2),
          }),
        ],
      ],
      notes: t('earth.moonNotes'),
      sources: [
        'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html',
        'https://github.com/cosinekitty/astronomy',
      ],
      followable: true,
      preview: { kind: 'body', body: { id: 'moon', radiusKm: MOON_RADIUS_KM, color: '#9a9a9a' } },
    };
  }

  private followSite(): void {
    const site = this.selectedSite;
    if (!site) return;
    this.siteDetail.following = this.host.follow.start(
      () => (this.selectedSite === site ? this.launch.scenePosition(site.id) : undefined),
      SITE_FOLLOW_DISTANCE_KM,
      () => (this.siteDetail.following = false),
    );
  }

  private showSite(site: LaunchSite, focus: boolean): void {
    this.siteDetail.show(this.siteContent(site), focus);
  }

  private siteContent(site: LaunchSite): DetailContent {
    const { i18n } = this.host;
    const t = i18n.t.bind(i18n);
    const codes = new Set(site.satcatCodes);
    const launched = this.catalog?.objects.filter(
      (o) => o.launchSite !== undefined && codes.has(o.launchSite),
    );
    const rows: [string, string][] = [[t('launch.operator'), site.operator]];
    if (site.country) rows.push([t('info.country'), countryName(i18n, site.country)]);
    rows.push([t('info.coordinates'), i18n.latLon(site.latDeg, site.lonDeg)]);
    if (site.firstOrbitalLaunch) rows.push([t('launch.first'), site.firstOrbitalLaunch]);
    if (site.satcatCodes.length) rows.push([t('launch.codes'), site.satcatCodes.join(', ')]);
    if (launched) rows.push([t('launch.satellites'), i18n.number(launched.length)]);
    const content: DetailContent = {
      title: site.name[i18n.lang],
      badge: {
        text: t(site.active ? 'launch.active' : 'launch.inactive'),
        state: site.active ? 'fresh' : 'stale',
      },
      rows,
      ...(site.note ? { notes: site.note[i18n.lang] } : {}),
      sources: site.sources,
      footnote: i18n.format('info.verified', { date: this.launchVerified }),
      followable: true,
      ...withImage(`launch:${site.id}`),
    };
    if (!launched?.length || !site.satcatCodes.length) return content;
    return {
      ...content,
      action: {
        label: t('launch.showSatellites'),
        run: () => this.filterPanel?.setFilters({ ...EMPTY_FILTERS, launchSites: [...site.satcatCodes] }),
      },
    };
  }

  private async loadSatellites(): Promise<void> {
    const { host } = this;
    host.showNotice(host.i18n.t('sat.loading'));
    try {
      const manifest = await loadManifest(host.baseUrl);
      const [gp, satcat, groups] = await Promise.all([
        loadBulkDataset(host.baseUrl, manifest, 'earth.gp', 'omm'),
        // Optional metadata: the satellites show without it.
        loadBulkDataset(host.baseUrl, manifest, 'earth.satcat', 'satcat').catch((err: unknown) => {
          console.warn('Optional dataset earth.satcat unavailable:', err);
          return undefined;
        }),
        loadOptionalDataset(host.baseUrl, manifest, 'earth.groups', GroupsSchema),
      ]);
      if (this.disposed) return;
      this.loadedData.set(datasetKey('earth.gp'), gp.entry.sha256);
      if (satcat) this.loadedData.set(datasetKey('earth.satcat'), satcat.entry.sha256);
      if (groups) this.loadedData.set(datasetKey('earth.groups'), groups.entry.sha256);
      this.bulk = { manifest, gp, satcat: satcat?.data, groups: groups?.data };
      const catalog = this.satCatalog(gp.data);
      this.catalog = catalog;
      this.infoPanel.setLaunchSiteNames((code) => catalog.launchSiteByCode.get(code)?.name[host.i18n.lang]);
      const layer = new EarthSatellites(catalog, host.renderer.renderer);
      if (this.pointSizePx !== undefined) layer.points.setPointSizePx(this.pointSizePx);
      if (this.maxInclinationDeg !== undefined) layer.setMaxInclination(this.maxInclinationDeg * DEG_TO_RAD);
      await layer.ready;
      if (this.disposed) {
        layer.dispose();
        return;
      }
      this.sats = layer;
      host.renderer.scene.add(layer.group);
      layer.setFilters(this.filters);

      const panel = new FilterPanel(host.i18n, catalog, this.filters, new Date(gp.entry.fetchedAt), {
        onChange: (next) => {
          this.filters = next;
          // The layer may have been rebuilt from another element set since (past dates).
          const sats = this.sats ?? layer;
          sats.setFilters(next);
          panel.setResults(sats.filteredObjects(), sats.stats);
          host.syncUrl();
        },
        onSelect: (obj) => this.select(obj, { focus: true, frame: true }),
      });
      this.filterPanel = panel;
      const toggle = h('input', {
        type: 'checkbox',
        id: 'toggle-launch-sites',
        checked: this.launch.visible,
      });
      const toggleLabel = h('label', { for: 'toggle-launch-sites' }, [
        host.i18n.t('filters.showLaunchSites'),
      ]);
      host.i18n.onChange(() => (toggleLabel.textContent = host.i18n.t('filters.showLaunchSites')));
      toggle.addEventListener('change', () => {
        this.launch.visible = toggle.checked;
        host.syncUrl();
      });
      panel.addControl(h('p', { class: 'search-row' }, [toggle, toggleLabel]));
      if (this.selectedSite) this.showSite(this.selectedSite, false);
      panel.element.id = 'side-panel';
      panel.visible = window.matchMedia('(min-width: 900px)').matches;
      host.mount(panel.element);
      host.setPanelToggle(
        'toolbar.filters',
        () => {
          panel.visible = !panel.visible;
          return panel.visible;
        },
        panel.visible,
      );
      panel.setResults(layer.filteredObjects(), layer.stats);

      if (this.selectedNorad !== undefined) {
        this.select(catalog.byNorad.get(this.selectedNorad), { frame: true });
      }
      host.showNotice(undefined);
      if (host.e2e) this.installTestHook(catalog);
    } catch (err) {
      console.error(err);
      host.showNotice(host.i18n.t('sat.unavailable'));
    }
  }

  private satCatalog(omm: readonly Omm[]): SatCatalog {
    const b = this.bulk;
    return buildCatalog(
      omm,
      b?.satcat,
      b?.groups,
      this.operators,
      this.launchSites,
      EarthScienceCatalogSchema.parse(earthScienceJson).satellites,
    );
  }

  /**
   * Past dates (CLAUDE.md §5.1): more than a day before the current elements, the satellites are rebuilt from the
   * daily copy kept for that date (src/data/history.ts), once the shown date has called for the same set for
   * SET_SETTLE_MS (scrubbing the time does not rebuild at every step).
   */
  private followElementSet(simMs: number): void {
    const b = this.bulk;
    // Not before the first layer and its panel exist (loadSatellites would otherwise race a rebuild).
    if (!b || !this.filterPanel || this.switchingSet || this.disposed) return;
    const snap = snapshotFor(b.manifest.earthHistory, b.gp.entry.fetchedAt, simMs);
    const key = snap?.date ?? 'current';
    const failedAt = this.failedSets.get(key);
    if (key === this.activeSet || (failedAt !== undefined && performance.now() - failedAt < SET_RETRY_MS)) {
      this.wantedSet = undefined;
      return;
    }
    const wall = performance.now();
    if (this.wantedSet?.key !== key) {
      this.wantedSet = { key, sinceMs: wall };
      return;
    }
    if (wall - this.wantedSet.sinceMs < SET_SETTLE_MS) return;
    this.wantedSet = undefined;
    void this.useElementSet(key, snap);
  }

  private archivedSet(snap: EarthSnapshot): Promise<readonly Omm[]> {
    let set = this.archivedSets.get(snap.date);
    if (!set) {
      set = loadBulkFile(this.host.baseUrl, snap, 'omm');
      set.catch(() => this.archivedSets.delete(snap.date));
      this.archivedSets.set(snap.date, set);
      for (const key of this.archivedSets.keys()) {
        if (this.archivedSets.size <= ARCHIVED_SETS) break;
        this.archivedSets.delete(key);
      }
    }
    return set;
  }

  /** Rebuilds the satellite layer from another element set, keeping the filters, the selection and following. */
  private async useElementSet(key: string, snap: EarthSnapshot | undefined): Promise<void> {
    const b = this.bulk;
    if (!b) return;
    this.switchingSet = true;
    try {
      const omm = snap ? await this.archivedSet(snap) : b.gp.data;
      if (this.disposed) return;
      const catalog = this.satCatalog(omm);
      const layer = new EarthSatellites(catalog, this.host.renderer.renderer);
      if (this.pointSizePx !== undefined) layer.points.setPointSizePx(this.pointSizePx);
      if (this.maxInclinationDeg !== undefined) layer.setMaxInclination(this.maxInclinationDeg * DEG_TO_RAD);
      await layer.ready;
      if (this.disposed) {
        layer.dispose();
        return;
      }
      const following = this.host.follow.active && this.selectedNorad !== undefined;
      const old = this.sats;
      if (old) {
        this.host.renderer.scene.remove(old.group);
        old.dispose();
      }
      this.sats = layer;
      this.catalog = catalog;
      this.activeSet = key;
      this.host.renderer.scene.add(layer.group);
      layer.setFilters(this.filters);
      this.filterPanel?.setCatalog(catalog, new Date(snap?.fetchedAt ?? b.gp.entry.fetchedAt), snap?.date);
      this.filterPanel?.setResults(layer.filteredObjects(), layer.stats);
      // The selection carries over by NORAD number; an object absent from this set (launched later) is kept in
      // the URL and shown again with a set that has it.
      const obj = this.selectedNorad === undefined ? undefined : catalog.byNorad.get(this.selectedNorad);
      layer.select(obj);
      if (this.selectedNorad !== undefined) this.infoPanel.show(obj, false);
      if (following && obj) this.startFollowing();
      else if (following) this.host.follow.stop();
    } catch (err) {
      // Keep the set drawn: the shown date stays computed from it (labelled by element age). Tried again after
      // SET_RETRY_MS while the date still calls for it.
      console.warn(`Element set ${key} unavailable`, err);
      this.failedSets.set(key, performance.now());
    } finally {
      this.switchingSet = false;
    }
  }

  /**
   * End-to-end test hook (only with `?e2e`): points the camera at an object from outside its orbit, so
   * tests can exercise real GPU picking by clicking the canvas centre.
   */
  private installTestHook(catalog: SatCatalog): void {
    const { controls, clock } = this.host;
    Object.assign(window, {
      __perigeeTest: {
        lookAt: (norad: number): boolean => {
          const obj = catalog.byNorad.get(norad);
          const satrec = obj && makeSatrec(obj.omm);
          const s = satrec && propagateTeme(satrec, clock.nowUtc());
          if (!s) return false;
          const world = rotZ(s.posKm, this.frameAngleRad);
          controls.setState(orbitStateLookingFrom([0, 0, 0], world, [0, 0, 1], length(world) + 3000));
          return true;
        },
        /** Camera on the far side of the Earth from the Sun (or the Moon), looking past the Earth at it. */
        lookToward: (what: 'sun' | 'moon', distanceKm = 30_000): boolean => {
          const target = what === 'sun' ? this.sunSceneKm : this.moonSceneKm;
          if (!target) return false;
          // 22° off the anti-Sun direction, so the target shows beside the body's limb.
          const away = normalize(scale(target, -1));
          const side = normalize(cross(away, [0, 0, 1]));
          const dir = normalize([away[0] - 0.4 * side[0], away[1] - 0.4 * side[1], away[2] - 0.4 * side[2]]);
          controls.setState(orbitStateLookingFrom([0, 0, 0], dir, [0, 0, 1], distanceKm));
          return true;
        },
        camera: () => ({
          ...controls.state,
          positionKm: controls.cameraPositionKm,
          following: controls.following,
        }),
      },
    });
  }
}

export const createEarthView: ViewFactory = (host) => new EarthView(host);
