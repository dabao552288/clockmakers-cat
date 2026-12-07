// Dialogue lines and the story script. Biscuit the cat remembers what you did.
export const LINES = {
  intro: [
    ['Mira', 'Eleven fifty-eight. The tower clock has been stuck for three nights.'],
    ['Mira', 'If it does not strike six by dawn, the whole town oversleeps the market.'],
    ['Biscuit', 'Mrrp. (Translation: the moon gear is missing, and I am not moving.)'],
  ],
  catFirst: [
    ['Biscuit', 'You smell of worry and peppermint. The gear is gone, Mira.'],
    ['Mira', 'Gone where, Biscuit?'],
    ['Biscuit', 'Locked away safe. Like all your good ideas. And I guard this ladder.'],
  ],
  catHungry: [
    ['Biscuit', 'A guard cat works for biscuits. Fish biscuits. From the jar.'],
    ['Mira', 'Bribery, then. Noted.'],
  ],
  catFed: [
    ['Biscuit', 'Crunch. Crunch. The ladder is yours, clockmaker.'],
    ['Mira', 'Pleasure doing business.'],
  ],
  catAfter: [
    ['Biscuit', 'Tick. Tock. Almost. I can feel it in my whiskers.'],
  ],
  drawerStuck: [
    ['Mira', 'Rusted shut. It needs oil before it needs force.'],
  ],
  drawerOiled: [
    ['Mira', 'A drop here, a drop there… there. Smooth as Sunday.'],
  ],
  keyFound: [
    ['Mira', 'The brass cabinet key. Biscuit, you hid this in a drawer?'],
    ['Biscuit', 'I hid nothing. I supervised.'],
  ],
  cabinetLocked: [
    ['Mira', 'Locked. The moon gear sleeps behind this door, I can feel it.'],
  ],
  gearFound: [
    ['Mira', 'The moon gear! Still warm from the moonlight it drank.'],
  ],
  clockNoGear: [
    ['Mira', 'The empty slot stares back. No gear, no dawn.'],
  ],
  clockNeedLadder: [
    ['Biscuit', 'Nobody climbs past a guard cat. Nobody.'],
  ],
  ending: [
    ['Mira', 'One… two… three…'],
    ['Biscuit', 'Six bells. Dawn, Mira. You did it.'],
    ['Mira', 'We did it. Now — breakfast, guard cat.'],
  ],
};

export class Dialogue {
  constructor() { this.queue = []; this.current = null; this.shownAt = 0; this.onDone = null; }
  say(lines, onDone) {
    this.queue = lines.slice(); this.onDone = onDone || null;
    this.next();
  }
  next() {
    this.current = this.queue.shift() || null;
    this.shownAt = performance.now();
    if (!this.current && this.onDone) { const f = this.onDone; this.onDone = null; f(); }
  }
  get active() { return !!this.current; }
  draw(ctx, t) {
    if (!this.current) return;
    const [who, text] = this.current;
    const x = 190, y = 596, w = 900, h = 92;
    ctx.fillStyle = 'rgba(20,16,44,0.88)';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();
    ctx.strokeStyle = who === 'Biscuit' ? '#f0954a' : '#2e8c8c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.stroke();
    // name plate
    ctx.fillStyle = who === 'Biscuit' ? '#f0954a' : '#2e8c8c';
    ctx.beginPath(); ctx.roundRect(x + 22, y - 17, 128, 34, 10); ctx.fill();
    ctx.fillStyle = '#fff8ec'; ctx.font = 'bold 21px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText(who === 'Biscuit' ? '🐱 Biscuit' : 'Mira', x + 86, y + 7);
    // typewriter text
    const chars = Math.floor((t - this.shownAt) / 16);
    ctx.fillStyle = '#fff6e3'; ctx.font = '27px Georgia,serif'; ctx.textAlign = 'left';
    wrapText(ctx, text.slice(0, chars), x + 34, y + 44, w - 68, 34);
    if (chars >= text.length) {
      ctx.fillStyle = 'rgba(255,232,180,0.9)'; ctx.font = '20px Georgia,serif'; ctx.textAlign = 'right';
      const bounce = Math.sin(t / 260) * 3;
      ctx.fillText('click ▸', x + w - 26, y + h - 16 + bounce * 0.3);
    }
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = word; yy += lh; }
    else line = test;
  }
  ctx.fillText(line, x, yy);
}
