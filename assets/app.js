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
  const uplink = svg('g', { class: 'uplink' }, svg('path', { class: 'case' }), svg('path', { class: 'core' }), svg('path', { class: 'flow' }));
  const hub = svg('g', { class: 'hub' }, svg('rect', { class: 'box', rx: 6 }),
    ...ports.map((p) => svg('rect', { class: 'lamp', 'data-k': p.hash.slice(1), width: 10, height: 10, rx: 2 })));
  cables.prepend(uplink);
  spinTo('lab');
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
  const LIGHT = { projects: [1, .85, .12], experience: [.42, .55, 1], education: [.24, .86, .55], vendors: [1, .55, .24], tools: [.73, .88, .29], certificates: [.94, .27, .62], contact: [1, .66, .79], lab: [.21, .8, .78] };
  const FLIGHT = 900;
  const cam = { nav: 0, flow: 4, warp: 0, push: 0, dir: 1, side: 0, rest: 0, y: 0, lead: null, tint: [.21, .8, .78], w: 1, h: 1 };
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
    s.power = mix(1, wide ? 0.22 : 0.16, go) + cam.warp * 0.7;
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
    const travel = cam.flow * 420;
    const common = (u) => {
      gl.uniform2f(u.size, cam.w, cam.h);
      gl.uniform2f(u.mid, s.mid[0], s.mid[1]);
      gl.uniform2f(u.rot, N.rx * (1 - s.go) + cam.side * cam.warp, N.ry * (1 - s.go));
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
    gl.uniform1f(u.shape, s.go);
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
  function buildNet() {
    const H = home.getBoundingClientRect();
    if (!H.width || home.classList.contains('under')) return;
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
    cam.nav = cam.lead !== null ? cam.lead : to > cam.nav ? Math.min(to, cam.nav + dt * 1000 / FLIGHT) : Math.max(to, cam.nav - dt * 1000 / FLIGHT);
    cam.push *= Math.exp(-dt * 3.6);
    cam.warp += (cam.push - cam.warp) * Math.min(1, dt * 8);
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
  // Enter or leave a section: a burst of speed through the fibre.
  function fly(dir, side) {
    cam.dir = dir; cam.side = side || 0; cam.rest = 1;
    if (moving && !still.matches) { cam.push = 0.9; wake(); return; }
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
  tb.addEventListener('click', () => paint());
  document.fonts.ready.then(buildNet);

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
  document.fonts.ready.then(() => placeMark(true));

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
    if (v.id === 'vendors') wires.forEach((w) => {
      const at = cores[w.ji] ? cores[w.ji].getTotalLength() : 0;
      put([w.case, w.core, ...w.hairs], at, (p) => [[w.from, at], [w.to, at + p.getTotalLength()]]);
    });
    return set;
  }
  function homeSet() {
    const up = innerWidth > 900 ? uplink.querySelector('.core').getTotalLength() : 0;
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
  const contents = (v) => all(':scope > .top, :scope > .deck, :scope > .body > *:not(.plist):not(.loom), .year > *:not(svg), .loom > *:not(svg)', v).filter((n) => n.getClientRects().length);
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
    laySpine(v);
    all('.year', v).forEach(wireYear);
    drawLoom();
    if (calm) { spinTo(next); if (cam.w) fly(1); return; }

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
      signal(all('.spine .flow', v).slice(0, 1), 60);
    });
  }
  $('.me').addEventListener('click', () => { toTop = true; });
  addEventListener('hashchange', route);

  /* ---------- Pick one, see one ---------- */
  all('[data-tabs]').forEach((box) => {
    const btns = all('[data-for]', box);
    const pick = (b) => btns.forEach((x) => {
      x.setAttribute('aria-pressed', String(x === b));
      document.getElementById(x.dataset.for).hidden = x !== b;
    });
    const menu = all('[data-open]', box);
    const open = (b) => {
      pick(b);
      box.classList.toggle('picked-one', !!b);
      laySpine(box);
      if (b) b.parentNode.scrollLeft = b.offsetLeft - b.parentNode.offsetLeft - 8;
      const pane = $(b ? '#' + b.dataset.for : '#l-start');
      if (!calmNow() && !busy) pane.animate([{ opacity: 0, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.15,.7,.2,1)' });
    };
    btns.forEach((b) => b.addEventListener('click', () => open(b)));
    menu.forEach((m) => m.addEventListener('click', () => { const b = btns.find((x) => x.dataset.for === m.dataset.open); open(b); scrollTo(0, 0); b.focus({ preventScroll: true }); }));
    $('#lab-all').addEventListener('click', () => { const b = btns.find((x) => x.getAttribute('aria-pressed') === 'true'); open(null); menu.find((m) => m.dataset.open === b.dataset.for).focus({ preventScroll: true }); });
    pick(null);
  });

  /* ---------- Projects: search, filter, open ---------- */
  const projects = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];
  const lastYear = (p) => (String(p.year).match(/\d{4}/g) || ['']).pop();
  const PAGE = 8;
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
      const text = [p.year, p.title, p.sector, p.type, p.about, p.tech, ...p.solution, ...p.work, ...(p.steps || []).flat(), p.result || ''].map((x) => x + ' ' + inIndonesian(String(x))).join(' ').toLowerCase();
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
      const hang = b.dataset.plug === 'hang';
      const above = hang || (b.dataset.plug === 'top' && innerWidth > 900);
      const lift = hang ? (innerWidth > 900 ? 36 : 25) : 48;
      const x = (jack ? k.left + k.width / 2 : k.left) - V.left;
      const y = (jack || k.height < 260 ? k.top + k.height / 2 : k.top + 42) - V.top;
      return { x, y, jack, d: run(above ? [[x0, -8], [x0, y - lift], [x, y - lift], [x, y]] : [[x0, -8], [x0, y], [x, y]], above ? 18 : 16) };
    });
    const g = (...kids) => svg('g', { class: 'wire' }, ...kids);
    v.querySelector('.spine').replaceChildren(
      ...ways.map((w) => g(svg('path', { class: 'case', d: w.d }))),
      ...ways.map((w) => g(svg('path', { class: 'core', d: w.d }), svg('rect', { class: 'plug', x: w.x - (w.jack ? 10 : 7), y: w.y - 9, width: w.jack ? 20 : 14, height: 18, rx: 3 }))),
      ...ways.map((w) => g(svg('path', { class: 'flow', d: w.d }))),
      g(svg('rect', { class: 'collar', x: x0 - 13, y: edge - 9, width: 26, height: 12, rx: 3 })));
    if (v.id === 'vendors') drawLoom();
  }
  function laySpine(v) {
    if (!v) return;
    const V = v.getBoundingClientRect();
    if (!V.width) return;
    if (v.id === 'experience' && innerWidth > 900) { layStairs(); return; }
    if (v.querySelector('[data-plug]')) { layPlugs(v); return; }
    const spine = v.querySelector('.spine');
    const end = (v.querySelector('.year h3') || v.querySelector('.found')).getBoundingClientRect();
    const x = v.querySelector('.body').getBoundingClientRect().left - V.left + parseFloat(getComputedStyle(v.querySelector('.body')).paddingLeft) + 20;
    const edge = v.querySelector('.deck').getBoundingClientRect().bottom - V.top;
    const d = run([[x, -8], [x, end.top - V.top + 4]], 0);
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
    return el('div', { cls: 'pmore story', id, hidden: !openRows.has(p) }, el('p', { cls: 'lead', textContent: p.about }), list,
      el('div', { cls: 'res' }, part('Result', el('p', { textContent: p.result }))),
      part('Solution', el('p', { textContent: p.solution.join(', ') })),
      ...(p.tech ? [part('Technology', el('p', { textContent: p.tech }))] : []),
      ...(String(p.year).length > 4 ? [part('Period', el('p', { textContent: p.year }))] : []));
  }
  function projectRow(p) {
    const id = 'prj-' + projects.indexOf(p);
    const part = (h, ...body) => el('div', {}, el('h4', { role: 'heading', 'aria-level': '3', textContent: h }), ...body);
    const facts = [part('About', el('p', { textContent: p.about })),
      part('My work', el('ul', { cls: 'dash' }, ...p.work.map((w) => el('li', { textContent: w })))),
      part('Solution', el('p', { textContent: p.solution.join(', ') }),
        ...(p.tech ? [el('h4', { role: 'heading', 'aria-level': '3', textContent: 'Technology' }), el('p', { textContent: p.tech })] : []),
        ...(String(p.year).length > 4 ? [el('h4', { role: 'heading', 'aria-level': '3', textContent: 'Period' }), el('p', { textContent: p.year })] : []))];
    const pane = p.steps ? story(p, id, part) : el('div', { cls: 'pmore', id, hidden: !openRows.has(p) }, ...facts);
    const row = el('button', { type: 'button', cls: 'prow', 'aria-expanded': String(openRows.has(p)), 'aria-controls': id, on: () => {
      const open = !openRows.has(p);
      openRows.clear();
      if (open) openRows.add(p);
      toggleRow(row, open);
    } }, el('i', { cls: 'jack' }), el('b', {}, el('span', { cls: 'pt', textContent: p.title }), ...(p.steps ? [' ', el('em', { textContent: 'Case study' })] : [])), el('span', { textContent: p.sector }), el('span', { textContent: p.type }),
    svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d: 'M5 9l7 7 7-7' })));
    return el('li', {}, row, pane);
  }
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
  listProjects();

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
    // Newest job first, next to the portrait. The pipe ends at the first job.
    const pts = [[x0, -8], [x0, spots[0][1]], [spots[spots.length - 1][0], spots[0][1]]];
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
  jobRows.forEach((row) => {
    row.setAttribute('aria-expanded', 'false');
    row.nextElementSibling.hidden = true;
    row.addEventListener('click', () => toggleRow(row, row.getAttribute('aria-expanded') === 'false'));
  });
  [stairs, $('#jobpane'), rider].forEach((n) => { n.hidden = false; });
  pickJob(0, true);
  all('.year', exp).forEach((y) => jobRO.observe(y));

  /* ---------- Education: pick a box, see inside ---------- */
  all('.nodes').forEach((set) => {
    const heads = all('.node button', set);
    const pane = (b) => document.getElementById(b.getAttribute('aria-controls'));
    heads.forEach((b, i) => {
      const start = !i && innerWidth > 900;
      b.setAttribute('aria-expanded', String(start));
      pane(b).hidden = !start;
      b.addEventListener('click', () => {
        const open = b.getAttribute('aria-expanded') === 'false';
        const was = heads.find((x) => x !== b && x.getAttribute('aria-expanded') === 'true');
        const keep = pin(b);
        heads.forEach((x) => x.setAttribute('aria-expanded', String(x === b && open)));
        set.classList.toggle('has', open);
        if (was && innerWidth > 900) {
          // Same place on the page: the old contents give way to the new ones.
          heads.forEach((x) => { stopFold(pane(x)); pane(x).hidden = x !== b; });
          laySpine(set.closest('.view'));
          if (!calmNow()) enter([...pane(b).children], 'translateX(' + (heads.indexOf(was) < i ? 30 : -30) + 'px)', 0);
        } else {
          if (was) unfold(pane(was), false);
          unfold(pane(b), open);
        }
        if (calmNow()) keep();
        if (open) setTimeout(() => signal([all('.spine .flow', set.closest('.view'))[i]].filter(Boolean), 0), 400);
      });
    });
  });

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
  const wires = [];
  let tech = 0;
  let maker = -1;
  const tq = market.map(([t], i) => el('button', { type: 'button', 'data-plug': 'left', 'aria-pressed': 'false', on: () => chooseTech(i) }, el('i', { cls: 'jack' }), el('span', { textContent: t })));
  // Every vendor has a fixed place, near the technologies it belongs to. The more technologies, the larger the name.
  const spots = vendors.map(([name]) => {
    const on = market.flatMap((m, i) => (m[1].includes(name) ? [i] : []));
    return { name, on, at: on.reduce((a, b) => a + b, 0) / on.length };
  }).sort((a, b) => a.at - b.at);
  const ROWS = Math.ceil(spots.length / 4);
  const nb = spots.map((v, i) => {
    const b = el('button', { type: 'button', 'aria-pressed': 'false', cls: v.on.length > 2 ? 'big' : v.on.length > 1 ? 'mid' : '', on: () => chooseVendor(i) }, el('span', { textContent: v.name }));
    const col = [0, 2, 1, 3][i % 4];
    // The four columns sit a quarter of a row apart, so a cable to the last column passes between the names before it.
    b.style.gridArea = `${Math.floor(i / 4) * 4 + 1 + [0, 2, 1, 3][col]} / ${col + 1} / span 4 / span 1`;
    return b;
  });
  nameBox.style.setProperty('--rows', ROWS * 4 + 3);
  techBox.append(...tq);
  nameBox.append(...nb);
  const slim = () => innerWidth <= 900;
  // On a small screen the vendors open under the chosen technology.
  function placeNames() {
    const want = slim() ? tq[tech] : techBox;
    if (nameBox.previousElementSibling !== want) want.after(nameBox);
  }
  // On the left the cables are dressed, as on every page. On the right they flow freely, each with a few loose fibres beside it.
  function drawLoom(swing = 0, phase = 0) {
    const M = loom.getBoundingClientRect();
    if (!M.width) return;
    const gx = nameBox.getBoundingClientRect().left - M.left - 4;
    const small = slim();
    const wide = nameBox.offsetWidth / 4;
    const row = nameBox.offsetHeight / (ROWS * 4 + 3) * 4;
    const fan = new Map();
    wires.forEach((w) => fan.set(w.ji, (fan.get(w.ji) || 0) + 1));
    const used = new Map();
    wires.forEach((w, n) => {
      const a = tq[w.ji].getBoundingClientRect();
      const b = nb[w.ni].getBoundingClientRect();
      const of = fan.get(w.ji);
      const k = used.get(w.ji) || 0;
      used.set(w.ji, k + 1);
      const step = (k - (of - 1) / 2);
      const x2 = b.left - M.left, y2 = b.top + b.height / 2 - M.top;
      const sway = swing * Math.sin(phase + n * 0.9);
      let x1, y1, flow;
      if (small) {
        x1 = a.left - M.left + 46 - step * 7; y1 = a.bottom - M.top - 1;
        const h = y2 - y1;
        flow = (lift, pull) => `M${x1} ${y1}C${x1 + lift * 0.5 + sway} ${y1 + h * (0.75 + pull)} ${x2 - (x2 - x1) * 0.62} ${y2 + lift * 0.4 + sway * 0.5} ${x2} ${y2}`;
      } else {
        x1 = a.right - M.left; y1 = a.top + a.height / 2 - M.top + step * Math.min(5, (a.height - 12) / of);
        const g = gx - x1;
        flow = (lift, pull) => {
          // Past the names in front of it, the cable weaves through the gaps between the rows.
          const via = [[], [0], [0.25, -0.25], [-0.25, 0.25, 0]][w.col].map((k) => y2 + k * row);
          let y = via.length ? via[0] : y2;
          let d = `M${x1} ${y1}C${x1 + g * (0.6 + pull)} ${y1 + lift + sway} ${gx - g * (0.55 - pull)} ${y - lift * 0.5 - sway * 0.6} ${gx} ${y}`;
          const out = lift * 0.12;
          [...via.slice(1), ...(via.length ? [y2] : [])].forEach((to, c) => {
            const a1 = gx + c * wide + wide * 0.5, b1 = gx + (c + 1) * wide + (c === via.length - 1 ? 4 : wide * 0.1);
            d += `L${a1} ${y}C${a1 + (b1 - a1) * 0.5} ${y + out} ${b1 - (b1 - a1) * 0.5} ${to - out} ${b1} ${to}`;
            y = to;
          });
          return d;
        };
      }
      [w.case, w.core, w.flow].forEach((p) => p.setAttribute('d', flow(0, 0)));
      w.hairs.forEach((p, h) => p.setAttribute('d', flow([-40, 30, 64][h] * (small ? 0.4 : 1) + sway * (h + 1) * 0.5, [0.1, -0.12, 0.18][h])));
      [[w.from, x1, y1], [w.to, x2, y2]].forEach(([q, x, y]) => { q.setAttribute('cx', x); q.setAttribute('cy', y); });
    });
  }
  // Cables that were just plugged in swing a little, then settle.
  let swinging = 0;
  function swing() {
    cancelAnimationFrame(swinging);
    if (calmNow()) return;
    const t0 = performance.now();
    const go = (now) => {
      const t = Math.max(0, now - t0) / 1900;
      if (t >= 1 || busy) { drawLoom(); return; }
      drawLoom(30 * Math.min(1, t * 6) * (1 - t) ** 2, t * 13);
      swinging = requestAnimationFrame(go);
    };
    swinging = requestAnimationFrame(go);
  }
  function plugIn(pairs, quick) {
    const path = (cls) => svg('path', { class: cls });
    wires.length = 0;
    wires.push(...pairs.map(([ji, ni]) => ({ ji, ni, col: [0, 2, 1, 3][ni % 4], case: path('case'), core: path('core'), flow: path('flow'), hairs: [0, 1, 2].map(() => path('hair')), from: svg('circle', { r: 3.5 }), to: svg('circle', { r: 5 }) })));
    const layer1 = (pick) => svg('g', { class: 'wire' }, ...wires.flatMap(pick));
    loomSvg.replaceChildren(layer1((w) => w.hairs), layer1((w) => w.case), layer1((w) => w.core), layer1((w) => [w.from, w.to]), layer1((w) => w.flow));
    drawLoom();
    if (quick || calmNow()) return;
    wires.forEach((w, n) => { grow([w.case, w.core], 520, n * 35); grow(w.hairs, 760, 80 + n * 35); pop([w.to], 480 + n * 35); });
    swing();
    const flows = all('#vendors .spine .flow');
    signal([...new Set(pairs.map((x) => x[0]))].map((i) => flows[i]).filter(Boolean), 0);
    signal(wires.map((w) => w.flow), 460);
  }
  function light(techs, names, pressed) {
    tq.forEach((b, i) => { b.classList.toggle('on', techs.includes(i)); b.classList.remove('also'); b.setAttribute('aria-pressed', String(b === pressed)); });
    nb.forEach((b, i) => { b.classList.toggle('on', names.includes(i)); b.setAttribute('aria-pressed', String(b === pressed)); });
  }
  function chooseTech(i, quick) {
    const was = tq.map((b) => b.getBoundingClientRect().top);
    const changed = i !== tech;
    tech = i; maker = -1;
    const names = spots.flatMap((v, n) => (v.on.includes(i) ? [n] : []));
    placeNames();
    light([i], names, tq[i]);
    if (slim() && !quick && changed && !calmNow()) {
      // The list closes up and opens again around the chosen line, and the cables stay plugged in.
      const moves = tq.map((b, n) => b.animate([{ transform: `translateY(${was[n] - b.getBoundingClientRect().top}px)` }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.3,0,.1,1)' }));
      fade([nameBox], true, 300, 120).forEach((a) => { a.onfinish = () => a.cancel(); });
      const go = () => { if (busy) return; laySpine($('#vendors')); if (moves[0].playState === 'running') requestAnimationFrame(go); };
      go();
    } else if (slim()) laySpine($('#vendors'));
    plugIn(names.map((n) => [i, n]), quick);
  }
  // Choosing a vendor runs the cables the other way: to every technology it belongs to.
  function chooseVendor(n) {
    if (maker === n) { chooseTech(tech); return; }
    maker = n;
    const on = spots[n].on;
    if (slim()) {
      nb.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
      tq.forEach((b, i) => b.classList.toggle('also', i !== tech && on.includes(i)));
      return;
    }
    light(on, [n], nb[n]);
    plugIn(on.map((i) => [i, n]));
  }
  chooseTech(0, true);
  let wasSlim = slim();
  const loomRO = new ResizeObserver(() => {
    if (slim() !== wasSlim) { wasSlim = slim(); chooseTech(tech, true); }
    drawLoom();
  });
  loomRO.observe(loom);

  /* ---------- Tools: one chassis, six cards. The chosen card opens and its ports show their names. ---------- */
  const blades = all('#bay .blade');
  const bladeBtn = blades.map((b) => b.querySelector('button'));
  function openBlade(i, quick) {
    if (blades[i].classList.contains('open')) return;
    const was = blades.map((b) => b.offsetHeight);
    blades.forEach((b, n) => { b.classList.toggle('open', n === i); bladeBtn[n].setAttribute('aria-expanded', String(n === i)); });
    if (quick || calmNow()) { laySpine($('#tools')); return; }
    if (slim()) blades.forEach((b, n) => { const h = b.offsetHeight; if (h !== was[n]) b.animate([{ height: was[n] + 'px' }, { height: h + 'px' }], { duration: 380, easing: 'cubic-bezier(.3,0,.1,1)' }); });
    all('li', blades[i]).forEach((li, n) => li.firstElementChild.animate([{ opacity: 0, transform: 'translateX(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 130 + n * 22, easing: 'ease-out', fill: 'backwards' }));
    setTimeout(() => signal([all('#tools .spine .flow')[i]].filter(Boolean), 0), 400);
  }
  blades.forEach((b, i) => {
    bladeBtn[i].append(el('span', { cls: 'gp', textContent: all('li', b).length + ' tools' }));
    bladeBtn[i].addEventListener('click', () => openBlade(i));
    spineRO.observe(b);
  });
  openBlade(0, true);

  /* ---------- Certificates: a wall of frames, each hanging from the cable ---------- */
  const whole = (d) => String(d) + '-99-99'.slice(String(d).length - 4);
  const certs = (Array.isArray(window.CERTIFICATES) ? window.CERTIFICATES : []).map((c, i) => ({ ...c, i })).sort((a, b) => whole(b.date).localeCompare(whole(a.date)) || a.i - b.i);
  const wall = $('#wall');
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const longDate = (d) => { const [y, m, day] = String(d).split('-'); return (m ? MONTHS[m - 1] + ' ' : '') + (day ? Number(day) + ', ' : '') + y; };
  // Without a picture, the frame holds the name of the certificate in large type.
  const picture = (c, alt) => (c.image
    ? el('img', { src: 'assets/certificates/' + c.image, alt, width: 1600, height: 1132, decoding: 'async' })
    : el('span', { cls: 'plate', 'aria-hidden': 'true' }, el('b', { textContent: c.code }), el('span', { textContent: c.title })));
  certs.forEach((c) => {
    const pic = picture(c, '');
    if (c.image) pic.loading = 'lazy';
    c.btn = el('button', { type: 'button', 'data-plug': 'hang', 'aria-haspopup': 'dialog', on: () => lookAt(c, true) }, el('i', { cls: 'jack' }), el('span', { cls: 'frame' }, pic),
      el('b', { textContent: c.code }), ' ', el('span', { cls: 'ct', textContent: c.title }), ' ', el('span', { cls: 'cm', textContent: c.issuer + ', ' + String(c.date).slice(0, 4) }));
    c.li = el('li', {}, c.btn);
    c.btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') sway(c.btn, 1.1, 0); });
  });
  let onWall = certs;
  // A frame swings from its socket and comes to rest.
  function sway(n, deg, delay) {
    if (calmNow() || busy || n.getAnimations().length) return;
    n.animate([0, 1, -0.66, 0.38, -0.2, 0.08, 0].map((k) => ({ transform: `rotate(${k * deg}deg)`, easing: 'ease-in-out' })), { duration: 1500, delay });
  }
  function settle() { onWall.forEach((c, i) => { if (c.btn.getBoundingClientRect().top < innerHeight) sway(c.btn, i % 2 ? -1.5 : 1.5, i * 45); }); }
  function hang(from) {
    onWall = certs.filter((c) => !from || c.issuer === from);
    const big = onWall.length > 3 ? onWall.find((c) => c.star && c.image) || onWall.find((c) => c.image) : null;
    const order = onWall.filter((c) => c !== big);
    if (big) order.splice(2, 0, big);
    onWall = order;
    certs.forEach((c) => c.li.classList.toggle('large', c === big));
    wall.replaceChildren(...onWall.map((c) => c.li));
    laySpine($('#certificates'));
  }
  const issuers = [...new Set(certs.map((c) => c.issuer))];
  const fromBtn = (v) => el('button', { type: 'button', 'aria-pressed': String(!v), on: (e) => {
    all('button', $('#c-from')).forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
    const was = new Map(onWall.map((c) => [c, c.btn.getBoundingClientRect()]));
    hang(v);
    if (calmNow()) return;
    onWall.forEach((c, i) => {
      const a = was.get(c), b = c.btn.getBoundingClientRect();
      c.li.animate(a ? [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }] : [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.3,0,.1,1)' });
    });
    const t0 = performance.now();
    const go = () => { if (busy) return; laySpine($('#certificates')); if (performance.now() - t0 < 480) requestAnimationFrame(go); else settle(); };
    go();
  } }, v || 'All', el('i', { textContent: certs.filter((c) => !v || c.issuer === v).length }));
  $('#c-from').append(...['', ...issuers].map(fromBtn));
  hang('');

  /* One certificate up close. It grows out of its frame and goes back into it. */
  const viewer = $('#viewer');
  const shot = el('div', { cls: 'shot' });
  const facts = el('div', { cls: 'facts' });
  const arrow = (d) => svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d }));
  const turn = (by) => { const n = onWall.length; lookAt(onWall[(onWall.indexOf(seen) + by + n) % n], false, by); };
  const pos = el('span', { cls: 'pos' });
  const vbar = el('div', { cls: 'vbar' },
    el('button', { type: 'button', 'aria-label': 'Previous certificate', on: () => turn(-1) }, arrow('M15 5l-7 7 7 7')), pos,
    el('button', { type: 'button', 'aria-label': 'Next certificate', on: () => turn(1) }, arrow('M9 5l7 7-7 7')),
    el('button', { type: 'button', cls: 'shut', textContent: 'Close', on: () => putBack() }));
  viewer.append(shot, el('div', { cls: 'side' }, facts, vbar));
  let seen = null;
  const between = (n, a, b, back) => {
    const f = { transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})`, transformOrigin: '0 0' };
    const z = { transform: 'none', transformOrigin: '0 0' };
    return n.animate(back ? [z, f] : [f, z], { duration: back ? 280 : 460, easing: 'cubic-bezier(.25,0,.1,1)', fill: back ? 'forwards' : 'none' });
  };
  function lookAt(c, grows, by) {
    const start = c.btn.querySelector('.frame > *').getBoundingClientRect();
    seen = c;
    const pic = picture(c, c.code + ' certificate from ' + c.issuer);
    const row = (k, v) => (v ? [el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))] : []);
    shot.replaceChildren(pic);
    facts.replaceChildren(el('h2', { id: 'v-name', textContent: c.code }), el('p', { textContent: c.title }),
      el('dl', {}, ...row('Issued by', c.issuer), ...row('Earned', longDate(c.date)), ...row('Valid until', c.until && longDate(c.until)), ...row('Certificate number', c.number)),
      ...(c.verify ? [el('a', { href: c.verify, target: '_blank', rel: 'noopener noreferrer', textContent: 'Verify with ' + c.issuer })] : []));
    pos.textContent = onWall.indexOf(c) + 1 + ' of ' + onWall.length;
    viewer.classList.remove('leaving');
    if (!viewer.open) viewer.showModal();
    if (calmNow()) return;
    if (grows) between(pic, start, pic.getBoundingClientRect());
    else enter([pic], `translateX(${by * 60}px)`);
    fade([facts], true, 300, grows ? 200 : 0).forEach((a) => { a.onfinish = () => a.cancel(); });
  }
  function putBack() {
    const done = () => { if (viewer.open) viewer.close(); };
    const c = seen;
    c.btn.scrollIntoView({ block: 'nearest' });
    if (calmNow()) { done(); c.btn.focus({ preventScroll: true }); return; }
    const pic = shot.firstElementChild;
    viewer.classList.add('leaving');
    between(pic, c.btn.querySelector('.frame > *').getBoundingClientRect(), pic.getBoundingClientRect(), true).onfinish = () => { done(); c.btn.focus({ preventScroll: true }); sway(c.btn, 1.4, 0); };
  }
  viewer.addEventListener('cancel', (e) => { e.preventDefault(); putBack(); });
  viewer.addEventListener('click', (e) => { if (e.target === viewer || e.target === shot) putBack(); });
  viewer.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); });
  let swipe = null;
  shot.addEventListener('touchstart', (e) => { swipe = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  shot.addEventListener('touchend', (e) => {
    const dx = swipe === null ? 0 : e.changedTouches[0].clientX - swipe;
    if (Math.abs(dx) > 48 && (!window.visualViewport || visualViewport.scale < 1.05)) turn(dx < 0 ? 1 : -1);
    swipe = null;
  });
  addEventListener('hashchange', () => { if (viewer.open) viewer.close(); });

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
    'show education': ['Degrees', () => all('#education .sch').forEach((s) => say(s.querySelector('.yr').textContent.padEnd(17) + s.querySelector('.t').textContent + '\n' + ' '.repeat(17) + s.querySelector('.deg').textContent))],
    'show tools': ['Tools by task', () => all('#tools .blade').forEach((s) => say(s.querySelector('.t').textContent + '\n  ' + all('li', s).map((b) => b.textContent).join(', ')))],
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
    if (shown) { const v = document.getElementById(shown); laySpine(v); all('.year', v).forEach(wireYear); drawLoom(); }
    if (!calmNow()) $('main').animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
  });

  // The bar is clear at the top of a page and turns to frosted glass once content slides under it.
  const frost = () => document.body.classList.toggle('scrolled', scrollY > 12);
  addEventListener('scroll', frost, { passive: true });
  frost();

  /* ---------- Light that follows the pointer across the glass panels ---------- */
  const GLASS = '.pmore,.hd button,.deep,.mailbox,.reach a,#jobpane,.console,.rules>div,.pair>div,.wideb,.site,#svc button,.blade';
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
