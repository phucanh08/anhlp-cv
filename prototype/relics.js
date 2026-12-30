/* Báu vật của từng dự án, cùng cách dựng với items.js: tranh tách lớp, phần chuyển động đúng cơ chế. Toạ độ khung 1024 */
import { stageFor, glow, load, isDay, feather, MAKE } from './items.js';
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, out = k => 1 - (1 - clamp(k)) ** 3;
const span = (q, a, b, c, d) => ease((q - a) / (b - a)) * (1 - ease((q - c) / (d - c)));
const tick = (g, x, y, s, k, w) => { if (k <= 0) return; g.beginPath(); g.setLineDash([s * 2.6 * k, 999]); g.moveTo(x - s * .62, y + s * .04); g.lineTo(x - s * .14, y + s * .5); g.lineTo(x + s * .7, y - s * .5); g.lineWidth = w; g.stroke(); g.setLineDash([]); };

/* Gương: tia quét đi qua, khuôn mặt hiện thành lưới điểm, rồi viền gương sáng lên khi nhận ra */
const FACE = [[0, -98], [-46, -84], [46, -84], [-74, -44], [74, -44], [-80, 2], [80, 2], [-66, 50], [66, 50], [-38, 92], [38, 92], [0, 108], [-38, -22], [38, -22], [0, -14], [0, 22], [-15, 34], [15, 34], [-26, 64], [26, 64], [0, 58], [-56, -30], [56, -30], [-20, -28], [20, -28]];
const EDGES = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 8], [7, 9], [8, 10], [9, 11], [10, 11], [12, 21], [12, 23], [13, 22], [13, 24], [23, 14], [24, 14], [14, 15], [15, 16], [15, 17], [16, 20], [17, 20], [18, 20], [19, 20], [18, 9], [19, 10], [3, 21], [4, 22], [5, 21], [6, 22], [1, 23], [2, 24], [0, 14], [7, 18], [8, 19], [5, 16], [6, 17], [18, 11], [19, 11]];
async function makeMirror(canvas) {
  const [pic] = await load(['mirror']);
  return stageFor(canvas, 'rgb(70,150,235)', (g, t, dt, q, lean) => {
    const run = q < 7, seen = run ? ease((q - .5) / 1.7) : 1, hold = run && q < .5 ? 1 - q / .5 : seen > 0 ? 1 : 0, found = run ? span(q, 2.5, 2.9, 5, 6.6) : 0, scan = run ? (q - .5) / 1.7 : (t * .16) % 1.6;
    g.drawImage(pic, 0, 0, 1024, 1024); g.save(); g.beginPath(); g.ellipse(513, 419, 142, 192, 0, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter';
    const turn = Math.sin(t * .6) * .32 + lean * .25, sy = 247 + scan * 344, pos = FACE.map(([x, y], i) => { const z = 62 - Math.hypot(x * .72, y * .5) * .55 + (i === 15 ? 26 : 0); return [513 + (x * Math.cos(turn) + z * Math.sin(turn)) * 1.12, 424 + y * 1.18 + Math.sin(t * .9) * 3]; });
    glow(g, 513, 430, 190, '50,120,220', .22 + found * .25);
    const vis = y => run ? (q < .5 ? hold : clamp((sy - y) / 34)) : 1, tone = found > .4 ? '140,240,225' : '125,205,255';
    for (const [a, b] of EDGES) { const A = pos[a], B = pos[b], v = vis((A[1] + B[1]) / 2); if (v <= 0) continue; g.lineWidth = 2.6; g.strokeStyle = `rgba(${tone},${v * (.34 + found * .3)})`; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke(); }
    pos.forEach(([x, y], i) => { const v = vis(y); if (v > 0) { glow(g, x, y, 13, tone, v * (.75 + .25 * Math.sin(t * 2 + i))); g.fillStyle = `rgba(240,252,255,${v})`; g.fillRect(x - 2.4, y - 2.4, 4.8, 4.8); } });
    if (scan > 0 && scan < 1) { const gr = g.createLinearGradient(0, sy - 90, 0, sy); gr.addColorStop(0, 'rgba(90,190,255,0)'); gr.addColorStop(1, `rgba(120,215,255,${run ? .42 : .1})`); g.fillStyle = gr; g.fillRect(360, sy - 90, 310, 90); g.fillStyle = `rgba(230,250,255,${run ? .95 : .25})`; g.fillRect(360, sy - 2, 310, 4); }
    g.restore();
    if (found) { g.globalCompositeOperation = isDay() ? 'source-over' : 'lighter'; for (const [w, o] of [[26, .12], [10, .3], [3.5, .9]]) { g.lineWidth = w; g.strokeStyle = `rgba(120,225,255,${o * found})`; g.beginPath(); g.ellipse(513, 419, 158, 209, 0, -Math.PI / 2, -Math.PI / 2 + TAU * out((q - 2.5) / .8)); g.stroke(); } }
    g.globalCompositeOperation = isDay() ? 'source-over' : 'lighter'; for (const [x, y] of [[514, 118], [514, 187], [330, 420], [697, 420]]) glow(g, x, y, 34, '90,190,255', .2 + .12 * Math.sin(t * 1.6 + x) + found * .6);
    return found;
  });
}

/* Quả cầu: mỗi đốm sáng là một agent bay theo quỹ đạo riêng; gọi thì từng đốm báo xong về giữa */
async function makeOrb(canvas) {
  const [pic] = await load(['orb']); const BALLS = Array.from({ length: 7 }, (_, i) => ({ a: i * TAU / 7 * 3, r: 118 + (i * 53) % 82, tilt: .34 + (i % 3) * .17, v: .34 + (i % 4) * .035, lean: i * .45, c: i % 2 ? '255,170,85' : '110,195,255' }));
  return stageFor(canvas, 'rgb(70,140,225)', (g, t, dt, q, lean) => {
    const run = q < 7.4, end = run ? 1 - ease((q - 6.2) / 1.1) : 0; let lit = 0; g.drawImage(pic, 0, 0, 1024, 1024);
    g.save(); g.beginPath(); g.arc(510, 434, 240, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter'; const cx = 510 + lean * 14, cy = 440;
    glow(g, cx, cy, 230, '45,105,205', .32); glow(g, cx, cy, 58, '150,215,255', .55 + .15 * Math.sin(t * 1.7));
    const at = (b, s) => { const a = b.a + (t - s) * b.v * 1.5, x = Math.cos(a) * b.r, y = Math.sin(a) * b.r * b.tilt; return [cx + x * Math.cos(b.lean) - y * Math.sin(b.lean), cy + x * Math.sin(b.lean) + y * Math.cos(b.lean), Math.sin(a)]; };
    BALLS.forEach((b, i) => {
      g.lineCap = 'round'; for (let k = 0; k < 16; k++) { const p = at(b, k * .11), n = at(b, k * .11 + .11); g.lineWidth = 10 * (1 - k / 16); g.strokeStyle = `rgba(${b.c},${.42 * (1 - k / 16) ** 1.5})`; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(n[0], n[1]); g.stroke(); }
      const p = at(b, 0), s = 1 + p[2] * .22, start = .5 + i * .55, beam = run ? clamp((q - start) / .4) : 0, done = run && q > start + .4 ? end : 0; lit = Math.max(lit, span(q, start + .3, start + .4, start + .45, start + .9) * (run ? 1 : 0));
      if (beam > 0 && beam < 1) { const e = ease(beam), f = Math.max(0, e - .45); g.lineWidth = 5; g.strokeStyle = 'rgba(210,240,255,.95)'; g.beginPath(); g.moveTo(p[0] + (cx - p[0]) * f, p[1] + (cy - p[1]) * f); g.lineTo(p[0] + (cx - p[0]) * e, p[1] + (cy - p[1]) * e); g.stroke(); }
      glow(g, p[0], p[1], 58 * s, done ? '100,235,195' : b.c, .85); g.fillStyle = 'rgba(255,252,242,.95)'; g.beginPath(); g.arc(p[0], p[1], 10 * s, 0, TAU); g.fill();
      if (done) { g.strokeStyle = `rgba(150,255,215,${done})`; g.lineCap = 'round'; tick(g, p[0], p[1] - 44, 24, clamp((q - start - .4) / .25), 7.5); }
    });
    glow(g, cx, cy, 120, '180,230,255', lit * .6); g.globalCompositeOperation = 'source-over'; // lớp kính: phản chiếu phủ lên trên các đốm sáng
    const sh = g.createRadialGradient(470, 380, 120, 510, 434, 242); sh.addColorStop(0, 'rgba(4,8,24,0)'); sh.addColorStop(.75, 'rgba(4,8,24,.12)'); sh.addColorStop(1, 'rgba(4,8,24,.72)'); g.fillStyle = sh; g.fillRect(260, 190, 500, 500); g.globalAlpha = .5; g.globalCompositeOperation = 'screen'; g.drawImage(pic, 0, 0, 1024, 1024); g.restore(); g.globalAlpha = 1;
    g.globalCompositeOperation = isDay() ? 'source-over' : 'lighter'; for (const x of [470, 516, 566]) glow(g, x, 766, 26, '90,190,255', .22 + .12 * Math.sin(t * 1.8 + x) + lit * .5);
    return .15 + lit * .7;
  });
}

/* Thư mời: con dấu nhấc lên, đóng xuống, dấu tích nóng đỏ rồi nguội trong sáp */
async function makeLetter(canvas) {
  const [pic, seal] = await load(['letter', 'letter-seal']); const C = [515, 513]; let dust = [], hitAt = 0;
  return stageFor(canvas, 'rgb(190,90,70)', (g, t, dt, q) => {
    const run = q < 6.6, up = run ? ease(q / .75) * (1 - clamp((q - 1.15) / .13) ** 3) : 0, hit = run && q > 1.28 ? Math.exp(-(q - 1.28) * 3.2) : 0, shake = hit * Math.sin((q - 1.28) * 42) * 5, heat = run && q > 1.28 ? clamp((q - 1.28) / .25) * (1 - .62 * ease((q - 3.4) / 2.4)) : .38;
    if (run && q > 1.28 && q < 1.4 && t - hitAt > 1) { hitAt = t; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + Math.random() * .3, v = 170 + Math.random() * 230; dust.push({ x: C[0] + Math.cos(a) * 105, y: C[1] + Math.sin(a) * 100, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8, l: 1 }); } }
    g.save(); g.translate(shake * .3, shake); g.drawImage(pic, 0, 0, 1024, 1024);
    if (up > .01) { g.save(); g.globalAlpha = .5 * up; g.fillStyle = '#2a1712'; g.filter = 'none'; const sh = g.createRadialGradient(C[0] + 26 * up, C[1] + 60 * up, 50, C[0] + 26 * up, C[1] + 60 * up, 165); sh.addColorStop(0, 'rgba(40,20,14,.95)'); sh.addColorStop(1, 'rgba(40,20,14,0)'); g.fillStyle = sh; g.fillRect(300, 330, 480, 480); g.restore(); }
    const s = 1.03 + up * .3; g.translate(C[0], C[1] - up * 62); g.scale(s, s); g.translate(-C[0], -C[1]); g.drawImage(seal, 0, 0, 1024, 1024);
    g.lineCap = g.lineJoin = 'round'; const k = run ? (q < 1.28 ? 1 - ease(q / .5) : clamp((q - 1.3) / .4)) : 1; g.strokeStyle = 'rgba(48,4,10,.9)'; tick(g, C[0] + 2, C[1] + 5, 56, k, 17); g.strokeStyle = `rgb(${120 + 135 * heat | 0},${26 + 150 * heat | 0},${28 + 60 * heat | 0})`; tick(g, C[0], C[1], 56, k, 12);
    g.globalCompositeOperation = 'lighter'; glow(g, C[0], C[1], 130, '255,120,50', k * heat * .38); g.restore();
    g.globalCompositeOperation = isDay() ? 'source-over' : 'lighter'; if (hit > .02 && run) { const r = 110 + (1 - hit) * 250; g.lineWidth = 9 * hit; g.strokeStyle = `rgba(255,190,120,${hit * .8})`; g.beginPath(); g.arc(C[0], C[1], r, 0, TAU); g.stroke(); }
    dust = dust.filter(p => (p.l -= dt * 1.6) > 0); for (const p of dust) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; glow(g, p.x, p.y, 14 * p.l + 4, '255,175,95', p.l); }
    return hit * .9 + heat * .2;
  });
}

