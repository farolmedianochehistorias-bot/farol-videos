(function () {
  const S = globalThis.SCORE, Studio = globalThis.Studio, G = globalThis.G;
  const W = 1080, H = 1920, TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const INK = '#070d1c', LINE = '#5d7bab', PALE = '#b9cbe6', AMBER = '#ffb44a', BLUE = '#bfe6ff';

  function path(c, pts, close) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); }
  function stroke(c, col, lw, a = 1) { c.strokeStyle = col; c.lineWidth = lw; c.globalAlpha = a; c.lineCap = 'round'; c.stroke(); c.globalAlpha = 1; }
  function glow(c, x, y, r, col, a) {
    if (a <= 0) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = clamp(a); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
  }
  // trama cruzada de grabado dentro del recorte actual
  function hatch(c, x, y, w, h, gap, ang, col, a, lw = 1.5) {
    const d = Math.hypot(w, h) / 2, cx = x + w / 2, cy = y + h / 2;
    c.save(); c.translate(cx, cy); c.rotate(ang); c.beginPath();
    for (let v = -d; v < d; v += gap) { c.moveTo(-d, v); for (let u = -d + 60; u <= d; u += 60) c.lineTo(u, v + (rnd(v * 7 + u) - .5) * 2.4); }
    stroke(c, col, lw, a); c.restore();
  }
  // líneas de agua u olas
  function swell(c, t, y0, y1, gap, col, a, amp, x0 = 0, x1 = W) {
    for (let j = 0, y = y0; y < y1; y += gap, j++) {
      let x = x0 - rnd(j) * 200 + Math.sin(t * .5 + j) * 14;
      for (let i = 0; x < x1; i++) {
        const L = 50 + rnd(j * 31 + i) * 150;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L / 2, y - amp - 3 * Math.sin(t * 1.3 + i + j), x + L, y);
        stroke(c, col, 2.2, a * (.4 + .6 * rnd(j * 17 + i * 3)));
        x += L + 30 + rnd(j * 13 + i) * 120;
      }
    }
  }

  // ---------- fondo del mar y cable (coordenadas de mundo) ----------
  const bedY = (x) => 1330 + 60 * Math.sin(x / 260) + 30 * Math.sin(x / 97) - (x > 1900 ? Math.pow((x - 1900) / 1500, 1.7) * 1000 : 0);
  function cable(c, x0, x1, lit, t) {
    const pts = []; for (let x = x0; x <= x1; x += 14) pts.push([x, bedY(x) - 14 + 7 * Math.sin(x / 55)]);
    path(c, pts); stroke(c, '#02050d', 40); path(c, pts); stroke(c, '#41597f', 28);
    for (let i = 1; i < pts.length; i += 2) { const [x, y] = pts[i]; c.beginPath(); c.moveTo(x - 9, y + 12); c.quadraticCurveTo(x, y, x + 9, y - 12); stroke(c, PALE, 2.5, .55); }
    if (lit) { path(c, pts); c.save(); c.shadowColor = BLUE; c.shadowBlur = 30; stroke(c, BLUE, 6, lit); c.restore(); }
  }
  function frayed(c, x, t, k) {
    const y = bedY(x) - 14 + 7 * Math.sin(x / 55);
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i - 4) * .2 + Math.sin(t * .8 + i) * .04, L = 55 + rnd(i) * 60;
      c.beginPath(); c.moveTo(x + 8, y + (i - 4) * 2.6); c.quadraticCurveTo(x - 25, y + (i - 4) * 9, x + Math.cos(a) * L, y - Math.sin(a) * L);
      stroke(c, i % 2 ? PALE : LINE, 3.5);
    }
    glow(c, x - 40, y, 260, BLUE, k); glow(c, x - 40, y, 60, '#ffffff', k);
    if (k > .15) for (let i = 0; i < 16; i++) { const a = rnd(i + 3) * TAU, r0 = 40 + rnd(i) * 40, r1 = r0 + 40 + rnd(i + 9) * 110 * k;
      path(c, [[x - 40 + Math.cos(a) * r0, y + Math.sin(a) * r0], [x - 40 + Math.cos(a) * r1, y + Math.sin(a) * r1]]); stroke(c, BLUE, 3, k); }
  }
  function sea(c, t, camX, camY, zoom, flash, lit) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#132a52'); g.addColorStop(.55, '#0b1731'); g.addColorStop(1, '#040814'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) { const x = 80 + i * 200 + Math.sin(t * .3 + i * 2) * 60; path(c, [[x, -20], [x + 60, -20], [x - 120, 1200], [x - 300, 1200]], true); c.fillStyle = `rgba(90,140,200,${.035 + .02 * Math.sin(t * .7 + i)})`; c.fill(); }
    c.restore();
    swell(c, t, 60, 1150, 46, LINE, .42, 7);
    wreck(c, camX);
    fish(c, t, 330, 1, 95, 9, 5); fish(c, t, 760, -1, 60, 6, 41);
    c.save(); c.translate(W / 2, 1150); c.scale(zoom, zoom); c.translate(-camX, -camY);
    const bed = []; for (let x = camX - 900; x <= camX + 900; x += 20) bed.push([x, bedY(x)]);
    path(c, [...bed, [camX + 900, camY + 1500], [camX - 900, camY + 1500]], true); c.fillStyle = '#0a1228'; c.fill();
    c.save(); c.clip(); hatch(c, camX - 900, camY - 1300, 1800, 2600, 17, .5, LINE, .34); hatch(c, camX - 900, camY + 260, 1800, 900, 13, -.6, LINE, .25);
    for (let k = 1; k < 7; k++) { path(c, bed.map(([x, y]) => [x, y + k * k * 11 + 8])); stroke(c, LINE, 3, .5 - k * .06); } c.restore();
    path(c, bed); stroke(c, PALE, 3, .6);
    for (let i = -3; i < 40; i++) { const x = i * 130 + rnd(i) * 90; if (x < camX - 900 || x > camX + 900) continue;
      c.beginPath(); c.ellipse(x, bedY(x) + 40 + rnd(i + 5) * 120, 14 + rnd(i + 2) * 30, 8 + rnd(i + 8) * 12, 0, 0, TAU); c.fillStyle = INK; c.fill(); stroke(c, LINE, 2.5, .7); }
    weeds(c, t, camX);
    for (let i = 0; i < 26; i++) { const u = (t * (.16 + rnd(i) * .2) + rnd(i + 3)) % 1, x = camX - 500 + rnd(i + 20) * 1000 + 14 * Math.sin(t * 3 + i); c.beginPath(); c.arc(x, bedY(x) - u * 620, 3 + rnd(i + 1) * 7, 0, TAU); stroke(c, PALE, 2, .55 * (1 - u)); }
    cable(c, 360, camX + 900, lit, t); frayed(c, 360, t, flash);
    c.restore();
    for (let i = 0; i < 110; i++) { const y = ((rnd(i + 50) * H - t * (8 + rnd(i) * 22)) % H + H) % H, x = rnd(i) * W + Math.sin(t + i) * 12;
      c.beginPath(); c.arc(x, y, 1 + rnd(i + 7) * 2.6, 0, TAU); c.fillStyle = PALE; c.globalAlpha = .18 + .3 * rnd(i + 2); c.fill(); c.globalAlpha = 1; }
  }


  // ---------- detalles de ambiente ----------
  function weeds(c, t, camX) {
    for (let i = -2; i < 34; i++) { const x = i * 155 + rnd(i + 70) * 90; if (x < camX - 800 || x > camX + 800 || Math.abs(x - 320) < 130) continue;
      for (let j = 0; j < 4; j++) { const h = 110 + rnd(i * 9 + j) * 230, bx = x + j * 17, by = bedY(bx) + 45 + j * 12;
        c.beginPath(); c.moveTo(bx, by); c.bezierCurveTo(bx + 34 * Math.sin(t * .9 + i + j), by - h * .35, bx - 34 * Math.sin(t * .9 + i + j + 1), by - h * .7, bx + 30 * Math.sin(t * .9 + i + j + 2), by - h);
        stroke(c, '#02060f', 12); stroke(c, j % 2 ? '#3f6f7d' : LINE, 3.5, .75); } }
  }
  function wreck(c, camX) {
    c.save(); c.translate(-camX * .28 + 930, 0); c.beginPath(); c.moveTo(-60, 1040); c.quadraticCurveTo(190, 1135, 470, 990); stroke(c, '#050b18', 34); stroke(c, LINE, 3, .5);
    for (let i = 0; i < 9; i++) { const x = -30 + i * 58, y = 1050 + 40 * Math.sin(i / 8 * Math.PI); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 36, y - 130, x + 8 * rnd(i), y - 150 - 110 * rnd(i + 4)); stroke(c, '#060d1d', 17); stroke(c, LINE, 2.5, .42); }
    path(c, [[210, 1070], [265, 700]]); stroke(c, '#060d1d', 20); path(c, [[175, 780], [345, 815]]); stroke(c, '#060d1d', 11); c.restore();
  }
  function fish(c, t, y0, dir, speed, n, seed) {
    for (let i = 0; i < n; i++) { const x = ((rnd(seed + i) * 420 + t * speed) % 1700) - 300, px = dir > 0 ? x : W - x, y = y0 + rnd(seed + i + 9) * 200 + 14 * Math.sin(t * 2 + i), L = 20 + rnd(seed + i + 3) * 22, w = 6 * Math.sin(t * 11 + i);
      c.save(); c.translate(px, y); c.scale(dir, 1); c.beginPath(); c.moveTo(L, 0); c.quadraticCurveTo(0, -L * .48, -L * .7, 0); c.lineTo(-L * 1.15, -L * .38 + w); c.lineTo(-L * 1.1, L * .38 + w); c.lineTo(-L * .7, 0); c.quadraticCurveTo(0, L * .48, L, 0); c.fillStyle = '#04091a'; c.fill(); stroke(c, LINE, 2, .75);
      c.beginPath(); c.arc(L * .55, -2, 2.4, 0, TAU); c.fillStyle = PALE; c.fill(); c.restore(); }
  }
  function snow(c, t) { for (let i = 0; i < 170; i++) { const sp = 45 + rnd(i) * 75, y = 110 + ((rnd(i + 5) * 940 + t * sp) % 940), x = 150 + ((rnd(i + 11) * 780 + t * 22 + 24 * Math.sin(t + i)) % 780);
      c.beginPath(); c.arc(x, y, 1.2 + rnd(i + 2) * 2.6, 0, TAU); c.fillStyle = '#e6eefc'; c.globalAlpha = .25 + .55 * rnd(i + 8); c.fill(); } c.globalAlpha = 1; }
  function lighthouse(c, t) {
    const a = Math.sin(t * .7) * .5; c.save(); c.globalCompositeOperation = 'lighter'; path(c, [[232, 690], [960, 560 + 420 * a], [960, 640 + 420 * a]], true); c.fillStyle = 'rgba(255,226,170,.09)'; c.fill(); c.restore();
    path(c, [[212, 800], [220, 704], [244, 704], [254, 798]], true); c.fillStyle = INK; c.fill(); stroke(c, LINE, 2.5); c.fillStyle = INK; c.fillRect(214, 678, 36, 26); glow(c, 232, 691, 46, AMBER, .95);
    path(c, [[210, 678], [232, 660], [254, 678]], true); c.fillStyle = INK; c.fill(); stroke(c, LINE, 2);
  }
  function room(c, t) {
    for (let r = 0, y = 70; y < 1240; y += 78, r++) for (let x = (r % 2) * -70; x < W; x += 140) { c.beginPath(); c.roundRect(x + 4, y + 4, 132, 70, 14); stroke(c, LINE, 2, .12 + .1 * rnd(r * 31 + x)); }
    // repisa con libros y frascos
    path(c, [[0, 690], [128, 690]]); stroke(c, PALE, 6, .5);
    [[8, 120, 24], [34, 96, 20], [56, 134, 26], [86, 104, 30]].forEach(([x, h, w], i) => { c.fillStyle = '#0d1630'; c.fillRect(x, 686 - h, w, h); c.strokeStyle = LINE; c.lineWidth = 2.5; c.strokeRect(x, 686 - h, w, h); path(c, [[x, 700 - h], [x + w, 700 - h]]); stroke(c, i % 2 ? AMBER : PALE, 2, .5); });
    // reloj de péndulo
    c.beginPath(); c.arc(82, 430, 56, 0, TAU); c.fillStyle = '#0c1630'; c.fill(); stroke(c, LINE, 7); stroke(c, PALE, 2, .7);
    path(c, [[82, 430], [82, 394]]); stroke(c, PALE, 4); path(c, [[82, 430], [106, 442]]); stroke(c, PALE, 4);
    const p = Math.sin(t * Math.PI) * .22; path(c, [[82, 486], [82 + 110 * Math.sin(p), 486 + 110 * Math.cos(p)]]); stroke(c, LINE, 4); c.beginPath(); c.arc(82 + 110 * Math.sin(p), 486 + 110 * Math.cos(p), 20, 0, TAU); c.fillStyle = '#14213f'; c.fill(); stroke(c, PALE, 2.5, .8);
    // cortina que se mece
    const w = 14 * Math.sin(t * .9); c.beginPath(); c.moveTo(915, 80); c.lineTo(1080, 80); c.lineTo(1080, 1240); c.lineTo(975 + w, 1240); c.bezierCurveTo(1015, 900, 935 + w, 700, 975, 520); c.bezierCurveTo(985, 330, 940, 190, 915, 80); c.closePath();
    c.save(); c.globalAlpha = .93; c.fillStyle = '#0b1128'; c.fill(); c.clip(); for (let x = 930; x < 1100; x += 24) { c.beginPath(); c.moveTo(x, 80); c.bezierCurveTo(x + 30 + w, 450, x - 20, 800, x + 14 + w, 1240); stroke(c, LINE, 3, .28); } c.restore();
  }
  function arcs(c, t, k) { if (k <= 0) return; c.save(); c.shadowColor = BLUE; c.shadowBlur = 18; const f = Math.floor(t * 15);
    for (let i = 0; i < 4; i++) { if (rnd(f * 7 + i) < .45) continue; let x = 345, y = 1215; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (rnd(f + i * 13 + j) - .5) * 70; y -= rnd(f + i * 5 + j + 40) * 34; c.lineTo(x, y); } stroke(c, BLUE, 3, k); }
    c.restore(); }

  // ---------- estación ----------
  function aurora(c, t, k) {
    if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter';
    for (let b = 0; b < 3; b++) for (let x = 130; x < 960; x += 9) {
      const y = 330 + b * 110 + 70 * Math.sin(x / 150 + t * .7 + b * 2) + 25 * Math.sin(x / 47 - t), h = 130 + 110 * rnd(x + b) + 40 * Math.sin(t * 2 + x / 30);
      const col = b === 1 ? '235,70,90' : '70,230,150';
      const g = c.createLinearGradient(0, y - h, 0, y + 20); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.85, `rgba(${col},${.34 * k})`); g.addColorStop(1, `rgba(${col},0)`);
      c.strokeStyle = g; c.lineWidth = 4 + rnd(x * 3 + b) * 5; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + 6, y + 20); c.stroke();
    }
    c.restore();
  }
  const LINEPTS = []; // del telégrafo al mar, por la ventana
  for (let i = 0; i <= 120; i++) { const u = i / 120, m = 1 - u;
    LINEPTS.push([m * m * m * 330 + 3 * m * m * u * 260 + 3 * m * u * u * 620 + u * u * u * 600, m * m * m * 1225 + 3 * m * m * u * 900 + 3 * m * u * u * 1000 + u * u * u * 770]); }
  const at = (u) => LINEPTS[Math.round(clamp(u) * 120)];
  function windowPath(c) { c.beginPath(); c.moveTo(150, 1040); c.lineTo(150, 500); c.arc(540, 500, 390, Math.PI, 0); c.lineTo(930, 1040); c.closePath(); }
  function elisa(c, t, stand, lift, rim, rimA) {
    // silueta: abrigo largo y moño, de perfil mirando a la izquierda; la cara nunca se distingue
    const dy = -70 * stand, x = 760 + 60 * stand, lean = (1 - stand) * -34 + Math.sin(t * 1.1) * 3;
    c.save(); c.translate(x, dy);
    const body = () => { c.beginPath(); c.moveTo(-62 + lean, 850); c.bezierCurveTo(-112 + lean, 900, -100, 1020, -82, 1100); c.bezierCurveTo(-128, 1230, -150, 1380, -168, 1520);
      c.lineTo(150, 1520); c.bezierCurveTo(128, 1330, 108, 1190, 74, 1095); c.bezierCurveTo(106, 990, 96 + lean, 880, 34 + lean, 846); c.quadraticCurveTo(-14 + lean, 824, -62 + lean, 850); c.closePath(); };
    const head = () => { c.beginPath(); c.ellipse(-24 + lean * 1.3, 770, 56, 64, -.12, 0, TAU); c.moveTo(78 + lean * 1.3, 752); c.arc(40 + lean * 1.3, 752, 38, 0, TAU); };
    for (const f of [body, head]) { f(); c.save(); c.shadowColor = rim; c.shadowBlur = 40 * rimA; c.strokeStyle = rim; c.globalAlpha = .25 + .75 * rimA; c.lineWidth = 9; c.stroke(); c.restore(); }
    for (const f of [body, head]) { f(); c.fillStyle = INK; c.fill(); c.save(); c.clip(); hatch(c, -200, 690, 400, 850, 13, 1.15, LINE, .3); c.restore(); }
    c.beginPath(); c.moveTo(-68 + lean, 858); c.quadraticCurveTo(-20, 1000, 20, 1035); c.quadraticCurveTo(80, 960, 70 + lean, 862); c.quadraticCurveTo(0, 900, -68 + lean, 858); c.fillStyle = '#101b38'; c.fill(); stroke(c, LINE, 3, .8);
    for (let i = 0; i < 11; i++) { const fx = -46 + i * 11, fy = 930 + 100 * Math.sin((i + 1) / 12 * Math.PI); path(c, [[fx, fy], [fx - 3 + 4 * Math.sin(t * 2 + i), fy + 30]]); stroke(c, LINE, 3, .8); }
    { const b = (t % 3.2) / 1.4; if (b < 1) glow(c, -100 - 40 * b + lean, 790 - 14 * b, 20 + 34 * b, 'rgba(210,225,255,.5)', .5 * Math.sin(Math.PI * b)); }
    c.beginPath(); c.moveTo(-30, 870); c.bezierCurveTo(-60, 1000, -20, 1100, -46, 1500); stroke(c, LINE, 3, .55);
    // brazo: a la llave, o con el farol en el pecho
    const hx = lerp(lerp(-300 - 60, -200, stand), -122, lift), hy = lerp(lerp(1200, 1150 - dy * .4, stand), 990, lift);
    c.beginPath(); c.moveTo(-10 + lean, 900); c.quadraticCurveTo(lerp(-90, -120, lift), lerp(1130, 1100, lift), hx, hy);
    stroke(c, rim, 56, .2 + .6 * rimA); c.beginPath(); c.moveTo(-10 + lean, 900); c.quadraticCurveTo(lerp(-90, -120, lift), lerp(1130, 1100, lift), hx, hy); stroke(c, INK, 46);
    if (lift > 0) lantern(c, hx - 34, hy - 20, t, lift);
    c.restore();
  }
  let LAMP = 1;
  function lantern(c, x, y, t, a = 1) {
    a *= LAMP;
    c.save(); c.globalAlpha = a; const f = 1 + .06 * Math.sin(t * 13) + .04 * Math.sin(t * 31);
    glow(c, x, y, 330 * f, 'rgba(255,170,60,.75)', .8 * a);
    path(c, [[x - 30, y - 44], [x + 30, y - 44], [x + 40, y + 34], [x - 40, y + 34]], true); c.fillStyle = AMBER; c.fill(); stroke(c, INK, 9);
    path(c, [[x, y - 40], [x, y + 30]]); stroke(c, INK, 5);
    c.beginPath(); c.arc(x, y - 48, 28, Math.PI, 0); stroke(c, INK, 8); c.fillStyle = INK; c.fillRect(x - 46, y + 34, 92, 14);
    glow(c, x, y, 50, '#fff3d0', .9 * a); c.restore();
  }
  function station(c, t, st) {
    const storm = st.storm;
    const dark = st.dark;
    c.fillStyle = '#0a1022'; c.fillRect(0, 0, W, H); hatch(c, 0, 0, W, H, 15, Math.PI / 2, LINE, .2); hatch(c, 0, 0, W, H, 26, .7, LINE, .1);
    room(c, t);
    c.save(); windowPath(c); c.clip();
    const g = c.createLinearGradient(0, 100, 0, 800); g.addColorStop(0, '#0b1a3c'); g.addColorStop(1, '#23406e'); c.fillStyle = g; c.fillRect(100, 80, 900, 1000);
    for (let i = 0; i < 90; i++) { c.fillStyle = PALE; c.globalAlpha = .3 + .5 * Math.abs(Math.sin(t * .8 + i)); c.fillRect(150 + rnd(i) * 780, 120 + rnd(i + 40) * 560, 3, 3); } c.globalAlpha = 1;
    aurora(c, t, storm);
    c.fillStyle = '#0a1834'; c.fillRect(100, 760, 900, 320);
    swell(c, t, 776, 1040, 21, storm > .5 ? '#69c9a8' : LINE, .8, 4, 150, 930);
    path(c, [[150, 800], [240, 786], [330, 840], [420, 862], [460, 960], [520, 1040], [150, 1040]], true); c.fillStyle = INK; c.fill(); c.save(); c.clip(); hatch(c, 150, 780, 400, 270, 11, -.9, LINE, .4); c.restore();
    lighthouse(c, t); snow(c, t);
    for (const [x, y] of [[150, 1040], [930, 1040], [930, 640]]) glow(c, x, y, 190, 'rgba(190,215,255,.35)', .7);
    // el cable, visible y luego encendido
    path(c, LINEPTS); stroke(c, '#02050d', 9); path(c, LINEPTS); stroke(c, LINE, 3, .8);
    c.restore();
    windowPath(c); stroke(c, '#02050d', 40); windowPath(c); stroke(c, LINE, 12); windowPath(c); stroke(c, PALE, 2.5, .7);
    path(c, [[540, 110], [540, 420]]); stroke(c, '#02050d', 12, .9); path(c, [[150, 500], [930, 500]]); stroke(c, '#02050d', 10, .7);
    // mesa, aparato y farol
    c.fillStyle = '#070b18'; c.fillRect(0, 1250, W, 700); c.save(); c.beginPath(); c.rect(0, 1250, W, 700); c.clip(); hatch(c, 0, 1250, W, 700, 14, 0, LINE, .22); c.restore();
    path(c, [[0, 1250], [520, 1250]]); stroke(c, PALE, 4, .5);
    const lit = st.lit;
    if (lit > 0) { c.save(); c.shadowColor = BLUE; c.shadowBlur = 30; path(c, LINEPTS.slice(0, 2 + Math.floor(lit * 119))); stroke(c, BLUE, 7, 1); c.restore(); }
    const tap = [...st.tapsE, ...st.tapsR].reduce((m, x) => Math.max(m, t >= x ? Math.exp(-(t - x) * 14) : 0), 0);
    c.fillStyle = '#152241'; c.fillRect(270, 1225, 150, 28); c.strokeStyle = PALE; c.lineWidth = 3; c.strokeRect(270, 1225, 150, 28);
    path(c, [[292, 1210 + 9 * tap], [412, 1198 - 4 * tap]]); stroke(c, PALE, 9); c.beginPath(); c.arc(412, 1192 - 4 * tap, 15, 0, TAU); c.fillStyle = INK; c.fill(); stroke(c, PALE, 3);
    if (st.table) lantern(c, 130, 1200, t, st.table);
    // pulsos que salen (ámbar) y que llegan (azul)
    for (const x of st.tapsE) { const u = (t - x) / 1.7; if (u > 0 && u < 1) { const p = at(u); glow(c, p[0], p[1], 70, AMBER, 1); glow(c, p[0], p[1], 16, '#fff6dd', 1); } }
    
    for (const x of st.tapsR) { const u = (x - t) / 1.1; if (u > 0 && u < 1) { const p = at(u); glow(c, p[0], p[1], 90, BLUE, 1); glow(c, p[0], p[1], 20, '#ffffff', 1); }
      if (t >= x) glow(c, 345, 1210, 380, 'rgba(140,200,255,.8)', Math.exp(-(t - x) * 3)); }
    if (dark) { c.fillStyle = `rgba(2,5,14,${.25})`; c.fillRect(0, 0, W, H); }
    arcs(c, t, st.arcs);
    elisa(c, t, st.stand, st.lift, st.rim, st.rimA);
    if (lit > 0) glow(c, 540, 700, 800, 'rgba(120,220,190,.35)', lit);
  }

  const FADE = '3,6,14', VIG = .6;
  const base = { storm: .28, dark: 0, lit: 0, tapsE: [], tapsR: [], table: .8, arcs: 0, stand: 1, lift: 0, rim: BLUE, rimA: .8 };
  function cam(c, z, fx, fy) { c.translate(fx, fy); c.scale(z, z); c.translate(-fx, -fy); }
  function mote(c, x, y, col, r, a) { glow(c, x, y, r * 5, col, a); glow(c, x, y, r * 1.4, '#ffffff', a); }
  // cachalote: cabeza grande y roma, mandibula fina, cola; mira a la izquierda. origen = centro de la cabeza
  function whaleBody(c) { c.beginPath(); c.moveTo(-330, -120); c.bezierCurveTo(-300, -215, -150, -230, 80, -205); c.bezierCurveTo(330, -180, 540, -110, 760, -30);
    c.quadraticCurveTo(850, -40, 960, -150); c.quadraticCurveTo(930, -20, 880, 5); c.quadraticCurveTo(950, 40, 975, 160); c.quadraticCurveTo(850, 70, 750, 40);
    c.bezierCurveTo(520, 130, 260, 190, 40, 150); c.lineTo(-250, 100); c.quadraticCurveTo(-340, 80, -340, 0); c.closePath(); }
  function whale(c, t, x, y, s, eye, jaw, tail = 0) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * .6) * .012 + tail);
    c.save(); c.translate(-10, 120); c.rotate(-jaw); c.beginPath(); c.moveTo(40, 20); c.lineTo(-290, -12); c.quadraticCurveTo(-305, 12, -270, 24); c.quadraticCurveTo(-80, 80, 60, 50); c.closePath(); c.fillStyle = '#060c1c'; c.fill(); stroke(c, LINE, 4); c.restore();
    whaleBody(c); c.fillStyle = '#081024'; c.fill(); stroke(c, LINE, 6);
    c.save(); whaleBody(c); c.clip(); hatch(c, -350, -250, 1340, 460, 14, .45, LINE, .28);
    for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(-330, 60 + i * 16); c.quadraticCurveTo(200, 150 + i * 14, 760, i * 12); stroke(c, PALE, 2.5, .22); }
    for (let i = 0; i < 14; i++) { const sx = -280 + rnd(i) * 420, sy = -170 + rnd(i + 3) * 160; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 26 + rnd(i + 8) * 40, sy + rnd(i + 5) * 26 - 13); stroke(c, PALE, 2, .3); }
    c.restore();
    c.beginPath(); c.moveTo(120, 110); c.quadraticCurveTo(150, 250, 290, 270); c.quadraticCurveTo(230, 170, 215, 125); c.closePath(); c.fillStyle = '#060c1c'; c.fill(); stroke(c, LINE, 4);
    // ojo pequeño
    const o = clamp(eye); c.beginPath(); c.ellipse(20, 62, 30, 3 + 22 * o, 0, 0, TAU); c.fillStyle = o > .05 ? '#cfe4ff' : '#050a18'; c.fill(); stroke(c, PALE, 3, .8);
    if (o > .05) { c.beginPath(); c.arc(16, 62, 13 * o, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(11, 57, 4 * o, 0, TAU); c.fillStyle = '#fff'; c.fill(); glow(c, 20, 62, 90, BLUE, .25 * o); }
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(20, 62, 48 + i * 15, Math.PI * 1.15, Math.PI * 1.85); stroke(c, LINE, 2.5, .45 - i * .1); }
    c.restore();
  }
  function water(c, t, top, deep) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, deep); c.fillStyle = g; c.fillRect(-200, -200, W + 400, H + 400); swell(c, t, 80, H - 100, 58, LINE, .3, 7); }
  function bubbles(c, t, x, y, n, spread, a) { for (let i = 0; i < n; i++) { const u = (t * (.12 + rnd(i) * .2) + rnd(i + 3)) % 1, r = 3 + rnd(i + 1) * 12; c.beginPath(); c.arc(x + (rnd(i + 20) - .5) * spread + 12 * Math.sin(t * 2 + i), y - u * 900, r, 0, TAU); stroke(c, PALE, 2, a * (1 - u)); } }
  function exterior(c, t, pulses, spout, lift, aur, sp) {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#050a1c'); g.addColorStop(1, '#1b335c'); c.fillStyle = g; c.fillRect(-200, -200, W + 400, H + 400);
    for (let i = 0; i < 200; i++) { c.fillStyle = PALE; c.globalAlpha = .2 + .6 * Math.abs(Math.sin(t * .6 + i * 1.7)); c.fillRect(rnd(i) * W, rnd(i + 40) * 820, 3, 3); } c.globalAlpha = 1;
    c.save(); c.translate(0, 80); aurora(c, t, aur); c.restore();
    c.fillStyle = '#081630'; c.fillRect(-200, 880, W + 400, H); swell(c, t, 896, 1500, 30, LINE, .65, 4, -100, W + 100);
    if (sp) { const x = 230, y = 935; let on = 0; for (const a of spout) if (t >= a) on = Math.max(on, Math.exp(-(t - a) * 3.2));
      c.save(); c.shadowColor = BLUE; c.shadowBlur = 25;
      for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + i * 14, y - 150, x + i * 46, y - 120 + Math.abs(i) * 26); stroke(c, BLUE, 6, on); } c.restore();
      glow(c, x, y - 90, 230, BLUE, on); c.beginPath(); c.moveTo(x - 75, y + 8); c.quadraticCurveTo(x, y - 26, x + 90, y + 8); c.fillStyle = INK; c.fill(); stroke(c, LINE, 2.5); }
    // acantilado
    const CL = [[1080, 1000], [860, 1030], [700, 1060], [600, 1090], [560, 1180], [590, 1270], [500, 1420], [520, 1920], [1080, 1920]]; path(c, CL, true); c.fillStyle = INK; c.fill(); c.save(); c.clip(); hatch(c, 480, 980, 620, 940, 13, -.9, LINE, .34); c.restore(); path(c, CL, true); stroke(c, LINE, 4, .7);
    let on = .1; for (const a of pulses) if (t >= a && t < a + .28) on = 1;
    c.save(); c.translate(790, 1062); c.scale(.62, .62); c.translate(-760, -1520); LAMP = pulses.length ? on : 1; elisa(c, t, 1, lift, AMBER, .35 + .35 * on); LAMP = 1; c.restore();
    if (pulses.length && on > .5) glow(c, 710, 750, 420, 'rgba(255,180,70,.6)', .8);
  }
  const SHOTS = [
    (c, t, d, p) => { water(c, t, '#0c1d3e', '#02050e'); cam(c, 1.0 + p * .08, 540, 900); whale(c, t, 560, 820, 2.5, ease((d - 1.6) / 1.0), 0); bubbles(c, t, 330, 1350, 34, 500, .7); },
    (c, t, d, p) => { water(c, t, '#2a4d80', '#040a18');
      const up = d < 2.8 ? ease(d / 2.6) : 1 - ease((d - 4.2) / 2.2), y = lerp(1420, 560, up);
      whale(c, t, 450, y, .95, 1, 0, -.22 * up * (d < 3.5 ? 1 : -.6));
      const g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, '#0a1330'); g.addColorStop(1, '#16305a'); c.fillStyle = g; c.fillRect(0, 0, W, 300);
      for (let j = 0; j < 3; j++) { c.beginPath(); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, 300 + j * 12 + 9 * Math.sin(x / 60 + t * 2 + j)); stroke(c, PALE, 3, .7 - j * .2); }
      const blow = d - 2.6; if (blow > 0 && blow < 1.8) { for (let i = 0; i < 60; i++) { const u = clamp(blow * 1.3 - rnd(i) * .4); mote(c, 220 + (rnd(i + 2) - .5) * 260 * u, 300 - u * 240 + u * u * 90, BLUE, 2 + rnd(i) * 4, (1 - blow / 1.8) * .8); } }
      bubbles(c, t, 600, y + 500, 30, 600, .6); },
    (c, t, d, p) => { sea(c, t, 420, 1270, 1.0, 0, .12); const z = lerp(1.25, 1.0, ease(p * 1.4));
      cam(c, z, 420, 1100); const tap = S.tapsR.reduce((m, a) => Math.max(m, t >= a ? Math.exp(-(t - a) * 9) : 0), 0);
      whale(c, t, 700, 930, .78, .9, .04 + .13 * tap);
      for (const a of S.tapsR) { const u = (t - a) / 1.6; if (u > 0 && u < 1) mote(c, 430 - u * 80, 1110 - u * 560 + 40 * Math.sin(u * 7), BLUE, 13, 1 - u * .7); if (t >= a) glow(c, 440, 1120, 260, BLUE, Math.exp(-(t - a) * 6)); }
      bubbles(c, t, 500, 1100, 14, 200, .5); },
    (c, t, d, p) => { cam(c, 1.02 + p * .16, 560, 1100); const off = ease((d - .6) / 4.2);
      station(c, t, { ...base, storm: .9 * (1 - off), tapsE: [], stand: 0, rim: AMBER, rimA: .5, table: lerp(1, .5, off), dark: off > .5 ? 1 : 0 });
      for (let i = 0; i < 26; i++) { const u = i / 25; if (1 - u < off) continue; const q = at(u); mote(c, q[0], q[1], BLUE, 5, .7 + .3 * Math.sin(t * 6 + i)); }
      for (const a of S.tapsE) if (t >= a) { glow(c, 412, 1195, 90, AMBER, Math.exp(-(t - a) * 12)); } },
    (c, t, d, p) => { cam(c, 1.0 + p * .14, 720, 920); exterior(c, t, S.blink, [], 1, 0, false); },
    (c, t, d, p) => { cam(c, 1.14 - p * .14, 540, 950); exterior(c, t, [], S.spout, ease(d / 1.4), .42 * (1 - p * .5), true); },
  ];

  const C = S.cuts, END = S.DURATION;
  const sceneAt = (t) => { let k = 0; while (k + 1 < C.length && t >= C[k + 1]) k++; return k; };
  function subtitle(c, t) {
    const s = S.subs.find((x) => t >= x.a && t < x.b); if (!s) return;
    const col = { n: '#ffffff', e: AMBER, q: BLUE, g: AMBER, b: BLUE }[s.w];
    c.font = '800 54px Inter'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const lines = []; let cur = '';
    for (const w of s.text.split(' ')) { const n = cur ? cur + ' ' + w : w; if (c.measureText(n).width > 780 && cur) { lines.push(cur); cur = w; } else cur = n; }
    lines.push(cur);
    lines.forEach((l, i) => { const y = 1440 - (lines.length - 1) * 34 + i * 70;
      c.lineJoin = 'round'; c.strokeStyle = 'rgba(2,4,10,.92)'; c.lineWidth = 14; c.strokeText(l, 520, y); c.fillStyle = col; c.fillText(l, 520, y); });
  }
  Studio.film({ fadeOut: .7, post: {}, draw(c, t) {
    const k = sceneAt(t), d = t - C[k], len = (C[k + 1] || END) - C[k];
    c.save(); SHOTS[k](c, t, d, clamp(d / len)); c.restore();
    if (k > 0 && d < .5) { c.fillStyle = `rgba(FADE,${1 - d / .5})`.replace('FADE', FADE); c.fillRect(0, 0, W, H); }
    if (C[k + 1] && C[k + 1] - t < .3) { c.fillStyle = 'rgba(' + FADE + ',' + (1 - (C[k + 1] - t) / .3) + ')'; c.fillRect(0, 0, W, H); }
    const v = c.createRadialGradient(540, 900, 500, 540, 900, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,' + VIG + ')'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    subtitle(c, t);
  } });
})();
