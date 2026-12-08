/* Lab exercises: data center map, web filter, troubleshooting and subnets.
   The attack simulator and the firewall puzzle live in app.js. */
(function () {
  'use strict';
  const $ = (q) => document.querySelector(q);
  const all = (q, r) => [...(r || document).querySelectorAll(q)];
  const NS = 'http://www.w3.org/2000/svg';
  const still = matchMedia('(prefers-reduced-motion: reduce)');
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
  function svg(tag, attrs) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
    return n;
  }
  const shuffle = (a) => {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  };
  const pill = (text, on) => el('button', { type: 'button', cls: 'pill', textContent: text, on });

  /* ---------- Progress marks on the exercise buttons ---------- */
  const solved = new Set();
  // Progress stays in this browser only. Nothing is sent anywhere.
  const count = () => {
    const of = all('#lab [data-for]').length;
    $('#labend').hidden = solved.size < of;
    $('#labdone').textContent = solved.size + ' of ' + of + ' completed';
    $('#lab-reset').hidden = !solved.size;
    dispatchEvent(new Event('labdone'));
  };
  const keep = () => { try { if (solved.size) localStorage.setItem('lab', [...solved].join(' ')); else localStorage.removeItem('lab'); } catch (e) { /* private window */ } };
  function done(id) {
    const b = $('#lab [data-for="' + id + '"]');
    if (!b || solved.has(id)) return;
    solved.add(id);
    b.classList.add('done');
    $('#lab [data-open="' + id + '"]').classList.add('done');
    b.setAttribute('aria-label', b.textContent + ', completed');
    keep();
    count();
  }
  $('#lab-reset').addEventListener('click', () => {
    solved.clear();
    all('#lab [data-for], #lab [data-open]').forEach((b) => { b.classList.remove('done'); if (b.dataset.for) b.removeAttribute('aria-label'); });
    keep();
    count();
  });
  let before = '';
  try { before = localStorage.getItem('lab') || ''; } catch (e) { /* private window */ }
  before.split(' ').filter((id) => /^l-[a-z]+$/.test(id)).forEach(done);
  const sent = new Set();
  $('#send').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && sent.add(b.dataset.s).size === 6) done('l-attack');
  });
  let peeked = false;
  $('#r-solve').addEventListener('click', () => { peeked = true; }, true);
  $('#r-reset').addEventListener('click', () => { peeked = false; }, true);
  new MutationObserver(() => { if (!peeked && $('#r-msg').textContent.startsWith('Solved')) done('l-rules'); }).observe($('#r-msg'), { childList: true });

  /* ---------- 1. Two data centers ---------- */
  const KIT = {
    edge: ['Edge router', 'Connects the data center to its internet providers and announces its public addresses.'],
    ddos: ['DDoS protection', 'Watches for floods and drops them before they fill the links behind it.'],
    fwd: ['DMZ firewall', 'Decides what may enter the public zone, and what the public zone may ask of the inside. It is often a different vendor from the internal firewall, so one flaw does not open both.'],
    ips: ['IPS', 'Sits inline and blocks traffic that matches known exploits, even on allowed ports.'],
    lb: ['Load balancer', 'Offers one address to visitors and shares the work between healthy servers.'],
    waf: ['Web app firewall', 'Reads every web request and stops attacks such as SQL injection before they reach the server.'],
    web: ['Web servers', 'The only servers visitors reach. They hold no customer data and must ask the inside for it.'],
    hub: ['SD-WAN hub', 'Ends the encrypted tunnels from every branch and picks the best line for each application.'],
    ext: ['Partner firewall', 'Gives partners their own entrance, so a problem on their side stays out of the rest of the network.'],
    core: ['Core switch', 'The crossroads between the zones. Fast, simple and always in pairs.'],
    fwi: ['Internal firewall', 'Separates users, applications and databases, so one infected machine cannot reach everything.'],
    app: ['App servers', 'Run the business logic. Reachable only from approved zones.'],
    db: ['Database', 'Holds the data. Only the app servers may talk to it, and it is copied to the other data center.'],
    pam: ['Admin gateway', 'Administrators work through this privileged access gateway. It checks who they are and records the session.']
  };
  const OUT = {
    cdn1: ['CDN 1', 'Answers visitors from a nearby location and absorbs attacks before they reach the data center.'],
    cdn2: ['CDN 2', 'A second provider. DNS moves visitors here when the first one fails.'],
    wan1: ['Private line', 'The main link between branches and data centers.'],
    wan2: ['Internet tunnel', 'An encrypted backup over the internet. SD-WAN moves branches here when the private line fails.']
  };
  const USERS = { cust: 'Customer', branch: 'Branch', partner: 'Partner', admin: 'Administrator' };
  const SERVICES = [
    ['cust', 'Customer app', 'A customer passes the CDN and every layer of the DMZ. The web server then goes back through the DMZ firewall to reach the application and its data.'],
    ['branch', 'Branch teller', 'The branch is already trusted, so it skips the DMZ. It enters through the SD-WAN hub and still has to pass the internal firewall.'],
    ['partner', 'Partner transfer', 'A partner uses a separate entrance with its own firewall, and reaches only the service it was given.'],
    ['admin', 'Administrator login', 'After VPN and a second login factor, an administrator lands on the admin gateway and never directly on a server.']
  ];
  const dead = new Set();
  let service = 'cust';
  let device = null;
  let dotFrame = 0;
  const nodes = {};
  const map = $('#dc');
  const wires = svg('svg', { 'aria-hidden': 'true' });
  const nodeBtn = (id, label) => {
    const b = el('button', { type: 'button', cls: 'nd', 'aria-pressed': 'false', on: () => { device = id; drawCard(); mark(); } }, el('span', { textContent: label }), el('i'));
    nodes[id] = b;
    return b;
  };
  const who = (id) => { const n = el('div', { cls: 'nd user u-' + id }, el('span', { textContent: USERS[id] }), el('i')); nodes[id] = n; return n; };
  const outside = el('div', { cls: 'outside' }, who('cust'), nodeBtn('cdn1', OUT.cdn1[0]), nodeBtn('cdn2', OUT.cdn2[0]), who('branch'), nodeBtn('wan1', OUT.wan1[0]), nodeBtn('wan2', OUT.wan2[0]), who('partner'), who('admin'));
  const site = (s) => el('section', { cls: 'site', id: 'site-' + s }, el('h4', { role: 'heading', 'aria-level': '2' }, el('b', { textContent: 'DC-' + s }), el('span')),
    el('div', { cls: 'rack' }, ...['edge', 'ddos', 'fwd', 'ips', 'lb', 'waf', 'web', 'hub', 'ext', 'core', 'fwi', 'app', 'db', 'pam'].map((k) => nodeBtn(k + s, KIT[k][0]))));
  map.append(wires, outside, el('div', { cls: 'sites' }, site(1), site(2)));

  const up = (id) => !dead.has(id);
  function route(svc, s) {
    const at = (...ks) => ks.map((k) => k + s);
    let way;
    if (svc === 'cust') {
      const cdn = ['cdn1', 'cdn2'].find(up);
      way = ['cust', ...(cdn ? [cdn] : []), ...at('edge', 'ddos', 'fwd', 'ips', 'lb', 'waf', 'web', 'core', 'fwi', 'app', 'db')];
    } else if (svc === 'branch') {
      const wan = ['wan1', 'wan2'].find(up);
      if (!wan) return null;
      way = ['branch', wan, ...at('hub', 'core', 'fwi', 'app', 'db')];
    } else if (svc === 'partner') way = ['partner', ...at('ext', 'core', 'fwi', 'app', 'db')];
    else way = ['admin', ...at('edge', 'ddos', 'fwd', 'core', 'fwi', 'pam')];
    return way.every(up) ? way : null;
  }
  // The applications run in one data center at a time. DC-2 takes over only when it can serve more than DC-1.
  function state() {
    const can = (s) => SERVICES.filter((x) => route(x[0], s)).length;
    const live = can(2) > can(1) ? 2 : 1;
    return { live, ways: Object.fromEntries(SERVICES.map((x) => [x[0], route(x[0], live)])) };
  }
  function status(id, st) {
    const w = st.ways[id];
    if (!w) return ['Down', 'down'];
    if (id === 'cust' && !w[1].startsWith('cdn')) return ['Online, without CDN', 'warn'];
    const spare = (id === 'cust' && w[1] === 'cdn2') || (id === 'branch' && w[1] === 'wan2');
    return [(spare ? 'On backup, DC-' : 'Online, DC-') + st.live, spare || st.live === 2 ? 'warn' : 'ok'];
  }
  const svcBtns = SERVICES.map(([id, name]) => el('button', { type: 'button', on: () => { service = id; device = null; refresh(true); } }, el('b', { textContent: name }), el('span')));
  $('#svc').append(...svcBtns);

  function mark() { Object.entries(nodes).forEach(([id, n]) => { if (n.tagName === 'BUTTON') n.setAttribute('aria-pressed', String(id === device)); }); }
  const label = (id) => (OUT[id] ? OUT[id][0] : KIT[id.slice(0, -1)][0] + ', DC-' + id.slice(-1));
  function flip(id) { if (dead.has(id)) dead.delete(id); else dead.add(id); refresh(true); }
  function drawCard() {
    const box = $('#dccard');
    $('#l-map').classList.toggle('sel', !!device);
    if (device) {
      const off = dead.has(device);
      box.replaceChildren(el('h3', { role: 'heading', 'aria-level': '2', textContent: label(device) }), el('p', { textContent: (OUT[device] || KIT[device.slice(0, -1)])[1] }),
        pill(off ? 'Bring it back' : 'Take it offline', () => { flip(device); box.querySelector('button').focus({ preventScroll: true }); }), el('p', { cls: 'dcnote', 'aria-hidden': 'true', textContent: dead.size ? $('#dcmsg').textContent : '' }));
    } else {
      const s = SERVICES.find((x) => x[0] === service);
      box.replaceChildren(el('h3', { role: 'heading', 'aria-level': '2', textContent: s[1] }), el('p', { textContent: s[2] }), el('p', { cls: 'quiet', textContent: 'Select any device on the map to learn what it does or take it offline.' }));
    }
  }
  // Wires are measured from the boxes, so they follow any screen size.
  function seg(a, b) {
    const M = map.getBoundingClientRect();
    const R = (id) => { const r = nodes[id].getBoundingClientRect(); return { l: r.left - M.left, r: r.right - M.left, t: r.top - M.top, b: r.bottom - M.top, x: r.left + r.width / 2 - M.left, y: r.top + r.height / 2 - M.top }; };
    const p = R(a), q = R(b);
    const k = [a.replace(/[12]$/, ''), b.replace(/[12]$/, '')].join('>');
    const inSite = KIT[a.slice(0, -1)];
    if (k === 'hub>core' || k === 'fwi>pam') return [[p.x, p.b], [p.x, p.b + 15], [q.x, q.b + 15], [q.x, q.b]];
    if (k === 'web>core') return [[p.x, p.b], [p.x, p.b + 16], [q.x, p.b + 16], [q.x, q.t]];
    if (k === 'fwd>core') return [[p.x, p.b], [q.x, q.t]];
    if (inSite) return [[p.r, p.y], [q.l, q.y]];
    const gap = nodes['edge' + (b.endsWith('2') ? 2 : 1)] && KIT[b.slice(0, -1)] ? outside.getBoundingClientRect().right - M.left + 18 : (p.r + q.l) / 2;
    if (b.startsWith('ext')) return [[p.r, p.y], [gap, p.y], [gap, q.t - 16], [q.x, q.t - 16], [q.x, q.t]];
    return [[p.r, p.y], [gap, p.y], [gap, q.y], [q.l, q.y]];
  }
  const LINKS = [['edge', 'ddos'], ['ddos', 'fwd'], ['fwd', 'ips'], ['ips', 'lb'], ['lb', 'waf'], ['waf', 'web'], ['fwd', 'core'], ['hub', 'core'], ['ext', 'core'], ['core', 'fwi'], ['fwi', 'app'], ['app', 'db'], ['fwi', 'pam']];
  const toD = (pts) => 'M' + pts.map((p) => p.join(' ')).join('L');
  function drawWires(animate) {
    cancelAnimationFrame(dotFrame);
    if (!map.getClientRects().length) return;
    wires.replaceChildren();
    if (getComputedStyle(wires).display === 'none') return;
    [1, 2].forEach((s) => LINKS.forEach(([a, b]) => wires.append(svg('path', { class: 'ln', d: toD(seg(a + s, b + s)) }))));
    const way = state().ways[service];
    if (!way) return;
    const parts = way.slice(1).map((b, i) => seg(way[i], b));
    const d = parts.map(toD).join('');
    wires.append(svg('path', { class: 'hc', d }), svg('path', { class: 'hl', d }));
    if (!animate || still.matches) return;
    // The dot also crosses the boxes, so its track joins the pieces.
    const track = svg('path', { class: 'tk', d: toD(parts.flat()) });
    const dot = svg('circle', { class: 'dot', r: 8 });
    wires.append(track, dot);
    const len = track.getTotalLength();
    const t0 = performance.now();
    const ms = 900 + len * 0.9;
    const go = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / ms));
      const p = track.getPointAtLength(len * k);
      dot.setAttribute('cx', p.x);
      dot.setAttribute('cy', p.y);
      if (k < 1) dotFrame = requestAnimationFrame(go); else dot.remove();
    };
    dotFrame = requestAnimationFrame(go);
  }
  function refresh(animate) {
    const st = state();
    SERVICES.forEach((x, i) => {
      const [t, c] = status(x[0], st);
      svcBtns[i].lastChild.textContent = t;
      svcBtns[i].lastChild.className = c;
      svcBtns[i].setAttribute('aria-pressed', String(x[0] === service));
    });
    const way = st.ways[service] || [];
    Object.entries(nodes).forEach(([id, n]) => {
      const i = way.indexOf(id);
      n.classList.toggle('hop', i >= 0);
      n.classList.toggle('off', dead.has(id));
      n.lastChild.textContent = dead.has(id) ? '' : i >= 0 ? i + 1 : '';
      if (n.tagName === 'BUTTON') n.setAttribute('aria-label', label(id) + (dead.has(id) ? ', offline' : i >= 0 ? ', step ' + (i + 1) : ''));
    });
    const gone = (s) => Object.keys(KIT).every((k) => dead.has(k + s));
    [1, 2].forEach((s) => { $('#site-' + s + ' h4 span').textContent = gone(s) ? 'No power' : st.live === s ? 'Active' : 'Standby'; $('#site-' + s).classList.toggle('live', st.live === s && !gone(s)); });
    $('#f-dc').textContent = gone(1) ? 'Restore DC-1' : 'Power off DC-1';
    const n = dead.size;
    const downs = SERVICES.filter((x) => !st.ways[x[0]]).length;
    const msg = $('#dcmsg');
    if (!st.ways.cust && n <= 2) { msg.textContent = 'You found a weak pair: ' + [...dead].map(label).join(' and ') + '. This is why the two sites should never share a cause of failure, such as the same change on the same night.'; done('l-map'); }
    else if (!n) msg.textContent = 'Challenge: no single failure stops the customer app. Find two that do.';
    else if (downs) msg.textContent = downs + (downs === 1 ? ' service is' : ' services are') + ' down with ' + n + (n === 1 ? ' device' : ' devices') + ' offline. Can you stop the customer app with only two?';
    else msg.textContent = n + (n === 1 ? ' device' : ' devices') + ' offline and every service still works' + (st.live === 2 ? ', because DC-2 took over.' : '.');
    drawCard();
    mark();
    drawWires(animate);
  }
  $('#f-dc').addEventListener('click', () => {
    const ids = Object.keys(KIT).map((k) => k + 1);
    const on = ids.every((i) => dead.has(i));
    ids.forEach((i) => (on ? dead.delete(i) : dead.add(i)));
    refresh(true);
  });
  $('#f-fix').addEventListener('click', () => { dead.clear(); device = null; refresh(true); });
  new ResizeObserver(() => drawWires(false)).observe(map);
  refresh(false);

  /* ---------- 2. Be the web filter ---------- */
  const REQ = [
    ['POST /login', "user=admin' OR '1'='1&pass=x", 1, 'SQL injection. The quote closes the field early and adds a condition that is always true.'],
    ['POST /profile', "name=Siobhan O'Brien", 0, 'A real name with an apostrophe. A filter that blocks every quote locks out real customers.'],
    ['POST /comment', 'text=<script>alert(1)</script>', 1, 'Cross-site scripting. If the site shows this text as it is, the code runs in other visitors’ browsers.'],
    ['GET /download', 'file=../../../../etc/passwd', 1, 'Path traversal. Each ../ climbs one folder up, out of the place where downloads live.'],
    ['POST /feedback', 'text=Please select a branch from the list where I can pay', 0, 'Ordinary English. "Select", "from" and "where" are also SQL words, which makes this a classic false positive.'],
    ['POST /tools/ping', 'host=10.0.0.5; cat /etc/hosts', 1, 'Command injection. The semicolon ends the expected command and starts another one.'],
    ['POST /upload', 'filename=invoice.pdf.php', 1, 'A script pretending to be a document. The last extension is the one the server may run.'],
    ['GET /search', 'q=firewall 50% discount & free install', 0, 'A clumsy but harmless search. Symbols alone do not make an attack.'],
    ['POST /login', '300 different passwords for one account in one minute', 1, 'Brute force. Each request looks normal alone, and the rate gives it away.'],
    ['GET /health', 'User-Agent: load-balancer-monitor', 0, 'The load balancer checking its servers. Block it and healthy servers are marked as down.']
  ];
  const W = { list: [], i: 0, ok: 0 };
  function wafStart() { W.list = shuffle(REQ).slice(0, 8); W.i = 0; W.ok = 0; wafAsk(); }
  function wafAsk() {
    const r = W.list[W.i];
    $('#wafq').replaceChildren(el('p', { cls: 'quiet', textContent: 'Request ' + (W.i + 1) + ' of ' + W.list.length }), el('pre', { textContent: r[0] + '\n' + r[1] }),
      el('p', { cls: 'row' }, pill('Allow', () => wafSay(0)), pill('Block', () => wafSay(1))));
    $('#wafa').replaceChildren(el('h3', { role: 'heading', 'aria-level': '2', textContent: 'Allow or block?' }), el('p', { textContent: 'Stop the attacks, but let real visitors through. Blocking a customer is a mistake too.' }));
  }
  function wafSay(v) {
    const r = W.list[W.i];
    const ok = r[2] === v;
    if (ok) W.ok++;
    all('#wafq .row button').forEach((b, i) => { b.disabled = true; b.classList.toggle('yes', i === r[2]); });
    W.i++;
    const last = W.i === W.list.length;
    const next = pill(last ? 'See the result' : 'Next request', last ? wafEnd : wafAsk);
    $('#wafa').replaceChildren(el('h3', { role: 'heading', 'aria-level': '2', cls: ok ? 'good' : 'bad', textContent: (ok ? 'Correct: ' : 'Not quite: ') + (r[2] ? 'block it' : 'allow it') }), el('p', { textContent: r[3] }), next);
    next.focus({ preventScroll: true });
  }
  function wafEnd() {
    done('l-waf');
    $('#wafq').replaceChildren(el('p', { cls: 'big', textContent: W.ok + ' of ' + W.list.length }), el('p', { textContent: 'requests judged correctly' }), el('p', { cls: 'row' }, pill('Play again', wafStart)));
    $('#wafa').replaceChildren(el('h3', { role: 'heading', 'aria-level': '2', textContent: W.ok === W.list.length ? 'A perfect policy' : 'Every policy needs tuning' }), el('p', { textContent: 'New WAF policies usually start in monitoring mode. The team studies what would have been blocked, removes the false positives, and only then turns blocking on.' }));
  }
  wafStart();

  /* ---------- 3. Find the fault ---------- */
  const CHECKS = [
    ['gw', 'Ping the gateway', 'ping 10.10.20.1\n4 sent, 4 received, 1 ms'],
    ['dns', 'Look up the name', 'nslookup app.example.com\n203.0.113.10'],
    ['port', 'Test port 443', 'connect 203.0.113.10:443\nopen'],
    ['log', 'Read the firewall log', '10.10.20.45 to 203.0.113.10:443\nallow, rule "publish-app"'],
    ['pool', 'Check the server pool', 'pool app-443\n2 of 2 servers healthy'],
    ['page', 'Request the page', 'GET https://app.example.com/\n200 OK'],
    ['waf', 'Read the WAF log', 'client 10.10.20.45\nno blocked requests']
  ];
  const none = '10.10.20.45 to 203.0.113.10:443\nno entries';
  const FAULTS = [
    { n: 'Wrong VLAN on the user’s port', s: 'One user cannot open the app after moving to another desk.', o: { gw: 'ping 10.10.20.1\n4 sent, 0 received', dns: 'nslookup app.example.com\nrequest timed out', port: 'connect 203.0.113.10:443\ntimed out', log: none, page: 'GET https://app.example.com/\ncould not resolve host' }, w: 'The user could not even reach the gateway, so nothing beyond it mattered. The new desk port was in another VLAN.' },
    { n: 'Outdated DNS record', s: 'The app moved to a new address last night. Some users cannot open it this morning.', o: { dns: 'nslookup app.example.com\n203.0.113.99', log: none, page: 'GET https://app.example.com/\nconnecting to 203.0.113.99, timed out' }, w: 'The new address 203.0.113.10 answered, but the name still pointed to 203.0.113.99.' },
    { n: 'Missing firewall rule', s: 'A new office cannot open the app. Other offices can.', o: { port: 'connect 203.0.113.10:443\ntimed out', log: '10.10.20.45 to 203.0.113.10:443\ndeny, rule "deny-all"', page: 'GET https://app.example.com/\ntimed out' }, w: 'The log showed the traffic arriving and falling through to the last rule. The new office was never added to the allow rule.' },
    { n: 'No healthy servers in the pool', s: 'Everyone sees an error page since the last application update.', o: { pool: 'pool app-443\n0 of 2 servers healthy, check returns 500', page: 'GET https://app.example.com/\n503 Service Unavailable' }, w: 'The network was fine. Both servers failed their health check after the update, so the load balancer had nowhere to send visitors.' },
    { n: 'Expired certificate', s: 'Browsers warn everyone about the site since midnight.', o: { page: 'GET https://app.example.com/\ncertificate has expired' }, w: 'Every network check passed and only the secure connection failed. A renewal reminder prevents this one.' },
    { n: 'WAF false positive', s: 'The site opens, but one customer gets an error when sending a form.', o: { page: 'GET https://app.example.com/  200 OK\nPOST /feedback  403 Forbidden', waf: 'client 10.10.20.45, POST /feedback\nblocked, signature "SQL keywords", field "text"' }, w: 'The customer wrote "select from the list", which looked like SQL. The fix is an exception for that signature on that field, not turning the WAF off.' }
  ];
  const F = { bag: [], f: null, used: 0 };
  function faultStart() {
    if (!F.bag.length) F.bag = shuffle(FAULTS);
    if (F.bag[F.bag.length - 1] === F.f) F.bag.unshift(F.bag.pop());
    F.f = F.bag.pop();
    F.used = 0;
    $('#fs').textContent = F.f.s;
    $('#fout').replaceChildren(el('p', { cls: 'quiet', textContent: 'Results appear here.' }));
    $('#fchk').replaceChildren(...CHECKS.map(([id, name, normal]) => pill(name, (e) => {
      if (e.currentTarget.disabled) return;
      e.currentTarget.disabled = true;
      if (!F.used) $('#fout').replaceChildren();
      F.used++;
      $('#fout').append(el('pre', { textContent: F.f.o[id] || normal }));
      $('#fout').scrollTop = 1e5;
      $('#fused').textContent = F.used + (F.used === 1 ? ' check used' : ' checks used');
    })));
    $('#fused').textContent = 'No checks used yet';
    $('#fans').replaceChildren(...FAULTS.map((f) => pill(f.n, (e) => {
      if (f !== F.f) { e.currentTarget.disabled = true; $('#fmsg').textContent = 'The evidence does not support that. Run another check.'; return; }
      done('l-fault');
      all('#fans button, #fchk button').forEach((b) => { b.disabled = true; });
      e.currentTarget.classList.add('yes');
      const again = pill('Next case', faultStart);
      $('#fmsg').replaceChildren(el('b', { textContent: 'Solved with ' + F.used + (F.used === 1 ? ' check. ' : ' checks. ') }), F.f.w + ' ', el('br'), again);
      again.focus({ preventScroll: true });
    })));
    $('#fmsg').textContent = 'Good engineers work from the user outward and change one thing at a time.';
  }
  faultStart();

  /* ---------- 4. Subnet sprint ---------- */
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const N = { i: 0, ok: 0, total: 6 };
  function subnetQuestion(i) {
    const bits = rnd(25, 29);
    const size = 2 ** (32 - bits);
    const base = '192.168.' + rnd(1, 60) + '.';
    const net = rnd(0, 256 / size - 1) * size;
    const host = net + rnd(1, size - 2);
    const at = (n) => base + n;
    const why = 'A /' + bits + ' has blocks of ' + size + ' addresses. This host is in the block from ' + at(net) + ' to ' + at(net + size - 1) + '. ';
    const near = (right, pool) => shuffle([right, ...shuffle([...new Set(pool)].filter((x) => x !== right && x >= 0 && x <= 255)).slice(0, 3)]);
    if (i % 3 === 0) return { q: 'Which network does ' + at(host) + '/' + bits + ' belong to?', o: near(net, [net - size, net + size, net + 2 * size, net - 2 * size, net + size / 2, net + size - 1]).map(at), a: at(net), w: why + 'The first address names the network.' };
    if (i % 3 === 1) return { q: 'What is the broadcast address for ' + at(host) + '/' + bits + '?', o: near(net + size - 1, [net + size, net + size - 2, net, net + 2 * size - 1, net - 1, net + size / 2 - 1]).map(at), a: at(net + size - 1), w: why + 'The last address is the broadcast.' };
    return { q: 'How many hosts can a /' + bits + ' network hold?', o: shuffle([size - 2, size, size / 2 - 2, size * 2 - 2]).map(String), a: String(size - 2), w: 'A /' + bits + ' leaves ' + (32 - bits) + ' bits for hosts, which makes ' + size + ' addresses. The network and broadcast addresses are reserved, so ' + (size - 2) + ' remain.' };
  }
  function netStart() { N.i = 0; N.ok = 0; netAsk(); }
  function netAsk() {
    const Q = subnetQuestion(N.i);
    const opts = Q.o.map((t) => pill(t, (e) => {
      const ok = t === Q.a;
      if (ok) N.ok++;
      opts.forEach((b) => { b.disabled = true; b.classList.toggle('yes', b.textContent === Q.a); });
      if (!ok) e.currentTarget.classList.add('no');
      N.i++;
      const last = N.i === N.total;
      const next = pill(last ? 'See the result' : 'Next question', last ? netEnd : netAsk);
      $('#neta').replaceChildren(el('h3', { role: 'heading', 'aria-level': '2', cls: ok ? 'good' : 'bad', textContent: ok ? 'Correct' : 'The answer is ' + Q.a }), el('p', { textContent: Q.w }), next);
      next.focus({ preventScroll: true });
    }));
    $('#netq').replaceChildren(el('p', { cls: 'quiet', textContent: 'Question ' + (N.i + 1) + ' of ' + N.total }), el('h3', { role: 'heading', 'aria-level': '2', textContent: Q.q }), el('div', { cls: 'four' }, ...opts));
    $('#neta').replaceChildren(el('h3', { role: 'heading', 'aria-level': '2', textContent: 'How to work it out' }), el('p', { textContent: 'Subtract the prefix from 32 to get the host bits. Two to that power is the block size, and networks start at multiples of it.' }));
  }
  function netEnd() {
    done('l-net');
    $('#netq').replaceChildren(el('p', { cls: 'big', textContent: N.ok + ' of ' + N.total }), el('p', { textContent: 'correct answers' }), el('p', { cls: 'row' }, pill('Play again', netStart)));
    $('#neta').replaceChildren(el('h3', { role: 'heading', 'aria-level': '2', textContent: 'Why it matters' }), el('p', { textContent: 'Every firewall rule, route and VLAN depends on getting these boundaries right. One wrong prefix can open far more than intended.' }));
  }
  netStart();
  new MutationObserver(() => { const n = $('.dcnote'); if (n) n.textContent = dead.size ? $('#dcmsg').textContent : ''; }).observe($('#dcmsg'), { childList: true, characterData: true, subtree: true });
})();