/* Dấu sáp giáp lai trên hồ sơ: chỉ con dấu, đóng xuống khi được gọi */
async function makeSeal(canvas) {
  const [seal] = await load(['letter-seal']); const C = [515, 513], Z = 3.3; let dust = [], hitAt = -9;
  return stageFor(canvas, 'rgb(190,90,70)', (g, t, dt, q) => {
    const wait = canvas.dataset.wait === '1' && q > 90, run = q < 6, fall = run ? clamp(q / .34) ** 2.6 : 1, hit = run && q > .34 ? Math.exp(-(q - .34) * 4) : 0, heat = run ? clamp((q - .36) / .2) * (1 - .6 * ease((q - 2) / 2.6)) : .4; if (wait) return 0;
    if (run && q > .34 && t - hitAt > 1) { hitAt = t; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, v = 240 + Math.random() * 300; dust.push({ x: 512 + Math.cos(a) * 330, y: 512 + Math.sin(a) * 330, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1 }); } }
    const s = Z * (1 + (1 - fall) * .55); if (fall < 1) { const sh = g.createRadialGradient(540, 590, 120, 540, 590, 470); sh.addColorStop(0, `rgba(50,26,14,${.5 * fall})`); sh.addColorStop(1, 'rgba(50,26,14,0)'); g.fillStyle = sh; g.fillRect(0, 0, 1024, 1024); }
    g.save(); g.globalAlpha = clamp(fall * 3); g.translate(512, 512 - (1 - fall) * 120); g.rotate(-.2); g.scale(s, s); g.translate(-C[0], -C[1]); g.drawImage(seal, 0, 0, 1024, 1024); g.lineCap = g.lineJoin = 'round'; const k = run ? clamp((q - .36) / .35) : 1;
    g.strokeStyle = 'rgba(48,4,10,.9)'; tick(g, C[0] + 2, C[1] + 5, 56, k, 17); g.strokeStyle = `rgb(${120 + 135 * heat | 0},${26 + 150 * heat | 0},${28 + 60 * heat | 0})`; tick(g, C[0], C[1], 56, k, 12); g.globalCompositeOperation = 'lighter'; glow(g, C[0], C[1], 100, '255,120,50', k * heat * .35); g.restore();
    g.globalCompositeOperation = 'source-over'; if (hit > .03) { g.lineWidth = 16 * hit; g.strokeStyle = `rgba(200,110,50,${hit * .7})`; g.beginPath(); g.arc(512, 512, 350 + (1 - hit) * 150, 0, TAU); g.stroke(); }
    dust = dust.filter(p => (p.l -= dt * 1.7) > 0); for (const p of dust) { p.x += p.vx * dt; p.y += p.vy * dt; glow(g, p.x, p.y, 26 * p.l + 6, '225,130,60', p.l); } return hit * .8;
  });
}

