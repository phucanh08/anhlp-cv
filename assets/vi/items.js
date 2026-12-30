import { makeFlask } from './flask.js';
/* Các món đồ: tranh vẽ tách lớp, bộ phận chuyển động theo đúng cơ chế. Toạ độ theo khung 1024.
   Mỗi hàm trả về { draw(ms, active), call(), lean(v) } giống flask.js. */
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, out = k => 1 - (1 - clamp(k)) ** 3;
const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export const load = names => Promise.all(names.map(n => picture(new URL(`img/${n}.webp`, import.meta.url).href)));
export const isDay = () => document.documentElement.dataset.theme === 'light';
export const glow = (g, x, y, r, c, a, sy = 1) => { g.save(); g.translate(x, y); g.scale(1, sy); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(.4, `rgba(${c},${a * .35})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
export const spark = (g, x, y, r, a) => { glow(g, x, y, r, '90,190,255', a * .8); glow(g, x, y, r * .3, '240,252,255', a); };

// Khung chung: đồng hồ, trạng thái gọi, quầng sáng
export const stageFor = (canvas, tone, paint) => {
  const g = canvas.getContext('2d'); let last = 0, start = -99, lean = 0, first = true;
  const S = { canvas, g, get lean() { return lean; } };
  return {
    draw(ms, active) {
      const t = ms / 1000, dt = first ? 0 : clamp(t - last, 0, .05); last = t; first = false;
      g.setTransform(canvas.width / 1024, 0, 0, canvas.height / 1024, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, 1024, 1024);
      const p = paint(g, t, dt, t - start, lean, active) ?? 0;
      canvas.parentElement.style.setProperty('--tone', tone); canvas.parentElement.style.setProperty('--glow', (.22 + p * .7).toFixed(2));
    },
    call() { start = last; }, lean(v) { lean = v; },
  };
};

/* Cán cân: nhận định đỏ nằm bên trái, ba viên bằng chứng rơi xuống bên phải; đòn cân và hai đĩa có quán tính */
export async function makeScale(canvas) {
  const [column, beam, panl, panr, gem, red] = await load(['scale-column', 'scale-beam', 'scale-panl', 'scale-panr', 'gem', 'gem-red']);
  const P = [507, 213], HL = [217, 262], HR = [800, 262]; let a = .06, va = 0, sl = 0, vl = 0, sr = 0, vr = 0;
  const DROPS = [[-46, 1.0, 92], [44, 1.9, 92], [0, 2.8, 104]];
  return stageFor(canvas, 'rgb(70,150,230)', (g, t, dt, q, lean) => {
    const run = q < 8, landed = run ? DROPS.filter(d => q > d[1] + .38).length : 3;
    const target = run && q < .7 ? -.125 : [-.125, -.055, .02, .105][landed] + Math.sin(t * .9) * .006 + lean * .012;
    for (let i = 0; i < 2; i++) { const h = dt / 2, acc = (target - a) * 30 - va * 3.1; va += acc * h; a += va * h; vl += (-acc * 2.4 - sl * 34 - vl * 2.2) * h; sl += vl * h; vr += (-acc * 2.4 - sr * 34 - vr * 2.2) * h; sr += vr * h; }
    const rot = ([x, y]) => { const dx = x - P[0], dy = y - P[1], c = Math.cos(a), s = Math.sin(a); return [P[0] + dx * c - dy * s, P[1] + dx * s + dy * c]; };
    const hang = (img, H, swing, inside) => {
      const h = rot(H); g.save(); g.translate(h[0], h[1]); g.rotate(clamp(swing, -.16, .16)); g.translate(-H[0], -H[1]); g.drawImage(img, 0, 0, 1024, 1024);
      if (inside) { inside(H[0]); g.save(); g.beginPath(); g.moveTo(H[0] - 185, 618); g.bezierCurveTo(H[0] - 120, 646, H[0] + 120, 646, H[0] + 185, 618); g.lineTo(H[0] + 185, 760); g.lineTo(H[0] - 185, 760); g.clip(); g.drawImage(img, 0, 0, 1024, 1024); g.restore(); }
      g.restore();
    };
    const stone = (img, x, y, h, r) => { const w = h * img.width / img.height; g.save(); g.translate(x, y); g.rotate(r); g.drawImage(img, -w / 2, -h, w, h); g.restore(); };
    let flash = 0;
    g.save(); g.translate(...P); g.rotate(a); g.translate(-P[0], -P[1]); g.drawImage(beam, 0, 0, 1024, 1024); g.restore();
    hang(panl, HL, sl, x => { glow(g, x, 590, 120, '255,70,60', .2 + .05 * Math.sin(t * 2), .6); stone(red, x, 642, 128, .1); });
    hang(panr, HR, sr, x => {
      DROPS.forEach(([dx, at, h], i) => {
        const k = run ? (q - at) / .38 : 1; if (k <= 0) return; const y = 640 - (i === 2 ? 26 : 0) - (1 - Math.min(1, k) ** 2) * 330, hit = run ? clamp(1 - (q - at - .38) / .5) * (k > 1 ? 1 : 0) : 0; flash = Math.max(flash, hit);
        if (k < 1) glow(g, x + dx, y - 40, 90, '80,180,255', .5);
        g.globalAlpha = clamp(k * 5); stone(gem, x + dx, y, h, dx / 260); g.globalAlpha = 1;
        if (hit) { g.globalCompositeOperation = 'lighter'; glow(g, x + dx, 630, 150 * (1.3 - hit * .5), '90,190,255', hit * .7, .45); g.globalCompositeOperation = 'source-over'; }
      });
      if (landed === 3) glow(g, x, 580, 150, '70,170,255', .22 + .06 * Math.sin(t * 1.7), .7);
    });
    g.drawImage(column, 0, 0, 1024, 1024);
    const won = run && q > 3.4 ? clamp(1 - Math.abs(q - 4) / .9) : 0; g.globalCompositeOperation = 'lighter'; glow(g, P[0], P[1], 110, '80,180,255', .12 + won * .8 + flash * .25);
    return Math.max(won, flash * .5);
  });
}

/* Kính lúp: trong kính là bản đồ luồng xử lý trôi ngược chiều kính; tia quét tìm ra nút lỗi màu đỏ */
export async function makeLens(canvas) {
  const [frame, glare] = await load(['lens-frame', 'lens-glare']);
  const C = [650, 353], R = 212;
  const N = [[-150, -70], [-60, -120], [40, -80], [130, -120], [-110, 40], [-10, 10], [95, 25], [175, -20], [-60, 130], [45, 120], [140, 110], [-190, 60], [200, 90], [-20, -190], [10, 200]];
  const E = [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [2, 5], [5, 6], [6, 7], [3, 7], [4, 8], [8, 9], [5, 9], [6, 10], [9, 10], [11, 4], [10, 12], [1, 13], [9, 14]], ROUTE = [0, 4, 5, 6, 10], BUG = 10;
  return stageFor(canvas, 'rgb(60,140,230)', (g, t, dt, q, lean) => {
    const run = q < 7, scan = run ? clamp((q - .2) / 1.8) : (t * .11) % 1, found = run ? ease((q - 2.9) / .5) * (1 - ease((q - 6) / 1)) : .35, trail = run ? clamp((q - 1.5) / 1.6) : 1;
    const ox = -lean * 26 + Math.sin(t * .37) * 12, oy = Math.cos(t * .31) * 10, zoom = 1 + (run ? .22 * ease((q - 2.3) / .8) * (1 - ease((q - 6) / 1)) : 0);
    g.save(); g.beginPath(); g.arc(...C, R, 0, TAU); g.clip();
    const bg = g.createRadialGradient(C[0] - 30, C[1] - 40, 10, ...C, R); bg.addColorStop(0, '#15457c'); bg.addColorStop(.55, '#0b2550'); bg.addColorStop(1, '#040b1e'); g.fillStyle = bg; g.fillRect(C[0] - R, C[1] - R, R * 2, R * 2);
    g.save(); g.translate(...C); g.scale(zoom, zoom); g.translate(ox - (zoom - 1) * 300, oy - (zoom - 1) * 240);
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    g.strokeStyle = 'rgba(70,140,220,.13)'; g.lineWidth = 2; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 48, -300); g.lineTo(i * 48, 300); g.moveTo(-300, i * 48); g.lineTo(300, i * 48); g.stroke(); }
    for (const [i, j] of E) { g.strokeStyle = 'rgba(90,175,245,.42)'; g.lineWidth = 4; g.beginPath(); g.moveTo(...N[i]); g.lineTo(...N[j]); g.stroke(); }
    // đường lần theo luồng
    let left = trail * (ROUTE.length - 1); for (let i = 0; i < ROUTE.length - 1 && left > 0; i++, left--) { const A = N[ROUTE[i]], B = N[ROUTE[i + 1]], k = Math.min(1, left), e = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; for (const [w, a] of [[20, .13], [9, .45], [4, 1]]) { g.lineWidth = w; g.strokeStyle = `rgba(150,230,255,${a})`; g.beginPath(); g.moveTo(...A); g.lineTo(...e); g.stroke(); } if (k < 1) spark(g, ...e, 46, 1); }
    N.forEach(([x, y], i) => { const hot = i === BUG ? found : 0, c = hot > .05 ? '255,92,72' : '120,205,255'; glow(g, x, y, 34 + hot * 60, c, .5 + hot * .5); g.fillStyle = `rgba(${hot > .05 ? '255,190,170' : '215,242,255'},.95)`; g.beginPath(); g.moveTo(x, y - 12 - hot * 8); g.lineTo(x + 12 + hot * 8, y); g.lineTo(x, y + 12 + hot * 8); g.lineTo(x - 12 - hot * 8, y); g.fill(); });
    if (found > .4) for (let i = 0; i < 2; i++) { const k = (t * .8 + i / 2) % 1; g.lineWidth = 5 * (1 - k); g.strokeStyle = `rgba(255,120,95,${(1 - k) * found})`; g.beginPath(); g.arc(...N[BUG], 24 + k * 74, 0, TAU); g.stroke(); }
    g.restore();
    // tia quét
    g.globalCompositeOperation = 'lighter'; if (scan > 0 && scan < 1) { const x = C[0] - R + scan * R * 2, sg = g.createLinearGradient(x - 120, 0, x + 8, 0), o = run ? .5 : .16; sg.addColorStop(0, 'rgba(80,190,255,0)'); sg.addColorStop(.94, `rgba(110,215,255,${o})`); sg.addColorStop(1, 'rgba(110,215,255,0)'); g.fillStyle = sg; g.fillRect(x - 120, C[1] - R, 130, R * 2); }
    // kính dày: rìa tối, vệt sáng đứng yên theo nguồn sáng
    g.globalCompositeOperation = 'source-over'; const ed = g.createRadialGradient(...C, R * .66, ...C, R); ed.addColorStop(0, 'rgba(2,6,18,0)'); ed.addColorStop(.85, 'rgba(2,6,18,.5)'); ed.addColorStop(1, 'rgba(2,6,18,.85)'); g.fillStyle = ed; g.fillRect(C[0] - R, C[1] - R, R * 2, R * 2);
    g.restore(); g.save(); g.translate(lean * 7, 0); g.drawImage(glare, 0, 0, 1024, 1024); g.restore(); g.drawImage(frame, 0, 0, 1024, 1024);
    return run ? found * .8 : 0;
  });
}

/* Sách: ba tờ giấy cong lật từ phải sang trái, rồi bản kế hoạch dựng lên bằng ánh sáng phía trên gáy */
export async function makeBook(canvas) {
  const [book] = await load(['book-body']);
  const H0 = [529, 424], H1 = [527, 584], RT = [803, 242], RB = [742, 352], LT = [318, 238], LB = [214, 296];
  const NODES = [[528, 330, 40], [390, 210, 30], [528, 200, 30], [666, 210, 30], [330, 92, 24], [450, 92, 24], [606, 92, 24], [726, 92, 24]], LINKS = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [3, 6], [3, 7]];
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], arc = (a, m, b, k) => lerp(lerp(a, m, k), lerp(m, b, k), k);
  return stageFor(canvas, 'rgb(70,150,235)', (g, t, dt, q, lean) => {
    const run = q < 9, plan = run ? clamp((q - 2) / 2.2) * (1 - ease((q - 8) / 1)) : 0, calm = .5 + .5 * Math.sin(t * .8);
    g.drawImage(book, 0, 0, 1024, 1024);
    // gió khẽ lật mép một tờ khi chờ
    const leaves = run ? [q / 1.15, (q - .5) / 1.15, (q - 1) / 1.15] : [.045 * Math.max(0, Math.sin(t * .7)) ** 3 + lean * .02 + .02];
    leaves.map((k, i) => [clamp(k), i]).filter(([k]) => k > 0 && k < 1).sort((a, b) => b[0] - a[0]).forEach(([raw, i]) => {
      const k = ease(raw), T = arc(RT, [560, 20], LT, k), B = arc(RB, [540, 170], LB, k), lag = Math.sin(raw * Math.PI) * .34, N = 18;
      const at = (h, o, s) => { const p = lerp(h, o, s), dx = o[0] - h[0], dy = o[1] - h[1], b = Math.sin(s * Math.PI) * lag * (1 - s * .35); return [p[0] - dy * b * .55, p[1] + dx * b * .55 - Math.sin(s * Math.PI) * 14]; };
      for (let j = 0; j < N; j++) {
        const s0 = j / N, s1 = (j + 1.15) / N, a = at(H0, T, s0), b = at(H0, T, Math.min(1, s1)), c = at(H1, B, Math.min(1, s1)), d = at(H1, B, s0);
        const slope = Math.atan2(b[1] - a[1], b[0] - a[0]), lit = clamp(.62 + .38 * Math.cos(slope + 2.2)), front = k < .5, v = (front ? .86 : 1) * (.52 + .48 * lit) * (.72 + .28 * Math.min(1, s0 * 5)) * (1 - .12 * s0);
        const lg = g.createLinearGradient(...a, ...d); lg.addColorStop(0, `rgb(${246 * v | 0},${230 * v | 0},${196 * v | 0})`); lg.addColorStop(1, `rgb(${222 * v | 0},${196 * v | 0},${152 * v | 0})`);
        g.fillStyle = lg; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.fill();
      }
      g.lineWidth = 3; g.strokeStyle = 'rgba(120,84,44,.75)'; g.beginPath(); for (let j = 0; j <= N; j++) g.lineTo(...at(H0, T, j / N)); g.lineTo(...at(H1, B, 1)); g.stroke();
    });
    // ánh sáng từ lòng sách
    const day = isDay(); g.globalCompositeOperation = day ? 'source-over' : 'lighter'; const lift = .1 + .05 * calm + plan * .5;
    glow(g, 528, 440, 250, '70,170,255', lift * (day ? .6 : .8), .62); glow(g, 528, 500, 90, '190,235,255', lift, 1.3);
    for (let i = 0; i < 9; i++) { const k = (t * (.09 + i % 3 * .025) + i * .37) % 1, x = 528 + Math.sin(i * 4.1 + k * 4) * (30 + k * 130), y = 520 - k * 400; spark(g, x, y, (9 + i % 3 * 5) * (1 + plan), Math.sin(k * Math.PI) * (.45 + plan * .5)); }
    if (plan > 0) {
      const p = i => clamp(plan * 3.4 - (i === 0 ? 0 : i < 4 ? .8 : 1.7)), ink = day ? '20,96,190' : '130,215,255', hi = day ? '12,70,160' : '225,248,255', bob = i => Math.sin(t * 1.4 + i) * 4, pos = i => [NODES[i][0] + lean * (NODES[i][1] - 330) * -.06, NODES[i][1] + bob(i)];
      if (day) glow(g, 528, 210, 300, '235,246,255', .75 * Math.min(1, plan * 2), .8);
      g.lineCap = 'round'; for (const [a, b] of LINKS) { const k = ease(p(b) * 1.6); if (k <= 0) continue; const A = pos(a), B = pos(b), my = (A[1] + B[1]) / 2; for (const [w, o] of [[13, .15], [4.5, .95]]) { g.lineWidth = w; g.strokeStyle = `rgba(${ink},${o})`; g.setLineDash([420 * k, 999]); g.beginPath(); g.moveTo(...A); g.lineTo(A[0], my); g.lineTo(B[0], my); g.lineTo(...B); g.stroke(); } g.setLineDash([]); }
      NODES.forEach(([, , r], i) => { const k = out((p(i) - (i ? .55 : 0)) * 2.4); if (k <= 0) return; const [x, y] = pos(i), s = r * (1.5 - .5 * k); glow(g, x, y, r * 2.3, '80,180,255', .5 * k); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(${day ? '236,246,255' : '10,40,86'},${.92 * k})`; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 1.35, y); g.lineTo(x, y + s); g.lineTo(x - s * 1.35, y); g.closePath(); g.fill(); g.lineWidth = 5; g.strokeStyle = `rgba(${hi},${k})`; g.stroke(); if (i > 3 && p(i) > .98) { g.lineWidth = 6; g.strokeStyle = `rgba(${day ? '10,120,100' : '130,255,214'},1)`; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x - 2, y + 8); g.lineTo(x + 12, y - 9); g.stroke(); } g.globalCompositeOperation = day ? 'source-over' : 'lighter'; });
    }
    return plan;
  });
}

