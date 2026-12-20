const fs = require('fs'), vm = require('vm');
const src = fs.readFileSync(process.argv[2] || 'game.js', 'utf8');
const noop = () => {};

function El(tag) { this.tag = tag; this.style = {}; this.textContent = ''; this.children = []; this.className = ''; this.disabled = false; }
El.prototype.appendChild = function (c) { this.children.push(c); return c; };
El.prototype.addEventListener = function () {};
El.prototype.querySelector = function () { return null; };
El.prototype.querySelectorAll = function () { return []; };
const ctxStub = new Proxy({}, { get(t, k) { if (k in t) return t[k]; return noop; }, set(t, k, v) { t[k] = v; return true; } });
El.prototype.getContext = function () { return ctxStub; };
El.prototype.getBoundingClientRect = function () { return { width: 480, height: 270, left: 0, top: 0, right: 480, bottom: 270 }; };

const ids = {};
function getEl(id) { if (!ids[id]) ids[id] = new El(id); return ids[id]; }

const sandbox = {
  console, Math, JSON, Object, Array, Number, String, Boolean, setTimeout, clearTimeout,
  document: {
    getElementById: getEl,
    createElement: (t) => new El(t),
    querySelectorAll: () => [],
  },
  window: { addEventListener: noop },
  navigator: {},
  requestAnimationFrame: noop,
};
sandbox.globalThis = sandbox; sandbox.window.window = sandbox.window;
vm.createContext(sandbox);
const driver = `
;globalThis.__P = {
  reset(i){ lvl=i; score=0; coins=0; lives=3; loadLevel(i); screen='play'; },
  setLives(n){ lives = n; },
  sync(){ uiSync(); },
  hearts(){ return $('hHearts').textContent; },
  hlevel(){ return $('hLevel').textContent; },
  hpow(){ return $('hPow').textContent; }
};`;
vm.runInContext(src + driver, sandbox, { filename: 'game.js' });
const P = sandbox.__P;
P.reset(0);
for (const n of [1, 2, 3, 4, 5]) {
  P.setLives(n); P.sync();
  console.log('lives=' + n, 'hearts="' + P.hearts() + '" length=' + P.hearts().length);
}
console.log('hLevel=' + P.hlevel(), '| hPow=' + P.hpow());
