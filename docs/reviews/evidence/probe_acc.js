// Reproduce frame() accumulator math (game.js:1400-1409) without the patch
const STEP = 1000 / 60, MAX = 5;
function sim(dts) {
  let acc = 0, rows = [];
  for (const dt0 of dts) {
    const dt = Math.min(dt0, 250);
    acc += dt;
    let n = 0;
    while (acc >= STEP && n < MAX) { acc -= STEP; n++; }
    rows.push({ dt: +dt0.toFixed(1), steps: n, acc: +acc.toFixed(1) });
  }
  return rows;
}
console.log('--- slow device: 10 fps (dt=100ms) for 8 frames, then back to 60 fps (16.7ms) for 6 frames ---');
for (const r of sim([100, 100, 100, 100, 100, 100, 100, 100, 16.7, 16.7, 16.7, 16.7, 16.7, 16.7])) console.log(JSON.stringify(r));
console.log('--- with clamp (after patch): ---');
function simClamp(dts) {
  let acc = 0, out = [];
  for (const dt0 of dts) {
    const dt = Math.min(dt0, 250); acc += dt; if (acc > STEP * MAX) acc = STEP * MAX;
    let n = 0; while (acc >= STEP && n < MAX) { acc -= STEP; n++; }
    out.push({ dt: +dt0.toFixed(1), steps: n, acc: +acc.toFixed(1) });
  }
  return out;
}
for (const r of simClamp([100, 100, 100, 100, 100, 100, 100, 100, 16.7, 16.7, 16.7, 16.7, 16.7, 16.7])) console.log(JSON.stringify(r));
