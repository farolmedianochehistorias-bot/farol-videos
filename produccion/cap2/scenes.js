  const FADE = '3,6,14', VIG = .6;
  const base = { storm: .28, dark: 0, lit: 0, tapsE: [], tapsR: [], table: .8, arcs: 0, stand: 1, lift: 0, rim: BLUE, rimA: .8 };
  function cam(c, z, fx, fy) { c.translate(fx, fy); c.scale(z, z); c.translate(-fx, -fy); }
  function mote(c, x, y, col, r, a) { glow(c, x, y, r * 5, col, a); glow(c, x, y, r * 1.4, '#ffffff', a); }
  function toScreen(x, camX, camY, z) { return [W / 2 + (x - camX) * z, 1150 + (bedY(x) - 14 + 7 * Math.sin(x / 55) - camY) * z]; }
  const SHOTS = [
    (c, t, d, p) => { cam(c, 1.12 - p * .12, 540, 800); station(c, t, { ...base, storm: .85, lit: ease(d / 2), tapsR: S.tapsR, arcs: .7 }); },
    (c, t, d, p) => { cam(c, 1.08 + p * .14, 520, 1150); station(c, t, { ...base, stand: 1 - ease(d / 1.3), tapsE: S.tapsE, rim: AMBER, rimA: .7, table: 1 }); },
    (c, t, d, p) => { cam(c, 1.2 - p * .1, 640, 950); station(c, t, { ...base, stand: ease((d - 6) / 2), rimA: .5, dark: 1, table: .5 });
      for (let i = 0; i < 46; i++) { const app = ease((d - .2 - i * .12) / 1.2), a = i * 2.39 + d * (.12 + rnd(i) * .15), r = 120 + rnd(i + 4) * 330;
        mote(c, 700 + Math.cos(a) * r * .9, 900 + Math.sin(a * 1.1) * r * .75 + 12 * Math.sin(t + i), BLUE, 3 + rnd(i + 9) * 6, app * (.45 + .45 * Math.abs(Math.sin(t * 1.4 + i)))); } },
    (c, t, d, p) => { cam(c, 1.22 + p * .08, 620, 980); station(c, t, { ...base, rim: d < 2.6 ? AMBER : BLUE, table: .5 });
      for (let i = 0; i < 36; i++) { const am = i % 2, a = d * .9 + i / 36 * TAU * 2 + am * Math.PI, r = 110 + 170 * (i / 36) + 20 * Math.sin(t + i);
        mote(c, 520 + Math.cos(a) * r, 760 + Math.sin(a) * r * .55, am ? AMBER : BLUE, 4 + rnd(i) * 5, ease((d - i * .05) / 1) * .85); } },
    (c, t, d, p) => { const k = ease(p * 1.15), camX = lerp(2300, 420, k), camY = bedY(camX) - 60, z = lerp(1.0, 1.35, k);
      sea(c, t, camX, camY, z, 0, .3);
      for (let i = 0; i < 7; i++) { const x = camX + 700 - ((d * 420 + i * 230) % 1600); if (x < 380) continue; const [sx, sy] = toScreen(x, camX, camY, z); mote(c, sx, sy, i % 2 ? AMBER : BLUE, 12, .9); }
      c.fillStyle = `rgba(1,3,10,${.35 * p})`; c.fillRect(0, 0, W, H); },
    (c, t, d, p) => { c.save(); cam(c, 1.0 + p * .1, 500, 1000); sea(c, t, 400 - d * 3, 1270, 1.3, .14 + .06 * Math.sin(t * 2), .55);
      c.fillStyle = 'rgba(1,3,10,.3)'; c.fillRect(0, 0, W, H);
      const on = ease((d - .9) / 2);
      for (let i = 0; i < 190; i++) { const u = (d * (.16 + rnd(i) * .22) + rnd(i + 3)) % 1, x = 690 + (rnd(i + 20) - .5) * (170 + u * 220) + 20 * Math.sin(t * 3 + i), y = 1700 - u * 1650, r = 4 + rnd(i + 1) * rnd(i + 2) * 34;
        if (rnd(i + 30) > on) continue; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = 'rgba(150,190,240,.10)'; c.fill(); stroke(c, PALE, 2.5, .8);
        c.beginPath(); c.arc(x - r * .3, y - r * .3, r * .18, 0, TAU); c.fillStyle = '#eef6ff'; c.fill(); }
      glow(c, 300, 60, 420, 'rgba(255,190,90,.6)', .5 + .25 * Math.sin(t * 3)); c.restore(); },
  ];
