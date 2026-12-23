// coreTslLens.ts — EDIT THIS FILE to tweak the TSL node shader (WGSL + GLSL)!
// HINT: TSL writes node graphs in TypeScript -> compiles to BOTH WebGPU and WebGL 2.

import { Fn, float, mix, sin, smoothstep, uv, vec3, vec4 } from "three/tsl";
import type { Node, TextureNode } from "three/webgpu";

export interface CoreTslConfig {
  id: string;
  label: string;
  inner: number;    // TRY: smoothstep inner edge (e.g. 0.08)
  outer: number;    // TRY: smoothstep outer edge (e.g. 0.24)
  strength: number; // TRY: 0.08 subtle -> 0.18 dramatic edge wobble
  rgbSplit: number; // TRY: 0.00 off -> 0.28 strong prism fringe
  waveMode: boolean;
  debugMask: boolean;
}

// One short TSL node (<20 lines of shader math) shared by all 4 live tiles:
export function createCoreTslLens(
  tex: TextureNode,
  uMouse: Node<"vec2">,
  uTime: Node<"float">,
  cfg: CoreTslConfig
): Node {
  return Fn(() => {
    const _uv = uv();                                         // Screen UV (top-left 0,0 -> bottom-right 1,1 in TSL)
    const diff = _uv.sub(uMouse);                             // Vector from mouse to pixel
    const dist = diff.length();                               // Distance from cursor
    const mask = float(1.0).sub(smoothstep(cfg.inner, cfg.outer, dist)); // 1 inside, 0 outside
    const wave = cfg.waveMode
      ? sin(dist.mul(40.0).sub(uTime.mul(4.0))).mul(0.03).mul(mask)
      : float(0.0);
    const offset = diff.mul(mask.mul(cfg.strength).add(wave)); // Liquid edge UV shift
    const r = tex.sample(_uv.sub(offset.mul(1 + cfg.rgbSplit))).r; // Shift Red slightly more
    const g = tex.sample(_uv.sub(offset)).g;                  // Base Green channel
    const b = tex.sample(_uv.sub(offset.mul(1 - cfg.rgbSplit))).b; // Shift Blue slightly less
    if (cfg.debugMask) {
      return vec4(
        mix(
          tex.sample(_uv).rgb.mul(0.25),
          vec3(mask, diff.x.mul(2.0).add(0.5), diff.y.mul(2.0).add(0.5)),
          mask
        ),
        1.0
      );
    }
    const edge = smoothstep(cfg.outer - 0.015, cfg.outer - 0.003, dist).mul(
      float(1.0).sub(smoothstep(cfg.outer - 0.003, cfg.outer + 0.006, dist))
    );
    return vec4(vec3(r, g, b).add(vec3(edge.mul(0.45))), 1.0);
  })();
}
