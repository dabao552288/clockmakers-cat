// Painted workshop scene: every shape is drawn by code, no image assets.
export function drawScene(ctx, state, t) {
  const W = 1280, H = 800;
  // wall
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, state.dawn ? '#7d6a8f' : '#2c2a55');
  wall.addColorStop(0.62, state.dawn ? '#b98a7a' : '#3d3566');
  wall.addColorStop(1, '#241f3d');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H);
  // stone bricks
  ctx.strokeStyle = 'rgba(255,255,255,0.045)'; ctx.lineWidth = 2;
  for (let y = 40; y < 560; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (let x = 30; x < W; x += 118) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 560); ctx.stroke(); }
  drawWindow(ctx, state, t);
  drawClock(ctx, state, t);
  drawShelf(ctx, state);
  drawWorkbench(ctx, state);
  drawCabinet(ctx, state);
  drawLadder(ctx, state);
  drawRugAndFloor(ctx, state);
  drawLamp(ctx, t);
  drawCat(ctx, state, t);
  drawMira(ctx, state, t);
  if (state.dawn) drawDawnGlow(ctx);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function drawWindow(ctx, state, t) {
  const x = 92, y = 66, w = 252, h = 348;
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, state.dawn ? '#f7c98b' : '#101736');
  sky.addColorStop(1, state.dawn ? '#e88ca0' : '#2a3a7d');
  ctx.fillStyle = '#171233'; rr(ctx, x - 14, y - 14, w + 28, h + 28, 120); ctx.fill();
  ctx.save(); rr(ctx, x, y, w, h, 108); ctx.clip();
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  if (!state.dawn) {
    ctx.fillStyle = '#fff8d6';
    for (let i = 0; i < 46; i++) {
      const sx = x + ((i * 67) % w), sy = y + ((i * 41) % 240);
      ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t / 900 + i));
      ctx.fillRect(sx, sy, 3, 3);
    }
    ctx.globalAlpha = 1;
    // moon
    const mg = ctx.createRadialGradient(x + 176, y + 92, 8, x + 176, y + 92, 92);
    mg.addColorStop(0, 'rgba(255,244,190,0.95)'); mg.addColorStop(0.35, 'rgba(255,238,170,0.35)');
    mg.addColorStop(1, 'rgba(255,238,170,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(x + 176, y + 92, 92, 0, 7); ctx.fill();
    ctx.fillStyle = '#fdf3c4'; ctx.beginPath(); ctx.arc(x + 176, y + 92, 38, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(190,170,120,0.5)';
    ctx.beginPath(); ctx.arc(x + 162, y + 80, 8, 0, 7); ctx.arc(x + 190, y + 106, 6, 0, 7); ctx.fill();
  } else {
    const sg = ctx.createRadialGradient(x + 126, y + 300, 10, x + 126, y + 300, 220);
    sg.addColorStop(0, 'rgba(255,230,160,1)'); sg.addColorStop(1, 'rgba(255,180,120,0)');
    ctx.fillStyle = sg; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff3c9'; ctx.beginPath(); ctx.arc(x + 126, y + 300, 44, 0, 7); ctx.fill();
  }
  // rooftops
  ctx.fillStyle = state.dawn ? '#5b4460' : '#141b3d';
  ctx.beginPath(); ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 292); ctx.lineTo(x + 62, y + 252); ctx.lineTo(x + 118, y + 292);
  ctx.lineTo(x + 176, y + 262); ctx.lineTo(x + w, y + 300); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd873';
  [[x + 34, y + 312], [x + 150, y + 322], [x + 208, y + 318]].forEach(([wx, wy]) => ctx.fillRect(wx, wy, 13, 17));
  ctx.restore();
  ctx.strokeStyle = '#4a3560'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 168); ctx.lineTo(x + w, y + 168); ctx.stroke();
  // sill + plant
  ctx.fillStyle = '#5a3d2e'; rr(ctx, x - 24, y + h + 8, w + 48, 20, 8); ctx.fill();
  ctx.fillStyle = '#b5563c'; ctx.beginPath();
  ctx.moveTo(x + 196, y + h - 4); ctx.lineTo(x + 240, y + h - 4);
  ctx.lineTo(x + 233, y + h + 10); ctx.lineTo(x + 203, y + h + 10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3f9e63'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(x + 218, y + h - 2);
    ctx.quadraticCurveTo(x + 218 + i * 16, y + h - 42, x + 218 + i * 24, y + h - 58 - Math.abs(i) * -6);
    ctx.stroke();
  }
}