/* Nét mực dưới tên: ngòi hạ xuống, kéo một nét lượn, nhấc lên rồi nằm nghỉ ở cuối nét; mực ướt sẫm dần */
async function makeFlourish(canvas) {
  const [quill] = await load(['quill']); let bend = 0, vb = 0, px = null;
  const line = s => [16 + s * 690 - Math.sin(s * Math.PI * 2) * 26 * smoothEnd(s), 930 + Math.sin(s * Math.PI * 2 + .5) * 20 - s * 24], smoothEnd = s => clamp(s * 6) * clamp((1 - s) * 6);
  return stageFor(canvas, 'rgb(150,120,80)', (g, t, dt, q, lean) => {
    const run = q < 90, w = run ? ease((q - .35) / 1.15) : 1, rest = [line(1)[0] + 14, line(1)[1] - 20 + Math.sin(t * 1.1) * 4], tip = run && q < .35 ? [line(0)[0] + 70 * (1 - ease(q / .35)), line(0)[1] - 110 * (1 - ease(q / .35))] : w < 1 ? line(w) : (() => { const k = run ? ease((q - 1.5) / .5) : 1, e = line(1); return [e[0] + (rest[0] - e[0]) * k, e[1] + (rest[1] - e[1]) * k - Math.sin(k * Math.PI) * 34]; })();
    const vx = px === null || !dt ? 0 : clamp((tip[0] - px) / dt, -900, 900); px = tip[0]; vb += (-bend * 58 - vb * 6.5 - vx * .055 + Math.sin(t * 1.3) * 1.1 + lean * 2) * dt; bend = clamp(bend + vb * dt, -.55, .55);
    const N = 90, m = Math.round(N * w); g.lineCap = 'round'; for (let i = 0; i < m; i++) { const s = i / N, wet = run ? clamp(1 - (q - .35 - s * 1.15) / 1.4) : 0; g.lineWidth = 3 + 8 * Math.sin(s * Math.PI) ** 1.4 * (.7 + .3 * Math.sin(s * 9)); g.strokeStyle = `rgb(${40 + 40 * wet | 0},${34 + 40 * wet | 0},${66 + 90 * wet | 0})`; g.beginPath(); g.moveTo(...line(s)); g.lineTo(...line((i + 1) / N)); g.stroke(); }
    const lift = clamp((line(1)[1] - tip[1]) / 60), sh = g.createLinearGradient(tip[0], tip[1], tip[0] + 260, tip[1] - 20); sh.addColorStop(0, `rgba(60,36,16,${.22 - lift * .08})`); sh.addColorStop(1, 'rgba(60,36,16,0)'); g.save(); g.translate(tip[0] + 6 + lift * 14, tip[1] + 6); g.rotate(-.32); g.fillStyle = sh; g.beginPath(); g.ellipse(120, 0, 130, 13, 0, 0, TAU); g.restore(); g.save(); g.translate(0, 0); g.restore();
    feather(g, quill, tip, .38, -.12 + (w < 1 ? Math.sin(w * 20) * .03 : 0), bend); return 0;
  });
}

