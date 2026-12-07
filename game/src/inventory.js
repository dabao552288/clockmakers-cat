// Inventory strip: pick up, select, and use objects on hotspots.
import { drawGear } from './scene.js';

export const ITEMS = {
  oil:   { name: 'Oil Can',      hint: 'For rusty things.' },
  key:   { name: 'Brass Key',    hint: 'Opens the gear cabinet.' },
  gear:  { name: 'Moon Gear',    hint: 'It hums faintly.' },
  treat: { name: 'Fish Biscuit', hint: 'Guard-cat wages.' },
};

export class Inventory {
  constructor() { this.items = []; this.selected = null; }
  add(id) { if (!this.items.includes(id)) this.items.push(id); }
  remove(id) {
    this.items = this.items.filter((i) => i !== id);
    if (this.selected === id) this.selected = null;
  }
  has(id) { return this.items.includes(id); }
  slotRect(i) { return { x: 356 + i * 104, y: 706, w: 92, h: 80 }; }
  clickAt(mx, my) {
    for (let i = 0; i < this.items.length; i++) {
      const r = this.slotRect(i);
      if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
        const id = this.items[i];
        this.selected = this.selected === id ? null : id;
        return id;
      }
    }
    return null;
  }
  draw(ctx, t) {
    // strip
    ctx.fillStyle = 'rgba(18,14,40,0.86)';
    ctx.beginPath(); ctx.roundRect(330, 694, 620, 96, 20); ctx.fill();
    ctx.strokeStyle = 'rgba(233,199,102,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(330, 694, 620, 96, 20); ctx.stroke();
    ctx.fillStyle = 'rgba(255,232,180,0.85)'; ctx.font = 'italic 19px Georgia,serif'; ctx.textAlign = 'left';
    ctx.fillText('satchel', 348, 690);
    if (this.items.length === 0) {
      ctx.fillStyle = 'rgba(255,246,227,0.45)'; ctx.font = 'italic 21px Georgia,serif'; ctx.textAlign = 'center';
      ctx.fillText('empty — click things in the room to pick them up', 640, 750);
    }
    this.items.forEach((id, i) => {
      const r = this.slotRect(i);
      const sel = this.selected === id;
      ctx.fillStyle = sel ? 'rgba(233,199,102,0.30)' : 'rgba(255,255,255,0.07)';
      ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 14); ctx.fill();
      ctx.strokeStyle = sel ? '#e9c766' : 'rgba(255,255,255,0.18)'; ctx.lineWidth = sel ? 3 : 2;
      ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 14); ctx.stroke();
      drawItemIcon(ctx, id, r.x + r.w / 2, r.y + 34, t);
      ctx.fillStyle = '#fff6e3'; ctx.font = 'bold 16px Georgia,serif'; ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, r.x + r.w / 2, r.y + 70);
    });
    if (this.selected) {
      ctx.fillStyle = '#ffe8b4'; ctx.font = 'italic 21px Georgia,serif'; ctx.textAlign = 'center';
      ctx.fillText(ITEMS[this.selected].name + ' — ' + ITEMS[this.selected].hint + ' Click where to use it.', 640, 690);
    }
  }
}

export function drawItemIcon(ctx, id, cx, cy, t) {
  ctx.save(); ctx.translate(cx, cy);
  if (id === 'oil') {
    ctx.fillStyle = '#d97b3f'; ctx.beginPath(); ctx.roundRect(-17, -8, 34, 34, 7); ctx.fill();
    ctx.strokeStyle = '#d97b3f'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(12, -6); ctx.lineTo(30, -28); ctx.stroke();
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 12px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, 14);
  } else if (id === 'key') {
    ctx.strokeStyle = '#e9c766'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-14, -6, 13, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 3); ctx.lineTo(24, 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 14); ctx.lineTo(22, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, 19); ctx.lineTo(30, 11); ctx.stroke();
  } else if (id === 'gear') {
    drawGear(ctx, 0, 0, 24, 11, '#e9c766', t / 2400);
    ctx.fillStyle = '#fdf3c4'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.fill();
  } else if (id === 'treat') {
    ctx.fillStyle = '#c98a4b'; ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fill();
    ctx.fillStyle = '#a86a34';
    [[-8, -6], [7, -10], [2, 6], [-10, 8], [11, 9]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.arc(dx, dy, 3.4, 0, 7); ctx.fill();
    });
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.stroke();
  }
  ctx.restore();
}
