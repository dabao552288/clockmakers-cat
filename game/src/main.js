// The Clockmaker's Cat — a complete point & click mystery in one moonlit room.
// Click to walk, click hotspots to look and use, select satchel items to apply them.
import { drawScene } from './scene.js';
import { Dialogue, LINES } from './dialogue.js';
import { Inventory } from './inventory.js';
import { hotspotAt, interact } from './puzzles.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  miraX: 640, targetX: 640, facing: 1, walking: false,
  catMoved: false, gearInstalled: false, wound: false, dawn: false, won: false,
  flags: {},
  started: false,
};
const inv = new Inventory();
const dlg = new Dialogue();
const game = { state, inv, dlg };
let mouse = { x: 640, y: 400 };
let pendingHotspot = null;

// Screenshot staging (?shot=cover|play|end): real game states, posed for the camera.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover') {
  state.started = true;
  state.flags = { oilTaken: true, treatTaken: true, metCat: true };
  inv.add('oil'); inv.add('treat');
  state.miraX = 408; state.targetX = 408;
  mouse = { x: 492, y: 560 };
  dlg.say([['Biscuit', 'A guard cat works for biscuits. Fish biscuits. From the jar.']]);
  dlg.shownAt = performance.now() - 4000;
} else if (shot === 'play') {
  state.started = true;
  state.flags = { oilTaken: true, treatTaken: true, metCat: true, drawerOiled: true, drawerOpen: true, keyTaken: true, cabinetOpen: true };
  inv.add('treat'); inv.add('key');
  state.miraX = 980; state.targetX = 980;
  mouse = { x: 1034, y: 540 };
  dlg.say([['Mira', 'Click. The cabinet sighs open — the moon gear, still warm.']]);
  dlg.shownAt = performance.now() - 4000;
} else if (shot === 'end') {
  state.started = true; state.dawn = true; state.won = true;
  state.catMoved = true; state.gearInstalled = true;
  state.flags = { oilTaken: true, treatTaken: true, drawerOiled: true, drawerOpen: true, keyTaken: true, cabinetOpen: true, gearTaken: true };
  state.miraX = 640; state.targetX = 640;
  dlg.say([['Biscuit', 'Six bells. Dawn, Mira. You did it.']]);
  dlg.shownAt = performance.now() - 4000;
}

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (canvas.width / r.width),
    y: (e.clientY - r.top) * (canvas.height / r.height),
  };
}

canvas.addEventListener('mousemove', (e) => { mouse = canvasPos(e); });

canvas.addEventListener('click', (e) => {
  const p = canvasPos(e);
  if (!state.started) {
    state.started = true; sfx.click();
    dlg.say(LINES.intro);
    return;
  }
  if (dlg.active) { dlg.next(); sfx.click(); return; }
  if (inv.clickAt(p.x, p.y)) { sfx.click(); return; }
  const h = hotspotAt(state, p.x, p.y);
  if (h) {
    state.targetX = h.walkX;
    state.facing = h.walkX >= state.miraX ? 1 : -1;
    pendingHotspot = h.id;
    if (Math.abs(h.walkX - state.miraX) < 24) { pendingHotspot = null; interact(game, h.id); }
  } else if (p.y > 480 && p.y < 694) {
    state.targetX = Math.max(120, Math.min(1160, p.x));
    state.facing = state.targetX >= state.miraX ? 1 : -1;
    pendingHotspot = null;
  }
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'Enter') {
    if (!state.started) { state.started = true; dlg.say(LINES.intro); }
    else if (dlg.active) dlg.next();
  }
  if (e.code === 'KeyR' && state.won) location.reload();
});

function update() {
  const dx = state.targetX - state.miraX;
  state.walking = Math.abs(dx) > 4 && !dlg.active;
  if (state.walking) {
    state.miraX += Math.sign(dx) * Math.min(Math.abs(dx), 4.6);
    state.facing = dx > 0 ? 1 : -1;
  } else if (pendingHotspot && !dlg.active) {
    const id = pendingHotspot; pendingHotspot = null;
    interact(game, id);
  }
}

