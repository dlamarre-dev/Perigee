/**
 * View D — solar system: the Sun, planets (astronomy-engine) and interplanetary spacecraft (JPL Horizons,
 * heliocentric), with an optional logarithmic distance scale (CLAUDE.md §1, §5.2, §5.4).
 *
 * Frames: the body-fixed frame of this view is the J2000 ecliptic (planets in the plane); the inertial frame is
 * EQJ. Precision: markers and meshes are written relative to the camera on the CPU (Float64). Orbits of planets
 * and small bodies are osculating ellipses whose vertices are relative to the body (dense near it, exact through
 * it); spacecraft trajectories are offsets from an anchor near the spacecraft, plus a dense line over the current
 * ephemeris interval relative to the marker, so the line passes through it without Float32 jitter.
 */
import {
  BufferGeometry,
  Group,
  Line,
  LineBasicMaterial,
  LineDashedMaterial,
  LineSegments,
  Sprite,
  type PerspectiveCamera,
  type Material,
} from 'three';
import missionsJson from '../../catalog/missions.json';
import moonsJson from '../../catalog/moons.json';
import starsJson from '../../catalog/stars.json';
import cometsJson from '../../catalog/comets.json';
import asteroidsJson from '../../catalog/asteroids.json';
import { asteroidMagnitude, cometMagnitude, conicOffsetsAround, perihelionPassages } from '../astro/comets';
import { CometTail } from '../render/CometTail';
import type { View, ViewFactory, ViewFrame, ViewHost } from '../app/View';
import {
  bodyOrientationEqj,
  ceresOrientationEqj,
  earthOrientation,
  haumeaOrientationEqj,
} from '../astro/bodies';
import { AU_KM, DEG_TO_RAD, J2000_JD, MS_PER_DAY, SECONDS_PER_DAY } from '../astro/constants';
import { latLonToUnit } from '../astro/frames';
import {
  ellipseOffsetsAround,
  GM_KM3_S2,
  osculatingElements,
  type OsculatingElements,
} from '../astro/kepler';
import { inPlanetOrbit, orbiterSample, orbiterTrack } from '../astro/planetOrbit';
import {
  OBLIQUITY_J2000_RAD,
  PLANETS,
  RING_TAU_SCALE,
  SUN_RADIUS_KM,
  heliocentricKm,
  heliocentricState,
  hillRadiusKm,
  logScalePosition,
  type PlanetInfo,
} from '../astro/planets';
import { QUAT_IDENTITY, quatFromAxisAngle, quatMultiply, quatRotate, type Quat } from '../astro/quat';
import { utcToTdbJd } from '../astro/time';
import { EphemerisTrack, HIGH_ORBIT_MAX_EXTRAPOLATION_DAYS, type TrackSample } from '../astro/track';
import { nearSampleTimes } from '../astro/trajectory';
import { alignAxes, axisVector } from '../astro/attitude';
import { applyShape, loadShape } from '../render/shapeGeometry';
import {
  SceneModel,
  loadBodyShape,
  modelFollowDistanceKm,
  modelFor,
  modelMinDistance,
  withModel,
} from '../render/models';
import { imageFor, withImage } from '../render/images';
import mercurySitesJson from '../../catalog/landing-sites/mercury.json';
import venusSitesJson from '../../catalog/landing-sites/venus.json';
import titanSitesJson from '../../catalog/landing-sites/titan.json';
import { SurfaceSites } from './SurfaceSites';
import { add, cross, length, normalize, scale, sub, type Vec3 } from '../astro/vec3';
import { Astronomy } from '../astro/astronomy';
import { bodyFollow, orbitStateLookingFrom, type CameraObstacle } from '../camera/orbitMath';
import { datasetKey, ephemerisKey, smallBodyEphemerisKey } from '../app/updates';
import { assetUrl } from '../render/assetUrl';
import { loadEphemeris, loadManifest, loadOptionalDataset } from '../data/loader';
import {
  AsteroidsCatalogSchema,
  CometsCatalogSchema,
  MissionsCatalogSchema,
  MoonsCatalogSchema,
  StarsCatalogSchema,
  type Asteroid,
  type Comet,
  type SmallBodyEphemerisEntry,
  type EphemerisEntry,
  type Mission,
  SunRegionsSchema,
  type Moon,
  type Manifest,
  type Star,
  type SunRegions,
  type LandingSite,
  LandingSitesSchema,
} from '../data/schemas';
import { formatDec, formatRa, isBrightStar, isNearbyStar, starDirectionEqj } from '../astro/stars';
import { altShown, MAP_VARIANTS, onMapVariantChange } from '../render/mapVariants';
import { temperatureFromSpectralType } from '../render/starImage';
import type { PreviewSubject } from '../ui/ModelPreview';
import {
  CARRINGTON_RATE_DEG_PER_DAY,
  carringtonRotation,
  heliographicDirection,
  subEarthCarringtonDeg,
  sunspotGroups,
} from '../astro/sunspots';
import { effectEnabled } from '../render/effects';
import { moonState, tidalOrientationEqj } from '../astro/moons';
import { EphemerisTable, hermite, type StateVector } from '../astro/hermite';
import type { I18n, MessageKey } from '../i18n';
import { BodyMesh, bodySphere, type GasProfile } from '../render/BodyMesh';
import { attachRelief, reliefStrength } from '../render/relief';
import { createEarthMesh } from '../render/earthMesh';
import { LabelLayer, LabelPriority, occludedBySphereAt } from '../render/Labels';
import { pickRadiusPx } from '../render/pointer';
import { MarkerPoints } from '../render/MarkerPoints';
import { SelectionMarker } from '../render/OrbitLine';
import { SunMesh, createSunGlow } from '../render/SunMesh';
import { SunGlare } from '../render/SunGlare';
import { RingMesh } from '../render/RingMesh';
import { textureLevels } from '../render/textureLevels';
import { loadProgressiveTexture, placeholderTexture } from '../render/textures';
import { countryName } from '../ui/countries';
import { DetailPanel, type BadgeState, type DetailContent, type DetailTab } from '../ui/DetailPanel';
import { SolarPanel } from '../ui/SolarPanel';
import { parseHiddenMissions, writeHiddenMissions } from '../app/hiddenMissions';
import { setLinePositions } from '../render/lineBuffers';

const ECLIPTIC_Q: Quat = quatFromAxisAngle([1, 0, 0], OBLIQUITY_J2000_RAD);
const PICK_RADIUS_PX = 14;
/** A followed spacecraft's or body's label is hidden while its model or disc covers more than this (CSS px). */
const MODEL_LABEL_MAX_PX = 10;
const PLANET_PRIORITY = 70;
/** Star names stand this far (CSS px) from their star, joined by a leader line: no marker over the sky map. */
const STAR_LEADER_PX = 26;
/** Beyond every body of the view (km): a star's direction is tested for occlusion with a point this far out. */
const STAR_TEST_DISTANCE_KM = 1e13;
/** Surface maps that are not a mosaic of real images: said so in the detail panel (visual honesty). */
/** A plain, uniform map (never imaged in detail): a telescope image of the body says more. */
function uniformMap(id: string): boolean {
  return TEXTURE_NOTES[id] === 'texture.uniform' || TEXTURE_NOTES[id] === 'texture.unknown';
}

/** What the body's map shows: the note above, or the caption of the map variant on screen (src/render/mapVariants.ts). */
function textureNote(id: string): MessageKey | undefined {
  const variant = MAP_VARIANTS[id];
  if (variant) return altShown(id) ? variant.altCaption : variant.mainCaption;
  return TEXTURE_NOTES[id];
}

const TEXTURE_NOTES: Readonly<Record<string, MessageKey>> = {
  saturn: 'texture.artist',
  uranus: 'texture.uranus',
  neptune: 'texture.artist',
  eris: 'texture.uniform',
  haumea: 'texture.uniform',
  makemake: 'texture.uniform',
  gonggong: 'texture.uniform',
  quaoar: 'texture.uniform',
  orcus: 'texture.uniform',
  sedna: 'texture.uniform',
  '2026-ed138': 'texture.unknown',
  amalthea: 'texture.handDrawn',
  hyperion: 'texture.handDrawn',
  miranda: 'texture.uniform',
  ariel: 'texture.uniform',
  umbriel: 'texture.uniform',
  titania: 'texture.uniform',
  oberon: 'texture.uniform',
  proteus: 'texture.uniform',
  nereid: 'texture.uniform',
  nix: 'texture.uniform',
  hydra: 'texture.uniform',
};
/** Planets whose cloud tops drift (immersive effect `gasMotion`), with their zonal wind profile. */
const GAS_FLOW: Readonly<Partial<Record<string, GasProfile>>> = {
  venus: 'venus',
  jupiter: 'jupiter',
  saturn: 'saturn',
  uranus: 'iceGiant',
  neptune: 'iceGiant',
};
/** Hermite sub-samples per ephemeris interval for trajectory lines (1 d steps → 3 h vertices). */
const TRAJECTORY_SUBSTEPS = 8;
/** Near-line vertices on each side of the current time (geometric spacing, see nearSampleTimes). */
const NEAR_SAMPLES_PER_SIDE = 24;
/** Opacity of unselected osculating orbits (planets, small bodies, moons). */
const ORBIT_OPACITY = 0.35;
/**
 * A spacecraft staying longer than this within CAPTURE_HILL_FRACTION of a planet's Hill radius is orbiting that
 * planet (Juno, BepiColombo after insertion) or station-keeping near it (Sun–Earth L1/L2): its heliocentric
 * path there only retraces the planet's orbit, so that part of the line is left out. Flybys stay.
 */
const CAPTURE_MIN_DAYS = 10;
const CAPTURE_HILL_FRACTION = 1.5;
/** Rebuild an orbit once the body has moved by this fraction of its period (the dense part follows it). */
const ORBIT_REBUILD_FRACTION = 1e-3;
const DEFAULT_PROBE_COLOR = '#e0e0e0';
const LIGHT_SPEED_KM_S = 299_792.458;
/** Textures (and rings) load once the body is closer than this many radii (apparent size ≳ 0.04°). */
const TEXTURE_LOAD_RADII = 3000;
/** "Landing and impact sites (14)", or the kind of the only one ("Landing site"). */
function sitesLabel(i18n: I18n, sites: readonly LandingSite[]): string {
  const [only] = sites;
  if (sites.length !== 1 || !only) return i18n.format('sites.show', { n: sites.length });
  return i18n.t(only.type === 'impact' || only.type === 'hard' ? 'sites.showImpact' : 'sites.showLanding');
}

/** The selected body's site names (besides the selected site's) once its disc is this large (CSS px radius). */
const SITE_LABELS_MIN_DISC_PX = 120;

/** Comet and asteroid markers, labels and orbits (catalog/comets.json, catalog/asteroids.json). */
const SMALL_BODY_COLOR = { comet: '#9fe8d8', asteroid: '#d8c3a5' } as const;
const SMALL_BODY_PRIORITY = 45;
const SMALL_BODY_ORBIT_OPACITY = 0.18;
/** A small body's osculating orbit is rebuilt once it has moved this long (simulated) along it. */
const SMALL_BODY_ORBIT_REBUILD_MS = 2 * MS_PER_DAY;

type SmallBodyKind = 'comet' | 'asteroid';

/** A comet or an asteroid, positioned from its Horizons vectors like the probes. */
interface SmallBodyObject {
  readonly kind: SmallBodyKind;
  readonly id: string;
  readonly name: { readonly en: string; readonly fr: string };
  /** Index in its kind's marker set. */
  readonly index: number;
  readonly orbit: AnchoredOrbit;
  /** Comets only: illustrative tails. */
  readonly tail: CometTail | undefined;
  track: EphemerisTrack;
  entry: SmallBodyEphemerisEntry | undefined;
  sample: TrackSample;
  /** Scene position while drawn (its kind shown, or this one selected). */
  scene: Vec3 | undefined;
}

/** Selection key and URL `sel` of a small body: "comet:<id>" or "asteroid:<id>". */
const smallBodyKey = (b: Pick<SmallBodyObject, 'kind' | 'id'>): string => `${b.kind}:${b.id}`;

type Selection =
  | { readonly kind: 'sun' }
  | { readonly kind: 'planet'; readonly planet: PlanetInfo }
  | { readonly kind: 'comet'; readonly comet: Comet }
  | { readonly kind: 'asteroid'; readonly asteroid: Asteroid }
  | { readonly kind: 'moon'; readonly moon: Moon }
  | { readonly kind: 'mission'; readonly mission: Mission }
  | { readonly kind: 'star'; readonly star: Star }
  | undefined;

/** A well-known star: its direction at infinity (EQJ). */
interface StarObject {
  readonly star: Star;
  readonly dirEqj: Vec3;
}

/** Deferred texture (and ring) loading, run once the camera comes near the body. */
interface LazyLoad {
  load: (() => void) | undefined;
}

/** A moon is drawn once its orbit spans at least this many pixels (it separates from its planet's marker). */
/** A free-flying probe's near line is rebuilt after it covers this fraction of the ephemeris interval. */
const NEAR_REBUILD_FRACTION = 1 / 2000;
const MOON_MIN_ORBIT_PX = 14;
const MOON_PRIORITY = 55;

interface MoonObject extends LazyLoad {
  readonly moon: Moon;
  readonly planet: PlanetObject;
  readonly index: number;
  readonly mesh: BodyMesh;
  /** Orbit around the planet: vertices relative to the planet (EQJ), positioned at the planet each frame. */
  readonly orbit: Line<BufferGeometry, LineBasicMaterial>;
  orbitBuiltMs: number;
  orbitKey: string;
  /** Planet-relative EQJ state (true scale). */
  state: StateVector | undefined;
  /** Scene position (undefined in log scale: moons are not drawn there). */
  scene: Vec3 | undefined;
  /** Far enough from the planet on screen to be told apart (updated in placeOrigin). */
  shown: boolean;
  /** Orbit size from the last computed state, for moons without mean elements. */
  lastAKm: number | undefined;
  /** JPL Horizons vectors relative to the planet (mean-element moons), loaded on first use. */
  ephem: EphemerisTable | undefined;
  ephemRequested: boolean;
  /** The last state came from the Horizons vectors (else from the moon's model). */
  fromHorizons: boolean;
}

/** JPL Horizons, credited for the moons it positions. */
const HORIZONS_PAGE = 'https://ssd.jpl.nasa.gov/horizons/';

/** Selection key used by the panel and the URL. */
function selectionKey(sel: Selection): string | undefined {
  if (!sel) return undefined;
  if (sel.kind === 'sun') return 'sun';
  if (sel.kind === 'planet') return `planet:${sel.planet.id}`;
  if (sel.kind === 'moon') return `moon:${sel.moon.id}`;
  if (sel.kind === 'star') return `star:${sel.star.id}`;
  if (sel.kind === 'comet') return `comet:${sel.comet.id}`;
  if (sel.kind === 'asteroid') return `asteroid:${sel.asteroid.id}`;
  return `mission:${sel.mission.id}`;
}

function selectionId(sel: NonNullable<Selection>): string {
  if (sel.kind === 'sun') return 'sun';
  if (sel.kind === 'star') return `star:${sel.star.id}`;
  if (sel.kind === 'comet') return `comet:${sel.comet.id}`;
  if (sel.kind === 'asteroid') return `asteroid:${sel.asteroid.id}`;
  return sel.kind === 'planet' ? sel.planet.id : sel.kind === 'moon' ? sel.moon.id : sel.mission.id;
}

/** Orbit polyline whose vertices are offsets from a body position (see `ellipseOffsetsAround`). */
interface AnchoredOrbit {
  readonly line: Line<BufferGeometry, Material>;
  /** Body position the vertices are relative to (EQJ km, true scale); undefined until built. */
  anchorEqj: Vec3 | undefined;
  builtMs: number;
  periodMs: number;
  key: string;
}

function anchoredOrbit(line: Line<BufferGeometry, Material>): AnchoredOrbit {
  line.frustumCulled = false;
  return { line, anchorEqj: undefined, builtMs: 0, periodMs: 0, key: '' };
}

interface PlanetObject extends LazyLoad {
  readonly info: PlanetInfo;
  readonly index: number;
  readonly mesh: BodyMesh;
  rings: RingMesh | undefined;
  readonly orbit: AnchoredOrbit;
  /** Heliocentric EQJ km (true scale). */
  eqj: Vec3;
  /** Scene-frame position (possibly log-scaled). */
  scene: Vec3;
}

interface ProbeObject extends LazyLoad {
  readonly mission: Mission;
  readonly index: number;
  /** Dwarf planet / small body: drawn like a planet, with its full osculating orbit. */
  readonly natural: boolean;
  readonly mesh: BodyMesh | undefined;
  /**
   * Spacecraft: trajectory over the ephemeris window, except the current interval. Vertices are offsets from
   * `lineAnchor` (Float64 subtraction on the CPU), so the line stays precise near the camera.
   */
  readonly line: Line<BufferGeometry, Material>;
  /** Current interval, densified around the current time and relative to the marker (rebuilt every frame). */
  readonly near: Line<BufferGeometry, Material>;
  /**
   * Stretches spent orbiting a planet (Juno at Jupiter), drawn relative to that planet (vertices = spacecraft −
   * planet), placed at the planet each frame like the moon orbits; heliocentric, they would only retrace the
   * planet's orbit.
   */
  readonly capturedLine: LineSegments<BufferGeometry, Material>;
  /** Planet the captured line is drawn around, and the line's extent (km) for the on-screen size rule. */
  capturedPlanet: PlanetObject | undefined;
  capturedExtentKm: number;
  /** Mapped EQJ position the far line's vertices are relative to. */
  lineAnchor: Vec3 | undefined;
  /** Ephemeris interval left out of the far line (−1: none). */
  lineInterval: number;
  /** Small bodies: osculating orbit. */
  readonly orbit: AnchoredOrbit | undefined;
  /** Ephemeris rows spent captured by a planet: 0, or the planet's index in `planets` + 1 (cached per table). */
  captured: Uint8Array | undefined;
  /** Heliocentric EQJ positions of the capturing planet at the trajectory substeps (cached per table). */
  capturedPlanetKm: Map<number, Vec3> | undefined;
  /**
   * Near line built at this TDB date around this (mapped EQJ) position; undefined while it follows a planet
   * (rebuilt every frame).
   */
  nearBuiltJd: number;
  nearAnchor: Vec3 | undefined;
  /** Host planet's states at the ends of the current ephemeris interval (near line of a captured probe). */
  nearPlanet:
    | {
        readonly key: string;
        readonly t0: number;
        readonly s0: StateVector;
        readonly t1: number;
        readonly s1: StateVector;
      }
    | undefined;
  track: EphemerisTrack;
  entry: EphemerisEntry | undefined;
  sample: TrackSample;
  scene: Vec3 | undefined;
  /** In orbit around a planet (`planetOrbit`, Mercury): its own orbit line and planet-relative data. */
  readonly orbiter: PlanetOrbiter | undefined;
}

/** A spacecraft placed relative to the planet it orbits, drawn like a moon (its orbit, when wide enough on screen). */
interface PlanetOrbiter {
  readonly planet: PlanetObject;
  /** Osculating ellipse; vertices and `anchorKm` relative to the spacecraft and the planet (EQJ). */
  readonly line: Line<BufferGeometry, LineBasicMaterial | LineDashedMaterial>;
  anchorKm: Vec3;
  builtMs: number;
  key: string;
  elements: OsculatingElements | undefined;
  track: EphemerisTrack | undefined;
  entry: Manifest['orbiters'][string] | undefined;
  /** Planet-relative state; undefined before the insertion, or while hidden or without its own data. */
  state: StateVector | undefined;
}

