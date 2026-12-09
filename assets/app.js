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
  const label = () => { tb.lastElementChild.textContent = isDark() ? 'Light mode' : 'Dark mode'; };
  function setTheme(t) {
    root.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) { /* not saved */ }
    label();
  }
  tb.addEventListener('click', () => {
    const turn = () => { setTheme(isDark() ? 'light' : 'dark'); paint(); };
    if (document.startViewTransition && !calmNow() && !busy) document.startViewTransition(turn); else turn();
  });
  tb.hidden = false;
  label();

  /* ---------- Home cables ---------- */
  let shown;
  const calmNow = () => still.matches || !moving;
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
    const live = (on) => () => { g.classList.toggle('live', on); if (on && !shown && !calmNow()) spinTo(key, 420); };
    p.addEventListener('pointerenter', live(true));
    p.addEventListener('pointerleave', live(false));
    p.addEventListener('focus', live(true));
    p.addEventListener('blur', live(false));
  });
  // A ring with one colour per section. The colour at the bottom is the one that feeds the cable.
  const keys = ports.map((p) => p.hash.slice(1));
  const rings = [$('.halo'), $('.me')].map((at) => { const n = makeRing(); at.append(n); return n; });
  function makeRing() {
    const at = (deg) => { const a = deg * Math.PI / 180; return (Math.sin(a) * 48).toFixed(2) + ' ' + (-Math.cos(a) * 48).toFixed(2); };
    return svg('svg', { class: 'ring', viewBox: '-50 -50 100 100', 'aria-hidden': 'true' },
      ...keys.map((k, i) => svg('path', { 'data-k': k, d: `M${at(i * 45 - 17)}A48 48 0 0 1 ${at(i * 45 + 17)}` })));
  }
  const ringNow = { deg: 0, frame: 0, key: '' };
  const turnRing = (deg) => { ringNow.deg = deg; all('.ring').forEach((n) => { n.style.transform = `rotate(${deg}deg)`; }); };
  // Turn the shorter way round until this section is at the bottom.
  function spinTo(key, ms, wait) {
    if (key === ringNow.key) return;
    ringNow.key = key;
    cancelAnimationFrame(ringNow.frame);
    all('.ring path').forEach((p) => p.classList.toggle('on', p.dataset.k === key));
    uplink.dataset.k = key;
    const from = ringNow.deg;
    const way = ((180 - keys.indexOf(key) * 45 - from) % 360 + 540) % 360 - 180;
    if (!ms) { turnRing(from + way); return; }
    const t0 = performance.now() + (wait || 0);
    const go = (now) => {
      const k = Math.max(0, Math.min(1, (now - t0) / ms));
      turnRing(from + way * (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2));
      if (k < 1) ringNow.frame = requestAnimationFrame(go);
    };
    ringNow.frame = requestAnimationFrame(go);
  }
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
  // On large screens the layout grows with the window. "u" is one pixel of the design, in real pixels.
  let u = 1;
  const scale = () => { u = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1; };
  scale();
  addEventListener('resize', scale);
  const uplink = svg('g', { class: 'uplink' }, svg('path', { class: 'case' }), svg('path', { class: 'core' }), svg('path', { class: 'flow' }));
  const hub = svg('g', { class: 'hub' }, svg('rect', { class: 'box', rx: 6 }),
    ...ports.map((p) => svg('rect', { class: 'lamp', 'data-k': p.hash.slice(1), width: 10, height: 10, rx: 2 })));
  cables.prepend(uplink);
  spinTo('lab');
  cables.append(hub);
  // On a phone on its side the box and its cables are flatter, so the words stay clear.
  const low1 = () => (innerHeight <= 400 && innerWidth > innerHeight ? 0.74 : 1) * u;
  function layHub(c, top, mid, from) {
    const u = low1();
    const w = (ports.length * 18 + 22) * u;
    all('path', uplink).forEach((p) => p.setAttribute('d', run([[mid, from], [mid, top - 96 * u], [c, top - 96 * u]], 24 * u)));
    const b = hub.querySelector('.box');
    Object.entries({ x: c - w / 2, y: top - 114 * u, width: w, height: 36 * u }).forEach(([k, v]) => b.setAttribute(k, v));
    all('.lamp', hub).forEach((l, i) => Object.entries({ x: c + ((i - (ports.length - 1) / 2) * 18 - 5) * u, y: top - 101 * u, width: 10 * u, height: 10 * u }).forEach(([k, v]) => l.setAttribute(k, v)));
  }
  function layCables() {
    const H = home.getBoundingClientRect();
    if (!H.width) return;
    const photo = $('.who').getBoundingClientRect();
    const panel = $('.panel').getBoundingClientRect();
    const u = low1();
    const narrow = innerWidth <= 900 && ports[7].offsetTop > ports[0].offsetTop + 9;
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
        // Two rows of four. The first row is fed from above, the second through the gap beside each column.
        const col = i % 4;
        const low = i > 3;
        const b = p.getBoundingClientRect();
        const slot = mid + (col - 1.5) * 26 + (low ? -13 : 0) + 6;
        const lane = low ? b.left - H.left + 5 : x;
        const rank = col < 2 ? 1 - col : col - 2;
        const ly = top - 14 - rank * 22 - (low === (col < 2) ? 0 : 11);
        d = run(low ? [[slot, from], [slot, ly], [lane, ly], [lane, y], [x - 8, y]] : [[slot, from], [slot, ly], [lane, ly], [x, y - 2]], 12);
        box = [x - 9, y - 8, 18, 16];
      } else {
        // All cables leave a hub on the page's centre line, so the left half mirrors the right half.
        const c = H.width / 2;
        const slot = c + (i - (n - 1) / 2) * 18 * u;
        const rank = i < n / 2 ? n / 2 - 1 - i : i - n / 2;
        const ly = top - (18 + rank * 16) * u;
        d = run([[slot, top - 92 * u], [slot, ly], [x, ly], [x, y - 2]], 20 * u);
        box = [x - 12 * u, y - 10 * u, 24 * u, 22 * u];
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
  const JACKETS = [[.42, .95, .93], [.42, .95, .93], [.62, .9, 1], [.35, .75, .95], [1, .85, .12], [.29, .49, 1], [.12, .71, .37], [1, .51, .21], [.94, .27, .62], [.75, .52, .99]];

  // One space for the whole site. "shape" 0 is the bundle around the portrait on the front page.
  // "shape" 1 is a formation: the same fibres, arranged differently on every page.
  const SPACE = `
    uniform vec2 size; uniform vec2 mid; uniform vec2 rot; uniform float time;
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
    uniform float wide; uniform float shape; uniform vec3 form; uniform float drift; uniform vec4 spot;
    varying float t; varying float side; varying float near; varying vec4 tone;
    ${SPACE}
    float soft(float x) { x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
    // A place on the page, 0 to 1 from the top left, and how near it is (1 is normal).
    vec3 formation(float id, float k) {
      float h = fract(c.a * 37.31), g = fract(c.a * 91.73), n = fract(c.a * 53.97);
      float q = clamp(k, 0.0, 1.0), up = size.y > size.x ? 1.0 : 0.0, f = 0.45 + 0.75 * n;
      if (id < 1.5) { // Projects: orderly runs with a few clean steps
        float lane = (floor(h * 34.0) + 0.5) / 34.0, at = 0.12 + 0.7 * g, by = (g > 0.5 ? 1.0 : -1.0) * 0.0295;
        return vec3(-0.08 + 1.16 * k, lane + by * 2.0 * clamp((k - at) * mix(22.0, 12.0, up), 0.0, 1.0), f);
      }
      if (id < 2.5) { // Experience: a road to the horizon
        float u = pow(1.0 - q, 2.4), x = h - 0.5;
        vec2 far = vec2(0.64, 0.3);
        if (g > 0.8) return vec3(far.x + x * 3.2 * u, far.y - u * (0.2 + 0.5 * n), 0.35 + 0.5 * u);
        return vec3(far.x + x * (0.05 + 3.6 * u) + sin(u * 3.0) * 0.03, far.y + u * 0.95, 0.35 + 1.1 * u);
      }
      if (id < 3.5) { // Education: growing upwards, wider with every year
        float x = (h - 0.5) * 2.0;
        return vec3(0.62 + x * (0.02 + pow(q, 1.8) * (0.62 + 0.25 * n)) + 0.012 * sin(k * 7.0 + g * 30.0 + drift), 1.08 - q * (1.12 - abs(x) * 0.42 - 0.22 * g), f);
      }
      if (id < 4.5) { // Vendors: a weave of many crossings
        float b = fract(h * 7.0 + g), s1 = soft(k * 1.5 - 0.1), s2 = soft(k * 1.8 - 0.8);
        return vec3(-0.06 + 1.12 * k, mix(mix(h, b, s1), fract(b * 3.0 + 0.2), s2 * 0.7) * 1.1 - 0.05 + 0.008 * sin(drift + g * 20.0), f);
      }
      if (id < 5.5) { // Tools: a slow vortex
        float w = 0.16 + 1.15 * pow(h, 0.8), a = g * 6.2832 + k * (1.5 - 0.6 * h) + drift * 0.22 / (0.4 + w);
        vec2 e = vec2(cos(a), sin(a)) * w * max(size.x, size.y) * 0.5;
        return vec3(vec2(mix(0.33, 0.55, up), mix(0.6, 0.43, up)) + e / size, f);
      }
      if (id < 6.5) { // Certificates: a quiet curtain
        float fold = 0.02 * sin(h * 50.0);
        return vec3(h * 1.06 - 0.03 + fold + (0.006 + 0.016 * q) * sin(k * 4.2 + h * 26.0 + drift * 0.8), -0.06 + 1.14 * k, f);
      }
      if (id < 7.5) { // Contact: two streams that meet
        float y = h * 1.2 - 0.1, e = soft(q), left = step(0.5, g), x = mix(1.04 - 0.46 * k, -0.04 + 0.62 * k, left);
        return vec3(x, mix(y, 0.58 + (h - 0.5) * 0.06, e) + 0.01 * sin(k * 6.0 + n * 20.0 + drift), f + 0.2 * e);
      }
      // Lab: a digital floor that ripples
      float v = (floor(h * 26.0) + 0.5) / 26.0;
      vec2 m = g > 0.5 ? vec2(k * 1.2 - 0.1, v) : vec2(v, k * 1.1 - 0.05);
      float wave = sin(m.x * 7.0 + drift) * cos(m.y * 6.0 - drift * 0.7);
      return vec3(m.x + (m.x - 0.5) * m.y * 0.5 + wave * 0.006, m.y + wave * 0.022, 0.5 + 0.45 * m.y);
    }
    vec3 placed(float id, float k) {
      vec3 s = formation(id, k);
      float f = clamp(s.z, 0.25, 1.7);
      return vec3((s.xy * size - mid) / f, ${DEPTH}.0 / f - ${DEPTH}.0);
    }
    vec3 curve(float k) {
      float j = 1.0 - k;
      vec3 p = j*j*j*p0 + 3.0*j*j*k*p1 + 3.0*j*k*k*p2 + k*k*k*p3;
      float loose = sin(k * 3.1416);
      p.y += sin(time * 0.5 + c.a * 40.0 + k * 3.0) * 11.0 * loose;
      p.z += cos(time * 0.4 + c.a * 70.0 + k * 2.0) * 22.0 * loose;
      if (shape <= 0.0) return p;
      // Between two pages every fibre leaves and arrives at its own moment.
      float m = soft(form.z * 1.4 - fract(c.a * 17.7) * 0.4);
      vec3 q = m <= 0.0 ? placed(form.x, k) : m >= 1.0 ? placed(form.y, k) : mix(placed(form.x, k), placed(form.y, k), m);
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
    uniform float flow; uniform float grow; uniform float power; uniform float warp; uniform vec4 tint; uniform float shape; uniform vec4 spot;
    void main() {
      float d = abs(side);
      float core = smoothstep(0.34, 0.05, d);
      float glow = exp(-d * d * 7.0) - 0.001;
      float run = fract(t * 0.9 - flow * (0.05 + tone.a * 0.07) + tone.a * 17.0);
      float pulse = pow(run, mix(14.0, 2.2, warp)) * smoothstep(1.0, 0.985, run);
      float shown = smoothstep(0.0, 0.08, grow * 1.1 - t);
      float depth = clamp(near * near * 0.8, 0.12, 1.25);
      // Inside a page the light is lowest behind the words.
      vec2 w = vec2(gl_FragCoord.x, pix.y - gl_FragCoord.y) / pix;
      float calm = mix(1.0, mix(spot.w, 1.0, smoothstep(0.35, 1.0, length((w - spot.xy) / vec2(spot.z, 0.62)))), shape * (1.0 - warp));
      float a = calm * (core * (0.17 + 0.07 * t) + glow * 0.05 + (core * 0.62 + glow * 0.34) * pulse) * depth * shown * smoothstep(0.0, 0.05, t) * (1.0 - shape * smoothstep(0.93, 1.0, t)) * power * clear();
      vec3 col = mix(mix(tone.rgb, tint.rgb, tint.a), vec3(1.0), dark * pulse * core * 0.7);
      gl_FragColor = lit(col, a);
    }`;
  const glc = $('#gl');
  const gl = glc.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  const GL = { load: 1, slow: 0, sharp: 1, every: 1, beat: 0 };
  // Without a real graphics chip the light starts in a lighter form, so cables and text always move smoothly.
  if (gl) {
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    if (/swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))) Object.assign(GL, { load: 0.6, sharp: 0.55, every: 3 });
  }
  const turnOf = () => GL.beat++ % GL.every === 0;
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
    GL.fibre = glMake(VERT, FRAG);
    GL.ok = !!GL.fibre;
    if (!GL.ok) return;
    GL.vb = gl.createBuffer(); GL.ib = gl.createBuffer();
    gl.enable(gl.BLEND);
  }
  if (gl) {
    glInit();
    glc.addEventListener('webglcontextlost', (e) => { e.preventDefault(); GL.ok = false; N.same = ''; });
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
  // Where the camera is: in front of the portrait, or inside the fibre that starts at the small portrait in the bar.
  const LIGHT = { projects: [1, .85, .12], experience: [.29, .49, 1], education: [.12, .71, .37], vendors: [1, .51, .21], tools: [.61, .89, .18], certificates: [.94, .27, .62], contact: [.75, .52, .99], lab: [.21, .82, .88] };
  const FORM = { projects: 1, experience: 2, education: 3, vendors: 4, tools: 5, certificates: 6, contact: 7, lab: 8 };
  // Straight lines run along the words, so those formations are dimmer.
  const CALM = { 1: 0.5, 6: 0.8, 8: 0.85 };
  const FLIGHT = 900;
  const cam = { nav: 0, flow: 4, warp: 0, push: 0, dir: 1, side: 0, rest: 0, y: 0, lead: null, from: 8, to: 8, turn: 1, tint: [.21, .8, .78], w: 1, h: 1 };
  const mix = (a, b, k) => a + (b - a) * k;
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2);
  function aim() {
    const y = shown ? cam.y : scrollY;
    const wide = cam.w > 900;
    const go = ease(cam.nav);
    const at = $('.me').getBoundingClientRect();
    const s = { go };
    s.mid = [mix(N.cx, at.width ? at.left + 20 : 60, go), mix(N.top + N.cy - y, at.width ? at.top + at.height / 2 : 34, go)];
    s.size = wide ? Math.min(cam.w * 0.215, cam.h * 0.37) / 0.588 : Math.min(cam.w * 0.4, cam.h * 0.25) / 0.588;
    s.hush = mix(0.14, 1, go);
    s.veil = wide ? [1, 0, 0.4, 0.62] : [0, 1, (N.top + N.cy - N.r * 1.5 - y) / cam.h, (N.top + N.cy - N.r * 0.8 - y) / cam.h];
    s.power = mix(1, (wide ? 0.34 : 0.26) * mix(CALM[cam.from] || 1, CALM[cam.to] || 1, cam.turn), go) + cam.warp * 0.55;
    return s;
  }
  function glPaint() {
    if (!GL.ok || !GL.n) return;
    const dark = isDark() ? 1 : 0;
    const s = aim();
    gl.viewport(0, 0, glc.width, glc.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendFunc(gl.ONE, dark ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    const common = (u) => {
      gl.uniform2f(u.size, cam.w, cam.h);
      gl.uniform2f(u.mid, s.mid[0], s.mid[1]);
      gl.uniform2f(u.rot, N.rx * (1 - s.go) + cam.side * cam.warp, N.ry * (1 - s.go));
      gl.uniform1f(u.time, N.time);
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
    gl.uniform1f(u.shape, s.go);
    gl.uniform3f(u.form, cam.from, cam.to, cam.turn);
    gl.uniform1f(u.drift, cam.flow * 0.5);
    gl.uniform4f(u.spot, cam.w > 900 ? 0.42 : 0.55, 0.5, cam.w > 900 ? 0.7 : 0.95, 0.42);
    gl.uniform1f(u.flow, cam.flow);
    gl.uniform1f(u.grow, N.grow);
    gl.uniform1f(u.power, s.power);
    gl.uniform1f(u.warp, Math.min(1, cam.warp));
    gl.uniform4f(u.tint, ...cam.tint, s.go * 0.8);
    gl.drawElements(gl.TRIANGLES, Math.floor(GL.n * GL.load / 6) * 6, gl.UNSIGNED_SHORT, 0);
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
  }
  // Someone can open a page directly. The front page has no size then, so the fibres are made from the screen.
  function seedNet() {
    if (!GL.ok || GL.n) return;
    sizeWorld();
    const narrow = innerWidth <= 900, roll = dice(20261);
    Object.assign(N, { w: cam.w, h: cam.h, cx: cam.w * 0.7, cy: cam.h * 0.45, r: 200, top: 0 });
    glFill(Array.from({ length: narrow ? 100 : 190 }, () => fibre(roll, narrow)));
    N.grow = 1;
  }
  function buildNet() {
    const H = home.getBoundingClientRect();
    if (!H.width || home.classList.contains('under')) { seedNet(); sizeWorld(); if (shown) paint(); return; }
    const P = $('.who').getBoundingClientRect();
    const floor = $('.panel').getBoundingClientRect().top - H.top;
    const narrow = innerWidth <= 900;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const same = [H.width, floor, P.left - H.left, P.top - H.top, P.width, devicePixelRatio].join();
    N.top = H.top + scrollY;
    if (same === N.same) { sizeWorld(); paint(); return; }
    N.same = same;
    N.w = H.width; N.h = floor;
    net.style.height = floor + 'px';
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
  function paint(part) {
    if (!part || turnOf()) glPaint();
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
    // On a slow device, lower the resolution first, then the number of fibres, then how often they are drawn.
    GL.slow = dt > 0.03 ? GL.slow + dt : Math.max(0, GL.slow - dt);
    if (GL.slow > 0.3 && GL.every < 3) {
      GL.slow = 0;
      if (GL.sharp > 0.7) { GL.sharp = 0.65; sizeWorld(); } else if (GL.load > 0.5) GL.load = 0.5; else GL.every++;
    }
    N.grow = Math.min(1, N.grow + dt / 1.5);
    const to = shown ? 1 : 0;
    cam.nav = cam.lead !== null ? cam.lead : to > cam.nav ? Math.min(to, cam.nav + dt * 1000 / FLIGHT) : Math.max(to, cam.nav - dt * 1000 / FLIGHT);
    cam.turn = Math.min(1, cam.turn + dt / 1.15);
    cam.push *= Math.exp(-dt * 3.6);
    cam.warp += (cam.push - cam.warp) * Math.min(1, dt * 8);
    // Inside a section the light coasts to a stop, so nothing moves while people read.
    cam.rest = shown ? Math.max(0, cam.rest - dt / 4) : 1;
    cam.flow += dt * ((shown ? cam.rest : 1) + cam.warp * 11 * cam.dir);
    if (shown) {
      const c = LIGHT[shown] || LIGHT.lab;
      cam.tint = cam.tint.map((v, i) => v + (c[i] - v) * Math.min(1, dt * 7));
      const more = cam.rest > 0 || cam.nav < 1 || cam.turn < 1;
      if (turnOf() || !more) glPaint();
      if (more) loop = requestAnimationFrame(tick);
      return;
    }
    // The space turns a little towards the cursor, or drifts by itself on touch screens.
    const aim = mouse.x > -900 && !touch ? [(mouse.x - N.cx) / N.w * 0.34, (mouse.y - N.cy) / N.h * -0.2] : [Math.sin(N.time * 0.22) * 0.13, Math.cos(N.time * 0.17) * 0.07];
    N.rx += (aim[0] - N.rx) * Math.min(1, dt * 2.6);
    N.ry += (aim[1] - N.ry) * Math.min(1, dt * 2.6);
    if (scrollY < N.top + N.h) step(dt);
    paint(true);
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
  // Enter or leave a section: a burst of speed through the fibre.
  let first1 = !!location.hash.slice(1);
  function fly(dir, side) {
    cam.dir = dir; cam.side = side || 0; cam.rest = 1;
    const f = FORM[shown];
    if (f) seedNet();
    // From the front page the fibres go straight to their formation. Between pages they flow from one to the next.
    if (f && cam.nav < 0.05) { cam.from = cam.to = f; cam.turn = 1; if (first1) cam.nav = 1; } else if (f && f !== cam.to) { cam.from = cam.turn > 0.5 ? cam.to : cam.from; cam.to = f; cam.turn = 0; }
    const opened = first1;
    first1 = false;
    if (opened && shown) cam.tint = [...LIGHT[shown]];
    if (moving && !still.matches) { cam.push = opened ? 0 : 0.9; wake(); return; }
    cam.nav = shown ? 1 : 0;
    cam.from = cam.to; cam.turn = 1;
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
  document.fonts.ready.then(buildNet);

  /* ---------- Springs: everything that moves on a choice can change its mind half way ---------- */
  function springs(draw) {
    const set = [];
    let frame = 0, then = 0;
    const m = {
      set,
      add(x, k, c) { const v = { x, to: x, v: 0, k: k || 150, c: c || 21, next: null }; set.push(v); return v; },
      // Go to a value, or first wait somewhere else.
      aim(v, to, wait, via) { if (wait) { if (via !== undefined) v.to = via; v.next = { at: performance.now() + wait, to }; } else { v.to = to; v.next = null; } },
      rest() { cancelAnimationFrame(frame); frame = 0; set.forEach((v) => { if (v.next) { v.to = v.next.to; v.next = null; } v.x = v.to; v.v = 0; }); draw(true); },
      // Measure again. While something is still moving, that waits until it has arrived.
      lay(aim) { if (frame && !busy) { m.late = aim; return; } aim(); m.rest(); },
      go() { if (calmNow() || busy) { m.rest(); return; } if (!frame) { then = performance.now(); frame = requestAnimationFrame(step); } }
    };
    function step(now) {
      const dt = Math.min(0.05, Math.max(0, now - then) / 1000);
      then = now;
      const n = Math.max(1, Math.ceil(dt / 0.006)), h = dt / n;
      let on = false;
      set.forEach((v) => {
        if (v.next && now >= v.next.at) { v.to = v.next.to; v.next = null; }
        for (let i = 0; i < n; i++) { v.v += ((v.to - v.x) * v.k - v.v * v.c) * h; v.x += v.v * h; }
        if (v.next || Math.abs(v.to - v.x) > 0.15 || Math.abs(v.v) > 2) on = true;
      });
      if (busy || !on) { if (m.late) { m.late(); m.late = null; } m.rest(); return; }
      draw(false);
      frame = requestAnimationFrame(step);
    }
    return m;
  }
  // Pages add their own cables here: what to measure again, and what to reel in when the page changes.
  const relay = {};
  const extra = {};

  /* ---------- Views ---------- */
  const views = all('.view');
  const names = views.map((v) => v.id);
  const baseTitle = document.title;
  const strip = $('.links');
  const links = all('a', strip);
  const mark = el('i', { cls: 'mark' });
  strip.prepend(mark);
  const layer = el('div', { id: 'morph', 'aria-hidden': 'true' });
  document.body.append(layer);
  let homeY = 0;
  let toTop = false;
  let busy = null;

  // The coloured mark behind the current section slides from one name to the next.
  function placeMark(jump) {
    const cur = links.find((a) => a.hash === '#' + shown);
    if (!cur || !cur.offsetWidth) return;
    mark.style.transition = jump ? 'none' : '';
    mark.style.width = cur.offsetWidth + 'px';
    mark.style.transform = `translateX(${cur.offsetLeft}px)`;
    if (jump) { mark.getBoundingClientRect(); mark.style.transition = ''; }
  }
  addEventListener('resize', () => { if (busy) busy(); placeMark(true); });
  // The names get their final width with the font, so the open page is brought into view once more.
  const showOpen = () => { const a = links.find((x) => x.hasAttribute('aria-current')); if (a) { const p = a.parentNode.closest('.links, nav, ul') || a.parentNode; const q = a.getBoundingClientRect(), w = p.getBoundingClientRect(); if (q.left < w.left + 20 || q.right > w.right - 20) p.scrollLeft += q.left - w.left - (w.width - q.width) / 2; } placeMark(true); };
  document.fonts.ready.then(showOpen);
  addEventListener('langchange', () => requestAnimationFrame(showOpen));

  /* Changing page: the cable is reeled in to the portrait, the ring turns to the next colour, and the new cable comes down. */
  // Every cable on a page, with its distance from the portrait, so all of them run in and out as one.
  function cableSet(v) {
    const set = [];
    const spine = v.querySelector('.spine');
    const put = (paths, at, ends) => paths.forEach((p) => set.push({ p, at, len: p.getTotalLength(), ends: p.classList.contains('core') ? ends(p) : [] }));
    const plugs = all('.plug', spine);
    const cores = all('.core', spine).filter((p) => !p.closest('.drop'));
    if (v.id === 'experience' && innerWidth > 900) put(all('.case,.core', spine).filter((p) => !p.closest('.drop')), 0, () => plugs.map((n, i) => [n, climb.at[i]]));
    else put(all('.case,.core', spine), 0, (p) => (plugs[cores.indexOf(p)] ? [[plugs[cores.indexOf(p)], p.getTotalLength()]] : []));
    const V = v.getBoundingClientRect();
    all('.year', v).forEach((sec) => {
      if (!sec.getClientRects().length) return;
      const at = sec.querySelector('h3').getBoundingClientRect().bottom - V.top - 10;
      const box = sec.querySelector(':scope > svg');
      const yc = all('.core', box);
      const yp = all('rect', box);
      put(all('.case,.core', box), at, (p) => (yp[yc.indexOf(p)] ? [[yp[yc.indexOf(p)], at + p.getTotalLength()]] : []));
    });
    if (extra[v.id]) extra[v.id](put, cores);
    return set;
  }
  function homeSet() {
    const up = uplink.getClientRects().length ? uplink.querySelector('.core').getTotalLength() : 0;
    const set = [];
    if (up) all('.case,.core', uplink).forEach((p) => set.push({ p, at: 0, len: up, ends: [[hub, up - 20]] }));
    Object.values(cableOf).forEach((g) => all('.case,.core', g).forEach((p) => { const len = p.getTotalLength(); set.push({ p, at: up, len, ends: [[g.querySelector('rect'), up + len]] }); }));
    return set;
  }
  const reach = (set, v) => Math.min(Math.max(1, ...set.map((c) => c.at + c.len)), v ? innerHeight + innerWidth : 9999);
  // Let out this much cable. Infinity puts everything back to normal.
  function reel(set, out) {
    set.forEach((c) => {
      const n = Math.min(c.len, out - c.at);
      const whole = n >= c.len;
      c.p.style.strokeDasharray = whole ? '' : `${Math.max(0, n)} ${c.len + 40}`;
      c.p.style.visibility = n > 0.5 ? '' : 'hidden';
      c.ends.forEach(([e, at]) => { e.style.visibility = out >= at - 1 ? '' : 'hidden'; });
    });
  }
  const part = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const slowIn = (k) => k * k;
  const slowOut = (k) => 1 - (1 - k) ** 3;
  const frameOf = (n) => { const q = n.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, w: q.width }; };
  // The portrait and its ring travel between the middle of the home page and the corner.
  function flyFace(A, B) {
    const big = Math.max(A.w, B.w);
    const who = $('.who').cloneNode(true);
    const small = el('img', { src: $('.me img').src, alt: '', cls: 'small' });
    const ring = rings[0].cloneNode(true);
    who.style.width = big + 'px';
    who.append(small);
    layer.append(who, ring);
    return (k) => {
      const e = ease(k);
      const w = mix(A.w, B.w, e), x = mix(A.x, B.x, e), y = mix(A.y, B.y, e);
      who.style.transform = `translate(${x - w / 2}px,${y - w / 2}px) scale(${w / big})`;
      small.style.opacity = part(58 - w, 0, 14);
      const r = w + 14 + 10 * part(w, 40, 240);
      ring.style.width = ring.style.height = r + 'px';
      ring.style.left = x - r / 2 + 'px';
      ring.style.top = y - r / 2 + 'px';
    };
  }
  function travel(step, ms, anims, after) {
    const t0 = performance.now();
    let frame = 0;
    const end = () => {
      cancelAnimationFrame(frame);
      busy = null;
      cam.lead = null;
      anims.forEach((a) => a.cancel());
      after();
      layer.replaceChildren();
      if (late && shown) { const v = document.getElementById(shown); laySpine(v); all('.year', v).forEach(wireYear); }
      late = false;
    };
    const go = (now) => {
      const t = Math.min(ms, Math.max(0, now - t0));
      step(t);
      frame = requestAnimationFrame(t < ms ? go : end);
    };
    busy = end;
    step(0);
    frame = requestAnimationFrame(go);
  }
  let late = false;
  const contents = (v) => all(':scope > .top, :scope > .deck, :scope > .body > *:not(.plist):not(.loom):not(.cycle):not(.talk):not(.net6):not(.desk):not(.lanes), .year > *:not(svg), .dlist > .more, #pview, :is(.loom, .cycle, .talk, .net6) > *:not(svg), .lanes > .tick, .lanes > .dot, .lane > *', v).filter((n) => n.getClientRects().length);
  const fade = (list, on, ms, wait) => list.map((n) => n.animate(on ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: ms, delay: wait || 0, easing: 'ease-out', fill: 'both' }));
  const enter = (list, from) => list.map((n, i) => n.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 50, easing: 'cubic-bezier(.15,.7,.2,1)', fill: 'backwards' }));
  const freeze = (n, cls, top) => { n.classList.add(cls); n.style.top = top + 'px'; };
  const thaw = (n, cls) => { n.classList.remove(cls); n.style.top = ''; };

  function route() {
    const id = location.hash.slice(1);
    const next = names.includes(id) ? id : '';
    if (next === shown) return;
    if (busy) busy();
    const first = shown === undefined;
    const last = shown;
    const prev = last ? document.getElementById(last) : null;
    const calm = first || still.matches || !moving;
    const old = prev || home;
    const top = old.getBoundingClientRect().top;
    const A = calm ? null : frameOf(last ? $('.me img') : $('.who'));
    if (last === '') homeY = cam.y = scrollY;
    if (!first) home.classList.add('seen');
    if (!calm) freeze(old, prev ? 'gone' : 'under', top);
    const oldSet = calm ? [] : prev ? cableSet(prev) : homeSet();
    shown = next;
    const body = document.body;
    links.forEach((a) => (a.hash === '#' + next ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    views.forEach((v) => v.classList.toggle('open', v.id === next));
    body.classList.toggle('piped', !!next);

    if (!next) {
      delete body.dataset.view;
      document.title = baseTitle;
      scrollTo(0, toTop ? 0 : homeY);
      toTop = false;
      layCables();
      if (cam.w) sizeWorld();
      fly(-0.5);
      wake();
      if (!first) $('h1').focus({ preventScroll: true });
      if (calm) return;
      const set = homeSet();
      const B = frameOf($('.who'));
      const go = flyFace(A, B);
      const [from, to] = [reach(oldSet, true), reach(set)];
      home.classList.add('landing');
      travel((t) => {
        reel(oldSet, from * (1 - slowIn(part(t, 0, 240))));
        const k = part(t, 180, 660);
        go(k);
        cam.lead = 1 - k;
        reel(set, to * slowOut(part(t, 620, 1060)));
      }, 1060, [...fade(contents(prev), false, 200), ...fade([$('.hello'), $('.panel'), net, $('.tally')], true, 420, 480)], () => {
        reel(oldSet, Infinity); reel(set, Infinity);
        home.classList.remove('landing');
        thaw(prev, 'gone');
      });
      return;
    }

    const v = document.getElementById(next);
    body.dataset.view = next;
    document.title = v.querySelector('h2').textContent + ' | Sectio Fatkhul';
    scrollTo(0, 0);
    const cur = links[names.indexOf(next)];
    const want = cur.offsetLeft - strip.clientWidth / 2 + cur.offsetWidth / 2;
    if (prev && !calm) strip.scrollTo({ left: want, behavior: 'smooth' }); else strip.scrollLeft = want;
    placeMark(!prev || calm);
    if (!first) v.querySelector('h2').focus({ preventScroll: true });
    relay.arrive(next);
    laySpine(v);
    all('.year', v).forEach(wireYear);
    if (calm) { spinTo(next); if (cam.w) fly(1); watchWall(); relay.landed(next); return; }

    const set = cableSet(v);
    const [from, to] = [reach(oldSet, !!prev), reach(set, true)];
    body.classList.add('arriving');
    const turn = prev ? Math.sign(names.indexOf(next) - names.indexOf(last)) : 0;
    fly(1, turn * 0.4);
    // In, turn, out. The three overlap a little, so it reads as one movement.
    const T = prev ? { up: 240, spin: [300, 170], down: [430, 850], text: 400 } : { up: 320, spin: [460, 220], down: [620, 1040], text: 540 };
    spinTo(next, ...T.spin);
    const go = prev ? () => {} : flyFace(A, frameOf($('.me img')));
    const rider1 = next === 'experience' ? fade([rider], true, 160, T.down[1] - 160) : [];
    travel((t) => {
      reel(oldSet, from * (1 - slowIn(part(t, 0, T.up))));
      if (!prev) { const k = part(t, 200, 680); go(k); cam.lead = k; }
      reel(set, to * slowOut(part(t, ...T.down)));
    }, T.down[1], [...fade(prev ? contents(prev) : [$('.hello'), $('.panel'), net], false, 200), ...(prev ? [] : fade([strip, $('.me span')], true, 300, 560)), ...fade(contents(v), true, 340, T.text), ...rider1], () => {
      reel(oldSet, Infinity); reel(set, Infinity);
      body.classList.remove('arriving');
      thaw(old, prev ? 'gone' : 'under');
      if (next === 'experience' && innerWidth > 900) drop(true, true);
      if (next === 'certificates') settle();
      if (next === 'lab') pulse();
      relay.landed(next);
      signal(all('.spine .flow', v).slice(0, 1), 60);
    });
  }
  $('.me').addEventListener('click', () => { toTop = true; });
  addEventListener('hashchange', route);

  /* ---------- Small screens: the portrait opens all pages at once ---------- */
  const me = $('.me');
  const sheet8 = el('nav', { id: 'menu', 'aria-label': 'All pages', hidden: true });
  const wires8 = svg('svg', { 'aria-hidden': 'true' });
  const shade8 = el('div', { cls: 'shade8', hidden: true, on: () => menu(false) });
  sheet8.append(wires8, el('div', { cls: 'eight' }, ...ports.map((p) => el('a', { cls: 'port', href: p.hash }, el('i', { cls: 'jack' }), el('b', { textContent: p.querySelector('b').textContent })))), el('a', { cls: 'tohome', href: '#home', textContent: 'Home' }));
  me.after(sheet8);
  document.body.append(shade8);
  me.append(el('i', { cls: 'all8', 'aria-hidden': 'true' }));
  const small8 = () => innerWidth <= 900 && !!shown;
  function nameMe() {
    const on = innerWidth <= 900;
    if (on) { me.setAttribute('role', 'button'); me.setAttribute('aria-expanded', String(!sheet8.hidden)); me.setAttribute('aria-controls', 'menu'); me.setAttribute('aria-label', 'All pages'); }
    else { ['role', 'aria-expanded', 'aria-controls'].forEach((k) => me.removeAttribute(k)); me.setAttribute('aria-label', 'Sectio, home'); }
  }
  // One cable from the portrait, with a rail above each row of pages.
  function wireMenu() {
    const M = sheet8.getBoundingClientRect(), f = me.querySelector('img').getBoundingClientRect();
    const x0 = f.left + f.width / 2 - M.left, g = [];
    all('.port', sheet8).forEach((a, i) => {
      const k = a.querySelector('.jack').getBoundingClientRect(), x = k.left + k.width / 2 - M.left, y = k.top + k.height / 2 - M.top;
      const low = i > 3, rail = k.top - M.top - 11;
      g.push({ a, x, y, d: run(low ? [[x0, -8], [x0, 7], [9, 7], [9, rail], [x, rail], [x, y]] : [[x0, -8], [x0, rail], [x, rail], [x, y]], 9) });
    });
    const part = (cls) => g.map((w) => svg('g', { class: 'wire' }, svg('path', { class: cls, d: w.d })));
    wires8.replaceChildren(...part('case'), ...part('core'), ...g.map((w) => { const n = svg('rect', { class: 'plug', x: w.x - 9, y: w.y - 8, width: 18, height: 16, rx: 3 }); n.style.fill = 'color-mix(in srgb,' + getComputedStyle(w.a).getPropertyValue('--pk') + ',var(--corelift))'; return n; }));
  }
  function menu(open, back) {
    if (open === !sheet8.hidden) return;
    sheet8.hidden = shade8.hidden = !open;
    document.body.classList.toggle('menu8', open);
    nameMe();
    if (!open) { if (back) me.focus(); return; }
    all('.port', sheet8).forEach((a) => { if (a.hash.slice(1) === shown) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    wireMenu();
    if (calmNow()) return;
    sheet8.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' });
    shade8.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
    grow(all('path', wires8), 340, 40);
    all('.plug', wires8).forEach((n, i) => pop([n], 190 + i * 22));
  }
  me.addEventListener('click', (e) => { if (!small8()) return; e.preventDefault(); menu(sheet8.hidden, true); });
  me.addEventListener('keydown', (e) => { if (e.key === ' ' && small8()) { e.preventDefault(); menu(sheet8.hidden, true); } });
  // On a small screen the bar shows the name of the open page only, and that name opens the menu too.
  strip.addEventListener('click', (e) => { if (small8() && e.target.closest('[aria-current]')) { e.preventDefault(); menu(sheet8.hidden, true); } });
  sheet8.addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet8.hidden) { e.stopImmediatePropagation(); menu(false, true); } }, true);
  document.addEventListener('focusin', (e) => { if (!sheet8.hidden && !sheet8.contains(e.target) && !me.contains(e.target) && !strip.contains(e.target)) menu(false); });
  addEventListener('hashchange', () => menu(false));
  addEventListener('resize', () => { if (!sheet8.hidden && innerWidth > 900) menu(false); else if (!sheet8.hidden) wireMenu(); nameMe(); });
  nameMe();

  /* ---------- Pick one, see one ---------- */
  all('[data-tabs]').forEach((box) => {
    const btns = all('[data-for]', box);
    const pick = (b) => btns.forEach((x) => {
      x.setAttribute('aria-pressed', String(x === b));
      document.getElementById(x.dataset.for).hidden = x !== b;
    });
    const menu = all('[data-open]', box);
    // After an exercise is solved, the next unsolved one is one click away.
    const nextUp = $('#lab-next');
    const offerNext = () => {
      const now = btns.findIndex((x) => x.getAttribute('aria-pressed') === 'true');
      const n = now < 0 || !btns[now].classList.contains('done') ? null : [...btns.slice(now + 1), ...btns.slice(0, now)].find((x) => !x.classList.contains('done'));
      const was = nextUp.hidden;
      nextUp.hidden = !n;
      nextUp.onclick = () => { if (n) { n.click(); n.focus({ preventScroll: true }); } };
      if (was && n && !calmNow() && !busy) enter([nextUp], 'translateX(-14px)');
    };
    addEventListener('labdone', offerNext);
    const open = (b, from) => {
      const A = from.getBoundingClientRect();
      pick(b);
      box.classList.toggle('picked-one', !!b);
      const card = b && menu.find((m) => m.dataset.open === b.dataset.for);
      $('#labsay b').textContent = card ? card.querySelector('b').textContent : '';
      $('#labsay span').textContent = card ? card.querySelector('.dd').textContent : 'One network, six exercises. Choose a device to go inside. Safe to break.';
      if (b && scrollY > 0) scrollTo(0, 0);
      offerNext();
      laySpine(box);
      const pane = $(b ? '#' + b.dataset.for : '#l-start');
      if (calmNow() || busy) return;
      // The chosen device grows into the exercise, or the exercise shrinks back into its device.
      const to = b ? pane : menu.find((m) => m === from) || pane;
      const B = to.getBoundingClientRect();
      const skin = el('i', { cls: 'skin' });
      layer.append(skin);
      const at = (q) => ({ left: q.left + 'px', top: q.top + 'px', width: q.width + 'px', height: Math.min(q.height, innerHeight - q.top + 40) + 'px' });
      const a1 = skin.animate([{ ...at(b ? A : B), opacity: 1 }, { ...at(b ? B : B), opacity: 1, offset: 0.72 }, { ...at(B), opacity: 0 }], { duration: b ? 460 : 10, easing: 'cubic-bezier(.3,0,.1,1)', fill: 'forwards' });
      a1.onfinish = () => skin.remove();
      pane.animate([{ opacity: 0 }, { opacity: 0, offset: b ? 0.4 : 0 }, { opacity: 1 }], { duration: b ? 480 : 260, easing: 'ease-out' });
      if (!b) pulse();
    };
    btns.forEach((b) => b.addEventListener('click', () => { if (b.getAttribute('aria-pressed') !== 'true') open(b, b); }));
    menu.forEach((m) => m.addEventListener('click', () => { const b = btns.find((x) => x.dataset.for === m.dataset.open); open(b, m); b.focus({ preventScroll: true }); }));
    $('#lab-all').addEventListener('click', () => { const b = btns.find((x) => x.getAttribute('aria-pressed') === 'true'); const m = menu.find((x) => x.dataset.open === b.dataset.for); open(null, m); m.focus({ preventScroll: true }); });
    pick(null);
  });

  /* ---------- Projects: search, filter, open ---------- */
  const projects = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];
  const lastYear = (p) => (String(p.year).match(/\d{4}/g) || ['']).pop();
  const PAGE = 10;
  const sideBySide = () => innerWidth > 900;
  let sel = null; // the project shown beside the list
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
      const on = [want.sector, want.solution].filter(Boolean);
      $('#sift').textContent = on.length ? 'Filter: ' + on.join(', ') : 'Filter';
      $('#sift').classList.toggle('on', on.length > 0);
    } });
    box.append(el('span', { textContent: name }), ...['', ...values].map(btn));
  }
  function listProjects() {
    const q = want.q.toLowerCase().split(/\s+/).filter(Boolean);
    const hit = projects.filter((p) => {
      const text = [p.year, p.title, p.sector, p.type, p.about, p.tech, ...p.solution, ...p.work, ...(p.steps || []).flat(), p.result || '', (steps.find((x) => x.row.getAttribute('aria-controls') === p.job) || { firm: '' }).firm].map((x) => x + ' ' + inIndonesian(String(x))).join(' ').toLowerCase();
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
    $('#pview').hidden = !sideBySide() || !show.length;
    if (sideBySide() && show.length) showProject(show.includes(sel) ? sel : show[0], true);
    laySpine($('#projects'));
  }
  // One cable per project, from the year box to its port. Open projects light up.
  function wireYear(sec) {
    const Y = sec.getBoundingClientRect();
    if (!Y.width) return;
    const hubBox = sec.querySelector('h3').getBoundingClientRect();
    const side = innerWidth > 900;
    const x0 = hubBox.left + 20 * u - Y.left;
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
    const plug = (w) => (w.link ? [] : [svg('rect', { x: w.x - 9 * u, y: w.y - 9 * u, width: 20 * u, height: 18 * u, rx: 3 * u })]);
    sec.querySelector('svg').replaceChildren(
      ...wires.map((w) => g(w, svg('path', { class: 'case', d: w.d }))),
      ...wires.map((w) => g(w, svg('path', { class: 'core', d: w.d }), ...plug(w))),
      ...wires.filter((w) => w.on).map((w) => g(w, svg('path', { class: 'flow', d: w.d }))));
  }
  // The main cable: from under the portrait in the bar, through the header and panel, into the first year.
  // Pages with boxes: one main pipe, with a branch into every box marked data-plug.
  // "left" enters from the side. "top" enters from above, through a shared rail for each row.
  function layPlugs(v) {
    if (v.id === 'education') relay.education(); // it places the studies that are measured here
    const V = v.getBoundingClientRect();
    const x0 = parseFloat(getComputedStyle(v.querySelector('.body')).paddingLeft) + 20 * u;
    const edge = v.querySelector('.deck').getBoundingClientRect().bottom - V.top;
    const ways = all('[data-plug]', v).filter((b) => b.getClientRects().length && !b.closest('.wait')).map((b) => {
      const jack = b.querySelector('.jack');
      const k = (jack || b).getBoundingClientRect();
      const hang = b.dataset.plug === 'hang';
      const above = hang || (b.dataset.plug === 'top' && innerWidth > 900);
      const lift = (hang ? (innerWidth > 900 ? 36 : 25) : 48) * u;
      const x = (jack ? k.left + k.width / 2 : k.left) - V.left;
      const y = (jack || k.height < 260 * u ? k.top + k.height / 2 : k.top + 42 * u) - V.top;
      return { x, y, jack, d: run(above ? [[x0, -8], [x0, y - lift], [x, y - lift], [x, y]] : [[x0, -8], [x0, y], [x, y]], (above ? 18 : 16) * u) };
    });
    const g = (...kids) => svg('g', { class: 'wire' }, ...kids);
    v.querySelector('.spine').replaceChildren(
      ...ways.map((w) => g(svg('path', { class: 'case', d: w.d }))),
      ...ways.map((w) => g(svg('path', { class: 'core', d: w.d }), svg('rect', { class: 'plug', x: w.x - (w.jack ? 10 : 7) * u, y: w.y - 9 * u, width: (w.jack ? 20 : 14) * u, height: 18 * u, rx: 3 * u }))),
      ...ways.map((w) => g(svg('path', { class: 'flow', d: w.d }))),
      g(svg('rect', { class: 'collar', x: x0 - 13 * u, y: edge - 9 * u, width: 26 * u, height: 12 * u, rx: 3 * u })));
    if (relay[v.id]) relay[v.id]();
  }
  function laySpine(v) {
    if (!v) return;
    const V = v.getBoundingClientRect();
    if (!V.width) return;
    if (v.id === 'experience' && innerWidth > 900) { layStairs(); return; }
    if (v.id === 'contact') { relay.contact(); return; }
    if (v.querySelector('[data-plug]')) { layPlugs(v); return; }
    const spine = v.querySelector('.spine');
    const end = (v.querySelector('.year h3') || v.querySelector('.found')).getBoundingClientRect();
    const x = v.querySelector('.body').getBoundingClientRect().left - V.left + parseFloat(getComputedStyle(v.querySelector('.body')).paddingLeft) + 20 * u;
    const edge = v.querySelector('.deck').getBoundingClientRect().bottom - V.top;
    const d = run([[x, -8], [x, end.top - V.top + 4]], 0);
    spine.replaceChildren(svg('g', { class: 'wire on' }, svg('path', { class: 'case', d }), svg('path', { class: 'core', d }), svg('path', { class: 'flow', d }),
      svg('rect', { class: 'collar', x: x - 13 * u, y: edge - 9 * u, width: 26 * u, height: 12 * u, rx: 3 * u })));
    if (relay[v.id]) relay[v.id]();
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
  // Details unfold and fold. The cables are measured on every step, so they stay plugged in.
  const folds = new WeakMap();
  function stopFold(pane) {
    const a = folds.get(pane);
    folds.delete(pane);
    if (a) a.cancel();
    pane.classList.remove('folding');
  }
  function unfold(pane, open) {
    const from = pane.hidden ? 0 : pane.offsetHeight;
    stopFold(pane);
    if (calmNow() || (pane.hidden && !open)) { pane.hidden = !open; pane.classList.remove('folding'); laySpine(pane.closest('.view')); return; }
    pane.hidden = false;
    const full = pane.offsetHeight;
    const c = getComputedStyle(pane);
    const shut = { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0, marginBottom: 0 };
    const wide = { height: full + 'px', opacity: 1, paddingTop: c.paddingTop, paddingBottom: c.paddingBottom, marginTop: c.marginTop, marginBottom: c.marginBottom };
    pane.classList.add('folding');
    const a = pane.animate(open ? [{ ...shut, height: from === full ? 0 : from + 'px' }, wide] : [{ ...wide, height: from + 'px' }, shut], { duration: 360, easing: 'cubic-bezier(.3,0,.1,1)' });
    folds.set(pane, a);
    const end = () => { if (folds.get(pane) !== a) return; folds.delete(pane); pane.classList.remove('folding'); pane.hidden = !open; laySpine(pane.closest('.view')); };
    a.onfinish = end;
  }
  // While something above folds, the clicked row stays where it is on screen.
  function pin(n) {
    const y = n.getBoundingClientRect().top;
    const t0 = performance.now();
    const go = () => {
      const off = n.getBoundingClientRect().top - y;
      if (Math.abs(off) > 0.5) scrollBy(0, off);
      if (performance.now() - t0 < 420) requestAnimationFrame(go);
    };
    if (!calmNow()) requestAnimationFrame(go);
    return () => scrollBy(0, n.getBoundingClientRect().top - y);
  }
  function toggleRow(row, open) {
    const v = row.closest('.view');
    const keep = pin(row);
    all('.prow[aria-expanded=true]', v).forEach((o) => {
      if (o === row) return;
      o.setAttribute('aria-expanded', 'false');
      unfold(o.nextElementSibling, false);
    });
    row.setAttribute('aria-expanded', String(open));
    unfold(row.nextElementSibling, open);
    if (calmNow()) keep();
    all('.year', v).forEach(wireYear);
    if (open) setTimeout(() => signal(all('.flow', row.closest('.year')), 0), 400);
  }
  const spineRO = new ResizeObserver((es) => {
    if (busy) { late = true; return; }
    new Set(es.map((e) => e.target.closest('.view'))).forEach(laySpine);
  });
  // After a turn of the device or a new window size, every cable is measured once more when the layout has settled.
  let calm1 = 0;
  addEventListener('resize', () => {
    clearTimeout(calm1);
    calm1 = setTimeout(() => {
      const v = $('.view.open');
      if (busy) late = true; else if (v) { laySpine(v); all('.year', v).forEach(wireYear); } else layCables();
    }, 160);
  });
  all('.piped').forEach((v) => [v, ...all(':scope > .top, :scope > .deck, :scope > .body', v)].forEach((n) => spineRO.observe(n)));
  const yearRO = new ResizeObserver((es) => { if (busy) late = true; else es.forEach((e) => wireYear(e.target)); });
  const jobRO = new ResizeObserver((es) => { if (busy) late = true; else es.forEach((e) => wireYear(e.target)); });
  // A case study: the steps sit on one cable, and the chosen step lights it up to that point.
  function story(p, id, part) {
    const list = el('ol', { cls: 'beats', 'aria-label': 'Steps of this project' });
    const pick = (i) => {
      list.style.setProperty('--at', i / p.steps.length);
      [...list.children].forEach((li, n) => {
        li.classList.toggle('on', n === i);
        li.classList.toggle('past', n < i);
        li.firstChild.setAttribute('aria-expanded', String(n === i));
      });
    };
    list.style.setProperty('--n', p.steps.length);
    list.append(...p.steps.map(([t, d], i) => el('li', {}, el('button', { type: 'button', 'aria-expanded': 'false', 'aria-controls': id + '-' + i, textContent: t, on: () => pick(i) }), el('p', { id: id + '-' + i, textContent: d }))));
    pick(0);
    return el('div', { cls: 'pmore story', id }, el('p', { cls: 'lead', textContent: p.about }), list,
      el('div', { cls: 'res' }, part('Result', el('p', { textContent: p.result }))),
      part('Solution', el('p', { textContent: p.solution.join(', ') })),
      ...(p.tech ? [part('Technology', el('p', { textContent: p.tech }))] : []),
      ...(String(p.year).length > 4 ? [part('Period', el('p', { textContent: p.year }))] : []));
  }
  // Everything there is to say about one project, with the ways to what it is connected to.
  // The last line of a project or a job leads to Contact, with the right subject already chosen.
  const ask = (i, text) => el('a', { cls: 'ask', href: '#contact', 'data-ask': i, textContent: text });
  function projectFacts(p, id) {
    const part = (h, ...body) => el('div', {}, el('h4', { role: 'heading', 'aria-level': '3', textContent: h }), ...body);
    const facts = [part('About', el('p', { textContent: p.about })),
      part('My work', el('ul', { cls: 'dash' }, ...p.work.map((w) => el('li', { textContent: w })))),
      part('Solution', el('p', { textContent: p.solution.join(', ') }),
        ...(p.tech ? [el('h4', { role: 'heading', 'aria-level': '3', textContent: 'Technology' }), el('p', { textContent: p.tech })] : []),
        ...(String(p.year).length > 4 ? [el('h4', { role: 'heading', 'aria-level': '3', textContent: 'Period' }), el('p', { textContent: p.year })] : []))];
    const pane = p.steps ? story(p, id, part) : el('div', { cls: 'pmore', id }, ...facts);
    const names = spots.filter((v) => names1(p, v.name)).map((v) => v.name);
    const job = steps.find((x) => x.row.getAttribute('aria-controls') === p.job);
    pane.append(el('div', { cls: 'ways2', role: 'group', 'aria-label': 'Related pages' },
      ...(job ? [el('button', { type: 'button', 'data-job': p.job, textContent: job.firm })] : []),
      ...names.map((n) => el('button', { type: 'button', 'data-ven': n, textContent: n })), ask(1, 'Discuss a similar project')));
    return pane;
  }
  function projectRow(p) {
    const id = 'prj-' + projects.indexOf(p);
    const side = sideBySide();
    const pane = side ? null : projectFacts(p, id);
    if (pane) pane.hidden = !openRows.has(p);
    const row = el('button', { type: 'button', cls: 'prow', 'data-p': projects.indexOf(p), 'aria-expanded': String(side ? p === sel : openRows.has(p)), 'aria-controls': side ? 'pview' : id, on: () => {
      if (side) { showProject(p); return; }
      const open = !openRows.has(p);
      openRows.clear();
      if (open) openRows.add(p);
      toggleRow(row, open);
    } }, el('i', { cls: 'jack' }), el('b', {}, el('span', { cls: 'pt', textContent: p.title }), ...(p.steps ? [' ', el('em', { textContent: 'Case study' })] : [])), el('span', { textContent: p.sector }), el('span', { textContent: p.type }),
    svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d: 'M5 9l7 7 7-7' })));
    return el('li', {}, row, ...(pane ? [pane] : []));
  }
  // Wide screens: the list stays still, and one cable moves from the old project to the new one.
  const desk = $('#desk');
  let tie = null;
  function drawTie() {
    const row = $('#plist .prow[aria-expanded=true]');
    if (!tie || !desk.offsetWidth) return;
    tie.g.style.display = row && sideBySide() ? '' : 'none';
    if (!row || !sideBySide()) return;
    const D = desk.getBoundingClientRect(), V = $('#pview').getBoundingClientRect(), R = row.getBoundingClientRect();
    const a = [R.right - D.left, tie.y.x], b = [V.left - D.left, V.top - D.top + Math.min(52 * u, V.height / 2)], m = b[0] - a[0];
    const sag = Math.max(-70, Math.min(70, tie.y.v * 0.06));
    const d = (o) => `M${a}C${a[0] + m * 0.62} ${a[1] - sag + o} ${b[0] - m * 0.62} ${b[1] + sag - o} ${b}`;
    [tie.case, tie.core, tie.flow].forEach((n) => n.setAttribute('d', d(0)));
    tie.hairs.forEach((n, i) => n.setAttribute('d', d([22, -18, 34][i])));
    [[tie.from, a], [tie.to, b]].forEach(([n, q]) => { n.setAttribute('cx', q[0]); n.setAttribute('cy', q[1]); });
  }
  function aimTie() {
    if (!tie) {
      const box = desk.querySelector('.tie');
      const g = svg('g');
      box.append(g);
      const move = springs(drawTie);
      tie = { ...rope(ropeBox(g), 3), g, move, y: move.add(0, 170, 21) };
    }
    const row = $('#plist .prow[aria-expanded=true]');
    if (row) tie.y.to = row.getBoundingClientRect().top + row.offsetHeight / 2 - desk.getBoundingClientRect().top;
    // A detail taller than the screen sticks with its end in view, not its start.
    const v = $('#pview');
    v.style.top = Math.min(84 * u, innerHeight - v.offsetHeight - 18) + 'px';
  }
  function showProject(p, quick) {
    if (p === sel && !quick) return;
    const before = projects.indexOf(sel);
    sel = p;
    all('#plist .prow').forEach((b) => b.setAttribute('aria-expanded', String(projects[b.dataset.p] === p)));
    const v = $('#pview');
    const facts = projectFacts(p, 'pnow');
    v.replaceChildren(el('h3', { role: 'heading', 'aria-level': '2', textContent: p.title }), el('p', { cls: 'pmeta' }, ...[p.sector, p.type, String(p.year)].map((t) => el('span', { textContent: t }))), facts);
    all('.year', $('#projects')).forEach(wireYear);
    if (!desk.offsetWidth) return;
    aimTie();
    if (quick || calmNow() || busy) { tie.move.rest(); return; }
    tie.move.go();
    const up = projects.indexOf(p) < before ? -1 : 1;
    [...v.children].slice(0, 2).concat([...facts.children]).forEach((n, i) => n.animate([{ opacity: 0, transform: `translateY(${14 * up}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 120 + i * 45, easing: 'cubic-bezier(.15,.7,.2,1)', fill: 'backwards' }));
    signal(all('#plist .flow'), 0);
    clearTimeout(showProject.t);
    showProject.t = setTimeout(() => signal([tie.flow], 0), 420);
  }
  addEventListener('scroll', () => { if (shown === 'projects' && sideBySide() && tie && !busy) drawTie(); }, { passive: true });
  relay.projects = () => { if (sideBySide()) { aimTie(); tie.move.lay(aimTie); } else if (tie) drawTie(); };
  extra.projects = (put) => {
    if (!tie || !sideBySide() || !tie.core.getAttribute('d')) return;
    const row = $('#plist .prow[aria-expanded=true]');
    if (!row) return;
    const at = row.getBoundingClientRect().top + row.offsetWidth;
    put([tie.case, tie.core, ...tie.hairs], at, (q) => [[tie.from, at], [tie.to, at + q.getTotalLength()]]);
  };
  let wasSide = sideBySide();
  addEventListener('resize', () => { if (sideBySide() !== wasSide) { wasSide = sideBySide(); openRows.clear(); listProjects(); } });
  // Ways between pages: a vendor, a job or a project named in a text leads there.
  let later = null;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ven], [data-job], [data-firm]');
    if (!b) return;
    if (b.dataset.ven) { later = { page: 'vendors', name: b.dataset.ven }; location.hash = 'vendors'; }
    if (b.dataset.job) {
      const i = steps.findIndex((x) => x.row.getAttribute('aria-controls') === b.dataset.job);
      pickJob(i, true);
      jobRows.forEach((row, n) => { stopFold(row.nextElementSibling); row.setAttribute('aria-expanded', String(n === i)); row.nextElementSibling.hidden = n !== i; });
      later = { page: 'experience', row: jobRows[i] };
      location.hash = 'experience';
    }
    if (b.dataset.firm) { findProjects(b.dataset.firm); location.hash = 'projects'; }
  });
  // On arrival, a row further down is brought into view.
  relay.landed = (id) => {
    if (later && later.page === id && later.row) { const q = later.row.getBoundingClientRect(); if (q.bottom > innerHeight - 60 || q.top < 70) later.row.scrollIntoView({ block: innerWidth > 900 ? 'center' : 'start', behavior: calmNow() ? 'auto' : 'smooth' }); }
    later = null;
  };
  chips('#f-sector', 'sector', 'Sector', tallyBy((p) => p.sector));
  chips('#f-solution', 'solution', 'Solution', tallyBy((p) => p.solution));
  $('#q').addEventListener('input', (e) => { want.q = e.target.value; want.all = false; listProjects(); });
  $('#find').addEventListener('submit', (e) => e.preventDefault());
  $('#more').addEventListener('click', () => { want.all = true; listProjects(); });
  $('#find').hidden = false;
  $('#filters').hidden = true;
  $('#sift').addEventListener('click', (e) => {
    const open = e.currentTarget.getAttribute('aria-expanded') === 'false';
    e.currentTarget.setAttribute('aria-expanded', String(open));
    unfold($('#filters'), open);
  });

  /* ---------- Experience: one straight pipe through time ---------- */
  // Wide screens show the timeline. Small screens keep the list. Both read the same rows in index.html.
  const jobRows = all('#experience .prow');
  const exp = $('#experience');
  const stairs = $('#stairs');
  const rider = $('#rider');
  const climb = { path: null, at: [], now: 0, frame: 0 };
  const steps = jobRows.map((row, i) => {
    const [, role, firm, period] = [...row.children].map((x) => x.textContent);
    const b = el('button', { type: 'button', cls: 'step', 'aria-pressed': 'false', on: () => pickJob(i) },
      el('em', { textContent: row.closest('.year').querySelector('h3').textContent }), el('b', { textContent: role }), el('span', { textContent: firm }), el('i', { cls: 'jack' }));
    return { b, row, role, firm, period };
  });
  steps.forEach((s) => {
    const list = projects.filter((p) => p.job === s.row.getAttribute('aria-controls'));
    s.row.nextElementSibling.append(el('div', { cls: 'ways2', role: 'group', 'aria-label': 'Related pages' },
      ...(list.length ? [el('button', { type: 'button', 'data-firm': s.firm, textContent: list.length + (list.length > 1 ? ' projects' : ' project') })] : []), ask(0, 'Discuss a role')));
  });
  stairs.append(...steps.map((s) => s.b));
  // Small screens: the portrait slides down the cable to the job that is open.
  const slide = springs(() => {
    if (innerWidth > 900) return;
    rider.style.transform = `translate(${slide.x.x - Math.min(slide.out || 0, Math.abs(slide.y.v) * 0.07)}px,${slide.y.x}px)`;
  });
  slide.x = slide.add(0, 300, 34); slide.y = slide.add(0, 130, 20);
  slide.row = jobRows[0];
  function aimSlide() {
    const B = exp.querySelector('.body').getBoundingClientRect(), k = slide.row.querySelector('.jack').getBoundingClientRect();
    slide.x.to = k.left + k.width / 2 - B.left; slide.y.to = k.top + k.height / 2 - B.top;
    slide.out = k.left + k.width / 2 - B.left - parseFloat(getComputedStyle(exp.querySelector('.body')).paddingLeft) - 20;
  }
  relay.experience = () => {
    if (innerWidth > 900 || !exp.offsetWidth) return;
    const open = jobRows.find((x) => x.getAttribute('aria-expanded') === 'true');
    const moved = open && open !== slide.row;
    if (open) slide.row = open;
    aimSlide();
    if (moved || slide.on) { slide.go(); } else slide.rest();
  };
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
    const x0 = parseFloat(getComputedStyle(exp.querySelector('.body')).paddingLeft) + 20 * u;
    const spots = steps.map((s) => { const k = s.b.querySelector('.jack').getBoundingClientRect(); return [k.left + k.width / 2 - V.left, k.top + k.height / 2 - V.top]; });
    // Newest job first, next to the portrait. The pipe ends at the first job.
    const pts = [[x0, -8], [x0, spots[0][1]], [spots[spots.length - 1][0], spots[0][1]]];
    climb.spots = spots;
    climb.pane = $('#jobpane').getBoundingClientRect().top - V.top;
    const d = run(pts, 18);
    const edge = exp.querySelector('.deck').getBoundingClientRect().bottom - V.top;
    const path = svg('path', { class: 'core', d });
    exp.querySelector('.spine').replaceChildren(svg('g', { class: 'wire drop' }), svg('g', { class: 'wire on' }, svg('path', { class: 'case', d }), path, svg('path', { class: 'flow', d }),
      svg('rect', { class: 'collar', x: x0 - 13 * u, y: edge - 9 * u, width: 26 * u, height: 12 * u, rx: 3 * u }),
      ...spots.map((p) => svg('rect', { class: 'plug', x: p[0] - 10 * u, y: p[1] - 9 * u, width: 20 * u, height: 18 * u, rx: 3 * u }))));
    climb.path = path;
    climb.dx = B.left - V.left; climb.dy = B.top - V.top;
    const len = path.getTotalLength();
    // All jobs sit on the last, straight part of the cable.
    climb.at = spots.map((p) => len - (spots[spots.length - 1][0] - p[0]));
    ride(climb.at[climb.i], true);
  }
  jobRows.forEach((row) => {
    row.setAttribute('aria-expanded', 'false');
    row.nextElementSibling.hidden = true;
    row.addEventListener('click', () => {
      slide.on = true;
      clearTimeout(slide.t);
      slide.t = setTimeout(() => { slide.on = false; relay.experience(); }, 900);
      toggleRow(row, row.getAttribute('aria-expanded') === 'false');
      relay.experience();
    });
  });
  [stairs, $('#jobpane'), rider].forEach((n) => { n.hidden = false; });
  pickJob(0, true);
  all('.year', exp).forEach((y) => jobRO.observe(y));

  /* ---------- Vendors: leading names for each technology ---------- */
  // One line per technology: the name, then the vendors separated by commas.
  const market = [
    ['Switching, routing, wireless', 'Cisco, HPE Aruba, Fortinet, Huawei, Arista'],
    ['Next-gen firewall (NGFW)', 'Palo Alto, Fortinet, Check Point, Cisco, HPE Juniper'],
    ['Intrusion prevention (IPS)', 'Trend Micro, Palo Alto, Fortinet, Check Point, Cisco'],
    ['Load balancer (ADC)', 'F5, NetScaler, A10 Networks'],
    ['Web app firewall (WAF)', 'Imperva, F5, Akamai'],
    ['Content delivery (CDN)', 'Akamai, Cloudflare, Amazon, Google, Fastly'],
    ['Microsegmentation', 'Illumio, Akamai, Cisco'],
    ['DDoS protection', 'NETSCOUT, Radware, Corero'],
    ['VPN, ZTNA and SASE', 'Palo Alto, Fortinet, Zscaler, Netskope, Cato Networks'],
    ['Network access (NAC)', 'Cisco, HPE Aruba, Forescout'],
    ['Endpoint detection (EDR)', 'CrowdStrike, Trend Micro, Microsoft'],
    ['Data loss prevention (DLP)', 'Forcepoint, Netskope, Zscaler'],
    ['SIEM and SOAR', 'Splunk, Microsoft, Google'],
    ['Privileged access (PAM)', 'BeyondTrust, CyberArk, Delinea'],
    ['Identity and access (IAM)', 'Microsoft, Okta, Ping Identity']
  ].map(([tech, names]) => [tech, names.split(', ')]);
  // Used by the command line.
  const vendors = [...new Set(market.flatMap((m) => m[1]))]
    .map((n) => [n, [], market.filter((m) => m[1].includes(n)).map((m) => m[0]).join(', ')]);
  const loom = $('#loom');
  const loomSvg = loom.querySelector('svg');
  const techBox = $('#techs');
  const nameBox = $('#names');
  const slim = () => innerWidth <= 900;
  const tq = market.map(([t], i) => el('button', { type: 'button', 'data-plug': 'left', 'aria-pressed': 'false', on: () => chooseTech(i) }, el('i', { cls: 'jack' }), el('span', { textContent: t })));
  // Every vendor has a fixed place, near the technologies it belongs to. The more technologies, the larger the name.
  const spots = vendors.map(([name]) => {
    const on = market.flatMap((m, i) => (m[1].includes(name) ? [i] : []));
    return { name, on, at: on.reduce((a, b) => a + b, 0) / on.length };
  }).sort((a, b) => a.at - b.at);
  const ROWS = Math.ceil(spots.length / 4);
  const colOf = (n) => [0, 2, 1, 3][n % 4];
  const nb = spots.map((v, i) => {
    const b = el('button', { type: 'button', 'aria-pressed': 'false', cls: v.on.length > 2 ? 'big' : v.on.length > 1 ? 'mid' : '', on: () => chooseVendor(i) }, el('span', { textContent: v.name }));
    // The four columns sit a quarter of a row apart, so a cable to the last column can pass between the names before it.
    b.style.gridArea = `${Math.floor(i / 4) * 4 + 1 + [0, 2, 1, 3][colOf(i)]} / ${colOf(i) + 1} / span 4 / span 1`;
    return b;
  });
  nameBox.style.setProperty('--rows', ROWS * 4 + 3);
  techBox.append(...tq);
  nameBox.append(...nb);
  let tech = 0;
  let maker = -1;
  let every = false; // small screens: all vendors at once, instead of one technology at a time
  let pairs = [];
  // Hidden lines have no cable, so the cable of a technology is found by its place among the visible ones.
  const lineOf = (ji) => tq.filter((b) => b.offsetWidth).indexOf(tq[ji]);
  // A position that ignores running animations, so cables aim for where things will be.
  const seat = (n, top) => { let x = 0, y = 0; for (let e = n; e && e !== top; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y, w: n.offsetWidth, h: n.offsetHeight }; };
  const rope = (box, hairs) => {
    const path = (cls) => svg('path', { class: cls });
    const w = { case: path('case'), core: path('core'), flow: path('flow'), hairs: Array.from({ length: hairs }, () => path('hair')), from: svg('circle', { r: 3.5 }), to: svg('circle', { r: 5 }) };
    box.hairs.append(...w.hairs); box.cases.append(w.case); box.cores.append(w.core); box.dots.append(w.from, w.to); box.flows.append(w.flow);
    return w;
  };
  const ropeBox = (at) => { const b = {}; ['hairs', 'cases', 'cores', 'dots', 'flows'].forEach((k) => { b[k] = svg('g', { class: 'wire' }); at.append(b[k]); }); return b; };
  // On the left the cables are dressed, as on every page. On the right they flow freely.
  // There are always the same five cables. A new choice pulls them out and plugs them in somewhere else.
  const ghost = svg('g', { class: 'wire ghost' });
  loomSvg.append(ghost);
  const loomBox = ropeBox(loomSvg);
  const loomMove = springs((end) => drawLoom(end));
  const wires = Array.from({ length: 5 }, (_, i) => {
    const w = rope(loomBox, 3);
    w.s = [loomMove.add(0, 210, 27), loomMove.add(0, 210, 27)];
    // Four joints along the cable. The further out, the later it follows.
    w.p = [0, 1, 2, 3].map((k) => [loomMove.add(0, 150 - k * 16 - i * 5, 20 - k), loomMove.add(0, 150 - k * 16 - i * 5, 19 - k)]);
    w.live = false;
    return w;
  });
  function goal(ji, ni, k, of) {
    const a = seat(tq[ji], loom), b = seat(nb[ni], loom), N = seat(nameBox, loom);
    const step = k - (of - 1) / 2;
    const y2 = b.y + b.h / 2, x2 = b.x;
    if (slim() && every) { const at = [b.x + b.w / 2, b.y + b.h]; return { s: [a.x + a.w, a.y + a.h / 2], p: [at, at, at, at] }; }
    if (slim()) { const at = [x2, y2]; return { s: [a.x + 46 - step * 7, a.y + a.h - 1], p: [at, at, at, at] }; }
    const gx = N.x - 4, wide = N.w / 4, row = N.h / (ROWS * 4 + 3) * 4, c = colOf(ni);
    // Past the names in front of it, a cable weaves through the gaps between the rows.
    const via = [[], [0], [0.25, -0.25], [-0.25, 0.25, 0]][c].map((q) => y2 + q * row);
    return { s: [a.x + a.w, a.y + a.h / 2 + step * Math.min(5, (a.h - 12) / of)], p: [0, 1, 2, 3].map((q) => (q < c ? [gx + (q ? (q + 0.1) * wide : 0), via[q]] : c ? [x2, y2] : [q ? x2 : gx, y2])) };
  }
  function bend(S, P, lift, pull, small) {
    const E = P[3];
    // Out of the name, through the gap below it, and into the right side of the line.
    if (small && every) { const y = E[1] + 15 + lift * 0.08, x = S[0] + 22 + lift * 0.08; return `M${S}C${x + 8} ${S[1]} ${x + 8} ${y} ${x - 22} ${y}L${Math.min(x - 22, E[0] + 22)} ${y}Q${E[0]} ${y} ${E}`; }
    if (small) { const h = E[1] - S[1]; return `M${S}C${S[0] + lift * 0.5} ${S[1] + h * (0.75 + pull)} ${E[0] - (E[0] - S[0]) * 0.62} ${E[1] + lift * 0.4} ${E}`; }
    const g = P[0][0] - S[0];
    let d = `M${S}C${S[0] + g * (0.6 + pull)} ${S[1] + lift} ${P[0][0] - g * (0.55 - pull)} ${P[0][1] - lift * 0.5} ${P[0]}`;
    for (let i = 1; i < 4; i++) {
      const [x, y] = P[i - 1], [X, Y] = P[i], dx = X - x;
      if (Math.abs(dx) + Math.abs(Y - y) < 1) continue;
      const a = x + dx * 0.4, m = (X - a) / 2, o = lift * 0.12;
      d += `L${a} ${y}C${a + m} ${y + o} ${X - m} ${Y - o} ${X} ${Y}`;
    }
    return d;
  }
  function drawLoom(end) {
    if (!loom.offsetWidth) return;
    const small = slim();
    wires.forEach((w) => {
      const S = w.s.map((v) => v.x), P = w.p.map((q) => [q[0].x, q[1].x]), E = P[3];
      const out = Math.hypot(E[0] - S[0], E[1] - S[1]) > 7;
      [w.case, w.core, w.flow, ...w.hairs, w.from, w.to].forEach((n) => { n.style.display = out || w.live ? '' : 'none'; });
      // Speed makes the cable swing.
      const sag = Math.max(-90, Math.min(90, -w.p[3][1].v * 0.05));
      const d = bend(S, P, sag, 0, small);
      [w.case, w.core, w.flow].forEach((n) => n.setAttribute('d', d));
      w.hairs.forEach((n, h) => n.setAttribute('d', bend(S, P, [-40, 30, 64][h] * (small ? 0.4 : 1) + sag * (1 + h * 0.5), [0.1, -0.12, 0.18][h], small)));
      [[w.from, S], [w.to, E]].forEach(([n, q]) => { n.setAttribute('cx', q[0]); n.setAttribute('cy', q[1]); });
      if (w.live && (end || Math.hypot(E[0] - w.p[3][0].to, E[1] - w.p[3][1].to) < 16)) nb[w.ni].classList.add('on');
    });
  }
  function aimLoom() {
    const left = [...pairs];
    const free = new Set(wires);
    // Cables that can stay, stay. The others take the nearest free socket.
    const take = (test) => [...free].forEach((w) => { const i = left.findIndex((q) => w.live && test(w, q)); if (i >= 0) { free.delete(w); w.next = left.splice(i, 1)[0]; } });
    take((w, q) => w.ni === q[1] && w.ji === q[0]);
    take((w, q) => w.ni === q[1]);
    left.forEach((q) => {
      const b = seat(nb[q[1]], loom);
      const w = [...free].sort((m, n) => n.live - m.live || Math.hypot(m.p[3][0].x - b.x, m.p[3][1].x - b.y) - Math.hypot(n.p[3][0].x - b.x, n.p[3][1].x - b.y))[0];
      free.delete(w); w.next = q;
    });
    wires.forEach((w) => {
      const q = w.next;
      const home = seat(tq[q ? q[0] : tech], loom);
      w.next = null;
      if (!q) {
        // Not needed now: back into the technology.
        w.live = false;
        const at = slim() && every ? [w.s[0].x, w.s[1].x] : slim() ? [home.x + 46, home.y + home.h - 1] : [home.x + home.w, home.y + home.h / 2];
        [...w.p, w.s].forEach((v) => { loomMove.aim(v[0], at[0]); loomMove.aim(v[1], at[1]); });
        return;
      }
      const mates = pairs.filter((x) => x[0] === q[0]);
      const G = goal(q[0], q[1], mates.indexOf(q), mates.length);
      if (!w.live && Math.hypot(w.p[3][0].x - w.s[0].x, w.p[3][1].x - w.s[1].x) < 7) [...w.p, w.s].forEach((v) => { v[0].x = G.s[0]; v[1].x = G.s[1]; v[0].v = v[1].v = 0; });
      w.live = true; w.ji = q[0]; w.ni = q[1];
      w.s.forEach((v, k) => loomMove.aim(v, G.s[k]));
      w.p.forEach((v, i) => v.forEach((z, k) => loomMove.aim(z, G.p[i][k])));
    });
  }
  function plugIn(next, quick) {
    pairs = next;
    const want = new Set(pairs.map((q) => q[1]));
    nb.forEach((b, i) => { b.classList.toggle('near', want.has(i)); if (!want.has(i)) b.classList.remove('on'); });
    ghost.replaceChildren();
    aimLoom();
    if (quick || calmNow() || busy) { loomMove.rest(); return; }
    loomMove.go();
    const flows = all('#vendors .spine .flow');
    signal([...new Set(pairs.map((x) => x[0]))].map((i) => flows[lineOf(i)]).filter(Boolean), 0);
    clearTimeout(plugIn.t);
    plugIn.t = setTimeout(() => signal(wires.filter((w) => w.live).map((w) => w.flow), 0), 620);
  }
  relay.vendors = () => loomMove.lay(aimLoom);
  extra.vendors = (put, cores) => wires.filter((w) => w.live).forEach((w) => {
    const line = cores[lineOf(w.ji)];
    const at = line ? line.getTotalLength() : 0;
    put([w.case, w.core, ...w.hairs], at, (p) => [[w.from, at], [w.to, at + p.getTotalLength()]]);
  });
  function light(techs, pressed) {
    tq.forEach((b, i) => { b.classList.toggle('on', techs.includes(i)); b.classList.remove('also'); b.setAttribute('aria-pressed', String(b === pressed)); });
    nb.forEach((b) => b.setAttribute('aria-pressed', String(b === pressed)));
  }
  // On a small screen the vendors open under the chosen technology.
  function placeNames() {
    if (slim() && every) { if (techBox.parentNode !== nameBox) { loom.append(nameBox); nameBox.append(techBox); } return; }
    if (techBox.parentNode !== loom) { loom.append(techBox); }
    const want = slim() ? tq[tech] : techBox;
    if (nameBox.previousElementSibling !== want) want.after(nameBox);
  }
  function chooseTech(i, quick) {
    if (every) { tech = i; seeAll(false); return; }
    const was = tq.map((b) => b.getBoundingClientRect().top);
    const moved = i !== tech;
    tech = i; maker = -1;
    showTrail(-1);
    const names = spots.flatMap((v, n) => (v.on.includes(i) ? [n] : []));
    placeNames();
    light([i], tq[i]);
    nb.forEach((b, n) => b.classList.toggle('near', names.includes(n)));
    const roll = slim() && !quick && moved && !calmNow() && !busy;
    if (roll) {
      // The line under the finger stays there, if the page can scroll that far. The others make room.
      scrollBy(0, tq[i].getBoundingClientRect().top - was[i]);
      const moves = tq.map((b, n) => b.animate([{ transform: `translateY(${was[n] - b.getBoundingClientRect().top}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,0,.1,1)' }));
      const go = () => { if (busy) return; laySpine($('#vendors')); if (moves[0].playState === 'running') requestAnimationFrame(go); };
      requestAnimationFrame(go);
    } else if (slim()) laySpine($('#vendors'));
    plugIn(names.map((n) => [i, n]), quick);
  }
  // Choosing a vendor runs the cables the other way: to every technology it belongs to.
  function chooseVendor(n, quick) {
    if (slim() && every) {
      if (maker === n && !quick) return;
      maker = n;
      const on = spots[n].on;
      const was = nb.map((b) => b.getBoundingClientRect().top);
      tq.forEach((b, i) => b.classList.toggle('gone', !on.includes(i)));
      showTrail(n);
      light(on, nb[n]);
      openUnder(n);
      const soft = !quick && !calmNow() && !busy;
      if (soft) {
        scrollBy(0, nb[n].getBoundingClientRect().top - was[n]);
        nb.forEach((b, i) => { const d = was[i] - b.getBoundingClientRect().top; if (d) b.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.3,0,.1,1)' }); });
      }
      wires.forEach((w) => { w.live = false; [...w.p, w.s].forEach((v) => { v[0].x = v[0].to = nb[n].offsetLeft; v[1].x = v[1].to = nb[n].offsetTop; v[0].v = v[1].v = 0; }); });
      laySpine($('#vendors'));
      plugIn(on.map((i) => [i, n]), true);
      if (soft) {
        fade(on.map((i) => tq[i]), true, 300, 60).forEach((a) => { a.onfinish = () => a.cancel(); });
        wires.filter((w) => w.live).forEach((w, k) => { grow([w.case, w.core, ...w.hairs], 420, 120 + k * 45); pop([w.to], 120); pop([w.from], 480 + k * 45); });
        clearTimeout(plugIn.t);
        plugIn.t = setTimeout(() => signal(wires.filter((w) => w.live).map((w) => w.flow), 0), 700);
      }
      return;
    }
    if (maker === n) { chooseTech(tech); return; }
    maker = n;
    const on = spots[n].on;
    showTrail(n);
    if (slim()) {
      nb.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
      tq.forEach((b, i) => b.classList.toggle('also', i !== tech && on.includes(i)));
      return;
    }
    light(on, nb[n]);
    plugIn(on.map((i) => [i, n]));
  }
  // The technologies open under the line of names that holds the chosen one.
  const ranked = spots.map((v, i) => i).sort((a, b) => spots[b].on.length - spots[a].on.length || spots[a].name.localeCompare(spots[b].name));
  function openUnder(n) {
    ranked.forEach((i, k) => { nb[i].style.order = String(k * 2); });
    techBox.style.display = 'none';
    const top = nb[n].offsetTop + nb[n].offsetHeight / 2;
    const last = Math.max(...ranked.map((i, k) => (nb[i].offsetTop < top ? k : 0)));
    techBox.style.display = '';
    techBox.style.order = String(last * 2 + 1);
  }
  // Small screens can switch between one technology at a time and every vendor at once.
  function seeAll(yes, quick) {
    every = yes;
    loom.classList.toggle('every', yes);
    all('#v-how button').forEach((b, i) => b.setAttribute('aria-pressed', String(!!i === yes)));
    tq.forEach((b) => b.classList.remove('gone'));
    trail.replaceChildren();
    $('#vendors .top').append(trail);
    const t = tech;
    wires.forEach((w) => { w.live = false; });
    placeNames();
    if (yes) { maker = -1; chooseVendor(Math.max(0, spots.findIndex((v) => v.name === 'Fortinet')), true); } else chooseTech(t, true);
    laySpine($('#vendors'));
    if (!quick && !calmNow() && !busy) { scrollTo(0, 0); fade([...(yes ? nb : []), ...tq], true, 320, 0).concat(fade([loomSvg], true, 420, 120)).forEach((a) => { a.onfinish = () => a.cancel(); }); }
  }
  all('#v-how button').forEach((b, i) => b.addEventListener('click', () => { if (!!i !== every) seeAll(!!i); }));
  $('#v-how i').textContent = spots.length;
  $('#v-how').hidden = false;
  // A faint preview while the mouse is over a technology or a vendor.
  const hint = (list) => { if (slim() || touch || calmNow()) return; ghost.replaceChildren(...list.map(([j, n]) => { const G = goal(j, n, 0, 1); return svg('path', { class: 'hair', d: bend(G.s, G.p, 0, 0, false) }); })); };
  tq.forEach((b, i) => { b.addEventListener('pointerenter', () => { if (!b.classList.contains('on')) hint(spots.flatMap((v, n) => (v.on.includes(i) ? [[i, n]] : []))); }); b.addEventListener('pointerleave', () => ghost.replaceChildren()); });
  nb.forEach((b, n) => { b.addEventListener('pointerenter', () => { if (maker !== n) hint(spots[n].on.map((j) => [j, n])); }); b.addEventListener('pointerleave', () => ghost.replaceChildren()); });

  /* From a vendor to the evidence: its certificates and projects. Only shown when there are any. */
  const trail = $('#trail');
  const termOf = (name) => ({ Fortinet: 'Forti' })[name] || name;
  const names1 = (p, name) => new RegExp('\\b' + termOf(name).toLowerCase()).test(projectText(p).toLowerCase().split(/[^a-z0-9]+/).join(' '));
  const projectText = (p) => [p.title, p.tech, p.about, ...p.work, ...(p.steps || []).flat(), p.result || ''].join(' ');
  const provenBy = (name) => ({
    certs: certs.filter((c) => c.issuer === name).length,
    jobs: projects.filter((p) => names1(p, name)).length
  });
  function showTrail(n) {
    trail.replaceChildren();
    if (n < 0) return;
    const name = spots[n].name, have = provenBy(name);
    const go = (count, one, many, act) => (count ? [el('button', { type: 'button', on: act, textContent: count + ' ' + (count === 1 ? one : many) })] : []);
    const list = [...go(have.certs, 'certificate', 'certificates', () => { pickIssuer(name); location.hash = 'certificates'; }),
      ...go(have.jobs, 'project', 'projects', () => { findProjects(termOf(name)); location.hash = 'projects'; })];
    if (!list.length) return;
    trail.append(el('b', { textContent: name }), ...list);
    if (slim() && every) techBox.append(trail); else if (slim()) nb[n].after(trail); else $('#vendors .top').append(trail);
    if (slim()) laySpine($('#vendors'));
    if (!calmNow()) enter(list, 'translateX(-10px)');
  }
  function findProjects(q) {
    want.q = q; want.all = true; want.sector = want.solution = '';
    $('#q').value = q;
    ['#f-sector', '#f-solution'].forEach((id) => all('button', $(id)).forEach((b, i) => b.setAttribute('aria-pressed', String(!i))));
    $('#sift').textContent = 'Filter'; $('#sift').classList.remove('on');
    openRows.clear();
    listProjects();
  }

  /* ---------- Tools: the work as a wheel ---------- */
  const cycle = $('#cycle');
  const stages = all('.stage', cycle);
  const SEG = 360 / stages.length;
  const wheel = el('div', { cls: 'wheel', 'data-plug': 'left' });
  const ringSvg = svg('svg', { viewBox: '-250 -250 500 500', 'aria-hidden': 'true' });
  const spinner = svg('g');
  ringSvg.append(spinner);
  // Each part of the ring points to the next one.
  const onRing = (deg, rad) => { const a = deg * Math.PI / 180; return (Math.sin(a) * rad).toFixed(1) + ' ' + (-Math.cos(a) * rad).toFixed(1); };
  const arcs = stages.map((x, i) => {
    const a = i * SEG - SEG / 2 + 1.2, b = a + SEG - 2.4, tip = 7;
    const n = svg('path', { class: 'arc', d: `M${onRing(a, 248)}A248 248 0 0 1 ${onRing(b, 248)}L${onRing(b + tip, 198)}L${onRing(b, 148)}A148 148 0 0 0 ${onRing(a, 148)}L${onRing(a + tip, 198)}Z` });
    n.addEventListener('click', () => { if (!drag.moved) choose(i); });
    spinner.append(n);
    return n;
  });
  const hubText = el('div', { cls: 'hubtext', 'aria-hidden': 'true' }, el('b'), el('p'));
  const tags = stages.map((x, i) => el('button', { type: 'button', 'aria-pressed': 'false', 'aria-controls': x.id, textContent: x.dataset.name, on: () => { if (!drag.moved) choose(i); } }));
  const tagBox = el('div', { cls: 'tags', role: 'group', 'aria-label': 'Steps of the work' }, ...tags);
  wheel.append(ringSvg, hubText, tagBox, el('i', { cls: 'jack' }), el('i', { cls: 'out' }));
  const fanSvg = svg('svg', { class: 'fan', 'aria-hidden': 'true' });
  cycle.prepend(fanSvg, wheel);
  cycle.classList.add('turns');
  const fanBox = ropeBox(fanSvg);
  const fanMove = springs((end) => drawFan(end));
  const rot = fanMove.add(0, 95, 15);
  const MOST = Math.max(...stages.map((x) => all('li', x).length));
  const fan = Array.from({ length: MOST }, () => { const w = rope(fanBox, 1); w.x = fanMove.add(0, 190, 24); w.y = fanMove.add(0, 190, 24); w.live = false; return w; });
  let step6 = 0;
  const front = () => (slim() ? 180 : 90);
  function drawFan(end) {
    if (!cycle.offsetWidth) return;
    spinner.setAttribute('transform', `rotate(${rot.x})`);
    const R = wheel.offsetWidth / 2;
    tags.forEach((t, i) => { const a = (i * SEG + rot.x) * Math.PI / 180; t.style.transform = `translate(-50%,-50%) translate(${(Math.sin(a) * R * 0.805).toFixed(1)}px,${(-Math.cos(a) * R * 0.805).toFixed(1)}px)`; });
    const small = slim(), W = seat(wheel, cycle);
    const x1 = small ? W.x + W.w / 2 : W.x + W.w + 8, y1 = small ? W.y + W.h + 2 : W.y + W.h / 2;
    const items = all('li', stages[step6]);
    fan.forEach((w, i) => {
      const sy = small ? y1 : y1 + (i - (items.length - 1) / 2) * 2.4;
      const X = w.x.x, Y = w.y.x, m = X - x1;
      const show = w.live || Math.abs(m) + Math.abs(Y - y1) > 8;
      [w.case, w.core, w.flow, ...w.hairs, w.from, w.to].forEach((n) => { n.style.display = show && !(small && i) ? '' : 'none'; });
      const d = (o) => (small ? `M${x1} ${y1}V${Y}` : `M${x1} ${sy}C${x1 + m * 0.55} ${sy + o} ${X - m * 0.6} ${Y - o} ${X} ${Y}`);
      [w.case, w.core, w.flow].forEach((n) => n.setAttribute('d', d(-w.y.v * 0.03)));
      w.hairs.forEach((n) => n.setAttribute('d', d((i % 2 ? -1 : 1) * 26)));
      [[w.from, x1, sy], [w.to, X, Y]].forEach(([n, a, b]) => { n.setAttribute('cx', a); n.setAttribute('cy', b); });
      if (w.live && !small && (end || (!w.x.next && Math.abs(w.x.to - X) < 14))) items[i].classList.add('lit');
    });
  }
  function aimFan(wait) {
    const small = slim(), W = seat(wheel, cycle);
    const items = all('li', stages[step6]);
    const x1 = small ? W.x + W.w / 2 : W.x + W.w + 8, y1 = small ? W.y + W.h + 2 : W.y + W.h / 2;
    fan.forEach((w, i) => {
      const li = items[i];
      w.live = small ? !i : !!li;
      if (small && !i) { const b = seat(stages[step6], cycle); w.x.to = x1; w.x.next = null; fanMove.aim(w.y, b.y, wait, y1); return; }
      if (!li || small) { fanMove.aim(w.x, x1); fanMove.aim(w.y, y1); return; }
      const b = seat(li, cycle);
      fanMove.aim(w.x, b.x + 4, wait && wait + i * 34, x1 + 34);
      fanMove.aim(w.y, b.y + b.h / 2, wait && wait + i * 34, y1 + (i - items.length / 2) * 3);
    });
  }
  function choose(i, quick) {
    const before = stages[step6];
    const same = i === step6;
    step6 = i;
    const to = front() - i * SEG;
    rot.to = to + Math.round((rot.x - to) / 360) * 360;
    arcs.forEach((n, k) => n.classList.toggle('on', k === i));
    tags.forEach((n, k) => n.setAttribute('aria-pressed', String(k === i)));
    const calm = quick || calmNow() || busy;
    if (!same || quick) {
      stages.forEach((x, k) => { x.classList.toggle('open', k === i); all('li', x).forEach((li) => li.classList.remove('lit')); });
      hubText.firstChild.textContent = stages[i].querySelector('h3').textContent;
      hubText.lastChild.textContent = stages[i].querySelector('p').textContent;
      if (!calm) {
        fade([hubText], true, 320, 120).forEach((a) => { a.onfinish = () => a.cancel(); });
        if (slim()) {
          all('li', stages[i]).forEach((li, k) => setTimeout(() => { if (step6 === i) li.classList.add('lit'); }, 330 + k * 34));
          if (before !== stages[i]) { const a = before.lastHeight || stages[i].offsetHeight, b = stages[i].offsetHeight; if (a !== b) stages[i].animate([{ height: a + 'px' }, { height: b + 'px' }], { duration: 320, easing: 'cubic-bezier(.3,0,.1,1)' }); }
        }
      }
      stages[i].lastHeight = stages[i].offsetHeight;
      stages.forEach((x) => { x.lastHeight = stages[i].offsetHeight; });
      if (!calm) signal(all('#tools .spine .flow'), 0);
    }
    aimFan(calm || same ? 0 : 300);
    if (calm) { fanMove.rest(); all('li', stages[i]).forEach((li) => li.classList.add('lit')); return; }
    fanMove.go();
    if (!same) { clearTimeout(choose.t); choose.t = setTimeout(() => signal(fan.filter((w) => w.live).map((w) => w.flow), 0), 900); }
  }
  tagBox.addEventListener('keydown', (e) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    choose((step6 + by + stages.length) % stages.length);
    tags[step6].focus({ preventScroll: true });
  });
  // Turn it by hand. Up and down still scrolls the page on a touch screen.
  const drag = { on: false, moved: false, a: 0, t: 0, v: 0 };
  const angleAt = (e) => { const b = wheel.getBoundingClientRect(); return Math.atan2(e.clientX - b.left - b.width / 2, -(e.clientY - b.top - b.height / 2)) * 180 / Math.PI; };
  wheel.addEventListener('pointerdown', (e) => { if (e.button) return; drag.on = true; drag.moved = false; drag.a = angleAt(e); drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp; drag.v = 0; });
  wheel.addEventListener('pointermove', (e) => {
    if (!drag.on) return;
    if (!drag.moved) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.moved = true; drag.a = angleAt(e); drag.t = e.timeStamp; wheel.setPointerCapture(e.pointerId); wheel.classList.add('held'); }
    let d = angleAt(e) - drag.a;
    d = ((d + 540) % 360) - 180;
    drag.a += d;
    const dt = Math.max(1, e.timeStamp - drag.t);
    drag.v = drag.v * 0.6 + (d / dt) * 0.4;
    drag.t = e.timeStamp;
    rot.x += d; rot.to = rot.x; rot.v = 0; rot.next = null;
    drawFan(false);
  });
  const let6 = (e) => {
    if (!drag.on) return;
    drag.on = false;
    wheel.classList.remove('held');
    if (!drag.moved) return;
    const far = rot.x + (e.timeStamp - drag.t < 60 ? drag.v : 0) * 160;
    rot.v = e.timeStamp - drag.t < 60 ? drag.v * 400 : 0;
    const n = Math.round((front() - far) / SEG), old = rot.x;
    rot.x = far;
    choose(((n % stages.length) + stages.length) % stages.length);
    rot.x = old;
    if (calmNow()) fanMove.rest();
    setTimeout(() => { drag.moved = false; }, 0);
  };
  wheel.addEventListener('pointerup', let6);
  wheel.addEventListener('pointercancel', let6);
  relay.tools = () => { const to = front() - step6 * SEG; fanMove.lay(() => { rot.to = to + Math.round((rot.x - to) / 360) * 360; aimFan(0); }); };
  extra.tools = (put, cores) => fan.filter((w) => w.live).forEach((w) => {
    const start = (cores[0] ? cores[0].getTotalLength() : 0) + 60;
    put([w.case, w.core, ...w.hairs].filter((p) => p.style.display !== 'none'), start, (p) => [[w.from, start], [w.to, start + p.getTotalLength()]]);
  });
  choose(0, true);

  /* ---------- Certificates: a wall of frames, each hanging from the cable ---------- */
  const whole = (d) => String(d) + '-99-99'.slice(String(d).length - 4);
  const certs = (Array.isArray(window.CERTIFICATES) ? window.CERTIFICATES : []).map((c, i) => ({ ...c, i })).sort((a, b) => !!b.star - !!a.star || whole(b.date).localeCompare(whole(a.date)) || a.i - b.i);
  const wall = $('#wall');
  const rest = $('#rest');
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const longDate = (d) => { const [y, m, day] = String(d).split('-'); return (m ? MONTHS[m - 1] + ' ' : '') + (day ? Number(day) + ', ' : '') + y; };
  const picture = (c, alt) => el('img', { src: 'assets/certificates/' + c.image, alt, width: 1600, height: 1132, decoding: 'async', draggable: false });
  certs.forEach((c) => {
    const year = String(c.date).slice(0, 4);
    // Without a picture yet: one line in the list below the wall.
    if (!c.image) { c.li = el('li', {}, el('b', { textContent: c.code }), ' ', el('span', { textContent: c.title }), ' ', el('em', { textContent: c.issuer + ', ' + year })); return; }
    const pic = picture(c, '');
    pic.loading = 'lazy';
    c.btn = el('button', { type: 'button', 'data-plug': 'hang', 'aria-haspopup': 'dialog', on: () => lookAt(c, true) }, el('i', { cls: 'jack' }), el('span', { cls: 'frame' }, pic),
      el('b', { textContent: c.code }), ' ', el('span', { cls: 'ct', textContent: c.title }), ' ', el('span', { cls: 'cm', textContent: c.issuer + ', ' + year }));
    c.li = el('li', {}, c.btn);
    c.btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') sway(c.btn, 1.1, 0); });
  });
  let onWall = [];
  // A frame swings from its socket and comes to rest.
  function sway(n, deg, delay) {
    if (calmNow() || busy || n.getAnimations().length) return;
    n.animate([0, 1, -0.66, 0.38, -0.2, 0.08, 0].map((k) => ({ transform: `rotate(${k * deg}deg)`, easing: 'ease-in-out' })), { duration: 1500, delay });
  }
  function settle() { onWall.forEach((c, i) => { if (!c.li.classList.contains('wait') && c.btn.getBoundingClientRect().top < innerHeight) sway(c.btn, i % 2 ? -1.5 : 1.5, i * 45); }); watchWall(); }
  // Further down, the cable reaches the next row when the reader does, and the frames are hung one by one.
  const wallIO = new IntersectionObserver((es) => {
    if (busy) return;
    const now = es.filter((e) => e.isIntersecting).map((e) => e.target);
    if (!now.length) return;
    now.forEach((li) => { wallIO.unobserve(li); li.classList.remove('wait'); });
    const v = $('#certificates');
    laySpine(v);
    if (calmNow()) return;
    const plugged = all('[data-plug]', v).filter((b) => b.getClientRects().length && !b.closest('.wait'));
    const cases = all('.spine .case', v), cores = all('.spine .core', v), plugs = all('.spine .plug', v);
    now.forEach((li, k) => {
      const i = plugged.indexOf(li.querySelector('[data-plug]') || li);
      if (!cores[i]) return;
      const len = cores[i].getTotalLength(), old = Math.max(0, len - 700);
      [cases[i], cores[i]].forEach((p) => p.animate([{ strokeDasharray: `${old} ${len}` }, { strokeDasharray: `${len} ${len}` }], { duration: 480, delay: k * 70, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'backwards' }));
      pop([plugs[i]], 420 + k * 70);
      li.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 240 + k * 70, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
      const b = li.querySelector('button');
      if (b) setTimeout(() => sway(b, k % 2 ? -1.6 : 1.6, 0), 640 + k * 70);
    });
  }, { rootMargin: '0px 0px -60px 0px' });
  function watchWall() { wallIO.disconnect(); all('.wait', $('#certificates')).forEach((n) => wallIO.observe(n)); }
  function hold(all1) { const line = innerHeight - 40; [...onWall.map((c) => c.li), rest].forEach((n) => n.classList.toggle('wait', !all1 && !calmNow() && n.getBoundingClientRect().top + scrollY > line)); }
  addEventListener('beforeprint', () => { hold(true); });
  function hang(from) {
    const pick = certs.filter((c) => !from || c.issuer === from);
    const list = pick.filter((c) => c.image);
    const bare = pick.filter((c) => !c.image);
    const big = list.length > 5 ? list.find((c) => c.star) || list[0] : null;
    onWall = list.filter((c) => c !== big);
    if (big) onWall.splice(2, 0, big);
    list.forEach((c) => c.li.classList.toggle('large', c === big));
    wall.classList.toggle('few', !big);
    wall.hidden = !list.length;
    wall.replaceChildren(...onWall.map((c) => c.li));
    rest.hidden = !bare.length;
    rest.querySelector('h3').textContent = list.length ? 'More certificates' : 'Certificates';
    rest.querySelector('ul').replaceChildren(...bare.map((c) => c.li));
    hold(shown !== 'certificates');
    laySpine($('#certificates'));
  }
  // The rows below the fold can only be known once the page is on screen.
  relay.arrive = (id) => {
    if (id === 'vendors' && later && later.name) {
      const n = spots.findIndex((v) => v.name === later.name);
      if (slim() && !every) seeAll(true, true);
      if (slim()) chooseVendor(n, true); else if (maker !== n) chooseVendor(n);
      return;
    } if (id === 'certificates') { hold(false); } };
  const issuers = [...new Set(certs.map((c) => c.issuer))];
  function pickIssuer(v) {
    all('button', $('#c-from')).forEach((b, i) => b.setAttribute('aria-pressed', String((['', ...issuers][i]) === v)));
    const open = shown === 'certificates' && !calmNow() && !busy;
    const was = new Map(onWall.map((c) => [c, c.btn.getBoundingClientRect()]));
    hang(v);
    watchWall();
    if (!open) return;
    onWall.forEach((c) => {
      if (c.li.classList.contains('wait')) return;
      const a = was.get(c), b = c.btn.getBoundingClientRect();
      c.li.animate(a && a.width ? [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }] : [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.3,0,.1,1)' });
    });
    const t0 = performance.now();
    const go = () => { if (busy) return; laySpine($('#certificates')); if (performance.now() - t0 < 480) requestAnimationFrame(go); else settle(); };
    go();
  }
  $('#c-from').append(...['', ...issuers].map((v) => el('button', { type: 'button', 'aria-pressed': String(!v), on: () => pickIssuer(v) }, v || 'All', el('i', { textContent: certs.filter((c) => !v || c.issuer === v).length }))));
  hang('');

  /* One certificate up close. It grows out of its frame, can be pulled to the next one, and goes back into its frame. */
  const viewer = $('#viewer');
  const strip3 = el('div', { cls: 'strip3' });
  const shot = el('div', { cls: 'shot' }, strip3);
  const facts = el('div', { cls: 'facts' });
  const arrow = (d) => svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d }));
  const pos = el('span', { cls: 'pos' });
  viewer.append(shot, el('div', { cls: 'side' }, facts, el('div', { cls: 'vbar' },
    el('button', { type: 'button', 'aria-label': 'Previous certificate', on: () => turn(-1) }, arrow('M15 5l-7 7 7 7')), pos,
    el('button', { type: 'button', 'aria-label': 'Next certificate', on: () => turn(1) }, arrow('M9 5l7 7-7 7')),
    el('button', { type: 'button', cls: 'shut', textContent: 'Close', on: () => putBack() }))));
  let seen = null;
  let going = 0;
  const pull = springs((end) => {
    const w = shot.clientWidth + 40;
    const drop = Math.max(0, pullY.x);
    strip3.style.transform = `translate(${pullX.x}px,${pullY.x}px) scale(${1 - Math.min(0.25, drop / 1600)})`;
    viewer.style.setProperty('--dim', String(1 - Math.min(0.75, drop / 420)));
    if (end) viewer.classList.remove('falling');
    if (end && going) { const by = going; going = 0; pullX.x = pullX.to = 0; show3(onWall[(onWall.indexOf(seen) + by + onWall.length) % onWall.length]); strip3.style.transform = ''; }
    else if (going && Math.abs(pullX.x) > w - 1) pullX.x = pullX.to;
  });
  const pullX = pull.add(0, 170, 25), pullY = pull.add(0, 170, 25);
  const here = () => strip3.querySelector('.here > *');
  function show3(c) {
    seen = c;
    const n = onWall.length, i = onWall.indexOf(c);
    const side = (by, cls) => el('div', { cls }, ...(n > 1 || !by ? [picture(onWall[(i + by + n) % n], by ? '' : c.code + ' certificate from ' + c.issuer)] : []));
    strip3.replaceChildren(side(-1, 'prev'), side(0, 'here'), side(1, 'next'));
    tell(c);
  }
  function tell(c) {
    const row = (k, v) => (v ? [el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))] : []);
    facts.replaceChildren(el('h2', { id: 'v-name', textContent: c.code }), el('p', { textContent: c.title }),
      el('dl', {}, ...row('Issued by', c.issuer), ...row('Earned', longDate(c.date)), ...row('Valid until', c.until && longDate(c.until)), ...row('Certificate number', c.number)),
      ...(c.verify ? [el('a', { href: c.verify, target: '_blank', rel: 'noopener noreferrer', textContent: 'Verify with ' + c.issuer })] : []));
    pos.textContent = onWall.indexOf(c) + 1 + ' of ' + onWall.length;
  }
  function turn(by) {
    const n = onWall.length;
    if (n < 2) return;
    if (going) { const last = going; going = 0; pullX.x = pullX.to = 0; pullX.v = 0; show3(onWall[(onWall.indexOf(seen) + last + n) % n]); }
    if (calmNow()) { show3(onWall[(onWall.indexOf(seen) + by + n) % n]); return; }
    going = by;
    tell(onWall[(onWall.indexOf(seen) + by + n) % n]);
    fade([facts], true, 260, 0).forEach((a) => { a.onfinish = () => a.cancel(); });
    pullX.to = -by * (shot.clientWidth + 40);
    pullY.to = 0;
    pull.go();
  }
  const between = (n, a, b, back) => {
    const f = { transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})`, transformOrigin: '0 0' };
    const z = { transform: 'none', transformOrigin: '0 0' };
    return n.animate(back ? [z, f] : [f, z], { duration: back ? 280 : 460, easing: 'cubic-bezier(.25,0,.1,1)', fill: back ? 'forwards' : 'none' });
  };
  function lookAt(c, grows) {
    const start = c.btn.querySelector('img').getBoundingClientRect();
    going = 0; pullX.x = pullX.to = pullY.x = pullY.to = 0;
    strip3.style.transform = '';
    viewer.style.setProperty('--dim', '1');
    show3(c);
    viewer.classList.remove('leaving', 'falling');
    if (!viewer.open) viewer.showModal();
    if (calmNow()) return;
    if (grows) between(here(), start, here().getBoundingClientRect());
    fade([facts], true, 300, 200).forEach((a) => { a.onfinish = () => a.cancel(); });
  }
  function putBack() {
    if (viewer.classList.contains('leaving')) return;
    if (going) { const last = going; going = 0; show3(onWall[(onWall.indexOf(seen) + last + onWall.length) % onWall.length]); pullX.x = pullX.to = 0; pull.rest(); }
    const c = seen;
    const done = () => { if (viewer.open) viewer.close(); viewer.classList.remove('leaving', 'falling'); c.btn.focus({ preventScroll: true }); };
    if (c.li.classList.contains('wait')) { c.li.classList.remove('wait'); laySpine($('#certificates')); }
    c.btn.scrollIntoView({ block: 'nearest' });
    if (calmNow()) { done(); return; }
    viewer.classList.add('leaving');
    const n = here(), b = n.getBoundingClientRect();
    strip3.style.transform = '';
    const flat = n.getBoundingClientRect(), to = c.btn.querySelector('img').getBoundingClientRect();
    const f = (q) => ({ transform: `translate(${q.left - flat.left}px,${q.top - flat.top}px) scale(${q.width / flat.width})`, transformOrigin: '0 0' });
    n.animate([f(b), f(to)], { duration: 300, easing: 'cubic-bezier(.25,0,.1,1)', fill: 'forwards' }).onfinish = () => { done(); sway(c.btn, 1.4, 0); };
  }
  viewer.addEventListener('cancel', (e) => { e.preventDefault(); putBack(); });
  viewer.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); });
  // Pull sideways for the next one, pull down to close. It follows the hand and keeps its speed.
  const grip = { on: false, axis: '' };
  shot.addEventListener('pointerdown', (e) => {
    if (e.button || grip.on || going) return;
    Object.assign(grip, { on: true, id: e.pointerId, axis: '', x: e.clientX, y: e.clientY, t: e.timeStamp, vx: 0, vy: 0, lx: e.clientX, ly: e.clientY, pic: e.target.closest('img') });
  });
  shot.addEventListener('pointermove', (e) => {
    if (!grip.on || e.pointerId !== grip.id) return;
    const dx = e.clientX - grip.x, dy = e.clientY - grip.y;
    if (!grip.axis) { if (Math.hypot(dx, dy) < 8) return; grip.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'; shot.setPointerCapture(e.pointerId); shot.classList.add('held'); viewer.classList.toggle('falling', grip.axis === 'y'); }
    const dt = Math.max(1, e.timeStamp - grip.t);
    grip.vx = grip.vx * 0.5 + (e.clientX - grip.lx) / dt * 500; grip.vy = grip.vy * 0.5 + (e.clientY - grip.ly) / dt * 500;
    grip.lx = e.clientX; grip.ly = e.clientY; grip.t = e.timeStamp;
    if (grip.axis === 'x') pullX.x = pullX.to = onWall.length > 1 ? dx : dx / 4;
    else pullY.x = pullY.to = dy > 0 ? dy : dy / 4;
    strip3.style.transform = `translate(${pullX.x}px,${pullY.x}px) scale(${1 - Math.min(0.25, Math.max(0, pullY.x) / 1600)})`;
    viewer.style.setProperty('--dim', String(1 - Math.min(0.75, Math.max(0, pullY.x) / 420)));
  });
  const letGo = (e) => {
    if (!grip.on || e.pointerId !== grip.id) return;
    grip.on = false;
    shot.classList.remove('held');
    if (!grip.axis) { if (e.type === 'pointerup' && !grip.pic) putBack(); return; }
    const fresh = e.timeStamp - grip.t < 80;
    if (grip.axis === 'y' && (pullY.x > 110 || (fresh && grip.vy > 700))) { putBack(); return; }
    const by = onWall.length > 1 && grip.axis === 'x' && (Math.abs(pullX.x) > shot.clientWidth * 0.28 || (fresh && Math.abs(grip.vx) > 450)) ? -Math.sign(pullX.x) : 0;
    pullX.v = fresh ? grip.vx : 0;
    if (by) { const v = pullX.v; turn(by); pullX.v = v; } else { pullX.to = pullY.to = 0; pull.go(); }
  };
  shot.addEventListener('pointerup', letGo);
  shot.addEventListener('pointercancel', letGo);
  addEventListener('hashchange', () => { if (viewer.open) { viewer.close(); viewer.classList.remove('leaving'); } });

  // These need the certificate list, so they start here.
  chooseTech(0, true);
  let wasSlim = slim();
  const pageRO = new ResizeObserver(() => {
    if (slim() !== wasSlim) { wasSlim = slim(); trail.replaceChildren(); $('#vendors .top').append(trail); if (every) seeAll(false, true); else chooseTech(tech, true); }
  });
  pageRO.observe(loom);
  listProjects();
  // One line of evidence on the front page, counted from the lists.
  const proof = $('#proof');
  [[projects.length, 'projects', 'projects'], [new Set(projects.map((p) => p.sector)).size, 'sectors', 'projects'], [certs.length, 'certificates', 'certificates'], [spots.length, 'vendors', 'vendors']]
    .forEach(([n, word, to]) => proof.append(el('a', { href: '#' + to, 'data-k': to, textContent: n + ' ' + word })));
  proof.hidden = false;

  /* ---------- Lab: the network that leads to every exercise ---------- */
  const net6 = $('#l-start');
  const devs = {};
  all('.dev', net6).forEach((d) => { devs[d.dataset.open] = d; });
  const links6 = [['l-attack', 'l-net'], ['l-net', 'l-rules'], ['l-rules', 'l-waf'], ['l-waf', 'l-map'], ['l-net', 'l-fault']].map(([a, b]) => ({ a: devs[a], b: devs[b], down: b === 'l-fault' }));
  const netBox = ropeBox(net6.querySelector('.lines'));
  links6.forEach((w) => Object.assign(w, rope(netBox, 1)));
  relay.lab = () => {
    if (!net6.offsetWidth) return;
    const small = slim();
    links6.forEach((w, i) => {
      const A = seat(w.a, net6), B = seat(w.b, net6);
      let p, q;
      if (small && !w.down) { p = [A.x + A.w / 2, A.y + A.h]; q = [B.x + B.w / 2, B.y]; }
      else if (w.down && !small) { p = [A.x + A.w / 2, A.y + A.h]; q = [B.x + B.w / 2, B.y]; } else { p = [A.x + A.w, A.y + A.h / 2]; q = [B.x, B.y + B.h / 2]; }
      const dx = q[0] - p[0], dy = q[1] - p[1];
      const d = (o) => (small !== w.down ? `M${p}C${p[0] + o} ${p[1] + dy * 0.6} ${q[0] + o} ${q[1] - dy * 0.6} ${q}` : `M${p}C${p[0] + dx * 0.6} ${p[1] + o} ${q[0] - dx * 0.6} ${q[1] + o} ${q}`);
      [w.case, w.core, w.flow].forEach((n) => n.setAttribute('d', d(0)));
      w.hairs[0].setAttribute('d', d(small ? 10 : 22 * (i % 2 ? -1 : 1)));
      [[w.from, p], [w.to, q]].forEach(([n, z]) => { n.setAttribute('cx', z[0]); n.setAttribute('cy', z[1]); });
      const ok = w.a.classList.contains('done') && w.b.classList.contains('done');
      [w.core, w.from, w.to].forEach((n) => n.classList.toggle('ok', ok));
    });
  };
  addEventListener('labdone', () => relay.lab());
  extra.lab = (put, cores) => {
    if (!net6.offsetWidth) return;
    let at0 = (cores[0] ? cores[0].getTotalLength() : 0);
    const starts = {};
    links6.forEach((w, i) => {
      const at1 = i === 4 ? starts[1] : at0 + 70;
      starts[i] = at1;
      const len = w.core.getTotalLength();
      put([w.case, w.core, ...w.hairs], at1, () => [[w.from, at1], [w.to, at1 + len]]);
      if (i < 4) at0 = at1 + len;
    });
  };
  // Light runs through the network once, then it rests.
  function pulse() { links6.forEach((w, i) => signal([w.flow], (i === 4 ? 2 : i) * 260)); }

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
    if (innerWidth <= 900) scrollTo({ top: scrollY + $('#send').getBoundingClientRect().top - 82, behavior: still.matches ? 'auto' : 'smooth' });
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
      // On a small screen, keep the place where it ended above the answer.
      if (innerWidth <= 900) {
        const q = new DOMPoint(track.getPointAtLength(len).x, track.getPointAtLength(len).y).matrixTransform(track.getScreenCTM());
        const over = q.y - ($('.verdict').getBoundingClientRect().top - 46);
        if (over > 0) scrollBy({ top: over, behavior: 'smooth' });
      }
    };
    frame = requestAnimationFrame(step);
  }
  // On a small screen the result stays in view at the bottom while the drawing scrolls.
  const placeVerdict = () => { const box = innerWidth <= 900 ? $('#l-attack') : $('#l-attack .console'); if ($('.verdict').parentNode !== box) box.append($('.verdict')); };
  placeVerdict();
  addEventListener('resize', placeVerdict);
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
    const was = new Map(all('#rules li').map((n) => [n.dataset.r, n.getBoundingClientRect().top]));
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
      return el('li', { cls: r.on ? '' : 'off', 'data-r': r.k }, el('span', { cls: 'num', textContent: i + 1 }), el('div', { cls: 'txt' }, el('b', { textContent: q.n }), line), sw, el('div', { cls: 'mv' }, up, dn));
    }));
    // A rule that moves slides to its new place, and the others make room.
    if (focus && !calmNow()) all('#rules li').forEach((n) => {
      const d = was.get(n.dataset.r) - n.getBoundingClientRect().top;
      if (d) n.animate([{ transform: `translateY(${d}px)`, zIndex: n.dataset.r === focus[0] ? 2 : 1 }, { transform: 'none', zIndex: n.dataset.r === focus[0] ? 2 : 1 }], { duration: 300, easing: 'cubic-bezier(.3,0,.1,1)' });
    });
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
    $('#mini').replaceChildren(el('b', { textContent: ok + ' of ' + T.length }), ...all('#tests li').map((n) => { const i = el('i', { cls: n.className }); i.append(n.querySelector('svg').cloneNode(true)); return i; }));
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

  /* ---------- Education: one journey on one cable, newest first. A study at the same time is a side branch ---------- */
  const lanes = $('#lanes');
  const laneSvg = lanes.querySelector('.run');
  const nowAt = (() => { const d = new Date(); return d.getFullYear() + (d.getMonth() + d.getDate() / 31) / 12; })();
  const study = all('.lane', lanes).map((n) => ({ n, side: n.classList.contains('beside'), b: n.querySelector('button'), pane: n.querySelector('.deep'), from: Number(n.dataset.from), to: n.dataset.to === 'now' ? nowAt : Number(n.dataset.to) }));
  const FIRST = Math.floor(Math.min(...study.map((s) => s.from)));
  const LAST = Math.ceil(nowAt);
  const ticks = [];
  for (let y = LAST - 1; y >= FIRST; y--) ticks.push({ y, n: el('span', { cls: (LAST - 1 - y) % 2 ? 'tick odd' : 'tick', 'aria-hidden': 'true', textContent: y }) });
  lanes.prepend(...ticks.map((t) => t.n));
  const built = study.find((s) => s.n.querySelector('[data-at]'));
  const bits = all('[data-at]', built.n).map((li, i) => ({ li, at: Number(li.dataset.at), b: el('button', { type: 'button', cls: 'dot', 'aria-label': li.querySelector('b').textContent, on: () => { if (picked3 !== built) openStudy(built, true); mark3(i); } }) }));
  const mark3 = (i) => bits.forEach((q, n) => { q.li.classList.toggle('on', n === i); q.b.classList.toggle('on', n === i); });
  lanes.append(...bits.map((q) => q.b));
  lanes.classList.add('live');
  const laneBox = ropeBox(laneSvg);
  study.forEach((s) => { s.rope = rope(laneBox, 2); });
  study.forEach((s) => { s.twig = s.side ? ['case', 'core'].map((c) => svg('path', { class: c })) : []; s.plug = svg('rect', { class: 'plug' }); laneSvg.append(...s.twig, s.plug); });
  let picked3 = study[0];
  const setPath = (w, d, hair) => { [w.case, w.core, w.flow].forEach((n) => n.setAttribute('d', d)); w.hairs.forEach((n, i) => n.setAttribute('d', hair ? hair(i) : d)); };
  const ends = (w, a, b) => [[w.from, a], [w.to, b]].forEach(([n, q]) => { n.setAttribute('cx', q[0]); n.setAttribute('cy', q[1]); });
  // Time runs to the right, newest first.
  function drawLanes() {
    if (!lanes.offsetWidth) return;
    const small = slim();
    const L = lanes.getBoundingClientRect();
    // The branch hangs on the study it ran beside, so it needs no line of its own from the portrait.
    study.forEach((s) => { if (s.side) delete s.b.dataset.plug; else s.b.dataset.plug = 'left'; s.plug.style.display = small && !s.side ? 'none' : ''; s.twig.forEach((n) => { n.style.display = small && s.side ? '' : 'none'; }); });
    if (small) {
      // Every study is a card with the same time scale, so cards can be compared from top to bottom.
      const C = seat(study[0].b, lanes);
      const x0 = C.x + 34, W = C.w - 34 - 24;
      const at = (t) => x0 + (nowAt - t) / (nowAt - FIRST - 0.5) * W;
      ticks.forEach((t) => { t.n.style.transform = `translate(${at(Math.max(FIRST + 0.62, Math.min(nowAt - 0.22, t.y + 0.5)))}px,0) translateX(-50%)`; });
      study.forEach((s) => {
        const B = seat(s.b, lanes), x1 = at(s.to), x2 = at(s.from), y = B.y + B.h - 19;
        s.at = [x1, y];
        if (s.side) {
          const jx = B.x, jy = B.y + B.h / 2;
          s.twig.forEach((n) => n.setAttribute('d', run([[C.x + 12, B.y - 12], [C.x + 12, jy], [jx, jy]], 10)));
          Object.entries({ x: jx - 9, y: jy - 8, width: 18, height: 16, rx: 3 }).forEach(([k, v]) => s.plug.setAttribute(k, v));
        }
        setPath(s.rope, `M${x1} ${y}H${x2}`, (h) => `M${x1} ${y}C${x1 + (x2 - x1) * 0.3} ${y + [6, -6][h]} ${x1 + (x2 - x1) * 0.7} ${y + [-6, 6][h]} ${x2} ${y}`);
        ends(s.rope, [x1, y], [x2, y]);
      });
      bits.forEach((q) => { q.b.tabIndex = -1; q.b.setAttribute('aria-hidden', 'true'); });
      bits.forEach((q) => { q.b.style.transform = `translate(${at(q.at) - 13}px,${built.at[1] - 13}px)`; });
      return;
    }
    const W = L.width - 8;
    const at = (t) => (nowAt + 0.06 - t) / (nowAt + 0.06 - FIRST - 0.55) * W;
    ticks.forEach((t) => { t.n.style.transform = `translate(${at(Math.max(FIRST + 0.74, Math.min(nowAt - 0.45, t.y + 0.5)))}px,0) translateX(-50%)`; });
    const main = study.filter((s) => !s.side);
    study.forEach((s) => {
      const next = s.side ? null : main[main.indexOf(s) + 1];
      s.b.style.setProperty('--x', at(s.to) + 'px');
      s.b.style.setProperty('--w', (next ? at(next.to) : W + 8) - at(s.to) - 34 * u + 'px');
    });
    study.forEach((s) => {
      const x1 = at(s.to), x2 = at(s.from), B = seat(s.b, lanes);
      const y = s.side ? B.y + 19 * u : B.y + B.h - 19 * u;
      s.at = [x1, y];
      Object.entries({ x: x1 - 10 * u, y: y - 9 * u, width: 20 * u, height: 18 * u, rx: 3 * u }).forEach(([k, v]) => s.plug.setAttribute(k, v));
      if (s.side) {
        // It starts where the other study starts, and ends on its own.
        const top = main[0].at[1], k = Math.min(60 * u, (x2 - x1) * 0.6);
        const d = `M${x1} ${y}H${x2 - k}C${x2 - k * 0.4} ${y} ${x2 - k * 0.6} ${top} ${x2} ${top}`;
        setPath(s.rope, d, (h) => `M${x1} ${y}C${x1 + 20 * u} ${y + [10, -8][h]} ${x2 - k * 0.5} ${y + [8, -10][h]} ${x2} ${top}`);
        ends(s.rope, [x1, y], [x2, top]);
        return;
      }
      setPath(s.rope, `M${x1} ${y}H${x2}`, (h) => `M${x1} ${y}C${x1 + (x2 - x1) * 0.3} ${y + [13, -12][h]} ${x1 + (x2 - x1) * 0.7} ${y + [-12, 13][h]} ${x2} ${y}`);
      ends(s.rope, [x1, y], [x2, y]);
    });
    bits.forEach((q) => { q.b.tabIndex = 0; q.b.removeAttribute('aria-hidden'); });
    bits.forEach((q) => { q.b.style.transform = `translate(${at(q.at) - 14 * u}px,${built.at[1] - 14 * u}px)`; });
  }
  const feedOf = (s) => study.filter((x) => x.b.dataset.plug).indexOf(s.b.dataset.plug ? s : study[study.indexOf(s) - 1]);
  const lightLane = () => study.forEach((s) => { const on = s.b.getAttribute('aria-expanded') === 'true'; const w = s.rope; [w.case, w.core, ...w.hairs, w.from, w.to].forEach((n) => n.classList.toggle('lit', on)); });
  function openStudy(s, keep) {
    const was = picked3;
    if (!keep || s !== built) mark3(-1);
    if (slim()) {
      const open = keep || s.b.getAttribute('aria-expanded') === 'false';
      const hold3 = pin(s.b);
      study.forEach((x) => { if (x !== s && x.b.getAttribute('aria-expanded') === 'true') unfold(x.pane, false); x.b.setAttribute('aria-expanded', String(x === s && open)); });
      unfold(s.pane, open);
      if (calmNow()) hold3();
      picked3 = s;
      lightLane();
      if (open) signal([all('#education .spine .flow')[feedOf(s)], s.rope.flow].filter(Boolean), 120);
      return;
    }
    if (s === was && s.b.getAttribute('aria-expanded') === 'true') return;
    picked3 = s;
    study.forEach((x) => { stopFold(x.pane); x.b.setAttribute('aria-expanded', String(x === s)); x.pane.hidden = x !== s; });
    lightLane();
    laySpine($('#education'));
    if (calmNow() || busy) return;
    enter([...s.pane.children], 'translateX(' + (s.at[0] > (was.at || [0])[0] ? 26 : -26) + 'px)', 0);
    const line = all('#education .spine .flow')[feedOf(s)];
    signal([line, s.rope.flow].filter(Boolean), 0);
  }
  study.forEach((s) => s.b.addEventListener('click', () => openStudy(s)));
  relay.education = drawLanes;
  extra.education = (put, cores) => {
    study.forEach((s) => {
      const c = cores[feedOf(s)], start = c ? c.getTotalLength() : 0;
      if (s.side && slim()) put(s.twig, start, () => []);
      put([s.rope.case, s.rope.core, ...s.rope.hairs], start, (p) => [[s.rope.from, start], [s.plug, start], [s.rope.to, start + p.getTotalLength()]]);
    });
  };
  // The layout decides first what is open: the newest study on a wide screen, nothing on a small one.
  const startStudy = () => { study.forEach((s, i) => { stopFold(s.pane); const on = !slim() && !i; s.b.setAttribute('aria-expanded', String(on)); s.pane.hidden = !on; }); picked3 = study[0]; lightLane(); };
  startStudy();
  let eduSlim = slim();
  addEventListener('resize', () => { if (slim() !== eduSlim) { eduSlim = slim(); startStudy(); laySpine($('#education')); } });

  /* ---------- Contact: choose what it is about, and the line is connected ---------- */
  // Assembled here so simple address harvesters do not find it in the HTML.
  const addr = ['sectiofatkhulhaq', 'gmail.com'].join('@');
  const DRAFTS = {
    en: [['A network security role', 'Hi Sectio,\n\nWe are looking for a network security engineer for [role] at [company]. Would you be open to a short call this week?\n\n[Your name]'],
      ['A network security project', 'Hi Sectio,\n\nWe are planning [project] and want to finish it by [date]. Could you help us plan or deliver it?\n\n[Your name]'],
      ['A question about network security', 'Hi Sectio,\n\nI would like your view on [topic]. This is our situation: [a few words].\n\n[Your name]']],
    id: [['Posisi network security', 'Halo Sectio,\n\nKami mencari network security engineer untuk posisi [posisi] di [perusahaan]. Apakah Anda bersedia ngobrol singkat minggu ini?\n\n[Nama Anda]'],
      ['Proyek network security', 'Halo Sectio,\n\nKami merencanakan [proyek] dan ingin selesai pada [tanggal]. Bisakah Anda membantu merencanakan atau mengerjakannya?\n\n[Nama Anda]'],
      ['Pertanyaan soal network security', 'Halo Sectio,\n\nSaya ingin meminta pendapat Anda soal [topik]. Kondisi kami saat ini: [singkat saja].\n\n[Nama Anda]']]
  };
  const talk = $('#talk');
  const why = all('#why button');
  const sheet = $('#sheet');
  const msg = $('#msg');
  const ways = all('#ways .way');
  const mail = $('#mail');
  mail.textContent = addr;
  mail.href = 'mailto:' + addr;
  const own = [null, null, null]; // what the visitor wrote, per subject
  let topic = 0, way = 0, typing = 0;
  const inLang = () => DRAFTS[root.lang === 'id' ? 'id' : 'en'][topic];
  const full = () => own[topic] === null ? inLang()[1] : own[topic];
  // Many computers have no email app set up, so the message can also open in webmail.
  const address = () => {
    const s = encodeURIComponent(inLang()[0]), b = encodeURIComponent(full().replace(/\n/g, '\r\n')), t = encodeURIComponent(addr);
    const to = { gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${t}&su=${s}&body=${b}`, outlook: `https://outlook.office.com/mail/deeplink/compose?to=${t}&subject=${s}&body=${b}`, app: `mailto:${addr}?subject=${s}&body=${b}` };
    all('#mails a').forEach((a) => { a.href = to[a.dataset.m]; });
  };
  function write(quick) {
    cancelAnimationFrame(typing);
    typing = 0;
    const text = full();
    address();
    if (quick || calmNow() || busy || own[topic] !== null) { msg.value = text; return; }
    const t0 = performance.now() + 220;
    const go = (now) => {
      const n = Math.ceil(text.length * Math.min(1, Math.max(0, now - t0) / 620));
      msg.value = text.slice(0, n);
      typing = n < text.length ? requestAnimationFrame(go) : 0;
    };
    msg.value = '';
    typing = requestAnimationFrame(go);
  }
  msg.addEventListener('focus', () => { if (typing) write(true); });
  // A click on a [blank] selects all of it, so typing fills it in.
  msg.addEventListener('click', () => {
    if (msg.selectionStart !== msg.selectionEnd) return;
    const i = msg.selectionStart;
    for (const m of msg.value.matchAll(/\[[^\]\n]*\]/g)) if (i > m.index && i < m.index + m[0].length) { msg.setSelectionRange(m.index, m.index + m[0].length); return; }
  });
  msg.addEventListener('input', () => { own[topic] = msg.value; address(); });
  // Three cables: portrait to subject, subject to message, message to the way it is sent.
  const cordBox = ropeBox(talk.querySelector('.cord'));
  const cordMove = springs(() => drawCord());
  const cords = [rope(cordBox, 2), rope(cordBox, 2)];
  const yWhy = cordMove.add(0, 165, 19), yWay = cordMove.add(0, 165, 19);
  function drawCord() {
    if (!talk.offsetWidth) return;
    const V = $('#contact').getBoundingClientRect(), T = talk.getBoundingClientRect(), small = slim();
    const W = seat(why[0].parentNode, talk), S = seat(sheet, talk), Z = seat(ways[0].parentNode, talk);
    const jack = why[0].querySelector('.jack').getBoundingClientRect();
    const x0 = parseFloat(getComputedStyle($('#contact .body')).paddingLeft) + 20 * u;
    const x = jack.left + jack.width / 2 - V.left, y = T.top - V.top + yWhy.x;
    const edge = $('#contact .deck').getBoundingClientRect().bottom - V.top;
    const g = (...kids) => svg('g', { class: 'wire' }, ...kids);
    const lines = [run([[x0, -8], [x0, y], [x, y]], 16)];
    if (small) lines.push(run([[x0, -8], [x0, T.top - V.top + S.y + 30], [T.left - V.left + S.x, T.top - V.top + S.y + 30]], 16), run([[x0, -8], [x0, T.top - V.top + yWay.x], [T.left - V.left + Z.x, T.top - V.top + yWay.x]], 16));
    $('#contact .spine').replaceChildren(...lines.map((d) => g(svg('path', { class: 'case', d }))),
      ...lines.map((d, i) => g(svg('path', { class: 'core', d }), i ? svg('rect', { class: 'plug', x: T.left - V.left + (i === 1 ? S.x : Z.x) - 7, y: T.top - V.top + (i === 1 ? S.y + 30 : yWay.x) - 9, width: 14, height: 18, rx: 3 }) : svg('rect', { class: 'plug', x: x - 10, y: y - 9, width: 20, height: 18, rx: 3 }))),
      ...lines.map((d) => g(svg('path', { class: 'flow', d }))), g(svg('rect', { class: 'collar', x: x0 - 13 * u, y: edge - 9 * u, width: 26 * u, height: 12 * u, rx: 3 * u })));
    const mid = S.y + S.h / 2;
    [[cords[0], W.x + W.w, yWhy.x, S.x, mid, yWhy.v], [cords[1], S.x + S.w, mid, Z.x, yWay.x, yWay.v]].forEach(([w, a, b, c, d, v]) => {
      [w.case, w.core, w.flow, ...w.hairs, w.from, w.to].forEach((n) => { n.style.display = small ? 'none' : ''; });
      const m = c - a, sag = Math.max(-60, Math.min(60, v * 0.06));
      const path = (o) => `M${a} ${b}C${a + m * 0.6} ${b - sag + o} ${c - m * 0.6} ${d + sag - o} ${c} ${d}`;
      [w.case, w.core, w.flow].forEach((n) => n.setAttribute('d', path(0)));
      w.hairs.forEach((n, i) => n.setAttribute('d', path([26, -20][i])));
      [[w.from, a, b], [w.to, c, d]].forEach(([n, p, q]) => { n.setAttribute('cx', p); n.setAttribute('cy', q); });
    });
  }
  function aimCord() {
    const a = seat(why[topic], talk), b = seat(ways[way], talk);
    yWhy.to = a.y + a.h / 2;
    yWay.to = b.y + (slim() ? Math.min(30, b.h / 2) : b.h / 2);
  }
  function about(i, quick) {
    topic = i;
    why.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    write(quick);
    aimCord();
    if (quick) cordMove.rest(); else { cordMove.go(); setTimeout(() => signal([...all('#contact .spine .flow').slice(0, 1), cords[0].flow], 0), 420); }
  }
  function sendBy(i) {
    if (i === way) return;
    way = i;
    ways.forEach((n, k) => n.classList.toggle('on', k === i));
    aimCord();
    cordMove.go();
  }
  why.forEach((b, i) => b.addEventListener('click', () => { if (i !== topic) about(i); }));
  ways.forEach((n, i) => { n.addEventListener('pointerenter', () => sendBy(i)); n.addEventListener('focusin', () => sendBy(i)); });
  ways[0].classList.add('on');
  const copyText = async (b, text, ok, again, pickFrom) => {
    try { await navigator.clipboard.writeText(text); b.textContent = ok; } catch (e) { pickFrom(); b.textContent = 'Selected, press Ctrl+C'; }
    setTimeout(() => { b.textContent = again; }, 2600);
  };
  $('#copy').addEventListener('click', (e) => copyText(e.currentTarget, addr, 'Copied', 'Copy', () => getSelection().selectAllChildren(mail)));
  $('#send-in').addEventListener('click', (e) => {
    if (typing) write(true);
    // The tab must open in the same moment as the click, or the browser blocks it.
    copyText(e.currentTarget, full(), 'Message copied, paste it there', 'Copy message and open', () => msg.select());
    window.open('https://www.linkedin.com/in/sectiofatkhul', '_blank', 'noopener,noreferrer');
  });
  ['#why', '#sheet', '#mails', '#with', '#copy', '#send-in'].forEach((q) => { $(q).hidden = false; });
  relay.contact = () => cordMove.lay(aimCord);
  extra.contact = (put, cores) => {
    if (slim()) return;
    let at0 = cores[0].getTotalLength() + 120;
    cords.forEach((w) => { const start = at0, len = w.core.getTotalLength(); put([w.case, w.core, ...w.hairs], start, () => [[w.from, start], [w.to, start + len]]); at0 += len + 160; });
  };
  about(0, true);
  addEventListener('langchange', () => { if (own[topic] === null) write(true); else address(); });
  $('#labend a').addEventListener('click', () => about(2, true));
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-ask]'); if (a && topic !== +a.dataset.ask) about(+a.dataset.ask, true); });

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
    'show education': ['Schools and degrees', () => study.forEach((s) => { const t = (q) => s.n.querySelector(q).textContent; say(t('.t') + '\n  ' + t('.deg') + ', ' + t('.gp')); })],
    'show tools': ['Tools by task', () => stages.forEach((s) => say(s.querySelector('h3').textContent + '\n  ' + all('li', s).map((b) => b.textContent).join(', ')))],
    'show vendors': ['Vendors by technology', () => vendors.forEach((v) => say(v[0].padEnd(14) + v[2]))],
    'show certificates': ['Certificates', () => certs.forEach((c) => say(String(c.date).slice(0, 4) + '  ' + c.issuer.padEnd(17) + c.code.padEnd(7) + c.title))],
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
    if (!calmNow()) {
      const a = $('#cli-open').getBoundingClientRect(), b = cli.getBoundingClientRect();
      if (a.width) cli.animate([{ opacity: 0, transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(.08)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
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
    if (cli.open || viewer.open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape' && shown) { toTop = true; location.hash = 'home'; }
    if (e.key === '/') { e.preventDefault(); openCli(); }
  });

  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k' && !viewer.open) { e.preventDefault(); if (cli.open) cli.close(); else openCli(); }
  });

  // Names change length in another language, so everything that was measured is measured again.
  addEventListener('langchange', () => {
    if (busy) busy();
    layCables();
    N.same = '';
    buildNet();
    placeMark(true);
    if (shown) { const v = document.getElementById(shown); laySpine(v); all('.year', v).forEach(wireYear); }
    if (!calmNow()) $('main').animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
  });

  // The bar is clear at the top of a page and turns to frosted glass once content slides under it.
  const frost = () => document.body.classList.toggle('scrolled', scrollY > 12);
  addEventListener('scroll', frost, { passive: true });
  frost();

  /* ---------- Light that follows the pointer across the glass panels ---------- */
  const GLASS = '.pmore,.hd button,.deep,.mailbox,.reach a,#jobpane,.console,.rules>div,.pair>div,.wideb,.site,#svc button,#pview,.sheet,.way,.why button,.dev,.rest';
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
