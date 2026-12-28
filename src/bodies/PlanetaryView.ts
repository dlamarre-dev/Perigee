/**
 * Generic view centred on a solid body other than the Earth (Moon, Mars): spacecraft and natural satellites
 * from JPL Horizons ephemerides (Hermite-interpolated, Kepler-extrapolated outside the window, hidden
 * beyond a limit), landing/impact sites, optionally the Earth at its true position (CLAUDE.md §5.2).
 * Each body is a `PlanetaryConfig`; see src/moon/MoonView.ts and src/mars/MarsView.ts.
 */
import { quality } from '../render/quality';
import { sunDiscSamples } from '../render/sunVisibility';
import { AtmosphereSky, skyDensity, type AtmosphereSkyColours } from '../render/AtmosphereSky';
import {
  BufferGeometry,
  Group,
  Line,
  LineBasicMaterial,
  LineDashedMaterial,
  Vector3,
  type Material,
} from 'three';
import type { View, ViewFrame, ViewHost } from '../app/View';
import type { Astronomy } from '../astro/astronomy';
import { bodyOrientationEqj, earthOrientation } from '../astro/bodies';
import { DEG_TO_RAD, J2000_JD, MS_PER_DAY, RAD_TO_DEG, SECONDS_PER_DAY } from '../astro/constants';
import { latLonToUnit } from '../astro/frames';
import { dirToLocal } from '../astro/terrainFrame';
import { pathHeading } from '../astro/pathHeading';
import { osculatingElements } from '../astro/kepler';
import { SUN_RADIUS_KM } from '../astro/planets';
import { quatConjugate, quatFromBasis, quatMultiply, quatRotate, type Quat } from '../astro/quat';
import { alignAxes, axisVector } from '../astro/attitude';
import { utcToTdbJd } from '../astro/time';
import {
  EphemerisTrack,
  HIGH_ORBIT_MAX_EXTRAPOLATION_DAYS,
  LOW_ORBIT_MAX_EXTRAPOLATION_DAYS,
  type TrackSample,
} from '../astro/track';
import type { EphemerisTable } from '../astro/hermite';
import { add, cross, dot, length, normalize, scale, sub, type Vec3 } from '../astro/vec3';
import { bodyFollow, orbitStateLookingFrom, type CameraObstacle } from '../camera/orbitMath';
import { datasetKey, ephemerisKey, ephemerisPastKey } from '../app/updates';
import { loadDataFile, loadEphemeris, loadManifest, loadOptionalDataset } from '../data/loader';
import {
  LandingSiteTypeSchema,
  RoverPositionsSchema,
  RoverTraversesSchema,
  type CentralBody,
  type DatasetEntry,
  type EphemerisEntry,
  type LandingSite,
  type LandingSites,
  type LandingSiteType,
  type Mission,
  type RoverPositions,
  type RoverTraverses,
  type ModelEntry,
  type TerrainEntry,
  type TerrainIndex,
  TerrainIndexSchema,
} from '../data/schemas';
import { TraverseLine } from '../render/TraverseLine';
import { joinLivePosition } from '../data/traverses';
import { TerrainPatch } from '../render/TerrainPatch';
import { effectEnabled } from '../render/effects';
import { assetUrl } from '../render/assetUrl';
import type { MessageKey } from '../i18n';
import { BodyMesh } from '../render/BodyMesh';
import {
  SceneModel,
  loadBodyShape,
  modelFollowDistanceKm,
  modelFor,
  modelMinDistance,
  withModel,
} from '../render/models';
import { withImage } from '../render/images';
import { createEarthMesh } from '../render/earthMesh';
import { DistantSun } from '../render/SunMesh';
import { LabelLayer, LabelPriority, occludedBySphere, occludedBySphereAt } from '../render/Labels';
import { pickRadiusPx } from '../render/pointer';
import { MarkerPoints } from '../render/MarkerPoints';
import { SITE_COLORS } from '../render/siteColors';
import { SelectionMarker } from '../render/OrbitLine';
import { placeholderTexture, progressiveTexture, type ProgressiveTexture } from '../render/textures';
import { attachRelief, reliefStrength } from '../render/relief';
import { BodyPanel } from '../ui/BodyPanel';
import { parseHiddenMissions, writeHiddenMissions } from '../app/hiddenMissions';
import { countryName } from '../ui/countries';
import { DetailPanel, type BadgeState, type DetailContent, type DetailToggle } from '../ui/DetailPanel';
import { setLinePositions } from '../render/lineBuffers';

export interface PlanetaryConfig {
  readonly id: 'moon' | 'mars';
  readonly centralBody: CentralBody;
  readonly body: Astronomy.Body;
  readonly radiusKm: number;
  readonly muKm3S2: number;
  readonly texture: { readonly name: string; readonly placeholderRgb: readonly [number, number, number] };
  readonly ambient: number;
  readonly atmosphere?: {
    readonly color: readonly [number, number, number];
    readonly strength: number;
    /** With a scale height (km), the camera low in the atmosphere sees a daytime sky of these colours. */
    readonly scaleHeightKm?: number;
    readonly sky?: AtmosphereSkyColours;
  };
  readonly homeDirectionBody: Vec3;
  /** Recompute the home direction towards the sunlit hemisphere (latitude kept, longitude from the Sun). */
  readonly homeFacesSun?: boolean;
  readonly homeDistanceKm: number;
  readonly maxDistanceKm: number;
  readonly farKm: number;
  /** Largest Sun distance from this body (km), plus the Sun's radius: the far plane must include it. */
  readonly sunMaxDistanceKm: number;
  readonly missions: readonly Mission[];
  readonly sites: LandingSites;
  /** Sun centre relative to the body centre, EQJ, km. */
  readonly sunFromBodyKm: (date: Date) => Vec3;
  /** Earth centre relative to the body centre (shown when defined). */
  readonly earthFromBodyKm?: (date: Date) => Vec3;
  readonly siteLabelDistanceKm: number;
  /** Override feed-backed sites (rovers) with the published `mars.rovers` dataset. */
  readonly roverFeed?: boolean;
  /** Real terrain around landing sites (catalog/terrains.json, effect `terrain`). */
  readonly terrains?: readonly TerrainEntry[];
  readonly keys: {
    readonly panel: MessageKey;
    readonly loading: MessageKey;
    readonly unavailable: MessageKey;
    readonly sites: MessageKey;
    readonly showSites: MessageKey;
  };
}

const TRAJECTORY_POINTS = 360;
const TRAJECTORY_REFRESH_MS = 250;
const PICK_RADIUS_PX = 14;
/** A followed spacecraft's or moon's label is hidden while its model or disc covers more than this (CSS px). */
const MODEL_LABEL_MAX_PX = 10;
const DEFAULT_MISSION_COLOR = '#e0e0e0';
const NATURAL_COLOR = '#c9b8a6';

type Selection =
  | { readonly kind: 'mission'; readonly mission: Mission }
  | { readonly kind: 'site'; readonly site: LandingSite }
  | undefined;

interface Tracked {
  readonly mission: Mission;
  readonly index: number;
  track: EphemerisTrack;
  entry: EphemerisEntry | undefined;
  /** The current window's table, and the 30-day archive's loading state (fetched once, for earlier dates). */
  main: EphemerisTable | undefined;
  past: 'loading' | 'loaded' | 'failed' | undefined;
  readonly line: Line<BufferGeometry, Material>;
  /** Small sphere for natural satellites. */
  readonly mesh: BodyMesh | undefined;
  sample: TrackSample;
  /** Scene-frame position (km), when shown. */
  scene: Vec3 | undefined;
}

function tdbJdToDate(tdbJd: number): Date {
  // TDB − UTC ≈ 69.2 s in 2026; well below the display precision of a date.
  return new Date((tdbJd - J2000_JD) * MS_PER_DAY + Date.UTC(2000, 0, 1, 12) - 69_184);
}

/** Smallest framing distance when following a model on the ground (a rover): 20 m. */
const GROUND_FOLLOW_KM = 0.02;
/** Framing distance when following a site without a model: 20 km, close enough to see the ground around it. */
const SITE_FOLLOW_KM = 20;
/** Camera clearance over a terrain's ground (km), and the distance beyond its edge over which it lifts. */
const TERRAIN_CLEARANCE_KM = 0.004;
const TERRAIN_APPROACH_KM = 60;
/** Time constant (s) over which a site's model follows the ground drawn under it as finer tiles arrive. */
const GROUND_EASE_S = 0.6;
/** Wait after a first terrain tile under a site's model before showing it (ms): the next levels settle meanwhile. */
const MODEL_TERRAIN_DELAY_MS = 2000;
/**
 * Below this height over a terrain's ground (km), and with the Sun below 35° of elevation, the relief can hide the
 * Sun (ray tests, at most every SUN_RAY_INTERVAL_MS).
 */
const SUN_RAY_ALTITUDE_KM = 8;
const SUN_RAY_MAX_SIN_ELEVATION = Math.sin((35 * Math.PI) / 180);
const SUN_RAY_INTERVAL_MS = 150;
/** The path driven is rebuilt on the ground drawn at most this often (ms). */
const TRAVERSE_REBUILD_MS = 1500;
/** Terrain within this distance of the camera (km) is loaded and drawn. */
const TERRAIN_NEAR_KM = 400;
const SITE_MARKER_LIFT_KM = 0.001;
/** Gap under a site's model (5 cm): see siteModelScene. */
const SITE_MODEL_CLEARANCE_KM = 5e-5;

export class PlanetaryView implements View {
  readonly id: 'moon' | 'mars';
  readonly limits: { minDistanceKm: number; maxDistanceKm: number };
  readonly bodyRadiusKm: number;
  readonly homeDistanceKm: number;
  /** URL `cam=earth`: the default viewpoint on the Earth's side. */
  private readonly homeFromEarth: boolean;
  readonly farKm: number;