function tdbJdToDate(tdbJd: number): Date {
  return new Date((tdbJd - J2000_JD) * MS_PER_DAY + Date.UTC(2000, 0, 1, 12) - 69_184);
}

class SolarView implements View {
  readonly id = 'solar' as const;
  readonly limits = {
    minDistanceKm: SUN_RADIUS_KM * 1.5,
    maxDistanceKm: 400 * AU_KM,
    surfaceRadiusKm: SUN_RADIUS_KM,
  };
  readonly bodyRadiusKm = SUN_RADIUS_KM;
  /** Above the ecliptic, looking at the inner solar system and Jupiter. */
  readonly homeDirectionBody = latLonToUnit(55 * DEG_TO_RAD, -90 * DEG_TO_RAD);
  readonly homeDistanceKm = 7 * AU_KM;
  readonly farKm = 1e11;

  private readonly missions: Mission[];
  private readonly lineGroup = new Group();
  private readonly sun = new SunMesh(SUN_RADIUS_KM);
  private readonly glow: Sprite;
  /** Glare and lens flare (high tier). */
  private readonly sunGlare: SunGlare;
  private readonly planets: PlanetObject[] = [];
  private readonly probes: ProbeObject[] = [];
  private readonly moons: MoonObject[] = [];
  /** Comets and asteroids (catalog/comets.json, catalog/asteroids.json). */
  private readonly smallBodies: SmallBodyObject[] = [];
  private readonly cometCatalog: readonly Comet[];
  private readonly asteroidCatalog: readonly Asteroid[];
  private readonly markers: Record<SmallBodyKind, MarkerPoints>;
  /** Comets / asteroids drawn and listed (URL `comets=1`, `asteroids=1`); a selected one is drawn in any case. */
  private readonly shown: Record<SmallBodyKind, boolean>;
  /** Their vectors are loaded on first use (kind shown or one selected). */
  private readonly requested: Record<SmallBodyKind, boolean> = { comet: false, asteroid: false };
  /** Comet magnitudes listed in the panel, and the date (TDB) they were computed for. */
  private cometMagnitudes: ReadonlyMap<string, number> = new Map();
  private cometMagnitudesJd: number | undefined;
  private manifest: Manifest | undefined;
  private readonly stars: readonly StarObject[];
  /** Name the bright stars on the sky (URL `stars=1`); a selected star is named in any case. */
  private showStars: boolean;
  /** Dwarf planet candidates drawn (URL `candidates=1`; off by default). */
  private showCandidates: boolean;
  /**
   * The Sun, the planets and the IAU dwarf planets only (URL `bare=1`, embed mode: the browser extension's default
   * view): no spacecraft, candidate dwarf planet or moon unless selected. Tracked objects (src/render/TrackedLayer.ts) are drawn by the shell.
   */
  private readonly bare: boolean;
  /** Landing and impact sites of the bodies that have some (Venus, Titan), by body id. */
  private readonly surfaceSites = new Map<string, SurfaceSites>();
  /** The site described in the detail panel's second tab, on the selected body (which stays followed). */
  private site: LandingSite | undefined;
  private detailTab: DetailTab = 'main';
  /** Every site of the selected body marked and listed (detail panel checkbox, URL `sites=1`). */
  private showSites: boolean;
  /** Name the stars within 20 light-years on the sky (URL `nearby=1`). */
  private showNearbyStars: boolean;
  /** The selected star's 3D map is open (URL `map=1`), with this star picked for comparison (`pick`). */
  private starMap: { pick: string | undefined } | undefined;
  private readonly moonMarkers: MarkerPoints;
  private readonly jupiterCache: Parameters<typeof moonState>[3] = {};
  private readonly planetMarkers: MarkerPoints;
  private readonly probeMarkers: MarkerPoints;
  private readonly labels = new LabelLayer();
  private readonly panel: SolarPanel;
  private readonly detail: DetailPanel;
  private readonly colors = new Map<string, string>();
  private sceneQ: Quat = { x: 0, y: 0, z: 0, w: 1 };
  private tdbJd = 0;
  private originKm: Vec3 = [0, 0, 0];
  private logScale: boolean;
  private selection: Selection;
  private trajectoriesKey = '';
  private disposed = false;
  private readonly offMapVariant: () => void;
  private readonly ring: SelectionMarker;
  /** Spheres that hide what is behind them this frame (scene km); rebuilt in placeOrigin. */
  /** `model`: the selected 3D model (its mesh hides markers and labels; no camera obstacle). */
  private occluders: {
    readonly id: string;
    readonly sceneKm: Vec3;
    readonly radiusKm: number;
    readonly model?: true;
  }[] = [];
  /** Frame the selection once its position is known (next update). */
  private pendingFrame = false;
  private readonly loadedData = new Map<string, string>();
  /** Ephemerides loaded (or failed): a framing request without a position can be dropped. */
  private ephemeridesSettled = false;
  /** Spacecraft unticked in the panel: no marker, trajectory, label or picking (URL `hide`). */
  private hiddenMissions: ReadonlySet<string> = new Set();
  /** NASA 3D model of the selected spacecraft, drawn once it covers a few pixels. */
  private readonly sceneModel: SceneModel;
  /** NOAA SWPC active regions (sunspots effect), once loaded. */
  private sunRegions: SunRegions | undefined;

  constructor(private readonly host: ViewHost) {
    this.logScale = host.initialParams.get('log') === '1';
    this.showStars = host.initialParams.get('stars') === '1';
    this.showSites = host.initialParams.get('sites') === '1';
    this.showNearbyStars = host.initialParams.get('nearby') === '1';
    this.showCandidates = host.initialParams.get('candidates') === '1';
    this.bare = host.initialParams.get('bare') === '1';
    this.shown = {
      comet: host.initialParams.get('comets') === '1',
      asteroid: host.initialParams.get('asteroids') === '1',
    };
    this.stars = StarsCatalogSchema.parse(starsJson).stars.map((star) => ({
      star,
      dirEqj: starDirectionEqj(star),
    }));
    this.missions = MissionsCatalogSchema.parse(missionsJson).missions.filter((m) => m.centralBody === 'sun');
    const renderer = host.renderer;

    this.glow = createSunGlow(0.05);
    this.sunGlare = new SunGlare(this.sun, SUN_RADIUS_KM);
    renderer.scene.add(this.sun.mesh, this.glow, ...this.sunGlare.objects, this.lineGroup);

    this.planetMarkers = new MarkerPoints(PLANETS.length, 10, { depthTest: false });
    this.probeMarkers = new MarkerPoints(Math.max(1, this.missions.length), 9, {
      depthTest: false,
    });
    renderer.scene.add(this.planetMarkers.points, this.probeMarkers.points);
    const black = placeholderTexture([0, 0, 0]);
    PLANETS.forEach((info, index) => {
      const mesh =
        info.id === 'earth'
          ? createEarthMesh(renderer, host.baseUrl)
          : new BodyMesh({
              name: info.id,
              radiusKm: info.radiusKm,
              radiiKm: info.radiiKm,
              dayMap: placeholderTexture(hexToRgb(info.color)),
              nightMap: black,
              ambient: 0.03,
              gasFlow: GAS_FLOW[info.id],
              relief: reliefStrength(info.id),
            });
      renderer.scene.add(mesh.mesh);
      const planet: PlanetObject = {
        info,
        index,
        mesh,
        rings: undefined,
        load: undefined,
        orbit: anchoredOrbit(
          new Line(
            new BufferGeometry(),
            new LineBasicMaterial({ color: info.color, transparent: true, opacity: ORBIT_OPACITY }),
          ),
        ),
        eqj: [0, 0, 0],
        scene: [0, 0, 0],
      };
      planet.load = () => {
        this.loadTexture(info.id, info.color, mesh);
        if (info.rings) {
          planet.rings = new RingMesh({
            url: assetUrl(host.baseUrl, `textures/${info.id}/rings.png`),
            innerKm: info.rings.innerKm,
            outerKm: info.rings.outerKm,
            tauScale: RING_TAU_SCALE,
            // Equatorial: the shadow falls on the rings in the equator's plane.
            planetRadiusKm: info.radiiKm?.[0] ?? info.radiusKm,
          });
          mesh.mesh.add(planet.rings.mesh);
        }
      };
      renderer.scene.add(planet.orbit.line);
      this.planetMarkers.setColor(index, info.color);
      this.planets.push(planet);
    });
    const moonCatalog = MoonsCatalogSchema.parse(moonsJson).moons.filter((m) =>
      this.planets.some((p) => p.info.id === m.planet),
    );
    this.moonMarkers = new MarkerPoints(Math.max(1, moonCatalog.length), 7, {
      depthTest: false,
    });
    renderer.scene.add(this.moonMarkers.points);
    moonCatalog.forEach((moon, index) => {
      const planet = this.planets.find((p) => p.info.id === moon.planet);
      if (!planet) return;
      const mesh = new BodyMesh({
        name: moon.id,
        radiusKm: moon.radiusKm,
        radiiKm: moon.radiiKm,
        dayMap: placeholderTexture(hexToRgb(moon.color)),
        nightMap: black,
        ambient: 0.03,
        relief: reliefStrength(moon.id),
      });
      mesh.mesh.visible = false;
      renderer.scene.add(mesh.mesh);
      const orbit = new Line(
        new BufferGeometry(),
        new LineBasicMaterial({ color: moon.color, transparent: true, opacity: ORBIT_OPACITY }),
      );
      orbit.frustumCulled = false;
      orbit.visible = false;
      renderer.scene.add(orbit);
      this.moonMarkers.setColor(index, moon.color);
      this.colors.set(moon.id, moon.color);
      this.moons.push({
        moon,
        planet,
        index,
        mesh,
        orbit,
        orbitBuiltMs: 0,
        orbitKey: '',
        state: undefined,
        scene: undefined,
        shown: false,
        lastAKm: undefined,
        ephem: undefined,
        ephemRequested: false,
        fromHorizons: false,
        load: () => {
          const body = modelFor(`moon:${moon.id}`);
          // A NASA shape model brings its own map; otherwise the equirectangular texture.
          if (!body?.body) this.loadTexture(moon.id, moon.color, mesh);
          if (body?.body) {
            void loadBodyShape(this.host.baseUrl, body.id).then((shape) => {
              if (!shape || this.disposed) return;
              mesh.setGeometry(shape.geometry);
              if (shape.map) mesh.setDayMap(shape.map);
            });
          }
          if (moon.shape === 'grid') {
            void loadShape(this.host.baseUrl, moon.id).then((grid) => {
              if (!grid || this.disposed) return;
              const shaped = bodySphere(mesh.radiusKm);
              applyShape(shaped, grid);
              mesh.setGeometry(shaped);
            });
          }
        },
      });
    });
    const palette = ['#7cc4ff', '#ffb74d', '#81c784', '#ce93d8', '#f48fb1', '#4dd0e1', '#fff176', '#a1887f'];
    this.missions.forEach((mission, index) => {
      const natural = mission.objectType === 'natural';
      const color = mission.color ?? palette[index % palette.length] ?? DEFAULT_PROBE_COLOR;
      this.colors.set(mission.id, color);
      this.probeMarkers.setColor(index, color);
      const line = new LineSegments(
        new BufferGeometry(),
        new LineBasicMaterial({ color, transparent: true, opacity: 0.6 }),
      );
      line.frustumCulled = false;
      line.visible = false;
      // Shares the far line's material (same style).
      const near = new Line(new BufferGeometry(), line.material);
      near.frustumCulled = false;
      near.visible = false;
      this.lineGroup.add(line, near);
      const capturedLine = new LineSegments(new BufferGeometry(), line.material);
      capturedLine.frustumCulled = false;
      capturedLine.visible = false;
      renderer.scene.add(capturedLine);
      const orbit = natural
        ? anchoredOrbit(
            new Line(
              new BufferGeometry(),
              new LineBasicMaterial({ color, transparent: true, opacity: 0.35 }),
            ),
          )
        : undefined;
      if (orbit) renderer.scene.add(orbit.line);
      const mesh =
        natural && mission.radiusKm
          ? new BodyMesh({
              name: mission.id,
              radiusKm: mission.radiusKm,
              radiiKm: mission.radiiKm,
              dayMap: placeholderTexture(hexToRgb(color)),
              nightMap: black,
              ambient: 0.03,
              relief: reliefStrength(mission.id),
            })
          : undefined;
      if (mesh) renderer.scene.add(mesh.mesh);
      this.probes.push({
        mission,
        index,
        natural,
        mesh,
        load: mesh ? () => this.loadTexture(mission.id, color, mesh) : undefined,
        line,
        near,
        lineAnchor: undefined,
        lineInterval: -1,
        orbit,
        captured: undefined,
        capturedPlanetKm: undefined,
        nearPlanet: undefined,
        nearBuiltJd: Number.NaN,
        nearAnchor: undefined,
        capturedLine,
        capturedPlanet: undefined,
        capturedExtentKm: 0,
        track: this.makeTrack(undefined),
        entry: undefined,
        sample: { kind: 'none', state: undefined, beyondS: 0 },
        scene: undefined,
        orbiter: this.createOrbiter(mission, color),
      });
    });
    const comets = CometsCatalogSchema.parse(cometsJson).comets;
    const asteroids = AsteroidsCatalogSchema.parse(asteroidsJson).asteroids;
    this.markers = {
      comet: new MarkerPoints(Math.max(1, comets.length), 7, { depthTest: false }),
      asteroid: new MarkerPoints(Math.max(1, asteroids.length), 6, { depthTest: false }),
    };
    renderer.scene.add(this.markers.comet.points, this.markers.asteroid.points);
    const addSmallBody = (kind: SmallBodyKind, id: string, name: Comet['name'], index: number): void => {
      const color = SMALL_BODY_COLOR[kind];
      this.colors.set(`${kind}:${id}`, color);
      this.markers[kind].setColor(index, color);
      const orbit = anchoredOrbit(
        new Line(
          new BufferGeometry(),
          new LineBasicMaterial({ color, transparent: true, opacity: SMALL_BODY_ORBIT_OPACITY }),
        ),
      );
      orbit.line.visible = false;
      renderer.scene.add(orbit.line);
      this.smallBodies.push({
        kind,
        id,
        name,
        index,
        orbit,
        tail: kind === 'comet' ? new CometTail(renderer.scene) : undefined,
        track: this.makeTrack(undefined),
        entry: undefined,
        sample: { kind: 'none', state: undefined, beyondS: 0 },
        scene: undefined,
      });
    };
    comets.forEach((c, i) => addSmallBody('comet', c.id, c.name, i));
    asteroids.forEach((a, i) => addSmallBody('asteroid', a.id, a.name, i));
    this.cometCatalog = comets;
    this.asteroidCatalog = asteroids;

    this.sceneModel = new SceneModel(renderer.scene, renderer.renderer, host.baseUrl);
    this.hiddenMissions = parseHiddenMissions(host.initialParams, this.missions);
    this.panel = new SolarPanel(
      host.i18n,
      PLANETS,
      this.moons.map((m) => m.moon),
      this.stars.map((s) => s.star),
      this.missions,
      this.colors,
      (m) => m.ephemeris !== 'none',
      this.logScale,
      {
        onSelectPlanet: (p) => this.select({ kind: 'planet', planet: p }, { focus: true, frame: true }),
        onSelectSun: () => this.select({ kind: 'sun' }, { focus: true, frame: true }),
        onSelectMission: (m) => this.select({ kind: 'mission', mission: m }, { focus: true, frame: true }),
        onSelectMoon: (m) => this.select({ kind: 'moon', moon: m }, { focus: true, frame: true }),
        onSelectStar: (star) => this.select({ kind: 'star', star }, { focus: true, frame: true }),
        onToggleStars: (on) => {
          this.showStars = on;
          this.host.syncUrl();
        },
        onToggleNearbyStars: (on) => {
          this.showNearbyStars = on;
          this.host.syncUrl();
        },
        onToggleComets: (on) => this.toggleSmallBodies('comet', on),
        onSelectComet: (comet) => this.select({ kind: 'comet', comet }, { focus: true, frame: true }),
        onToggleAsteroids: (on) => this.toggleSmallBodies('asteroid', on),
        onSelectAsteroid: (asteroid) =>
          this.select({ kind: 'asteroid', asteroid }, { focus: true, frame: true }),
        onToggleCandidates: (on) => {
          this.showCandidates = on;
          this.host.syncUrl();
        },
        onToggleLogScale: (on) => {
          this.host.follow.stop();
          this.logScale = on;
          this.trajectoriesKey = '';
          this.renderDetail(false);
          this.host.syncUrl();
        },
        onMissionVisibility: (hidden) => {
          this.hiddenMissions = new Set(hidden);
          const sel = this.selection;
          if (sel?.kind === 'mission' && hidden.has(sel.mission.id)) this.select(undefined);
          this.trajectoriesKey = '';
          this.host.syncUrl();
        },
      },
      this.hiddenMissions,
      this.showStars,
      this.showNearbyStars,
      comets,
      this.shown.comet,
      asteroids,
      this.shown.asteroid,
      this.showCandidates,
    );
    this.panel.visible = window.matchMedia('(min-width: 900px)').matches;
    this.ring = new SelectionMarker();
    renderer.scene.add(this.ring.points);
    this.detail = new DetailPanel(host.i18n, {
      onClose: () => this.select(undefined),
      onToggleFollow: () => (host.follow.active ? host.follow.stop() : this.startFollowing()),
    });
    host.mount(this.panel.element);
    host.mount(this.detail.element);
    this.offMapVariant = onMapVariantChange((body) => {
      const sel = this.selection;
      const id = sel?.kind === 'planet' ? sel.planet.id : sel?.kind === 'moon' ? sel.moon.id : undefined;
      if (id === body) this.renderDetail(false);
    });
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
    for (const [bodyId, json] of [
      ['mercury', mercurySitesJson],
      ['venus', venusSitesJson],
      ['titan', titanSitesJson],
    ] as const) {
      const mesh =
        this.planets.find((x) => x.info.id === bodyId)?.mesh ??
        this.moons.find((m) => m.moon.id === bodyId)?.mesh;
      const radiusKm =
        this.planets.find((x) => x.info.id === bodyId)?.info.radiusKm ??
        this.moons.find((m) => m.moon.id === bodyId)?.moon.radiusKm;
      if (mesh && radiusKm)
        this.surfaceSites.set(
          bodyId,
          new SurfaceSites(bodyId, LandingSitesSchema.parse(json), mesh, radiusKm),
        );
    }
    this.refreshLabels();
    this.restoreFromUrl(host.initialParams);
    void this.loadEphemerides();
    if (host.e2e) this.installTestHook();
  }

  /** The "body-fixed" frame of this view is the J2000 ecliptic. */
  /** The Sun, planets, moons and small bodies drawn at true scale (the same set that hides markers). */
  cameraObstacles(): readonly CameraObstacle[] {
    return this.occluders.filter((o) => !o.model).map((o) => ({ centreKm: o.sceneKm, radiusKm: o.radiusKm }));
  }

  distancesToScale(): boolean {
    return !this.logScale;
  }

  bodyOrientation(): Quat {
    return ECLIPTIC_Q;
  }