function drawTitle(t) {
  ctx.fillStyle = 'rgba(11,16,38,0.45)'; ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe8b4'; ctx.font = 'italic 30px Georgia,serif';
  ctx.fillText('a point & click mystery', 640, 238);
  ctx.font = 'bold 92px Georgia,serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#fff6e3';
  ctx.fillText("The Clockmaker's Cat", 640, 336);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.font = '27px Georgia,serif'; ctx.fillStyle = '#f2e3c9';
  ctx.fillText('The tower clock is stuck at 11:58. Dawn is missing.', 640, 400);
  ctx.fillText('Find the moon gear. Bribe the guard cat. Ring in the morning.', 640, 440);
  const pulse = 0.72 + Math.sin(t / 420) * 0.28;
  ctx.fillStyle = `rgba(255,232,180,${pulse})`; ctx.font = 'bold 30px Georgia,serif';
  ctx.fillText('▶  click to begin', 640, 540);
  ctx.font = '21px Georgia,serif'; ctx.fillStyle = 'rgba(242,227,201,0.8)';
  ctx.fillText('click to walk · click objects to use them · select a satchel item, then click where it belongs', 640, 592);
}

function drawHud(t) {
  // objective ribbon
  const objective = state.won ? '☀ Dawn restored — the town wakes on time. Press R to play again.'
    : state.gearInstalled ? 'Wind the clock…'
    : inv.has('gear') ? 'Objective: install the moon gear in the tower clock'
    : state.flags.cabinetOpen ? 'Objective: take the moon gear'
    : inv.has('key') ? 'Objective: unlock the gear cabinet with the brass key'
    : state.flags.drawerOiled ? 'Objective: open the workbench drawer'
    : inv.has('oil') ? 'Objective: oil the rusty workbench drawer (select the oil can first)'
    : 'Objective: find the missing moon gear before dawn';
  ctx.fillStyle = 'rgba(18,14,40,0.82)';
  ctx.beginPath(); ctx.roundRect(240, 16, 800, 44, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(233,199,102,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(240, 16, 800, 44, 22); ctx.stroke();
  ctx.fillStyle = '#ffe8b4'; ctx.font = '22px Georgia,serif'; ctx.textAlign = 'center';
  ctx.fillText(objective, 640, 45);
  // hover label + cursor ring
  const h = state.started && !dlg.active ? hotspotAt(state, mouse.x, mouse.y) : null;
  canvas.style.cursor = h ? 'pointer' : 'default';
  if (h) {
    ctx.strokeStyle = 'rgba(255,216,115,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 17 + Math.sin(t / 200) * 2.5, 0, 7); ctx.stroke();
    ctx.fillStyle = '#ffd873'; ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 4, 0, 7); ctx.fill();
    ctx.font = 'bold 23px Georgia,serif';
    const label = (inv.selected ? 'Use on: ' : '') + h.label;
    const w = ctx.measureText(label).width + 36;
    const lx = Math.max(12, Math.min(1280 - w - 12, mouse.x - w / 2));
    const ly = Math.max(72, mouse.y - 66);
    ctx.fillStyle = 'rgba(20,16,44,0.9)';
    ctx.beginPath(); ctx.roundRect(lx, ly, w, 42, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,216,115,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(lx, ly, w, 42, 12); ctx.stroke();
    ctx.fillStyle = '#fff6e3'; ctx.textAlign = 'center';
    ctx.fillText(label, lx + w / 2, ly + 29);
  }
  if (state.won) {
    ctx.fillStyle = 'rgba(255,243,201,0.92)'; ctx.font = 'bold 54px Georgia,serif'; ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(120,60,20,0.55)'; ctx.shadowBlur = 16;
    ctx.fillText('☀  THE END  ☀', 640, 150);
    ctx.shadowBlur = 0;
  }
}

function frame(t) {
  update();
  drawScene(ctx, state, t);
  if (state.started) { drawHud(t); inv.draw(ctx, t); dlg.draw(ctx, t); }
  else drawTitle(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
