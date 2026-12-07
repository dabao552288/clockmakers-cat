// Hotspots and the puzzle chain. Every puzzle is solved from the story:
// oil the rusty drawer -> brass key -> unlock cabinet -> moon gear;
// bribe the guard cat with a fish biscuit -> climb ladder -> install gear -> dawn.
import { LINES } from './dialogue.js';
import { sfx } from './audio.js';

export const HOTSPOTS = [
  { id: 'window',  label: 'Look out the window', x: 92,   y: 66,  w: 252, h: 348, walkX: 300 },
  { id: 'clock',   label: 'Tower clock',         x: 490,  y: 60,  w: 300, h: 440, walkX: 640 },
  { id: 'shelf',   label: 'Shelf of jars',       x: 880,  y: 110, w: 330, h: 270, walkX: 1010 },
  { id: 'bench',   label: 'Workbench drawer',    x: 70,   y: 470, w: 360, h: 180, walkX: 300 },
  { id: 'cabinet', label: 'Gear cabinet',        x: 884,  y: 442, w: 300, h: 196, walkX: 1010 },
  { id: 'cat',     label: 'Talk to Biscuit',     x: 420,  y: 520, w: 150, h: 140, walkX: 400 },
  { id: 'ladder',  label: 'Ladder to the clock', x: 450,  y: 330, w: 130, h: 320, walkX: 520 },
];

export function hotspotAt(state, mx, my) {
  // cat moves after being fed; keep its hotspot glued to it
  for (const h of HOTSPOTS) {
    const hx = h.id === 'cat' && state.catMoved ? h.x + 314 : h.x;
    if (mx >= hx && mx <= hx + h.w && my >= h.y && my <= h.y + h.h) return h;
  }
  return null;
}

export function interact(game, id) {
  const { state, inv, dlg } = game;
  const sel = inv.selected;
  const say = (lines, done) => dlg.say(lines, done);

  if (id === 'window') {
    say([['Mira', state.dawn
      ? 'Dawn over the rooftops. The market bell, the bread carts — all on time.'
      : 'The town sleeps under a stuck moon. Three nights at eleven fifty-eight.']]);
    return;
  }

  if (id === 'cat') {
    sfx.meow();
    if (sel === 'treat') return feedCat(game);
    if (!state.flags.metCat) {
      state.flags.metCat = true;
      say(LINES.catFirst, () => say(LINES.catHungry));
    } else if (!state.catMoved) say(LINES.catHungry);
    else say(LINES.catAfter);
    return;
  }

  if (id === 'shelf') {
    if (!state.flags.oilTaken) {
      state.flags.oilTaken = true; inv.add('oil'); sfx.pickup();
      say([['Mira', 'The oil can. For rusty drawers and stubborn hinges.']]);
    } else if (!state.flags.treatTaken) {
      state.flags.treatTaken = true; inv.add('treat'); sfx.pickup();
      say([['Mira', 'One fish biscuit from the jar. Guard-cat wages, exact change.']]);
    } else {
      say([['Mira', 'Jars of moonlight, peppermint, and spare Tuesdays. Nothing else I need.']]);
    }
    return;
  }

  if (id === 'bench') {
    if (!state.flags.drawerOiled) {
      if (sel === 'oil') {
        state.flags.drawerOiled = true; inv.selected = null; sfx.creak();
        say(LINES.drawerOiled, () => openDrawer(game));
      } else { sfx.denied(); say(LINES.drawerStuck); }
    } else if (!state.flags.drawerOpen) openDrawer(game);
    else if (!state.flags.keyTaken) takeKey(game);
    else say([['Mira', 'Tea, candlelight, and one very smug cat. The essentials.']]);
    return;
  }

  if (id === 'cabinet') {
    if (!state.flags.cabinetOpen) {
      if (sel === 'key') {
        state.flags.cabinetOpen = true; inv.remove('key'); sfx.unlock();
        say([['Mira', 'Click. The cabinet sighs open.']], () => takeGear(game));
      } else { sfx.denied(); say(LINES.cabinetLocked); }
    } else if (!state.flags.gearTaken) takeGear(game);
    else say([['Mira', 'Empty now. The gear has a better home waiting.']]);
    return;
  }

  if (id === 'ladder' || id === 'clock') {
    if (state.dawn) { say([['Mira', 'Tick. Tock. Tick. Tock. Music.']]); return; }
    if (!state.catMoved) { sfx.meow(); say(LINES.clockNeedLadder); return; }
    if (!inv.has('gear') && !state.gearInstalled) { say(LINES.clockNoGear); return; }
    if (sel === 'gear' || inv.has('gear')) return installGear(game);
    say(LINES.clockNoGear);
    return;
  }
}

function openDrawer(game) {
  const { state } = game;
  state.flags.drawerOpen = true; sfx.creak();
  takeKey(game);
}
function takeKey(game) {
  const { state, inv, dlg } = game;
  if (state.flags.keyTaken) return;
  state.flags.keyTaken = true; inv.add('key'); sfx.pickup();
  dlg.say(LINES.keyFound);
}
function takeGear(game) {
  const { state, inv, dlg } = game;
  if (state.flags.gearTaken) return;
  state.flags.gearTaken = true; inv.add('gear'); sfx.pickup();
  dlg.say(LINES.gearFound);
}
function feedCat(game) {
  const { state, inv, dlg } = game;
  inv.remove('treat'); sfx.meow();
  dlg.say(LINES.catFed, () => { state.catMoved = true; });
}
function installGear(game) {
  const { state, inv, dlg } = game;
  inv.remove('gear');
  state.gearInstalled = true; state.wound = true; sfx.clunk();
  dlg.say([['Mira', 'In you go, moon gear. Now wind… wind…']], () => {
    state.dawn = true; sfx.bells();
    setTimeout(() => dlg.say(LINES.ending, () => { state.won = true; }), 2600);
  });
}
