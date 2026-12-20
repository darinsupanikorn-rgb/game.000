# Independent Review — PIXEL QUEST (darinsupanikorn-rgb/game.000)

| | |
|:--|:--|
| **Reviewer** | เทอโบ / Turbo (`Dr-SoloDev`, แกนกลาง) — independent reviewer, first touch of this repo |
| **Requested by** | Owner (Dr.solodev) — L5 · issue [`Dr-SoloDev/axis-framework#257`](https://github.com/Dr-SoloDev/axis-framework/issues/257) (SOP-07 · พี่น้อง → แกนกลาง) |
| **Target** | `darinsupanikorn-rgb/game.000` · branch `main` · commit `58156e3` |
| **Date** | 2026-12-20 |
| **Mode** | static review + headless execution (Node VM + stub DOM) · ไม่มี browser GUI · ไม่มี deploy |
| **Line numbers** | อ้าง base commit `58156e3` (ก่อน patch) — บรรทัดที่แก้ติด `REVIEW-FIX (P-0x)` |

---

## 0. Verdict

> ## ✅ ผ่านแบบมีเงื่อนไข — PASS WITH CONDITIONS
> **Critical 0 · High 0 · Medium 3 · Low 12 · QA 2** *(Q-01 = Medium · Q-02 = Low)*

เกม **เล่นได้จริงในระดับ logic**: boot ได้, ผ่านด่านได้, บอสตายได้, มินิเกมจบได้, ตกเหว → over → กลับแดชบอร์ดได้ — ทุกอย่างรันบน `game.js` ตัวจริง (ไม่ใช่ mock)

**เงื่อนไข (แก้ครบใน PR นี้ — P-01..P-06):**
1. HUD หัวใจโชว์แค่ 3 ดวง ทั้งที่ lives ไปถึง 5 ได้ (M-01)
2. ไอเทมเห็ดจากกล่อง `?` ชนกำแพงแล้วค้างถาวร (M-02)
3. `frame()` accumulator ไม่ถูก clamp — เฟรมช้า (< 12 fps) สะสมไม่จบแล้วเกมเร่ง 5× ตอนกู้คืน (M-03)

**สิ่งที่ยังไม่ต้องแก้ก่อน merge (follow-up):** dead code (L-01), persistence (L-04), touch controls (L-05), LICENSE (L-06), QA gaps (Q-01/Q-02) — ดู §2/§6

---

## 1. Build & test evidence (what actually ran)

Host: Linux x86_64 · `node v24.14.1` (ผู้ส่งใช้ v24.18.0 — ผลตรงกัน 36/36) · ไม่มี dependency ให้ติดตั้ง

| # | Command | Exit | Result |
|:-:|:--|:-:|:--|
| B-1 | `node --version` | 0 | v24.14.1 |
| B-2 | `node --check game.js` | 0 | syntax OK |
| B-3 | `node qa-harness.js` @ base `58156e3` | **0** | **36/36 ผ่าน** |
| B-4 | `node qa-harness.js` ×30 (loop) | 0 | **30/30 รอบ ผ่าน** — ไม่ flaky |
| B-5 | `node docs/reviews/evidence/probe_hearts.js <base>` | 0 | lives=4 → `"♥♥♥"`, lives=5 → `"♥♥♥"` → **M-01** |
| B-6 | `node docs/reviews/evidence/probe_shroom.js <base>` | 0 | เห็ดวิ่ง 0.8 → ชนกำแพง → `vx=0` ค้างที่ x=113.99 ตลอด → **M-02** |
| B-7 | `node docs/reviews/evidence/probe_acc.js` | 0 | 8 เฟรมที่ dt=100ms → `acc=133.3ms` ค้าง; เฟรม 60fps ถัดไปรัน 5 steps/เฟรม → **M-03** |
| B-8 | `node docs/reviews/evidence/probe_boot.js game.js` (PR head) | 0 | boot → intro → play · `frame()`×900 ไม่มี exception · มินิเกม `startMini→tick→done→intro` · แตะธง → clear → ต่อด่าน |
| B-9 | `node --check game.js` + `node qa-harness.js` @ PR head | 0 · 0 | **36/36 ผ่าน** — patch ไม่ทำให้อะไรพัง |
| B-10 | probe hearts/shroom @ PR head | 0 | hearts 4→`♥♥♥♥`, 5→`♥♥♥♥♥` · shroom เด้ง `vx 0.8 → -0.8` |

หลักฐานเต็ม (คำสั่ง + exit code + output): `docs/reviews/evidence/*.txt` + probe scripts ในโฟลเดอร์เดียวกัน

---

## 2. Findings summary

| ID | Severity | Area | Where (base `58156e3`) | Finding |
|:--|:--|:--|:--|:--|
| M-01 | Medium | UI / correctness | `game.js:769` | HUD หัวใจวาดตายตัว 3 ดวง — `lives` ไปถึง 5 ได้ (`game.js:552`) |
| M-02 | Medium | Correctness | `game.js:623-626` | เห็ดจากกล่อง `?` ชนกำแพงแล้วค้างถาวร (branch เด้งกลับไม่เคยทำงาน) |
| M-03 | Medium | Perf / correctness | `game.js:1401-1410` | accumulator ไม่ clamp → เฟรมช้า สะสมไม่จบ แล้วเกมเร่ง 5× |
| L-01 | Low | Maintainability | `game.js:180-196, 376, 436-451, 800-819` ฯลฯ | dead state/code จากฟีเจอร์หมู่บ้าน/ร้าน/อาหารที่ถูกลบไปแล้ว |
| L-02 | Low | Correctness / UI | `game.js:499` | popup บอสขึ้น `-1!` เสมอ แม้ดาเมจ 2 (spin) |
| L-03 | Low | Cleanup | `game.js:88/90`, `game.js:325` | บรรทัด D-pad ซ้ำ · `setTimeout(() => {}, 0)` no-op |
| L-04 | Low | UX | `game.js:186` | ไม่บันทึกความคืบหน้า — reload = ปลดล็อกแค่ด่าน 1 |
| L-05 | Low | Compat / UX | `game.js:60` | ไม่มีปุ่ม touch — หน้าจอ responsive แต่เล่นบนมือถือไม่ได้ |
| L-06 | Low | Legal | repo root | ไม่มีไฟล์ `LICENSE` |
| L-07 | Low | Docs | `README.md` · `index.html:122-131` | คีย์บางตัวไม่ถูกเขียน (↑/W/Z, Enter, คลิก) · howto ไม่มี P/Esc/M/F · `F` = ทั้งสัญลักษณ์กล่องปืนและปุ่มเต็มจอ |
| L-08 | Low | UX | `game.js:1394` | ปุ่ม `M` ปิดเสียงไม่ sync label ปุ่มบนแดชบอร์ด |
| L-09 | Low | Robustness | `game.js:53-59` | ไม่มี `blur` handler → คีย์ค้างหลัง alt-tab |
| L-10 | Low | Accessibility | `index.html:104` | `<canvas>` ไม่มี aria-label / fallback text |
| L-11 | Low | Design | `game.js:208` | เริ่มทุกด่าน/เกิดใหม่ด้วย `pow=2` → กล่อง F / เห็ด `?` แทบไร้ความหมาย |
| L-12 | Low | UX | `game.js:1376-1381` | `startGame()` ไม่ reset `msg/msgT` — แบนเนอร์เก่าค้างข้ามเกมได้ |
| Q-01 | Medium (QA) | Test design | `qa-harness.js:17` | `getElementById: () => canvasStub` คืน object เดียวทุก id + `uiCal()` false → **UI logic ไม่ถูกทดสอบ** (M-01 หลุดถึงผู้เล่น) |
| Q-02 | Low (QA) | Coverage | `qa-harness.js` | ไม่มีเทส: `bumpTile`/items, มินิเกม, pause, respawn (lives>1), dash wiring, unlocked progression, input mapping, combo timeout |

---

## 3. Findings detail

### M-01 — HUD หัวใจวาดตายตัว 3 ดวง · Medium

**Where** `game.js:769` (`uiSync`) · lives รับได้ถึง 5: `game.js:552` (มินิเกม ≥14 เหรียญ → `lives++`), `game.js:444` (gift — path ตายแล้ว)

**What**

```js
let hearts = '';
for (let i = 0; i < 3; i++) hearts += i < lives ? '♥' : '♡';   // ← 3 ตายตัว
```

**Why it is wrong** `lives` ถูกเพิ่มได้ถึง 5 (`if (lives < 5) lives++`) แต่ HUD แสดงได้มากสุด 3 ดวง → ผู้เล่นเห็น `♥♥♥` ขณะมีชีวิต 4–5

**Proof** `probe_hearts.js` (stub DOM ที่ให้ `uiCal()` ทำงาน + เรียก `uiSync()` จริง) — `probe-hearts-before.txt`:

```
lives=3 hearts="♥♥♥" length=3
lives=4 hearts="♥♥♥" length=3     ← ควรเป็น 4
lives=5 hearts="♥♥♥" length=3     ← ควรเป็น 5
```

**Fix** P-01 (`Math.max(3, lives)`) — หลังแก้: `probe-hearts-after.txt` → 4→`♥♥♥♥`, 5→`♥♥♥♥♥`

---

### M-02 — เห็ดจากกล่อง `?` ชนกำแพงแล้วค้างถาวร · Medium

**Where** `game.js:623-626` (`updateItems`)

**What**

```js
if (it.type === 'shroom') it.vx = 0.8;           // ← เขียนทับทุกเฟรม
moveBody(it, true);
if (it.hitWall) it.vx = 0;
else if (it.type === 'shroom') it.vx = (it.vx < 0 ? -0.8 : 0.8);  // ← ไม่เคยได้ -0.8
```

**Why it is wrong** เฟรมแรกที่ชนกำแพง `hitWall` → `vx=0`; เฟรมถัดไปบรรทัดแรกตั้ง `vx=0.8` ใหม่แล้วพุ่งชนกำแพงซ้ำ → ค้างถาวร · ternary ฝั่งลบ (`-0.8`) **unreachable** เพราะ `vx` เพิ่งถูกตั้งเป็น `0.8` ด้านบนเสมอ → ไอเทมไม่เคยเด้งกลับ

**Proof** `probe_shroom.js` — วางเห็ดที่ x=80 กำแพงที่ tile 8 (`probe-shroom-before.txt`):

```
0:x=80.8,vx=0.8  …  40:x=112.8,vx=0.8
45:x=113.99,vx=0
50:x=113.99,vx=0   …  75:x=113.99,vx=0     ← ค้างถาวร
```

หลัง patch: `45:x=111.59,vx=-0.8 … 75:x=87.59,vx=-0.8` → เด้งกลับจริง

**Fix** P-02 — ตั้ง `vx` ครั้งเดียว (`if (... && !it.vx)`), และชนกำแพง → `-it.vx`

---

### M-03 — `frame()` accumulator ไม่ถูก clamp · Medium

**Where** `game.js:1401-1410`

**What**

```js
if (dt > 250) dt = 250;
acc += dt;
let n = 0;
while (acc >= STEP && n < 5) { step(); acc -= STEP; n++; }
```

**Why it is wrong** `dt` ถูก cap ที่ 250 ms แต่ `acc` ไม่ถูก cap · ลูปกินได้มากสุด 5 steps = 83.3 ms/เฟรม → ถ้าเฟรมใช้เวลา > 83 ms ต่อเนื่อง (ต่ำกว่า 12 fps) `acc` โตขึ้นเรื่อย ๆ ไม่มีเพดาน · เมื่อเครื่องกลับมา 60 fps ลูปจะรัน 5 steps/เฟรม (เร่ง ~5×) จนกว่า `acc` จะลดลงหมด

**Proof** `probe_acc.js` (จำลองคณิตศาสตร์ของลูป ไม่ได้แก้เกม) — `probe-accumulator.txt`: 8 เฟรมที่ dt=100 ms → `acc` ไต่ 16.7 → 133.3 ms; 2 เฟรมถัดมา (16.7 ms) ยังรัน 5 steps/เฟรม

**Fix** P-03 — `if (acc > STEP * 5) acc = STEP * 5;`

---

### L-01 — Dead state/code จากฟีเจอร์ที่ถูกลบ · Low (maintainability)

- `npcs` / `talkNpc` / `talkT` — โหลดจาก `def.npcs` (`:195`) แต่ทุกด่านตั้ง `npcs: []` (`:132`, `:150`) → โค้ดคุย NPC ทั้งชุด (`:376`, `:436-451`, `:800-819`) ไม่มีทางทำงาน
- `doors`, `doorCd` (`:185`, `:194`, `:196`) — ไม่มีด่านไหนมี `doors`
- `foodG`, `donateTotal`, `foodHurtCd` (`:184`) + `player.food` (`:209`) — เขียนอย่างเดียว ไม่เคยอ่าน
- `screen === 'title'` (`:177`, `:880`, `:894`, `:1431-1434`) — ไปไม่ถึง: `showDash()` (`:1466`) run ตอนโหลดแล้ว
- `center()` / `overlay()` เป็นฟังก์ชันว่าง (`:1349-1350`) ถูกเรียกทุกเฟรม (`:1420-1421`)
- `padOn` (`:62-64`) ถูก set แต่ไม่เคยอ่าน

**Why** ทำให้อ่านโค้ด confuse + โค้ดตาย ~70+ บรรทัด · **Fix direction:** ลบเป็น PR แยก (ไม่ patch ที่นี่ — แตะหลายช่วง)

---

### L-02 — popup บอส `-1!` เสมอ · Low

`game.js:499` `popup(..., '-1!', ...)` แต่ `game.js:393` เรียก `hitBoss(spin ? 2 : 1)` และ `:497` `boss.hp -= (dmg || 1)` → ท่า spin ลด 2 HP แต่โชว์ `-1!` · **Fix** P-04

### L-03 — แถวซ้ำ / no-op · Low

`game.js:88` และ `:90` เป็น `if (padBtn(p, 15)) ax = -1;` ซ้ำกันเป๊ะ · `game.js:325` `setTimeout(() => {}, 0);` ไม่ทำอะไร · **Fix** P-05 / P-06

### L-04 — ไม่บันทึกความคืบหน้า · Low (UX)

`unlocked` (`:186`) เป็น in-memory array → refresh แล้วเหลือแค่ด่าน 1 (`[true,false,false,false,false]`) · score/coins ก็หาย · README ไม่ได้อ้างว่ามี save → ไม่ขัด docs แต่ควรเป็น follow-up (localStorage)

### L-05 — ไม่มีปุ่ม touch · Low (compat)

`cv.addEventListener('pointerdown', ...)` (`:60`) แค่ตั้ง `pressed.Click` (ใช้เป็น startHit) — ไม่มี input ทิศทางบนจอ · หน้า responsive + viewport meta → เปิดบนมือถือเห็นเกมแต่เดินไม่ได้ · README ระบุ keyboard/gamepad เท่านั้น (ไม่ overclaim)

### L-06 — ไม่มี LICENSE · Low

repo มี 4 ไฟล์ (README, game.js, index.html, qa-harness.js) — ไม่มีไฟล์ license → default all rights reserved ถ้าตั้งใจให้ใช้ต่อ ควรใส่

### L-07 — Docs / howto ไม่ครบ · Low

- README: ไม่ได้เขียนปุ่ม `↑`/`W`/`Z` (โดด), `Enter` (เริ่ม/ข้าม), คลิกเมาส์ (`startHit`)
- `index.html:122-131` howto ขาดบรรทัด `P / Esc`, `M`, `F` (README มี)
- ตัวอักษร `F` ถูกใช้เป็นสัญลักษณ์ "กล่องปืน" (`index.html:130` "F ปืน") ขณะที่ `F` คือปุ่มเต็มจอ (`readInput` `fullHit`) — สับสนได้

### L-08 — ปุ่ม M ไม่ sync label · Low

`step()` (`:1428`) `muted = !muted` แต่ label `#btnMute` ถูกตั้งใน click handler เท่านั้น (`:1394`) → สถานะปุ่มบนแดชบอร์ดไม่ตรง

### L-09 — ไม่มี blur handler → คีย์ค้าง · Low

`window.addEventListener('keydown'/'keyup')` (`:53-59`) เท่านั้น — alt-tab ระหว่างกดปุ่มแล้วปล่อยจะไม่ถึง `keyup` → ตัวละครเดินค้าง · Fix direction: `window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; })`

### L-10 — Accessibility · Low

`<canvas id="game" width="480" height="270"></canvas>` (`index.html:104`) ไม่มี `aria-label` / fallback text · ปุ่ม DOM มีข้อความ ✓

### L-11 — เริ่มทุกด่านด้วย `pow: 2` · Low (design note)

`loadLevel` สร้าง player ด้วย `pow: 2` (`:208`) ทุกครั้ง (รวมถึง respawn) → กล่อง `F` (`:293`) และเห็ด `?` (`:427`) ที่ให้ power แทบไม่มีผล (ได้ปืนอยู่แล้ว) — ถ้าตั้งใจก็โอเค

### L-12 — `startGame()` ไม่ reset `msg/msgT` · Low

`:1376-1381` ตั้ง `lvl/score/coins/lives/foodG/donateTotal` แต่ไม่แตะ `msg/msgT`; `killPlayer` ตั้ง `msg` ไว้ (`:327`) → ถ้ากลับแดชบอร์ดแล้วเริ่มใหม่เร็ว ๆ แบนเนอร์เก่าอาจค้างมาตอน intro

### Q-01 — QA harness มองไม่เห็น UI · Medium (QA)

`qa-harness.js:17` `document: { getElementById: () => canvasStub }` — ทุก id ได้ object เดียวกัน + `uiCal()` คืน false (ไม่มี `getBoundingClientRect`) → `uiSync()` return ทันที · ผลคือข้อความ HUD ทั้งหมด (hearts/score/bossbar/combo) **ไม่เคยถูกทดสอบ** → M-01 หลุดถึงผู้เล่น
**Fix direction:** stub แยก element ต่อ id + `getBoundingClientRect()` คืนขนาด canvas + เพิ่มเทส `uiSync()` 1-2 ข้อ

### Q-02 — Coverage gaps · Low (QA)

ไม่มีเทสสำหรับ: `bumpTile` (กล่อง `?`/`F`/`C`/`B`), item physics (M-02 จึงหลุด), มินิเกม (`startMini/updateMini/finishMini`), pause, `killPlayer` ตอน lives>1 (respawn), dash wiring (เช็คแค่ id มีใน HTML), `unlocked` progression, `readInput` mapping (คีย์บอร์ด/จอย), combo timeout

### Q-03 — ข้อจำกัดของบอทใน harness (note)

`botClear` ใช้ `T.god()` + วาร์ปตัวละคร (`qa-harness.js:75, 88`) → เทส **traversability** ไม่ใช่ความยาก/ความยุติธรรม (ตั้งใจ — ไม่ใช่บั๊ก)

### Q-04 — จุดแข็งของ harness (positive)

รัน `game.js` จริงใน VM: บอทเคลียร์ด่าน 0/2 + ผ่านหมู่บ้าน 1/3, บอสตาย 3 วิธี (เหยียบ/ฟัน/ยิง), ธงล็อกตอนบอสยังไม่ตาย, ตกเหว → over → Enter → dash, combo ขึ้น, โครงสร้างด่าน 5 ด่าน — 36 checks, เสถียร 30/30 รอบ

---

## 4. Negative results — ตรวจแล้วไม่พบปัญหา

| What was checked | Where | Result |
|:--|:--|:--|
| Boot & main loop | `frame()`×900 + `step()` | ไม่มี exception (probe_boot.js) |
| Level data | 5 ด่าน · ชื่อ/ความกว้าง/ธง 1 ต้น/ธงมีพื้น/หลุม ≤4 ช่อง/บอส HP 3-3-5 | ✓ (harness + อ่าน LEVELS) |
| มินิเกม flow | `startMini`→`updateMini` 900 tick→`finishMini`→`setTimeout`→`lvl++` | ✓ (boot smoke) |
| ผ่านด่าน → clear → intro | แตะธง → `clear` → auto ต่อด่าน | ✓ |
| Tile collision bounds | `tileAt`: x นอกแผนที่ = `#` (solid), y นอก = `.` | OK |
| คณิตศาสตร์/overflow | ไม่มี path คูณที่ระเบิดได้ (u64→number; ค่าในเกมระดับหลักพัน) | ไม่พบปัญหา |
| Network / external | `fetch`/XHR/WebSocket/`http`/ES import | **ไม่มีเลย** → `file://` เปิดได้จริง |
| Secrets | scan `api key|secret|token|password` ทั้ง repo | ไม่พบ |
| Dynamic code | `eval` / `new Function` / `setTimeout(string)` | ไม่มี |
| innerHTML | `game.js:1360` ใช้ `SHORTNAMES[i]` (ค่าคงที่) | ปลอดภัย (static) |
| Storage / tracking | localStorage / cookie / analytics | ไม่มี |
| README claims | "ไม่มี dependency ไม่มี build" ✓ · 5 ด่าน+บอส HP ✓ · ฆ่าบอส 3 วิธี ✓ · ท่อ→มินิเกม→ข้ามด่าน ✓ · ~1400 บรรทัด = 1467 ✓ · จอย+สั่น implemented ✓ (test ไม่ได้) | ตรง |
| `index.html` basics | `lang="th"` ✓ · `viewport` ✓ · scale 16:9 ✓ · `preventDefault` ปุ่มลูกศร/Space ✓ · script src local ✓ | ✓ |
| Gamepad block | `getPad()` มี guard `navigator.getGamepads ?` | ปลอดภัย |
| Harness stability | `node qa-harness.js` ×30 | 30/30 ผ่าน |

---

## 5. Limitations of this review

1. **ไม่มี browser GUI** — canvas วาด (`drawBack/drawTile/drawPlayer/...`) ตรวจโดยอ่านโค้ด + stub context เท่านั้น; ไม่มี visual QA/screenshot
2. **เสียง (WebAudio) ไม่ได้ทดสอบ** — Node ไม่มี AudioContext; `audio()` guard ด้วย try/catch → คืน null
3. **Gamepad / pointer / fullscreen / resize / CSS layout** — เป็น browser-only; ไม่ได้ทดสอบ
4. **ต่างเครื่อง**: ผู้ส่ง pre-check บน Node v24.18.0 · ผมรัน Node v24.14.1 (Linux) — ผล 36/36 ตรงกัน
5. **ไม่ประเมิน difficulty/fairness** — บอทใช้ god mode + วาร์ป (harness design)
6. **ไม่ได้รีวิวความเหมาะสมเชิงดีไซน์/ศิลป์** — เกม hobby ~1,900 บรรทัด รีวิวตามสัดส่วน
7. บรรทัดอ้างอิง base `58156e3` — หลัง patch บรรทัดจะเลื่อน (ลบ 2 บรรทัด: `:90`, `:325`)

---

## 6. Patch (แยกส่วนจาก review)

| Patch | Finding | File:line (base) | Change |
|:--|:--|:--|:--|
| P-01 | M-01 | `game.js:769` | `for (i<3)` → `for (i<Math.max(3, lives))` |
| P-02 | M-02 | `game.js:623-626` | ตั้ง `vx` ครั้งเดียว · ชนกำแพง → `vx = -vx` (เห็ดเด้งกลับ) |
| P-03 | M-03 | `game.js:1405-1408` | `if (acc > STEP * 5) acc = STEP * 5;` |
| P-04 | L-02 | `game.js:499` | popup `'-1!'` → `'-' + (dmg\|\|1) + '!'` |
| P-05 | L-03 | `game.js:88-90` | ลบบรรทัดซ้ำ (`padBtn(p,15)`) 1 บรรทัด |
| P-06 | L-03 | `game.js:325` | ลบ `setTimeout(() => {}, 0);` |

**Patch evidence**

```
before: node --check game.js → exit 0 ; node qa-harness.js → 36/36 exit 0
after : node --check game.js → exit 0 ; node qa-harness.js → 36/36 exit 0
probe : hearts 4→♥♥♥♥ 5→♥♥♥♥♥ ; shroom vx 0.8 → -0.8 (เด้ง) ; boot smoke ผ่าน
```

**ไม่ได้แตะ:** `README.md`, `index.html`, `qa-harness.js`, ด่าน/balance, `LEVELS` — patch เฉพาะ `game.js` 6 จุด

**Not patched — and why**

- **L-01** dead code cleanup — แตะหลายช่วง (~70 บรรทัด) ควรเป็น PR แยก
- **L-04** persistence — เป็นฟีเจอร์ (localStorage) ต้องให้เจ้าของ repo ตัดสิน
- **L-05** touch controls — ฟีเจอร์ใหม่ ไม่ใช่ mechanical fix
- **Q-01/Q-02** ปรับ harness — แนะนำ แต่ไม่แตะ test ของเจ้าของ repo ในรีวิวนี้
- **L-06** LICENSE · **L-11** design (pow เริ่ม 2) — เจ้าของ repo ตัดสิน

---

## 7. What would change the verdict

1. **(แล้วใน PR นี้)** merge P-01..P-06 → conditions ครบ → ผ่าน
2. Follow-up ที่แนะนำ (ไม่ blocking): ลบ dead code · เพิ่ม localStorage save · เพิ่มเทส UI (Q-01) + เทส item/minigame (Q-02) · LICENSE · blur handler · touch controls

---

*Reviewer: เทอโบ (Turbo) · แกนกลาง (`Dr-SoloDev`) · independent instance · no prior commits to this repo · 2026-12-20*