  update(f: ViewFrame): void {
    const date = new Date(f.nowMs);
    this.tdbJd = utcToTdbJd(date);
    this.sceneQ = f.sceneFromInertial;
    const map = (p: Vec3): Vec3 => (this.logScale ? logScalePosition(p) : p);

    this.updateSunspots(date);
    for (const p of this.planets) {
      p.eqj = heliocentricKm(p.info.body, date);
      p.scene = quatRotate(this.sceneQ, map(p.eqj));
      const orientation =
        p.info.id === 'earth' ? earthOrientation(date) : bodyOrientationEqj(p.info.body, date);
      p.mesh.setOrientation(quatMultiply(this.sceneQ, orientation));
      this.surfaceSites.get(p.info.id)?.update(p.scene, quatMultiply(this.sceneQ, orientation));
      p.mesh.setSunDirection(normalize(scale(p.scene, -1)));
      p.mesh.mesh.visible = !this.logScale;
    }
    for (const t of this.probes) {
      t.sample = this.sampleOrbiter(t, date) ?? t.track.sample(this.tdbJd);
      const s = t.sample.state;
      t.scene =
        s && !this.hiddenMissions.has(t.mission.id) && this.missionDrawn(t.mission)
          ? quatRotate(this.sceneQ, map(s.posKm))
          : undefined;
      if (t.mesh) {
        t.mesh.mesh.visible = !this.logScale && t.scene !== undefined;
        if (t.scene) t.mesh.setSunDirection(normalize(scale(t.scene, -1)));
        // Only Ceres has a published rotation model among the small bodies shown here; Haumea's pole and spin
        // are known, not its rotation phase (illustrative, see haumeaOrientationEqj).
        if (t.mission.id === 'ceres')
          t.mesh.setOrientation(quatMultiply(this.sceneQ, ceresOrientationEqj(this.tdbJd)));
        if (t.mission.id === 'haumea')
          t.mesh.setOrientation(quatMultiply(this.sceneQ, haumeaOrientationEqj(this.tdbJd)));
      }
      this.probeMarkers.setColor(
        t.index,
        this.colors.get(t.mission.id) ?? DEFAULT_PROBE_COLOR,
        t.sample.kind === 'extrapolated' || t.sample.kind === 'modelled' ? 0.45 : 1,
      );
    }

    // Osculating orbits: rebuilt on scale change, clock jump, or once the body has moved a little along them.
    const orbitsKey = `${this.logScale}|${f.clockEpoch}`;
    for (const p of this.planets) {
      if (!needsRebuild(p.orbit, orbitsKey, f.nowMs)) continue;
      const state = heliocentricState(p.info.body, date);
      this.buildOrbit(
        p.orbit,
        state,
        GM_KM3_S2.sun + p.info.gmKm3S2,
        p.info.radiusKm,
        orbitsKey,
        f.nowMs,
        map,
      );
    }
    for (const t of this.probes) {
      if (!t.orbit) continue;
      const state = t.sample.state;
      // A candidate dwarf planet not drawn (box unticked, not selected) has no position and no orbit.
      t.orbit.line.visible = state !== undefined && t.scene !== undefined;
      if (!state || !t.orbit.line.visible || !needsRebuild(t.orbit, orbitsKey, f.nowMs)) continue;
      this.buildOrbit(t.orbit, state, GM_KM3_S2.sun, t.mission.radiusKm ?? 100, orbitsKey, f.nowMs, map);
    }
    for (const t of this.probes) this.updateOrbiterLine(t, orbitsKey, f.nowMs);
    this.updateSmallBodies(orbitsKey, f.nowMs, map);
    this.updateMoons(date, f.nowMs, orbitsKey);
    if (this.pendingFrame && this.selection?.kind === 'moon') {
      const m = this.moons.find(
        (x) => this.selection?.kind === 'moon' && x.moon.id === this.selection.moon.id,
      );
      const pos = m?.scene;
      if (m && pos) {
        // Close enough to see the moon's whole orbit around its planet.
        const aKm = m.moon.elements?.aKm ?? (m.state ? length(m.state.posKm) : 0);
        this.host.frameObject(pos, {
          tiltRad: 35 * DEG_TO_RAD,
          targetFraction: 1,
          distanceKm: Math.max(aKm * 2.2, m.moon.radiusKm * 12),
        });
      }
      this.pendingFrame = false;
    }
    if (this.pendingFrame && this.selection?.kind === 'mission') {
      const { mission } = this.selection;
      const t = this.probes.find((x) => x.mission.id === mission.id);
      if (t?.scene && t.orbiter?.elements && !this.logScale) {
        // The whole orbit and its planet, like a moon's.
        this.host.frameObject(t.scene, {
          tiltRad: 35 * DEG_TO_RAD,
          targetFraction: 1,
          distanceKm: t.orbiter.elements.semiMajorAxisKm * 4,
        });
        this.pendingFrame = false;
      }
    }
    if (this.pendingFrame && this.selection?.kind === 'star') {
      this.host.aimAt(quatRotate(this.sceneQ, this.starOf(this.selection.star).dirEqj));
      this.pendingFrame = false;
    }
    if (this.pendingFrame && this.selection?.kind === 'sun') {
      // From the Earth's side (the hemisphere NOAA observes), about ten solar radii away.
      this.host.frameObject(this.earthScene(), {
        tiltRad: 8 * DEG_TO_RAD,
        targetFraction: 0,
        distanceKm: SUN_RADIUS_KM * 10,
      });
      this.pendingFrame = false;
    }
    if (this.pendingFrame) {
      const pos = this.scenePositionOf(this.selection);
      // Look from above the ecliptic so the object does not sit on top of the Sun.
      // Aim between the Sun and the object so both are in view.
      if (pos)
        this.host.frameObject(pos, {
          tiltRad: 50 * DEG_TO_RAD,
          targetFraction: 0.5,
          distanceKm: length(pos) * 1.9,
        });
      // A spacecraft selected from the URL has no position until its ephemeris loads: keep the request until then.
      if (pos || this.ephemeridesSettled) this.pendingFrame = false;
    }
    const trajectoriesKey = `${this.bare ? selectionKey(this.selection) : ''}|${this.logScale}|${this.probes.map((t) => (t.entry ? 1 : 0)).join('')}|${this.probes.map((t) => t.sample.kind).join()}`;
    if (trajectoriesKey !== this.trajectoriesKey) {
      this.trajectoriesKey = trajectoriesKey;
      for (const t of this.probes) this.refreshTrajectory(t, map);
    }
    for (const t of this.probes) {
      // The far line leaves out the current interval: rebuild it when time moves to another one.
      if (this.currentInterval(t) !== t.lineInterval) this.refreshTrajectory(t, map);
      this.refreshNearTrajectory(t, map);
    }
  }

  placeOrigin(originKm: Vec3): void {
    this.originKm = originKm;
    const o = originKm;
    const rel = (p: Vec3): Vec3 => sub(p, o);
    const sun = rel([0, 0, 0]);
    this.sun.mesh.position.set(sun[0], sun[1], sun[2]);
    this.glow.position.copy(this.sun.mesh.position);
    const q = this.sceneQ;
    for (const t of this.probes) {
      if (t.lineAnchor) {
        const r = rel(quatRotate(q, t.lineAnchor));
        t.line.position.set(r[0], r[1], r[2]);
        t.line.quaternion.set(q.x, q.y, q.z, q.w);
      }
      if (t.scene) {
        // Placed where it was built (free flight), or at the probe (following a planet).
        const r = rel(t.nearAnchor ? quatRotate(q, t.nearAnchor) : t.scene);
        t.near.position.set(r[0], r[1], r[2]);
        t.near.quaternion.set(q.x, q.y, q.z, q.w);
      }
      this.placeCapturedLine(t, rel);
      this.placeOrbiterLine(t, rel);
    }
    const map = (p: Vec3): Vec3 => (this.logScale ? logScalePosition(p) : p);
    for (const orbit of [...this.planets.map((p) => p.orbit), ...this.probes.map((t) => t.orbit)]) {
      if (!orbit?.anchorEqj) continue;
      const r = rel(quatRotate(this.sceneQ, map(orbit.anchorEqj)));
      orbit.line.position.set(r[0], r[1], r[2]);
      orbit.line.quaternion.set(this.sceneQ.x, this.sceneQ.y, this.sceneQ.z, this.sceneQ.w);
    }
    // The Sun always; planet and small-body meshes only at true scale (hidden in log scale).
    this.occluders = [{ id: 'sun', sceneKm: [0, 0, 0], radiusKm: SUN_RADIUS_KM }];
    if (!this.logScale) {
      for (const p of this.planets)
        this.occluders.push({ id: p.info.id, sceneKm: p.scene, radiusKm: p.mesh.boundingRadiusKm });
      for (const t of this.probes) {
        if (t.mesh && t.scene && t.mission.radiusKm)
          this.occluders.push({
            id: t.mission.id,
            sceneKm: t.scene,
            radiusKm: Math.max(t.mission.radiusKm, t.mesh.boundingRadiusKm),
          });
      }
    }
    // The selected spacecraft's or asteroid's 3D model hides the markers and labels behind it, like a body.
    const model = this.modelOccluder();
    if (model) this.occluders.push(model);
    this.placeMoons(rel);
    // The Sun's glare: the bodies in front of it and the selected model.
    this.sunGlare.update(
      originKm,
      [0, 0, 0],
      this.occluders
        .filter((o) => !o.model && o.id !== 'sun')
        .map((o) => ({ centreKm: o.sceneKm, radiusKm: o.radiusKm })),
      model ? (p) => this.sceneModel.blocks(originKm, p, model.sceneKm) : undefined,
    );
    this.placeSites();
    // A followed body seen large names itself: no marker or ring over its disc (as for its label).
    const large = this.followedBodyLarge();
    const selKey = this.selection ? selectionKey(this.selection) : undefined;
    for (const p of this.planets) {
      const r = rel(p.scene);
      p.mesh.mesh.position.set(r[0], r[1], r[2]);
      if (this.behindBody(p.scene, p.info.id) || (large && selKey === `planet:${p.info.id}`))
        this.planetMarkers.hide(p.index);
      else this.planetMarkers.setPosition(p.index, r[0], r[1], r[2]);
      this.maybeLoad(p, r, p.info.radiusKm);
      p.rings?.setLighting(normalize(scale(p.scene, -1)), r);
    }
    for (const t of this.probes) {
      if (t.scene) {
        const r = rel(t.scene);
        if (
          this.unresolved(t) ||
          this.behindBody(t.scene, t.mission.id) ||
          (large && selKey === `mission:${t.mission.id}`)
        )
          this.probeMarkers.hide(t.index);
        else this.probeMarkers.setPosition(t.index, r[0], r[1], r[2]);
        t.mesh?.mesh.position.set(r[0], r[1], r[2]);
        this.maybeLoad(t, r, t.mission.radiusKm ?? 0);
      } else {
        this.probeMarkers.hide(t.index);
      }
    }
    this.placeSmallBodies(rel);
    const modelShown = this.placeModel(rel);
    const selected = this.scenePositionOf(this.selection);
    // No ring for the Sun: its disc shows where it is, and the ring would sit at its centre.
    const ringed = selected && !modelShown && !large && this.selection?.kind !== 'sun';
    this.ring.set(ringed ? rel(selected) : undefined);
    this.planetMarkers.commit();
    this.probeMarkers.commit();
    this.markers.comet.commit();
    this.markers.asteroid.commit();
    this.moonMarkers.commit();
    this.placeLabels();
  }

  /** Comet and asteroid markers, orbits and (comets, true scale only) their illustrative tails. */
  private placeSmallBodies(rel: (p: Vec3) => Vec3): void {
    const q = this.sceneQ;
    const map = (p: Vec3): Vec3 => (this.logScale ? logScalePosition(p) : p);
    const camera = this.host.renderer.camera.position;
    for (const c of this.smallBodies) {
      const markers = this.markers[c.kind];
      const s = c.sample.state;
      if (!c.scene || !s) {
        markers.hide(c.index);
        c.tail?.hide();
        continue;
      }
      const r = rel(c.scene);
      if (this.behindBody(c.scene, smallBodyKey(c))) markers.hide(c.index);
      else markers.setPosition(c.index, r[0], r[1], r[2]);
      if (c.orbit.anchorEqj) {
        const a = rel(quatRotate(q, map(c.orbit.anchorEqj)));
        c.orbit.line.position.set(a[0], a[1], a[2]);
        c.orbit.line.quaternion.set(q.x, q.y, q.z, q.w);
      }
      if (!c.tail) continue;
      if (this.logScale) c.tail.hide();
      else c.tail.place(r, c.scene, quatRotate(q, s.velKmS), [camera.x, camera.y, camera.z], c.entry?.m1);
    }
  }

  /**
   * The 3D model drawn last frame, at its selection's current place (its mesh is tested; the radius, enclosing it,
   * is only informative).
   */
  private modelOccluder(): { id: string; sceneKm: Vec3; radiusKm: number; model: true } | undefined {
    const sel = this.selection;
    if (this.logScale || this.sceneModel.shownSizePx === 0 || !sel) return undefined;
    if (sel.kind === 'mission') {
      const probe = this.probes.find((t) => t.mission.id === sel.mission.id);
      const entry = modelFor(`mission:${sel.mission.id}`);
      return probe?.scene && entry
        ? { id: sel.mission.id, sceneKm: probe.scene, radiusKm: entry.sizeM / 2000, model: true }
        : undefined;
    }
    if (sel.kind === 'asteroid') {
      const c = this.smallBodyOf(sel);
      const entry = c && modelFor(smallBodyKey(c));
      return c?.scene && entry
        ? { id: smallBodyKey(c), sceneKm: c.scene, radiusKm: entry.sizeM / 2000, model: true }
        : undefined;
    }
    return undefined;
  }

  /** The selected spacecraft's or asteroid's 3D model, in place of its marker when close (true scale only). */
  private placeModel(rel: (p: Vec3) => Vec3): boolean {
    const sel = this.selection;
    const camera = this.host.renderer.camera;
    const focalPx = this.host.renderer.canvas.clientHeight / 2 / Math.tan((camera.fov * DEG_TO_RAD) / 2);
    const asteroid = sel?.kind === 'asteroid' ? this.smallBodyOf(sel) : undefined;
    const asteroidModel = asteroid?.scene && !this.logScale ? modelFor(smallBodyKey(asteroid)) : undefined;
    if (asteroid?.scene && asteroidModel && sel?.kind === 'asteroid') {
      // Shape model turning about its z axis (taken as the pole) at its rotation period; the phase and pole
      // direction are illustrative.
      const hours = sel.asteroid.rotationHours ?? 24;
      const spin = quatFromAxisAngle([0, 0, 1], ((this.tdbJd * 24) / hours) * 2 * Math.PI);
      const shown = this.sceneModel.update(
        asteroidModel,
        rel(asteroid.scene),
        quatMultiply(this.sceneQ, spin),
        normalize(scale(asteroid.scene, -1)),
        focalPx,
      );
      if (shown) this.markers.asteroid.hide(asteroid.index);
      return shown;
    }
    const probe =
      sel?.kind === 'mission' ? this.probes.find((t) => t.mission.id === sel.mission.id) : undefined;
    const entry = probe && !this.logScale ? modelFor(`mission:${probe.mission.id}`) : undefined;
    const scene = probe?.scene;
    const earth = this.planets.find((p) => p.info.id === 'earth')?.scene;
    if (!probe || !entry || !scene || !earth) {
      this.sceneModel.update(undefined, undefined, QUAT_IDENTITY, [1, 0, 0], focalPx);
      return false;
    }
    const sunDir = normalize(scale(scene, -1));
    const toEarth = normalize(sub(earth, scene));
    // High-gain antenna at the Earth; roll from the scene north (seen from afar, the Sun and the Earth are
    // nearly aligned, so the Sun would not fix it).
    const earthAxis = entry.earthAxis ?? '+z';
    const q = alignAxes(
      axisVector(earthAxis),
      toEarth,
      axisVector(earthAxis.endsWith('z') ? '+y' : '+z'),
      [0, 0, 1],
    );
    const shown = this.sceneModel.update(entry, rel(scene), q, sunDir, focalPx);
    if (shown) this.probeMarkers.hide(probe.index);
    return shown;
  }

  /** Captured line at its planet; shown like the moons (wide enough on screen, or selected), not in log scale. */
  private placeCapturedLine(t: ProbeObject, rel: (p: Vec3) => Vec3): void {
    const planet = t.capturedPlanet;
    const line = t.capturedLine;
    if (!planet || this.logScale || !t.line.visible || t.capturedExtentKm === 0) {
      line.visible = false;
      return;
    }
    const camera = this.host.renderer.camera;
    const focalPx = this.host.renderer.canvas.clientHeight / 2 / Math.tan((camera.fov * DEG_TO_RAD) / 2);
    const r = rel(planet.scene);
    const selected = this.selection?.kind === 'mission' && this.selection.mission.id === t.mission.id;
    line.visible = selected || (t.capturedExtentKm / Math.max(1, length(r))) * focalPx >= MOON_MIN_ORBIT_PX;
    const q = this.sceneQ;
    line.position.set(r[0], r[1], r[2]);
    line.quaternion.set(q.x, q.y, q.z, q.w);
  }

  uiTick(): void {
    this.renderDetail(false);
    this.refreshCometMagnitudes();
  }

  /** The comet list follows the shown date: magnitudes again once it has moved by a day. */
  private refreshCometMagnitudes(): void {
    if (this.cometMagnitudesJd === undefined || Math.abs(this.tdbJd - this.cometMagnitudesJd) < 1) return;
    this.cometMagnitudesJd = this.tdbJd;
    const next = this.smallBodyMagnitudes('comet');
    const shown = (m: ReadonlyMap<string, number>): string =>
      [...m].map(([id, mag]) => `${id}:${mag.toFixed(1)}`).join(',');
    if (shown(next) === shown(this.cometMagnitudes)) return;
    this.cometMagnitudes = next;
    this.panel.setCometMagnitudes(next);
  }

  click(xCss: number, yCss: number, double: boolean): void {
    // A site of the selected body: described in the panel's second tab, the body stays selected and followed.
    const site = this.siteAt(xCss, yCss);
    if (site) {
      this.pickSite(site);
      return;
    }
    let best: { sel: Selection; d: number; depth: number } | undefined;
    const consider = (sel: Selection, scene: Vec3 | undefined): void => {
      if (!scene || !sel) return;
      const p = this.project(scene, selectionId(sel));
      if (!p) return;
      const d = Math.hypot(p.x - xCss, p.y - yCss);
      if (d > pickRadiusPx(PICK_RADIUS_PX)) return;
      const depth = length(sub(scene, this.originKm));
      const better = !best || (Math.abs(d - best.d) < 3 ? depth < best.depth : d < best.d);
      if (better) best = { sel, d, depth };
    };
    for (const p of this.planets) consider({ kind: 'planet', planet: p.info }, p.scene);
    for (const t of this.probes)
      if (!this.unresolved(t)) consider({ kind: 'mission', mission: t.mission }, t.scene);
    for (const m of this.moons) if (m.shown) consider({ kind: 'moon', moon: m.moon }, m.scene);
    for (const b of this.smallBodies) consider(this.smallBodySelection(b), b.scene);
    // The Sun: anywhere on its disc (objects in front of it are picked first).
    if (!best) {
      const c = this.project([0, 0, 0]);
      const distanceKm = Math.max(1, length(this.originKm));
      const discPx = (SUN_RADIUS_KM / distanceKm) * this.focalPx();
      if (c && Math.hypot(c.x - xCss, c.y - yCss) <= Math.max(discPx, pickRadiusPx(PICK_RADIUS_PX)))
        best = { sel: { kind: 'sun' }, d: 0, depth: distanceKm };
    }
    // Stars, behind everything: their name, or the star itself.
    if (!best) {
      const hit = this.labels.hit(xCss, yCss);
      const named = hit?.startsWith('*:') ? this.stars.find((s) => `*:${s.star.id}` === hit) : undefined;
      if (named) best = { sel: { kind: 'star', star: named.star }, d: 0, depth: Infinity };
    }
    if (!best) {
      for (const s of this.stars) {
        if (!this.starNamed(s)) continue;
        const p = this.projectStar(s);
        if (!p) continue;
        const d = Math.hypot(p.x - xCss, p.y - yCss);
        if (d <= pickRadiusPx(PICK_RADIUS_PX) && (!best || d < best.d))
          best = { sel: { kind: 'star', star: s.star }, d, depth: Infinity };
      }
    }
    if (best) this.select(best.sel, { follow: double });
  }

