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

  // estilo: papel recortado. capas planas con sombra, grano de papel, colores de atardecer a noche
  const FADE = '24,12,30', VIG = .42;
  function paper(c, pts, col, dy = -10, blur = 26) { c.save(); c.shadowColor = 'rgba(20,6,30,.5)'; c.shadowBlur = blur; c.shadowOffsetY = dy; path(c, pts, true); c.fillStyle = col; c.fill(); c.restore(); }
  function disc(c, x, y, r, col) { c.save(); c.shadowColor = 'rgba(20,6,30,.45)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); c.restore(); }
  function dune(c, y, amp, len, phase, col) { const pts = []; for (let x = -300; x <= W + 300; x += 24) pts.push([x, y + amp * Math.sin(x / len + phase) + amp * .35 * Math.sin(x / (len * .43) + phase * 2)]); pts.push([W + 300, H + 300], [-300, H + 300]); paper(c, pts, col); }
  function sky(c, t) { ['#1b1440', '#2a1c52', '#45265f', '#6e3463', '#a14b5c', '#d7754f'].forEach((col, i) => { const pts = []; const y = -300 + i * 250; for (let x = -300; x <= W + 300; x += 40) pts.push([x, y + 26 * Math.sin(x / 210 + i * 1.8)]); pts.push([W + 300, H + 300], [-300, H + 300]); paper(c, pts, col, -6, 18); });
    for (let i = 0; i < 80; i++) { const x = rnd(i) * W, y = rnd(i + 9) * 620, r = (3 + rnd(i + 2) * 6) * (.75 + .25 * Math.sin(t * 2 + i)); paper(c, [[x, y - r * 2], [x + r * .6, y - r * .6], [x + r * 2, y], [x + r * .6, y + r * .6], [x, y + r * 2], [x - r * .6, y + r * .6], [x - r * 2, y], [x - r * .6, y - r * .6]], '#f7e3b5', 2, 6); }
    disc(c, 850, 270, 82, '#f7e3b5'); disc(c, 882, 248, 70, '#2a1c52'); }
  function beam(c, x, y, t, a) { const ang = -.15 + Math.sin(t * .75) * .5; for (const [s, al] of [[1, a * .22], [.45, a * .22]]) { c.save(); c.translate(x, y); c.rotate(Math.PI + ang); c.beginPath(); c.moveTo(0, 0); c.lineTo(1100, -150 * s); c.lineTo(1100, 150 * s); c.closePath(); c.fillStyle = `rgba(255,224,150,${al})`; c.fill(); c.restore(); } }
  function tower(c, t, x, y, s, lamp) { c.save(); c.translate(x, y); c.scale(s, s);
    if (lamp) beam(c, 0, -590, t, lamp);
    paper(c, [[-118, 0], [-72, -530], [72, -530], [118, 0]], '#f2e2c4');
    for (const [a, b] of [[-90, -170], [-280, -360], [-455, -530]]) { const w = (yy) => 118 - 46 * (-yy / 530); paper(c, [[-w(a), a], [-w(b), b], [w(b), b], [w(a), a]], '#c1453c', 0, 8); }
    paper(c, [[-32, 0], [-32, -76], [0, -104], [32, -76], [32, 0]], '#3a1f3d');
    paper(c, [[-104, -530], [-104, -556], [104, -556], [104, -530]], '#3a1f3d');
    paper(c, [[-62, -556], [-62, -644], [62, -644], [62, -556]], lamp ? '#ffd36a' : '#4a3a5a');
    for (const dx of [-24, 24]) paper(c, [[dx - 5, -556], [dx - 5, -644], [dx + 5, -644], [dx + 5, -556]], '#3a1f3d', 0, 2);
    paper(c, [[-84, -644], [0, -724], [84, -644]], '#c1453c'); disc(c, 0, -732, 12, '#3a1f3d');
    if (lamp) glow(c, 0, -600, 260, 'rgba(255,200,100,.8)', lamp);
    c.restore(); }
  function keeper(c, t, x, y, s, lamp = 1) { c.save(); c.translate(x, y); c.scale(s, s); const b = Math.sin(t * 1.3) * 3;
    paper(c, [[-70, 0], [-46, -170 + b], [-20, -205 + b], [30, -205 + b], [52, -165 + b], [70, 0]], '#2c1836');
    disc(c, 4, -240 + b, 42, '#2c1836'); paper(c, [[-50, -258 + b], [58, -258 + b], [58, -272 + b], [34, -276 + b], [24, -308 + b], [-22, -308 + b], [-30, -276 + b], [-50, -272 + b]], '#1d0f28', 4, 8);
    paper(c, [[-30, -226 + b], [-46, -190 + b], [-10, -150 + b], [12, -196 + b]], '#e9dcc3', 2, 8);
    paper(c, [[-18, -170 + b], [-100, -140 + b], [-108, -162 + b], [-20, -196 + b]], '#2c1836', 2, 8);
    if (lamp) { glow(c, -116, -118 + b, 190, 'rgba(255,180,70,.85)', lamp * (.85 + .15 * Math.sin(t * 11))); paper(c, [[-136, -100 + b], [-130, -146 + b], [-102, -146 + b], [-96, -100 + b]], '#ffd36a', 3, 8); paper(c, [[-140, -146 + b], [-116, -166 + b], [-92, -146 + b]], '#1d0f28', 0, 4); }
    c.restore(); }
  function ship(c, t, x, y, s, lampOn) { c.save(); c.translate(x, y); c.rotate(.035 * Math.sin(t * 1.4)); c.scale(s, s);
    for (const [mx, h] of [[-130, 420], [50, 520], [220, 360]]) { paper(c, [[mx - 7, 0], [mx - 7, -h - 30], [mx + 7, -h - 30], [mx + 7, 0]], '#3a1f3d', 0, 6);
      for (let k = 0; k < 2; k++) { const top = -h + k * h * .43, hh = h * .36, w = 105 - (1 - k) * 25, sw = 24 + 9 * Math.sin(t * 2 + mx + k);
        c.save(); c.shadowColor = 'rgba(20,6,30,.5)'; c.shadowBlur = 20; c.shadowOffsetY = 8; c.beginPath(); c.moveTo(mx - w, top); c.lineTo(mx + w, top); c.quadraticCurveTo(mx + w - sw, top + hh * .5, mx + w + 12, top + hh); c.quadraticCurveTo(mx, top + hh - 34, mx - w - 12, top + hh); c.quadraticCurveTo(mx - w - sw, top + hh * .5, mx - w, top); c.fillStyle = k ? '#efe3cc' : '#fff4dd'; c.fill(); c.restore(); } }
    paper(c, [[-330, -70], [-250, -40], [290, -40], [350, -100], [300, 50], [200, 100], [-200, 100], [-290, 40]], '#2c1836');
    paper(c, [[-262, -8], [290, -8], [280, 14], [-250, 14]], '#c1453c', 0, 4);
    for (let i = 0; i < 6; i++) disc(c, -180 + i * 78, 44, 13, '#ffd36a');
    if (lampOn > 0) { glow(c, 318, -125, 280, 'rgba(255,200,90,.95)', lampOn); disc(c, 318, -125, 20, '#ffe9a8'); }
    c.restore(); }
  function sandSpray(c, t, x, y, s) { for (let i = 0; i < 90; i++) { const u = (t * (.5 + rnd(i)) + rnd(i + 4)) % 1; c.beginPath(); c.arc(x + (rnd(i + 8) - .3) * 700 * s + u * 90, y - Math.sin(u * Math.PI) * 70 * rnd(i + 2) * s, 3 + rnd(i) * 5, 0, TAU); c.fillStyle = i % 3 ? '#f0b46a' : '#f7e3b5'; c.globalAlpha = 1 - u; c.fill(); c.globalAlpha = 1; } }
  function cam(c, z, fx, fy) { c.translate(fx, fy); c.scale(z, z); c.translate(-fx, -fy); }
  function grain(c) { for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? 'rgba(255,245,225,.09)' : 'rgba(30,10,30,.11)'; c.fillRect(rnd(i) * W, rnd(i + 5) * H, 3 + rnd(i + 9) * 4, 2); } }
  function land(c, t, lamp, shipArgs, far) {
    sky(c, t); dune(c, 1010, 36, 190, .5, '#b85a4c');
    if (shipArgs) { ship(c, t, ...shipArgs); }
    dune(c, far || 1100, 44, 240, 2.2, '#d67a48');
    if (shipArgs) sandSpray(c, t, shipArgs[0], (far || 1100) - 6, shipArgs[2]);
    for (let i = 0; i < 4; i++) { const x = 90 + i * 120 + rnd(i) * 60; paper(c, [[x, 1420], [x + 12, 1340], [x + 30, 1420]], '#7b2f45', 0, 6); }
  }
  const front = (c) => dune(c, 1500, 40, 300, 4.1, '#7b2f45');
  const SHOTS = [
    (c, t, d, p) => { cam(c, 1.14 - p * .14, 660, 800); land(c, t, 1); tower(c, t, 660, 1230, 1, 1); dune(c, 1270, 34, 210, 1.2, '#e8a05a'); front(c); grain(c); },
    (c, t, d, p) => { const on = ease((d - 1.6) / .5); cam(c, 1.5 + p * .12, 560, 880); land(c, t, 1); tower(c, t, 660, 1230, 1, on); dune(c, 1215, 20, 210, 1.2, '#e8a05a'); keeper(c, t, 420 + 60 * ease(d / 2), 1215, .95); front(c); grain(c); },
    (c, t, d, p) => { c.translate(-70 * p, 0); land(c, t, 1); tower(c, t, 860, 1150, .55, .8); dune(c, 1210, 56, 260, 3.3, '#e8a05a');
      // huesos de un pez enorme en la arena
      paper(c, [[170, 1310], [640, 1292], [640, 1304], [170, 1324]], '#f2e2c4', 4, 10); for (let i = 0; i < 8; i++) { const x = 240 + i * 48, h = 110 - Math.abs(i - 3) * 14; paper(c, [[x, 1310], [x - 34, 1310 - h], [x - 18, 1310 - h], [x + 16, 1306]], '#f2e2c4', 4, 10); } disc(c, 165, 1308, 40, '#f2e2c4'); disc(c, 152, 1300, 9, '#7b2f45');
      for (let i = 0; i < 70; i++) { const x = (rnd(i) * 1500 + t * (160 + rnd(i + 1) * 200)) % 1500 - 200; c.fillStyle = 'rgba(247,227,181,.55)'; c.fillRect(x, 1050 + rnd(i + 2) * 420, 22, 3); }
      front(c); grain(c); },
    (c, t, d, p) => { const up = ease((d - .9) / 3.4); cam(c, 1.0 + .16 * ease((d - 4) / 1.4), 330, 900); land(c, t, 1, [310, lerp(1520, 1010, up), .62, 0]); tower(c, t, 850, 1280, .8, 1); dune(c, 1300, 30, 210, 1.2, '#e8a05a'); keeper(c, t, 660, 1300, .8); front(c); grain(c); },
    (c, t, d, p) => { const near = ease(p * 1.2); let on = 0; for (const a of [.35, .95, 1.55]) if (d > a && d < a + .34) on = 1; if (d > 2.2) on = 1;
      land(c, t, 1, [lerp(380, 470, near), lerp(1030, 1070, near), lerp(.72, 1.02, near), on], 1150); front(c); keeper(c, t, 900, 1490, .9); grain(c); },
    (c, t, d, p) => { const k = ease(p * 1.3); cam(c, 1.16 - .16 * k, 540, 900); land(c, t, 1, [lerp(230, 330, k), 1030, lerp(1.05, 1.18, k), 1], 1160); tower(c, t, 880, 1330, .8, 1); dune(c, 1345, 24, 210, 1.2, '#e8a05a'); keeper(c, t, 700, 1345, .85, 1); front(c); grain(c); },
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
