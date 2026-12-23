// coreShader.ts — EDIT THIS FILE to experiment with WebGL 2 (#version 300 es)!
// HINT: Fragment shaders run once per pixel in parallel on the GPU.
// HINT: vUv goes 0.0 -> 1.0 (bottom-left to top-right).

export type CoreShaderVariant = "subtle" | "prism" | "wide" | "normal";

export const CORE_VERTEX = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

export const CORE_FRAGMENT = `#version 300 es
precision highp float;

in vec2 vUv;                  // Current pixel coordinate (0.0 -> 1.0)
out vec4 fragColor;           // Final RGBA color this pixel paints

uniform sampler2D uTexture;   // Background canvas/image texture
uniform vec2 uMouse;          // Cursor position in UV space (0.0 -> 1.0)
uniform vec2 uResolution;     // Canvas size in pixels (for circular aspect)
uniform float uInner;         // TRY: smoothstep inner edge (e.g. 0.08)
uniform float uOuter;         // TRY: smoothstep outer edge (e.g. 0.22)
uniform float uIorR;          // TRY: widen gap for prism rainbow split!
uniform float uIorG;          // Base green-channel Index of Refraction
uniform float uIorB;          // Higher IOR bends Blue stronger than Red
uniform float uStrength;      // TRY: 0.04 subtle -> 0.14 dramatic bend
uniform int uDebugNormal;     // 1 = paint normal vector as RGB (like L2 map!)

void main() {
  // HINT: multiply delta.x by aspect ratio so circle stays round on wide tiles
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 delta = (vUv - uMouse) * vec2(aspect, 1.0);
  float dist = length(delta);

  // 1.0 inside lens -> smoothly fades to 0.0 across the rim
  float mask = 1.0 - smoothstep(uInner, uOuter, dist);

  // Surface normal tilts outward along curved rim (flat (0,0,1) away from lens)
  vec3 normal = normalize(vec3(delta * mask * 5.0, 1.0));
  vec3 view = vec3(0.0, 0.0, -1.0);

  if (uDebugNormal == 1) {
    // HINT: shows how GLSL computes the exact RGB direction map per pixel!
    vec3 dbg = normal * 0.5 + 0.5;
    vec3 bg = texture(uTexture, vUv).rgb * 0.25;
    fragColor = vec4(mix(bg, dbg, mask), 1.0);
    return;
  }

  // Call refract() 3 times with slightly different IORs for R / G / B split
  vec2 offR = refract(view, normal, 1.0 / uIorR).xy * uStrength;
  vec2 offG = refract(view, normal, 1.0 / uIorG).xy * uStrength;
  vec2 offB = refract(view, normal, 1.0 / uIorB).xy * uStrength;

  float r = texture(uTexture, clamp(vUv + offR, 0.002, 0.998)).r;
  float g = texture(uTexture, clamp(vUv + offG, 0.002, 0.998)).g;
  float b = texture(uTexture, clamp(vUv + offB, 0.002, 0.998)).b;

  float rim = smoothstep(uOuter - 0.012, uOuter - 0.002, dist)
            * (1.0 - smoothstep(uOuter - 0.002, uOuter + 0.006, dist));

  fragColor = vec4(vec3(r, g, b) + rim * 0.42, 1.0);
}`;