/* Cờ lê: hàm trượt kẹp đai ốc, năng lượng nạp dọc rãnh, siết ba nấc quanh đai ốc */
export async function makeWrench(canvas) {
  const [body, jaw] = await load(['wrench-body', 'wrench-jaw']); const C = [752, 206], A = [292, 772], B = [590, 418]; let sparks = [];
  const nut = (g, turn, hot) => {
    g.save(); g.translate(...C); g.rotate(turn + .12); const R = 62, pt = (i, r) => [Math.cos(i * TAU / 6) * r, Math.sin(i * TAU / 6) * r];
    for (let i = 0; i < 6; i++) { const m = (i + .5) * TAU / 6 + turn + .12, l = clamp(.5 - .5 * Math.sin(m + .75)); g.fillStyle = `rgb(${70 + 165 * l | 0},${44 + 120 * l | 0},${22 + 66 * l | 0})`; g.beginPath(); g.moveTo(...pt(i, R)); g.lineTo(...pt(i + 1, R)); g.lineTo(...pt(i + 1, R * .74)); g.lineTo(...pt(i, R * .74)); g.fill(); }
    const f = g.createLinearGradient(-40, -40, 40, 40); f.addColorStop(0, '#c99d5a'); f.addColorStop(1, '#5b3c1e'); g.fillStyle = f; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(...pt(i, R * .75)); g.fill();
    g.lineWidth = 3; g.strokeStyle = 'rgba(20,12,8,.85)'; g.beginPath(); for (let i = 0; i < 7; i++) g.lineTo(...pt(i, R)); g.stroke();
    g.fillStyle = '#0c1426'; g.beginPath(); g.arc(0, 0, R * .4, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, R * .8, '80,185,255', .35 + hot * .65); g.restore();
  };
  return stageFor(canvas, 'rgb(70,150,235)', (g, t, dt, q, lean) => {
    const run = q < 7.4, STEP = 1.25, u = q - 1.1, n = run ? Math.floor(clamp(u / STEP, 0, 2.999)) : 0, k = run && u > 0 && u < STEP * 3 ? (u / STEP) % 1 : 0, back = run ? 1 - ease((q - 6.6) / .7) : 0;
    const grip = run ? ease(q / .55) * back : .12 + .1 * Math.sin(t * .8), pull = k < .42 ? ease(k / .42) : 1 - ease((k - .5) / .5), sw = run && u > 0 && u < STEP * 3 ? pull * .34 : 0, turn = run && u > 0 ? Math.min(3, n + (k < .42 ? ease(k / .42) : 1)) * .34 : 0;
    const charge = run ? clamp((q - .3) / 4.2) * back : 0, hit = run && k > .38 && k < .62 && u < STEP * 3 ? 1 - Math.abs(k - .44) / .18 : 0;
    if (run && k >= .42 && k < .45 && sparks.length < 40) for (let i = 0; i < 7; i++) sparks.push({ x: C[0], y: C[1], vx: (Math.random() - .5) * 760, vy: -Math.random() * 520 - 60, l: 1 });
    g.translate(C[0] * .1 + 32, C[1] * .1); g.scale(.9, .9); // chừa chỗ cho cán quét khi siết
    g.save(); g.translate(...C); g.rotate(sw + lean * .015); g.translate(-C[0], -C[1]);
    const s = (1 - grip) * 0 - grip * 34; g.drawImage(jaw, s * .8, s * .6, 1024, 1024);
    nut(g, turn - sw, Math.max(hit, charge * .5)); g.drawImage(body, 0, 0, 1024, 1024);
    // rãnh năng lượng
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const P = f => [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f], idle = (t * .22) % 1.5;
    if (charge > 0) { const e = P(charge); for (const [w, o] of [[58, .1], [30, .2], [12, .55], [4, 1]]) { g.lineWidth = w; g.strokeStyle = `rgba(${w < 5 ? '235,250,255' : '70,175,255'},${o * (.85 + .15 * Math.sin(t * 17))})`; g.beginPath(); g.moveTo(...A); g.lineTo(...e); g.stroke(); } spark(g, ...e, 70, .9); for (let i = 0; i < 7; i++) { const f = i / 7 + .07; if (f < charge) { const [x, y] = P(f), w = 13 + 4 * Math.sin(t * 5 + i); g.lineWidth = 4; g.strokeStyle = 'rgba(190,238,255,.85)'; g.beginPath(); g.moveTo(x - w, y - w * .84); g.lineTo(x + w * .2, y + w * .1); g.lineTo(x - w * .1, y - w * .35); g.lineTo(x + w, y + w * .84); g.stroke(); } } }
    else if (idle < 1) { const [x, y] = P(idle); spark(g, x, y, 62, .55 * Math.sin(idle * Math.PI)); }
    [[547, 266], [586, 278], [661, 296], [695, 336]].forEach(([x, y], i) => glow(g, x, y, 42, '90,195,255', .16 + .1 * Math.sin(t * 1.6 - i) + (charge > .3 + i * .18 ? .7 : 0)));
    g.restore(); g.globalCompositeOperation = isDay() ? 'source-over' : 'lighter';
    if (hit) glow(g, ...C, 210, '120,205,255', hit * .75);
    sparks = sparks.filter(p => (p.l -= dt * 2.2) > 0); for (const p of sparks) { p.vy += 1500 * dt; const x = p.x, y = p.y; p.x += p.vx * dt; p.y += p.vy * dt; g.lineWidth = 6 * p.l; g.strokeStyle = `rgba(255,${190 + 50 * p.l | 0},${110 + 90 * p.l | 0},${p.l})`; g.beginPath(); g.moveTo(x - p.vx * .012, y - p.vy * .012); g.lineTo(p.x, p.y); g.stroke(); }
    return Math.max(hit, charge * .35);
  });
}

