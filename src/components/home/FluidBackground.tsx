"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Light moving through glass / water.
 *
 * A single full-screen fragment shader (domain-warped value noise) rendered at
 * reduced resolution and scaled up — soft forms don't need full resolution.
 * Performance guards:
 *   • renders at 35–50% of CSS size, capped at ~30 fps
 *   • pauses when the hero is off-screen, the tab is hidden, or the user pauses motion
 *   • prefers-reduced-motion → one static frame, no loop
 *   • no WebGL → the CSS gradient fallback underneath simply remains visible
 */

const VERT = `attribute vec2 p;void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = vec2(uv.x * uRes.x / uRes.y, uv.y) * 0.9;
  float t = uTime * 0.04;

  // two passes of domain warping give the slow, liquid folding
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t * 0.8));
  vec2 r = vec2(fbm(p + 2.4 * q + vec2(1.7, 9.2) + t * 0.55), fbm(p + 2.4 * q + vec2(8.3, 2.8) - t * 0.45));
  float f = fbm(p + 2.0 * r);

  vec3 white = vec3(1.0);
  vec3 pale  = vec3(0.863, 0.894, 0.918);  // #DCE4EA
  vec3 lbg   = vec3(0.761, 0.812, 0.851);  // #C2CFD9
  vec3 steel = vec3(0.529, 0.616, 0.678);  // #879DAD
  vec3 slate = vec3(0.251, 0.365, 0.455);  // #405D74

  // composition: luminous on the left (reading zone), deeper toward the lower right
  float w = smoothstep(0.18, 1.0, uv.x * 0.85 + (1.0 - uv.y) * 0.3);
  vec3 col = mix(white, pale, w * 0.9);

  // flowing light-through-water forms
  col = mix(col, lbg, smoothstep(0.42, 0.78, f) * (0.25 + 0.6 * w));
  col = mix(col, steel, smoothstep(0.58, 0.9, r.y) * 0.5 * w);
  col = mix(col, slate, smoothstep(0.72, 0.95, r.x * f * 1.55) * 0.16 * w);

  // glassy light: a soft bright band that drifts along the folds
  float band = pow(max(0.0, 1.0 - abs(f - 0.5 - 0.05 * sin(t * 2.0)) * 4.0), 3.0);
  col = mix(col, white, band * 0.6);
  float sh = pow(max(0.0, 1.0 - abs(r.x - r.y) * 7.0), 4.0);
  col = mix(col, white, sh * 0.3);

  // keep the navigation band and the far left calm
  col = mix(col, white, (1.0 - smoothstep(0.0, 0.55, uv.x)) * 0.35);
  col = mix(col, white, smoothstep(0.82, 1.0, uv.y) * 0.5);

  gl_FragColor = vec4(col, 1.0);
}`;

const FRAG = (octaves: number) => `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#define OCT ${octaves}
uniform vec2 uRes;
uniform float uTime;

float hash(vec2 p){ p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < OCT; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = vec2(uv.x * uRes.x / uRes.y, uv.y) * 1.35;
  float t = uTime * 0.045;

  // two passes of domain warping give the slow, liquid folding
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t * 0.8));
  vec2 r = vec2(fbm(p + 2.6 * q + vec2(1.7, 9.2) + t * 0.55), fbm(p + 2.6 * q + vec2(8.3, 2.8) - t * 0.45));
  float f = fbm(p + 2.2 * r);

  vec3 white = vec3(1.0);
  vec3 pale  = vec3(0.863, 0.894, 0.918);  // #DCE4EA
  vec3 lbg   = vec3(0.761, 0.812, 0.851);  // #C2CFD9
  vec3 steel = vec3(0.529, 0.616, 0.678);  // #879DAD
  vec3 slate = vec3(0.251, 0.365, 0.455);  // #405D74

  vec3 col = mix(white, pale, smoothstep(0.30, 0.78, f));
  col = mix(col, lbg, smoothstep(0.55, 1.05, length(q)) * 0.55);
  col = mix(col, steel, smoothstep(0.60, 0.92, r.y) * 0.32);
  col = mix(col, slate, smoothstep(0.70, 0.95, r.x * f * 1.5) * 0.10);

  // glassy light: a soft bright band that drifts along the folds
  float band = pow(max(0.0, 1.0 - abs(f - 0.56 - 0.05 * sin(t * 2.0)) * 5.0), 3.0);
  col = mix(col, white, band * 0.55);
  // faint caustic shimmer
  float sh = pow(max(0.0, 1.0 - abs(r.x - r.y) * 9.0), 4.0);
  col = mix(col, white, sh * 0.25);

  // keep the reading zone (left, and the navigation band at the top) luminous
  float guard = 1.0 - smoothstep(0.05, 0.85, uv.x);
  col = mix(col, white, guard * 0.38);
  col = mix(col, white, smoothstep(0.80, 1.0, uv.y) * 0.45);

  gl_FragColor = vec4(col, 1.0);
}`;

export function FluidBackground({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const kick = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    pausedRef.current = paused;
    kick.current();
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl || gl.isContextLost()) return;

    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG(mobile ? 3 : 4));
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");

    const scale = mobile ? 0.35 : 0.5;
    const resize = () => {
      const w = Math.max(1, Math.round(canvas.clientWidth * scale));
      const h = Math.max(1, Math.round(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      // Always (re)apply: the canvas may already be sized by a previous mount.
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };

    let time = 18; // start mid-flow for a composed first frame
    let last = 0;
    let raf = 0;
    let visible = true;
    let first = true;

    const draw = () => {
      resize();
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (first) {
        first = false;
        setReady(true);
      }
    };

    const running = () => visible && !document.hidden && !pausedRef.current && !reduce.matches;

    const frame = (now: number) => {
      raf = 0;
      if (!running()) return;
      const dt = last ? Math.min(now - last, 100) : 16;
      if (dt >= 32) {
        time += dt / 1000;
        last = now;
        draw();
      } else if (!last) {
        last = now;
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf || !running()) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    kick.current = start;

    draw();
    start();

    const ro = new ResizeObserver(() => {
      if (!running()) draw();
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    io.observe(canvas);
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);
    const onReduce = () => (reduce.matches ? draw() : start());
    // If the GPU drops the context, fade back to the CSS fallback.
    const onLost = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      setReady(false);
    };
    canvas.addEventListener("webglcontextlost", onLost);
    reduce.addEventListener("change", onReduce);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      reduce.removeEventListener("change", onReduce);
      canvas.removeEventListener("webglcontextlost", onLost);
      kick.current = () => {};
      // Deliberately no loseContext(): React may re-run this effect on the same canvas.
    };
  }, []);

  return <canvas ref={canvasRef} className="hero__canvas" data-ready={ready ? "" : undefined} aria-hidden="true" />;
}