  dataVersions(): ReadonlyMap<string, string> {
    return this.loadedData;
  }

  writeUrl(p: URLSearchParams): void {
    const sel = this.selection;
    if (sel?.kind === 'sun') p.set('sel', 'sun');
    if (sel?.kind === 'planet') p.set('sel', sel.planet.id);
    if (this.showSites) p.set('sites', '1');
    if (sel?.kind === 'mission') p.set('sel', sel.mission.id);
    if (sel?.kind === 'moon') p.set('sel', `moon:${sel.moon.id}`);
    if (sel?.kind === 'star') p.set('sel', `star:${sel.star.id}`);
    if (sel?.kind === 'comet') p.set('sel', `comet:${sel.comet.id}`);
    if (sel?.kind === 'asteroid') p.set('sel', `asteroid:${sel.asteroid.id}`);
    if (this.shown.comet) p.set('comets', '1');
    if (this.shown.asteroid) p.set('asteroids', '1');
    if (this.showCandidates) p.set('candidates', '1');
    if (this.bare) p.set('bare', '1');
    // A site shown in the second tab: its body is implied (selectId resolves it).
    if (this.site && this.detailTab === 'sub') p.set('sel', `site:${this.site.id}`);
    if (this.logScale) p.set('log', '1');
    if (this.showStars) p.set('stars', '1');
    if (this.showNearbyStars) p.set('nearby', '1');
    if (this.starMap && sel?.kind === 'star') {
      p.set('map', '1');
      if (this.starMap.pick) p.set('pick', `star:${this.starMap.pick}`);
    }
    writeHiddenMissions(p, this.hiddenMissions, this.missions);
  }

  dispose(): void {
    this.disposed = true;
    this.offMapVariant();
    for (const sites of this.surfaceSites.values()) sites.dispose();
    const scene = this.host.renderer.scene;
    scene.remove(
      this.sun.mesh,
      this.glow,
      ...this.sunGlare.objects,
      this.lineGroup,
      this.planetMarkers.points,
      this.probeMarkers.points,
    );
    this.sun.dispose();
    this.sunGlare.dispose();
    this.sceneModel.dispose();
    for (const p of this.planets) {
      scene.remove(p.mesh.mesh);
      p.mesh.dispose();
      p.rings?.dispose();
      scene.remove(p.orbit.line);
      p.orbit.line.geometry.dispose();
      p.orbit.line.material.dispose();
    }
    for (const t of this.probes) {
      t.line.geometry.dispose();
      scene.remove(t.capturedLine);
      t.capturedLine.geometry.dispose();
      t.near.geometry.dispose();
      t.line.material.dispose();
      if (t.orbiter) {
        scene.remove(t.orbiter.line);
        t.orbiter.line.geometry.dispose();
        t.orbiter.line.material.dispose();
      }
      if (t.orbit) {
        scene.remove(t.orbit.line);
        t.orbit.line.geometry.dispose();
        t.orbit.line.material.dispose();
      }
    }
    this.planetMarkers.dispose();
    this.probeMarkers.dispose();
    scene.remove(this.markers.comet.points, this.markers.asteroid.points);
    this.markers.comet.dispose();
    this.markers.asteroid.dispose();
    for (const c of this.smallBodies) {
      c.tail?.dispose();
      scene.remove(c.orbit.line);
      c.orbit.line.geometry.dispose();
      c.orbit.line.material.dispose();
    }
    scene.remove(this.ring.points);
    for (const t of this.probes) {
      if (t.mesh) {
        scene.remove(t.mesh.mesh);
        t.mesh.dispose();
      }
    }
    scene.remove(this.moonMarkers.points);
    this.moonMarkers.dispose();
    for (const m of this.moons) {
      scene.remove(m.mesh.mesh, m.orbit);
      m.mesh.dispose();
      m.orbit.geometry.dispose();
      m.orbit.material.dispose();
    }
    this.labels.dispose();
    delete (window as { __perigeeTest?: unknown }).__perigeeTest;
  }

  // --- internals -----------------------------------------------------------------------------------------

  /** Starts the deferred load once the body (at camera-relative `relKm`) is near enough to show detail. */
  private maybeLoad(o: LazyLoad, relKm: Vec3, radiusKm: number): void {
    if (!o.load || this.logScale || length(relKm) > radiusKm * TEXTURE_LOAD_RADII) return;
    const load = o.load;
    o.load = undefined;
    load();
  }

  private loadTexture(id: string, color: string, mesh: BodyMesh): void {
    if (!textureLevels(id, 'color')) return;
    const renderer = this.host.renderer;
    attachRelief(mesh, id, renderer, this.host.baseUrl);
    loadProgressiveTexture({
      baseUrl: this.host.baseUrl,
      body: id,
      name: 'color',
      maxTextureSize: renderer.maxTextureSize,
      anisotropy: renderer.renderer.capabilities.getMaxAnisotropy(),
      placeholderRgb: hexToRgb(color),
      onUpdate: (tex) => {
        if (!this.disposed) mesh.setDayMap(tex);
      },
    });
    // A second map chosen from the info panel (Titan in infrared, Venus's radar surface): loaded when first wanted.
    const variant = MAP_VARIANTS[id];
    if (variant) {
      mesh.setAltVariant(
        () => altShown(id),
        () =>
          loadProgressiveTexture({
            baseUrl: this.host.baseUrl,
            body: id,
            name: variant.alt,
            maxTextureSize: renderer.maxTextureSize,
            anisotropy: renderer.renderer.capabilities.getMaxAnisotropy(),
            placeholderRgb: hexToRgb(color),
            onUpdate: (tex) => {
              if (!this.disposed) mesh.setAltMap(tex);
            },
          }),
      );
    }
  }

  /** Sunspots are an enhancement: without the dataset the Sun is drawn without them. */
  private async loadSunRegions(manifest: Manifest): Promise<void> {
    const regions = await loadOptionalDataset(this.host.baseUrl, manifest, 'sun.regions', SunRegionsSchema);
    if (!regions || this.disposed) return;
    this.loadedData.set(datasetKey('sun.regions'), regions.entry.sha256);
    this.sunRegions = regions.data;
  }

  /** Active regions at the date, placed on the Sun in the scene frame (sunspots effect). */
  private updateSunspots(date: Date): void {
    const regions = this.sunRegions;
    if (!regions || !effectEnabled('sunspots')) {
      this.sun.setSpots([], [0, 0, 1]);
      this.panel.setSunspotReport(undefined);
      return;
    }
    const q = quatMultiply(this.sceneQ, bodyOrientationEqj(Astronomy.Body.Sun, date));
    const groups = sunspotGroups(regions, date);
    this.sun.setSpots(
      groups.map((g) => ({
        dirScene: quatRotate(q, heliographicDirection(g.latRad, g.lonRad)),
        radiusRad: g.radiusRad,
        spots: g.spots,
        strength: g.strength,
        region: g.region,
      })),
      quatRotate(q, [0, 0, 1]),
    );
    let latest: string | undefined;
    for (const g of groups) if (!latest || g.reportDate > latest) latest = g.reportDate;
    this.panel.setSunspotReport(latest);
  }

  private makeTrack(table: ConstructorParameters<typeof EphemerisTrack>[0]): EphemerisTrack {
    return new EphemerisTrack(table, {
      muKm3S2: GM_KM3_S2.sun,
      maxExtrapolationDays: HIGH_ORBIT_MAX_EXTRAPOLATION_DAYS,
    });
  }

  private async loadEphemerides(): Promise<void> {
    const { host } = this;
    host.showNotice(host.i18n.t('solar.loading'));
    try {
      const manifest = await loadManifest(host.baseUrl);
      this.manifest = manifest;
      this.moonEphemerides = manifest.moons;
      for (const kind of ['comet', 'asteroid'] as const)
        if (this.shown[kind] || this.selection?.kind === kind) this.requestSmallBodies(kind);
      void this.loadSunRegions(manifest);
      let oldest: Date | undefined;
      // Each ephemeris on its own: one missing or corrupt file must not hide the others.
      let failed = 0;
      let loaded = 0;
      await Promise.all(
        this.probes.map(async (t) => {
          await this.loadOrbiter(t, manifest);
          if (this.disposed) return;
          const entry = manifest.ephemerides[t.mission.id];
          if (!entry || entry.centralBody !== 'sun') return;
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
          t.track = this.makeTrack(table);
          t.entry = entry;
          const fetched = new Date(entry.fetchedAt);
          if (!oldest || fetched < oldest) oldest = fetched;
        }),
      );
      if (this.disposed) return;
      if (failed > 0 && loaded === 0) throw new Error(`no ephemeris could be loaded (${failed} failed)`);
      this.panel.setFetched(oldest);
      host.showNotice(undefined);
      this.ephemeridesSettled = true;
      this.renderDetail(false);
    } catch (err) {
      console.error(err);
      this.ephemeridesSettled = true;
      host.showNotice(host.i18n.t('solar.unavailable'));
    }
  }

  /** The orbit line and state of a spacecraft that orbits a planet of this view (`planetOrbit`). */
  private createOrbiter(mission: Mission, color: string): PlanetOrbiter | undefined {
    const planet = this.planets.find((p) => p.info.id === mission.planetOrbit?.planet);
    if (!planet) return undefined;
    // Dashed: modelled from elements, not from an ephemeris.
    const line = new Line(
      new BufferGeometry(),
      mission.planetOrbit?.elements
        ? new LineDashedMaterial({
            color,
            dashSize: 500,
            gapSize: 350,
            transparent: true,
            opacity: ORBIT_OPACITY,
          })
        : new LineBasicMaterial({ color, transparent: true, opacity: ORBIT_OPACITY }),
    );
    line.frustumCulled = false;
    line.visible = false;
    this.host.renderer.scene.add(line);
    return {
      planet,
      line,
      anchorKm: [0, 0, 0],
      builtMs: 0,
      key: '',
      elements: undefined,
      track: undefined,
      entry: undefined,
      state: undefined,
    };
  }

  /** Its Horizons vectors relative to the planet; without them it keeps its heliocentric ones. */
  private async loadOrbiter(t: ProbeObject, manifest: Manifest): Promise<void> {
    const entry = manifest.orbiters[t.mission.id];
    if (!t.orbiter || !entry) return;
    try {
      const table = await loadEphemeris(this.host.baseUrl, entry);
      t.orbiter.track = orbiterTrack(table, t.orbiter.planet.info.gmKm3S2);
      t.orbiter.entry = entry;
    } catch (err) {
      console.warn(`Orbiter ephemeris unavailable: ${t.mission.id}`, err);
    }
  }

  /** Heliocentric sample of a spacecraft in orbit around a planet, from its planet-relative data. */
  private sampleOrbiter(t: ProbeObject, date: Date): TrackSample | undefined {
    const o = t.orbiter;
    const orbit = t.mission.planetOrbit;
    if (!o) return undefined;
    o.state = undefined;
    if (!inPlanetOrbit(orbit, date.getTime())) return undefined;
    const rel = orbiterSample(orbit, o.track, this.tdbJd);
    if (!rel?.state) return rel;
    o.state = rel.state;
    const p = heliocentricState(o.planet.info.body, date);
    return {
      ...rel,
      state: { posKm: add(o.planet.eqj, rel.state.posKm), velKmS: add(p.velKmS, rel.state.velKmS) },
    };
  }

  /** Osculating ellipse around the planet; rebuilt every frame while selected (the camera can be metres away). */
  private updateOrbiterLine(t: ProbeObject, orbitsKey: string, nowMs: number): void {
    const o = t.orbiter;
    if (!o?.state) return;
    const period = (o.elements?.periodS ?? 0) * 1000;
    const selected = this.selection?.kind === 'mission' && this.selection.mission.id === t.mission.id;
    if (!selected && o.key === orbitsKey && Math.abs(nowMs - o.builtMs) <= ORBIT_REBUILD_FRACTION * period)
      return;
    const mu = o.planet.info.gmKm3S2;
    o.elements = osculatingElements(o.state, mu);
    const offsets = ellipseOffsetsAround(o.state, mu, 1e-6);
    if (offsets) setLinePositions(o.line, Array.from(offsets));
    if (o.line.material instanceof LineDashedMaterial) o.line.computeLineDistances();
    o.anchorKm = o.state.posKm;
    o.builtMs = nowMs;
    o.key = orbitsKey;
  }

  private placeOrbiterLine(t: ProbeObject, rel: (p: Vec3) => Vec3): void {
    const o = t.orbiter;
    if (!o) return;
    o.line.visible = o.state !== undefined && t.scene !== undefined && !this.logScale && !this.unresolved(t);
    if (!o.line.visible) return;
    const r = rel(add(o.planet.scene, quatRotate(this.sceneQ, o.anchorKm)));
    o.line.position.set(r[0], r[1], r[2]);
    o.line.quaternion.set(this.sceneQ.x, this.sceneQ.y, this.sceneQ.z, this.sceneQ.w);
  }

  /** An orbiter too close to its planet on screen to be told apart: not drawn unless selected, like the moons. */
  private unresolved(t: ProbeObject): boolean {
    const o = t.orbiter;
    if (!o?.state) return false;
    if (this.selection?.kind === 'mission' && this.selection.mission.id === t.mission.id) return false;
    if (this.logScale) return true;
    const aKm = o.elements?.semiMajorAxisKm ?? length(o.state.posKm);
    const toPlanet = Math.max(1, length(sub(o.planet.scene, this.originKm)));
    return (aKm / toPlanet) * this.focalPx() < MOON_MIN_ORBIT_PX;
  }

  /** Whole ephemeris window; solid while interpolated, dashed when extrapolated, grey when too old. */
  private refreshTrajectory(t: ProbeObject, map: (p: Vec3) => Vec3): void {
    t.nearBuiltJd = Number.NaN;
    const table = t.track.table;
    const kind = t.sample.kind;
    // Small bodies show their osculating orbit instead (their ephemeris window covers only a small arc).
    t.line.visible =
      table !== undefined &&
      !t.natural &&
      !this.hiddenMissions.has(t.mission.id) &&
      this.missionDrawn(t.mission);
    if (!table || t.natural) return;
    t.captured ??= this.capturedRows(table);
    // Segment pairs (LineSegments), densified with the same Hermite interpolation as the marker; captured
    // stretches are skipped, and the current interval is drawn by the near line. Offsets from an anchor near
    // the spacecraft: absolute heliocentric Float32 vertices would be off by kilometres and jitter as the
    // camera moves.
    const interval = this.currentInterval(t);
    t.lineInterval = interval;
    const anchor = map(t.sample.state?.posKm ?? table.state(table.rows - 1).posKm);
    t.lineAnchor = anchor;
    const segments: number[] = [];
    const push = (p: Vec3): void => {
      const m = map(p);
      segments.push(m[0] - anchor[0], m[1] - anchor[1], m[2] - anchor[2]);
    };
    for (let i = 0; i + 1 < table.rows; i++) {
      if (i === interval) continue;
      if (t.captured[i] && t.captured[i + 1]) continue;
      const t0 = table.time(i);
      const t1 = table.time(i + 1);
      let prev = table.state(i).posKm;
      for (let k = 1; k <= TRAJECTORY_SUBSTEPS; k++) {
        const next =
          k === TRAJECTORY_SUBSTEPS
            ? table.state(i + 1).posKm
            : (table.interpolate(t0 + ((t1 - t0) * k) / TRAJECTORY_SUBSTEPS)?.posKm ?? prev);
        push(prev);
        push(next);
        prev = next;
      }
    }
    setLinePositions(t.line, segments);
    this.buildCapturedLine(t, table, interval);
    const color = this.colors.get(t.mission.id) ?? DEFAULT_PROBE_COLOR;
    const dashed = kind === 'extrapolated';
    if (dashed !== t.line.material instanceof LineDashedMaterial) {
      t.line.material.dispose();
      t.line.material = dashed
        ? new LineDashedMaterial({ color, dashSize: 0.05 * AU_KM, gapSize: 0.04 * AU_KM, transparent: true })
        : new LineBasicMaterial({ color, transparent: true });
      t.near.material = t.line.material;
      t.capturedLine.material = t.line.material;
    }
    if (dashed) {
      t.line.computeLineDistances();
      t.capturedLine.computeLineDistances();
    }
    this.styleTrajectory(t);
  }

  /** Captured stretches around one planet (that of the current interval, else the first one), planet-relative. */
  private buildCapturedLine(
    t: ProbeObject,
    table: NonNullable<EphemerisTrack['table']>,
    interval: number,
  ): void {
    // A planet orbiter draws its own ellipse: daily heliocentric samples cannot follow its orbit.
    const captured = t.orbiter ? undefined : t.captured;
    const code = captured
      ? interval >= 0 && captured[interval] && captured[interval] === captured[interval + 1]
        ? captured[interval]
        : captured.find((c) => c > 0)
      : undefined;
    const planet = code ? this.planets[code - 1] : undefined;
    t.capturedPlanet = planet;
    if (!captured || !code || !planet) {
      setLinePositions(t.capturedLine, []);
      return;
    }
    t.capturedPlanetKm ??= new Map();
    const cache = t.capturedPlanetKm;
    const planetAt = (key: number, time: number): Vec3 => {
      let p = cache.get(key);
      if (!p) {
        p = heliocentricKm(planet.info.body, tdbJdToDate(time));
        cache.set(key, p);
      }
      return p;
    };
    const segments: number[] = [];
    let extent = 0;
    const push = (p: Vec3, planetKm: Vec3): void => {
      const x = p[0] - planetKm[0];
      const y = p[1] - planetKm[1];
      const z = p[2] - planetKm[2];
      extent = Math.max(extent, Math.hypot(x, y, z));
      segments.push(x, y, z);
    };
    for (let i = 0; i + 1 < table.rows; i++) {
      if (i === interval || captured[i] !== code || captured[i + 1] !== code) continue;
      const t0 = table.time(i);
      const t1 = table.time(i + 1);
      let prevTime = t0;
      let prev = table.state(i).posKm;
      for (let k = 1; k <= TRAJECTORY_SUBSTEPS; k++) {
        const time = t0 + ((t1 - t0) * k) / TRAJECTORY_SUBSTEPS;
        const next =
          k === TRAJECTORY_SUBSTEPS ? table.state(i + 1).posKm : (table.interpolate(time)?.posKm ?? prev);
        push(prev, planetAt(i * TRAJECTORY_SUBSTEPS + k - 1, prevTime));
        push(next, planetAt(i * TRAJECTORY_SUBSTEPS + k, time));
        prev = next;
        prevTime = time;
      }
    }
    t.capturedExtentKm = extent;
    setLinePositions(t.capturedLine, segments);
  }