  private readonly R: number;
  private readonly missions: readonly Mission[];
  private readonly sites: readonly LandingSite[];
  private readonly body: BodyMesh;
  private readonly surface: ProgressiveTexture;
  private readonly earth: BodyMesh | undefined;
  private readonly missionGroup = new Group();
  private readonly siteGroup = new Group();
  /**
   * The site markers and ring, stored relative to the camera's place in the body frame (this group's position):
   * Float32 positions ~3400 km from the centre are 0.2 m apart, and jittered on screen a few metres away.
   */
  private readonly siteAnchor = new Group();
  /** The selected site's ring, body frame (km). */
  private siteRingBodyKm: Vec3 | undefined;
  private readonly missionMarkers: MarkerPoints;
  private readonly siteMarkers: MarkerPoints;
  private readonly missionRing: SelectionMarker;
  private readonly siteRing: SelectionMarker;
  private readonly labels = new LabelLayer();
  private readonly panel: BodyPanel;
  private readonly detail: DetailPanel;
  private readonly tracked: Tracked[] = [];
  private readonly colors = new Map<string, string>();
  private readonly siteBodyKm: Vec3[];
  /** Live rover positions (by site id) when a feed dataset is published. */
  private rovers: RoverPositions = {};
  /** The live rovers' paths driven (`mars.rovers` entry field `traverses`), loaded when a rover is selected. */
  private traversesFile: DatasetEntry['traverses'];
  /** Paths driven by mission id, once loaded (live ones from the data, finished ones from public/traverses/). */
  private readonly traverses = new Map<string, RoverTraverses[string]>();
  /** Files requested (or failed): the data file as `data`, static ones by path. */
  private readonly traverseRequests = new Set<string>();
  /** The selected rover's path, and its mission. */
  private traverse: { mission: string; line: TraverseLine } | undefined;
  /** URL `trav=0`: the paths driven are hidden. */
  private traversesVisible = true;
  /** Real terrain: the patch drawn (at most one: the sites are far apart), and the indexes loaded by id. */
  private terrain: TerrainPatch | undefined;
  private readonly terrainIndexes = new Map<string, Promise<TerrainIndex | undefined>>();
  /** Requests a terrain patch at most once at a time. */
  private terrainPending = false;
  private readonly terrainFailed = new Set<string>();
  /** The path driven follows the ground drawn, rebuilt at most this often while tiles change (ms). */
  private traverseDirty = false;
  private traverseBuiltMs = 0;
  /** Camera position in the body frame at the last frame (km). */
  private cameraBodyKm: Vec3 = [0, 0, 0];
  private terrainLastMs = 0;
  /** The ground under the sites changed (terrain tiles): their positions and the path are recomputed. */
  private groundDirty = false;
  private groundCheckedMs = 0;
  private siteScene: Vec3[] = [];
  private earthScene: Vec3 = [0, 0, 0];
  private bodyScene: Quat = { x: 0, y: 0, z: 0, w: 1 };
  /** Unit direction of the Sun (scene frame). */
  private sunScene: Vec3 = [1, 0, 0];
  /** Sun centre in the scene frame (km), drawn at its true distance. */
  private sunSceneKm: Vec3 = [1.496e8, 0, 0];
  private readonly distantSun: DistantSun;
  private readonly sky: AtmosphereSky | undefined;
  private readonly sunRays = { atMs: -Infinity, visible: 1 };
  /** NASA 3D model of the selected orbiter or rover, drawn once it covers a few pixels. */
  private sceneModel!: SceneModel;
  private bodyQ: Quat = { x: 0, y: 0, z: 0, w: 1 };
  private tdbJd = 0;
  private originKm: Vec3 = [0, 0, 0];
  private selection: Selection;
  private sitesVisible = true;
  /** Only the sites of this kind exist in the view (URL `sites=<type>`, e.g. `crewed` for the Apollo sites). */
  private readonly siteKind: LandingSiteType | undefined;
  private lastTrajectoryWallMs = -Infinity;
  private lastEpoch = -1;
  /** Missions unticked in the panel: no marker, trajectory, label or picking (URL `hide`). */
  private hiddenMissions: ReadonlySet<string> = new Set();
  private disposed = false;
  /** Frame the selection once its position is known (next update). */
  private pendingFrame = false;
  private readonly loadedData = new Map<string, string>();
  /** Ephemerides loaded (or failed): a framing request without a position can be dropped. */
  private ephemeridesSettled = false;
  private readonly v = new Vector3();

  constructor(
    private readonly host: ViewHost,
    private readonly config: PlanetaryConfig,
  ) {
    const R = config.radiusKm;
    this.R = R;
    this.id = config.id;
    this.limits = { minDistanceKm: R * 1.02, maxDistanceKm: config.maxDistanceKm };
    this.bodyRadiusKm = R;
    this.homeDistanceKm = config.homeDistanceKm;
    this.homeFromEarth = host.initialParams.get('cam') === 'earth';
    // Up to the Sun, drawn at its true distance (~1.53e8 km from the Moon, ~2.5e8 km from Mars).
    this.farKm = Math.max(config.farKm, config.sunMaxDistanceKm);
    this.missions = config.missions;
    const kind = LandingSiteTypeSchema.safeParse(host.initialParams.get('sites'));
    this.siteKind = kind.success ? kind.data : undefined;
    this.sites = config.sites.sites.filter((s) => !this.siteKind || s.type === this.siteKind);

    const renderer = host.renderer;
    const anisotropy = renderer.renderer.capabilities.getMaxAnisotropy();
    const black = placeholderTexture([0, 0, 0]);
    this.surface = progressiveTexture({
      baseUrl: host.baseUrl,
      body: config.id,
      name: config.texture.name,
      maxTextureSize: renderer.maxTextureSize,
      anisotropy,
      placeholderRgb: config.texture.placeholderRgb,
      onUpdate: (tex) => this.body.setDayMap(tex),
    });
    this.body = new BodyMesh({
      name: config.id,
      radiusKm: R,
      dayMap: this.surface.initial,
      nightMap: black,
      ambient: config.ambient,
      relief: reliefStrength(config.id),
      ...(config.atmosphere
        ? { atmosphereColor: config.atmosphere.color, atmosphereStrength: config.atmosphere.strength }
        : {}),
    });
    attachRelief(this.body, config.id, renderer, host.baseUrl);
    this.siteBodyKm = this.sites.map((site) => this.siteSurfaceKm(site.latDeg, site.lonDeg));
    this.earth = config.earthFromBodyKm ? createEarthMesh(renderer, host.baseUrl) : undefined;
    renderer.scene.add(this.body.mesh, this.missionGroup);
    if (this.earth) renderer.scene.add(this.earth.mesh);

    const drawable = this.missions.filter((m) => m.ephemeris === 'horizons');
    // No GPU depth test: a screen-sized sprite has a single depth and would be half-buried in the curved
    // surface when seen from afar. Occlusion by the body is computed on the CPU instead (placeOrigin).
    this.missionMarkers = new MarkerPoints(Math.max(1, drawable.length), 11, {
      depthTest: false,
    });
    this.missionGroup.add(this.missionMarkers.points);
    const grey = placeholderTexture([150, 140, 130]);
    drawable.forEach((mission, index) => {
      const natural = mission.objectType === 'natural';
      const color = mission.color ?? (natural ? NATURAL_COLOR : DEFAULT_MISSION_COLOR);
      this.colors.set(mission.id, color);
      const line = new Line(
        new BufferGeometry(),
        new LineBasicMaterial({ color, transparent: true, opacity: 0.55 }),
      );
      line.frustumCulled = false;
      this.missionGroup.add(line);
      const mesh =
        natural && mission.radiusKm
          ? new BodyMesh({
              name: mission.id,
              radiusKm: mission.radiusKm,
              dayMap: grey,
              nightMap: black,
              ambient: 0.05,
            })
          : undefined;
      if (mesh) {
        renderer.scene.add(mesh.mesh);
        // Irregular moons (Phobos, Deimos): NASA shape model and map instead of the grey sphere.
        if (modelFor(`mission:${mission.id}`)?.body) {
          void loadBodyShape(host.baseUrl, `${modelFor(`mission:${mission.id}`)?.id}`).then((shape) => {
            if (!shape || this.disposed) return;
            mesh.setGeometry(shape.geometry);
            if (shape.map) mesh.setDayMap(shape.map);
          });
        }
      }
      this.tracked.push({
        mission,
        index,
        track: this.makeTrack(mission, undefined),
        main: undefined,
        past: undefined,
        entry: undefined,
        line,
        mesh,
        sample: { kind: 'none', state: undefined, beyondS: 0 },
        scene: undefined,
      });
    });
    this.missionRing = new SelectionMarker();
    this.missionGroup.add(this.missionRing.points);

    this.siteMarkers = new MarkerPoints(Math.max(1, this.sites.length), 8, { depthTest: false });
    this.sites.forEach((s, i) => this.siteMarkers.setColor(i, SITE_COLORS[s.type]));
    this.siteRing = new SelectionMarker({ surface: true });
    this.siteAnchor.add(this.siteMarkers.points, this.siteRing.points);
    this.siteGroup.add(this.siteAnchor);
    this.body.mesh.add(this.siteGroup);

    this.hiddenMissions = parseHiddenMissions(host.initialParams, this.missions);
    this.sceneModel = new SceneModel(renderer.scene, renderer.renderer, host.baseUrl);
    this.distantSun = new DistantSun(renderer.scene, SUN_RADIUS_KM);
    this.sky = config.atmosphere?.sky ? new AtmosphereSky(config.atmosphere.sky) : undefined;
    if (this.sky) renderer.scene.add(this.sky.mesh);
    this.panel = new BodyPanel(
      host.i18n,
      { panel: config.keys.panel, sites: config.keys.sites, showSites: config.keys.showSites },
      this.missions,
      this.sites,
      this.colors,
      (m) => m.ephemeris === 'horizons',
      {
        onSelectMission: (m) => this.select({ kind: 'mission', mission: m }, { focus: true, frame: true }),
        onSelectSite: (s) => this.select({ kind: 'site', site: s }, { focus: true, frame: true }),
        onToggleSites: (visible) => {
          this.sitesVisible = visible;
          this.siteGroup.visible = visible;
          this.refreshLabels();
          host.syncUrl();
        },
        onMissionVisibility: (hidden) => {
          this.hiddenMissions = new Set(hidden);
          const sel = this.selection;
          if (sel?.kind === 'mission' && hidden.has(sel.mission.id)) this.select(undefined);
          this.lastTrajectoryWallMs = -Infinity;
          host.syncUrl();
        },
      },
      this.hiddenMissions,
    );
    this.panel.visible = window.matchMedia('(min-width: 900px)').matches;
    this.detail = new DetailPanel(host.i18n, {
      onClose: () => this.select(undefined),
      onToggleFollow: () => (host.follow.active ? host.follow.stop() : this.startFollowing()),
    });
    host.mount(this.panel.element);
    host.mount(this.detail.element);
    host.mount(this.labels.element);
    host.setPanelToggle(
      'toolbar.missions',
      () => {
        this.panel.visible = !this.panel.visible;
        return this.panel.visible;
      },
      this.panel.visible,
    );
    host.i18n.onChange(() => {
      if (!this.disposed) this.refreshLabels();
    });
    this.refreshLabels();

    this.restoreFromUrl(host.initialParams);
    void this.loadEphemerides();
    if (host.e2e) this.installTestHook();
  }

