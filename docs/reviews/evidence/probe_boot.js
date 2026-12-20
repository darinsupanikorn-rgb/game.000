// boot-smoke: fake DOM + real game.js — run frame()/step() and a mini-game cycle to catch runtime errors
const fs = require('fs'), vm = require('vm');
const src = fs.readFileSync(process.argv[2] || 'game.js', 'utf8');
const noop = () => {};
const gradStub = { addColorStop: noop };
const ctxStub = new Proxy({}, { get(t, k) { if (k in t) return t[k]; if (k === 'createLinearGradient') return () => gradStub; return noop; }, set(t, k, v) { t[k] = v; return true; } });
function El(tag) { this.tag = tag; this.style = {}; this.textContent = ''; this.children = []; this.className = ''; this.disabled = false; }
El.prototype.appendChild = function (c) { this.children.push(c); return c; };
El.prototype.addEventListener = function () {};
El.prototype.querySelector = function () { return null; };
El.prototype.querySelectorAll = function () { return []; };
El.prototype.getContext = function () { return ctxStub; };
El.prototype.getBoundingClientRect = function () { return { width: 480, height: 270, left: 0, top: 0, right: 480, bottom: 270 }; };
const ids = {}; const getEl = id => ids[id] || (ids[id] = new El(id));
const sandbox = { console, Math, JSON, Object, Array, Number, String, Boolean, setTimeout: (fn, ms) => { sandbox.__timers.push(fn); return 1; }, clearTimeout: noop,
  __timers: [], document: { getElementById: getEl, createElement: t => new El(t), querySelectorAll: () => [] },
  window: { addEventListener: noop }, navigator: {}, requestAnimationFrame: noop };
sandbox.globalThis = sandbox; sandbox.window.window = sandbox.window;
vm.createContext(sandbox);
const driver = `
;globalThis.__P = {
  boot(){ startGame(0); },
  screen(){ return screen; },
  frameAt(ts){ frame(ts); },
  stepN(n){ for(let i=0;i<n;i++) step(); },
  force(x){ return { x }; },
  setP(x,y){ player.x=x; player.y=y; },
  press(c,d){ keys[c]=d; if(d) pressed[c]=true; },
  openMini(){ startMini(); },
  mini(){ return mini ? {t:mini.t, caught:mini.caught, done:mini.done} : null; },
  runTimers(){ const t = __timers.splice(0); t.forEach(f=>f()); },
  snap(){ return { screen, lvl, lives, score, coins, px: Math.round(player.x), py: Math.round(player.y), pow: player.pow }; }
};`;
vm.runInContext(src + driver, sandbox, { filename: 'game.js' });
const P = sandbox.__P;
function must(cond, msg) { if (!cond) { console.log('FAIL ' + msg); process.exitCode = 1; } else console.log('ok   ' + msg); }

P.boot(); must(P.screen() === 'intro', 'boot -> intro');
P.stepN(120); must(P.screen() === 'play', 'intro auto-advances to play');
// pump 900 frame() calls (~15s) — right arrow + jump mixed
let ts = 0, err = null;
try {
  for (let i = 0; i < 900; i++) { ts += 16.7; P.frameAt(ts); }
} catch (e) { err = e; }
must(!err, 'frame() x900 without exception ' + (err ? err.stack.split('\n').slice(0,3).join(' | ') : ''));
// mini-game cycle
try {
  P.openMini(); must(P.screen() === 'mini', 'startMini -> mini');
  P.stepN(30); must(P.mini() && P.mini().t >= 30, 'mini ticks');
  P.runTimers(); // simulate the 900ms timeout? (not scheduled yet)
} catch (e) { console.log('mini err', e.message); process.exitCode = 1; }
// let the mini timer run to completion naturally: step 900 then run timers
try {
  P.stepN(900);
  must(P.mini() && P.mini().done, 'mini done after dur');
  P.runTimers();
  must(P.screen() === 'intro', 'mini advances to intro, screen=' + P.screen());
} catch (e) { console.log('mini finish err', e.stack.split('\n').slice(0,3).join(' | ')); process.exitCode = 1; }
// continue through a clear: simulate reaching flag on level 1 (town) by warping near G and walking right
try {
  P.stepN(120); // intro -> play
  P.setP(64 * 16 - 20, 13 * 16 - 15); // near flag in level 1 town
  P.press('ArrowRight', true); P.stepN(120); P.press('ArrowRight', false);
  must(P.screen() === 'clear', 'reach flag -> clear, screen=' + P.screen());
  P.stepN(180);
  must(P.screen() === 'intro' || P.screen() === 'play', 'clear auto-advances, screen=' + P.screen());
} catch (e) { console.log('clear err', e.stack.split('\n').slice(0,3).join(' | ')); process.exitCode = 1; }
console.log('boot-smoke done');
