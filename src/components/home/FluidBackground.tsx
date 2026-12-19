"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Layered silk — the homepage background.
 *
 * Several translucent sheets, each bounded by a slowly undulating curve that
 * rises toward the upper right, are stacked back to front in the existing
 * palette (white → pale → mist → steel → slate). Each sheet is lit along its
 * crest and deepens below it, which gives the folds their depth. The upper
 * left and the navigation band stay luminous so the statement remains legible.
 *
 * Performance guards:
 *   • renders at 35–50% of CSS size, capped at ~30 fps
 *   • pauses when the hero is off-screen, the tab is hidden, or the user pauses motion
 *   • prefers-reduced-motion → one static frame, no loop
 *   • no WebGL → the CSS gradient fallback underneath simply remains visible
 */

const VERT = `attribute vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = (layers: number) => `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#define LAYERS ${layers}
uniform vec2 uRes;
uniform float uTime;

float hash(vec2 p){ p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;          // y points up
  float t = uTime;
  float asp = uRes.x / uRes.y;
  // portrait screens: sample the middle of the composition so the waves keep their gentle rise
  float wx = (uv.x - 0.5) * min(asp * 1.25, 1.0) + 0.5;
  float portrait = 1.0 - smoothstep(0.75, 1.15, asp);

  vec3 white = vec3(1.0);
  vec3 ice   = vec3(0.933, 0.949, 0.961);    // #EEF2F5
  vec3 pale  = vec3(0.863, 0.894, 0.918);    // #DCE4EA
  vec3 mist  = vec3(0.761, 0.812, 0.851);    // #C2CFD9
  vec3 steel = vec3(0.529, 0.616, 0.678);    // #879DAD
  vec3 slate = vec3(0.251, 0.365, 0.455);    // #405D74

  // atmosphere: luminous upper left, deepening toward the lower right
  float diag = uv.x * 0.62 + (1.0 - uv.y) * 0.5;
  vec3 col = mix(white, ice, smoothstep(0.0, 0.45, diag));
  col = mix(col, pale, smoothstep(0.3, 0.9, diag));
  col = mix(col, mist, smoothstep(0.7, 1.15, diag) * 0.8);

  for (int i = 0; i < LAYERS; i++) {
    float fi = float(i);
    float k = fi / float(LAYERS - 1);        // 0 = farthest sheet, 1 = nearest
    float x = wx;

    // crest line: a gentle dip on the left, rising toward the upper right
    float c = 0.74 - k * 0.52
            + 0.46 * smoothstep(0.08, 1.2, x)
            - 0.05 * sin(x * 3.0 + 0.6 + fi * 0.4);
    // slow, continuous undulation — each sheet at its own pace
    c += 0.032 * sin(x * (2.1 + 0.35 * k) + t * (0.13 + 0.04 * k) + fi * 1.7);
    c += 0.018 * sin(x * 4.4 - t * (0.07 + 0.02 * k) + fi * 2.3);
    c += 0.05 * (noise(vec2(x * 1.4 + fi * 3.1, t * 0.045 + fi)) - 0.5);

    float d = uv.y - c;                      // < 0 inside the sheet
    float soft = mix(0.03, 0.008, k) + 0.02 * (1.0 - x);
    float m = smoothstep(soft, -soft, d);

    // body: lit at the crest, deepening into the fold below it
    float depth = clamp(-d / (0.15 + 0.1 * k), 0.0, 1.0);
    vec3 crest = mix(pale, white, 0.6);
    vec3 deep = mix(mist, mix(steel, slate, 0.35 * k), (0.25 + 0.55 * k) * smoothstep(0.1, 1.0, x + 0.15));
    vec3 body = mix(crest, deep, pow(depth, 0.85));

    // sheets fade toward the far left, where the statement sits
    float op = (0.5 + 0.45 * k) * smoothstep(-0.25, 0.45, x);
    col = mix(col, body, m * op);

    // silk sheen running along the crest
    float rim = exp(-abs(d + soft * 0.4) / (0.005 + 0.012 * (1.0 - k)));
    col = mix(col, white, rim * 0.62 * op);
  }

  // keep the reading zone and the navigation band calm
  float guard = (1.0 - smoothstep(0.0, 0.62, uv.x)) * smoothstep(0.2, 0.7, uv.y);
  col = mix(col, white, guard * 0.35);
  col = mix(col, white, smoothstep(0.84, 1.0, uv.y) * 0.35);
  // on portrait screens the statement spans the full width: lift that band
  col = mix(col, white, portrait * smoothstep(0.26, 0.4, uv.y) * (1.0 - smoothstep(0.62, 0.78, uv.y)) * 0.5);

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
    const fs = compile(gl.FRAGMENT_SHADER, FRAG(mobile ? 4 : 5));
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