  cameraObstacles(): readonly CameraObstacle[] {
    const toBody = quatConjugate(this.bodyScene);
    const list: CameraObstacle[] = [
      {
        centreKm: [0, 0, 0],
        // Terrain may rise above the sphere (Gale's Mount Sharp).
        radiusKm:
          this.body.boundingRadiusKm +
          (this.terrain ? Math.max(0, this.terrain.index.heightRangeM[1]) / 1000 : 0),
        surfaceKm: (dir) => {
          const d = quatRotate(toBody, dir);
          return this.terrain?.groundDistanceKm(d) ?? this.body.surfaceUnderKm(d);
        },
      },
    ];
    for (const t of this.tracked) {
      if (t.mesh && t.scene && t.mesh.mesh.visible)
        list.push({ centreKm: t.scene, radiusKm: t.mesh.boundingRadiusKm });
    }
    if (this.earth) list.push({ centreKm: this.earthScene, radiusKm: this.earth.radiusKm });
    return list;
  }

  bodyOrientation(date: Date): Quat {
    return bodyOrientationEqj(this.config.body, date);
  }

  /** Default viewpoint (body-fixed). With `homeFacesSun`, it looks at the day side, 30° after the subsolar meridian. */
  get homeDirectionBody(): Vec3 {
    const base = this.config.homeDirectionBody;
    const date = this.host.clock.nowUtc();
    // URL `cam=earth`: seen from the Earth's side (the Moon's phase as we see it).
    if (this.homeFromEarth && this.config.earthFromBodyKm)
      return normalize(
        quatRotate(quatConjugate(this.bodyOrientation(date)), this.config.earthFromBodyKm(date)),
      );
    if (!this.config.homeFacesSun) return base;
    const sunBody = quatRotate(quatConjugate(this.bodyOrientation(date)), this.config.sunFromBodyKm(date));
    const lonRad = Math.atan2(sunBody[1], sunBody[0]) + 30 * DEG_TO_RAD;
    return latLonToUnit(Math.asin(Math.max(-1, Math.min(1, base[2]))), lonRad);
  }

  update(f: ViewFrame): void {
    const date = new Date(f.nowMs);
    this.tdbJd = utcToTdbJd(date);
    this.bodyQ = f.bodyQ;
    const sceneQ = f.sceneFromInertial;
    this.bodyScene = quatMultiply(sceneQ, f.bodyQ);

    this.sunSceneKm = quatRotate(sceneQ, this.config.sunFromBodyKm(date));
    const sun = normalize(this.sunSceneKm);
    this.sunScene = sun;
    this.body.setOrientation(this.bodyScene);
    this.body.setSunDirection(sun);
    if (this.earth && this.config.earthFromBodyKm) {
      this.earth.setSunDirection(sun);
      this.earthScene = quatRotate(sceneQ, this.config.earthFromBodyKm(date));
      this.earth.setOrientation(quatMultiply(sceneQ, earthOrientation(date)));
    }
    this.missionGroup.quaternion.set(sceneQ.x, sceneQ.y, sceneQ.z, sceneQ.w);

    for (const t of this.tracked) {
      this.loadPastIfNeeded(t);
      t.sample = t.track.sample(this.tdbJd);
      const s = t.sample.state;
      if (s && !this.hiddenMissions.has(t.mission.id)) {
        this.missionMarkers.setColor(
          t.index,
          this.colors.get(t.mission.id) ?? DEFAULT_MISSION_COLOR,
          t.sample.kind === 'extrapolated' ? 0.45 : 1,
        );
        t.scene = quatRotate(sceneQ, s.posKm);
      } else {
        t.scene = undefined;
      }
      t.mesh?.setSunDirection(sun);
      // Natural satellites are tidally locked: body x axis towards the planet, z along the orbit normal.
      if (t.mesh && s) {
        const x = normalize(scale(s.posKm, -1));
        const z = normalize(cross(s.posKm, s.velKmS));
        t.mesh.setOrientation(quatMultiply(sceneQ, quatFromBasis(x, cross(z, x), z)));
      }
      if (t.mesh) t.mesh.mesh.visible = t.scene !== undefined;
    }
    this.siteScene = this.siteBodyKm.map((p) => quatRotate(this.bodyScene, p));

    // Trajectories are drawn relative to their spacecraft, densified around it: the selected one (which the
    // camera may follow closely) every frame, the others a few times per second.
    const wall = performance.now();
    const all = f.clockEpoch !== this.lastEpoch || wall - this.lastTrajectoryWallMs > TRAJECTORY_REFRESH_MS;
    if (all) {
      this.lastEpoch = f.clockEpoch;
      this.lastTrajectoryWallMs = wall;
    }
    this.refreshTrajectories(!all);

    const sel = this.selection;
    const selTracked = sel?.kind === 'mission' ? this.trackedFor(sel.mission.id) : undefined;
    this.missionRing.set(selTracked?.scene ? selTracked.sample.state?.posKm : undefined);
    this.siteRingBodyKm = sel?.kind === 'site' ? this.siteBodyKm[this.sites.indexOf(sel.site)] : undefined;
    if (this.pendingFrame) {
      const pos = this.scenePositionOf(sel);
      if (pos) this.host.frameObject(pos);
      // Wait for the ephemerides (a selection from the URL precedes them); objects without a 3D position once
      // they are loaded cannot be framed: give up rather than wait forever.
      if (pos || this.ephemeridesSettled) this.pendingFrame = false;
    }
  }

  placeOrigin(originKm: Vec3): void {
    this.originKm = originKm;
    this.body.mesh.position.set(-originKm[0], -originKm[1], -originKm[2]);
    this.placeTerrain(originKm);
    // High-detail surface (8k, 7–29 MB) once the camera is within one radius of the surface, high tier only.
    if (length(originKm) < 2 * this.config.radiusKm && quality().textures8k) this.surface.requestDetail();
    if (this.earth) {
      const e = sub(this.earthScene, originKm);
      this.earth.mesh.position.set(e[0], e[1], e[2]);
    }
    this.missionGroup.position.set(-originKm[0], -originKm[1], -originKm[2]);
    this.distantSun.place(this.sunSceneKm, originKm);
    for (const t of this.tracked) {
      const p = t.sample.state?.posKm;
      if (p && t.scene && !this.hidden(t.scene)) {
        this.missionMarkers.setPosition(t.index, p[0], p[1], p[2]);
      } else {
        this.missionMarkers.hide(t.index);
      }
      if (t.mesh && t.scene) {
        const r = sub(t.scene, originKm);
        t.mesh.mesh.position.set(r[0], r[1], r[2]);
      }
    }
    // A followed natural satellite seen large: no marker or ring over its disc (as for its label).
    const sel = this.selection;
    const selNatural = sel?.kind === 'mission' ? this.trackedFor(sel.mission.id) : undefined;
    if (selNatural?.mesh && this.followedNamesItself(selNatural)) {
      this.missionMarkers.hide(selNatural.index);
      this.missionRing.set(undefined);
    }
    this.missionMarkers.commit();
    const anchor = quatRotate(quatConjugate(this.bodyScene), originKm);
    this.siteAnchor.position.set(anchor[0], anchor[1], anchor[2]);
    this.siteRing.set(this.siteRingBodyKm && sub(this.siteRingBodyKm, anchor));
    this.sites.forEach((_, i) => {
      const scene = this.siteScene[i];
      const p = this.siteBodyKm[i];
      const shown = p && scene && !this.hidden(scene);
      if (shown) this.siteMarkers.setPosition(i, p[0] - anchor[0], p[1] - anchor[1], p[2] - anchor[2]);
      else this.siteMarkers.hide(i);
      if (this.selection?.kind === 'site' && this.selection.site === this.sites[i])
        this.siteRing.setOccluded(!shown);
    });
    this.siteMarkers.commit();
    this.placeModel(originKm);
    this.placeLabels();
  }

