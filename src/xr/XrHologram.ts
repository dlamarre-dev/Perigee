/**
 * The info panel's 3D preview in a headset: the selected spacecraft's model or celestial body (as the page's
 * preview shows it, src/ui/ModelPreview.ts) floats beside the info panel, turning slowly, in true 3D.
 *
 * It lives in the renderer's overlay scene (drawn after the scene, its depth cleared), so a planet nearer than
 * the menus never hides it, and its own lights never light the scene's models. Its place is the info panel's,
 * in the tracking space (metres): the panel's world matrix carries the rig's scale.
 */
import {
  AmbientLight,
  Box3,
  DirectionalLight,
  Group,
  Matrix4,
  Object3D,
  Sphere,
  type WebGLRenderer,
} from 'three';
import type { Renderer } from '../render/Renderer';
import { ensureEnvironment, loadModel } from '../render/models';
import { buildBodyPreview, PREVIEW_SUN, SPIN_RAD_PER_S, type PreviewSubject } from '../ui/ModelPreview';

/** Diameter of the hologram (m). */
const SIZE_M = 0.26;
/** Where it floats, in the info panel's frame (m): beside its inner edge, a little in front of it. */
const OFFSET_M = { x: -0.42, y: 0.08, z: 0.1 };
const PITCH_RAD = 0.35;

function subjectKey(subject: PreviewSubject): string | undefined {
  if (subject.kind === 'model') return `model:${subject.entry.id}`;
  if (subject.kind === 'body') return `body:${subject.body.id}`;
  return undefined;
}

export class XrHologram {
  private readonly root = new Group();
  private readonly spin = new Group();
  private readonly offset = new Matrix4().makeTranslation(OFFSET_M.x, OFFSET_M.y, OFFSET_M.z);
  private key: string | undefined;
  private release: (() => void) | undefined;
  private yawRad = 0.6;

  constructor(
    private readonly renderer: Renderer,
    private readonly baseUrl: string,
  ) {
    const sun = new DirectionalLight(0xffffff, 3);
    sun.position.set(PREVIEW_SUN[0], PREVIEW_SUN[1], PREVIEW_SUN[2]);
    // The light's target in the same group: its direction stays the preview's, whatever the rig's scale.
    const target = new Object3D();
    sun.target = target;
    this.root.add(sun, target, new AmbientLight(0xffffff, 0.15), this.spin);
    this.root.matrixAutoUpdate = false;
    this.root.visible = false;
    renderer.overlay.add(this.root);
    ensureEnvironment(renderer.renderer as WebGLRenderer, renderer.overlay, 0.6);
  }

  /** Shows a subject (a model or a body; anything else hides the hologram). Cheap when unchanged. */
  show(subject: PreviewSubject | undefined): void {
    const key = subject ? subjectKey(subject) : undefined;
    if (key === this.key) return;
    this.clear();
    this.key = key;
    if (!subject || !key) return;
    const current = (): boolean => this.key === key;
    if (subject.kind === 'model') {
      void loadModel(this.baseUrl, subject.entry.id).then((obj) => {
        if (!obj || !current()) return;
        const sphere = new Box3().setFromObject(obj).getBoundingSphere(new Sphere());
        obj.position.sub(sphere.center);
        this.fit(obj, sphere.radius);
      });
    } else if (subject.kind === 'body') {
      const built = buildBodyPreview(this.baseUrl, subject.body, {
        anisotropy: this.renderer.renderer.capabilities.getMaxAnisotropy(),
        current,
        onRadius: (radiusKm) => this.spin.children[0]?.scale.setScalar(SIZE_M / 2 / radiusKm),
      });
      this.release = built.release;
      this.fit(built.object, built.radiusKm);
    }
  }

  /** Every frame: follows the info panel (its world matrix, updated) and turns. */
  update(dtS: number, panelMatrixWorld: Matrix4, visible: boolean): void {
    this.root.visible = visible && this.spin.children.length > 0;
    if (!this.root.visible) return;
    this.yawRad += SPIN_RAD_PER_S * dtS;
    this.spin.rotation.set(PITCH_RAD, this.yawRad, 0, 'XYZ');
    this.root.matrix.multiplyMatrices(panelMatrixWorld, this.offset);
  }

  dispose(): void {
    this.clear();
    this.renderer.overlay.remove(this.root);
  }

  /** The object centred and scaled to SIZE_M across. */
  private fit(obj: Object3D, radius: number): void {
    const holder = new Group();
    holder.scale.setScalar(SIZE_M / 2 / radius);
    holder.add(obj);
    this.spin.clear();
    this.spin.add(holder);
  }

  private clear(): void {
    this.release?.();
    this.release = undefined;
    this.spin.clear();
    this.root.visible = false;
  }
}