/* Ổ khoá: sóng nhận diện tới, lõi xoay một phần tư vòng, quai bật lên rồi đóng lại */
async function makeLock(canvas) {
  const [bow, body, core] = await load(['lock-bow', 'lock-body', 'lock-core']); const C = [512, 688];
  return stageFor(canvas, 'rgb(70,150,235)', (g, t, dt, q) => {
    const run = q < 7, wave = run ? clamp(q / .9) : 0, spin = run ? ease((q - .95) / .7) * (1 - ease((q - 5) / .7)) : 0, k = q - 1.75, spring = k > 0 ? 1 - Math.exp(-7 * k) * Math.cos(15 * k) : 0, shut = clamp((q - 4.5) / .22) ** 2, lift = run ? spring * (1 - shut) : 0, open = run ? span(q, 1.6, 1.9, 4.4, 5.4) : 0, clank = run && q > 4.72 ? Math.exp(-(q - 4.72) * 9) * Math.sin((q - 4.72) * 60) * 5 : 0;
    g.save(); g.translate(0, clank); g.save(); g.beginPath(); g.rect(0, 0, 1024, 482); g.clip(); // quai trượt trong thân, chân dài thêm khi nhấc
    if (lift > .002) g.drawImage(bow, 0, 290, 640, 8, 0, 464 - lift * 92, 1024, lift * 92 + 14); g.drawImage(bow, 0, -lift * 92, 1024, 1024); g.restore();
    g.drawImage(body, 0, 0, 1024, 1024); g.save(); g.translate(...C); g.rotate(spin * Math.PI / 2); g.translate(-C[0], -C[1]); g.drawImage(core, 0, 0, 1024, 1024);
    g.globalCompositeOperation = 'lighter'; const e = .16 + .08 * Math.sin(t * 1.7) + open * .75; glow(g, 512, 660, 60, '120,215,255', e); glow(g, 512, 730, 70, '90,195,255', e * .8, 1.2); g.restore();
    g.globalCompositeOperation = 'lighter'; if (open) for (const [w, o] of [[26, .14], [9, .35], [3, .9]]) { g.lineWidth = w; g.strokeStyle = `rgba(120,220,255,${o * open})`; g.beginPath(); g.arc(...C, 158, -Math.PI / 2, -Math.PI / 2 + TAU * out((q - 1.6) / .7)); g.stroke(); }
    for (const [x, y] of [[332, 528], [709, 528], [399, 556], [646, 556], [399, 821], [646, 821]]) glow(g, x, y, 32, open > .5 ? '110,240,205' : '90,190,255', .16 + .1 * Math.sin(t * 1.5 + x) + open * .6); g.restore();
    g.globalCompositeOperation = isDay() ? 'source-over' : 'lighter'; if (wave > 0 && wave < 1) for (let i = 0; i < 3; i++) { const w = clamp(wave * 1.5 - i * .22), a = Math.sin(clamp(w) * Math.PI); if (a > 0) { g.lineWidth = 7; g.strokeStyle = `rgba(${isDay() ? '40,120,200' : '130,215,255'},${a * .8})`; g.beginPath(); g.arc(...C, 330 - w * 170, -.5, .5); g.stroke(); g.beginPath(); g.arc(...C, 330 - w * 170, Math.PI - .5, Math.PI + .5); g.stroke(); } }
    return open * .8;
  });
}

