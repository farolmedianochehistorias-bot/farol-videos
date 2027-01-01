(function () {
  const S = globalThis.SCORE, Studio = globalThis.Studio;
  const W = 1080, H = 1920, TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const CREAM = '#f3e6c8', YARN = '#ffd45c', TEAL = '#7fe3d0';
  const C = S.cuts, END = S.DURATION;

  // ---------- tela: trama tejida ----------
  const weave = document.createElement('canvas'); weave.width = weave.height = 256;
  (function () {
    const g = weave.getContext('2d');
    for (let y = 0; y < 256; y += 4) for (let x = 0; x < 256; x += 4) {
      const v = (x / 4 + y / 4) % 2, r = rnd(x * 7 + y * 131);
      g.fillStyle = r > .5 ? `rgba(255,248,225,${.04 + .09 * (r - .5)})` : `rgba(15,8,20,${.05 + .12 * (.5 - r)})`;
      if (v) g.fillRect(x, y + 1, 4, 2); else g.fillRect(x + 1, y, 2, 4);
    }
    for (let i = 0; i < 140; i++) { g.strokeStyle = i % 2 ? 'rgba(255,240,210,.12)' : 'rgba(10,5,15,.12)'; g.lineWidth = 1; const x = rnd(i) * 256, y = rnd(i + 500) * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + rnd(i + 3) * 22, y + (rnd(i + 4) - .5) * 3); g.stroke(); }
  })();
  let PAT = null;
  function smooth(pts, step = 34, amp = 3.5, seed = 1) { // borde cortado a tijera
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step));
      for (let k = 0; k < n; k++) out.push([lerp(a[0], b[0], k / n) + (rnd(seed * 91 + i * 37 + k) - .5) * amp * 2, lerp(a[1], b[1], k / n) + (rnd(seed * 53 + i * 71 + k) - .5) * amp * 2]);
    }
    return out;
  }
  function trace(c, p) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); }
  function patch(c, pts, col, o = {}) {
    const p = smooth(pts, o.step || 34, o.amp ?? 3.5, o.seed || Math.round(pts[0][0] + pts[0][1]));
    c.save(); c.shadowColor = 'rgba(6,3,16,.55)'; c.shadowBlur = o.blur ?? 18; c.shadowOffsetY = 9; c.shadowOffsetX = 3; trace(c, p); c.fillStyle = col; c.fill(); c.restore();
    c.save(); trace(c, p); c.clip(); c.fillStyle = PAT || (PAT = c.createPattern(weave, 'repeat'));
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); c.fillRect(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    if (o.stripes) { c.strokeStyle = o.stripes; c.lineWidth = 9; for (let y = Math.min(...ys) + 26; y < Math.max(...ys); y += 34) { c.beginPath(); c.moveTo(Math.min(...xs), y); c.lineTo(Math.max(...xs), y + 6); c.stroke(); } }
    c.restore();
    if (o.st !== false) { // pespunte por dentro
      const cx = xs.reduce((a, b) => a + b, 0) / xs.length, cy = ys.reduce((a, b) => a + b, 0) / ys.length;
      const q = p.map(([x, y]) => { const d = Math.hypot(x - cx, y - cy) || 1, k = Math.min(.25, (o.inset || 11) / d); return [x + (cx - x) * k, y + (cy - y) * k]; });
      c.save(); trace(c, q); c.setLineDash(o.dash || [13, 11]); c.lineCap = 'round'; c.lineWidth = o.lw || 3.2; c.strokeStyle = o.st || 'rgba(243,230,200,.6)'; c.stroke(); c.restore();
    }
  }
  const ell = (x, y, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos(i / n * TAU), y + ry * Math.sin(i / n * TAU)]);
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function glow(c, x, y, r, col, a) { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = clamp(a); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  function line(c, pts, col, lw, dash) { c.save(); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; if (dash) c.setLineDash(dash); c.stroke(); c.restore(); }
  function cross(c, x, y, r, col, lw = 5) { line(c, [[x - r, y - r], [x + r, y + r]], col, lw); line(c, [[x + r, y - r], [x - r, y + r]], col, lw); }

  // hilo de lana que avanza, con torsión
  function yarn(c, path, k, col, lw, t) {
    if (k <= 0) return null;
    const n = 160, pts = [];
    const at = (u) => { const [a, b, d, e] = path, v = 1 - u; return [0, 1].map((j) => v * v * v * a[j] + 3 * v * v * u * b[j] + 3 * v * u * u * d[j] + u * u * u * e[j]); };
    for (let i = 0; i <= n * clamp(k); i++) { const u = i / n, [x, y] = at(u); const w = Math.sin(u * 38 - t * 5) * 16 * Math.sin(u * Math.PI); pts.push([x + w, y + w * .4]); }
    if (pts.length < 2) return pts[0] || path[0];
    c.save(); c.shadowColor = col; c.shadowBlur = 30; line(c, pts, col, lw); c.restore();
    line(c, pts, 'rgba(90,40,10,.45)', lw * .45, [6, 12]);
    return pts[pts.length - 1];
  }
  function note(c, x, y, s, col, a = 1) {
    c.save(); c.globalAlpha = clamp(a); c.translate(x, y); c.scale(s, s);
    patch(c, ell(0, 0, 22, 17, 12), col, { st: false, amp: 1.5, step: 12, blur: 8 });
    line(c, [[19, -2], [19, -64], [42, -44]], col, 7); c.restore();
  }
  // notas que salen con cada sonido del silbido
  function notes(c, t, list, t0, path, col, s) {
    let a = t0;
    list.forEach(([m, d], i) => { const age = t - a; a += d;
      if (age < 0 || age > 2.6) return;
      const u = clamp(age / 2.2), [p0, p1, p2, p3] = path, v = 1 - u;
      const q = [0, 1].map((j) => v * v * v * p0[j] + 3 * v * v * u * p1[j] + 3 * v * u * u * p2[j] + u * u * u * p3[j]);
      note(c, q[0] + 40 * Math.sin(i * 2 + age * 3), q[1] - 40 - (m - 79) * 9, s * (.7 + .3 * ease(age * 6)), col, 1 - ease((age - 1.8) / .8));
    });
  }

  function sky(c, t) {
    patch(c, rect(-80, -80, W + 160, H + 160), '#1b2350', { st: false, amp: 0, step: 500, blur: 0 });
    patch(c, [[-80, 330], [300, 250], [700, 360], [1160, 280], [1160, 1200], [-80, 1200]], '#24306a', { st: 'rgba(150,170,230,.25)' });
    for (let i = 0; i < 46; i++) { const x = rnd(i) * W, y = 40 + rnd(i + 9) * 640, r = 6 + rnd(i + 2) * 9, a = .45 + .55 * Math.abs(Math.sin(t * .8 + i * 2)); c.globalAlpha = a; cross(c, x, y, r, i % 5 ? CREAM : YARN, 3.5); line(c, [[x - r * 1.3, y], [x + r * 1.3, y]], CREAM, 2); c.globalAlpha = 1; }
    patch(c, ell(850, 320, 78, 78, 26), CREAM, { st: '#c9a96a', amp: 2 });
    patch(c, ell(888, 296, 62, 62, 22), '#24306a', { st: false, amp: 2, blur: 4 });
  }
  function mountain(c, t, eyes = 0) {
    patch(c, [[-120, 1250], [120, 700], [300, 900], [430, 760], [700, 1250]], '#3a2f63', { st: 'rgba(200,180,255,.35)' });
    patch(c, [[60, 1320], [540, 430], [640, 520], [1180, 1320]], '#245058', { st: 'rgba(160,240,220,.45)' });
    patch(c, [[430, 634], [540, 430], [640, 520], [720, 640], [650, 615], [600, 690], [540, 610], [480, 680]], '#e9e0ca', { st: '#8a9bb0', amp: 4 });
    for (let j = 0; j < 4; j++) { const y = 760 + j * 120; line(c, [[380 - j * 75, y + 80], [520 - j * 20, y], [610 + j * 10, y + 40], [760 + j * 80, y - 6 + 110]], j % 2 ? 'rgba(127,227,208,.45)' : 'rgba(243,230,200,.3)', 4, [18, 16]); }
    // ojos cosidos que se abren
    for (const x of [468, 632]) {
      if (eyes <= 0) continue;
      glow(c, x, 820, 130, 'rgba(255,200,80,.6)', eyes);
      patch(c, ell(x, 820, 46, 4 + 26 * eyes, 16), YARN, { st: false, amp: 1, step: 14 });
      patch(c, ell(x, 820, 9, 2 + 18 * eyes, 10), '#2a1630', { st: false, amp: .5, step: 8, blur: 2 });
      for (let k = -2; k <= 2; k++) line(c, [[x + k * 20, 820 - 8 - 26 * eyes], [x + k * 27, 820 - 26 - 30 * eyes]], CREAM, 4);
    }
  }
  function house(c, x, y, s, lit, roof, wall, seed) {
    c.save(); c.translate(x, y); c.scale(s, s);
    patch(c, rect(-90, -120, 180, 130), wall, { seed });
    patch(c, [[-116, -112], [0, -200], [116, -112]], roof, { seed: seed + 1 });
    patch(c, rect(-32, -82, 64, 60), lit ? '#ffca5f' : '#171a33', { seed: seed + 2, st: false, amp: 2, step: 20, blur: 4 });
    line(c, [[0, -82], [0, -22]], '#3a1f30', 6); line(c, [[-32, -52], [32, -52]], '#3a1f30', 6);
    if (lit) glow(c, 0, -52, 130, 'rgba(255,190,80,.55)', 1); else cross(c, 0, -52, 20, 'rgba(243,230,200,.35)', 4);
    c.restore();
  }
  const HOUSES = [[150, 1250, .9], [380, 1300, .75], [620, 1262, .7], [860, 1306, .95], [1010, 1225, .6], [250, 1420, 1.05]];
  function village(c, t, off) { // off: cuántas ventanas apagadas
    patch(c, [[-80, 1220], [260, 1160], [600, 1240], [900, 1180], [1160, 1220], [1160, 2000], [-80, 2000]], '#4b6b3c', { st: 'rgba(230,240,180,.4)' });
    const cols = [['#b4483c', '#d9b27a'], ['#7a3f6b', '#c98f63'], ['#c2702f', '#e2c79a']];
    HOUSES.forEach(([x, y, s], i) => house(c, x, y, s, !(off > i), cols[i % 3][0], cols[i % 3][1], 40 + i * 5));
    patch(c, [[-80, 1500], [380, 1440], [760, 1530], [1160, 1460], [1160, 2000], [-80, 2000]], '#35502f', { st: 'rgba(230,240,180,.35)' });
    for (let i = 0; i < 46; i++) { const x = rnd(i + 3) * W, y = 1560 + rnd(i + 30) * 320, col = ['#e86a5a', YARN, CREAM, '#c98ad0'][i % 4]; cross(c, x, y, 8, col, 5); line(c, [[x, y + 9], [x + 3, y + 36]], '#8fb46a', 4); }
  }
  // ---------- personajes de retazos ----------
  function ines(c, x, y, s, o = {}) {
    c.save(); c.translate(x, y); c.scale(s, s); const bob = o.talk ? Math.sin(o.t * 13) * 3 : 0;
    patch(c, [[-120, 250], [-70, 20], [70, 20], [120, 250]], '#d2493f', { seed: 7 });
    patch(c, [[-84, 40], [0, 150], [84, 40], [40, 0], [-40, 0]], '#f0a04b', { seed: 8, st: '#7a2b22' });
    c.translate(o.lean || 0, bob); c.rotate(o.tilt || 0);
    patch(c, ell(0, -56, 66, 72), '#c98a62', { seed: 9, st: false, amp: 2 });
    patch(c, [[-76, -50], [-70, -120], [0, -142], [70, -120], [76, -50], [48, -92], [0, -104], [-48, -92]], '#2b1a2e', { seed: 10, st: false, amp: 2 });
    for (let i = 0; i < 6; i++) patch(c, ell(78 + Math.sin(i) * 5, -40 + i * 33, 17, 22, 10), '#2b1a2e', { seed: 11 + i, st: false, amp: 1, blur: 6 });
    cross(c, 84, 162, 10, YARN, 6);
    const ey = o.wide ? 9 : 5; for (const dx of [-24, 24]) patch(c, ell(dx, -58, 7, ey, 8), '#25121c', { st: false, amp: 0, step: 8, blur: 0 });
    if (o.whistle) patch(c, ell(4, -24, 10, 11, 8), '#4a1c22', { st: false, amp: .5, step: 8, blur: 2 });
    else if (o.talk && Math.sin(o.t * 15) > 0) patch(c, ell(0, -23, 11, 9, 8), '#4a1c22', { st: false, amp: .5, step: 8, blur: 2 }); else line(c, [[-12, -23], [12, -23]], '#6a2a2a', 6);
    c.restore();
  }
  function ulp(c, x, y, s, t, talk) {
    c.save(); c.translate(x, y + (talk ? Math.sin(t * 10) * 3 : 0)); c.scale(s, s);
    line(c, [[150, -60], [190, 260]], '#8a5a34', 16);
    patch(c, [[-150, 260], [-90, -10], [0, -60], [90, -10], [150, 260]], '#8c6a3f', { seed: 21, stripes: '#3f2a35' });
    patch(c, ell(0, -90, 58, 64), '#b9805c', { seed: 22, st: false, amp: 2 });
    patch(c, [[-62, -74], [-30, -48], [0, -58], [30, -48], [62, -74], [46, -6], [0, 26], [-46, -6]], '#e9e0ca', { seed: 23, st: '#9a9488' });
    patch(c, ell(0, -140, 118, 22), '#3d2b3a', { seed: 24 });
    patch(c, [[-58, -142], [-46, -210], [46, -210], [58, -142]], '#3d2b3a', { seed: 25 });
    line(c, [[-54, -154], [54, -154]], '#d2493f', 12);
    for (const dx of [-20, 20]) line(c, [[dx - 8, -100], [dx + 8, -100]], '#25121c', 6);
    c.restore();
  }
  function lamp(c, x, y, t) { glow(c, x, y, 260, 'rgba(255,190,80,.6)', .9 + .1 * Math.sin(t * 7)); line(c, [[x, y - 58], [x, y - 34]], CREAM, 5); patch(c, rect(x - 28, y - 34, 56, 68), '#ffd27a', { st: '#8a4a20', amp: 1, step: 16 }); }
  // fachada con ventana abierta; dentro, Inés
  function windowScene(c, t, inner, o = {}) {
    const X = o.x || 540, Y = o.y || 920;
    patch(c, rect(X - 420, Y - 430, 840, 1500), '#8e5a57', { seed: 31, st: 'rgba(243,230,200,.3)', inset: 22 });
    patch(c, [[X - 500, Y - 390], [X, Y - 700], [X + 500, Y - 390]], '#6b2f45', { seed: 32, stripes: 'rgba(20,8,30,.35)' });
    patch(c, rect(X - 260, Y - 290, 520, 610), '#f0b45a', { seed: 33, st: '#8a4a20' });
    glow(c, X, Y, 520, 'rgba(255,190,90,.3)', 1);
    c.save(); c.beginPath(); c.rect(X - 250, Y - 280, 500, 590); c.clip(); inner(X, Y); c.restore();
    for (const s of [-1, 1]) { patch(c, rect(X + (s < 0 ? -370 : 265), Y - 300, 105, 630), '#356a70', { seed: 34 + s }); for (let i = 0; i < 6; i++) line(c, [[X + (s < 0 ? -350 : 285), Y - 250 + i * 100], [X + (s < 0 ? -285 : 350), Y - 250 + i * 100]], 'rgba(243,230,200,.35)', 6); }
    patch(c, rect(X - 300, Y + 300, 600, 62), '#d9b27a', { seed: 36, st: '#7a4a2a' });
    for (let i = 0; i < 9; i++) cross(c, X - 310 + i * 78, Y + 480 + (i % 2) * 26, 11, i % 2 ? YARN : CREAM, 5);
  }
  const talking = (t, k, i) => { const l = S.lines[k][i]; return l && t >= l[0] && t < l[1]; };
  function cam(c, z, fx, fy) { c.translate(fx, fy); c.scale(z, z); c.translate(-fx, -fy); }


  const PEAK = [560, 480];
  function thread(c, t, from, col, k, lw, seed) {
    const bend = (rnd(seed) - .5) * 520;
    return yarn(c, [from, [from[0] + bend, from[1] - 300], [PEAK[0] - bend * .4, PEAK[1] + 330], PEAK], k, col, lw, t + seed);
  }
  // la niña del recuerdo: retazos claros, dos moños
  function nina(c, x, y, s, t, a) {
    c.save(); c.globalAlpha = clamp(a); c.translate(x, y); c.scale(s, s);
    patch(c, [[-90, 190], [-55, 20], [55, 20], [90, 190]], '#e7b4c0', { seed: 61, st: '#8a4a60' });
    patch(c, ell(0, -40, 58, 62), '#c98a62', { seed: 62, st: false, amp: 2 });
    patch(c, [[-66, -38], [-56, -100], [0, -112], [56, -100], [66, -38], [40, -76], [-40, -76]], '#2b1a2e', { seed: 63, st: false, amp: 2 });
    for (const d of [-1, 1]) { patch(c, ell(d * 72, -78, 25, 25, 10), '#2b1a2e', { seed: 64 + d, st: false, amp: 1 }); cross(c, d * 66, -62, 11, YARN, 7); }
    for (const dx of [-21, 21]) line(c, [[dx - 10, -42], [dx, -36], [dx + 10, -42]], '#25121c', 5);
    line(c, [[-9, -10], [0, -6], [9, -10]], '#6a2a2a', 5);
    c.restore();
  }
  function room(c, t) {
    patch(c, rect(-80, -80, W + 160, H + 160), '#5a3a4e', { st: false, amp: 0, step: 500, blur: 0 });
    patch(c, rect(70, 360, 940, 1180), '#a86d58', { seed: 70, st: 'rgba(243,230,200,.5)', inset: 24 });
    patch(c, rect(640, 470, 270, 300), '#1b2350', { seed: 71, st: CREAM, amp: 2 });
    patch(c, ell(840, 540, 34, 34, 14), CREAM, { seed: 72, st: false, amp: 1, step: 12 });
    line(c, [[775, 470], [775, 770]], '#d9b27a', 14); line(c, [[640, 620], [910, 620]], '#d9b27a', 14);
    patch(c, rect(70, 1260, 940, 280), '#6b4236', { seed: 73, stripes: 'rgba(30,10,20,.35)' });
    glow(c, 300, 760, 520, 'rgba(255,190,90,.45)', 1);
  }

  const RED = '#ff4d43';
  function ball(c, x, y, r, col, t, seed, a = 1) {
    if (r < 4) return;
    const pulse = .5 + .5 * Math.sin(t * 2.4 + seed * 1.7);
    glow(c, x, y, r * 2.4, col, (.12 + .22 * pulse) * a);
    patch(c, ell(x, y, r, r, 18), col, { st: false, amp: 1.5, step: 14, blur: 10, seed: seed + 5 });
    c.save(); c.beginPath(); c.arc(x, y, r - 2, 0, TAU); c.clip();
    for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(x + (rnd(seed + i) - .5) * r, y + (rnd(seed + i + 40) - .5) * r, r * (.7 + rnd(i + seed) * .5), r * .35, rnd(seed * 3 + i) * 3.14, 0, TAU); c.strokeStyle = i % 2 ? 'rgba(255,245,220,.5)' : 'rgba(30,10,30,.35)'; c.lineWidth = Math.max(2, r * .07); c.stroke(); }
    c.restore();
  }
  function cave(c, t) {
    patch(c, rect(-80, -80, W + 160, H + 160), '#14102a', { st: false, amp: 0, step: 500, blur: 0 });
    patch(c, [[-80, -80], [1160, -80], [1160, 1750], [960, 900], [800, 380], [540, 250], [280, 380], [120, 900], [-80, 1750]], '#2e1f48', { st: 'rgba(200,170,255,.25)', inset: 24 });
    patch(c, [[-80, -80], [1160, -80], [1160, 1100], [1000, 520], [760, 170], [540, 90], [320, 170], [80, 520], [-80, 1100]], '#1f4750', { st: 'rgba(160,240,220,.3)', inset: 24 });
    patch(c, [[-80, 1480], [300, 1400], [700, 1500], [1160, 1420], [1160, 2000], [-80, 2000]], '#3a2f63', { st: 'rgba(200,180,255,.35)' });
  }
  const COLS = [TEAL, YARN, '#e86a5a', '#c98ad0', CREAM, '#8fb46a'];
  function balls(c, t, k = 1) {
    for (let i = 0; i < 34; i++) {
      const col = i % 6, x = 90 + (i % 5) * 225 + (rnd(i * 7) - .5) * 120, y = 230 + Math.floor(i / 5) * 160 + (rnd(i * 11) - .5) * 90 + Math.sin(t * 1.3 + i) * 9;
      if (Math.abs(x - 540) < 190 && y > 850) continue;
      const a = clamp(k * 34 - i * .6);
      line(c, [[x + (rnd(i) - .5) * 60, -60], [x, y - 40]], 'rgba(243,230,200,.22)', 3);
      if (a > 0) ball(c, x, y, (26 + rnd(i * 5) * 34) * a, COLS[col], t, i + 3);
    }
  }
  const PATH = [[250, 1330], [930, 1130], [180, 860], [548, 520]];
  const bez = (p, u) => [0, 1].map((j) => { const v = 1 - u; return v * v * v * p[0][j] + 3 * v * v * u * p[1][j] + 3 * v * u * u * p[2][j] + u * u * u * p[3][j]; });
  const SHOTS = [
    (c, t, d, p) => { cam(c, 1.22 - .14 * ease(p), 540, 850); sky(c, t); mountain(c, t, 0); village(c, t, 6);
      yarn(c, PATH, 1, RED, 11, t * .3);
      const u = .12 + .34 * p, [x, y] = bez(PATH, u); ines(c, x, y - 70 + Math.abs(Math.sin(t * 5.7)) * -10, .46, { t, tilt: .05 * Math.sin(t * 5.7) }); },
    (c, t, d, p) => { const isI = t >= S.lines[1][1][0] - .2;
      cam(c, 1.03 + .08 * p, 540, 950); sky(c, t); mountain(c, t, 0);
      if (!isI) { village(c, t, 6); ulp(c, 520 + Math.sin(t * 22) * (talking(t, 1, 0) ? 5 : 0), 1130, 1.7, t, talking(t, 1, 0)); lamp(c, 200, 1090 + Math.sin(t * 4) * 20, t); }
      else { yarn(c, [[540, 1330], [1000, 950], [100, 820], [548, 520]], 1, RED, 13, t * .3); ines(c, 540, 1040, 1.5, { t, talk: talking(t, 1, 1), lean: -6 }); } },
    (c, t, d, p) => { cam(c, 1.18 - .16 * ease(p), 540, 900); cave(c, t); balls(c, t, ease((d - .2) / 3.2));
      yarn(c, [[540, 1900], [900, 1450], [240, 1300], [540, 760]], 1, RED, 12, t * .3);
      ines(c, 540, 1190 - 60 * p, .85, { t, wide: d > 2 }); },
    (c, t, d, p) => { const m = t > S.lines[3][1][0] - .4; cam(c, 1.0 + .12 * ease(p), 540, 750); cave(c, t);
      for (let i = 0; i < 8; i++) ball(c, i % 2 ? 960 - rnd(i) * 80 : 120 + rnd(i) * 80, 250 + i * 130, 30 + rnd(i + 2) * 20, COLS[(i + 1) % 6], t, i + 50, .6);
      const talk = talking(t, 3, 1), R = 230 + (talk ? 12 * Math.abs(Math.sin(t * 11)) : 0);
      ball(c, 540, 600, R, RED, t, 99);
      if (m) { c.save(); c.globalAlpha = ease((t - S.lines[3][1][0] + .4) / .8);
        // silueta de la mamá bordada en la luz del ovillo
        c.beginPath(); c.arc(540, 600, 196, 0, TAU); c.fillStyle = 'rgba(55,8,30,.9)'; c.fill(); glow(c, 540, 590, 190, 'rgba(255,190,110,.6)', 1);
        patch(c, [[430, 775], [475, 640], [540, 610], [605, 640], [650, 775]], '#ffd9a0', { st: '#a33a2a', amp: 2, seed: 120 });
        patch(c, ell(540, 540, 62, 70, 22), '#3a1426', { st: false, amp: 2, seed: 121 });
        patch(c, ell(540, 556, 44, 52, 20), '#ffd9a0', { st: false, amp: 1.5, seed: 122 });
        patch(c, [[478, 650], [540, 745], [602, 650], [575, 630], [505, 630]], RED, { st: CREAM, amp: 2, seed: 123 });
        for (const dx of [-17, 17]) line(c, [[540 + dx - 9, 550], [540 + dx, 556], [540 + dx + 9, 550]], '#3a1426', 5);
        line(c, [[526, 580], [540, 587], [554, 580]], '#8a3a2a', 5); c.restore(); }
      ines(c, 540, 1090, 1.05, { t, talk: talking(t, 3, 0), wide: true }); },
    (c, t, d, p) => { const open = ease(d / .7); cam(c, 1.02 + .14 * ease(p), 540, 750); cave(c, t);
      for (const x of [340, 740]) { glow(c, x, 600, 260, 'rgba(255,200,80,.65)', open); patch(c, ell(x, 600, 140, 10 + 82 * open, 22), YARN, { st: false, amp: 2, step: 20 }); patch(c, ell(x, 600, 28, 4 + 62 * open, 14), '#2a1630', { st: false, amp: 1, step: 12, blur: 2 }); for (let k = -3; k <= 3; k++) line(c, [[x + k * 38, 600 - 18 - 80 * open], [x + k * 52, 600 - 74 - 90 * open]], CREAM, 8); }
      if (talking(t, 4, 0)) for (let i = 0; i < 3; i++) { const r = (t * .8 + i / 3) % 1; c.save(); c.globalAlpha = 1 - r; line(c, ell(540, 850, 70 + 330 * r, 26 + 90 * r, 30).concat([[610 + 330 * r, 850]]), TEAL, 7, [18, 14]); c.restore(); }
      ball(c, 730, 1180, 74, RED, t, 99); ines(c, 420, 1110, .9, { t, wide: true, tilt: -.04 }); },
    (c, t, d, p) => { const w = S.w, wh = t > w - .25; cam(c, 1.0 + .22 * ease(p), 540, 900); cave(c, t); balls(c, t, 1);
      ines(c, 520, 900, 2.0, { t, whistle: wh, tilt: wh ? -.06 : .03 });
      ball(c, 830, 1230, 105, RED, t, 99);
      if (t > w) { yarn(c, [[530, 855], [900, 760], [200, 420], [620, 130]], ease((t - w) / 1.5), TEAL, 13, t); notes(c, t, [[81, .5], [84, .5], [86, .6]], w, [[560, 840], [800, 760], [300, 520], [600, 300]], TEAL, 1.6); } },
  ];

  const sceneAt = (t) => { let k = 0; while (k + 1 < C.length && t >= C[k + 1]) k++; return k; };
  const SUB = { n: ['#f3e6c8', '#241a3a', ''], u: ['#e8b23f', '#2a1a10', 'DON ULPIANO'], i: ['#d2493f', '#fff6e6', 'INÉS'], m: ['#1f8c80', '#f4fff8', 'LA MONTAÑA'], a: ['#7d2440', '#ffeede', 'MAMÁ'] };
  function subtitle(c, t) {
    const s = S.subs.find((x) => t >= x.a && t < x.b); if (!s) return;
    const [bg, fg, name] = SUB[s.w];
    c.font = '800 54px Inter'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const lines = []; let cur = '';
    for (const w of s.text.split(' ')) { const n = cur ? cur + ' ' + w : w; if (c.measureText(n).width > 720 && cur) { lines.push(cur); cur = w; } else cur = n; }
    lines.push(cur);
    const w = Math.max(...lines.map((l) => c.measureText(l).width)) + 90, h = lines.length * 70 + 44, top = 1505 - h;
    patch(c, rect(510 - w / 2, top, w, h), bg, { seed: 99, st: fg, amp: 2, inset: 12, dash: [12, 10], lw: 3 });
    c.fillStyle = fg; lines.forEach((l, i) => c.fillText(l, 510, top + 72 + i * 70));
    if (name) { c.font = '800 30px Inter'; const nw = c.measureText(name).width + 50; patch(c, rect(510 - nw / 2, top - 40, nw, 50), '#241a3a', { seed: 98, st: false, amp: 1.5 }); c.fillStyle = CREAM; c.fillText(name, 510, top - 5); }
  }
  Studio.film({ fadeOut: .7, post: {}, draw(c, t) {
    const k = sceneAt(t), d = t - C[k], len = (C[k + 1] || END) - C[k];
    c.save(); SHOTS[k](c, t, d, clamp(d / len)); c.restore();
    const v = c.createRadialGradient(540, 900, 520, 540, 900, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,3,18,.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    // transición: corte de tela que cruza
    const edge = (C[k + 1] && C[k + 1] - t < .22) ? 1 - (C[k + 1] - t) / .22 : (k > 0 && d < .26 ? 1 - d / .26 : 0);
    if (edge > 0) { c.fillStyle = `rgba(20,10,34,${edge})`; c.fillRect(0, 0, W, H); }
    subtitle(c, t);
  } });
})();
