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
