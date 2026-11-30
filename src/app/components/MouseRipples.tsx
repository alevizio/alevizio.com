import { useEffect, useRef } from "react";

// The hero's background: the page colour, flat, and the ripples the mouse
// leaves on it. A ripple is a ring of the
// darker grey, dithered with a 2×2 Bayer screen so its soft edges come out
// as dots, with the old ASCII rain's drop physics in pixels. It covers the
// hero block, runs 320px into the timeline and scrolls away with the hero.
// Drawn by the GPU as one WebGL triangle, and only while a ripple is alive:
// at rest nothing is drawn.
//
// It used to carry a sliding field of dithered grey squares under the
// ripples, and a vignette. Ale took both out and kept the mouse as it was,
// so the plain background stands where a light cell of that field stood
// (PAPER).

// The page background, and the darker grey of a ring.
const LIGHT = "#dedbd1";
const DARK = "#d3d0c6";
const DOT = 4; // dither cell, CSS px
// How far past the page colour the background sits, in dither levels: the
// level of a typical light cell of the old field. A ring has to be about
// half strength before it shows, as it did there, so faint ripples stay
// unseen and strong ones keep their thin, crisp edge.
const PAPER = 2.7;
// Ripples run while some of the canvas's upper 60% is on screen; the rest
// is its run into the timeline.
const ACTIVE = 0.6;
const MAX_DROPS = 20;
// The rain measured its drops in 7px-wide characters; same numbers, in px.
const CHAR = 7;

interface Drop {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  energy: number;
}

interface Renderer {
  gl: WebGLRenderingContext;
  uScale: WebGLUniformLocation | null;
  uDot: WebGLUniformLocation | null;
  uDrops: WebGLUniformLocation | null;
  uCount: WebGLUniformLocation | null;
}

const VERTEX = `attribute vec2 a_pos;void main(){gl_Position=vec4(a_pos,0.0,1.0);}`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#define MAX_DROPS ${MAX_DROPS}

uniform float u_scale;           // canvas px per CSS px
uniform float u_dot;             // dither cell, canvas px
uniform vec3 u_light;
uniform vec3 u_dark;
uniform vec4 u_drops[MAX_DROPS]; // x, y (CSS px, origin bottom-left), radius, energy
uniform int u_count;

const float PAPER = ${PAPER.toFixed(2)};