/* Bút lông: ngòi chạy theo nét chữ, lông vũ cong trễ theo tay; mực sáng rồi nguội dần */
export function feather(g, img, goal, size, tilt, bend, tip = [193, 981], top = [951, 38]) {
  const ang = Math.atan2(top[1] - tip[1], top[0] - tip[0]), len = Math.hypot(top[0] - tip[0], top[1] - tip[1]) + 60, M = 22, from = -70;
  g.save(); g.translate(...goal); g.scale(size, size); g.rotate(ang + tilt);
  for (let i = 0; i < M; i++) {
    const x0 = from + (len - from) * i / M, x1 = from + (len - from) * (i + 1) / M, f = x => { const s = clamp((x - len * .34) / (len * .66)); return bend * s * s * 210; }, y0 = f(x0), sh = (f(x1) - y0) / (x1 - x0);
    g.save(); g.transform(1, sh, 0, 1, 0, y0 - sh * x0); g.beginPath(); g.rect(x0 - .7, -420, x1 - x0 + 1.4, 840); g.clip(); g.rotate(-ang); g.drawImage(img, -tip[0], -tip[1], 1024, 1024); g.restore();
  }
  g.restore();
}
export async function makeQuill(canvas, tip = [193, 981], top = [951, 38]) {
  const [quill] = await load(['quill']);  let bend = 0, vb = 0, px = null;
  const script = s => { const a = s * 46; return [96 + s * 520 + Math.sin(a) * 17, 905 + Math.sin(a * .5 + .6) * 9 - Math.cos(a) * (17 + 13 * Math.max(0, Math.sin(a * .27 + 1)))]; };
  return stageFor(canvas, 'rgb(80,150,230)', (g, t, dt, q, lean) => {
    const run = q < 7, w = run ? clamp((q - .3) / 3.6) : 0, writing = run && w > 0 && w < 1, home = [214, 905 + Math.sin(t * 1.1) * 7], fade = run ? 1 - ease((q - 5.4) / 1.5) : 0;
    const goal = !run ? home : q < .3 ? [home[0] + (script(0)[0] - home[0]) * ease(q / .3), home[1] + (script(0)[1] - home[1]) * ease(q / .3)] : w < 1 ? script(w) : [script(1)[0] + (home[0] - script(1)[0]) * ease((q - 4.2) / 1.1), script(1)[1] - 60 * Math.sin(clamp((q - 3.9) / 1.4) * Math.PI) + (home[1] - script(1)[1]) * ease((q - 4.2) / 1.1)];
    const up = run ? ease(q / .5) * (1 - ease((q - 4.2) / 1.1)) : 0, size = .86 - .13 * up; // lúc viết bút dựng đứng hơn
    const vx = px === null || !dt ? 0 : clamp((goal[0] - px) / dt, -900, 900); px = goal[0];
    vb += (-bend * 58 - vb * 6.5 - vx * .055 + Math.sin(t * 1.3) * 1.3 + lean * 3) * dt; bend = clamp(bend + vb * dt, -.55, .55);
    const day = isDay(); g.lineCap = 'round'; g.lineJoin = 'round';
    if (run && fade > 0) { // nét chữ: đầu nét còn nóng, phần cũ nguội thành mực
      const N = 150, m = Math.floor(N * w); for (const pass of [0, 1, 2]) { g.globalCompositeOperation = day && pass ? 'source-over' : day ? 'source-over' : 'lighter'; for (let i = 0; i < m; i++) { const a = script(i / N), b = script((i + 1) / N), heat = writing ? clamp(1 - (m - i) / 46) : clamp(1 - (q - 3.9) * 1.2), th = 4.5 + 3.5 * Math.abs(Math.sin(i * .31)); const col = day ? `${20 + 60 * heat | 0},${78 + 110 * heat | 0},${170 + 80 * heat | 0}` : `${90 + 150 * heat | 0},${165 + 85 * heat | 0},255`; g.lineWidth = [th * 4.2, th * 2, th][pass]; g.strokeStyle = `rgba(${col},${[.08 + heat * .16, .2 + heat * .2, 1][pass] * fade})`; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } }
    }
    // lông vũ: chia dải dọc trục, dải càng xa ngòi lệch càng nhiều
    g.globalCompositeOperation = 'source-over'; feather(g, quill, goal, size, - .3 * up + Math.sin(t * .9) * .012 - (writing ? .05 * Math.sin(w * 46) : 0), bend, tip, top);
    g.globalCompositeOperation = day ? 'source-over' : 'lighter';
    spark(g, goal[0], goal[1], writing ? 95 + 15 * Math.sin(t * 22) : 46, writing ? .95 : .3 + .12 * Math.sin(t * 1.8));
    return writing ? .7 : 0;
  });
}

export async function makePotion(canvas) {
  const [glass, front, stopper] = await load(['flask-glass', 'flask-front', 'flask-stopper']);
  return makeFlask(canvas, { glass, front, stopper, geo: { cx: 503, cy: 650, rx: 262, ry: 245, level: 612, lip: 38, bottom: 872, neck: 405 } });
}
export const MAKE = { planner: makeBook, explorer: makeLens, implementer: makeWrench, 'test-writer': makePotion, verifier: makeScale, 'doc-writer': makeQuill };
export const LENGTH = { planner: 8.6, explorer: 6.6, implementer: 6.8, 'test-writer': 6.6, verifier: 6, 'doc-writer': 6.4 };