  /** Interval of the ephemeris containing the current time, or −1 outside the window. */
  private currentInterval(t: ProbeObject): number {
    const table = t.track.table;
    if (!table || t.natural || t.sample.kind !== 'interpolated' || table.rows < 2) return -1;
    return table.intervalIndex(this.tdbJd);
  }

  /**
   * The current interval, densified towards the current time (a vertex), relative to the spacecraft: the line
   * passes exactly through the marker at any zoom.
   */
  private refreshNearTrajectory(t: ProbeObject, map: (p: Vec3) => Vec3): void {
    const table = t.track.table;
    const i = t.lineInterval;
    const now = t.sample.state;
    const code = t.captured?.[i];
    const planet =
      code && t.captured?.[i + 1] === code && !this.logScale ? this.planets[code - 1] : undefined;
    t.near.visible =
      t.line.visible && table !== undefined && i >= 0 && now !== undefined && !(t.orbiter && code);
    if (!t.near.visible || !table || !now) return;
    // A free-flying probe moves along its own curve: the line (relative to where it was built) is rebuilt after
    // NEAR_REBUILD_FRACTION of the interval (43 s for a one-day step; every frame at high rates). The selected
    // probe's line is rebuilt every frame, like one following a planet: the camera can be metres from it, and a
    // line built earlier drifted a few pixels off it (Float32 vertices hundreds of km from their anchor) before
    // snapping back.
    const span = table.time(i + 1) - table.time(i);
    const selected = this.selection?.kind === 'mission' && this.selection.mission.id === t.mission.id;
    const fresh = selected
      ? this.tdbJd === t.nearBuiltJd
      : Math.abs(this.tdbJd - t.nearBuiltJd) < span * NEAR_REBUILD_FRACTION;
    if (!planet && fresh) return;
    const centre = map(now.posKm);
    t.nearBuiltJd = this.tdbJd;
    t.nearAnchor = planet ? undefined : centre;
    // Captured: follow the planet's motion, so the near line continues the planet-relative captured line. The
    // planet is interpolated over the interval from its states at both ends (Hermite, ~0.03 km over a day)
    // instead of evaluating the planetary theory at every sample, every frame.
    let planetAt: ((tJd: number) => Vec3) | undefined;
    if (planet) {
      const key = `${planet.info.id}:${table.time(i)}:${table.time(i + 1)}`;
      if (t.nearPlanet?.key !== key) {
        const t0 = table.time(i);
        const t1 = table.time(i + 1);
        t.nearPlanet = {
          key,
          t0,
          s0: heliocentricState(planet.info.body, tdbJdToDate(t0)),
          t1,
          s1: heliocentricState(planet.info.body, tdbJdToDate(t1)),
        };
      }
      const np = t.nearPlanet;
      planetAt = (tJd) => hermite(np.t0, np.s0, np.t1, np.s1, tJd).posKm;
    }
    const planetNow = planetAt?.(this.tdbJd);
    const points: number[] = [];
    for (const time of nearSampleTimes(table.time(i), table.time(i + 1), this.tdbJd, NEAR_SAMPLES_PER_SIDE)) {
      const p = time === this.tdbJd ? now.posKm : (table.interpolate(time)?.posKm ?? now.posKm);
      if (planet && planetNow) {
        const pl = time === this.tdbJd || !planetAt ? planetNow : planetAt(time);
        points.push(
          p[0] - pl[0] - (now.posKm[0] - planetNow[0]),
          p[1] - pl[1] - (now.posKm[1] - planetNow[1]),
          p[2] - pl[2] - (now.posKm[2] - planetNow[2]),
        );
        continue;
      }
      const m = map(p);
      points.push(m[0] - centre[0], m[1] - centre[1], m[2] - centre[2]);
    }
    setLinePositions(t.near, points);
  }

  /** Probe trajectory style: grey when the position is hidden, opaque when selected. */
  private styleTrajectory(t: ProbeObject): void {
    const color = this.colors.get(t.mission.id) ?? DEFAULT_PROBE_COLOR;
    const kind = t.sample.kind;
    const selected = this.selection?.kind === 'mission' && this.selection.mission.id === t.mission.id;
    const m = t.line.material as LineBasicMaterial | LineDashedMaterial;
    m.color.set(kind === 'hidden' ? '#8a8f98' : color);
    m.opacity = kind === 'hidden' ? (selected ? 0.6 : 0.35) : selected ? 1 : 0.6;
  }

  /** The selected object's orbit or trajectory stands out (as in the Moon and Mars views). */
  private styleOrbits(): void {
    const sel = this.selection;
    const set = (material: Material, selected: boolean): void => {
      (material as LineBasicMaterial).opacity = selected ? 0.9 : ORBIT_OPACITY;
    };
    for (const p of this.planets)
      set(p.orbit.line.material, sel?.kind === 'planet' && sel.planet.id === p.info.id);
    for (const t of this.probes) {
      const selected = sel?.kind === 'mission' && sel.mission.id === t.mission.id;
      if (t.orbiter) set(t.orbiter.line.material, selected);
      if (t.orbit) set(t.orbit.line.material, selected);
      else this.styleTrajectory(t);
    }
    for (const m of this.moons) set(m.orbit.material, sel?.kind === 'moon' && sel.moon.id === m.moon.id);
    // Comets and asteroids: fainter while not selected (many long, crossing orbits).
    for (const c of this.smallBodies) {
      const selected = selectionKey(sel) === smallBodyKey(c);
      (c.orbit.line.material as LineBasicMaterial).opacity = selected ? 0.9 : SMALL_BODY_ORBIT_OPACITY;
    }
  }

  /**
   * Marks ephemeris rows where the spacecraft is captured by a planet: within CAPTURE_HILL_FRACTION of its Hill
   * radius for at least CAPTURE_MIN_DAYS in a row. Cheap radial pre-filter before computing planet positions.
   */
  private capturedRows(table: NonNullable<EphemerisTrack['table']>): Uint8Array {
    const rows = table.rows;
    const inside = new Uint8Array(rows);
    for (const [index, planet] of PLANETS.entries()) {
      if (planet.dwarf) continue;
      const aKm = Math.cbrt(GM_KM3_S2.sun * ((planet.periodDays * SECONDS_PER_DAY) / (2 * Math.PI)) ** 2);
      for (let i = 0; i < rows; i++) {
        const pos = table.state(i).posKm;
        const r = length(pos);
        const reach = CAPTURE_HILL_FRACTION * hillRadiusKm(planet, r);
        // Planet eccentricities are ≤ 0.21 (Mercury).
        if (r < aKm * 0.78 - reach || r > aKm * 1.22 + reach) continue;
        const planetKm = heliocentricKm(planet.body, tdbJdToDate(table.time(i)));
        if (length(sub(pos, planetKm)) < reach) inside[i] = index + 1;
      }
    }
    // Keep only long stays (orbiting, station-keeping), not flybys.
    for (let i = 0; i < rows;) {
      if (!inside[i]) {
        i++;
        continue;
      }
      let j = i;
      while (j + 1 < rows && inside[j + 1] === inside[i]) j++;
      if (table.time(j) - table.time(i) < CAPTURE_MIN_DAYS) inside.fill(0, i, j + 1);
      i = j + 1;
    }
    return inside;
  }

  /** The selection of a comet or an asteroid. */
  private smallBodySelection(b: SmallBodyObject): NonNullable<Selection> {
    if (b.kind === 'comet') {
      const comet = this.cometCatalog.find((c) => c.id === b.id);
      if (!comet) throw new Error(`unknown small body ${smallBodyKey(b)}`);
      return { kind: 'comet', comet };
    }
    const asteroid = this.asteroidCatalog.find((a) => a.id === b.id);
    if (!asteroid) throw new Error(`unknown small body ${smallBodyKey(b)}`);
    return { kind: 'asteroid', asteroid };
  }

  private smallBodyOf(sel: Selection): SmallBodyObject | undefined {
    if (sel?.kind !== 'comet' && sel?.kind !== 'asteroid') return undefined;
    const key = selectionKey(sel);
    return this.smallBodies.find((b) => smallBodyKey(b) === key);
  }

  /** Dwarf planet candidates are drawn while their box is ticked, or the selected one; everything else always. */
  private missionDrawn(m: Mission): boolean {
    const sel = this.selection;
    // Bare: the IAU dwarf planets only (no spacecraft, no candidates), or the selected one.
    if (this.bare) return m.dwarfStatus === 'iau' || (sel?.kind === 'mission' && sel.mission.id === m.id);
    return (
      m.dwarfStatus !== 'candidate' ||
      this.showCandidates ||
      (sel?.kind === 'mission' && sel.mission.id === m.id)
    );
  }

  private toggleSmallBodies(kind: SmallBodyKind, on: boolean): void {
    this.shown[kind] = on;
    if (on) this.requestSmallBodies(kind);
    this.host.syncUrl();
  }

  /** Drawn: every body of its kind while the box is ticked, else only the selected one. */
  private smallBodyDrawn(c: SmallBodyObject): boolean {
    return this.shown[c.kind] || selectionKey(this.selection) === smallBodyKey(c);
  }

  /** Comet and asteroid positions (Horizons vectors) and osculating orbits, rebuilt after a couple of days. */
  private updateSmallBodies(orbitsKey: string, nowMs: number, map: (p: Vec3) => Vec3): void {
    for (const c of this.smallBodies) {
      if (!this.smallBodyDrawn(c)) {
        c.scene = undefined;
        c.orbit.line.visible = false;
        continue;
      }
      c.sample = c.track.sample(this.tdbJd);
      const s = c.sample.state;
      c.scene = s ? quatRotate(this.sceneQ, map(s.posKm)) : undefined;
      c.orbit.line.visible = s !== undefined;
      if (!s) continue;
      this.markers[c.kind].setColor(
        c.index,
        SMALL_BODY_COLOR[c.kind],
        c.sample.kind === 'extrapolated' ? 0.45 : 1,
      );
      if (
        c.orbit.key === orbitsKey &&
        c.orbit.anchorEqj !== undefined &&
        Math.abs(nowMs - c.orbit.builtMs) < SMALL_BODY_ORBIT_REBUILD_MS
      )
        continue;
      const offsets = conicOffsetsAround(s, GM_KM3_S2.sun, 1e-7);
      const anchor = map(s.posKm);
      const out = new Float32Array(offsets.length);
      for (let i = 0; i + 2 < offsets.length; i += 3) {
        const p = map([
          s.posKm[0] + (offsets[i] ?? 0),
          s.posKm[1] + (offsets[i + 1] ?? 0),
          s.posKm[2] + (offsets[i + 2] ?? 0),
        ]);
        out[i] = p[0] - anchor[0];
        out[i + 1] = p[1] - anchor[1];
        out[i + 2] = p[2] - anchor[2];
      }
      setLinePositions(c.orbit.line, out);
      c.orbit.anchorEqj = s.posKm;
      c.orbit.builtMs = nowMs;
      c.orbit.key = orbitsKey;
    }
  }

  /** Loads the Horizons vectors of every comet or asteroid once (kind shown or one selected). */
  private requestSmallBodies(kind: SmallBodyKind): void {
    if (this.requested[kind] || !this.manifest) return;
    this.requested[kind] = true;
    const entries = kind === 'comet' ? this.manifest.comets : this.manifest.asteroids;
    void Promise.all(
      this.smallBodies
        .filter((c) => c.kind === kind)
        .map(async (c) => {
          const entry = entries[c.id];
          if (!entry) return;
          try {
            const table = await loadEphemeris(this.host.baseUrl, entry);
            if (this.disposed) return;
            this.loadedData.set(smallBodyEphemerisKey(kind, c.id), entry.sha256);
            c.track = this.makeTrack(table);
            c.entry = entry;
          } catch (err) {
            console.warn(`Ephemeris unavailable: ${smallBodyKey(c)}`, err);
          }
        }),
    ).then(() => {
      if (this.disposed) return;
      // Comets are listed by brightness; asteroids by size (catalogue values).
      if (kind === 'comet') {
        this.cometMagnitudesJd = this.tdbJd;
        this.cometMagnitudes = this.smallBodyMagnitudes('comet');
        this.panel.setCometMagnitudes(this.cometMagnitudes);
      }
      this.renderDetail(false);
    });
  }

  /** Estimated magnitude now (Horizons' M1/k1 law for comets, H and G for asteroids), by id. */
  private smallBodyMagnitudes(kind: SmallBodyKind): Map<string, number> {
    const out = new Map<string, number>();
    for (const c of this.smallBodies) {
      if (c.kind !== kind) continue;
      const s = c.track.sample(this.tdbJd).state;
      const m = s && this.magnitudeOf(c, s.posKm);
      if (m !== undefined) out.set(c.id, m);
    }
    return out;
  }

  private magnitudeOf(c: SmallBodyObject, posKm: Vec3): number | undefined {
    const rAu = length(posKm) / AU_KM;
    const toEarth = sub(this.earthEqj(), posKm);
    const deltaAu = length(toEarth) / AU_KM;
    const { m1, k1, h, g } = c.entry ?? {};
    if (c.kind === 'comet')
      return m1 !== undefined && k1 !== undefined ? cometMagnitude(m1, k1, rAu, deltaAu) : undefined;
    if (h === undefined) return undefined;
    const toSun = scale(posKm, -1);
    const phaseRad = Math.acos(
      Math.max(
        -1,
        Math.min(
          1,
          (toSun[0] * toEarth[0] + toSun[1] * toEarth[1] + toSun[2] * toEarth[2]) /
            (length(toSun) * length(toEarth)),
        ),
      ),
    );
    return asteroidMagnitude(h, g ?? 0.15, rAu, deltaAu, phaseRad);
  }

  /** Rebuilds an osculating orbit around `state` (vertices relative to the body; see placeOrigin). */
  private buildOrbit(
    orbit: AnchoredOrbit,
    state: { posKm: Vec3; velKmS: Vec3 },
    muKm3S2: number,
    radiusKm: number,
    key: string,
    nowMs: number,
    map: (p: Vec3) => Vec3,
  ): void {
    const r = length(state.posKm);
    // First step ≈ 2 % of the body radius, so the line stays on the body even at the closest zoom.
    const minStepRad = Math.min(1e-5, Math.max(1e-10, (0.02 * radiusKm) / r));
    const offsets = ellipseOffsetsAround(state, muKm3S2, minStepRad);
    const periodS = osculatingElements(state, muKm3S2).periodS;
    if (!offsets || !periodS) {
      orbit.line.visible = false;
      return;
    }
    const anchor = map(state.posKm);
    const out = new Float32Array(offsets.length);
    for (let i = 0; i + 2 < offsets.length; i += 3) {
      const p = map([
        state.posKm[0] + (offsets[i] ?? 0),
        state.posKm[1] + (offsets[i + 1] ?? 0),
        state.posKm[2] + (offsets[i + 2] ?? 0),
      ]);
      out[i] = p[0] - anchor[0];
      out[i + 1] = p[1] - anchor[1];
      out[i + 2] = p[2] - anchor[2];
    }
    setLinePositions(orbit.line, out);
    orbit.anchorEqj = state.posKm;
    orbit.builtMs = nowMs;
    orbit.periodMs = periodS * 1000;
    orbit.key = key;
  }

  /**
   * True when the Sun, a planet or a small body (other than `selfId`) hides `sceneKm` from the camera. `key`
   * (default `selfId`) names the point for the hold after the selected 3D model hid it.
   */
  private behindBody(sceneKm: Vec3, selfId: string, key = selfId): boolean {
    return this.occluders.some(
      (o) =>
        o.id !== selfId &&
        (o.model
          ? this.sceneModel.hides(this.originKm, sceneKm, o.sceneKm, key)
          : occludedBySphereAt(this.originKm, sceneKm, o.sceneKm, o.radiusKm)),
    );
  }

  private project(sceneKm: Vec3, selfId?: string): { x: number; y: number } | undefined {
    if (selfId !== undefined && this.behindBody(sceneKm, selfId)) return undefined;
    const canvas = this.host.renderer.canvas;
    const r = sub(sceneKm, this.originKm);
    return this.labels.project(
      r,
      sceneKm,
      this.host.renderer.camera,
      this.originKm,
      0,
      canvas.clientWidth,
      canvas.clientHeight,
    );
  }

  private refreshLabels(): void {
    const lang = this.host.i18n.lang;
    this.labels.setItems([
      ...this.planets.map((p) => ({
        id: `p:${p.info.id}`,
        text: p.info.name[lang],
        className: 'label-planet',
      })),
      ...this.probes.map((t) => ({
        id: `m:${t.mission.id}`,
        text: t.mission.name[lang],
        className: t.natural ? 'label-planet' : 'label-mission',
      })),
      ...this.moons.map((m) => ({
        id: `s:${m.moon.id}`,
        text: m.moon.name[lang],
        className: 'label-planet',
      })),
      ...this.smallBodies.map((c) => ({
        id: `${c.kind === 'comet' ? 'c' : 'a'}:${c.id}`,
        text: c.name[lang],
        className: `label-${c.kind}`,
      })),
      ...[...this.surfaceSites.values()].flatMap((sites) =>
        sites.sites.map((site) => ({ id: `ls:${site.id}`, text: site.name[lang], className: 'label-site' })),
      ),
      ...this.stars.map((s) => {
        const selected = this.selection?.kind === 'star' && this.selection.star.id === s.star.id;
        return {
          id: `*:${s.star.id}`,
          text: s.star.name[lang],
          className: selected ? 'label-star label-selected' : 'label-star',
          leaderPx: STAR_LEADER_PX,
        };
      }),
    ]);
  }

  /** Opens a star's 3D map (src/ui/StarMap.ts, loaded on demand), mirrored in the URL while it is open. */
  private openStarMap(star: Star, pick?: string): void {
    this.starMap = { pick };
    this.host.syncUrl();
    void import('../ui/StarMap').then((m) => {
      if (this.disposed) return;
      m.openStarMap(this.host.i18n, star.id, {
        pick,
        embedded: document.documentElement.classList.contains('embed'),
        onPick: (id) => {
          if (this.disposed) return;
          this.starMap = { pick: id };
          this.host.syncUrl();
        },
        onClose: () => {
          if (this.disposed) return;
          this.starMap = undefined;
          this.host.syncUrl();
        },
      });
    });
  }

  private starOf(star: Star): StarObject {
    return this.stars.find((s) => s.star.id === star.id) ?? { star, dirEqj: starDirectionEqj(star) };
  }

  /** Named on the sky: the stars of each group whose box is ticked, the selected one always. */
  private starNamed(s: StarObject): boolean {
    return (
      (this.showStars && isBrightStar(s.star)) ||
      (this.showNearbyStars && isNearbyStar(s.star)) ||
      (this.selection?.kind === 'star' && this.selection.star.id === s.star.id)
    );
  }

  /**
   * The star's direction relative to the camera, at a distance inside the clipping range (only the direction
   * matters on screen), or undefined when the Sun, a planet or a small body hides it.
   */
  private starRender(s: StarObject): Vec3 | undefined {
    const dir = quatRotate(this.sceneQ, s.dirEqj);
    const far = add(this.originKm, scale(dir, STAR_TEST_DISTANCE_KM));
    if (this.behindBody(far, '', `*:${s.star.id}`)) return undefined;
    // In a headset the camera's planes are in metres of the tracking space, and a point near the eyes would show
    // the label double: there the star stands far out, beyond the planets, as the sky does.
    const r = this.host.renderer;
    return scale(dir, r.presenting ? r.clipKm.farKm * 0.5 : r.camera.near * 4);
  }

