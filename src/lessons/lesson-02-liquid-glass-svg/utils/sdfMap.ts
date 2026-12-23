export type NormalMode = "default" | "flipped" | "swapped";

/**
 * Generates a rounded-rectangle Signed Distance Field (SDF) displacement map
 * encoded as an sRGB PNG data URL for SVG <feDisplacementMap>.
 *
 * - Red channel (X) and Green channel (Y) center at 128 (0x80 = zero shift).
 * - Blue channel stays neutral at 128.
 * - Quadratic falloff (t^2) keeps the interior flat/readable while bending light at the bezel.
 *
 * Optional `normalMode` lets learners visually test the Lesson 2 check question:
 * - "default": +nx / +ny outward normal (pulls outer rim pixels inward -> convex lens bulge)
 * - "flipped": -nx / -ny inverted normal (pushes inner pixels outward -> concave pinch)
 * - "swapped": swaps nx <-> ny (diagonal shear/twist distortion)
 */
export function createGlassDisplacementMap(
  width: number,
  height: number,
  radius: number,
  bezel = 26,
  normalMode: NormalMode = "default"
): string {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(w, h);
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(radius, cx, cy);
  const safeBezel = Math.max(1, bezel);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const sx = dx >= 0 ? 1 : -1;
      const sy = dy >= 0 ? 1 : -1;

      const px = Math.abs(dx) - (cx - r);
      const py = Math.abs(dy) - (cy - r);
      const qx = Math.max(px, 0);
      const qy = Math.max(py, 0);
      const sd = Math.hypot(qx, qy) + Math.min(Math.max(px, py), 0) - r;

      let outR = 128; // Neutral = zero horizontal displacement
      let outG = 128; // Neutral = zero vertical displacement

      if (sd <= 0 && sd > -safeBezel) {
        const t = 1 + sd / safeBezel; // 0 at inner bezel edge -> 1 at outer rim
        const falloff = t * t; // Quadratic rim bend keeps text region crisp
        let nx = 0;
        let ny = 0;

        if (px > 0 && py > 0) {
          const len = Math.hypot(px, py) || 1;
          nx = (sx * px) / len;
          ny = (sy * py) / len;
        } else if (px > py) {
          nx = sx;
        } else {
          ny = sy;
        }

        if (normalMode === "flipped") {
          nx = -nx;
          ny = -ny;
        } else if (normalMode === "swapped") {
          const tmp = nx;
          nx = ny;
          ny = tmp;
        }

        outR = Math.max(0, Math.min(255, Math.round(128 + nx * falloff * 127)));
        outG = Math.max(0, Math.min(255, Math.round(128 + ny * falloff * 127)));
      }

      const idx = (y * w + x) * 4;
      img.data[idx] = outR;
      img.data[idx + 1] = outG;
      img.data[idx + 2] = 128;
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}