  /**
   * The selected orbiter's or rover's 3D model, in place of its marker when close. Orbiters: the model's nadir
   * axis towards the body, then the Sun; rovers: upright on the local vertical, front towards north.
   */
  private placeModel(originKm: Vec3): void {
    const sel = this.selection;
    // Around a selected site, the ground is drawn at full precision (a rover would flicker through the sphere).
    this.body.setLocalPatch(sel?.kind === 'site' ? this.siteBodyKm[this.sites.indexOf(sel.site)] : undefined);
    this.placeTraverse(originKm);
    const camera = this.host.renderer.camera;
    const focalPx = this.host.renderer.canvas.clientHeight / 2 / Math.tan((camera.fov * Math.PI) / 360);
    let entry: ModelEntry | undefined;
    let scene: Vec3 | undefined;
    let q: Quat = { x: 0, y: 0, z: 0, w: 1 };
    let hideMarker = (): void => undefined;
    if (sel?.kind === 'mission') {
      const t = this.trackedFor(sel.mission.id);
      // Natural bodies draw their model through their BodyMesh.
      const found = modelFor(`mission:${sel.mission.id}`);
      entry = found?.body ? undefined : found;
      scene = t?.scene;
      if (t && scene && entry) {
        q = alignAxes(
          axisVector(entry.nadirAxis ?? '-y'),
          normalize(scale(scene, -1)),
          axisVector(entry.sunAxis ?? '+z'),
          this.sunScene,
        );
        hideMarker = () => {
          this.missionMarkers.hide(t.index);
          this.missionMarkers.commit();
          this.missionRing.set(undefined);
        };
      }
    } else if (sel?.kind === 'site') {
      const i = this.sites.indexOf(sel.site);
      entry = modelFor(`site:${sel.site.id}`);
      scene = entry ? this.siteModelScene(i, entry) : undefined;
      // A model on a terrain still arriving waits for a first tile under it (its marker shows meanwhile).
      if (scene && !this.siteModelDue(i)) scene = undefined;
      if (scene && entry) {
        // Facing along its last metres driven when its path is known, else north.
        const forward = quatRotate(this.bodyScene, this.siteForwardBody(i) ?? [0, 0, 1]);
        q = alignAxes(
          axisVector(entry.nadirAxis ?? '-y'),
          normalize(scale(scene, -1)),
          axisVector(entry.forwardAxis ?? '+z'),
          forward,
        );
        hideMarker = () => {
          this.siteMarkers.hide(i);
          this.siteMarkers.commit();
          this.siteRing.set(undefined);
        };
      }
    }
    const shown = this.sceneModel.update(
      scene ? entry : undefined,
      scene ? sub(scene, originKm) : undefined,
      q,
      this.sunScene,
      focalPx,
      // Orbiters only: a site may sit below the mean radius (Jezero), and the ground shows its night anyway.
      scene && sel?.kind !== 'site'
        ? {
            centreKm: scale(originKm, -1),
            radiusKm: this.config.radiusKm,
            sunDistanceKm: length(sub(this.sunSceneKm, scene)),
          }
        : undefined,
    );
    // The labels behind the model go too.
    this.labels.occluders =
      shown && scene && entry
        ? [
            {
              centreKm: scene,
              radiusKm: (entry.sizeM / 1000) * 0.6,
              hides: (cameraKm, pointKm, key) => this.sceneModel.hides(cameraKm, pointKm, scene, key),
            },
          ]
        : [];
    if (shown && scene && entry) {
      hideMarker();
      this.hideBehindModel(originKm, scene);
    }
    // The Sun's glare: the body, its moons and the Earth in front of it, the selected model and, low over a
    // terrain, its relief.
    this.distantSun.glare.update(
      originKm,
      this.sunSceneKm,
      this.cameraObstacles(),
      shown && scene && entry ? (p) => this.sceneModel.blocks(originKm, p, scene) : undefined,
      this.terrainSunVisible(originKm),
    );
    this.updateSky(originKm);
  }

  /**
   * Share of the Sun's disc the terrain's relief leaves in sight (1 when not tested): rays towards 9 points of
   * the disc while the camera is low over a terrain and the Sun low enough for a rim or a mountain to hide it,
   * recomputed every SUN_RAY_INTERVAL_MS (the glare changes slowly; each test walks ~100 ground lookups).
   */
  private terrainSunVisible(originKm: Vec3): number {
    const terrain = this.terrain;
    if (!terrain) return 1;
    const now = performance.now();
    if (now - this.sunRays.atMs < SUN_RAY_INTERVAL_MS) return this.sunRays.visible;
    this.sunRays.atMs = now;
    this.sunRays.visible = 1;
    const toBody = quatConjugate(this.bodyScene);
    const fromKm = quatRotate(toBody, originKm);
    const up = normalize(fromKm);
    const ground = terrain.groundDistanceKm(up);
    if (ground === undefined || length(fromKm) - ground > SUN_RAY_ALTITUDE_KM) return 1;
    const toSun = normalize(sub(this.sunSceneKm, originKm));
    if (dot(normalize(originKm), toSun) > SUN_RAY_MAX_SIN_ELEVATION) return 1;
    const topKm = this.config.radiusKm + Math.max(0, terrain.index.heightRangeM[1]) / 1000;
    const samples = sunDiscSamples(originKm, this.sunSceneKm, SUN_RADIUS_KM);
    const hidden = samples.filter((p) =>
      terrain.rayHitsGround(fromKm, quatRotate(toBody, normalize(sub(p, originKm))), topKm),
    ).length;
    this.sunRays.visible = 1 - hidden / samples.length;
    return this.sunRays.visible;
  }

  /** Daytime sky low in the atmosphere (Mars), which also softens the Sun's glare. */
  private updateSky(originKm: Vec3): void {
    const sky = this.sky;
    const atmosphere = this.config.atmosphere;
    if (!sky || !atmosphere?.scaleHeightKm) return;
    const altitudeKm = length(originKm) - this.config.radiusKm;
    sky.update(
      normalize(originKm),
      normalize(sub(this.sunSceneKm, originKm)),
      skyDensity(altitudeKm, atmosphere.scaleHeightKm),
    );
    this.distantSun.glare.haze = sky.density;
  }

  /**
   * Markers drawn without depth test (sites, other spacecraft) would show through a 3D model: hide those its
   * mesh covers.
   */
  private hideBehindModel(originKm: Vec3, modelScene: Vec3): void {
    const behind = (p: Vec3, key: string): boolean => this.sceneModel.hides(originKm, p, modelScene, key);
    let sites = false;
    this.sites.forEach((site, i) => {
      const p = this.siteScene[i];
      if (p && behind(p, `s:${site.id}`)) {
        this.siteMarkers.hide(i);
        sites = true;
      }
    });
    if (sites) this.siteMarkers.commit();
    let missions = false;
    for (const t of this.tracked) {
      if (t.scene && t.scene !== modelScene && behind(t.scene, `m:${t.mission.id}`)) {
        this.missionMarkers.hide(t.index);
        missions = true;
      }
    }
    if (missions) this.missionMarkers.commit();
  }

  uiTick(): void {
    this.renderDetail(false);
  }

  click(xCss: number, yCss: number, double: boolean): void {
    let best: { sel: Selection; d: number; depth: number } | undefined;
    const consider = (sel: Selection, scene: Vec3 | undefined): void => {
      const p = scene && this.project(scene);
      if (!scene || !p) return;
      const d = Math.hypot(p.x - xCss, p.y - yCss);
      if (d > pickRadiusPx(PICK_RADIUS_PX)) return;
      const depth = length(sub(scene, this.originKm));
      // Objects overlapping on screen (within a few pixels): the one in front wins.
      const better = !best || (Math.abs(d - best.d) < 3 ? depth < best.depth : d < best.d);
      if (better) best = { sel, d, depth };
    };
    for (const t of this.tracked) consider({ kind: 'mission', mission: t.mission }, t.scene);
    if (this.sitesVisible)
      this.sites.forEach((s, i) => consider({ kind: 'site', site: s }, this.siteScene[i]));
    if (best) this.select(best.sel, { follow: double });
  }

  dataVersions(): ReadonlyMap<string, string> {
    return this.loadedData;
  }

  writeUrl(p: URLSearchParams): void {
    const sel = this.selection;
    if (sel?.kind === 'mission') p.set('sel', sel.mission.id);
    if (sel?.kind === 'site') p.set('sel', `site:${sel.site.id}`);
    if (!this.sitesVisible) p.set('sites', '0');
    else if (this.siteKind) p.set('sites', this.siteKind);
    if (!this.traversesVisible) p.set('trav', '0');
    writeHiddenMissions(p, this.hiddenMissions, this.missions);
    if (this.homeFromEarth) p.set('cam', 'earth');
  }

  dispose(): void {
    this.disposed = true;
    const scene = this.host.renderer.scene;
    scene.remove(this.body.mesh, this.missionGroup);
    this.sceneModel.dispose();
    this.distantSun.dispose();
    if (this.sky) {
      scene.remove(this.sky.mesh);
      this.sky.dispose();
    }
    this.traverse?.line.dispose();
    this.terrain?.dispose();
    this.body.dispose();
    if (this.earth) {
      scene.remove(this.earth.mesh);
      this.earth.dispose();
    }
    this.missionMarkers.dispose();
    this.siteMarkers.dispose();
    for (const t of this.tracked) {
      t.line.geometry.dispose();
      t.line.material.dispose();
      if (t.mesh) {
        scene.remove(t.mesh.mesh);
        t.mesh.dispose();
      }
    }
    this.labels.dispose();
    delete (window as { __perigeeTest?: unknown }).__perigeeTest;
  }

  // --- internals -----------------------------------------------------------------------------------------

  private makeTrack(
    mission: Mission,
    table: ConstructorParameters<typeof EphemerisTrack>[0],
  ): EphemerisTrack {
    return new EphemerisTrack(table, {
      muKm3S2: this.config.muKm3S2,
      maxExtrapolationDays: mission.lowOrbit
        ? LOW_ORBIT_MAX_EXTRAPOLATION_DAYS
        : HIGH_ORBIT_MAX_EXTRAPOLATION_DAYS,
    });
  }

  /**
   * The mission's 30-day archive, fetched once when the shown date nears the start of its window (half a day
   * before it); until it arrives the position stays "extrapolated", which is true.
   */
  private loadPastIfNeeded(t: Tracked): void {
    const past = t.entry?.past;
    const main = t.main;
    if (!past || !main || t.past || !t.entry || this.tdbJd > t.entry.startTdbJd + 0.5) return;
    t.past = 'loading';
    loadEphemeris(this.host.baseUrl, past).then(
      (table) => {
        if (this.disposed) return;
        t.track = this.makeTrack(t.mission, [table, main]);
        t.past = 'loaded';
        this.loadedData.set(ephemerisPastKey(t.mission.id), past.sha256);
        // Trajectories rebuilt at the next frame (they may now be interpolated).
        this.lastTrajectoryWallMs = -Infinity;
        this.renderDetail(false);
      },
      (err: unknown) => {
        t.past = 'failed';
        console.warn(`Ephemeris archive unavailable: ${t.mission.id}`, err);
      },
    );
  }

  private trackedFor(id: string): Tracked | undefined {
    return this.tracked.find((t) => t.mission.id === id);
  }