export function drawGear(ctx, cx, cy, r, teeth, color, angle) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle); ctx.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    ctx.save(); ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-r * 0.14, -r * 1.18, r * 0.28, r * 0.34); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.restore();
}

function drawClock(ctx, state, t) {
  const cx = 640, cy = 252;
  // tower frame
  ctx.fillStyle = '#3a2a4d'; rr(ctx, cx - 168, 46, 336, 470, 26); ctx.fill();
  ctx.fillStyle = '#4a3560'; rr(ctx, cx - 150, 64, 300, 434, 20); ctx.fill();
  // face
  const face = ctx.createRadialGradient(cx - 40, cy - 60, 30, cx, cy, 168);
  face.addColorStop(0, '#fff6da'); face.addColorStop(1, '#e8cf9a');
  ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.arc(cx, cy, 158, 0, 7); ctx.fill();
  ctx.fillStyle = face; ctx.beginPath(); ctx.arc(cx, cy, 144, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a2a4d'; ctx.font = 'bold 34px Georgia,serif'; ctx.textAlign = 'center';
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * 112, cy + Math.sin(a) * 112 + 12);
  });
  // hands: frozen at 11:58 until dawn, then sweep to 6:00
  const mins = state.dawn ? 360 : 718 + (state.wound ? Math.sin(t / 160) * 2 : 0);
  const ha = ((mins / 60) % 12) / 12 * Math.PI * 2 - Math.PI / 2;
  const ma = (mins % 60) / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#2c2140'; ctx.lineCap = 'round';
  ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ha) * 76, cy + Math.sin(ha) * 76); ctx.stroke();
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ma) * 116, cy + Math.sin(ma) * 116); ctx.stroke();
  ctx.fillStyle = '#b5563c'; ctx.beginPath(); ctx.arc(cx, cy, 13, 0, 7); ctx.fill();
  // exposed gears below face; moon gear slot empty until installed
  const spin = state.dawn ? t / 900 : 0;
  drawGear(ctx, cx - 92, 462, 40, 9, '#c9973f', spin);
  drawGear(ctx, cx + 92, 462, 40, 9, '#a87c33', -spin);
  if (state.gearInstalled) {
    drawGear(ctx, cx, 452, 52, 11, '#e9c766', spin * 0.7);
  } else {
    ctx.strokeStyle = 'rgba(255,220,150,0.65)'; ctx.lineWidth = 4; ctx.setLineDash([9, 8]);
    ctx.beginPath(); ctx.arc(cx, 452, 52, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,232,180,0.9)'; ctx.font = 'italic 21px Georgia,serif';
    ctx.fillText('a gear is missing…', cx, 458);
  }
  // pendulum
  const swing = state.dawn ? Math.sin(t / 620) * 0.32 : 0.06;
  ctx.save(); ctx.translate(cx, 512); ctx.rotate(swing);
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 96); ctx.stroke();
  ctx.fillStyle = '#e9c766'; ctx.beginPath(); ctx.arc(0, 112, 27, 0, 7); ctx.fill();
  ctx.restore();
}

function drawShelf(ctx, state) {
  const x = 880, y = 128;
  ctx.fillStyle = '#5a3d2e'; rr(ctx, x, y + 118, 330, 16, 6); ctx.fill();
  rr(ctx, x, y + 248, 330, 16, 6); ctx.fill();
  // jars and bottles
  const jars = [[x + 22, '#7fb6c9'], [x + 78, '#c97f9e'], [x + 134, '#9ec97f']];
  jars.forEach(([jx, c]) => {
    ctx.fillStyle = c; rr(ctx, jx, y + 48, 44, 70, 10); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, jx + 7, y + 56, 11, 52, 5); ctx.fill();
    ctx.fillStyle = '#3a2a4d'; rr(ctx, jx + 4, y + 38, 36, 14, 5); ctx.fill();
  });
  // oil can (takeable)
  if (!state.flags.oilTaken) {
    ctx.fillStyle = '#d97b3f'; rr(ctx, x + 212, y + 62, 52, 56, 9); ctx.fill();
    ctx.strokeStyle = '#d97b3f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 252, y + 66); ctx.lineTo(x + 292, y + 26); ctx.stroke();
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 17px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText('OIL', x + 238, y + 96);
  }
  // biscuit jar (takeable treat)
  ctx.fillStyle = 'rgba(190,225,240,0.5)'; rr(ctx, x + 22, y + 178, 62, 70, 12); ctx.fill();
  ctx.fillStyle = '#c98a4b';
  [[x + 40, y + 224], [x + 62, y + 210], [x + 48, y + 196]].forEach(([bx, by]) => {
    ctx.beginPath(); ctx.arc(bx, by, 13, 0, 7); ctx.fill();
  });
  ctx.fillStyle = '#b5563c'; rr(ctx, x + 18, y + 166, 70, 16, 6); ctx.fill();
  // books
  const bookCols = ['#8c4a6e', '#4a6e8c', '#6e8c4a', '#c9973f'];
  bookCols.forEach((c, i) => {
    ctx.fillStyle = c; rr(ctx, x + 118 + i * 34, y + 172 + (i % 2) * 8, 30, 76 - (i % 2) * 8, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.75)'; ctx.fillRect(x + 123 + i * 34, y + 186 + (i % 2) * 8, 20, 4);
  });
  // small gears on shelf
  drawGear(ctx, x + 292, y + 214, 27, 8, '#c9973f', 0.4);
  drawGear(ctx, x + 248, y + 226, 19, 8, '#a87c33', 1.1);
}

