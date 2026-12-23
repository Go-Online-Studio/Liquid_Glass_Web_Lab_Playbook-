import * as THREE from "three/webgpu";
import { Fn, float, mix, sin, smoothstep, uv, vec2, vec3, vec4 } from "three/tsl";
import type { Node, TextureNode } from "three/webgpu";

export interface TslLensUniforms {
  uMouse: Node<"vec2">;
  uAspect: Node<"float">;
  uStrength: Node<"float">;
  uRadius: Node<"float">;
  uDispersion: Node<"float">;
  uTime: Node<"float">;
  uMode: Node<"float">;
}

/**
 * Reusable TSL node graph: compiles once from TypeScript to BOTH WGSL (WebGPU)
 * and GLSL (WebGL 2 fallback).
 */
export function buildLiquidEdgeLensNode(
  inputTex: TextureNode,
  uniforms: TslLensUniforms
): Node {
  const liquidEdgeLens = Fn(() => {
    const _uv = uv();
    // Correct X delta by aspect ratio so the lens stays circular on wide heroes
    const rawDiff = _uv.sub(uniforms.uMouse);
    const diff = vec2(rawDiff.x.mul(uniforms.uAspect), rawDiff.y);
    const dist = diff.length();

    // Soft circular lens mask: 1 inside -> 0 outside
    const inner = uniforms.uRadius.mul(0.35);
    const outer = uniforms.uRadius;
    const mask = float(1.0).sub(smoothstep(inner, outer, dist));

    // Mode 1 adds an animated liquid wave ripple near the rim
    const wave = sin(dist.mul(42.0).sub(uniforms.uTime.mul(4.0)))
      .mul(0.012)
      .mul(mask);
    const isWave = smoothstep(0.5, 1.0, uniforms.uMode).mul(
      float(1.0).sub(smoothstep(1.2, 1.8, uniforms.uMode))
    );

    const isDebug = smoothstep(1.5, 2.0, uniforms.uMode);

    // Base UV offset near mouse cursor (strongest inside mask edge)
    const radialOffset = rawDiff.mul(mask.mul(uniforms.uStrength));
    const totalOffset = radialOffset.add(diff.mul(wave.mul(isWave.mul(8.0))));

    // Split R / G / B samples slightly for prism chromatic edge
    const r = inputTex.sample(_uv.sub(totalOffset.mul(float(1.0).add(uniforms.uDispersion)))).r;
    const g = inputTex.sample(_uv.sub(totalOffset)).g;
    const b = inputTex.sample(_uv.sub(totalOffset.mul(float(1.0).sub(uniforms.uDispersion)))).b;

    // Subtle specular ring around outer lens edge
    const rim = smoothstep(outer.sub(0.016), outer.sub(0.004), dist).mul(
      float(1.0).sub(smoothstep(outer.sub(0.004), outer.add(0.006), dist))
    );
    const finalCol = vec3(r, g, b).add(vec3(rim.mul(0.38)));

    // Debug mode (uMode == 2): paint the mask + directional offset as RGB
    const debugCol = vec3(
      diff.x.mul(mask).mul(2.5).add(0.5),
      diff.y.mul(mask).mul(2.5).add(0.5),
      mask
    );
    const baseSample = inputTex.sample(_uv).rgb.mul(0.3);
    const debugOut = mix(baseSample, debugCol, mask);

    return vec4(mix(finalCol, debugOut, isDebug), 1.0);
  });

  return liquidEdgeLens();
}

/**
 * Generates a crisp procedural grid + typography backdrop texture
 * so the 3D scene has high-contrast lines to reveal TSL edge wobble cleanly.
 */
export function createHeroBackdropTexture(lightMode: boolean): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1280;
  c.height = 640;
  const ctx = c.getContext("2d");

  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, c.width, c.height);
    if (lightMode) {
      bg.addColorStop(0, "#f1f5f9");
      bg.addColorStop(0.5, "#dbeafe");
      bg.addColorStop(1, "#fef3c7");
    } else {
      bg.addColorStop(0, "#050914");
      bg.addColorStop(0.5, "#0d142a");
      bg.addColorStop(1, "#070c18");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.strokeStyle = lightMode ? "rgba(15,23,42,0.14)" : "rgba(148,163,184,0.22)";
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= c.width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, c.height);
      ctx.stroke();
    }
    for (let y = 0; y <= c.height; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(c.width, y);
      ctx.stroke();
    }

    ctx.fillStyle = lightMode ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.16)";
    ctx.fillRect(0, c.height * 0.48, c.width, 14);

    ctx.font = "800 84px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = lightMode ? "rgba(15,23,42,0.78)" : "rgba(255,255,255,0.88)";
    ctx.fillText("WebGPU  ·  TSL", c.width / 2, c.height * 0.34);

    ctx.font = "600 32px ui-monospace, SFMono-Regular, monospace";
    ctx.fillStyle = lightMode ? "rgba(14,116,144,0.85)" : "rgba(56,189,248,0.85)";
    ctx.fillText("ONE NODE GRAPH  ->  WGSL + GLSL", c.width / 2, c.height * 0.68);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