  private async loadEphemerides(): Promise<void> {
    const { host } = this;
    host.showNotice(host.i18n.t(this.config.keys.loading));
    try {
      const manifest = await loadManifest(host.baseUrl);
      let oldest: Date | undefined;
      // Each ephemeris on its own: one missing or corrupt file must not hide the others.
      let failed = 0;
      let loaded = 0;
      await Promise.all(
        this.tracked.map(async (t) => {
          const entry = manifest.ephemerides[t.mission.id];
          if (!entry || entry.centralBody !== this.config.centralBody) return;
          let table;
          try {
            table = await loadEphemeris(host.baseUrl, entry);
          } catch (err) {
            failed++;
            console.warn(`Ephemeris unavailable: ${t.mission.id}`, err);
            return;
          }
          if (this.disposed) return;
          loaded++;
          this.loadedData.set(ephemerisKey(t.mission.id), entry.sha256);
          t.track = this.makeTrack(t.mission, table);
          t.entry = entry;
          t.main = table;
          const fetched = new Date(entry.fetchedAt);
          if (!oldest || fetched < oldest) oldest = fetched;
        }),
      );
      if (this.disposed) return;
      if (failed > 0 && loaded === 0) throw new Error(`no ephemeris could be loaded (${failed} failed)`);
      if (this.config.roverFeed) {
        const rovers = await loadOptionalDataset(host.baseUrl, manifest, 'mars.rovers', RoverPositionsSchema);
        if (rovers && !this.disposed) {
          this.loadedData.set(datasetKey('mars.rovers'), rovers.entry.sha256);
          this.traversesFile = rovers.entry.traverses;
          this.applyRovers(rovers.data);
        }
      }
      this.panel.setFetched(oldest);
      host.showNotice(undefined);
      this.ephemeridesSettled = true;
      this.renderDetail(false);
    } catch (err) {
      console.error(err);
      this.ephemeridesSettled = true;
      host.showNotice(host.i18n.t(this.config.keys.unavailable));
    }
  }

  /**
   * Real terrain (effect `terrain`): the patch of the terrain whose centre is nearest the camera, once within
   * TERRAIN_NEAR_KM; it fades out beyond, or when the effect is switched off.
   */
  private placeTerrain(originKm: Vec3): void {
    const terrains = this.config.terrains;
    if (!terrains?.length) return;
    const now = performance.now();
    const dtS = Math.min(0.1, (now - (this.terrainLastMs || now)) / 1000);
    this.terrainLastMs = now;
    const camBody = quatRotate(quatConjugate(this.bodyScene), originKm);
    this.cameraBodyKm = camBody;
    let wanted: TerrainEntry | undefined;
    if (effectEnabled('terrain')) {
      let best = Infinity;
      for (const t of terrains) {
        const c = scale(latLonToUnit(t.centre.latDeg * DEG_TO_RAD, t.centre.lonDeg * DEG_TO_RAD), this.R);
        const d = length(sub(camBody, c));
        if (d < TERRAIN_NEAR_KM && d < best) {
          best = d;
          wanted = t;
        }
      }
    }
    const current = this.terrain;
    if (current && current.index.id !== wanted?.id) current.release();
    else if (current) current.retain();
    if (!current && wanted && !this.terrainPending) {
      this.terrainPending = true;
      void this.terrainFor(wanted).then((patch) => {
        this.terrainPending = false;
        if (!patch) this.terrainFailed.add(wanted.id);
        if (!patch || this.disposed || this.terrain) {
          patch?.dispose();
          return;
        }
        this.terrain = patch;
        this.body.mesh.add(patch.group);
        patch.onChange = () => {
          this.groundDirty = true;
        };
      });
    }
    const patch = this.terrain;
    if (!patch) return;
    const camera = this.host.renderer.camera;
    const focalPx = this.host.renderer.canvas.clientHeight / 2 / Math.tan((camera.fov * Math.PI) / 360);
    // The tiles under a selected site (a followed rover) come first.
    const sel = this.selection;
    const siteBody = sel?.kind === 'site' ? this.siteBodyKm[this.sites.indexOf(sel.site)] : undefined;
    patch.focus = siteBody ? normalize(siteBody) : undefined;
    patch.update(camBody, focalPx, dtS, this.body.hasRelief);
    // The body leaves the square to the terrain (slightly inside its edge, where both draw the same ground).
    this.body.setTerrainCut(patch.frame, patch.tanHalf * 0.999, patch.fade);
    if (patch.finished) {
      this.body.setTerrainCut(undefined);
      patch.dispose();
      this.terrain = undefined;
      this.groundDirty = true;
    }
    // Sites, rover and path follow the ground drawn, at most a few times a second.
    if (this.groundDirty && now - this.groundCheckedMs > 300) {
      this.groundDirty = false;
      this.groundCheckedMs = now;
      this.refreshGround();
    }
    if (this.traverseDirty && this.traverse && now - this.traverseBuiltMs > TRAVERSE_REBUILD_MS) {
      this.traverseDirty = false;
      this.traverse.line.dispose();
      this.traverse = undefined;
    }
  }

  /** A new patch of the terrain (its index loaded once; undefined when unavailable). */
  private async terrainFor(entry: TerrainEntry): Promise<TerrainPatch | undefined> {
    const base = this.host.baseUrl;
    let p = this.terrainIndexes.get(entry.id);
    if (!p) {
      const url = assetUrl(base, `terrain/${entry.id}/terrain.json`);
      p = fetch(url)
        .then(async (res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
          return TerrainIndexSchema.parse(await res.json());
        })
        .catch((err: unknown) => {
          console.warn(`Terrain ${entry.id} unavailable:`, err);
          return undefined;
        });
      this.terrainIndexes.set(entry.id, p);
    }
    const index = await p;
    if (!index || this.disposed) return undefined;
    return new TerrainPatch(
      index,
      (file) => `${assetUrl(base, `terrain/${entry.id}/${file}`)}?v=${index.version}`,
      (dir, angle) => this.body.facetsNear(dir, angle),
      this.body.mesh.material.uniforms,
      this.host.renderer.renderer.capabilities.getMaxAnisotropy(),
      quality().tier === 'high',
    );
  }

  /**
   * Closest approach for a camera turning around the body's centre, over a terrain: its drawn ground under the
   * camera plus a clearance, rising back to the usual minimum within TERRAIN_APPROACH_KM of the square's edge
   * (undefined away from a terrain: the view's usual limits).
   */
  closestApproachKm(): { minDistanceKm: number; surfaceRadiusKm: number } | undefined {
    const patch = this.terrain;
    if (!patch || patch.fade <= 0) return undefined;
    const cam = this.cameraBodyKm;
    const r = length(cam);
    if (r <= 0) return undefined;
    const up = scale(cam, 1 / r);
    const ground = patch.groundDistanceKm(up) ?? this.body.surfaceUnderKm(up);
    // Distance outside the square, along the ground (km): 0 inside.
    const local = dirToLocal(patch.frame, up);
    const half = patch.index.sizeM / 2000;
    const outKm = local
      ? Math.max(0, Math.abs(local[0]) / 1000 - half, Math.abs(local[1]) / 1000 - half)
      : Infinity;
    const t = Math.min(1, outKm / TERRAIN_APPROACH_KM);
    const w = t * t * (3 - 2 * t);
    const near = ground + TERRAIN_CLEARANCE_KM;
    return {
      minDistanceKm: near + (this.limits.minDistanceKm - near) * w,
      surfaceRadiusKm: ground + (this.R - ground) * w,
    };
  }

  /** The drawn ground moved (terrain tiles changed): sites, rovers and the path driven are placed again. */
  private refreshGround(): void {
    this.sites.forEach((site, i) => {
      const live = this.rovers[site.id];
      this.siteBodyKm[i] = this.siteSurfaceKm(live?.latDeg ?? site.latDeg, live?.lonDeg ?? site.lonDeg);
    });
    if (this.traverse) this.traverseDirty = true;
  }

  /** Headings read from the paths driven, by site index, with the position they were read at. */
  private readonly siteHeadings = new Map<number, { key: string; forward: Vec3 | undefined }>();

  /**
   * Which way a rover's model faces (body frame, unit, horizontal): along the end of its path driven, from the
   * point nearest its position; undefined without a path (yet) or off it.
   */
  private siteForwardBody(i: number): Vec3 | undefined {
    const site = this.sites[i];
    const body = this.siteBodyKm[i];
    // Rovers only (Ingenuity shares Perseverance's mission, not its path).
    const owner = site?.type === 'rover-last-known' ? this.traverseSite(site) : undefined;
    if (!body || !owner?.mission) return undefined;
    // The path is needed for the heading even with its line hidden.
    this.loadTraverse(owner);
    const path = this.traverses.get(owner.mission);
    if (!path) return undefined;
    const up = normalize(body);
    const key = `${path.lonLatDeg.length},${up.join(',')}`;
    const cached = this.siteHeadings.get(i);
    if (cached?.key === key) return cached.forward;
    const latRad = Math.asin(Math.max(-1, Math.min(1, up[2])));
    const lonRad = Math.atan2(up[1], up[0]);
    const h = pathHeading(
      path.lonLatDeg,
      latRad * RAD_TO_DEG,
      lonRad * RAD_TO_DEG,
      this.config.radiusKm * 1000,
    );
    let forward: Vec3 | undefined;
    if (h) {
      const east: Vec3 = [-Math.sin(lonRad), Math.cos(lonRad), 0];
      const north: Vec3 = [
        -Math.sin(latRad) * Math.cos(lonRad),
        -Math.sin(latRad) * Math.sin(lonRad),
        Math.cos(latRad),
      ];
      forward = normalize(add(scale(east, h[0]), scale(north, h[1])));
    }
    this.siteHeadings.set(i, { key, forward });
    return forward;
  }

  /** The site of this site's mission that carries its path driven (a rover's landing site shares it). */
  private traverseSite(site: LandingSite): LandingSite | undefined {
    const mission = site.mission;
    if (mission === undefined) return undefined;
    return this.sites.find(
      (s) => s.mission === mission && ((s.feed?.traverse && this.traversesFile) || s.traverse),
    );
  }

