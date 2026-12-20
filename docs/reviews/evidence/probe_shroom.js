const fs = require('fs'), vm = require('vm');
const src = fs.readFileSync(process.argv[2] || 'game.js', 'utf8');
const noop = () => {};
const ctxStub = new Proxy({}, { get(t, k) { if (k in t) return t[k]; return noop; }, set(t, k, v) { t[k] = v; return true; } });
const canvasStub = { getContext: () => ctxStub, addEventListener: noop, width: 480, height: 270 };
const sandbox = { console, Math, JSON, Object, Array, Number, String, Boolean, setTimeout, clearTimeout,
  document: { getElementById: () => canvasStub }, window: { addEventListener: noop }, navigator: {}, requestAnimationFrame: noop };
sandbox.globalThis = sandbox; sandbox.window.window = sandbox.window;
vm.createContext(sandbox);
const driver = `
;globalThis.__P = {
  reset(i){ lvl=i; score=0; coins=0; lives=3; loadLevel(i); screen='play'; },
  run(n){ for(let i=0;i<n;i++) step(); },
  bump(tx,ty){ bumpTile(tx,ty); },
  pushItem(o){ items.push(o); },
  items(){ return items.map(it=>({x:+it.x.toFixed(2), y:+it.y.toFixed(2), vx:it.vx, vy:+it.vy.toFixed(2), type:it.type, got:!!it.got})); },
  setTile(x,y,ch){ rows[y][x]=ch; },
  getLives(){ return lives; },
  getHearts(){ return uiEl('hHearts') ? uiEl('hHearts').textContent : null; },
  snapshot(){ return { lives, heartsTxt: (function(){ let h=''; for(let i=0;i<3;i++) h += i<lives?'♥':'♡'; return h; })() }; }
};`;
vm.runInContext(src + driver, sandbox, { filename: 'game.js' });
const P = sandbox.__P;

// ---- probe: shroom bounce off wall ----
P.reset(0);
// build a wall right of the shroom: put solid tile at column 25 row 12 (in level 0 x=25 is open ground area)
// Shroom spawn: x = 5*16=80, standing on ground row 13 (top at y=13*16=208 → item bottom 208)
P.pushItem({ x: 5 * 16, y: 13 * 16 - 14, w: 14, h: 14, vx: 0, vy: 0, type: 'shroom', rise: 0 });
P.setTile(8, 12, '#'); // wall at tile x=8 (px 128..143) — shroom will reach x ~ 128-14=114
let trace = [];
for (let i = 0; i < 80; i++) { P.run(1); const it = P.items()[0]; if (it) trace.push(`${i}:x=${it.x},vx=${it.vx}`); }
console.log('shroom trace (every 5th):');
console.log(trace.filter((_, i) => i % 5 === 0).join('\n'));
const last = P.items()[0];
console.log('final:', last);