  private projectStar(s: StarObject): { x: number; y: number } | undefined {
    const r = this.starRender(s);
    if (!r) return undefined;
    const canvas = this.host.renderer.canvas;
    return this.labels.project(
      r,
      r,
      this.host.renderer.camera,
      [0, 0, 0],
      0,
      canvas.clientWidth,
      canvas.clientHeight,
    );
  }

  private placeLabels(): void {
    const camera = this.host.renderer.camera;
    const canvas = this.host.renderer.canvas;
    const w = canvas.clientWidth;
    const hgt = canvas.clientHeight;
    const o = this.originKm;
    const sel = this.selection;
    this.labels.begin();
    for (const p of this.planets) {
      const selected = sel?.kind === 'planet' && sel.planet.id === p.info.id;
      const hiddenP =
        this.behindBody(p.scene, p.info.id) ||
        (!selected && this.host.isTracked(p.info.id)) ||
        (selected && this.bodyHidesLabel(p.scene, p.info.radiusKm));
      this.labels.place(
        `p:${p.info.id}`,
        hiddenP ? undefined : sub(p.scene, o),
        hiddenP ? undefined : p.scene,
        camera,
        o,
        0,
        w,
        hgt,
        selected ? LabelPriority.Selected : PLANET_PRIORITY,
      );
      const pr = this.project(p.scene);
      if (pr) this.labels.obstacle(pr.x, pr.y, 8, PLANET_PRIORITY);
    }
    for (const t of this.probes) {
      if (!t.scene) continue;
      const selected = sel?.kind === 'mission' && sel.mission.id === t.mission.id;
      const hiddenM =
        this.unresolved(t) ||
        this.behindBody(t.scene, t.mission.id) ||
        (!selected && this.host.isTracked(t.mission.id)) ||
        (selected &&
          (t.natural ? this.bodyHidesLabel(t.scene, t.mission.radiusKm ?? 0) : this.modelHidesLabel()));
      this.labels.place(
        `m:${t.mission.id}`,
        hiddenM ? undefined : sub(t.scene, o),
        hiddenM ? undefined : t.scene,
        camera,
        o,
        0,
        w,
        hgt,
        selected ? LabelPriority.Selected : t.natural ? PLANET_PRIORITY : LabelPriority.Orbiting,
      );
    }
    for (const m of this.moons) {
      const selected = sel?.kind === 'moon' && sel.moon.id === m.moon.id;
      const scene =
        m.shown &&
        m.scene &&
        !this.behindBody(m.scene, m.moon.id) &&
        (selected || !this.host.isTracked(`moon:${m.moon.id}`)) &&
        !(selected && this.bodyHidesLabel(m.scene, m.moon.radiusKm))
          ? m.scene
          : undefined;
      this.labels.place(
        `s:${m.moon.id}`,
        scene ? sub(scene, o) : undefined,
        scene,
        camera,
        o,
        0,
        w,
        hgt,
        selected ? LabelPriority.Selected : MOON_PRIORITY,
      );
    }
    for (const c of this.smallBodies) {
      const key = smallBodyKey(c);
      const selected = selectionKey(sel) === key;
      const scene =
        c.scene &&
        !this.behindBody(c.scene, key) &&
        (selected || !this.host.isTracked(key)) &&
        !(selected && this.modelHidesLabel())
          ? c.scene
          : undefined;
      this.labels.place(
        `${c.kind === 'comet' ? 'c' : 'a'}:${c.id}`,
        scene ? sub(scene, o) : undefined,
        scene,
        camera,
        o,
        0,
        w,
        hgt,
        selected ? LabelPriority.Selected : SMALL_BODY_PRIORITY,
      );
    }
    this.placeSiteLabels(camera, w, hgt);
    for (const s of this.stars) {
      const selected = sel?.kind === 'star' && sel.star.id === s.star.id;
      const r = this.starNamed(s) ? this.starRender(s) : undefined;
      this.labels.place(
        `*:${s.star.id}`,
        r,
        r,
        camera,
        [0, 0, 0],
        0,
        w,
        hgt,
        selected ? LabelPriority.Selected : LabelPriority.Star,
      );
    }
    this.labels.layout(w, hgt);
  }

  /** Equatorial / polar radius of an oblate body, or the three semi-axes of a triaxial one. */
  private shapeRow(radiiKm: readonly [number, number, number] | undefined): [string, string] | undefined {
    if (!radiiKm) return undefined;
    const { i18n } = this.host;
    const [a, b, c] = radiiKm.map((r) => i18n.number(r, r < 1000 ? 1 : 0));
    return a === b
      ? [i18n.t('info.radiiEqPolar'), `${a} / ${c} km`]
      : [i18n.t('info.semiAxes'), `${a} × ${b} × ${c} km`];
  }

  /** A followed spacecraft's label goes once its 3D model is large enough to name itself. */
  private modelHidesLabel(): boolean {
    return this.host.follow.active && this.sceneModel.shownSizePx > MODEL_LABEL_MAX_PX;
  }

  /** The followed selection is a celestial body whose disc covers more than MODEL_LABEL_MAX_PX. */
  private followedBodyLarge(): boolean {
    const sel = this.selection;
    if (sel?.kind === 'planet') {
      const p = this.planets.find((x) => x.info.id === sel.planet.id);
      return p !== undefined && this.bodyHidesLabel(p.scene, p.info.radiusKm);
    }
    if (sel?.kind === 'moon') {
      const m = this.moons.find((x) => x.moon.id === sel.moon.id);
      return m?.scene !== undefined && this.bodyHidesLabel(m.scene, m.moon.radiusKm);
    }
    if (sel?.kind === 'mission') {
      const t = this.probes.find((x) => x.mission.id === sel.mission.id);
      return (
        t?.natural === true && t.scene !== undefined && this.bodyHidesLabel(t.scene, t.mission.radiusKm ?? 0)
      );
    }
    return false;
  }

  /** Same for a followed celestial body (true scale only): its disc names itself once wide enough. */
  private bodyHidesLabel(sceneKm: Vec3, radiusKm: number): boolean {
    if (!this.host.follow.active || this.logScale || !this.originKm) return false;
    const camera = this.host.renderer.camera.position;
    const r = sub(sceneKm, this.originKm);
    const distKm = Math.hypot(r[0] - camera.x, r[1] - camera.y, r[2] - camera.z);
    return ((2 * radiusKm) / Math.max(distKm, 1e-9)) * this.focalPx() > MODEL_LABEL_MAX_PX;
  }

  private restoreFromUrl(p: URLSearchParams): void {
    const sel = p.get('sel');
    if (sel) this.selectId(sel);
  }

  selectId(sel: string | undefined): boolean {
    if (sel === undefined) {
      this.select(undefined);
      return true;
    }
    if (sel === 'sun') {
      this.select({ kind: 'sun' }, { frame: true });
      return true;
    }
    const planet = PLANETS.find((x) => x.id === sel);
    if (planet) {
      this.select({ kind: 'planet', planet }, { frame: true });
      return true;
    }
    const mission = this.missions.find((m) => m.id === sel);
    if (mission) {
      this.select({ kind: 'mission', mission }, { frame: true });
      return true;
    }
    const moon = this.moons.find((m) => `moon:${m.moon.id}` === sel)?.moon;
    if (moon) {
      this.select({ kind: 'moon', moon }, { frame: true });
      return true;
    }
    const small = this.smallBodies.find((b) => smallBodyKey(b) === sel);
    if (small) {
      this.select(this.smallBodySelection(small), { frame: true });
      return true;
    }
    for (const [bodyId, sites] of this.surfaceSites) {
      const site = sites.sites.find((x) => `site:${x.id}` === sel);
      if (!site) continue;
      if (!this.selectBody(bodyId, { frame: true })) return false;
      this.pickSite(site);
      return true;
    }
    const star = this.stars.find((s) => `star:${s.star.id}` === sel)?.star;
    if (star) {
      this.select({ kind: 'star', star }, { frame: true });
      // A link with map=1 opens the star's 3D map (pick=star:<id>: the star compared with it).
      const params = this.host.initialParams;
      if (params.get('map') === '1') this.openStarMap(star, params.get('pick')?.replace(/^star:/, ''));
    }
    return star !== undefined;
  }

  private select(sel: Selection, options: { follow?: boolean; focus?: boolean; frame?: boolean } = {}): void {
    // A hidden mission picked in the list or a link is drawn again (inactive ones are hidden by default).
    if (sel?.kind === 'mission' && this.hiddenMissions.has(sel.mission.id))
      this.panel.showMission(sel.mission.id);
    const cur = this.selection;
    const same = selectionKey(sel) === selectionKey(cur);
    if (!same) {
      this.host.follow.stop();
      this.site = undefined;
      this.detailTab = 'main';
    }
    this.selection = sel;
    if (sel?.kind === 'comet' || sel?.kind === 'asteroid') this.requestSmallBodies(sel.kind);
    this.panel.setSelected(selectionKey(sel));
    this.styleOrbits();
    if (sel?.kind === 'star' || cur?.kind === 'star') this.refreshLabels();
    this.pendingFrame = sel !== undefined && (options.frame ?? false) && !options.follow;
    if (!sel) this.detail.hide();
    else this.renderDetail(options.focus ?? false);
    if (sel && options.follow) this.startFollowing();
    this.host.syncUrl();
  }

  trackedScenePosition(id: string): Vec3 | undefined {
    if (id === 'sun') return [0, 0, 0];
    const planet = this.planets.find((p) => p.info.id === id);
    if (planet) return planet.scene;
    const probe = this.probes.find((t) => t.mission.id === id);
    if (probe) return probe.scene;
    if (id.startsWith('moon:')) return this.moons.find((m) => `moon:${m.moon.id}` === id && m.shown)?.scene;
    return this.smallBodies.find((b) => smallBodyKey(b) === id)?.scene;
  }

  sceneFromEqj(eqjKm: Vec3): Vec3 {
    return quatRotate(this.sceneQ, this.logScale ? logScalePosition(eqjKm) : eqjKm);
  }

  private scenePositionOf(sel: Selection): Vec3 | undefined {
    if (sel?.kind === 'sun') return [0, 0, 0];
    if (sel?.kind === 'planet') return this.planets.find((p) => p.info.id === sel.planet.id)?.scene;
    if (sel?.kind === 'mission') return this.probes.find((t) => t.mission.id === sel.mission.id)?.scene;
    if (sel?.kind === 'comet' || sel?.kind === 'asteroid') {
      // Not computed while its kind is hidden: solve it now when asked (selection, follow, framing).
      const c = this.smallBodyOf(sel);
      const s = c?.track.sample(this.tdbJd).state;
      const map = (p: Vec3): Vec3 => (this.logScale ? logScalePosition(p) : p);
      return c?.scene ?? (s ? quatRotate(this.sceneQ, map(s.posKm)) : undefined);
    }
    if (sel?.kind === 'moon') {
      // A moon too small to show is not computed every frame: solve it now when it is asked for (selection,
      // follow, framing), not only at the next frame.
      const m = this.moons.find((x) => x.moon.id === sel.moon.id);
      if (m && !m.scene) this.solveMoon(m);
      return m?.scene;
    }
    return undefined;
  }

  toggleFollow(): void {
    if (this.host.follow.active) this.host.follow.stop();
    else if (this.selection) this.startFollowing();
  }

  /** `viewFrom`: scene direction from the object towards the camera, instead of its day side. */
  private startFollowing(viewFrom?: Vec3): void {
    const sel = this.selection;
    // Stars are at infinity: nothing to follow.
    if (!sel || sel.kind === 'star' || !this.scenePositionOf(sel)) return;
    // Following supersedes a framing requested by the same selection but not applied yet.
    this.pendingFrame = false;
    // Planets, moons and natural objects (dwarf planets) are framed by their size; spacecraft by their model.
    const radiusKm =
      sel.kind === 'sun'
        ? SUN_RADIUS_KM
        : sel.kind === 'planet'
          ? sel.planet.radiusKm
          : sel.kind === 'moon'
            ? sel.moon.radiusKm
            : sel.kind === 'comet' || sel.kind === 'asteroid'
              ? undefined
              : sel.mission.objectType === 'natural'
                ? sel.mission.radiusKm
                : undefined;
    const body = radiusKm !== undefined && !this.logScale ? bodyFollow(radiusKm) : undefined;
    const modelTarget =
      sel.kind === 'mission'
        ? `mission:${sel.mission.id}`
        : sel.kind === 'asteroid'
          ? selectionKey(sel)
          : undefined;
    const modelKm = modelTarget && !this.logScale ? modelFollowDistanceKm(modelTarget) : undefined;
    // A planet orbiter without a model: from far enough to see its whole orbit and the planet.
    const orbiter =
      sel.kind === 'mission' ? this.probes.find((t) => t.mission === sel.mission)?.orbiter : undefined;
    const orbitKm = orbiter?.state && orbiter.elements ? orbiter.elements.semiMajorAxisKm * 4 : undefined;
    const distanceKm = this.logScale ? 0.08 * AU_KM : (body?.distanceKm ?? modelKm ?? orbitKm ?? 3e6);
    // Seen from the day side, 45° from the Sun direction towards the scene north (the Sun is at the origin).
    // The Sun is seen from the Earth's side, where its spots were observed.
    const pos = this.scenePositionOf(sel) ?? [1, 0, 0];
    const sunward = sel.kind === 'sun' ? normalize(this.earthScene()) : normalize(scale(pos, -1));
    const daySide = sel.kind === 'sun' ? sunward : add(scale(sunward, Math.SQRT1_2), [0, 0, Math.SQRT1_2]);
    this.detail.following = this.host.follow.start(
      () => this.scenePositionOf(this.selection === sel ? sel : undefined),
      distanceKm,
      () => (this.detail.following = false),
      {
        viewFrom: viewFrom ?? daySide,
        ...(body
          ? { minDistanceKm: body.minDistanceKm, surfaceRadiusKm: body.surfaceRadiusKm }
          : orbitKm !== undefined && modelKm === undefined
            ? { minDistanceKm: 100 }
            : modelMinDistance(modelTarget ?? '')),
      },
    );
  }

  /** The Earth in the scene frame (true scale, for viewing directions). */
  private earthScene(): Vec3 {
    return quatRotate(this.sceneQ, this.earthEqj());
  }

  private earthEqj(): Vec3 {
    return this.planets.find((p) => p.info.id === 'earth')?.eqj ?? [AU_KM, 0, 0];
  }

  private distanceRows(posEqj: Vec3): [string, string][] {
    const { i18n } = this.host;
    const t = (k: MessageKey): string => i18n.t(k);
    const au = (km: number): string =>
      `${i18n.number(km / AU_KM, km < 3 * AU_KM ? 3 : 2)} ${t('altimeter.au')}`;
    const toEarth = length(sub(posEqj, this.earthEqj()));
    const lightS = toEarth / LIGHT_SPEED_KM_S;
    const light =
      lightS < 60
        ? `${i18n.number(lightS, 1)} s`
        : lightS < 3600
          ? `${i18n.number(lightS / 60, 1)} min`
          : `${i18n.number(lightS / 3600, 2)} h`;
    return [
      [t('info.distSun'), au(length(posEqj))],
      [t('info.distEarth'), `${au(toEarth)} · ${t('info.lightTime')} ${light}`],
    ];
  }

  private renderDetail(focus: boolean): void {
    const sel = this.selection;
    if (!sel) return;
    const content =
      sel.kind === 'sun'
        ? this.sunDetail()
        : sel.kind === 'planet'
          ? this.planetDetail(sel.planet)
          : sel.kind === 'moon'
            ? this.moonDetail(sel.moon)
            : sel.kind === 'star'
              ? this.starDetail(sel.star)
              : sel.kind === 'comet'
                ? this.cometDetail(sel.comet)
                : sel.kind === 'asteroid'
                  ? this.asteroidDetail(sel.asteroid)
                  : this.missionDetail(sel.mission);
    const part = this.site && this.detailTab === 'sub' && this.selectedSites() ? `|site:${this.site.id}` : '';
    this.detail.show(this.withSites(content), focus, `${selectionKey(sel)}${part}`);
  }

  /** The selected body's id when it has landing sites (Venus, Titan), with them. */
  private selectedSites(): SurfaceSites | undefined {
    const sel = this.selection;
    const id = sel?.kind === 'planet' ? sel.planet.id : sel?.kind === 'moon' ? sel.moon.id : undefined;
    return id === undefined ? undefined : this.surfaceSites.get(id);
  }

  /** Scene position and radius of a body with sites, when drawn (not in log scale, moon shown). */
  private sitesBody(sites: SurfaceSites): { scene: Vec3 } | undefined {
    if (this.logScale) return undefined;
    const planet = this.planets.find((p) => p.info.id === sites.bodyId);
    if (planet) return { scene: planet.scene };
    const moon = this.moons.find((m) => m.moon.id === sites.bodyId);
    return moon?.shown && moon.scene ? { scene: moon.scene } : undefined;
  }

  /** Markers of the selected body's sites: all of them with the checkbox, else only the site in the second tab. */
  private placeSites(): void {
    const selected = this.selectedSites();
    for (const sites of this.surfaceSites.values()) {
      const body = sites === selected ? this.sitesBody(sites) : undefined;
      sites.place(body !== undefined, this.showSites, this.site, this.originKm, body?.scene ?? [0, 0, 0]);
    }
  }

  /** The drawn site marker under the pointer, if any. */
  private siteAt(xCss: number, yCss: number): LandingSite | undefined {
    const sites = this.selectedSites();
    const body = sites && this.sitesBody(sites);
    if (!sites || !body) return undefined;
    let best: { site: LandingSite; d: number } | undefined;
    for (const site of sites.sites) {
      if (!sites.drawn(site, this.showSites, this.site)) continue;
      const scene = sites.sceneOf(site, this.originKm, body.scene);
      const p = scene && this.project(scene, sites.bodyId);
      if (!p) continue;
      const d = Math.hypot(p.x - xCss, p.y - yCss);
      if (d <= pickRadiusPx(PICK_RADIUS_PX) && (!best || d < best.d)) best = { site, d };
    }
    return best?.site;
  }

  /**
   * Describes a site of the selected body in the panel's second tab; the camera keeps on the body. `aim`: follow the
   * body seen from above the site (picked from the list, where it may be on the far side).
   */
  private pickSite(site: LandingSite, aim = false): void {
    this.site = site;
    this.detailTab = 'sub';
    this.renderDetail(false);
    const sites = this.selectedSites();
    const body = sites && this.sitesBody(sites);
    const up = body && sites.directionOf(site, body.scene);
    if (aim && up) this.startFollowing(up);
    this.host.syncUrl();
  }

  private selectBody(bodyId: string, options: { frame?: boolean }): boolean {
    const planet = PLANETS.find((x) => x.id === bodyId);
    const moon = this.moons.find((m) => m.moon.id === bodyId)?.moon;
    if (planet) this.select({ kind: 'planet', planet }, options);
    else if (moon) this.select({ kind: 'moon', moon }, options);
    return planet !== undefined || moon !== undefined;
  }

  /** Site names: the selected one, and the others once the body is large enough on screen for them to fit. */
  private placeSiteLabels(camera: PerspectiveCamera, w: number, hgt: number): void {
    const sites = this.selectedSites();
    const body = sites && this.sitesBody(sites);
    if (!sites || !body) return;
    const o = this.originKm;
    const radiusKm =
      this.planets.find((p) => p.info.id === sites.bodyId)?.info.radiusKm ??
      this.moons.find((m) => m.moon.id === sites.bodyId)?.moon.radiusKm ??
      0;
    const discPx = (radiusKm / Math.max(1, length(sub(body.scene, o)))) * this.focalPx();
    for (const site of sites.sites) {
      const selected = this.site === site;
      if (!sites.drawn(site, this.showSites, this.site) || (!selected && discPx < SITE_LABELS_MIN_DISC_PX))
        continue;
      const scene = sites.sceneOf(site, o, body.scene);
      this.labels.place(
        `ls:${site.id}`,
        scene && sub(scene, o),
        scene,
        camera,
        o,
        0,
        w,
        hgt,
        selected ? LabelPriority.Selected : LabelPriority.Site,
      );
    }
  }