function drawWorkbench(ctx, state) {
  const x = 70, y = 512;
  ctx.fillStyle = '#6b4630'; rr(ctx, x, y, 356, 26, 8); ctx.fill();
  ctx.fillStyle = '#54382a'; rr(ctx, x + 16, y + 26, 324, 118, 8); ctx.fill();
  // rusty drawer (hotspot)
  ctx.fillStyle = state.flags.drawerOpen ? '#7a5a3a' : '#8a5a3a';
  rr(ctx, x + 34, y + 44, 150, 82, 8); ctx.fill();
  ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 4; rr(ctx, x + 34, y + 44, 150, 82, 8); ctx.stroke();
  if (!state.flags.drawerOiled) {
    ctx.fillStyle = 'rgba(150,70,40,0.75)';
    [[x + 58, y + 62], [x + 150, y + 104], [x + 96, y + 116]].forEach(([rx, ry]) => {
      ctx.beginPath(); ctx.arc(rx, ry, 13, 0, 7); ctx.fill();
    });
  }
  ctx.fillStyle = '#e9c766'; ctx.beginPath(); ctx.arc(x + 109, y + 85, 10, 0, 7); ctx.fill();
  if (state.flags.drawerOpen && !state.flags.keyTaken) {
    ctx.fillStyle = '#ffd873'; ctx.font = 'bold 30px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText('🗝', x + 109, y + 62);
  }
  // teapot + cup
  ctx.fillStyle = '#7fb6c9'; ctx.beginPath(); ctx.ellipse(x + 252, y - 26, 40, 32, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7fb6c9'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 286, y - 34); ctx.quadraticCurveTo(x + 322, y - 44, x + 326, y - 18); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 214, y - 28, 17, Math.PI * 0.6, Math.PI * 1.7); ctx.stroke();
  ctx.fillStyle = '#4a6e8c'; ctx.beginPath(); ctx.arc(x + 252, y - 58, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#f2e3c9'; rr(ctx, x + 306, y - 22, 34, 22, 6); ctx.fill();
  // candle
  ctx.fillStyle = '#f2e3c9'; rr(ctx, x + 196, y - 44, 16, 44, 5); ctx.fill();
  const fl = Math.sin(performance.now() / 130) * 3;
  const fg = ctx.createRadialGradient(x + 204, y - 58, 2, x + 204, y - 58, 44);
  fg.addColorStop(0, 'rgba(255,214,120,0.95)'); fg.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(x + 204, y - 58, 44, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffca6a'; ctx.beginPath();
  ctx.ellipse(x + 204 + fl * 0.4, y - 58, 7, 13 + fl, 0, 0, 7); ctx.fill();
}

function drawCabinet(ctx, state) {
  const x = 884, y = 442;
  ctx.fillStyle = '#4a3560'; rr(ctx, x, y, 300, 196, 14); ctx.fill();
  ctx.fillStyle = '#5d4474'; rr(ctx, x + 16, y + 16, 268, 164, 10); ctx.fill();
  if (state.flags.cabinetOpen) {
    ctx.fillStyle = '#2c2140'; rr(ctx, x + 34, y + 32, 232, 132, 8); ctx.fill();
    if (!state.flags.gearTaken) drawGear(ctx, x + 150, y + 98, 46, 11, '#e9c766', 0.3);
    else { ctx.fillStyle = 'rgba(255,232,180,0.55)'; ctx.font = 'italic 20px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText('empty, but for dust', x + 150, y + 104); }
  } else {
    ctx.strokeStyle = '#3a2a4d'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x + 150, y + 16); ctx.lineTo(x + 150, y + 180); ctx.stroke();
    ctx.fillStyle = '#e9c766';
    ctx.beginPath(); ctx.arc(x + 132, y + 98, 9, 0, 7); ctx.arc(x + 168, y + 98, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#2c2140'; rr(ctx, x + 138, y + 118, 24, 34, 8); ctx.fill();
    ctx.fillStyle = '#ffd873'; ctx.beginPath(); ctx.arc(x + 150, y + 132, 6, 0, 7); ctx.fill();
    ctx.fillRect(x + 147, y + 132, 6, 12);
  }
}

function drawLadder(ctx, state) {
  ctx.strokeStyle = '#6b4630'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(452, 648); ctx.lineTo(502, 330); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(532, 648); ctx.lineTo(574, 330); ctx.stroke();
  ctx.lineWidth = 9;
  for (let i = 0; i < 6; i++) {
    const yy = 600 - i * 50, off = i * 8;
    ctx.beginPath(); ctx.moveTo(462 + off, yy); ctx.lineTo(540 + off * 0.8, yy); ctx.stroke();
  }
}

function drawRugAndFloor(ctx, state) {
  const fl = ctx.createLinearGradient(0, 560, 0, 800);
  fl.addColorStop(0, '#4a3560'); fl.addColorStop(1, '#2c2140');
  ctx.fillStyle = fl; ctx.fillRect(0, 646, 1280, 154);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 3;
  for (let x = -200; x < 1400; x += 128) {
    ctx.beginPath(); ctx.moveTo(x, 800); ctx.lineTo(x + 180, 646); ctx.stroke();
  }
  ctx.fillStyle = '#7a3b52'; ctx.beginPath(); ctx.ellipse(640, 706, 380, 56, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(640, 706, 344, 44, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(640, 706, 250, 30, 0, 0, 7); ctx.stroke();
}

function drawLamp(ctx, t) {
  ctx.strokeStyle = '#2c2140'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 34); ctx.stroke();
  const sway = Math.sin(t / 1400) * 6;
  const g = ctx.createRadialGradient(640 + sway, 58, 4, 640 + sway, 58, 150);
  g.addColorStop(0, 'rgba(255,222,150,0.5)'); g.addColorStop(1, 'rgba(255,222,150,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(640 + sway, 58, 150, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9c766'; ctx.beginPath(); ctx.arc(640 + sway, 52, 17, 0, 7); ctx.fill();
}

export function drawCat(ctx, state, t) {
  const baseX = state.catMoved ? 806 : 492;
  const y = 648;
  const breathe = Math.sin(t / 700) * 2;
  ctx.save(); ctx.translate(baseX, y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 4, 62, 12, 0, 0, 7); ctx.fill();
  // tail
  ctx.strokeStyle = '#e8843c'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  const wag = Math.sin(t / 480) * 14;
  ctx.beginPath(); ctx.moveTo(44, -18);
  ctx.quadraticCurveTo(92, -30, 88 + wag, -86); ctx.stroke();
  ctx.strokeStyle = '#b5563c'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(88 + wag, -86); ctx.lineTo(86 + wag, -104); ctx.stroke();
  // body (sitting loaf)
  ctx.fillStyle = '#f0954a'; ctx.beginPath();
  ctx.ellipse(0, -34 + breathe * 0.4, 56, 42, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#f7b06a'; ctx.beginPath(); ctx.ellipse(-6, -26, 34, 28, 0, 0, 7); ctx.fill();
  // stripes
  ctx.strokeStyle = '#d97b3f'; ctx.lineWidth = 7;
  [-30, -8, 16].forEach((sx) => {
    ctx.beginPath(); ctx.moveTo(sx, -72); ctx.quadraticCurveTo(sx + 6, -48, sx, -28); ctx.stroke();
  });
  // head
  ctx.fillStyle = '#f0954a'; ctx.beginPath(); ctx.arc(-24, -88 + breathe * 0.5, 37, 0, 7); ctx.fill();
  // ears
  [[-52, -112], [2, -116]].forEach(([ex, ey]) => {
    ctx.beginPath(); ctx.moveTo(ex, ey + 22); ctx.lineTo(ex + 10, ey - 14); ctx.lineTo(ex + 26, ey + 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7c8c8'; ctx.beginPath();
    ctx.moveTo(ex + 7, ey + 14); ctx.lineTo(ex + 12, ey - 4); ctx.lineTo(ex + 20, ey + 12);
    ctx.closePath(); ctx.fill(); ctx.fillStyle = '#f0954a';
  });
  // face
  const blink = (t % 3400) > 3250;
  ctx.fillStyle = '#2c2140';
  if (blink) {
    ctx.fillRect(-46, -92, 15, 3); ctx.fillRect(-16, -92, 15, 3);
  } else {
    ctx.beginPath(); ctx.arc(-39, -90, 6, 0, 7); ctx.arc(-9, -90, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath();
    ctx.arc(-41, -93, 2.2, 0, 7); ctx.arc(-11, -93, 2.2, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#e87a8a'; ctx.beginPath();
  ctx.moveTo(-28, -78); ctx.lineTo(-19, -78); ctx.lineTo(-23.5, -71); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
  [[-62, -76, -38, -74], [-62, -66, -38, -70], [14, -76, -10, -74], [14, -66, -10, -70]].forEach(([a, b, c, d]) => {
    ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke();
  });
  // paws
  ctx.fillStyle = '#f7b06a';
  ctx.beginPath(); ctx.ellipse(-34, -6, 17, 10, 0, 0, 7); ctx.ellipse(2, -6, 17, 10, 0, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawMira(ctx, state, t) {
  const x = state.miraX, y = 664;
  const walk = state.walking ? Math.sin(t / 110) : 0;
  const bob = state.walking ? Math.abs(Math.sin(t / 110)) * 5 : Math.sin(t / 900) * 1.6;
  ctx.save(); ctx.translate(x, y - bob);
  if (state.facing < 0) ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.ellipse(0, 6 + bob, 52, 11, 0, 0, 7); ctx.fill();
  // legs / boots
  ctx.strokeStyle = '#3d3566'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -72); ctx.lineTo(-14 + walk * 20, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -72); ctx.lineTo(18 - walk * 20, -8); ctx.stroke();
  ctx.fillStyle = '#2c2140';
  ctx.beginPath(); ctx.ellipse(-12 + walk * 20, -4, 17, 8, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(20 - walk * 20, -4, 17, 8, 0, 0, 7); ctx.fill();
  // coat dress
  const coat = ctx.createLinearGradient(0, -210, 0, -60);
  coat.addColorStop(0, '#2e8c8c'); coat.addColorStop(1, '#1f6363');
  ctx.fillStyle = coat; ctx.beginPath();
  ctx.moveTo(-30, -196); ctx.quadraticCurveTo(-46, -110, -40, -58);
  ctx.lineTo(44, -58); ctx.quadraticCurveTo(40, -120, 28, -196);
  ctx.quadraticCurveTo(0, -212, -30, -196); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e9c766'; ctx.fillRect(-38, -104, 80, 12);
  ctx.fillStyle = '#b5563c'; rr(ctx, -12, -106, 24, 16, 4); ctx.fill();
  // scarf
  ctx.fillStyle = '#e87a5a'; ctx.beginPath(); ctx.ellipse(0, -198, 30, 14, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(18, -192); ctx.quadraticCurveTo(38, -150, 30, -118);
  ctx.lineTo(8, -124); ctx.quadraticCurveTo(10, -160, 4, -190); ctx.closePath(); ctx.fill();
  // arms
  ctx.strokeStyle = '#257070'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(-26, -182);
  ctx.quadraticCurveTo(-48, -140, -40 + walk * 14, -102); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26, -182);
  ctx.quadraticCurveTo(50, -142, 44 - walk * 14, -104); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(-40 + walk * 14, -98, 10, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(44 - walk * 14, -100, 10, 0, 7); ctx.fill();
  // head + hair
  ctx.fillStyle = '#5a3d6e'; ctx.beginPath(); ctx.arc(-4, -238, 40, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-30, -196, 17, 42, 0.25, 0, 7); ctx.fill();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(4, -234, 31, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3d6e'; ctx.beginPath(); ctx.arc(0, -252, 33, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-24, -232, 12, 26, 0.15, 0, 7); ctx.fill();
  // bun + gear hairpin
  ctx.beginPath(); ctx.arc(-26, -272, 17, 0, 7); ctx.fill();
  drawGear(ctx, -26, -272, 11, 8, '#e9c766', t / 3000);
  // face
  ctx.fillStyle = '#2c2140'; ctx.beginPath(); ctx.arc(16, -236, 4.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(17.5, -238, 1.6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#b5563c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(14, -222, 8, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(232,122,138,0.55)'; ctx.beginPath(); ctx.ellipse(26, -226, 8, 5, 0, 0, 7); ctx.fill();
  ctx.restore();
}

function drawDawnGlow(ctx) {
  const g = ctx.createLinearGradient(0, 0, 1280, 800);
  g.addColorStop(0, 'rgba(255,205,140,0.30)'); g.addColorStop(1, 'rgba(255,160,140,0.05)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
}