void main() {
  vec2 p = gl_FragCoord.xy / u_scale;

  // Ripples: along each ring the background is inverted, from past the page
  // colour to past the dark grey, so a ring's soft edges come out as dots.
  float ring = 0.0;
  for (int i = 0; i < MAX_DROPS; i++) {
    if (i >= u_count) break;
    vec4 d = u_drops[i];
    float dist = length(p - d.xy);
    float band = max(1.0 - abs(dist - d.z) * 0.1, (1.0 - abs(dist - d.z + 10.0) * 0.15) * 0.5);
    ring += max(band, 0.0) * d.w;
  }
  float v = mix(PAPER, 1.0 - PAPER, min(ring, 1.0));

  // Ordered dither, a 2×2 Bayer screen fixed to the canvas pixels.
  vec2 g = mod(floor(gl_FragCoord.xy / u_dot), 2.0);
  float threshold = (mod(g.x * 2.0 + g.y * 3.0, 4.0) + 0.5) / 4.0;
  gl_FragColor = vec4(mix(u_dark, u_light, step(threshold, v)), 1.0);
}
`;

const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

function createRenderer(canvas: HTMLCanvasElement): Renderer | null {
  // Opaque: every pixel is painted, and the compositor skips blending.
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  const sources: [number, string][] = [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ];
  for (const [type, source] of sources) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    // Stripped from the production build (drop_console); here for dev.
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // One triangle that covers the whole canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform3fv(u("u_light"), new Float32Array(hexToRgb(LIGHT)));
  gl.uniform3fv(u("u_dark"), new Float32Array(hexToRgb(DARK)));
  return { gl, uScale: u("u_scale"), uDot: u("u_dot"), uDrops: u("u_drops"), uCount: u("u_count") };
}

export default function MouseRipples() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer = createRenderer(canvas);
    if (!renderer) return; // No WebGL: the plain page background stays.

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const drops: Drop[] = [];
    const dropData = new Float32Array(MAX_DROPS * 4);
    let raf = 0;
    let last = 0;
    let height = 0;
    let shown = false;
    let visible = true;
    let lastPx = 0;
    let lastPy = 0;
    let lastPTime = 0;

    const resize = (r: Renderer) => {
      const dpr = window.devicePixelRatio || 1;
      // About one canvas px per CSS px, with a whole number of device pixels
      // per canvas pixel, so the dots stay crisp when the canvas is scaled
      // up to the screen. A 3x phone gets a 1x canvas: the dots
      // are 4 CSS px either way, and its GPU paints less than half the
      // pixels it would at 1.5x.
      const scale = dpr / Math.max(1, Math.round(dpr));
      const width = canvas.clientWidth;
      height = canvas.clientHeight;
      const bufferWidth = Math.round(width * scale);
      const bufferHeight = Math.round(height * scale);
      // Setting the size clears the canvas, so only do it when it changed.
      if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
        canvas.width = bufferWidth;
        canvas.height = bufferHeight;
      }
      r.gl.viewport(0, 0, canvas.width, canvas.height);
      r.gl.uniform1f(r.uScale, scale);
      r.gl.uniform1f(r.uDot, Math.round(DOT * scale));
    };

    const draw = (r: Renderer) => {
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        dropData[i * 4] = d.x;
        dropData[i * 4 + 1] = height - d.y;
        dropData[i * 4 + 2] = d.radius;
        dropData[i * 4 + 3] = d.energy;
      }
      r.gl.uniform4fv(r.uDrops, dropData);
      r.gl.uniform1i(r.uCount, drops.length);
      r.gl.drawArrays(r.gl.TRIANGLES, 0, 3);
      if (!shown) {
        shown = true;
        canvas.classList.remove("opacity-0");
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!renderer || !visible) return;
      // 60 fps is plenty for the ripples; on 120 Hz screens this halves the work.
      if (now - last < 12.5) {
        raf = requestAnimationFrame(frame);
        return;
      }
      // Measured in 60 fps frames, like the rain, so a slow frame behaves the same.
      const dt = Math.min(now - last, 100) / 16.667;
      last = now;
      const decay = Math.pow(0.991, dt);
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.radius += 0.18 * CHAR * dt;
        d.energy *= decay;
        if (d.energy < 0.01 || d.radius > d.maxRadius) drops.splice(i, 1);
      }
      draw(renderer);
      // With no ripple alive the picture is still: rest until the mouse
      // wakes the loop.
      if (drops.length > 0) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf && renderer && visible && !reduceMotion.matches) raf = requestAnimationFrame(frame);
    };

    const run = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (!renderer) return;
      if (reduceMotion.matches) {
        drops.length = 0;
        draw(renderer); // One still frame.
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    // Drops live in canvas coordinates: the canvas scrolls with the hero.
    const addDrop = (clientX: number, clientY: number, maxRadius: number, energy: number) => {
      if (reduceMotion.matches || !visible) return;
      const rect = canvas.getBoundingClientRect();
      if (drops.length >= MAX_DROPS) drops.shift();
      drops.push({ x: clientX - rect.left, y: clientY - rect.top, radius: 0, maxRadius, energy });
      wake();
    };

    // Velocity-based drops, throttled: a fast move makes a wide, strong ring.
    const move = (x: number, y: number, reach: number, strength: number) => {
      const now = performance.now();
      const dt = now - lastPTime;
      if (dt < 30) return;
      const dx = x - lastPx;
      const dy = y - lastPy;
      const speed = dt > 0 ? (Math.sqrt(dx * dx + dy * dy) / dt) * 16 : 0;
      lastPx = x;
      lastPy = y;
      lastPTime = now;
      if (speed < 0.3) return;
      const s = Math.min(speed, 30) / 30;
      addDrop(x, y, (3 + s * reach) * CHAR, 0.3 + s * strength);
    };

    const onMouseMove = (e: MouseEvent) => move(e.clientX, e.clientY, 18, 0.7);
    const onClick = (e: MouseEvent) => addDrop(e.clientX, e.clientY, (20 + Math.random() * 15) * CHAR, 1);
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      lastPx = t.clientX;
      lastPy = t.clientY;
      lastPTime = performance.now();
      addDrop(t.clientX, t.clientY, (15 + Math.random() * 10) * CHAR, 0.9);
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      move(t.clientX, t.clientY, 14, 0.6);
    };
    const onResize = () => {
      if (!renderer) return;
      resize(renderer);
      // Paint again right away: the loop may be waiting, and a resized canvas is blank.
      draw(renderer);
    };
    // Ripples only while the hero is on screen; once the page has scrolled
    // down to the timeline, stop and drop them.
    const onVisible = (entries: IntersectionObserverEntry[]) => {
      const e = entries[entries.length - 1];
      const topOnScreen = e.intersectionRect.top - e.boundingClientRect.top;
      visible = e.isIntersecting && topOnScreen < ACTIVE * e.boundingClientRect.height;
      if (visible) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        drops.length = 0;
      }
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
      renderer = null;
    };
    const onRestored = () => {
      renderer = createRenderer(canvas);
      if (!renderer) return;
      resize(renderer);
      run();
    };

    // Capture phase on window, so the events arrive before anything else.
    window.addEventListener("mousemove", onMouseMove, true);
    window.addEventListener("click", onClick, true);
    window.addEventListener("touchstart", onTouchStart, { capture: true, passive: true });
    window.addEventListener("touchmove", onTouchMove, { capture: true, passive: true });
    // The canvas follows the hero's height, which fonts and viewports change.
    const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onResize);
    if (sizes) sizes.observe(canvas);
    window.addEventListener("resize", onResize);
    const steps = Array.from({ length: 21 }, (_, i) => i / 20);
    const sight = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(onVisible, { threshold: steps });
    if (sight) sight.observe(canvas);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    reduceMotion.addEventListener?.("change", run);

    resize(renderer);
    run();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouseMove, true);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("touchstart", onTouchStart, true);
      window.removeEventListener("touchmove", onTouchMove, true);
      window.removeEventListener("resize", onResize);
      sizes?.disconnect();
      sight?.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      reduceMotion.removeEventListener?.("change", run);
    };
  }, []);

  // An explicit height: a canvas is a replaced element, so top and bottom
  // alone would not stretch it.
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[calc(100%+320px)] w-full select-none opacity-0 [image-rendering:pixelated]"
    />
  );
}
