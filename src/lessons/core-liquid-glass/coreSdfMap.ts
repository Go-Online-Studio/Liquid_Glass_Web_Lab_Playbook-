// coreSdfMap.ts — EDIT THIS FILE to design custom Liquid Glass curves & depth maps!
// HINT: Red (R) = X shift, Green (G) = Y shift, 128 = NO shift (flat glass).
// HINT: 0 pushes negative (left / up), 255 pushes positive (right / down).

export type GlassVariant = "bulge" | "pinch" | "swap" | "wave";

export function createCoreGlassMap(
  width: number,
  height: number,
  radius: number,
  bezel: number,
  variant: GlassVariant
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

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // 1. Center-relative coordinates
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const sx = dx >= 0 ? 1 : -1;
      const sy = dy >= 0 ? 1 : -1;

      // 2. Signed Distance Field (SDF) for a rounded pill
      //    sd < 0  -> inside pill
      //    sd = 0  -> right on outer rim
      //    sd = -bezel -> inner edge of curved rim
      const px = Math.abs(dx) - (cx - r);
      const py = Math.abs(dy) - (cy - r);
      const sd =
        Math.hypot(Math.max(px, 0), Math.max(py, 0)) +
        Math.min(Math.max(px, py), 0) -
        r;

      let outR = 128; // neutral X (flat center)
      let outG = 128; // neutral Y (flat center)

      if (sd <= 0 && sd > -bezel) {
        // 3. Depth progress across rim: 0 (inner edge) -> 1 (outer edge)
        const t = 1 + sd / bezel;

        // 4. Outward normal direction (nx, ny)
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

        // 5. Curve strength (try changing these formulas!)
        //    TRY: t * t           -> smooth convex rim
        //    TRY: t * t * t       -> sharper lip near edge
        //    TRY: Math.sin(t * Math.PI) -> raised ripple ring
        let curve = t * t;

        if (variant === "bulge") {
          // +n: pulls outer pixels inward -> convex lens bulge
          outR = 128 + nx * curve * 127;
          outG = 128 + ny * curve * 127;
        } else if (variant === "pinch") {
          // -n: pulls inner pixels outward -> concave pinch
          outR = 128 - nx * curve * 127;
          outG = 128 - ny * curve * 127;
        } else if (variant === "swap") {
          // swap nx <-> ny: shears edges diagonally into a twist
          outR = 128 + ny * curve * 127;
          outG = 128 + nx * curve * 127;
        } else if (variant === "wave") {
          // Custom curve profile: ripple ridge + double bend
          // TRY: change 2 to 3 or 4 for extra ripples!
          curve = Math.sin(t * Math.PI * 2) * (0.4 + 0.6 * t);
          outR = 128 + nx * curve * 127;
          outG = 128 + ny * curve * 127;
        }
      }

      // 6. Clamp to 0..255 and write RGBA pixel (Blue stays 128)
      const i = (y * w + x) * 4;
      img.data[i] = Math.max(0, Math.min(255, Math.round(outR)));
      img.data[i + 1] = Math.max(0, Math.min(255, Math.round(outG)));
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}
