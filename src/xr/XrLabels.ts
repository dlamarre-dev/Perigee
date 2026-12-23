/**
 * Labels in a headset: the views' label layers (src/render/Labels.ts) keep choosing which labels show and where
 * (priorities, collisions, occlusion), and hand each one over here. It is drawn as a sprite at its object's depth
 * (both eyes agree on where it is), at a constant angular size, offset from its anchor as on the screen.
 * The label's look comes from its element's computed style (colour per object, site or launch styles).
 */
import {
  CanvasTexture,
  LinearFilter,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  Vector3,
  type Scene,
} from 'three';
import type { Vec3 } from '../astro/vec3';
import type { XrLabelSink } from '../render/Labels';
import { XR_UI_RENDER_ORDER } from './ui/XrPanel';

/** Angle per CSS pixel of a label (rad): a little larger than on a desktop screen, for a headset's resolution. */
const RAD_PER_PX = 0.0013;
/** Canvas pixels per CSS pixel of a label. */
const TEXTURE_SCALE = 3;
const MAX_TEXTURES = 400;

interface LabelTexture {
  readonly texture: CanvasTexture;
  readonly aspect: number;
}

export class XrLabels implements XrLabelSink {
  private readonly sprites = new Map<string, Sprite>();
  private readonly textures = new Map<string, LabelTexture>();
  private readonly touched = new Set<string>();
  private readonly right = new Vector3();
  private readonly up = new Vector3();

  constructor(
    private readonly scene: Scene,
    private readonly cameraQuaternion: () => { x: number; y: number; z: number; w: number },
    /** The rig's scale: a sprite's size applies in view space, which is in metres of the tracking space. */
    private readonly kmPerM: () => number,
    /** Angle per CSS pixel of a label (rad). */
    private readonly radPerPx: () => number = () => RAD_PER_PX,
  ) {}

  add(
    key: string,
    el: HTMLElement,
    renderKm: Vec3,
    offsetPx: { x: number; y: number },
    sizePx: { w: number; h: number },
  ): void {
    const tex = this.textureFor(el, sizePx);
    if (!tex) return;
    let sprite = this.sprites.get(key);
    if (!sprite) {
      sprite = new Sprite(new SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false }));
      sprite.renderOrder = XR_UI_RENDER_ORDER - 10;
      sprite.frustumCulled = false;
      this.scene.add(sprite);
      this.sprites.set(key, sprite);
    }
    if (sprite.material.map !== tex.texture) {
      sprite.material.map = tex.texture;
      sprite.material.needsUpdate = true;
    }
    const q = this.cameraQuaternion();
    this.right.set(1, 0, 0).applyQuaternion(q);
    this.up.set(0, 1, 0).applyQuaternion(q);
    const d = Math.hypot(renderKm[0], renderKm[1], renderKm[2]);
    const k = this.radPerPx() * d;
    sprite.position
      .set(renderKm[0], renderKm[1], renderKm[2])
      .addScaledVector(this.right, offsetPx.x * k)
      .addScaledVector(this.up, -offsetPx.y * k);
    const kView = k / this.kmPerM();
    sprite.scale.set(sizePx.h * tex.aspect * kView, sizePx.h * kView, 1);
    sprite.visible = true;
    this.touched.add(key);
  }

  /** End of a frame: labels not handed over this frame are hidden. */
  endFrame(): void {
    for (const [key, sprite] of this.sprites) if (!this.touched.has(key)) sprite.visible = false;
    this.touched.clear();
  }

  dispose(): void {
    for (const sprite of this.sprites.values()) {
      this.scene.remove(sprite);
      sprite.material.dispose();
    }
    for (const t of this.textures.values()) t.texture.dispose();
    this.sprites.clear();
    this.textures.clear();
  }

  private textureFor(el: HTMLElement, sizePx: { w: number; h: number }): LabelTexture | undefined {
    const text = el.textContent ?? '';
    if (!text) return undefined;
    const colorVar = el.style.getPropertyValue('--label-color');
    const id = `${el.className}|${colorVar}|${text}`;
    const cached = this.textures.get(id);
    if (cached) return cached;
    if (this.textures.size >= MAX_TEXTURES) {
      // Oldest first (insertion order); a sprite still showing it gets a new one next frame.
      const [oldId, old] = this.textures.entries().next().value as [string, LabelTexture];
      old.texture.dispose();
      this.textures.delete(oldId);
    }
    const style = getComputedStyle(el);
    const canvas = document.createElement('canvas');
    const w = Math.max(1, Math.ceil(sizePx.w * TEXTURE_SCALE));
    const h = Math.max(1, Math.ceil(sizePx.h * TEXTURE_SCALE));
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d');
    if (!c) return undefined;
    c.scale(TEXTURE_SCALE, TEXTURE_SCALE);
    c.fillStyle = style.backgroundColor || 'rgba(3, 9, 16, 0.92)';
    c.fillRect(0, 0, sizePx.w, sizePx.h);
    const bar = parseFloat(style.borderLeftWidth) || 2;
    c.fillStyle = style.borderLeftColor || '#5ad7ff';
    c.fillRect(0, 0, bar, sizePx.h);
    c.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    c.fillStyle = style.color || '#dbe8f3';
    c.textBaseline = 'middle';
    const shown = style.textTransform === 'uppercase' ? text.toUpperCase() : text;
    if ('letterSpacing' in c) (c as { letterSpacing: string }).letterSpacing = style.letterSpacing;
    c.fillText(shown, (parseFloat(style.paddingLeft) || 6) + bar, sizePx.h / 2 + 0.5);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.minFilter = LinearFilter;
    texture.generateMipmaps = false;
    const entry = { texture, aspect: w / h };
    this.textures.set(id, entry);
    return entry;
  }
}
