(function () {
  'use strict';
  const $ = (q) => document.querySelector(q);
  const all = (q, r) => [...(r || document).querySelectorAll(q)];
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';
  // Everything is built with createElement and textContent. No HTML strings anywhere.
  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === 'cls') n.className = v;
      else if (k === 'on') n.addEventListener('click', v);
      else if (k in n) n[k] = v;
      else n.setAttribute(k, v);
    }
    n.append(...kids);
    return n;
  }
  function svg(tag, attrs, ...kids) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
    n.append(...kids);
    return n;
  }

  /* ---------- Theme ---------- */
  const tb = $('#theme');
  const isDark = () => root.dataset.theme !== 'light';
  const label = () => { tb.textContent = isDark() ? 'Light mode' : 'Dark mode'; };
  function setTheme(t) {
    root.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) { /* not saved */ }
    label();
  }
  tb.addEventListener('click', () => setTheme(isDark() ? 'light' : 'dark'));
  tb.hidden = false;
  label();

  /* ---------- Home cables ---------- */
  let shown;
  const home = $('#home');
  const cables = $('#cables');
  const ports = all('.port');
  const cableOf = {};
  ports.forEach((p) => {
    const key = p.hash.slice(1);
    const g = svg('g', { class: 'cable', 'data-k': key },
      svg('path', { class: 'case' }), svg('path', { class: 'core' }), svg('path', { class: 'flow' }), svg('rect', { rx: 3 }));
    cables.append(g);
    cableOf[key] = g;
    const live = (on) => () => g.classList.toggle('live', on);
    p.addEventListener('pointerenter', live(true));
    p.addEventListener('pointerleave', live(false));
    p.addEventListener('focus', live(true));
    p.addEventListener('blur', live(false));
  });
  // Straight runs with rounded corners, like dressed cable.
  function run(pts, r) {
    let d = 'M' + pts[0];
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
      const cut = (p, q) => {
        const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const k = Math.min(r, L / 2) / L;
        return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
      };
      d += 'L' + cut(b, a) + 'Q' + b + ' ' + cut(b, c);
    }
    return d + 'L' + pts[pts.length - 1];
  }
  const uplink = svg('g', { class: 'uplink' }, svg('path', { class: 'case' }), svg('path', { class: 'core' }), svg('path', { class: 'flow' }));
  const hub = svg('g', { class: 'hub' }, svg('rect', { class: 'box', rx: 6 }),
    ...ports.map((p) => svg('rect', { class: 'lamp', 'data-k': p.hash.slice(1), width: 10, height: 10, rx: 2 })));
  cables.prepend(uplink);
  cables.append(hub);
  function layHub(c, top, mid, from) {
    const w = ports.length * 18 + 22;
    all('path', uplink).forEach((p) => p.setAttribute('d', run([[mid, from], [mid, top - 96], [c, top - 96]], 24)));
    const b = hub.querySelector('.box');
    Object.entries({ x: c - w / 2, y: top - 114, width: w, height: 36 }).forEach(([k, v]) => b.setAttribute(k, v));
    all('.lamp', hub).forEach((l, i) => { l.setAttribute('x', c + (i - (ports.length - 1) / 2) * 18 - 5); l.setAttribute('y', top - 101); });
  }
  function layCables() {
    const H = home.getBoundingClientRect();
    if (!H.width) return;
    const photo = $('.who').getBoundingClientRect();
    const panel = $('.panel').getBoundingClientRect();
    const narrow = innerWidth <= 900;
    layHub(H.width / 2, panel.top - H.top, photo.left + photo.width / 2 - H.left, photo.top + photo.height / 2 - H.top);
    ports.forEach((p, i) => {
      const j = p.querySelector('.jack').getBoundingClientRect();
      const x = j.left + j.width / 2 - H.left;
      const y = j.top + j.height / 2 - H.top;
      const top = panel.top - H.top;
      const mid = photo.left + photo.width / 2 - H.left;
      const g = cableOf[p.hash.slice(1)];
      const n = ports.length;
      const from = photo.top + photo.height / 2 - H.top;
      let d, box;
      if (narrow) {
        // Cables leave the bottom of the portrait side by side, then run down the left edge.
        const slot = mid + (n - 1 - i - (n - 1) / 2) * 13;
        const lane = 12 + (n - 1 - i) * 12;
        const ly = top - 16 - i * 13;
        d = run([[slot, from], [slot, ly], [lane, ly], [lane, y], [x - 8, y]], 16);
        box = [x - 16, y - 10, 24, 20];
      } else {
        // All cables leave a hub on the page's centre line, so the left half mirrors the right half.
        const c = H.width / 2;
        const slot = c + (i - (n - 1) / 2) * 18;
        const rank = i < n / 2 ? n / 2 - 1 - i : i - n / 2;
        const ly = top - 18 - rank * 16;
        d = run([[slot, top - 92], [slot, ly], [x, ly], [x, y - 2]], 20);
        box = [x - 12, y - 10, 24, 22];
      }
      all('path', g).forEach((n) => n.setAttribute('d', d));
      const b = g.querySelector('rect');
      ['x', 'y', 'width', 'height'].forEach((k, n) => b.setAttribute(k, box[n]));
    });
  }
  const homeRO = new ResizeObserver(layCables);
  homeRO.observe(home);
  homeRO.observe($('.who'));
  document.fonts.ready.then(layCables);
  layCables();
  if (!still.matches && !location.hash.slice(1)) {
    Object.values(cableOf).forEach((g, i) => {
      all('.case,.core', g).forEach((n) => {
        const L = n.getTotalLength();
        n.animate([{ strokeDasharray: L + ' ' + L, strokeDashoffset: L }, { strokeDasharray: L + ' ' + L, strokeDashoffset: 0 }],
          { duration: 900, delay: 150 + i * 90, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'backwards' });
      });
      g.querySelector('rect').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: 980 + i * 90, fill: 'backwards' });
    });
  }

  /* ---------- Home background: glass fibres carrying traffic to the portrait ---------- */
  // Two layers share one 3D space. WebGL draws the fibres. A 2D canvas draws the packets, the shield and the cursor.
  // Clean packets pass the shield. Hostile ones stop at it, or at the visitor's cursor.
  const net = $('#net');
  const ctx = net.getContext('2d');
  const tallyText = $('#tally-t');
  const motionBtns = all('.motion');
  const touch = matchMedia('(hover: none)').matches;
  const N = { w: 0, h: 0, routes: [], packets: [], bursts: [], hits: [], cx: 0, cy: 0, r: 0, quiet: [], spin: 0, time: 4, rx: 0, ry: 0, grow: still.matches ? 1 : 0 };
  const mouse = { x: -999, y: -999, r: touch ? 70 : 66, on: false };
  const DEPTH = 1000;
  let blocked = 0;
  let moving = !still.matches;
  let loop = 0;
  let last = 0;
  let spawnIn = 0;
  const inks = () => (isDark()
    ? { good: ['#5ff0ea', '#ffe04a', '#8ea9ff'], bad: '#ff5fae', ring: '#8ff5f0', line: '#1a4651' }
    : { good: ['#0b8f8a', '#c98a00', '#3f68f0'], bad: '#d4278f', ring: '#0b8f8a', line: '#c3d9de' });
  const JACKETS = [[.42, .95, .93], [.42, .95, .93], [.62, .9, 1], [.35, .75, .95], [1, .85, .12], [.42, .55, 1], [.24, .86, .55], [1, .55, .24], [.94, .27, .62]];

  // One space for the whole site. "shape" 0 is the bundle around the portrait, 1 is the inside of a fibre tunnel.
  const SPACE = `
    uniform vec2 size; uniform vec2 mid; uniform vec2 rot; uniform float time; uniform float travel; uniform float tube;
    vec2 bend(float z) {
      return (vec2(sin((z + travel) * 0.00055), cos((z + travel) * 0.00043)) - vec2(sin(travel * 0.00055), cos(travel * 0.00043))) * 0.62 * tube;
    }
    vec3 look(vec3 p) {
      float s = sin(rot.x), q = cos(rot.x);
      p = vec3(p.x*q + p.z*s, p.y, p.z*q - p.x*s);
      s = sin(rot.y); q = cos(rot.y);
      p = vec3(p.x, p.y*q + p.z*s, p.z*q - p.y*s);
      float f = ${DEPTH}.0 / max(90.0, ${DEPTH}.0 + p.z);
      return vec3(mid + p.xy * f, f);
    }
    vec4 clip(vec2 p) { return vec4(p.x / size.x * 2.0 - 1.0, 1.0 - p.y / size.y * 2.0, 0.0, 1.0); }`;
  // Light stays low behind text.
  const VEIL = `
    precision highp float;
    uniform vec4 veil; uniform float hush; uniform vec2 pix; uniform float dark;
    float clear() { vec2 p = gl_FragCoord.xy / pix; p.y = 1.0 - p.y; return mix(hush, 1.0, smoothstep(veil.z, veil.w, dot(p, veil.xy))); }
    vec4 lit(vec3 col, float a) { if (dark < 0.5) { col *= 0.6; a = min(a * 0.9, 1.0); } return vec4(col * a, a * (1.0 - dark)); }`;
  const VERT = `
    attribute vec2 a; attribute vec3 p0; attribute vec3 p1; attribute vec3 p2; attribute vec3 p3; attribute vec4 c;
    uniform float wide; uniform float shape;
    varying float t; varying float side; varying float near; varying vec4 tone;
    ${SPACE}
    vec3 curve(float k) {
      float j = 1.0 - k;
      vec3 p = j*j*j*p0 + 3.0*j*j*k*p1 + 3.0*j*k*k*p2 + k*k*k*p3;
      float loose = sin(k * 3.1416);
      p.y += sin(time * 0.5 + c.a * 40.0 + k * 3.0) * 11.0 * loose;
      p.z += cos(time * 0.4 + c.a * 70.0 + k * 2.0) * 22.0 * loose;
      if (shape <= 0.0) return p;
      float z = 7400.0 * pow(clamp(j, 0.0, 1.0), 2.3) - 860.0;
      float th = fract(c.a * 91.7) * 6.2832 + z * 0.00011;
      float r = tube * (1.12 + 1.5 * fract(c.a * 37.3)) * (1.0 + 0.1 * sin((z + travel) * 0.0021 + c.a * 60.0));
      vec3 q = vec3(vec2(cos(th), sin(th)) * r + bend(z), z);
      return mix(p, q, shape);
    }
    void main() {
      vec3 here = look(curve(a.x));
      vec2 way = look(curve(a.x + 0.012)).xy - look(curve(a.x - 0.012)).xy;
      vec2 n = normalize(vec2(-way.y, way.x) + 0.0001);
      t = a.x; side = a.y; near = min(here.z, 1.7); tone = c;
      gl_Position = clip(here.xy + n * a.y * wide * min(here.z, 2.2));
    }`;
  const FRAG = `
    ${VEIL}
    varying float t; varying float side; varying float near; varying vec4 tone;
    uniform float flow; uniform float grow; uniform float power; uniform float warp; uniform vec4 tint; uniform float shape;
    void main() {
      float d = abs(side);
      float core = smoothstep(0.34, 0.05, d);
      float glow = exp(-d * d * 7.0) - 0.001;
      float run = fract(t * 0.9 - flow * (0.05 + tone.a * 0.07) + tone.a * 17.0);
      float pulse = pow(run, mix(14.0, 2.2, warp)) * smoothstep(1.0, 0.985, run);
      float shown = smoothstep(0.0, 0.08, grow * 1.1 - t);
      float depth = clamp(near * near * 0.8, mix(0.12, 0.05, shape), 1.25);
      float a = (core * (0.17 + 0.07 * t) + glow * 0.05 + (core * 0.62 + glow * 0.34) * pulse) * depth * shown * smoothstep(0.0, 0.05, t) * (1.0 - shape * smoothstep(0.93, 1.0, t)) * power * clear();
      vec3 col = mix(mix(tone.rgb, tint.rgb, tint.a), vec3(1.0), dark * pulse * core * 0.7);
      gl_FragColor = lit(col, a);
    }`;
  // The five layers: each one has its own pattern.
  const GATEV = `
    attribute vec2 a; uniform vec3 spot; uniform float rad; varying vec2 q; ${SPACE}
    void main() { q = a * 1.12; vec3 h = look(vec3(spot.xy + bend(spot.z) + q * rad, spot.z)); gl_Position = clip(h.xy); }`;
  const GATEF = `
    ${VEIL}
    varying vec2 q; uniform float kind; uniform float alpha; uniform float edge; uniform float clock; uniform float hot;
    float line(float d, float w) { return smoothstep(w + edge, w * 0.4, abs(d)); }
    float dice(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float seg(vec2 p, vec2 a, vec2 b) { vec2 v = b - a; return length(p - a - v * clamp(dot(p - a, v) / dot(v, v), 0.0, 1.0)); }
    void main() {
      float r = length(q), th = atan(q.y, q.x), f = 0.0;
      float rim = line(r - 1.0, 0.009) + exp(-abs(r - 1.0) * 24.0) * 0.32;
      float tick = line(r - 0.94, 0.02) * step(0.82, fract(th * 11.459 + clock * 0.4)) * 0.6;
      float in1 = smoothstep(0.9, 0.88, r);
      if (kind < 0.5) f = line(fract(r * 5.0 + clock * 0.3) - 0.5, 0.05) * (0.25 + r * 0.6);
      else if (kind < 1.5) {
        vec2 g = q * vec2(3.4, 6.2); g.x += 0.5 * mod(floor(g.y), 2.0);
        vec2 id = floor(g), e = abs(fract(g) - 0.5);
        float open = step(dice(id), 0.14);
        float brick = smoothstep(0.47, 0.44, e.x) * smoothstep(0.43, 0.38, e.y);
        float rimb = brick - smoothstep(0.44, 0.41, e.x) * smoothstep(0.37, 0.32, e.y);
        f = mix(brick * (0.13 + 0.12 * dice(id + floor(clock * 0.7))) + rimb * 0.35, rimb * 0.9, open);
      } else if (kind < 2.5) {
        vec2 g = fract(q * 9.0) - 0.5;
        float sw = fract(th / 6.2832 - clock * 0.14);
        f = smoothstep(0.17, 0.08, length(g)) * (0.22 + pow(sw, 5.0)) + pow(sw, 9.0) * 0.16 + line(r - 0.45, 0.006) * 0.4;
      } else if (kind < 3.5) {
        float row = floor(q.y * 8.0), col = q.x * 6.0 + dice(vec2(row, 3.0)) * 9.0;
        float word = step(dice(vec2(floor(col), row)), 0.72) * smoothstep(0.46, 0.4, abs(fract(col) - 0.5)) * smoothstep(0.2, 0.14, abs(fract(q.y * 8.0) - 0.5));
        float scan = fract(clock * 0.16) * 2.4 - 1.2;
        f = word * (0.26 + 0.9 * exp(-abs(q.y - scan) * 7.0)) + line(q.y - scan, 0.006) * 0.9;
      } else {
        f = line(length(q) - 0.14, 0.012);
        for (int i = 0; i < 3; i++) {
          float y = float(i) * 0.5 - 0.5; vec2 e = vec2(0.52, y), m = vec2(0.26, y);
          float d = min(seg(q, vec2(0.14, 0.0), m), seg(q, m, e - vec2(0.12, 0.0)));
          f += smoothstep(0.012 + edge, 0.004, d) * 0.8 + line(max(abs(q.x - e.x), abs(q.y - y)) - 0.12, 0.01);
          f += smoothstep(0.05, 0.0, length(q - mix(vec2(0.14, 0.0), e, fract(clock * 0.5 + float(i) * 0.33))));
        }
        f += smoothstep(0.012 + edge, 0.004, seg(q, vec2(-0.88, 0.0), vec2(-0.14, 0.0))) * 0.8;
      }
      float glass = in1 * 0.045;
      vec3 col = mix(vec3(0.45, 0.96, 0.94), vec3(1.0, 0.37, 0.68), hot * in1 * 0.12);
      gl_FragColor = lit(col, (rim + tick + f * in1 * 0.8 + glass) * alpha * clear());
    }`;
  // Traffic in the tunnel. A hostile packet ends at the layer that catches it, so every layer leaves fewer of them.
  const BITV = `
    attribute vec4 s; uniform float cam; uniform float gap; uniform float alpha; uniform float dens; varying float evil; varying float sight; varying float burst; ${SPACE}
    void main() {
      evil = step(s.w, 3.5);
      float from = -3600.0, end = evil > 0.5 ? s.w * gap + 700.0 : 5.0 * gap + 4200.0;
      float k = fract(s.x + time * (620.0 + 420.0 * fract(s.x * 31.0)) / (end - from));
      float z = mix(from, end, k) - cam;
      burst = evil * smoothstep(0.988, 1.0, k);
      vec3 h = look(vec3(vec2(cos(s.y), sin(s.y)) * s.z * tube + bend(z), z));
      sight = alpha * smoothstep(6200.0, 2400.0, z) * smoothstep(-820.0, -420.0, z) * (1.0 - smoothstep(0.996, 1.0, k) * evil);
      gl_Position = clip(h.xy);
      gl_PointSize = clamp(30.0 * h.z * (1.0 + burst * 2.4), 3.0, 70.0) * dens;
      if (sight <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    }`;
  const BITF = `
    ${VEIL}
    varying float evil; varying float sight; varying float burst;
    void main() {
      vec2 p = gl_PointCoord - 0.5;
      float d = evil > 0.5 ? (abs(p.x) + abs(p.y)) * 0.86 : length(p);
      float a = (smoothstep(0.16, 0.1, d) + exp(-d * d * 26.0) * 0.42 - 0.001) * smoothstep(0.5, 0.38, length(p));
      vec3 col = evil > 0.5 ? vec3(1.0, 0.37, 0.68) : mix(vec3(0.5, 1.0, 0.97), vec3(1.0), smoothstep(0.1, 0.0, d) * dark);
      gl_FragColor = lit(col, a * sight * clear());
    }`;
  const glc = $('#gl');
  const gl = glc.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  const GL = { load: 1, slow: 0, sharp: 1 };
  function glMake(vs, fs) {
    const part = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, part(gl.VERTEX_SHADER, vs));
    gl.attachShader(pr, part(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(pr, i).name; u[n] = gl.getUniformLocation(pr, n); }
    return { pr, u, at: (n) => gl.getAttribLocation(pr, n) };
  }
  function glBind(prog, buf, list, stride) {
    gl.useProgram(prog.pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    let off = 0;
    list.forEach(([k, n]) => { const l = prog.at(k); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride, off); } off += n * 4; });
  }
  function glInit() {
    GL.fibre = glMake(VERT, FRAG); GL.gate = glMake(GATEV, GATEF); GL.bit = glMake(BITV, BITF);
    GL.ok = !!(GL.fibre && GL.gate && GL.bit);
    if (!GL.ok) return;
    GL.vb = gl.createBuffer(); GL.ib = gl.createBuffer(); GL.qb = gl.createBuffer(); GL.pb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, GL.qb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const roll = dice(77);
    const bits = [];
    for (let i = 0; i < 330; i++) bits.push(roll(0, 1), roll(0, 6.283), 0.1 + 0.72 * Math.sqrt(roll(0, 1)), i < 200 ? i % 4 : 9);
    gl.bindBuffer(gl.ARRAY_BUFFER, GL.pb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(bits), gl.STATIC_DRAW);
    gl.enable(gl.BLEND);
  }
  if (gl) {
    glInit();
    glc.addEventListener('webglcontextlost', (e) => { e.preventDefault(); GL.ok = false; });
    glc.addEventListener('webglcontextrestored', () => { glInit(); buildNet(); });
  }
  function glFill(fibres) {
    if (!GL.ok) return;
    const S = 44;
    const v = new Float32Array(fibres.length * (S + 1) * 2 * 18);
    const ix = new Uint16Array(fibres.length * S * 6);
    let o = 0, q = 0;
    fibres.forEach((f, n) => {
      for (let i = 0; i <= S; i++) for (const s of [-1, 1]) { v.set([i / S, s, ...f.b.flat(), ...f.c, f.seed], o); o += 18; }
      for (let i = 0; i < S; i++) { const b = (n * (S + 1) + i) * 2; ix.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], q); q += 6; }
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, GL.vb);
    gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, GL.ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    GL.n = ix.length;
  }
  // Where the camera is: the portrait, the journey below it, or inside a section.
  const GAP = 2600;
  const LIGHT = { projects: [1, .85, .12], experience: [.42, .55, 1], education: [.24, .86, .55], vendors: [1, .55, .24], tools: [.73, .88, .29], certificates: [.94, .27, .62], contact: [1, .66, .79], lab: [.21, .8, .78] };
  const cam = { nav: 0, flow: 4, warp: 0, dir: 1, rest: 0, tint: [.21, .8, .78], w: 1, h: 1, hops: null };
  const path = $('#path');
  const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const mix = (a, b, k) => a + (b - a) * k;
  function aim() {
    const y = shown ? 0 : scrollY;
    const wide = cam.w > 900;
    const away = cam.hops ? smooth(0.04, 0.9, (y - (cam.hops.top - cam.h)) / cam.h) : 0;
    const go = smooth(0, 1, cam.nav);
    const s = { shape: Math.max(away, go), away, go };
    s.p = cam.hops ? (y + cam.h * (wide ? 0.5 : 0.62) - cam.hops.first) / cam.hops.step : -9;
    s.mid = [mix(mix(N.cx, cam.w * (wide ? 0.7 : 0.5), away), cam.w * (wide ? 0.82 : 0.75), go), mix(mix(N.top + N.cy - y, cam.h * (wide ? 0.5 : 0.31), away), cam.h * 0.16, go)];
    s.size = wide ? Math.min(cam.w * 0.215, cam.h * 0.37) / 0.588 : Math.min(cam.w * 0.4, cam.h * 0.25) / 0.588;
    const low = 0.14 + 0.5 * (1 - Math.abs(2 * away - 1));
    s.hush = mix(low, 1, go);
    s.veil = wide ? [1, 0, 0.4, 0.62] : away > 0.5 ? [0, -1, -0.66, -0.5] : [0, 1, (N.top + N.cy - N.r * 1.5 - y) / cam.h, (N.top + N.cy - N.r * 0.8 - y) / cam.h];
    s.power = mix(mix(1, 2.6, away), 0.3, go) + cam.warp * 1.1;
    return s;
  }
  function glPaint() {
    if (!GL.ok || !GL.n) return;
    const dark = isDark() ? 1 : 0;
    const s = aim();
    net.style.opacity = Math.max(0, 1 - s.away * 5);
    gl.viewport(0, 0, glc.width, glc.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendFunc(gl.ONE, dark ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    const travel = cam.flow * 420 + s.p * GAP;
    const common = (u) => {
      gl.uniform2f(u.size, cam.w, cam.h);
      gl.uniform2f(u.mid, s.mid[0], s.mid[1]);
      gl.uniform2f(u.rot, N.rx * (1 - s.shape * 0.7), N.ry * (1 - s.shape * 0.7));
      gl.uniform1f(u.time, N.time);
      gl.uniform1f(u.travel, travel);
      gl.uniform1f(u.tube, s.size);
      gl.uniform4f(u.veil, ...s.veil);
      gl.uniform1f(u.hush, s.hush);
      gl.uniform2f(u.pix, glc.width, glc.height);
      gl.uniform1f(u.dark, dark);
    };
    glBind(GL.fibre, GL.vb, [['a', 2], ['p0', 3], ['p1', 3], ['p2', 3], ['p3', 3], ['c', 4]], 72);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, GL.ib);
    let u = GL.fibre.u;
    common(u);
    gl.uniform1f(u.wide, 6.5);
    gl.uniform1f(u.shape, s.shape);
    gl.uniform1f(u.flow, cam.flow + s.p * 2.2 * s.away);
    gl.uniform1f(u.grow, N.grow);
    gl.uniform1f(u.power, s.power);
    gl.uniform1f(u.warp, Math.min(1, cam.warp));
    gl.uniform4f(u.tint, ...cam.tint, s.go * 0.8);
    gl.drawElements(gl.TRIANGLES, Math.floor(GL.n * GL.load / 6) * 6, gl.UNSIGNED_SHORT, 0);
    const there = smooth(0.35, 0.95, s.away) * (1 - s.go);
    if (there <= 0 || still.matches) return;
    glBind(GL.gate, GL.qb, [['a', 2]], 8);
    u = GL.gate.u;
    common(u);
    gl.uniform1f(u.clock, N.time);
    for (let i = 4; i >= 0; i--) {
      const z = (i - s.p) * GAP + 700;
      if (z < -700 || z > 7000) continue;
      const f = DEPTH / (DEPTH + z);
      gl.uniform3f(u.spot, 0, 0, z);
      gl.uniform1f(u.rad, s.size);
      gl.uniform1f(u.kind, i);
      gl.uniform1f(u.hot, i < 4 ? 0.5 + 0.5 * Math.sin(N.time * 2.4 + i) : 0);
      gl.uniform1f(u.edge, 1.4 / Math.max(30, s.size * f));
      gl.uniform1f(u.alpha, there * smooth(-650, 100, z) * smooth(7000, 3600, z) * mix(0.42, 1, smooth(2600, 900, z)));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    glBind(GL.bit, GL.pb, [['s', 4]], 16);
    u = GL.bit.u;
    common(u);
    gl.uniform1f(u.cam, s.p * GAP);
    gl.uniform1f(u.gap, GAP);
    gl.uniform1f(u.alpha, there);
    gl.uniform1f(u.dens, glc.width / cam.w);
    gl.drawArrays(gl.POINTS, 0, 330);
  }
  // Fixed seed: the same bundle every visit.
  function dice(seed) { let s = seed; return (a, b) => { s = (s * 16807) % 2147483647; return a + (b - a) * (s / 2147483647); }; }
  function fibre(roll, narrow) {
    const ring = N.r + 16;
    const th = roll(0, Math.PI * 2);
    const end = [Math.cos(th) * ring * roll(1, 1.05), Math.sin(th) * ring * roll(1, 1.05), roll(-30, 30)];
    const z = roll(-260, 620);
    const f = (DEPTH + z) / DEPTH;
    const pick = roll(0, 1);
    let from;
    if (narrow ? pick < 0.5 : pick < 0.08) from = [roll(-N.cx, N.w - N.cx) * f, (-N.cy - 90) * f, z];
    else if (pick < (narrow ? 0.75 : 0.66)) from = [(-N.cx - 130) * f, (roll(-0.05, 1.05) * N.h - N.cy) * f, z];
    else from = [(N.w - N.cx + 130) * f, (roll(-0.05, 1.05) * N.h - N.cy) * f, z];
    // Arrive along the ring, like thread winding onto a spool.
    let tan = [-Math.sin(th), Math.cos(th)];
    if (tan[0] * (from[0] - end[0]) + tan[1] * (from[1] - end[1]) < 0) tan = tan.map((x) => -x);
    const reach = Math.min(ring * roll(0.7, 1.7), Math.hypot(from[0] - end[0], from[1] - end[1]) * 0.45);
    const p2 = [end[0] * 1.12 + tan[0] * reach, end[1] * 1.12 + tan[1] * reach, roll(-120, 120)];
    const p1 = [from[0] * 0.45, from[1] * 0.7 + roll(-60, 60), z * 0.6];
    return { b: [from, p1, p2, end], c: JACKETS[Math.floor(roll(0, JACKETS.length - 0.001))], seed: roll(0, 1) };
  }
  const look3 = (p) => {
    let s = Math.sin(N.rx), q = Math.cos(N.rx);
    let [x, y, z] = [p[0] * q + p[2] * s, p[1], p[2] * q - p[0] * s];
    s = Math.sin(N.ry); q = Math.cos(N.ry);
    [y, z] = [y * q + z * s, z * q - y * s];
    const f = DEPTH / Math.max(120, DEPTH + z);
    return [N.cx + x * f, N.cy + y * f, f];
  };
  const pointAt = (r, d) => {
    const k = Math.max(0, Math.min(1, d / r.len)), j = 1 - k;
    const [a, b, c, e] = r.b;
    const p = [0, 1, 2].map((i) => j * j * j * a[i] + 3 * j * j * k * b[i] + 3 * j * k * k * c[i] + k * k * k * e[i]);
    const loose = Math.sin(k * 3.1416);
    p[1] += Math.sin(N.time * 0.5 + r.seed * 40 + k * 3) * 11 * loose;
    p[2] += Math.cos(N.time * 0.4 + r.seed * 70 + k * 2) * 22 * loose;
    return look3(p);
  };
  function sizeWorld() {
    cam.w = glc.clientWidth || innerWidth; cam.h = glc.clientHeight || innerHeight;
    const sharp = Math.min(devicePixelRatio || 1, 1.6) * GL.sharp;
    const w = Math.round(cam.w * sharp), h = Math.round(cam.h * sharp);
    if (glc.width !== w || glc.height !== h) { glc.width = w; glc.height = h; }
    const hops = all('.hop', path).map((n) => n.getBoundingClientRect());
    if (hops[0] && hops[0].height) cam.hops = { top: path.getBoundingClientRect().top + scrollY, first: hops[0].top + hops[0].height / 2 + scrollY, step: (hops[4].top - hops[0].top) / 4 };
  }
  function buildNet() {
    const H = home.getBoundingClientRect();
    if (!H.width) return;
    const P = $('.who').getBoundingClientRect();
    const floor = $('.panel').getBoundingClientRect().top - H.top;
    const narrow = innerWidth <= 900;
    const dpr = Math.min(2, devicePixelRatio || 1);
    N.w = H.width; N.h = floor;
    net.style.height = floor + 'px';
    N.top = H.top + scrollY;
    net.width = Math.round(N.w * dpr); net.height = Math.round(floor * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sizeWorld();
    N.cx = P.left + P.width / 2 - H.left; N.cy = P.top + P.height / 2 - H.top; N.r = P.width / 2;
    N.packets = []; N.bursts = [];
    const roll = dice(20261);
    const bundle = Array.from({ length: narrow ? 100 : 190 }, () => fibre(roll, narrow));
    glFill(bundle);
    N.routes = bundle.filter((f, i) => i % (narrow ? 7 : 7) === 0).map((f) => {
      const r = { ...f, len: 1 };
      let len = 0, prev = look3(f.b[0]);
      for (let i = 1; i <= 24; i++) { const p = pointAt(r, i / 24); len += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p; }
      r.len = len;
      return r;
    });
    // Packets dim while they cross the words.
    N.quiet = all('.hello > *').map((n) => {
      const g = document.createRange();
      g.selectNodeContents(n);
      const b = g.getBoundingClientRect();
      return [b.left - H.left - 10, b.top - H.top - 6, b.right - H.left + 10, b.bottom - H.top + 6];
    });
    for (let i = 0; i < N.routes.length; i++) if (i % 2) spawn(Math.random() * 0.85);
    paint();
  }
  function spawn(at) {
    if (!N.routes.length) return;
    const r = N.routes[Math.floor(Math.random() * N.routes.length)];
    N.packets.push({ r, d: (at || 0) * r.len, v: 70 + Math.random() * 90, bad: Math.random() < 0.36, c: Math.floor(Math.random() * 3) });
  }
  function tally() {
    tallyText.textContent = blocked ? 'Threats you blocked: ' + blocked
      : touch ? 'Tap pink traffic to block it' : 'Block the pink traffic with your cursor';
  }
  function stopPacket(p, x, y, mine) {
    p.dead = true;
    N.bursts.push({ x, y, t: 0, mine });
    if (mine) { blocked++; tally(); } else N.hits.push({ a: Math.atan2(y - N.cy, x - N.cx), t: 0 });
  }
  function step(dt) {
    N.spin += dt * 0.12;
    spawnIn -= dt;
    if (spawnIn <= 0 && N.packets.length < N.routes.length * 1.3) { spawn(0); spawnIn = 0.22; }
    N.packets.forEach((p) => {
      p.d += p.v * dt;
      const [x, y] = pointAt(p.r, p.d);
      if (p.bad && mouse.on && Math.hypot(x - mouse.x, y - mouse.y) < mouse.r) stopPacket(p, x, y, true);
      else if (p.d >= p.r.len) { if (p.bad) stopPacket(p, x, y, false); else p.dead = true; }
    });
    N.packets = N.packets.filter((p) => !p.dead);
    [N.bursts, N.hits].forEach((l) => l.forEach((b) => { b.t += dt * 1.7; }));
    N.bursts = N.bursts.filter((b) => b.t < 1);
    N.hits = N.hits.filter((b) => b.t < 1);
  }
  const glowOf = {};
  function glow(col) {
    if (glowOf[col]) return glowOf[col];
    const c = el('canvas', { width: 64, height: 64 });
    const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, col); r.addColorStop(0.22, col + 'aa'); r.addColorStop(0.5, col + '30'); r.addColorStop(1, col + '00');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    glowOf[col] = c;
    return c;
  }
  function paint() {
    glPaint();
    if (shown || scrollY > N.top + N.h) return;
    const K = inks();
    const dark = isDark();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, N.w, N.h);
    if (!GL.ok) { // No WebGL: plain lines.
      ctx.strokeStyle = K.line; ctx.lineWidth = 1.5;
      N.routes.forEach((r) => { ctx.beginPath(); for (let i = 0; i <= 30; i++) { const p = pointAt(r, r.len * i / 30); ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } ctx.stroke(); });
    }
    if (dark) ctx.globalCompositeOperation = 'lighter';
    N.packets.forEach((p) => {
      const col = p.bad ? K.bad : K.good[p.c];
      const img = glow(col);
      const [x, y, f] = pointAt(p.r, p.d);
      const hush = N.quiet.some((q) => x > q[0] && x < q[2] && y > q[1] && y < q[3]) ? 0.28 : 1;
      for (let i = 9; i > 0; i--) {
        const a = pointAt(p.r, Math.max(0, p.d - i * 7));
        const s = (15 - i) * f;
        ctx.globalAlpha = (1 - i / 10) * 0.5 * hush;
        ctx.drawImage(img, a[0] - s / 2, a[1] - s / 2, s, s);
      }
      const s = (p.bad ? 44 : 32) * f;
      ctx.globalAlpha = hush;
      ctx.drawImage(img, x - s / 2, y - s / 2, s, s);
      ctx.fillStyle = dark ? '#fff' : col;
      if (p.bad) { const e = 6.5 * f; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - e); ctx.lineTo(x + e, y); ctx.lineTo(x, y + e); ctx.lineTo(x - e, y); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(x, y, 2.2 * f, 0, 7); ctx.fill(); }
    });
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineCap = 'round';
    // The shield around the portrait: two rings turning against each other.
    ctx.strokeStyle = K.ring;
    ctx.globalAlpha = 0.9 * N.grow; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { const a = N.spin + i * 2.0944; ctx.beginPath(); ctx.arc(N.cx, N.cy, N.r + 11, a, a + 1.5); ctx.stroke(); }
    ctx.globalAlpha = 0.45 * N.grow; ctx.lineWidth = 1;
    for (let i = 0; i < 60; i++) { const a = -N.spin * 0.6 + i * Math.PI / 30, l = i % 5 ? 4 : 9; ctx.beginPath(); ctx.moveTo(N.cx + Math.cos(a) * (N.r + 18), N.cy + Math.sin(a) * (N.r + 18)); ctx.lineTo(N.cx + Math.cos(a) * (N.r + 18 + l), N.cy + Math.sin(a) * (N.r + 18 + l)); ctx.stroke(); }
    N.hits.forEach((b) => {
      ctx.strokeStyle = K.bad;
      [[0.5, 14, 0.25], [0.3, 5, 0.9]].forEach(([w, l, o]) => { ctx.globalAlpha = (1 - b.t) * o; ctx.lineWidth = l; ctx.beginPath(); ctx.arc(N.cx, N.cy, N.r + 11, b.a - w * (0.4 + b.t), b.a + w * (0.4 + b.t)); ctx.stroke(); });
    });
    N.bursts.forEach((b) => {
      const s = 40 + b.t * (b.mine ? 110 : 50);
      ctx.globalAlpha = (1 - b.t) * 0.8; ctx.drawImage(glow(K.bad), b.x - s / 2, b.y - s / 2, s, s);
      ctx.strokeStyle = K.bad; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(b.x, b.y, 6 + b.t * (b.mine ? 38 : 18), 0, 7); ctx.stroke();
      if (b.mine) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3, l = 10 + b.t * 46; ctx.beginPath(); ctx.moveTo(b.x + Math.cos(a) * l, b.y + Math.sin(a) * l); ctx.lineTo(b.x + Math.cos(a) * (l + 7 * (1 - b.t)), b.y + Math.sin(a) * (l + 7 * (1 - b.t))); ctx.stroke(); }
    });
    ctx.globalAlpha = 1;
    if (mouse.on && moving && mouse.y < N.h) {
      ctx.strokeStyle = K.ring; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.85;
      for (let i = 0; i < 3; i++) { const a = -N.spin * 5 + i * 2.094; ctx.beginPath(); ctx.arc(mouse.x, mouse.y, mouse.r - 8, a, a + 1.3); ctx.stroke(); }
      ctx.globalAlpha = 0.16; ctx.drawImage(glow(K.good[0]), mouse.x - 90, mouse.y - 90, 180, 180);
    }
    ctx.globalAlpha = 1;
  }
  function tick(now) {
    loop = 0;
    if (!moving || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    N.time += dt;
    // On a slow device, lower the resolution first, then the number of fibres.
    GL.slow = dt > 0.03 ? GL.slow + 1 : Math.max(0, GL.slow - 1);
    if (GL.slow > 45 && GL.load > 0.4) {
      GL.slow = 0;
      if (GL.sharp > 0.7) { GL.sharp = 0.65; sizeWorld(); } else GL.load *= 0.6;
    }
    N.grow = Math.min(1, N.grow + dt / 1.5);
    const to = shown ? 1 : 0;
    cam.nav = to > cam.nav ? Math.min(to, cam.nav + dt / 0.75) : Math.max(to, cam.nav - dt / 0.75);
    cam.warp *= Math.exp(-dt * 3.1);
    // Inside a section the light coasts to a stop, so nothing moves while people read.
    cam.rest = shown ? Math.max(0, cam.rest - dt / 4) : 1;
    cam.flow += dt * ((shown ? cam.rest : 1) + cam.warp * 11 * cam.dir);
    if (shown) {
      const c = LIGHT[shown] || LIGHT.lab;
      cam.tint = cam.tint.map((v, i) => v + (c[i] - v) * Math.min(1, dt * 7));
      glPaint();
      if (cam.rest > 0 || cam.nav < 1) loop = requestAnimationFrame(tick);
      return;
    }
    // The space turns a little towards the cursor, or drifts by itself on touch screens.
    const aim = mouse.x > -900 && !touch ? [(mouse.x - N.cx) / N.w * 0.34, (mouse.y - N.cy) / N.h * -0.2] : [Math.sin(N.time * 0.22) * 0.13, Math.cos(N.time * 0.17) * 0.07];
    N.rx += (aim[0] - N.rx) * Math.min(1, dt * 2.6);
    N.ry += (aim[1] - N.ry) * Math.min(1, dt * 2.6);
    if (scrollY < N.top + N.h) step(dt);
    paint();
    loop = requestAnimationFrame(tick);
  }
  function wake() { if (!loop && moving) { last = performance.now(); loop = requestAnimationFrame(tick); } }
  home.addEventListener('pointermove', (e) => {
    const H = home.getBoundingClientRect();
    mouse.x = e.clientX - H.left; mouse.y = e.clientY - H.top;
    mouse.on = e.pointerType === 'mouse' || e.buttons > 0;
    if (moving && e.pointerType === 'mouse') {
      const pull = (v, c, s) => Math.max(-1, Math.min(1, (v - c) / s)) * 9 + 'px';
      $('.who').style.setProperty('--px', pull(mouse.x, N.cx, N.w / 2));
      $('.who').style.setProperty('--py', pull(mouse.y, N.cy, N.h / 2));
    }
  });
  home.addEventListener('pointerdown', (e) => {
    const H = home.getBoundingClientRect();
    mouse.x = e.clientX - H.left; mouse.y = e.clientY - H.top; mouse.on = true;
    if (e.pointerType !== 'mouse') setTimeout(() => { mouse.on = false; }, 350);
  });
  home.addEventListener('pointerleave', () => { mouse.on = false; });
  const showMotion = () => {
    motionBtns.forEach((b) => { b.textContent = moving ? 'Pause motion' : 'Play motion'; b.hidden = false; });
    home.classList.toggle('paused', !moving);
  };
  motionBtns.forEach((b) => b.addEventListener('click', () => {
    moving = !moving;
    showMotion();
    if (moving) wake(); else paint();
  }));
  showMotion();
  $('#tally').hidden = false;
  tally();
  document.addEventListener('visibilitychange', wake);
  addEventListener('scroll', () => { if (!moving && !shown) paint(); }, { passive: true });
  addEventListener('resize', () => { sizeWorld(); if (!loop) paint(); });
  $('#follow').addEventListener('click', (e) => {
    e.preventDefault();
    path.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
    path.querySelector('h2').focus({ preventScroll: true });
  });
  // Steps light up as the camera reaches their layer.
  const hopSeen = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('near', e.isIntersecting)), { rootMargin: '-28% 0px -28% 0px' });
  all('.hop', path).forEach((n) => hopSeen.observe(n));
  // Enter or leave a section: a burst of speed through the fibre.
  function fly(dir) {
    cam.dir = dir; cam.rest = 1;
    if (moving && !still.matches) { cam.warp = 1; wake(); return; }
    cam.nav = shown ? 1 : 0;
    if (shown) cam.tint = [...LIGHT[shown]];
    paint();
  }
  // Now and then a pulse runs down one of the menu cables.
  setInterval(() => {
    if (!moving || shown || document.hidden || $('.cable.live')) return;
    const g = Object.values(cableOf)[Math.floor(Math.random() * ports.length)];
    g.classList.add('idle');
    setTimeout(() => g.classList.remove('idle'), 1500);
  }, 2400);
  const netRO = new ResizeObserver(buildNet);
  netRO.observe(home);
  netRO.observe($('.who'));
  netRO.observe(path);
  tb.addEventListener('click', () => paint());
  document.fonts.ready.then(buildNet);

  /* ---------- Views ---------- */
  const views = all('.view');
  const names = views.map((v) => v.id);
  const baseTitle = document.title;
  let origin = null;
  let leaving = false;
  let homeY = 0;
  let toTop = false;
  const exits = new Map();
  // The old screen stays on top for a moment and passes the camera, while the new one comes up behind it.
  function passBy(n, cls, rect, frames, ms, at) {
    if (exits.has(n)) exits.get(n).cancel();
    n.classList.add(cls);
    n.style.top = rect.top + 'px';
    n.style.transformOrigin = at;
    const a = n.animate(frames, { duration: ms, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' });
    exits.set(n, a);
    const end = () => {
      if (exits.get(n) !== a) return;
      exits.delete(n);
      n.classList.remove(cls);
      n.style.top = n.style.transformOrigin = '';
      a.cancel();
    };
    a.finished.then(end, end);
  }
  function clearExit(n, cls) {
    const a = exits.get(n);
    exits.delete(n);
    if (a) a.cancel();
    n.classList.remove(cls);
    n.style.top = n.style.transformOrigin = '';
  }
  function route() {
    const id = location.hash.slice(1);
    const next = names.includes(id) ? id : '';
    if (next === shown) return;
    const first = shown === undefined;
    const fromHome = shown === '';
    const prev = shown ? document.getElementById(shown) : null;
    const calm = first || still.matches;
    const old = prev || home;
    const rect = old.getBoundingClientRect();
    if (fromHome) homeY = scrollY;
    shown = next;
    all('.links a').forEach((a) => (a.hash === '#' + next ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    views.forEach((v) => v.classList.toggle('open', v.id === next));
    const eye = '50% ' + (innerHeight * 0.4 - rect.top) + 'px';
    if (!next) {
      delete document.body.dataset.view;
      document.body.classList.remove('piped');
      document.title = baseTitle;
      clearExit(home, 'under');
      if (prev && !calm) {
        passBy(prev, 'gone', rect, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.9)' }], 300, eye);
        home.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, delay: 200, fill: 'backwards' });
      }
      scrollTo(0, toTop ? 0 : homeY);
      toTop = false;
      layCables();
      if (cam.w) sizeWorld();
      fly(-0.6);
      wake();
      if (!first) $('h1').focus({ preventScroll: true });
      return;
    }
    const v = document.getElementById(next);
    clearExit(v, 'gone');
    document.body.dataset.view = next;
    document.body.classList.toggle('piped', v.classList.contains('piped'));
    document.title = v.querySelector('h2').textContent + ' | Sectio Fatkhul';
    const cur = $('.links [aria-current]');
    const strip = $('.links');
    strip.scrollLeft = cur.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + cur.offsetWidth / 2;
    scrollTo(0, 0);
    if (!first) v.querySelector('h2').focus({ preventScroll: true });
    if (calm) { if (cam.w) fly(1); } else {
      const lag = fromHome ? 400 : 200;
      if (fromHome && origin) passBy(home, 'under', rect, [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'scale(1.25)', offset: 0.4 }, { opacity: 0, transform: 'scale(2)', offset: 0.85 }, { opacity: 0, transform: 'scale(2.2)' }], 480, (origin[0] - rect.left) + 'px ' + (origin[1] - rect.top) + 'px');
      else if (prev) passBy(prev, 'gone', rect, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.16)' }], 260, eye);
      fly(1);
      // Only a shift and a fade here: the cables measure their boxes while this runs.
      v.animate([{ opacity: 0, transform: 'translateY(46px)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: lag, easing: 'cubic-bezier(.15,.7,.2,1)', fill: 'backwards' });
      if (v.classList.contains('piped')) drawIn(v, lag + 60);
    }
    origin = null;
    drawMap();
  }
  ports.forEach((p) => p.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    const j = p.querySelector('.jack').getBoundingClientRect();
    origin = [j.left + j.width / 2, j.top + j.height / 2];
    if (leaving) return;
    leaving = true;
    const g = cableOf[p.hash.slice(1)];
    g.classList.add('live');
    p.classList.add('go');
    setTimeout(() => {
      g.classList.remove('live');
      p.classList.remove('go');
      leaving = false;
      location.hash = p.hash;
    }, still.matches ? 0 : 260);
  }));
  $('.me').addEventListener('click', () => { toTop = true; });
  addEventListener('hashchange', route);

  /* ---------- Pick one, see one ---------- */
  all('[data-tabs]').forEach((box) => {
    const btns = all('[data-for]', box);
    const pick = (b) => btns.forEach((x) => {
      x.setAttribute('aria-pressed', String(x === b));
      document.getElementById(x.dataset.for).hidden = x !== b;
    });
    btns.forEach((b) => b.addEventListener('click', () => { pick(b); if (box.classList.contains('piped')) laySpine(box); }));
    pick(btns.find((b) => 'first' in b.dataset) || btns[0]);
  });

  /* ---------- Projects: search, filter, open ---------- */
  const projects = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];
  const lastYear = (p) => (String(p.year).match(/\d{4}/g) || ['']).pop();
  const PAGE = 12;
  const want = { sector: '', solution: '', q: '', all: false };
  const openRows = new Set();
  const tallyBy = (get) => {
    const m = new Map();
    projects.forEach((p) => [].concat(get(p)).forEach((v) => m.set(v, (m.get(v) || 0) + 1)));
    return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map((x) => x[0]);
  };
  function chips(id, key, name, values) {
    const box = $(id);
    const btn = (v) => el('button', { type: 'button', textContent: v || 'All', 'aria-pressed': String(!v), on: (e) => {
      want[key] = v;
      want.all = false;
      all('button', box).forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
      listProjects();
    } });
    box.append(el('span', { textContent: name }), ...['', ...values].map(btn));
  }
  function listProjects() {
    const q = want.q.toLowerCase().split(/\s+/).filter(Boolean);
    const hit = projects.filter((p) => {
      const text = [p.year, p.title, p.sector, p.type, p.about, p.tech, ...p.solution, ...p.work].join(' ').toLowerCase();
      return (!want.sector || p.sector === want.sector) && (!want.solution || p.solution.includes(want.solution)) && q.every((w) => text.includes(w));
    }).sort((a, b) => lastYear(b).localeCompare(lastYear(a)));
    const show = want.all ? hit : hit.slice(0, PAGE);
    $('#found').textContent = !hit.length ? 'No project matches. Try another word or choose All.'
      : hit.length === projects.length ? projects.length + ' projects' : hit.length + ' of ' + projects.length + ' projects';
    const years = [...new Set(show.map(lastYear))];
    $('#plist').replaceChildren(...years.map((y) => el('section', { cls: 'year' }, svg('svg', { 'aria-hidden': 'true' }), el('h3', { role: 'heading', 'aria-level': '2', textContent: y }),
      el('ul', {}, ...show.filter((p) => lastYear(p) === y).map(projectRow)))));
    yearRO.disconnect();
    all('#plist .year').forEach((n) => { wireYear(n); yearRO.observe(n); });
    const more = $('#more');
    more.hidden = show.length === hit.length;
    more.textContent = 'Show all ' + hit.length + ' projects';
    laySpine($('#projects'));
  }
  // One cable per project, from the year box to its port. Open projects light up.
  function wireYear(sec) {
    const Y = sec.getBoundingClientRect();
    if (!Y.width) return;
    const hubBox = sec.querySelector('h3').getBoundingClientRect();
    const side = innerWidth > 900;
    const x0 = hubBox.left + 20 - Y.left;
    const wires = all('.prow', sec).map((row, i) => {
      const k = row.querySelector('.jack').getBoundingClientRect();
      const y = k.top + k.height / 2 - Y.top;
      const x = k.left + k.width / 2 - Y.left;
      const pts = side && i === 0 ? [[hubBox.right - 4 - Y.left, y], [x, y]] : [[x0, hubBox.bottom - Y.top - 4], [x0, y], [x, y]];
      const d = run(pts, 16);
      return { on: row.getAttribute('aria-expanded') === 'true', d, x, y };
    });
    if (sec.nextElementSibling) wires.push({ d: run([[x0, hubBox.bottom - Y.top - 4], [x0, Y.height + 14]], 0), link: true });
    const g = (w, ...kids) => svg('g', { class: 'wire' + (w.on ? ' on' : '') }, ...kids);
    const plug = (w) => (w.link ? [] : [svg('rect', { x: w.x - 9, y: w.y - 9, width: 20, height: 18, rx: 3 })]);
    sec.querySelector('svg').replaceChildren(
      ...wires.map((w) => g(w, svg('path', { class: 'case', d: w.d }))),
      ...wires.map((w) => g(w, svg('path', { class: 'core', d: w.d }), ...plug(w))),
      ...wires.filter((w) => w.on).map((w) => g(w, svg('path', { class: 'flow', d: w.d }))));
  }
  // The main cable: from under the portrait in the bar, through the header and panel, into the first year.
  // Pages with boxes: one main pipe, with a branch into every box marked data-plug.
  // "left" enters from the side. "top" enters from above, through a shared rail for each row.
  function layPlugs(v) {
    const V = v.getBoundingClientRect();
    const x0 = parseFloat(getComputedStyle(v.querySelector('.body')).paddingLeft) + 20;
    const edge = v.querySelector('.deck').getBoundingClientRect().bottom - V.top;
    const ways = all('[data-plug]', v).filter((b) => b.getClientRects().length).map((b) => {
      const jack = b.querySelector('.jack');
      const k = (jack || b).getBoundingClientRect();
      const above = b.dataset.plug === 'top' && innerWidth > 900;
      const x = (jack ? k.left + k.width / 2 : k.left) - V.left;
      const y = (jack || k.height < 260 ? k.top + k.height / 2 : k.top + 42) - V.top;
      return { x, y, jack, d: run(above ? [[x0, -2], [x0, y - 48], [x, y - 48], [x, y]] : [[x0, -2], [x0, y], [x, y]], above ? 18 : 16) };
    });
    const g = (...kids) => svg('g', { class: 'wire' }, ...kids);
    v.querySelector('.spine').replaceChildren(
      ...ways.map((w) => g(svg('path', { class: 'case', d: w.d }))),
      ...ways.map((w) => g(svg('path', { class: 'core', d: w.d }), svg('rect', { class: 'plug', x: w.x - (w.jack ? 10 : 7), y: w.y - 9, width: w.jack ? 20 : 14, height: 18, rx: 3 }))),
      ...ways.map((w) => g(svg('path', { class: 'flow', d: w.d }))),
      g(svg('rect', { class: 'collar', x: x0 - 13, y: edge - 9, width: 26, height: 12, rx: 3 })));
    if (v.id === 'vendors') drawMap();
  }
  function laySpine(v) {
    const V = v.getBoundingClientRect();
    if (!V.width) return;
    if (v.id === 'experience' && innerWidth > 900) { layStairs(); return; }
    if (v.querySelector('[data-plug]')) { layPlugs(v); return; }
    const spine = v.querySelector('.spine');
    const end = (v.querySelector('.year h3') || v.querySelector('.found')).getBoundingClientRect();
    const x = v.querySelector('.body').getBoundingClientRect().left - V.left + parseFloat(getComputedStyle(v.querySelector('.body')).paddingLeft) + 20;
    const edge = v.querySelector('.deck').getBoundingClientRect().bottom - V.top;
    const d = run([[x, -2], [x, end.top - V.top + 4]], 0);
    spine.replaceChildren(svg('g', { class: 'wire on' }, svg('path', { class: 'case', d }), svg('path', { class: 'core', d }), svg('path', { class: 'flow', d }),
      svg('rect', { class: 'collar', x: x - 13, y: edge - 9, width: 26, height: 12, rx: 3 })));
  }
  const grow = (paths, duration, delay) => paths.forEach((n) => {
    const len = n.getTotalLength();
    n.animate([{ strokeDasharray: len + ' ' + len, strokeDashoffset: len }, { strokeDasharray: len + ' ' + len, strokeDashoffset: 0 }], { duration, delay, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'backwards' });
  });
  // A short signal runs along the cable, then it rests.
  const signal = (nodes, delay) => {
    if (still.matches || !moving) return;
    nodes.forEach((n) => n.animate([{ opacity: 0, strokeDashoffset: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.75 }, { opacity: 0, strokeDashoffset: -190 }], { duration: 2200, delay, easing: 'linear' }));
  };
  const pop = (nodes, delay) => nodes.forEach((n) => n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay, fill: 'backwards' }));
  // On arrival the cable keeps running: down the page, then out to each port in turn.
  function drawIn(v, wait) {
    const spine = v.querySelector('.spine');
    laySpine(v);
    if (v.id === 'experience' && innerWidth > 900) {
      // The pipe runs from the first job to today, with the portrait riding along.
      grow(all('.case,.core', spine), 1250, wait);
      steps.forEach((s, i) => pop([s.b, all('.plug', spine)[i]], wait + 330 + i * 160));
      climb.now = 0;
      rider.style.transform = 'translate(-200px,-200px)';
      setTimeout(() => { if (climb.path) ride(climb.at[climb.i]); }, wait + 260);
      return;
    }
    if (v.querySelector('[data-plug]')) {
      const slow = (i) => 620 + Math.min(i, 9) * 55;
      ['.case', '.core'].forEach((q) => all(q, spine).forEach((p, i) => grow([p], slow(i), wait)));
      all('.plug', spine).forEach((p, i) => pop([p], wait + slow(i) - 60));
      signal(all('.flow', spine).slice(-1), wait + 900);
      if (v.id === 'vendors') wires.forEach((w) => grow(all('.core', w.g), 420, wait + 600 + w.ji * 50));
      return;
    }
    all('.year', v).forEach(wireYear);
    grow(all('.case,.core', spine), 420, wait);
    signal(all('.flow', spine), wait + 420);
    all('.year', v).forEach((sec, s) => {
      const t = wait + 360 + s * 200;
      const n = all('.prow', sec).length;
      ['.case', '.core'].forEach((q) => all(q, sec).forEach((p, i) => grow([p], 300 + Math.min(i, 8) * 45, t)));
      all('rect', sec).slice(0, n).forEach((p, i) => pop([p], t + 280 + Math.min(i, 8) * 45));
      signal(all('.flow', sec), t + 500);
    });
  }
  // One row is open at a time, and the clicked row stays where it is on screen.
  function toggleRow(row, open) {
    const v = row.closest('.view');
    const y = row.getBoundingClientRect().top;
    all('.prow[aria-expanded=true]', v).forEach((o) => {
      o.setAttribute('aria-expanded', 'false');
      o.nextElementSibling.hidden = true;
    });
    row.setAttribute('aria-expanded', String(open));
    row.nextElementSibling.hidden = !open;
    scrollBy(0, row.getBoundingClientRect().top - y);
    all('.year', v).forEach(wireYear);
    if (open) requestAnimationFrame(() => requestAnimationFrame(() => signal(all('.flow', row.closest('.year')), 0)));
  }
  const spineRO = new ResizeObserver((es) => es.forEach((e) => laySpine(e.target)));
  all('.piped').forEach((v) => spineRO.observe(v));
  const yearRO = new ResizeObserver((es) => es.forEach((e) => wireYear(e.target)));
  const jobRO = new ResizeObserver((es) => es.forEach((e) => wireYear(e.target)));
  function projectRow(p) {
    const id = 'prj-' + projects.indexOf(p);
    const part = (h, ...body) => el('div', {}, el('h4', { role: 'heading', 'aria-level': '3', textContent: h }), ...body);
    const facts = [part('About', el('p', { textContent: p.about })),
      part('My work', el('ul', { cls: 'dash' }, ...p.work.map((w) => el('li', { textContent: w })))),
      part('Solution', el('p', { textContent: p.solution.join(', ') }),
        ...(p.tech ? [el('h4', { role: 'heading', 'aria-level': '3', textContent: 'Technology' }), el('p', { textContent: p.tech })] : []),
        ...(String(p.year).length > 4 ? [el('h4', { role: 'heading', 'aria-level': '3', textContent: 'Period' }), el('p', { textContent: p.year })] : []))];
    const pane = el('div', { cls: 'pmore', id, hidden: !openRows.has(p) }, ...facts);
    const row = el('button', { type: 'button', cls: 'prow', 'aria-expanded': String(openRows.has(p)), 'aria-controls': id, on: () => {
      const open = !openRows.has(p);
      openRows.clear();
      if (open) openRows.add(p);
      toggleRow(row, open);
    } }, el('i', { cls: 'jack' }), el('b', { textContent: p.title }), el('span', { textContent: p.sector }), el('span', { textContent: p.type }),
    svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d: 'M5 9l7 7 7-7' })));
    return el('li', {}, row, pane);
  }
  chips('#f-sector', 'sector', 'Sector', tallyBy((p) => p.sector));
  chips('#f-solution', 'solution', 'Solution', tallyBy((p) => p.solution));
  $('#q').addEventListener('input', (e) => { want.q = e.target.value; want.all = false; listProjects(); });
  $('#find').addEventListener('submit', (e) => e.preventDefault());
  $('#more').addEventListener('click', () => { want.all = true; listProjects(); });
  $('#find').hidden = false;
  if (projects[0]) openRows.add(projects[0]);
  listProjects();

  /* ---------- Experience: one straight pipe through time ---------- */
  // Wide screens show the timeline. Small screens keep the list. Both read the same rows in index.html.
  const jobRows = all('#experience .prow');
  const exp = $('#experience');
  const stairs = $('#stairs');
  const rider = $('#rider');
  const climb = { path: null, at: [], now: 0, frame: 0 };
  const steps = [...jobRows].reverse().map((row, i) => {
    const [, role, firm, period] = [...row.children].map((x) => x.textContent);
    const b = el('button', { type: 'button', cls: 'step', 'aria-pressed': 'false', on: () => pickJob(i) },
      el('em', { textContent: row.closest('.year').querySelector('h3').textContent }), el('b', { textContent: role }), el('span', { textContent: firm }), el('i', { cls: 'jack' }));
    return { b, row, role, firm, period };
  });
  stairs.append(...steps.map((s) => s.b));
  // The short pipe from the chosen port down to its details.
  function drop(show, animate) {
    const g = exp.querySelector('.drop');
    if (!g) return;
    g.replaceChildren();
    if (!show) return;
    const [x, y] = climb.spots[climb.i];
    const d = `M${x} ${y}V${climb.pane}`;
    g.append(svg('path', { class: 'case', d }), svg('path', { class: 'core', d }), svg('rect', { class: 'collar', x: x - 13, y: climb.pane - 6, width: 26, height: 12, rx: 3 }));
    if (animate) { grow(all('path', g), 220, 0); pop(all('rect', g), 180); }
  }
  function ride(to, quick) {
    cancelAnimationFrame(climb.frame);
    const put = (d) => { climb.now = d; const p = climb.path.getPointAtLength(d); rider.style.transform = `translate(${p.x - climb.dx}px,${p.y - climb.dy}px)`; };
    drop(false);
    if (quick || still.matches || !moving) { put(to); drop(true); return; }
    const from = climb.now;
    const ms = Math.min(1100, 350 + Math.abs(to - from) * 0.7);
    const t0 = performance.now();
    const go = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / ms));
      put(from + (to - from) * (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2));
      if (k < 1) climb.frame = requestAnimationFrame(go); else drop(true, true);
    };
    climb.frame = requestAnimationFrame(go);
  }
  function pickJob(i, quick) {
    climb.i = i;
    const s = steps[i];
    steps.forEach((x) => x.b.setAttribute('aria-pressed', String(x === s)));
    const facts = s.row.nextElementSibling.cloneNode(true);
    facts.removeAttribute('id');
    facts.hidden = false;
    $('#jobpane').replaceChildren(el('h3', { role: 'heading', 'aria-level': '2', textContent: s.role }), el('p', { textContent: s.firm + ', ' + s.period }), facts);
    if (!quick && !still.matches) facts.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
    if (climb.path) ride(climb.at[i], quick);
  }
  function layStairs() {
    const V = exp.getBoundingClientRect();
    const B = exp.querySelector('.body').getBoundingClientRect();
    const x0 = parseFloat(getComputedStyle(exp.querySelector('.body')).paddingLeft) + 20;
    const spots = steps.map((s) => { const k = s.b.querySelector('.jack').getBoundingClientRect(); return [k.left + k.width / 2 - V.left, k.top + k.height / 2 - V.top]; });
    // It runs on past the last port and off the screen, because the current job is still going.
    const pts = [[x0, -2], [x0, spots[0][1]], [V.width, spots[0][1]]];
    climb.spots = spots;
    climb.pane = $('#jobpane').getBoundingClientRect().top - V.top;
    const d = run(pts, 18);
    const edge = exp.querySelector('.deck').getBoundingClientRect().bottom - V.top;
    const path = svg('path', { class: 'core', d });
    exp.querySelector('.spine').replaceChildren(svg('g', { class: 'wire drop' }), svg('g', { class: 'wire on' }, svg('path', { class: 'case', d }), path, svg('path', { class: 'flow', d }),
      svg('rect', { class: 'collar', x: x0 - 13, y: edge - 9, width: 26, height: 12, rx: 3 }),
      ...spots.map((p) => svg('rect', { class: 'plug', x: p[0] - 10, y: p[1] - 9, width: 20, height: 18, rx: 3 }))));
    climb.path = path;
    climb.dx = B.left - V.left; climb.dy = B.top - V.top;
    const len = path.getTotalLength();
    const line = [];
    for (let q = 0; q <= len; q += 3) { const p = path.getPointAtLength(q); line.push([q, p.x, p.y]); }
    climb.at = spots.map((s) => line.reduce((best, p) => { const e = Math.hypot(p[1] - s[0], p[2] - s[1]); return e < best[0] ? [e, p[0]] : best; }, [1e9, 0])[1]);
    ride(climb.at[climb.i], true);
  }
  jobRows.forEach((row, i) => {
    row.setAttribute('aria-expanded', String(i === 0));
    row.nextElementSibling.hidden = i !== 0;
    row.addEventListener('click', () => toggleRow(row, row.getAttribute('aria-expanded') === 'false'));
  });
  [stairs, $('#jobpane'), rider].forEach((n) => { n.hidden = false; });
  pickJob(steps.length - 1, true);
  all('.year', exp).forEach((y) => jobRO.observe(y));

  /* ---------- Education: one pipe, three schools ---------- */
  const schools = all('.school');
  const subjects = all('#subjects button');
  function showSubject(t, run1) {
    subjects.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === t)));
    const flows = all('#education .flow');
    schools.forEach((s, i) => {
      const hits = all('li', s).filter((li) => {
        const hit = !!t && li.dataset.t.split(' ').includes(t);
        li.classList.toggle('hit', hit);
        li.classList.toggle('dim', !!t && !hit);
        return hit;
      });
      s.classList.toggle('lit', !t || hits.length > 0);
      if (run1 && hits.length && flows[i]) signal([flows[i]], 0);
    });
  }
  subjects.forEach((b) => b.addEventListener('click', () => showSubject(b.dataset.t, true)));
  showSubject('', false);

  /* ---------- Vendors: solutions wired to the platforms ---------- */
  // Both lists are ordered to keep the cables from crossing. Only Fortinet and Cisco, which serve the same two solutions, share a crossing.
  const jobs = ['Firewall and VPN', 'Switching and wireless', 'Load balancing', 'Web app firewall', 'CDN', 'Intrusion prevention', 'Endpoint and data', 'DDoS protection'];
  const vendors = [
    ['Check Point', [0], 'Firewalls'],
    ['Palo Alto', [0], 'Firewalls, Panorama and GlobalProtect VPN'],
    ['Fortinet', [0, 1], 'FortiGate, FortiSwitch, FortiAnalyzer and FortiAuthenticator'],
    ['Cisco', [0, 1], 'Security devices, routers and switches'],
    ['Aruba', [1], 'Switches and wireless'],
    ['Ruijie', [1], 'Switches and wireless'],
    ['Netgear', [1], 'Network devices'],
    ['F5', [2, 3], 'BIG-IP load balancing and Advanced WAF'],
    ['Imperva', [3, 4], 'WAF and Incapsula CDN'],
    ['Akamai', [4], 'CDN'],
    ['Trellix', [5], 'Intrusion prevention'],
    ['Trend Micro', [5, 6], 'TippingPoint IPS and endpoint security'],
    ['CrowdStrike', [6], 'Endpoint detection and response'],
    ['Forcepoint', [6], 'Data loss prevention'],
    ['NETSCOUT', [7], 'Arbor DDoS protection']
  ];
  const map = $('#map');
  const mapSvg = map.querySelector('svg');
  const trace = $('#trace');
  const trace0 = [...trace.children].map((n) => n.textContent);
  let sel = null;
  const jb = jobs.map((t, i) => el('button', { type: 'button', 'data-plug': 'left', textContent: t, 'aria-pressed': 'false', on: () => choose('j', i) }));
  const vb = vendors.map((v, i) => el('button', { type: 'button', textContent: v[0], 'aria-pressed': 'false', on: () => choose('v', i) }));
  $('#m-jobs').append(...jb);
  $('#m-vendors').append(...vb);
  const wires = [];
  vendors.forEach((v, vi) => v[1].forEach((ji) => {
    const g = svg('g', {}, svg('path', { class: 'case' }), svg('path', { class: 'core' }), svg('path', { class: 'flow' }), svg('rect', { width: 10, height: 10, rx: 2 }), svg('rect', { width: 10, height: 10, rx: 2 }));
    mapSvg.append(g);
    wires.push({ g, vi, ji });
  }));
  function drawMap() {
    const M = map.getBoundingClientRect();
    if (!M.width) return;
    const spread = (w, key) => {
      const same = wires.filter((x) => x[key] === w[key]);
      return (same.indexOf(w) - (same.length - 1) / 2) * (key === 'ji' ? 12 : 15);
    };
    wires.forEach((w) => {
      const a = jb[w.ji].getBoundingClientRect();
      const b = vb[w.vi].getBoundingClientRect();
      const x1 = a.right - M.left, y1 = a.top + a.height / 2 - M.top + spread(w, 'ji');
      const x2 = b.left - M.left, y2 = b.top + b.height / 2 - M.top + spread(w, 'vi');
      const m = (x2 - x1) / 2;
      all('path', w.g).forEach((p) => p.setAttribute('d', `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`));
      [[x1, y1], [x2, y2]].forEach((p, i) => { const q = all('rect', w.g)[i]; q.setAttribute('x', p[0] - 5); q.setAttribute('y', p[1] - 5); });
    });
  }
  function choose(kind, i) {
    sel = kind && !(sel && sel[0] === kind && sel[1] === i) ? [kind, i] : null;
    const hit = wires.filter((w) => sel && (kind === 'j' ? w.ji === i : w.vi === i));
    map.classList.toggle('sel', !!sel);
    wires.forEach((w) => w.g.classList.toggle('on', hit.includes(w)));
    jb.forEach((b, n) => { b.classList.toggle('on', hit.some((w) => w.ji === n)); b.setAttribute('aria-pressed', String(!!sel && kind === 'j' && n === i)); });
    vb.forEach((b, n) => { b.classList.toggle('on', hit.some((w) => w.vi === n)); b.setAttribute('aria-pressed', String(!!sel && kind === 'v' && n === i)); });
    const text = !sel ? trace0 : kind === 'v' ? [vendors[i][0], vendors[i][2]] : [jobs[i], vendors.filter((v) => v[1].includes(i)).map((v) => v[0]).join(', ')];
    [...trace.children].forEach((n, q) => { n.textContent = text[q]; });
    $('#showall').hidden = !sel;
    // The signal runs down the main pipe, through the solution, to the vendor.
    const feeds = all('#vendors .spine .flow');
    signal([...new Set(hit.map((w) => w.ji))].map((n) => feeds[n]).filter(Boolean), 0);
    signal(hit.map((w) => w.g.querySelector('.flow')), 250);
  }
  $('#showall').addEventListener('click', () => { choose(null); jb[0].focus({ preventScroll: true }); });
  const mapRO = new ResizeObserver(drawMap);
  mapRO.observe(map);

  /* ---------- Tools and certificates: highlight one group ---------- */
  ['#toolset', '#issuers'].forEach((id) => {
    const btns = all(id + ' button');
    const v = $(id).closest('.view');
    const items = all('[data-plug]', v);
    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const t = b.dataset.t;
      items.forEach((n) => n.classList.toggle('dim', !!t && n.dataset.t !== t));
      if (t) signal(all('.spine .flow', v).filter((f, i) => items[i].dataset.t === t), 0);
    }));
  });

  /* ---------- Lab: attack the network ---------- */
  const info = {
    visit: { t: 'Delivered to server A', d: 'A normal request passes every check and reaches the application. Keeping this path fast and open matters as much as blocking the bad ones.' },
    flood: { gate: 1, t: 'Stopped at DDoS protection', d: 'Thousands of half-open connections try to exhaust the network. Traffic scrubbing drops the flood while real visitors keep connecting. I have operated NETSCOUT Arbor for this.' },
    scan: { gate: 2, t: 'Stopped at the firewall', d: 'Someone probes for open services. Only published ports are allowed, so the probe is denied and logged. I work with Palo Alto, Fortinet and Check Point here.' },
    exploit: { gate: 3, t: 'Stopped at the IPS', d: 'The port is allowed, but the payload matches a known vulnerability. An IPS signature blocks it, which buys time until the server is patched. I have run TippingPoint and Trellix.' },
    sqli: { gate: 4, t: 'Stopped at the web app firewall', d: 'It looks like a normal form submission until the WAF reads the field and finds a database command inside. I implement and tune F5 Advanced WAF and Imperva.' },
    failover: { down: 0, t: 'Rerouted to server B', d: 'Server A stops answering its health check, so the load balancer sends visitors to server B instead. I work with F5 BIG-IP for this.' }
  };
  const scene = $('.scene');
  let frame = 0;
  function verdict(key) {
    const s = info[key];
    $('#vt').textContent = s.t;
    $('#vd').textContent = s.d;
    if (s.gate !== undefined) all('.gate[data-g="' + s.gate + '"]').forEach((g) => g.classList.add('hit'));
  }
  function send(key) {
    const s = info[key];
    cancelAnimationFrame(frame);
    all('#send button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === key)));
    all('.gate').forEach((g) => g.classList.remove('hit'));
    all('.server').forEach((n) => n.classList.toggle('down', s.down !== undefined && Number(n.dataset.n) === s.down));
    scene.classList.add('picked');
    all('.strand,.stop').forEach((n) => n.classList.toggle('on', n.dataset.s === key));
    all('.pulse').forEach((p) => { p.style.visibility = 'hidden'; });
    const fig = all('.fig').find((f) => f.getBoundingClientRect().width > 0);
    if (still.matches || !fig) { verdict(key); return; }
    const dot = fig.querySelector('.pulse');
    const track = fig.querySelector('.track[data-s="' + key + '"]');
    const len = track.getTotalLength();
    const ms = Math.min(1900, 500 + len * 1.1);
    const t0 = performance.now();
    dot.style.visibility = 'visible';
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / ms));
      const p = track.getPointAtLength(len * k);
      dot.setAttribute('cx', p.x);
      dot.setAttribute('cy', p.y);
      if (k < 1) { frame = requestAnimationFrame(step); return; }
      dot.style.visibility = 'hidden';
      verdict(key);
    };
    frame = requestAnimationFrame(step);
  }
  $('#send').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) send(b.dataset.s);
  });

  /* ---------- Lab: fix the firewall ---------- */
  // Sources: a known bad address is also an internet address, which is what makes rule order matter.
  const R = {
    temp: { n: 'Temporary allow all', s: 'any', d: 'any', p: 'any', a: 'Allow' },
    web: { n: 'Publish the website', s: 'internet', d: 'web server', p: 'HTTPS', a: 'Allow' },
    last: { n: 'Deny everything else', s: 'any', d: 'any', p: 'any', a: 'Deny' },
    threat: { n: 'Block known bad addresses', s: 'bad addresses', d: 'any', p: 'any', a: 'Deny' },
    admin: { n: 'Admins manage the server', s: 'admin VPN', d: 'web server', p: 'SSH', a: 'Allow' },
    guest: { n: 'Guest Wi-Fi to the internet', s: 'guest Wi-Fi', d: 'internet', p: 'HTTPS', a: 'Allow' }
  };
  const T = [
    { n: 'Customer opens the website', s: ['internet'], d: 'web server', p: 'HTTPS', want: 'Allow' },
    { n: 'Known bad address opens the website', s: ['internet', 'bad addresses'], d: 'web server', p: 'HTTPS', want: 'Deny' },
    { n: 'Stranger tries SSH on the server', s: ['internet'], d: 'web server', p: 'SSH', want: 'Deny' },
    { n: 'Admin connects over VPN with SSH', s: ['admin VPN'], d: 'web server', p: 'SSH', want: 'Allow' },
    { n: 'Guest browses the internet', s: ['guest Wi-Fi'], d: 'internet', p: 'HTTPS', want: 'Allow' },
    { n: 'Guest tries SSH on the server', s: ['guest Wi-Fi'], d: 'web server', p: 'SSH', want: 'Deny' }
  ];
  const start = () => ['temp', 'web', 'last', 'threat', 'admin', 'guest'].map((k) => ({ k, on: true }));
  let rb = start();
  const match = (t) => rb.find((r) => {
    const q = R[r.k];
    return r.on && (q.s === 'any' || t.s.includes(q.s)) && (q.d === 'any' || q.d === t.d) && (q.p === 'any' || q.p === t.p);
  });
  const icon = (d) => svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d }));
  const word = (a) => el('span', { cls: a === 'Allow' ? 'allow' : 'deny', textContent: a });
  function drawRules(focus) {
    $('#rules').replaceChildren(...rb.map((r, i) => {
      const q = R[r.k];
      const move = (d) => () => {
        const [x] = rb.splice(i, 1);
        rb.splice(i + d, 0, x);
        drawRules([r.k, d < 0 ? 'up' : 'dn']);
      };
      const up = el('button', { type: 'button', 'aria-label': 'Move up: ' + q.n, disabled: i === 0, 'data-b': r.k + 'up', on: move(-1) }, icon('M5 15l7-7 7 7'));
      const dn = el('button', { type: 'button', 'aria-label': 'Move down: ' + q.n, disabled: i === rb.length - 1, 'data-b': r.k + 'dn', on: move(1) }, icon('M5 9l7 7 7-7'));
      const sw = el('button', { type: 'button', cls: 'sw', 'data-b': r.k + 'sw', 'aria-label': (r.on ? 'Switch off: ' : 'Switch on: ') + q.n, textContent: r.on ? 'Turn off' : 'Turn on', on: () => { r.on = !r.on; drawRules([r.k, 'sw']); } });
      const line = el('span', {}, 'From ' + q.s + ' to ' + q.d + ', ' + (q.p === 'any' ? 'any service' : q.p) + ': ');
      const act = word(q.a);
      line.append(act);
      return el('li', { cls: r.on ? '' : 'off' }, el('span', { cls: 'num', textContent: i + 1 }), el('div', { cls: 'txt' }, el('b', { textContent: q.n }), line), sw, el('div', { cls: 'mv' }, up, dn));
    }));
    let ok = 0;
    const why = [];
    $('#tests').replaceChildren(...T.map((t) => {
      const m = match(t);
      const got = m ? R[m.k].a : 'Deny';
      const good = got === t.want;
      if (good) ok++; else why.push([t, m]);
      const by = m ? 'by rule ' + (rb.indexOf(m) + 1) : 'because no rule matched';
      return el('li', { cls: good ? 'right' : '' }, icon(good ? 'M4 13l5 5L20 6' : 'M5 5l14 14M19 5L5 19'),
        el('div', {}, el('b', { textContent: t.n }), el('span', { textContent: (got === 'Allow' ? 'Allowed ' : 'Denied ') + by + (good ? '' : '. Should be ' + (t.want === 'Allow' ? 'allowed' : 'denied')) })));
    }));
    $('#score').textContent = ok + ' of ' + T.length + ' connections correct';
    const exposed = rb.find((r) => r.k === 'temp').on;
    $('#r-msg').textContent = ok < T.length
      ? 'Look at which rule is catching “' + why[0][0].n + '”.'
      : exposed
        ? 'All correct, but the temporary rule is still on. It sits below the deny rule, so it never matches today. One careless move would open everything, so switch it off.'
        : 'Solved. Specific blocks come first, then the exact access people need, then a final deny. This is the kind of cleanup a real rulebase needs too.';
    if (focus) {
      const b = $('[data-b="' + focus[0] + focus[1] + '"]');
      const alt = $('[data-b="' + focus[0] + (focus[1] === 'up' ? 'dn' : 'up') + '"]');
      (b.disabled ? alt : b).focus({ preventScroll: true });
    }
  }
  $('#r-reset').addEventListener('click', () => { rb = start(); drawRules(); });
  $('#r-solve').addEventListener('click', () => {
    rb = ['threat', 'web', 'admin', 'guest', 'last', 'temp'].map((k) => ({ k, on: k !== 'temp' }));
    drawRules();
  });
  drawRules();

  /* ---------- Contact ---------- */
  // Assembled here so simple address harvesters do not find it in the HTML.
  const addr = ['sectiofatkhulhaq', 'gmail.com'].join('@');
  const mail = $('#mail');
  mail.textContent = addr;
  mail.href = 'mailto:' + addr;
  const copy = $('#copy');
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(addr);
      copy.textContent = 'Email address copied';
    } catch (e) {
      getSelection().selectAllChildren(mail);
      copy.textContent = 'Address selected, press Ctrl+C';
    }
    setTimeout(() => { copy.textContent = 'Copy email address'; }, 2500);
  });

  /* ---------- Command line ---------- */
  const cli = $('#cli');
  const out = $('#cli-out');
  const inp = $('#cli-in');
  const past = [];
  let at = 0;
  const say = (t, cls) => { out.append(el('p', { cls: cls || '', textContent: t })); out.scrollTop = out.scrollHeight; };
  const texts = (q) => all(q).map((n) => n.textContent.replace(/\s+/g, ' ').trim());
  const go = (id) => { cli.close(); location.hash = id; };
  const cmds = {
    'help': ['List the commands', () => Object.entries(cmds).forEach(([k, v]) => say(k.padEnd(20) + v[0]))],
    'show summary': ['Who I am', () => { say(texts('h1')[0] + '\n' + texts('.role')[0]); say(texts('.sum').join('\n')); }],
    'show projects': ['Project list', () => projects.forEach((p) => say(String(p.year).padEnd(14) + p.title + ' (' + p.sector + ')'))],
    'show experience': ['Job history', () => jobRows.forEach((b) => { const t = [...b.children].map((x) => x.textContent); say(t[1] + '\n  ' + t[2] + ', ' + t[3]); })],
    'show interfaces': ['Sections of this site', () => names.forEach((n, i) => say(('port' + (i + 1)).padEnd(8) + n.padEnd(15) + 'up'))],
    'show education': ['Degrees', () => schools.forEach((s) => say(s.querySelector('.yr').textContent.padEnd(17) + s.querySelector('h3').textContent + '\n' + ' '.repeat(17) + s.querySelector('.deg').textContent))],
    'show tools': ['Management, analysis, scripting', () => all('#tools .shelf').forEach((s) => say(s.querySelector('h3').textContent + '\n  ' + all('b', s).map((b) => b.textContent).join(', ')))],
    'show vendors': ['Vendors and products', () => vendors.forEach((v) => say(v[0].padEnd(14) + v[2]))],
    'show certificates': ['Certificates', () => all('#certificates .cert').forEach((c) => say(c.querySelector('.cy').textContent + '  ' + c.querySelector('b').textContent + ' ' + c.querySelector('h3').textContent))],
    'show contact': ['How to reach me', () => say(addr + '\nlinkedin.com/in/sectiofatkhul')],
    'open <section>': ['Go to a section, for example: open lab', null],
    'attack <type>': ['Run one in the lab: ' + Object.keys(info).slice(1, 5).join(', '), null],
    'theme <dark|light>': ['Change the colours', null],
    'clear': ['Clear the screen', () => out.replaceChildren()],
    'exit': ['Close the command line', () => cli.close()]
  };
  const words = Object.keys(cmds).filter((k) => !k.includes('<')).concat(names.map((n) => 'open ' + n), Object.keys(info).slice(1, 5).map((n) => 'attack ' + n), ['theme dark', 'theme light']);
  function exec(raw) {
    const c = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!c) return;
    say('sectio> ' + raw.trim(), 'in');
    past.push(raw.trim());
    at = past.length;
    const [verb, arg] = c.split(' ');
    if (c === '?') return cmds.help[1]();
    if (Object.hasOwn(cmds, c) && cmds[c][1]) return cmds[c][1]();
    if (verb === 'open' && names.includes(arg)) return go(arg);
    if (verb === 'attack' && Object.keys(info).slice(1, 5).includes(arg)) {
      go('lab');
      $('[data-for="l-attack"]').click();
      setTimeout(() => send(arg), 350);
      return;
    }
    if (verb === 'theme' && (arg === 'dark' || arg === 'light')) { setTheme(arg); return say('Theme set to ' + arg); }
    const near = words.filter((w) => w.startsWith(c));
    say(near.length ? 'Incomplete command. Try: ' + near.join(', ') : 'Unknown command. Type help to see what works.');
  }
  function openCli() {
    if (cli.open) return;
    cli.showModal();
    if (!out.childElementCount) say('Type help to list the commands. Tab completes, the up arrow repeats.');
    inp.focus();
  }
  $('#cli-open').hidden = false;
  $('#cli-open').addEventListener('click', openCli);
  $('#cli-close').addEventListener('click', () => cli.close());
  cli.addEventListener('click', (e) => { if (e.target === cli) cli.close(); });
  $('#cli-form').addEventListener('submit', (e) => e.preventDefault());
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); const v = inp.value; inp.value = ''; exec(v); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
      inp.value = past[at] || '';
    }
    if (e.key === 'Tab' && !e.shiftKey && inp.value.trim()) {
      const near = words.filter((w) => w.startsWith(inp.value.toLowerCase()));
      if (near.length && near[0] !== inp.value) {
        e.preventDefault();
        let p = near[0];
        while (!near.every((w) => w.startsWith(p))) p = p.slice(0, -1);
        if (p === inp.value.toLowerCase()) say(near.join('   ')); else inp.value = p;
      }
    }
  });
  $('#cli-tips').append(...['help', 'show summary', 'show vendors', 'show interfaces', 'attack sqli'].map((c) => el('button', { type: 'button', textContent: c, on: () => exec(c) })));

  addEventListener('keydown', (e) => {
    if (cli.open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape' && shown) { toTop = true; location.hash = 'home'; }
    if (e.key === '/') { e.preventDefault(); openCli(); }
  });

  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); if (cli.open) cli.close(); else openCli(); }
  });

  // The bar is clear at the top of a page and turns to frosted glass once content slides under it.
  const frost = () => document.body.classList.toggle('scrolled', scrollY > 12);
  addEventListener('scroll', frost, { passive: true });
  frost();

  /* ---------- Light that follows the pointer across the glass panels ---------- */
  const GLASS = '.pmore,.school,.shelf,.cert,.mailbox,.reach a,#jobpane,.console,.rules>div,.pair>div,.wideb,.site,#svc button,.col button';
  let spot = 0;
  if (!touch && !still.matches) {
    addEventListener('pointermove', (e) => {
      if (spot || !shown) return;
      spot = requestAnimationFrame(() => {
        spot = 0;
        const v = document.getElementById(shown);
        if (!v) return;
        const at = all(GLASS, v).map((n) => [n, n.getBoundingClientRect()]);
        at.forEach(([n, b]) => {
          if (!b.width || e.clientY < b.top - 380 || e.clientY > b.bottom + 380) return;
          n.style.setProperty('--mx', e.clientX - b.left + 'px');
          n.style.setProperty('--my', e.clientY - b.top + 'px');
        });
      });
    }, { passive: true });
  }

  route();
})();