  /** A body with landing sites: the two tabs (the body, a site) and the list of its sites behind a checkbox. */
  private withSites(content: DetailContent): DetailContent {
    const sites = this.selectedSites();
    if (!sites) return content;
    const { i18n } = this.host;
    const lang = i18n.lang;
    const site = this.site;
    const tabs = {
      main: content.title,
      sub: site?.name[lang],
      subPlaceholder: i18n.t('sites.tab'),
      active: site ? this.detailTab : ('main' as const),
      onSelect: (tab: DetailTab) => {
        this.detailTab = tab;
        this.renderDetail(false);
        this.host.syncUrl();
      },
    };
    if (site && this.detailTab === 'sub')
      return { ...this.siteDetail(site, sites), title: content.title, tabs };
    return {
      ...content,
      tabs,
      list: {
        label: sitesLabel(i18n, sites.sites),
        open: this.showSites,
        onToggle: (open) => {
          this.showSites = open;
          this.host.syncUrl();
        },
        items: sites.sites.map((s) => ({
          key: s.id,
          name: s.name[lang],
          detail: `${i18n.maybe(`site.${s.type}`) ?? s.type} · ${s.date.slice(0, 4)}`,
        })),
        current: site?.id,
        onPick: (id) => {
          const picked = sites.sites.find((s) => s.id === id);
          if (picked) this.pickSite(picked, true);
        },
      },
    };
  }

  /** A landing or impact site, as in the Moon and Mars views (its body stays followed). */
  private siteDetail(site: LandingSite, sites: SurfaceSites): DetailContent {
    const { i18n } = this.host;
    const t = (k: MessageKey): string => i18n.t(k);
    const rows: [string, string][] = [
      [t('info.type'), i18n.maybe(`site.${site.type}`) ?? site.type],
      [t('info.date'), site.date],
      [t('info.agency'), site.agency],
    ];
    if (site.country) rows.push([t('info.country'), countryName(i18n, site.country)]);
    rows.push([t('info.coordinates'), i18n.latLon(site.latDeg, site.lonDeg)]);
    return {
      title: site.name[i18n.lang],
      rows,
      ...(site.note ? { notes: site.note[i18n.lang] } : {}),
      sources: site.sources,
      footnote: i18n.format('info.verified', { date: sites.verified }),
      followable: true,
      ...withImage(`site:${site.id}`),
    };
  }

  private scaleBadge(): { text: string; state: BadgeState } | undefined {
    return this.logScale ? { text: this.host.i18n.t('solar.logWarning'), state: 'stale' } : undefined;
  }

  /** The Sun: main figures (IAU 2015 nominal values, NASA fact sheet), rotation, and the sunspot data used. */
  private sunDetail(): DetailContent {
    const { i18n } = this.host;
    const t = (k: MessageKey): string => i18n.t(k);
    const date = this.moonDate ?? new Date();
    const rows: [string, string][] = [this.distanceRows([0, 0, 0])[1] ?? [t('info.distEarth'), '']];
    rows.push(
      [t('sun.type'), t('sun.typeValue')],
      [t('info.radius'), `${i18n.number(SUN_RADIUS_KM)} km`],
      [t('sun.mass'), '1.9885 × 10³⁰ kg'.replace('.', i18n.lang === 'fr' ? ',' : '.')],
      [t('sun.temperature'), `${i18n.number(5772)} K`],
      [t('sun.luminosity'), '3.828 × 10²⁶ W'.replace('.', i18n.lang === 'fr' ? ',' : '.')],
      [t('sun.age'), t('sun.ageValue')],
      [
        t('sun.rotation'),
        i18n.format('sun.rotationValue', {
          sidereal: i18n.number(360 / CARRINGTON_RATE_DEG_PER_DAY, 2),
          synodic: i18n.number(27.2753, 2),
        }),
      ],
      [
        t('sun.carrington'),
        i18n.format('sun.carringtonValue', {
          n: String(carringtonRotation(date)),
          lon: i18n.number(subEarthCarringtonDeg(date), 1),
        }),
      ],
    );
    const groups = this.sunRegions ? sunspotGroups(this.sunRegions, date) : [];
    let report: string | undefined;
    for (const g of groups) if (!report || g.reportDate > report) report = g.reportDate;
    if (report) {
      const spotted = groups.filter((g) => g.radiusRad > 0);
      const areaMh = spotted.reduce((sum, g) => sum + (g.radiusRad * g.radiusRad) / 2e-6, 0);
      rows.push(
        [
          t('sun.regions'),
          i18n.format('sun.regionsValue', {
            spots: String(spotted.length),
            area: i18n.number(Math.round(areaMh)),
            plage: String(groups.length - spotted.length),
          }),
        ],
        [t('sun.report'), report],
      );
    }
    const drawn = effectEnabled('sunspots');
    return {
      title: t('sun.name'),
      badge: report ? { text: t('sun.model'), state: 'fresh' } : { text: t('sun.noReport'), state: 'stale' },
      rows,
      notes: drawn ? t('sun.notes') : `${t('sun.notes')} ${t('sun.spotsOff')}`,
      sources: [
        'https://www.swpc.noaa.gov/products/solar-region-summary',
        'https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html',
        'https://doi.org/10.3847/0004-6256/152/2/41',
        'https://github.com/cosinekitty/astronomy',
      ],
      followable: true,
      preview: { kind: 'star', star: { id: 'sun', temperatureK: 5772, radiusSun: 1 } },
    };
  }

  /** A well-known star: catalog values (SIMBAD position, magnitude and spectral type; physical values). */
  private starDetail(star: Star): DetailContent {
    const { i18n } = this.host;
    const t = (k: MessageKey): string => i18n.t(k);
    const lang = i18n.lang;
    // Two significant digits below 1 (a red dwarf's 0.0034 × the Sun's luminosity), else two or fewer decimals.
    const sig = (v: number): string =>
      i18n.number(
        v,
        v > 0 && v < 1 ? Math.max(2, 1 - Math.floor(Math.log10(v))) : v < 10 ? 2 : v < 100 ? 1 : 0,
      );
    const timesSun = (v: number | undefined): string | undefined =>
      v === undefined ? undefined : i18n.format('star.timesSun', { n: sig(v) });
    const ly = sig(star.distanceLy);
    const rows: [string, string | undefined][] = [
      [t('star.designation'), star.designation],
      [t('star.constellation'), star.constellation[lang]],
      [t('star.type'), star.kind[lang]],
      [t('star.spectralType'), star.spectralType],
      [t('star.magnitude'), i18n.format('star.magnitudeValue', { mag: i18n.number(star.magnitude, 2) })],
      [t('star.distance'), i18n.format('star.distanceValue', { ly })],
      [t('star.radius'), timesSun(star.radiusSun)],
      [
        t('star.shape'),
        star.shape?.kind === 'rotation'
          ? i18n.format('star.shape.rotation', {
              p: i18n.number(100 * (star.shape.equatorSun / star.shape.polarSun - 1)),
            })
          : star.shape?.kind === 'elongated'
            ? t(`star.shape.${star.shape.cause}`)
            : star.shape && t('star.shape.irregular'),
      ],
      [t('star.mass'), timesSun(star.massSun)],
      [
        t('star.temperature'),
        star.temperatureK === undefined ? undefined : `${i18n.number(star.temperatureK)} K`,
      ],
      [t('star.luminosity'), timesSun(star.luminositySun)],
      [
        t('star.position'),
        i18n.format('star.positionValue', { ra: formatRa(star.raDeg), dec: formatDec(star.decDeg) }),
      ],
    ];
    return {
      title: star.name[lang],
      rows: rows.filter((r): r is [string, string] => r[1] !== undefined),
      notes: star.notes[lang],
      sources: star.sources,
      footnote: t('star.footnote'),
      followable: false,
      preview: {
        kind: 'star',
        star: {
          id: star.id,
          temperatureK: star.temperatureK ?? temperatureFromSpectralType(star.spectralType) ?? 5800,
          radiusSun: star.radiusSun,
          shape: star.shape,
          openMap: () => this.openStarMap(star),
        },
      },
    };
  }

  private planetDetail(info: PlanetInfo): DetailContent {
    const { i18n } = this.host;
    const t = (k: MessageKey): string => i18n.t(k);
    const p = this.planets.find((x) => x.info.id === info.id);
    const rows: [string, string][] = p ? this.distanceRows(p.eqj) : [];
    // The Earth's distance to itself is meaningless.
    if (info.id === 'earth') rows.splice(1, 1);
    rows.push([t('info.radius'), `${i18n.number(info.radiusKm)} km`]);
    const shape = this.shapeRow(info.radiiKm);
    if (shape) rows.push(shape);
    const years = info.periodDays / 365.25;
    rows.push([
      t('info.orbitalPeriod'),
      years < 1
        ? `${i18n.number(info.periodDays, 1)} ${t('unit.days')}`
        : `${i18n.number(years, 2)} ${t('unit.years')}`,
    ]);
    const texture = textureNote(info.id);
    if (texture) rows.push([t('info.texture'), t(texture)]);
    // How the position is obtained, as for the moons: astronomy-engine's VSOP87 series for the planets, a
    // numerical integration under the giant planets' attraction for Pluto.
    const badge = this.scaleBadge() ?? {
      text: t(info.id === 'pluto' ? 'planet.model.pluto' : 'planet.model.vsop87'),
      state: 'fresh' as BadgeState,
    };
    return {
      title: info.name[i18n.lang],
      badge,
      rows,
      sources: [
        'https://nssdc.gsfc.nasa.gov/planetary/factsheet/',
        'https://github.com/cosinekitty/astronomy',
      ],
      followable: true,
      preview: {
        kind: 'body',
        body: {
          id: info.id,
          radiusKm: info.radiusKm,
          radiiKm: info.radiiKm,
          color: info.color,
          map: info.id === 'earth' ? 'day' : 'color',
          gasFlow: GAS_FLOW[info.id],
          rings: info.rings && { ...info.rings, tauScale: RING_TAU_SCALE },
        },
      },
    };
  }

  /** Horizons vectors of the moons (manifest `moons`), known once the manifest is read. */
  private moonEphemerides: Manifest['moons'] = {};

  /** Loads a moon's Horizons vectors the first time it is computed (shown or selected); one try per page. */
  private requestMoonEphemeris(m: MoonObject): void {
    if (m.ephemRequested) return;
    const entry = this.moonEphemerides[m.moon.id];
    if (!entry) return;
    m.ephemRequested = true;
    loadEphemeris(this.host.baseUrl, entry)
      .then((table) => {
        if (this.disposed) return;
        m.ephem = table;
        // Redraw the orbit through the new position.
        m.orbitKey = '';
      })
      .catch((err: unknown) => console.warn(`Moon ephemeris unavailable: ${m.moon.id}`, err));
  }

  /** Moon states, meshes (lit, tidally locked) and planet-relative orbits; nothing is drawn in log scale. */
  /** Date of the last moon update, to solve a skipped moon on demand (see `solveMoon`). */
  private moonDate: Date | undefined;

  /** Planet-relative state and scene position of one moon at the last update's date. */
  private solveMoon(m: MoonObject): void {
    const date = this.moonDate;
    // Horizons vectors when they cover the date (sub-kilometre); otherwise the moon's own model (mean elements
    // re-anchored yearly, or astronomy-engine).
    const fromHorizons = date && !this.logScale ? m.ephem?.interpolate(this.tdbJd) : undefined;
    m.fromHorizons = fromHorizons !== undefined;
    m.state =
      fromHorizons ??
      (date && !this.logScale ? moonState(m.moon, date, this.tdbJd, this.jupiterCache) : undefined);
    if (date && !this.logScale) this.requestMoonEphemeris(m);
    if (m.state) m.lastAKm = length(m.state.posKm);
    m.scene = m.state ? add(m.planet.scene, quatRotate(this.sceneQ, m.state.posKm)) : undefined;
  }

  private updateMoons(date: Date, nowMs: number, orbitsKey: string): void {
    this.moonDate = date;
    const focalPx = this.focalPx();
    const sel = this.selection;
    for (const m of this.moons) {
      // Moons too close to their planet on screen to be shown (placeMoons) are not computed at all; the margin
      // covers the camera moving between this frame and the last one.
      const selected = sel?.kind === 'moon' && sel.moon.id === m.moon.id;
      const aKm = m.moon.elements?.aKm ?? m.lastAKm;
      if (!selected && aKm !== undefined && this.originKm && !this.logScale) {
        const toPlanet = Math.max(1, length(sub(m.planet.scene, this.originKm)));
        if ((aKm / toPlanet) * focalPx < MOON_MIN_ORBIT_PX * 0.5) {
          m.state = undefined;
          m.scene = undefined;
          continue;
        }
      }
      this.solveMoon(m);
      const s = m.state;
      if (!s || !m.scene) continue;
      m.mesh.setSunDirection(normalize(scale(m.scene, -1)));
      const moonQ = quatMultiply(this.sceneQ, this.moonOrientation(m, s, date));
      m.mesh.setOrientation(moonQ);
      this.surfaceSites.get(m.moon.id)?.update(m.scene, moonQ);
      const periodMs =
        (m.moon.elements?.periodDays ?? osculatingElements(s, this.moonMu(m, s)).periodS ?? 0) * 1000;
      const period = m.moon.elements ? periodMs * SECONDS_PER_DAY : periodMs;
      if (m.orbitKey !== orbitsKey || Math.abs(nowMs - m.orbitBuiltMs) > ORBIT_REBUILD_FRACTION * period) {
        const offsets = ellipseOffsetsAround(
          s,
          this.moonMu(m, s),
          Math.max(1e-6, (0.02 * m.moon.radiusKm) / length(s.posKm)),
        );
        if (offsets) {
          const pts = new Float32Array(offsets.length);
          for (let i = 0; i + 2 < offsets.length; i += 3) {
            pts[i] = s.posKm[0] + (offsets[i] ?? 0);
            pts[i + 1] = s.posKm[1] + (offsets[i + 1] ?? 0);
            pts[i + 2] = s.posKm[2] + (offsets[i + 2] ?? 0);
          }
          setLinePositions(m.orbit, pts);
        }
        m.orbitBuiltMs = nowMs;
        m.orbitKey = orbitsKey;
      }
    }
  }

  /** Gravitational parameter for a moon's two-body orbit: from its mean motion, else its planet's GM. */
  private moonMu(m: MoonObject, s: StateVector): number {
    const el = m.moon.elements;
    if (el) {
      const n = (el.nDegPerDay * DEG_TO_RAD) / SECONDS_PER_DAY;
      return n * n * el.aKm ** 3;
    }
    return m.planet.info.id === 'earth'
      ? GM_KM3_S2.earth + GM_KM3_S2.moon
      : m.planet.info.gmKm3S2 || length(s.velKmS) ** 2 * length(s.posKm);
  }

  /**
   * EQJ ← moon body frame. The Moon uses its IAU model; the others are assumed tidally locked (true for all the
   * regular moons shown): longitude 0 faces the planet, north along the orbit normal. Hyperion tumbles and the
   * outer irregular moons do not face their planet; their orientation is only indicative.
   */
  private moonOrientation(m: MoonObject, s: StateVector, date: Date): Quat {
    if (m.moon.id === 'moon') return bodyOrientationEqj(Astronomy.Body.Moon, date);
    return tidalOrientationEqj(s);
  }

  /** Shows a moon once its orbit is wide enough on screen, and hides what bodies cover. */
  /** Focal length in CSS pixels (screen size of an object = size / distance × focal). */
  private focalPx(): number {
    const camera = this.host.renderer.camera;
    return this.host.renderer.canvas.clientHeight / 2 / Math.tan((camera.fov * DEG_TO_RAD) / 2);
  }

  private placeMoons(rel: (p: Vec3) => Vec3): void {
    const focalPx = this.focalPx();
    const sel = this.selection;
    for (const m of this.moons) {
      const selected = sel?.kind === 'moon' && sel.moon.id === m.moon.id;
      let shown = false;
      if (m.scene && m.state) {
        const aKm = m.moon.elements?.aKm ?? length(m.state.posKm);
        const toPlanet = Math.max(1, length(rel(m.planet.scene)));
        shown = selected || (!this.bare && (aKm / toPlanet) * focalPx >= MOON_MIN_ORBIT_PX);
      }
      m.shown = shown;
      m.mesh.mesh.visible = shown;
      m.orbit.visible = shown;
      if (!shown || !m.scene) {
        this.moonMarkers.hide(m.index);
        continue;
      }
      const r = rel(m.scene);
      m.mesh.mesh.position.set(r[0], r[1], r[2]);
      const p = rel(m.planet.scene);
      m.orbit.position.set(p[0], p[1], p[2]);
      m.orbit.quaternion.set(this.sceneQ.x, this.sceneQ.y, this.sceneQ.z, this.sceneQ.w);
      // Irregular moons reach beyond their mean radius.
      this.occluders.push({
        id: m.moon.id,
        sceneKm: m.scene,
        radiusKm: Math.max(m.moon.radiusKm, m.mesh.boundingRadiusKm),
      });
      this.maybeLoad(m, r, m.moon.radiusKm);
    }
    const large = this.followedBodyLarge();
    for (const m of this.moons) {
      if (!m.shown || !m.scene) continue;
      if (this.behindBody(m.scene, m.moon.id) || (large && sel?.kind === 'moon' && sel.moon.id === m.moon.id))
        this.moonMarkers.hide(m.index);
      else {
        const r = rel(m.scene);
        this.moonMarkers.setPosition(m.index, r[0], r[1], r[2]);
      }
    }
  }