/* Tàu lượn: cánh vỗ quanh gốc cánh, chong chóng quay, gió lướt qua; gọi thì tăng tốc lao lên */
async function makeGlider(canvas) {
  const [far, near, body] = await load(['glider-far', 'glider-near', 'glider-body']); let beat = 0, spin = 0, gust = Array.from({ length: 9 }, (_, i) => ({ k: i / 9, y: (i * 37 % 100) / 100, l: .5 + (i * 53 % 50) / 100 }));
  // vỗ cánh là phép trượt: điểm càng xa gốc càng dời nhiều, gốc đứng yên
  const wing = (g, img, root, tip, dx, dy) => { const ux = tip[0] - root[0], uy = tip[1] - root[1], L = ux * ux + uy * uy, a = dx * ux / L, b = dy * ux / L, c = dx * uy / L, d = dy * uy / L; g.save(); g.transform(1 + a, b, c, 1 + d, -(a * root[0] + c * root[1]), -(b * root[0] + d * root[1])); g.drawImage(img, 0, 0, 1024, 1024); g.restore(); };
  return stageFor(canvas, 'rgb(80,150,225)', (g, t, dt, q, lean) => {
    const run = q < 5.4, power = run ? span(q, .1, .9, 3.4, 5.2) : 0; beat += dt * (2.1 + power * 7.5); spin += dt * (9 + power * 26);
    const flap = Math.sin(beat), soft = Math.sin(beat - .5), day = isDay(), dx = -power * 46 + Math.sin(t * .7) * 6, dy = 88 + Math.sin(t * 1.1) * 10 - flap * 7 - power * 42;
    // vệt gió
    g.lineCap = 'round'; for (const w of gust) { w.k += dt * (.22 + power * 1.5) * (.6 + w.l); if (w.k > 1) { w.k = 0; w.y = Math.random(); } const x = 90 + w.k * 860, y = 250 + w.y * 520 + w.k * 90, len = (60 + power * 170) * w.l, a = Math.sin(w.k * Math.PI) * (.16 + power * .4), gr = g.createLinearGradient(x - len, y - len * .1, x, y); gr.addColorStop(0, 'rgba(120,190,240,0)'); gr.addColorStop(1, `rgba(${day ? '60,120,180' : '175,220,255'},${a})`); g.strokeStyle = gr; g.lineWidth = 3; g.beginPath(); g.moveTo(x - len, y - len * .1); g.lineTo(x, y); g.stroke(); }
    g.save(); g.translate(dx, dy); g.translate(430, 480); g.rotate(-power * .1 + Math.sin(t * .8) * .02 + lean * .03); g.translate(-430, -480);
    wing(g, far, [420, 392], [150, 200], flap * -10, 34 + flap * -58); g.drawImage(body, 0, 0, 1024, 1024); wing(g, near, [478, 508], [868, 780], soft * 14, -20 + soft * 70);
    // chong chóng: ba cánh nhoè thành đĩa mờ quanh chóp mũi
    g.save(); g.translate(334, 490); g.rotate(-.25); g.scale(.72, 1); for (let i = 0; i < 3; i++) { const a = spin + i * TAU / 3, sweep = .55 + power * .9; for (let k = 0; k < 7; k++) { g.fillStyle = `rgba(${day ? '92,66,34' : '214,176,112'},${.12})`; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 118, a + k * sweep / 7, a + (k + 1.6) * sweep / 7); g.fill(); } g.strokeStyle = `rgba(255,226,170,${.34 - power * .2})`; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 117, a, a + sweep); g.stroke(); } g.restore();
    g.globalCompositeOperation = day ? 'source-over' : 'lighter'; for (const [x, y] of [[567, 464], [770, 521]]) glow(g, x, y, 40, '90,195,255', .25 + .14 * Math.sin(t * 1.7 + x) + power * .5); g.restore();
    return power * .7;
  });
}

export const RELICS = { ...MAKE, seal: makeSeal, flourish: makeFlourish, mirror: makeMirror, orb: makeOrb, letter: makeLetter, lock: makeLock, book: MAKE.planner, glider: makeGlider };
