(() => {
  const root = document.documentElement;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const narrow = Math.min(innerWidth, innerHeight) < 700;

  const canvas = document.createElement("canvas");
  canvas.className = "sand-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, document.body.firstChild);

  const state = {
    w: 1, h: 1, dpr: 1,
    mx: 0.5, my: 0.5, tmx: 0.5, tmy: 0.5, vx: 0, vy: 0,
    scroll: 0, lastScroll: scrollY, gust: 0,
    running: true, last: performance.now(), t: 38 + Math.random() * 20
  };

  const COUNT = narrow ? 5500 : 16000;

  const VERT = `
precision highp float;
attribute vec4 aSeed;
uniform float uTime;
uniform float uScroll;
uniform float uGust;
uniform float uDpr;
uniform float uAspect;
uniform vec2 uMouse;
uniform vec2 uMouseVel;
varying vec3 vColor;
varying float vAlpha;
varying float vGlint;

void main() {
  float depth = aSeed.z;
  float w = aSeed.w;
  float w2 = fract(w * 91.7);
  float w3 = fract(w * 37.3 + 0.21);
  float t = uTime;

  float speed = mix(0.006, 0.034, depth) * (0.55 + 0.9 * w2);
  float y = fract(aSeed.y + t * speed - uScroll * (0.05 + 0.34 * depth));
  float baseX = aSeed.x + t * 0.0035 * (0.4 + depth);

  float sway = 0.022 * sin(y * 7.0 + t * 0.42 + w * 40.0)
             + 0.011 * sin(y * 19.0 - t * 0.71 + w2 * 30.0)
             + 0.006 * sin(t * 0.9 + w3 * 60.0);
  float wind = (0.016 * sin(t * 0.07) + uGust * 0.06) * (0.3 + depth) * y;
  float x = fract(baseX + sway * (0.4 + depth) + wind);

  vec2 uv = vec2(x, y);

  vec2 d = (uv - uMouse) * vec2(uAspect, 1.0);
  float r = length(d) + 0.0001;
  float field = exp(-r * r / 0.018);
  vec2 radial = d / r;
  vec2 swirl = vec2(-radial.y, radial.x);
  uv += (radial * 0.035 + swirl * 0.05) * field * (0.35 + depth) / vec2(uAspect, 1.0);
  uv += uMouseVel * field * (0.4 + depth) * 0.9;

  float band = exp(-pow((uv.x - (0.5 + 0.38 * sin(t * 0.045 + uv.y * 1.7))) * 2.6, 2.0));
  float band2 = exp(-pow((uv.x - (0.5 + 0.42 * cos(t * 0.03 + uv.y * 2.3 + 1.7))) * 3.4, 2.0));
  float density = 0.32 + 0.68 * max(band, band2 * 0.8);

  float edge = smoothstep(0.0, 0.06, y) * (1.0 - smoothstep(0.94, 1.0, y));
  float rate = 1.2 + w2 * 3.2;
  float tw = 0.55 + 0.45 * sin(t * rate + w * 120.0);
  float spark = pow(max(0.0, sin(t * (0.35 + w3 * 0.9) + w * 300.0)), 28.0);

  float bokeh = step(0.9965, w3);
  float big = step(0.972, w2) * (1.0 - bokeh);
  float size = 1.1 + 2.9 * pow(depth, 1.3) * (0.5 + w2);
  size += big * (2.0 + 4.0 * spark);
  size = mix(size, 18.0 + 26.0 * w2, bokeh);

  float alpha = (0.3 + 0.7 * depth) * tw * density * edge;
  alpha += big * spark * 0.9 * edge;
  alpha = mix(alpha, 0.07 * density * edge * (0.6 + 0.4 * tw), bokeh);

  vec3 deep = vec3(0.62, 0.43, 0.15);
  vec3 mid = vec3(0.89, 0.69, 0.33);
  vec3 pale = vec3(1.0, 0.89, 0.62);
  vec3 col = mix(deep, mid, w2);
  col = mix(col, pale, smoothstep(0.55, 1.0, w3) * 0.7);
  col = mix(col, vec3(1.0, 0.96, 0.82), (big * spark));

  vColor = col;
  vAlpha = alpha;
  vGlint = big * (0.4 + spark);

  gl_Position = vec4(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, 0.0, 1.0);
  gl_PointSize = size * uDpr;
}
`;

  const FRAG = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
varying float vGlint;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c) * 2.0;
  float disc = 1.0 - smoothstep(0.0, 1.0, d);
  disc *= disc;
  float cross = max(exp(-abs(c.x) * 26.0) * exp(-abs(c.y) * 4.5), exp(-abs(c.y) * 26.0) * exp(-abs(c.x) * 4.5));
  float shape = disc + cross * vGlint * 1.4;
  float a = clamp(vAlpha * shape, 0.0, 1.0);
  gl_FragColor = vec4(vColor * a, a);
}
`;

  function seeds() {
    const data = new Float32Array(COUNT * 4);
    for (let i = 0; i < COUNT; i++) {
      const k = i * 4;
      const depth = Math.pow(Math.random(), 1.6);
      data[k] = Math.random();
      data[k + 1] = Math.random();
      data[k + 2] = depth;
      data[k + 3] = Math.random();
    }
    return data;
  }

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
    return s;
  }

  function initGL() {
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance", depth: false, stencil: false });
    if (!gl) return null;
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, seeds(), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aSeed");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);

    const u = {};
    ["uTime", "uScroll", "uGust", "uDpr", "uAspect", "uMouse", "uMouseVel"].forEach((n) => { u[n] = gl.getUniformLocation(prog, n); });

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    return {
      resize() { gl.viewport(0, 0, canvas.width, canvas.height); },
      draw() {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(u.uTime, state.t);
        gl.uniform1f(u.uScroll, state.scroll);
        gl.uniform1f(u.uGust, state.gust);
        gl.uniform1f(u.uDpr, state.dpr);
        gl.uniform1f(u.uAspect, state.w / state.h);
        gl.uniform2f(u.uMouse, state.mx, state.my);
        gl.uniform2f(u.uMouseVel, state.vx, state.vy);
        gl.drawArrays(gl.POINTS, 0, COUNT);
      }
    };
  }

  function initCanvas2D() {
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const n = narrow ? 260 : 700;
    const grains = Array.from({ length: n }, () => ({
      x: Math.random(), y: Math.random(), d: Math.pow(Math.random(), 1.5), p: Math.random() * 6.28
    }));
    return {
      resize() {},
      draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const g of grains) {
          const y = (((g.y + state.t * (0.006 + g.d * 0.03) - state.scroll * (0.05 + 0.3 * g.d)) % 1) + 1) % 1;
          const x = (g.x + 0.02 * Math.sin(y * 7 + state.t * 0.4 + g.p)) % 1;
          const a = (0.15 + 0.5 * g.d) * (0.6 + 0.4 * Math.sin(state.t * 2 + g.p));
          ctx.fillStyle = "rgba(226,184,100," + a.toFixed(3) + ")";
          const s = (0.8 + 2 * g.d) * state.dpr;
          ctx.fillRect(x * canvas.width, y * canvas.height, s, s);
        }
      }
    };
  }

  let renderer = initGL() || initCanvas2D();
  if (!renderer) { canvas.remove(); return; }
  root.classList.add("sand-on");

  function resize() {
    state.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    state.w = Math.max(1, innerWidth);
    state.h = Math.max(1, innerHeight);
    canvas.width = Math.round(state.w * state.dpr);
    canvas.height = Math.round(state.h * state.dpr);
    renderer.resize();
  }

  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { resize(); if (reduceMotion) renderer.draw(); }, 120); });
  resize();

  if (finePointer && !reduceMotion) {
    addEventListener("pointermove", (e) => {
      state.tmx = e.clientX / state.w;
      state.tmy = e.clientY / state.h;
    }, { passive: true });
    document.addEventListener("pointerleave", () => { state.tmx = 2; state.tmy = 2; });
  }

  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); state.running = false; });
  canvas.addEventListener("webglcontextrestored", () => {
    renderer = initGL() || initCanvas2D();
    resize();
    state.running = true;
    state.last = performance.now();
    requestAnimationFrame(frame);
  });

  document.addEventListener("visibilitychange", () => {
    if (reduceMotion) return;
    const show = document.visibilityState === "visible";
    if (show && !state.running) {
      state.running = true;
      state.last = performance.now();
      requestAnimationFrame(frame);
    } else if (!show) {
      state.running = false;
    }
  });

  function frame(now) {
    if (!state.running) return;
    const dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    state.t += dt;

    const sy = scrollY;
    const delta = sy - state.lastScroll;
    state.lastScroll = sy;
    state.scroll += delta / state.h * 0.35;
    state.gust += (Math.max(-1, Math.min(1, delta / 90)) - state.gust) * Math.min(1, dt * 3);

    const px = state.mx;
    const py = state.my;
    const k = 1 - Math.pow(0.0008, dt);
    state.mx += (state.tmx - state.mx) * k;
    state.my += (state.tmy - state.my) * k;
    const vxT = Math.max(-0.03, Math.min(0.03, (state.mx - px) * 0.9));
    const vyT = Math.max(-0.03, Math.min(0.03, (state.my - py) * 0.9));
    state.vx += (vxT - state.vx) * Math.min(1, dt * 8);
    state.vy += (vyT - state.vy) * Math.min(1, dt * 8);

    renderer.draw();
    requestAnimationFrame(frame);
  }

  if (reduceMotion) {
    state.tmx = state.tmy = state.mx = state.my = 2;
    renderer.draw();
  } else {
    requestAnimationFrame(frame);
  }
})();