  private moonDetail(moon: Moon): DetailContent {
    const { i18n } = this.host;
    const t = (k: MessageKey): string => i18n.t(k);
    const num = (v: number, d = 0): string => i18n.number(v, d);
    const m = this.moons.find((x) => x.moon.id === moon.id);
    const s = m?.state;
    const planetName = m?.planet.info.name[i18n.lang] ?? moon.planet;
    const rows: [string, string][] = [[t('info.parent'), planetName]];
    rows.push([t('info.radius'), `${num(moon.radiusKm)} km`]);
    const shape = this.shapeRow(moon.radiiKm);
    if (shape) rows.push(shape);
    if (s) {
      rows.push([t('info.distPlanet'), `${num(length(s.posKm))} km`]);
      rows.push([t('info.speedPlanet'), `${num(length(s.velKmS), 2)} km/s`]);
    }
    const el = moon.elements;
    const osc = s && m ? osculatingElements(s, this.moonMu(m, s)) : undefined;
    const aKm = el?.aKm ?? osc?.semiMajorAxisKm;
    if (aKm) rows.push([t('info.semiMajorAxis'), `${num(aKm)} km`]);
    const periodDays = el?.periodDays ?? (osc?.periodS ? osc.periodS / SECONDS_PER_DAY : undefined);
    if (periodDays) {
      rows.push([
        t('info.orbitalPeriod'),
        periodDays < 2 ? `${num(periodDays * 24, 1)} h` : `${num(periodDays, 2)} ${t('unit.days')}`,
      ]);
    }
    const e = el?.e ?? osc?.eccentricity;
    if (e !== undefined) rows.push([t('info.eccentricity'), num(e, 4)]);
    if (el) {
      rows.push([
        t('info.inclination'),
        `${num(el.iDeg, 2)}° (${t(el.referencePlane === 'ecliptic' ? 'moon.plane.ecliptic' : el.referencePlane === 'laplace' ? 'moon.plane.laplace' : 'moon.plane.equator')})`,
      ]);
    }
    if (m?.scene && s && m.planet) rows.push(...this.distanceRows(add(m.planet.eqj, s.posKm)));
    const texture = textureNote(moon.id);
    if (texture) rows.push([t('info.texture'), t(texture)]);
    if (moon.shape === 'grid') rows.push([t('info.shape'), t('shape.pds')]);
    const badge: { text: string; state: BadgeState } = this.logScale
      ? { text: t('solar.logWarning'), state: 'stale' }
      : m?.fromHorizons
        ? { text: t('moon.model.horizons'), state: 'fresh' }
        : moon.model === 'mean-elements'
          ? { text: t('moon.model.meanElements'), state: 'stale' }
          : { text: t('moon.model.theory'), state: 'fresh' };
    return {
      title: moon.name[i18n.lang],
      badge,
      rows,
      ...(moon.notes ? { notes: moon.notes[i18n.lang] } : {}),
      sources: m?.fromHorizons ? [...moon.sources, HORIZONS_PAGE] : moon.sources,
      footnote: i18n.format('info.verified', { date: moon.verified }),
      followable: m?.scene !== undefined,
      ...this.moonPreview(moon),
    };
  }

  /** A comet or asteroid of this build that the published data do not hold yet (added since the last Horizons run). */
  private awaitsData(kind: SmallBodyKind, id: string): boolean {
    if (!this.manifest) return false;
    return !(kind === 'comet' ? this.manifest.comets : this.manifest.asteroids)[id];
  }

  private cometDetail(comet: Comet): DetailContent {
    const { i18n } = this.host;
    const t = (k: MessageKey): string => i18n.t(k);
    const num = (v: number, d = 0): string => i18n.number(v, d);
    const c = this.smallBodies.find((x) => x.kind === 'comet' && x.id === comet.id);
    const sample = c?.sample.kind === 'none' && c.entry ? c.track.sample(this.tdbJd) : c?.sample;
    const s = sample?.state;
    const rows: [string, string][] = [[t('comet.designation'), comet.designation]];
    rows.push([t('comet.kind'), t(comet.kind === 'periodic' ? 'comet.periodic' : 'comet.longPeriod')]);
    if (comet.discovered) rows.push([t('comet.discovered'), comet.discovered]);
    const nucleusKm =
      comet.nucleusKm ?? (c?.entry?.radiusKm !== undefined ? 2 * c.entry.radiusKm : undefined);
    if (nucleusKm !== undefined)
      rows.push([t('comet.nucleus'), `${num(nucleusKm, nucleusKm < 10 ? 1 : 0)} km`]);
    if (s) {
      // Osculating elements now, inclination on the ecliptic.
      const toEcliptic = { x: -ECLIPTIC_Q.x, y: -ECLIPTIC_Q.y, z: -ECLIPTIC_Q.z, w: ECLIPTIC_Q.w };
      const ecl = { posKm: quatRotate(toEcliptic, s.posKm), velKmS: quatRotate(toEcliptic, s.velKmS) };
      const el = osculatingElements(ecl, GM_KM3_S2.sun);
      rows.push([
        t('comet.perihelionDistance'),
        `${num(el.periapsisRadiusKm / AU_KM, 3)} ${t('altimeter.au')}`,
      ]);
      rows.push([
        t('comet.eccentricity'),
        `${num(el.eccentricity, 4)}${el.eccentricity >= 1 ? ` (${t('comet.open')})` : ''}`,
      ]);
      rows.push([t('comet.inclination'), `${num(el.inclinationRad / DEG_TO_RAD, 1)}°`]);
      if (el.periodS) {
        const years = el.periodS / (365.25 * SECONDS_PER_DAY);
        rows.push([t('comet.period'), `${num(years, years < 100 ? 1 : 0)} ${t('comet.years')}`]);
      }
      const passes = perihelionPassages(s, GM_KM3_S2.sun, this.tdbJd);
      // Calendar dates within years 1000–9999 only: a two-body perihelion millennia away means nothing.
      const day = (jd: number | undefined): string | undefined => {
        if (jd === undefined) return undefined;
        const d = tdbJdToDate(jd);
        const y = d.getUTCFullYear();
        return y >= 1000 && y <= 9999 ? d.toISOString().slice(0, 10) : undefined;
      };
      const last = day(passes.lastTdbJd);
      const next = day(passes.nextTdbJd);
      if (last) rows.push([t('comet.lastPerihelion'), last]);
      if (next) rows.push([t('comet.nextPerihelion'), next]);
      rows.push(...this.distanceRows(s.posKm));
      rows.push([t('info.speedSun'), `${num(length(s.velKmS), 2)} km/s`]);
      const { m1, k1 } = c?.entry ?? {};
      if (m1 !== undefined && k1 !== undefined) {
        const rAu = length(s.posKm) / AU_KM;
        const deltaAu = length(sub(s.posKm, this.earthEqj())) / AU_KM;
        rows.push([t('comet.magnitude'), `≈ ${num(cometMagnitude(m1, k1, rAu, deltaAu), 1)}`]);
      }
    }
    rows.push([t('info.horizons'), comet.horizonsId]);
    if (c?.entry)
      rows.push([
        t('info.window'),
        `${i18n.dateTime(tdbJdToDate(c.entry.startTdbJd))} → ${i18n.dateTime(tdbJdToDate(c.entry.endTdbJd))}`,
      ]);
    let badge: { text: string; state: BadgeState };
    if (this.awaitsData('comet', comet.id)) badge = { text: t('ephem.pending'), state: 'stale' };
    else if (!sample || sample.kind === 'none') badge = { text: t('ephem.none'), state: 'invalid' };
    else if (sample.kind === 'interpolated') badge = { text: t('ephem.interpolated'), state: 'fresh' };
    else if (sample.kind === 'extrapolated')
      badge = {
        text: i18n.format('ephem.extrapolated', { h: num(sample.beyondS / 3600, 1) }),
        state: 'stale',
      };
    else
      badge = {
        text: i18n.format('ephem.hidden', { d: num(sample.beyondS / SECONDS_PER_DAY, 0) }),
        state: 'invalid',
      };
    const notes = [
      comet.notes[i18n.lang],
      t('comet.modelNote'),
      this.logScale ? t('solar.logWarning') : undefined,
    ]
      .filter(Boolean)
      .join(' ');
    return {
      title: comet.name[i18n.lang],
      badge,
      rows,
      notes,
      sources: comet.sources,
      footnote: i18n.format('info.verified', { date: comet.verified }),
      followable: s !== undefined,
      ...withImage(`comet:${comet.id}`),
    };
  }

  private asteroidDetail(a: Asteroid): DetailContent {
    const { i18n } = this.host;
    const t = (k: MessageKey): string => i18n.t(k);
    const num = (v: number, d = 0): string => i18n.number(v, d);
    const lang = i18n.lang;
    const c = this.smallBodies.find((x) => x.kind === 'asteroid' && x.id === a.id);
    const sample = c?.sample.kind === 'none' && c.entry ? c.track.sample(this.tdbJd) : c?.sample;
    const s = sample?.state;
    const rows: [string, string][] = [
      [t('asteroid.designation'), a.designation],
      [t('asteroid.group'), t(`asteroid.group.${a.group}`)],
    ];
    if (a.spectralType) rows.push([t('asteroid.spectralType'), a.spectralType]);
    rows.push([t('asteroid.diameter'), `${num(a.diameterKm, a.diameterKm < 10 ? 2 : 0)} km`]);
    if (a.dimensionsKm) {
      const d = a.dimensionsKm.map((v) => num(v, v < 10 ? 2 : 0));
      rows.push([t('asteroid.dimensions'), `${d.join(' × ')} km`]);
    }
    if (a.rotationHours) rows.push([t('asteroid.rotation'), `${num(a.rotationHours, 2)} h`]);
    if (a.discovered)
      rows.push([t('comet.discovered'), a.discoverer ? `${a.discovered} (${a.discoverer})` : a.discovered]);
    if (a.moons?.length) rows.push([t('asteroid.moons'), a.moons.map((m) => m[lang]).join(', ')]);
    if (a.visits?.length)
      rows.push([
        t('asteroid.visits'),
        a.visits.map((v) => `${v.mission[lang]} (${v.kind[lang]}, ${v.year})`).join(' · '),
      ]);
    if (s) {
      const toEcliptic = { x: -ECLIPTIC_Q.x, y: -ECLIPTIC_Q.y, z: -ECLIPTIC_Q.z, w: ECLIPTIC_Q.w };
      const el = osculatingElements(
        { posKm: quatRotate(toEcliptic, s.posKm), velKmS: quatRotate(toEcliptic, s.velKmS) },
        GM_KM3_S2.sun,
      );
      rows.push([t('asteroid.semiMajorAxis'), `${num(el.semiMajorAxisKm / AU_KM, 3)} ${t('altimeter.au')}`]);
      rows.push([
        t('comet.perihelionDistance'),
        `${num(el.periapsisRadiusKm / AU_KM, 3)} ${t('altimeter.au')}`,
      ]);
      rows.push([t('comet.eccentricity'), num(el.eccentricity, 4)]);
      rows.push([t('comet.inclination'), `${num(el.inclinationRad / DEG_TO_RAD, 1)}°`]);
      if (el.periodS)
        rows.push([
          t('comet.period'),
          `${num(el.periodS / (365.25 * SECONDS_PER_DAY), 2)} ${t('comet.years')}`,
        ]);
      rows.push(...this.distanceRows(s.posKm));
      rows.push([t('info.speedSun'), `${num(length(s.velKmS), 2)} km/s`]);
      const m = c && this.magnitudeOf(c, s.posKm);
      if (m !== undefined) rows.push([t('comet.magnitude'), `≈ ${num(m, 1)}`]);
    }
    rows.push([t('info.horizons'), a.horizonsId.replace(/;$/, '')]);
    if (c?.entry)
      rows.push([
        t('info.window'),
        `${i18n.dateTime(tdbJdToDate(c.entry.startTdbJd))} → ${i18n.dateTime(tdbJdToDate(c.entry.endTdbJd))}`,
      ]);
    let badge: { text: string; state: BadgeState };
    if (this.awaitsData('asteroid', a.id)) badge = { text: t('ephem.pending'), state: 'stale' };
    else if (!sample || sample.kind === 'none') badge = { text: t('ephem.none'), state: 'invalid' };
    else if (sample.kind === 'interpolated') badge = { text: t('ephem.interpolated'), state: 'fresh' };
    else if (sample.kind === 'extrapolated')
      badge = {
        text: i18n.format('ephem.extrapolated', { h: num(sample.beyondS / 3600, 1) }),
        state: 'stale',
      };
    else
      badge = {
        text: i18n.format('ephem.hidden', { d: num(sample.beyondS / SECONDS_PER_DAY, 0) }),
        state: 'invalid',
      };
    const notes = [a.notes[lang], t('asteroid.modelNote'), this.logScale ? t('solar.logWarning') : undefined]
      .filter(Boolean)
      .join(' ');
    const target = `asteroid:${a.id}`;
    return {
      title: a.name[lang],
      badge,
      rows,
      notes,
      sources: a.sources,
      footnote: i18n.format('info.verified', { date: a.verified }),
      followable: s !== undefined,
      ...withModel(target),
      ...withImage(target),
    };
  }

  private missionDetail(m: Mission): DetailContent {
    const { i18n } = this.host;
    const t = (k: MessageKey): string => i18n.t(k);
    const num = (v: number, d = 0): string => i18n.number(v, d);
    const probe = this.probes.find((x) => x.mission.id === m.id);
    const rows: [string, string][] = [];
    if (m.agency) rows.push([t('info.agency'), m.agency]);
    if (m.country) rows.push([t('info.country'), countryName(i18n, m.country)]);
    if (m.launchDate) rows.push([t('info.launch'), m.launchDate]);
    if (m.objectType === 'natural') {
      if (m.dwarfStatus) rows.push([t('dwarf.status'), t(`dwarf.status.${m.dwarfStatus}`)]);
      if (m.diameterRangeKm && m.radiusKm) {
        // An uncertain size: the central estimate and its range, as diameters.
        const [lo, hi] = m.diameterRangeKm;
        rows.push([t('asteroid.diameter'), `≈ ${num(2 * m.radiusKm)} km (${num(lo)}–${num(hi)} km)`]);
      } else if (m.radiusKm) rows.push([t('info.radius'), `${num(m.radiusKm)} km`]);
      if (m.sizeMethod) rows.push([t('dwarf.sizeMethod'), t(`dwarf.sizeMethod.${m.sizeMethod}`)]);
      const shape = this.shapeRow(m.radiiKm);
      if (shape) rows.push(shape);
      if (m.discovered)
        rows.push([t('comet.discovered'), m.discoverer ? `${m.discovered} (${m.discoverer})` : m.discovered]);
      if (m.moons?.length) rows.push([t('asteroid.moons'), m.moons.map((x) => x[i18n.lang]).join(', ')]);
      if (m.orbit) rows.push([t('info.orbit'), m.orbit[i18n.lang]]);
      const texture = textureNote(m.id);
      if (texture) rows.push([t('info.texture'), t(texture)]);
    } else {
      rows.push([t('info.status'), i18n.maybe(`mission.status.${m.status}`) ?? m.status]);
    }
    if (m.planetOrbit && m.orbit) rows.push([t('info.orbit'), m.orbit[i18n.lang]]);
    if (m.phase) rows.push([t('info.phase'), m.phase[i18n.lang]]);
    if (m.nextEvent) {
      rows.push([
        t('info.next'),
        `${m.nextEvent[i18n.lang]}${m.nextEvent.date ? ` (${m.nextEvent.date})` : ''}`,
      ]);
    }
    // Small bodies use Horizons' "<number>;" or "DES=<designation>;" syntax; show the number or designation only.
    if (m.horizonsId) rows.push([t('info.horizons'), m.horizonsId.replace(/^DES=/, '').replace(/;$/, '')]);

    const sample = probe?.sample;
    let badge: { text: string; state: BadgeState };
    if (m.status === 'planned') badge = { text: t('ephem.planned'), state: 'invalid' };
    else if (sample?.kind === 'modelled') badge = { text: t('ephem.modelledOrbit'), state: 'stale' };
    else if (m.planetOrbit?.elements) badge = { text: t('ephem.attached'), state: 'invalid' };
    else if (!probe || !sample || sample.kind === 'none') badge = { text: t('ephem.none'), state: 'invalid' };
    else if (sample.kind === 'interpolated') badge = { text: t('ephem.interpolated'), state: 'fresh' };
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
    const o = probe?.orbiter;
    if (o?.state) {
      rows.push([t('info.parent'), o.planet.info.name[i18n.lang]]);
      rows.push([t('info.altitude'), `${num(length(o.state.posKm) - o.planet.info.radiusKm)} km`]);
      rows.push([t('info.speedPlanet'), `${num(length(o.state.velKmS), 2)} km/s`]);
      if (o.elements?.periodS) rows.push([t('info.orbitalPeriod'), `${num(o.elements.periodS / 3600, 1)} h`]);
    }
    if (s) {
      rows.push(...this.distanceRows(s.posKm));
      if (!o?.state) rows.push([t('info.speedSun'), `${num(length(s.velKmS), 2)} km/s`]);
    }
    const windowEntry = (o?.state && o.entry) || probe?.entry;
    if (windowEntry) {
      rows.push([
        t('info.window'),
        `${i18n.dateTime(tdbJdToDate(windowEntry.startTdbJd))} → ${i18n.dateTime(tdbJdToDate(windowEntry.endTdbJd))}`,
      ]);
    }
    const notes = [m.notes?.[i18n.lang], this.logScale ? t('solar.logWarning') : undefined]
      .filter(Boolean)
      .join(' ');
    return {
      title: m.name[i18n.lang],
      badge,
      rows,
      ...(notes ? { notes } : {}),
      ...(m.goals ? { goals: m.goals[i18n.lang] } : {}),
      ...(m.website ? { website: m.website } : {}),
      ...(m.model3d ? { model3d: m.model3d } : {}),
      sources: m.sources,
      footnote: i18n.format('info.verified', { date: m.verified }),
      followable: s !== undefined,
      ...withModel(`mission:${m.id}`),
      ...withImage(`mission:${m.id}`),
      // A body never imaged in detail (uniform map) shows its telescope image rather than its plain sphere.
      ...(m.objectType === 'natural' && m.radiusKm && !(uniformMap(m.id) && imageFor(`mission:${m.id}`))
        ? {
            preview: {
              kind: 'body',
              body: {
                id: m.id,
                radiusKm: m.radiusKm,
                radiiKm: m.radiiKm,
                color: this.colors.get(m.id) ?? DEFAULT_PROBE_COLOR,
              },
            } satisfies PreviewSubject,
          }
        : {}),
    };
  }

  /** A moon's NASA shape model (Phobos, Deimos), or its sphere with the view's map. */
  private moonPreview(moon: Moon): Pick<DetailContent, 'model' | 'preview'> {
    const entry = modelFor(`moon:${moon.id}`);
    if (entry?.body) return { model: entry };
    return {
      preview: {
        kind: 'body',
        body: {
          id: moon.id,
          radiusKm: moon.radiusKm,
          radiiKm: moon.radiiKm,
          color: moon.color,
          shapeGrid: moon.shape === 'grid',
        },
      },
    };
  }

  /** `?e2e` hook: frames an object so tests can click it at the canvas centre. */
  private installTestHook(): void {
    const { controls } = this.host;
    Object.assign(window, {
      __perigeeTest: {
        lookAt: (id: string, distanceKm = 0.5 * AU_KM, fromDir: Vec3 = [0, 0, 1]): boolean => {
          const pos: Vec3 | undefined =
            id === 'sun'
              ? [0, 0, 0]
              : (this.planets.find((p) => p.info.id === id)?.scene ??
                this.probes.find((x) => x.mission.id === id)?.scene);
          if (!pos) return false;
          controls.setState(orbitStateLookingFrom(pos, normalize(fromDir), [0, 1, 0], distanceKm));
          return true;
        },
        /**
         * Camera `distanceKm` in front of body `front`, on the far side from `back`, shifted sideways by
         * `offsetRadii` radii of `front` so that `back` projects that far from the disc centre.
         */
        lookThrough: (front: string, back: string, distanceKm: number, offsetRadii: number): boolean => {
          const f = this.planets.find((p) => p.info.id === front);
          const b = this.planets.find((p) => p.info.id === back);
          if (!f || !b) return false;
          const u = normalize(sub(f.scene, b.scene));
          const w = normalize(cross(u, [0, 0, 1]));
          const target = add(f.scene, scale(w, offsetRadii * f.info.radiusKm));
          controls.setState(orbitStateLookingFrom(target, u, [0, 0, 1], distanceKm));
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

function hexToRgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function needsRebuild(orbit: AnchoredOrbit, key: string, nowMs: number): boolean {
  return (
    orbit.key !== key ||
    orbit.anchorEqj === undefined ||
    Math.abs(nowMs - orbit.builtMs) > ORBIT_REBUILD_FRACTION * orbit.periodMs
  );
}

export const createSolarView: ViewFactory = (host) => new SolarView(host);