  /**
   * The selected rover's path driven, on the ground actually drawn: built once the local patch is around the
   * selected site (the path lies within a few kilometres of it), raised for the camera's distance.
   */
  private placeTraverse(originKm: Vec3): void {
    const sel = this.selection;
    const owner = sel?.kind === 'site' && this.traversesVisible ? this.traverseSite(sel.site) : undefined;
    const mission = owner?.mission;
    if (owner) this.loadTraverse(owner);
    const data = mission ? this.traverses.get(mission) : undefined;
    if (this.traverse && this.traverse.mission !== (data ? mission : undefined)) {
      this.traverse.line.dispose();
      this.traverse = undefined;
    }
    if (!mission || !data) return;
    if (!this.traverse) {
      const line = new TraverseLine(
        data.lonLatDeg,
        (up) => this.terrain?.groundDistanceKm(up) ?? this.body.surfaceUnderKm(up),
        SITE_COLORS['rover-last-known'],
        data.breaks,
      );
      this.siteGroup.add(line.line);
      this.traverse = { mission, line };
      this.traverseBuiltMs = performance.now();
    }
    const centre = quatRotate(this.bodyScene, this.traverse.line.centreKm);
    this.traverse.line.setViewDistance(length(sub(centre, originKm)));
  }

  /** Requests the file holding this site's path driven, once. An enhancement: a failure is only logged. */
  private loadTraverse(owner: LandingSite): void {
    const live = owner.feed?.traverse ? this.traversesFile : undefined;
    const path = live ? 'data' : owner.traverse?.path;
    if (!path || this.traverseRequests.has(path)) return;
    this.traverseRequests.add(path);
    const { baseUrl } = this.host;
    const loaded: Promise<[string, RoverTraverses[string]][]> = live
      ? loadDataFile(baseUrl, live, RoverTraversesSchema).then((bySite) =>
          this.sites.flatMap((s): [string, RoverTraverses[string]][] => {
            const t = bySite[s.id];
            return t && s.mission ? [[s.mission, joinLivePosition(t, this.rovers[s.id])]] : [];
          }),
        )
      : fetch(assetUrl(baseUrl, path))
          .then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status} for ${path}`);
            return res.json();
          })
          .then((json: unknown) => {
            const t = RoverTraversesSchema.parse({ t: json })['t'];
            return t && owner.mission ? [[owner.mission, t]] : [];
          });
    loaded
      .then((entries) => {
        if (this.disposed) return;
        for (const [mission, t] of entries) this.traverses.set(mission, t);
        this.renderDetail(false);
      })
      .catch((err: unknown) => console.warn('Rover path driven unavailable:', err));
  }

  private applyRovers(rovers: RoverPositions): void {
    this.rovers = rovers;
    this.sites.forEach((site, i) => {
      const p = rovers[site.id];
      if (p) this.siteBodyKm[i] = this.siteSurfaceKm(p.latDeg, p.lonDeg);
    });
  }

  /**
   * Where a site's model stands (scene frame): on the surface actually drawn, its lowest point (a rover's wheels)
   * on the ground, raised by a few centimetres: the model stands upright along the radial while the facet under
   * it tilts by up to π/192, so without it a wheel dips into the ground and flickers as the view turns. The
   * model, the follow camera and the framing use this point.
   */
  private siteModelScene(i: number, entry: ModelEntry): Vec3 | undefined {
    const body = this.siteBodyKm[i];
    if (!body) return undefined;
    const up = normalize(body);
    const below = this.sceneModel.extentAlongM(axisVector(entry.nadirAxis ?? '-y')) ?? 0;
    return quatRotate(
      this.bodyScene,
      scale(up, this.dampedGroundKm(i, up) + below / 1000 + SITE_MODEL_CLEARANCE_KM),
    );
  }

  /**
   * Whether a site's model can be shown: the site has no terrain (or it is off, or its index failed), or a tile of
   * it is drawn under the model. Shown on the globe first, a rover dropped by hundreds of metres when its terrain came;
   * the finer tiles after that move the ground by metres at most, which the easing absorbs.
   */
  private siteGroundReady(i: number): boolean {
    // Far from it (beyond TERRAIN_NEAR_KM), the model would be a speck anyway: it waits for its terrain.
    const entry = this.siteTerrain(i);
    if (!entry) return true;
    const terrain = this.terrain;
    const body = this.siteBodyKm[i];
    if (!terrain || terrain.index.id !== entry.id || !body) return false;
    return terrain.groundDistanceKm(normalize(body)) !== undefined;
  }

  /** When each site's terrain was first drawn under it (ms, `performance.now()`), while it stays drawn. */
  private readonly groundReadySince = new Map<number, number>();

  /**
   * Whether a site's model shows now: its ground is ready, and on a terrain, MODEL_TERRAIN_DELAY_MS after the first
   * tile under it, so the finer levels arriving just after (metres for Curiosity) are eased while it is hidden.
   */
  private siteModelDue(i: number): boolean {
    if (!this.siteGroundReady(i)) {
      this.groundReadySince.delete(i);
      return false;
    }
    if (!this.siteOnTerrain(i)) return true;
    const now = performance.now();
    const since = this.groundReadySince.get(i) ?? now;
    this.groundReadySince.set(i, since);
    return now - since >= MODEL_TERRAIN_DELAY_MS;
  }

  /** This site's terrain, when it has one that is switched on and has not failed (in reach or not). */
  private siteTerrain(i: number): TerrainEntry | undefined {
    const site = this.sites[i];
    if (!site || !effectEnabled('terrain')) return undefined;
    return this.config.terrains?.find((t) => t.sites.includes(site.id) && !this.terrainFailed.has(t.id));
  }

  private siteOnTerrain(i: number): boolean {
    return this.siteTerrain(i) !== undefined;
  }

  /** Ground under each site's model as last placed, eased towards the drawn ground (see `dampedGroundKm`). */
  private readonly modelGround = new Map<number, { up: Vec3; km: number; atMs: number }>();

  /**
   * The ground under a site's model, eased over GROUND_EASE_S: as finer tiles arrive under a rover, the ground
   * drawn there shifts by centimetres to metres, and the model (and the camera following it) shook with each
   * one. Snaps when the site moves (a new rover position) or on the first placement.
   */
  private dampedGroundKm(i: number, up: Vec3): number {
    const targetKm = this.groundDistanceKm(up);
    // Not eased until its terrain is drawn under it: it starts there, with no glide down from the globe's surface.
    if (!this.siteGroundReady(i)) {
      this.modelGround.delete(i);
      return targetKm;
    }
    const now = performance.now();
    const last = this.modelGround.get(i);
    let km = targetKm;
    if (last && dot(last.up, up) > 1 - 1e-12) {
      const k = Math.exp(-Math.max(0, now - last.atMs) / 1000 / GROUND_EASE_S);
      km = targetKm + (last.km - targetKm) * k;
    }
    this.modelGround.set(i, { up, km, atMs: now });
    return km;
  }

  /** Drawn-surface distance along body-frame directions, cached (sites and rovers rarely move). */
  private readonly groundCache = new Map<string, number>();

  private groundDistanceKm(up: Vec3): number {
    const onTerrain = this.terrain?.groundDistanceKm(up);
    if (onTerrain !== undefined) return onTerrain;
    const key = `${up[0].toFixed(9)},${up[1].toFixed(9)},${up[2].toFixed(9)}`;
    let d = this.groundCache.get(key);
    if (d === undefined) {
      d = this.body.surfaceDistanceKm(up);
      this.groundCache.set(key, d);
    }
    return d;
  }

  /** Marker position of a site (body frame): just above the surface actually drawn. */
  private siteSurfaceKm(latDeg: number, lonDeg: number): Vec3 {
    const up = latLonToUnit(latDeg * DEG_TO_RAD, lonDeg * DEG_TO_RAD);
    return scale(up, this.groundDistanceKm(up) + SITE_MARKER_LIFT_KM);
  }

  private refreshTrajectories(selectedOnly = false): void {
    const sel = this.selection;
    for (const t of this.tracked) {
      if (selectedOnly && !(sel?.kind === 'mission' && sel.mission.id === t.mission.id)) continue;
      const period = t.track.periodS(this.tdbJd);
      const spanS = Math.min(Math.max(period ?? SECONDS_PER_DAY, 3600), 7 * SECONDS_PER_DAY);
      const pts = t.track.trajectory(this.tdbJd, spanS, TRAJECTORY_POINTS);
      // Vertices relative to the spacecraft (Float64 subtraction), the line placed at it: no Float32 jitter
      // when the camera follows it closely, and the line passes exactly through the marker.
      const c: Vec3 = t.sample.state?.posKm ?? [pts[0] ?? 0, pts[1] ?? 0, pts[2] ?? 0];
      const rel = new Float32Array(pts.length);
      for (let i = 0; i < pts.length; i += 3) {
        rel[i] = (pts[i] ?? 0) - c[0];
        rel[i + 1] = (pts[i + 1] ?? 0) - c[1];
        rel[i + 2] = (pts[i + 2] ?? 0) - c[2];
      }
      t.line.position.set(c[0], c[1], c[2]);
      setLinePositions(t.line, rel);
      const selected = this.selection?.kind === 'mission' && this.selection.mission.id === t.mission.id;
      this.styleLine(t, selected);
    }
  }

  /** Visual honesty: solid when interpolated, dashed when extrapolated, grey when only the past is known. */
  private styleLine(t: Tracked, selected: boolean): void {
    const color = this.colors.get(t.mission.id) ?? DEFAULT_MISSION_COLOR;
    const kind = t.sample.kind;
    const wantDashed = kind === 'extrapolated';
    const current = t.line.material;
    if (wantDashed !== current instanceof LineDashedMaterial) {
      current.dispose();
      const dash = this.R * 0.09;
      t.line.material = wantDashed
        ? new LineDashedMaterial({ color, dashSize: dash, gapSize: dash * 0.8, transparent: true })
        : new LineBasicMaterial({ color, transparent: true });
    }
    if (wantDashed) t.line.computeLineDistances();
    const m = t.line.material as LineBasicMaterial | LineDashedMaterial;
    m.color.set(kind === 'hidden' ? '#8a8f98' : color);
    m.opacity = kind === 'hidden' ? 0.35 : selected ? 1 : 0.55;
    t.line.visible = kind !== 'none' && !this.hiddenMissions.has(t.mission.id);
  }

  /** Behind the central body, or behind the Earth (Moon view), as seen from the camera. */
  private hidden(sceneKm: Vec3): boolean {
    return (
      occludedBySphere(this.originKm, sceneKm, this.R) ||
      (this.earth !== undefined &&
        occludedBySphereAt(this.originKm, sceneKm, this.earthScene, this.earth.radiusKm))
    );
  }

  private project(sceneKm: Vec3): { x: number; y: number } | undefined {
    if (this.hidden(sceneKm)) return undefined;
    const r = sub(sceneKm, this.originKm);
    this.v.set(r[0], r[1], r[2]).project(this.host.renderer.camera);
    if (this.v.z > 1 || Math.abs(this.v.x) > 1 || Math.abs(this.v.y) > 1) return undefined;
    const canvas = this.host.renderer.canvas;
    return { x: ((this.v.x + 1) / 2) * canvas.clientWidth, y: ((1 - this.v.y) / 2) * canvas.clientHeight };
  }

  private refreshLabels(): void {
    const lang = this.host.i18n.lang;
    this.labels.setItems([
      ...this.tracked.map((t) => ({
        id: `m:${t.mission.id}`,
        text: t.mission.name[lang],
        className: t.mission.objectType === 'natural' ? 'label-natural' : 'label-mission',
      })),
      ...(this.sitesVisible
        ? this.sites.map((s) => ({ id: `s:${s.id}`, text: s.name[lang], className: 'label-site' }))
        : []),
    ]);
  }

  /**
   * The followed object covers more than MODEL_LABEL_MAX_PX on screen (a spacecraft's 3D model, a natural
   * satellite's disc): it names itself, so its label, marker and ring give way.
   */
  private followedNamesItself(t: Tracked): boolean {
    if (!this.host.follow.active || !t.scene) return false;
    if (!t.mesh) return this.sceneModel.shownSizePx > MODEL_LABEL_MAX_PX;
    const camera = this.host.renderer.camera;
    const r = sub(t.scene, this.originKm);
    const distKm = Math.hypot(r[0] - camera.position.x, r[1] - camera.position.y, r[2] - camera.position.z);
    const focalPx = this.host.renderer.canvas.clientHeight / 2 / Math.tan((camera.fov * Math.PI) / 360);
    return ((2 * t.mesh.boundingRadiusKm) / Math.max(distKm, 1e-9)) * focalPx > MODEL_LABEL_MAX_PX;
  }

  private placeLabels(): void {
    const camera = this.host.renderer.camera;
    const canvas = this.host.renderer.canvas;
    const w = canvas.clientWidth;
    const hgt = canvas.clientHeight;
    const o = this.originKm;
    const R = this.R;
    const sel = this.selection;
    this.labels.begin();
    for (const t of this.tracked) {
      const s = t.scene;
      if (!s) continue;
      const r = sub(s, o);
      const selected = sel?.kind === 'mission' && sel.mission.id === t.mission.id;
      // A followed spacecraft's label goes once its 3D model is large enough to name itself; a natural
      // satellite's (Phobos, Deimos) once its disc is.
      const modelNamed =
        (selected && this.followedNamesItself(t)) || (!selected && this.host.isTracked(t.mission.id));
      this.labels.place(
        `m:${t.mission.id}`,
        modelNamed ? undefined : r,
        modelNamed ? undefined : s,
        camera,
        o,
        R,
        w,
        hgt,
        selected ? LabelPriority.Selected : LabelPriority.Orbiting,
      );
      // Ground-site labels must not cover the markers of orbiting objects.
      const p = this.labels.project(r, s, camera, o, R, w, hgt);
      if (p) this.labels.obstacle(p.x, p.y, 8, LabelPriority.Orbiting);
    }
    if (this.sitesVisible) {
      this.sites.forEach((site, i) => {
        const s = this.siteScene[i];
        if (!s) return;
        const near = length(sub(s, o)) < this.config.siteLabelDistanceKm;
        const selected = sel?.kind === 'site' && sel.site.id === site.id;
        if (!near && !selected) return;
        // A followed rover's label goes once its 3D model is large enough to name itself, like a spacecraft's.
        const modelNamed =
          (selected && this.host.follow.active && this.sceneModel.shownSizePx > MODEL_LABEL_MAX_PX) ||
          (!selected && this.host.isTracked(`site:${site.id}`));
        this.labels.place(
          `s:${site.id}`,
          modelNamed ? undefined : sub(s, o),
          modelNamed ? undefined : s,
          camera,
          o,
          R,
          w,
          hgt,
          selected ? LabelPriority.Selected : LabelPriority.Site,
        );
      });
    }
    this.labels.layout(w, hgt);
  }

  private restoreFromUrl(p: URLSearchParams): void {
    if (p.get('trav') === '0') this.traversesVisible = false;
    if (p.get('sites') === '0') {
      this.sitesVisible = false;
      this.siteGroup.visible = false;
      this.refreshLabels();
    }
    const sel = p.get('sel');
    if (sel) this.selectId(sel);
  }

  selectId(sel: string | undefined): boolean {
    if (sel === undefined) {
      this.select(undefined);
      return true;
    }
    if (sel.startsWith('site:')) {
      const site = this.sites.find((s) => s.id === sel.slice(5));
      if (site) this.select({ kind: 'site', site }, { frame: true });
      return site !== undefined;
    }
    const mission = this.missions.find((m) => m.id === sel);
    if (mission) this.select({ kind: 'mission', mission }, { frame: true });
    return mission !== undefined;
  }

  private select(sel: Selection, options: { follow?: boolean; focus?: boolean; frame?: boolean } = {}): void {
    // A hidden mission picked in the list or a link is drawn again (inactive ones are hidden by default).
    if (sel?.kind === 'mission' && this.hiddenMissions.has(sel.mission.id))
      this.panel.showMission(sel.mission.id);
    const cur = this.selection;
    const same =
      (sel?.kind === 'mission' && cur?.kind === 'mission' && sel.mission.id === cur.mission.id) ||
      (sel?.kind === 'site' && cur?.kind === 'site' && sel.site.id === cur.site.id);
    // Following one object and picking another: the camera glides on to follow it (rising over the way when
    // both are close, as from Ingenuity to Perseverance), rather than back out to the whole globe.
    const handOver = !same && sel !== undefined && this.host.follow.active && !!this.scenePositionOf(sel);
    if (!same && !handOver) this.host.follow.stop();
    this.selection = sel;
    this.panel.setSelected(
      sel?.kind === 'mission' ? `mission:${sel.mission.id}` : sel ? `site:${sel.site.id}` : undefined,
    );
    this.pendingFrame = sel !== undefined && (options.frame ?? false) && !options.follow && !handOver;
    this.lastTrajectoryWallMs = -Infinity;
    if (!sel) this.detail.hide();
    else this.renderDetail(options.focus ?? false);
    if (sel && (options.follow || handOver)) this.startFollowing();
    this.host.syncUrl();
  }

  trackedScenePosition(id: string): Vec3 | undefined {
    if (id.startsWith('site:')) {
      const site = this.sites.find((x) => `site:${x.id}` === id);
      return site ? this.scenePositionOf({ kind: 'site', site }) : undefined;
    }
    const t = this.trackedFor(id);
    return t && !this.hiddenMissions.has(id) ? t.scene : undefined;
  }

  private scenePositionOf(sel: Selection): Vec3 | undefined {
    if (sel?.kind === 'mission') return this.trackedFor(sel.mission.id)?.scene;
    if (sel?.kind === 'site') {
      const i = this.sites.indexOf(sel.site);
      const entry = modelFor(`site:${sel.site.id}`);
      return (entry && this.siteModelScene(i, entry)) || this.siteScene[i];
    }
    return undefined;
  }

  toggleFollow(distanceKm?: number): void {
    // Following supersedes a framing requested by the selection but not applied yet.
    this.pendingFrame = false;
    if (this.host.follow.active) this.host.follow.stop();
    else if (this.selection) this.startFollowing(distanceKm);
  }

  private startFollowing(framingKm?: number): void {
    const sel = this.selection;
    const pos = this.scenePositionOf(sel);
    if (!sel || !pos) return;
    const R = this.R;
    const altitudeKm = length(pos) - R;
    const target = sel.kind === 'mission' ? `mission:${sel.mission.id}` : `site:${sel.site.id}`;
    // Natural satellites (Phobos, Deimos) are framed by their own size, like bodies in the other views.
    const radiusKm =
      sel.kind === 'mission' && sel.mission.objectType === 'natural' ? sel.mission.radiusKm : undefined;
    const body = radiusKm !== undefined ? bodyFollow(radiusKm) : undefined;
    const modelKm = modelFollowDistanceKm(target);
    const distanceKm =
      framingKm ??
      body?.distanceKm ??
      // A rover on the ground is seen from 20 m at least, so the terrain around it shows too.
      (modelKm !== undefined && sel.kind === 'site' ? Math.max(modelKm, GROUND_FOLLOW_KM) : modelKm) ??
      (sel.kind === 'site' ? SITE_FOLLOW_KM : Math.min(Math.max(altitudeKm * 2, R * 0.25), R * 17));
    // A site without a model on a terrain may be approached down to the ground, like a rover.
    const siteOnGround =
      sel.kind === 'site' && modelKm === undefined && this.siteOnTerrain(this.sites.indexOf(sel.site));
    this.detail.following = this.host.follow.start(
      () => this.scenePositionOf(this.selection === sel ? sel : undefined),
      distanceKm,
      () => (this.detail.following = false),
      body
        ? {
            minDistanceKm: body.minDistanceKm,
            surfaceRadiusKm: body.surfaceRadiusKm,
            viewFrom: this.litViewFrom(pos),
          }
        : siteOnGround
          ? { minDistanceKm: GROUND_FOLLOW_KM }
          : modelMinDistance(target),
    );
  }

  /**
   * Direction (scene frame) from a natural satellite to a camera that sees its day side, leaning outward so the
   * planet shows behind it when it can; straight from the Sun when the satellite is behind the planet.
   */
  private litViewFrom(posKm: Vec3): Vec3 {
    const v = add(this.sunScene, scale(normalize(posKm), 0.5));
    return length(v) > 0.3 ? normalize(v) : this.sunScene;
  }

  private renderDetail(focus: boolean): void {
    const sel = this.selection;
    if (!sel) return;
    const content = sel.kind === 'mission' ? this.missionDetail(sel.mission) : this.siteDetail(sel.site);
    this.detail.show(
      content,
      focus,
      sel.kind === 'mission' ? `mission:${sel.mission.id}` : `site:${sel.site.id}`,
    );
  }

  private missionDetail(m: Mission): DetailContent {
    const { i18n } = this.host;
    const R = this.R;
    const t = (k: MessageKey): string => i18n.t(k);
    const num = (v: number, d = 0): string => i18n.number(v, d);
    const tracked = this.trackedFor(m.id);
    const rows: [string, string][] = [];
    if (m.agency) rows.push([t('info.agency'), m.agency]);
    if (m.country) rows.push([t('info.country'), countryName(i18n, m.country)]);
    if (m.launchDate) rows.push([t('info.launch'), m.launchDate]);
    if (m.objectType !== 'natural')
      rows.push([t('info.status'), i18n.maybe(`mission.status.${m.status}`) ?? m.status]);
    if (m.orbit) rows.push([t('info.orbit'), m.orbit[i18n.lang]]);
    if (m.radiusKm) rows.push([t('info.radius'), `${num(m.radiusKm, 1)} km`]);
    if (m.horizonsId) rows.push([t('info.horizons'), m.horizonsId]);
    if (m.norad) rows.push([t('info.norad'), String(m.norad)]);

    let badge: { text: string; state: BadgeState };
    const sample = tracked?.sample;
    if (m.status === 'planned') badge = { text: t('ephem.planned'), state: 'invalid' };
    else if (!tracked || !sample || sample.kind === 'none')
      badge = { text: t('ephem.none'), state: 'invalid' };
    else if (sample.kind === 'interpolated')
      badge = {
        // Before the current window: states from the 30-day archive (still Horizons, published then).
        text: t(
          tracked.entry && this.tdbJd < tracked.entry.startTdbJd ? 'ephem.archived' : 'ephem.interpolated',
        ),
        state: 'fresh',
      };
    else if (sample.kind === 'extrapolated') {
      badge = {
        text: i18n.format('ephem.extrapolated', { h: num(sample.beyondS / 3600, 1) }),
        state: 'stale',
      };
    } else {
      badge = {
        text: i18n.format('ephem.hidden', { d: num(sample.beyondS / SECONDS_PER_DAY, 0) }),
        state: 'invalid',
      };
    }

    const s = sample?.state;
    if (s) {
      // Elements relative to the body's equator: rotate the state into the body-fixed orientation.
      const toBody = quatConjugate(this.bodyQ);
      const el = osculatingElements(
        { posKm: quatRotate(toBody, s.posKm), velKmS: quatRotate(toBody, s.velKmS) },
        this.config.muKm3S2,
      );
      rows.push([t('info.altitude'), `${num(length(s.posKm) - R)} km`]);
      rows.push([t('info.speed'), `${num(length(s.velKmS), 3)} km/s`]);
      const apo = el.apoapsisRadiusKm === undefined ? '∞' : num(el.apoapsisRadiusKm - R);
      rows.push([t('info.periapsis'), `${num(el.periapsisRadiusKm - R)} / ${apo} km`]);
      if (el.periodS) rows.push([t('info.period'), `${num(el.periodS / 60, 1)} min`]);
      rows.push([t('info.inclinationEquator'), `${num(el.inclinationRad * RAD_TO_DEG, 1)}°`]);
    }
    const entry = tracked?.entry;
    if (entry) {
      rows.push([
        t('info.window'),
        `${i18n.dateTime(tdbJdToDate(entry.startTdbJd))} → ${i18n.dateTime(tdbJdToDate(entry.endTdbJd))}`,
      ]);
      if (entry.past) {
        rows.push([
          t('info.archive'),
          `${i18n.dateTime(tdbJdToDate(entry.past.startTdbJd))} → ${i18n.dateTime(tdbJdToDate(entry.past.endTdbJd))}`,
        ]);
      }
    }
    return {
      title: m.name[i18n.lang],
      badge,
      rows,
      ...(m.notes ? { notes: m.notes[i18n.lang] } : {}),
      ...(m.goals ? { goals: m.goals[i18n.lang] } : {}),
      ...(m.website ? { website: m.website } : {}),
      ...(m.model3d ? { model3d: m.model3d } : {}),
      sources: m.sources,
      footnote: i18n.format('info.verified', { date: m.verified }),
      followable: s !== undefined,
      ...withModel(`mission:${m.id}`),
      ...withImage(`mission:${m.id}`),
    };
  }

  private siteDetail(site: LandingSite): DetailContent {
    const { i18n } = this.host;
    const t = (k: MessageKey): string => i18n.t(k);
    const live = this.rovers[site.id];
    const rows: [string, string][] = [[t('info.type'), i18n.maybe(`site.${site.type}`) ?? site.type]];
    if (live && site.feed) {
      // Mars solar day = 88 775.244 s; sol 0 is the landing day.
      const date = new Date(Date.parse(`${site.feed.solZeroDate}T00:00:00Z`) + live.sol * 88_775_244);
      rows.push([t('info.sol'), `${i18n.number(live.sol)} (≈ ${date.toISOString().slice(0, 10)})`]);
      if (live.distanceTotalM !== undefined) {
        rows.push([t('info.odometry'), `${i18n.number(live.distanceTotalM / 1000, 2)} km`]);
      }
    } else {
      rows.push([t('info.date'), site.date]);
    }
    rows.push([t('info.agency'), site.agency]);
    if (site.country) rows.push([t('info.country'), countryName(i18n, site.country)]);
    rows.push([t('info.coordinates'), i18n.latLon(live?.latDeg ?? site.latDeg, live?.lonDeg ?? site.lonDeg)]);
    const terrain = this.config.terrains?.find((e) => e.sites.includes(site.id));
    if (terrain && effectEnabled('terrain'))
      rows.push([
        t('info.terrain'),
        t(this.config.id === 'moon' ? 'info.terrainSourcesMoon' : 'info.terrainSources'),
      ]);
    const terrainNote =
      terrain && effectEnabled('terrain')
        ? `${terrain.credits.map((c) => c[i18n.lang]).join('. ')}.`
        : undefined;
    const notes = [site.note && !live ? site.note[i18n.lang] : undefined, terrainNote]
      .filter((n): n is string => n !== undefined)
      // A short note ("Lunar Module descent stage") ends with a full stop before the terrain's credits.
      .map((n) => (/[.!?…]$/.test(n) ? n : `${n}.`))
      .join(' ');
    return {
      title: site.name[i18n.lang],
      ...(live ? { badge: { text: t('info.liveFeed'), state: 'fresh' as const } } : {}),
      rows,
      ...(notes ? { notes } : {}),
      sources: [
        ...(live ? [live.source, ...site.sources.filter((u) => u !== live.source)] : site.sources),
        ...(terrain && effectEnabled('terrain') ? terrain.sources : []),
      ],
      footnote: i18n.format('info.verified', { date: this.config.sites.verified }),
      followable: true,
      ...this.traverseToggle(site),
      ...withModel(`site:${site.id}`),
      ...withImage(`site:${site.id}`),
    };
  }

  /** The checkbox showing the rover's path driven, for the sites of a mission that has one. */
  private traverseToggle(site: LandingSite): { toggle?: DetailToggle } {
    const owner = this.traverseSite(site);
    if (!owner?.mission) return {};
    const { i18n } = this.host;
    const lengthM = this.traverses.get(owner.mission)?.lengthM;
    return {
      toggle: {
        label:
          lengthM === undefined
            ? i18n.t('info.showTraverse')
            : i18n.format('info.showTraverseKm', { km: i18n.number(lengthM / 1000, 1) }),
        checked: this.traversesVisible,
        onChange: (checked) => {
          this.traversesVisible = checked;
          this.host.syncUrl();
          this.renderDetail(false);
        },
      },
    };
  }

  /** `?e2e` hook: frames an object from outside so tests can click it at the canvas centre. */
  private installTestHook(): void {
    const { controls } = this.host;
    Object.assign(window, {
      __perigeeTest: {
        lookAt: (id: string): boolean => {
          const pos = id.startsWith('site:')
            ? this.siteScene[this.sites.findIndex((s) => s.id === id.slice(5))]
            : this.trackedFor(id)?.scene;
          if (!pos) return false;
          controls.setState(orbitStateLookingFrom([0, 0, 0], pos, [0, 0, 1], length(pos) + this.R * 1.2));
          return true;
        },
        /** Camera on the far side of the body from the Sun, looking past it at the Sun. */
        lookToward: (_what: 'sun', distanceKm = this.R * 6): boolean => {
          // 22° off the anti-Sun direction, so the target shows beside the body's limb.
          const away = normalize(scale(this.sunSceneKm, -1));
          const side = normalize(cross(away, [0, 0, 1]));
          const dir = normalize([away[0] - 0.4 * side[0], away[1] - 0.4 * side[1], away[2] - 0.4 * side[2]]);
          controls.setState(orbitStateLookingFrom([0, 0, 0], dir, [0, 0, 1], distanceKm));
          return true;
        },
        /** Terrain tiles drawn (0 without a terrain in reach). */
        terrainTiles: (): number => this.terrain?.drawnTiles ?? 0,
        /** Whether a site's model may show on its terrain, with the ground state behind the answer. */
        siteGround: (id: string) => {
          const i = this.sites.findIndex((s) => s.id === id);
          const body = this.siteBodyKm[i];
          const up = body ? normalize(body) : undefined;
          return {
            ready: this.siteGroundReady(i),
            shown: this.siteModelDue(i),
            easedKm: this.modelGround.get(i)?.km,
            groundKm: up ? this.groundDistanceKm(up) : undefined,
            levels: this.terrain?.drawnLevels,
          };
        },
        /** Terrain tiles drawn per level. */
        terrainLevels: (): number[] => this.terrain?.drawnLevels ?? [],
        /** Terrain tiles built so far (rebuilds included). */
        terrainBuilds: (): number => this.terrain?.buildCount ?? 0,
        /** Opacity of the daytime sky (0 from orbit or at night). */
        skyDensity: (): number => this.sky?.density ?? 0,
        /** Points of the rover path drawn (0 when none). */
        traversePoints: (): number => this.traverse?.line.line.geometry.getAttribute('position').count ?? 0,
        camera: () => ({
          ...controls.state,
          positionKm: controls.cameraPositionKm,
          following: controls.following,
        }),
      },
    });
  }
}
