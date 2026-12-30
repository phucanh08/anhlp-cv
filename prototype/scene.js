/* Tranh đầu bài: ảnh đứng yên, sư tử lửa và rắn băng vờn nhau quanh bàn làm việc. Một vòng 16 giây.
   Toạ độ theo khung 1344 x 768 */
import { makeSpirits, BOX } from './spirits.js';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const bump = (q, a, b, c, d) => smooth(a, b, q) * (1 - smooth(c, d, q)); // lên từ a tới b, giữ, xuống từ c tới d
const LOOP = 16, FIRE = '255,140,50', ICE = '120,205,255', CANDLES = [[573, 468], [697, 446]];
// Đường bay của đầu rắn: lượn bên phải, tới chạm mũi, vòng qua lưng, chui xuống bụng, vụt đi
const PATH = [[0, 716, 128], [1, 768, 118], [2, 798, 168], [3, 762, 222], [4, 706, 214], [4.9, 672, 164], [5.6, 652, 138], [6.7, 648, 134], [7.4, 622, 88], [8.1, 552, 54], [8.9, 466, 74], [9.7, 418, 148], [10.5, 462, 226], [11.3, 548, 262], [11.9, 640, 248], [12.4, 742, 206], [13, 800, 140], [13.8, 766, 84], [14.8, 700, 92], [15.4, 694, 112]];
const wrap = q => ((q % LOOP) + LOOP) % LOOP;
const fly = q => {
  q = wrap(q); const n = PATH.length; let i = 0; while (i < n - 1 && PATH[i + 1][0] <= q) i++;
  const at = k => { const p = PATH[((k % n) + n) % n]; return [p[0] + Math.floor(k / n) * LOOP, p[1], p[2]]; }, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], h = c[0] - b[0], u = (q - b[0]) / h;
  return [1, 2].map(k => { const m = (c[k] - a[k]) / (c[0] - a[0]) * h, w = (d[k] - b[k]) / (d[0] - b[0]) * h; return (2 * u ** 3 - 3 * u * u + 1) * b[k] + (u ** 3 - 2 * u * u + u) * m + (-2 * u ** 3 + 3 * u * u) * c[k] + (u ** 3 - u * u) * w; });
};
const LEN = 215, N = 60;
const body = (q, t) => {
  const raw = []; let [x, y] = fly(q), s = 0; raw.push([x, y, 0, q]);
  for (let k = q - .02; s < LEN && raw.length < 400; k -= .02) { const [a, b] = fly(k), d = Math.hypot(a - x, b - y); if (d < .15) continue; s += d; raw.push([a, b, s, k]); x = a; y = b; }
  const P = []; let j = 0; for (let i = 0; i <= N; i++) { const want = i / N * Math.min(LEN, s); while (j < raw.length - 2 && raw[j + 1][2] < want) j++; const a = raw[j], b = raw[j + 1], k = clamp((want - a[2]) / (b[2] - a[2] || 1)); P.push({ x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, q: a[3] }); }
  P.reverse(); const dir = () => P.forEach((p, i) => { const a = P[Math.max(0, i - 2)], b = P[Math.min(N, i + 2)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; p.dx = (b.x - a.x) / l; p.dy = (b.y - a.y) / l; });
  dir(); // sóng bơi chạy từ đầu về đuôi
  const moved = P.map((p, i) => { const s = 1 - i / N, w = Math.sin(s * 9.5 - t * 4.4) * 8.5 * smooth(0, .4, s); return [p.x + p.dy * w, p.y - p.dx * w]; }); moved.forEach((m, i) => { P[i].x = m[0]; P[i].y = m[1]; }); dir();
  P.forEach(p => { const k = wrap(p.q); p.roll = clamp(-p.dx * 3.2 + (Math.abs(p.dx) < .02 ? .1 : 0), -1, 1); p.behind = k > 7.1 && k < 9.95; });
  return P;
};

export async function scene(art, calm) {
  const canvas = art.querySelector('canvas'), g = canvas.getContext('2d'), draw3d = await makeSpirits(); if (!draw3d) return;
  const bloom = document.createElement('canvas'), bg = bloom.getContext('2d'); bloom.width = 70; bloom.height = 43;
  let W = 0, on = false, raf = 0, last = 0, clock = 0, bits = [];
  const glow = (x, y, r, c, a, sy = 1) => { if (a <= .003) return; g.save(); g.translate(x, y); g.scale(1, sy); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(.35, `rgba(${c},${a * .38})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };

  const lionPose = (q, t, head) => {
    const lean = bump(q, 4.6, 5.8, 6.6, 7.3), crouch = bump(q, 10, 10.6, 10.9, 11.15), swipe = bump(q, 10.95, 11.15, 11.3, 11.9), hop = bump(q, 11.05, 11.4, 11.6, 12.5), shake = bump(q, 13.2, 13.5, 14, 14.6);
    const L = { size: .285, x: 548 + Math.sin(t * .55) * 6 + lean * 16 + hop * 12, y: 160 + Math.sin(t * 1.3) * 5 + crouch * 9 - hop * 13, tilt: Math.sin(t * .8) * .035 - .05 + lean * .07 + crouch * .1 - hop * .16, tail: Math.sin(t * 1.1) * .16 - lean * .22 + hop * .3, gait: 1 - lean * .7, heat: lean * .4 + swipe * .8 + shake * .4 };
    // mắt dõi theo rắn: cổ ngẩng khi nó ở trên, cúi khi nó ở dưới
    const dx = Math.max(60, Math.abs(head[0] - L.x)), look = clamp(Math.atan2(head[1] - (L.y - 45), dx), -.55, .75); L.look = look;
    const w = 2.6, step = [0, .55, 3.6, 1.9].map(k => Math.sin(t * w + k));
    L.legs = step.map((s, k) => [s * .2 * L.gait + (k < 2 ? -.12 : .12), (k < 2 ? Math.max(0, step[k]) * .3 : -Math.max(0, -step[k]) * .2) * L.gait]);
    // hai chân trước nhấc gần như cùng nhịp: chồm khều rắn, hoặc co lên khi chạm mũi
    [1, .8].forEach((f, k) => { L.legs[1 - k][0] -= (swipe * .78 + lean * .22 + hop * .12 - crouch * .22) * f; L.legs[1 - k][1] += (lean * .4 + crouch * .35 + swipe * .12) * f; }); L.legs[2][0] += hop * .35; L.legs[3][0] += hop * .3;
    L.shake = shake * Math.sin(t * 17) * .09; return L;
  };
  let look = 0;
  const draw = (t, dt, q) => {
    const s = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)); if (!s) return;
    if (W !== s) { W = canvas.width = s; canvas.height = Math.round(s * 768 / 1344); }
    q = wrap(q); const day = document.documentElement.dataset.theme === 'light', add = day ? 'source-over' : 'lighter', P = body(q, t), e = P[N], L = lionPose(q, t, [e.x, e.y]);
    look += (L.look - look) * (dt ? 1 - Math.exp(-dt * 6) : 1); L.neck = look * .3 + L.shake * .5; L.head = look * .42 + L.shake + Math.sin(t * .9) * .03; L.blink = Math.max(0, 1 - Math.abs((t % 3.9) - .12) / .1);
    const S = { P, radius: 7.6, tiles: LEN / 7.6 / 7.6, headSize: .125, nod: Math.sin(t * 1.7) * .07 + bump(q, 5.4, 5.9, 6.4, 6.9) * .12 * Math.sin(t * 5), pulse: (t * .45) % 1.8 - .3, blink: Math.max(0, 1 - Math.abs((t % 5.1) - 3) / .09), glow: bump(q, 5.2, 5.8, 6.6, 7) + bump(q, 11, 11.3, 12, 13) };
    const { canvas: gl, nose } = draw3d(W / 1344, t, L, S), mid = P[N >> 1];
    g.setTransform(W / 1344, 0, 0, W / 1344, 0, 0); g.clearRect(0, 0, 1344, 768); g.globalCompositeOperation = add;
    CANDLES.forEach(([x, y], i) => glow(x, y, day ? 60 : 115, '255,180,90', (day ? .16 : .28) * (.76 + .14 * Math.sin(t * 7 + i * 3) + .1 * Math.sin(t * 13.7 + i))));
    glow(L.x + 10, L.y, 150, FIRE, (day ? .16 : .27) + L.heat * .08); glow(mid.x, mid.y, 110, ICE, day ? .16 : .17); glow(e.x, e.y, 60, ICE, day ? .2 : .26);
    if (!day) { glow(L.x - 30, 535, 180, FIRE, .07); glow(870, 330, 130, ICE, .05 * smooth(560, 760, e.x)); }
    g.globalCompositeOperation = 'source-over'; g.drawImage(gl, ...BOX);
    // hào quang: bản thu nhỏ của chính hai con, phóng lại cho nhoè rồi cộng sáng
    if (!day) { bg.clearRect(0, 0, 70, 43); bg.drawImage(gl, 0, 0, 70, 43); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .2; g.imageSmoothingQuality = 'high'; g.drawImage(bloom, ...BOX); g.globalAlpha = 1; }
    // lưỡi rắn thè ra thụt vào
    const lick = Math.max(0, Math.sin(((t % 2.7) - .2) / .5 * Math.PI)) * (t % 2.7 > .2 && t % 2.7 < .7 ? 1 : 0); if (lick) { const l = 10 * lick, v = Math.sin(t * 38) * 2; g.globalCompositeOperation = 'source-over'; g.strokeStyle = day ? '#2f6f9c' : '#bfeaff'; g.lineWidth = 1.1; g.lineCap = 'round'; const [x, y] = nose, mx = x + e.dx * l, my = y + e.dy * l + v; g.beginPath(); g.moveTo(x, y); g.lineTo(mx, my); g.lineTo(mx + e.dx * 4 - e.dy * 2.4, my + e.dy * 4 + e.dx * 2.4); g.moveTo(mx, my); g.lineTo(mx + e.dx * 4 + e.dy * 2.4, my + e.dy * 4 - e.dx * 2.4); g.stroke(); }
    // tàn lửa rơi từ bờm và đuôi, bụi băng theo thân rắn; nhiều hơn khi khều và khi vụt đi
    if (dt) {
      if (Math.random() < dt * (9 + L.heat * 26)) { const tail = Math.random() < .5; bits.push({ x: L.x + (tail ? -92 : -5) + Math.random() * 26, y: L.y + (tail ? -10 : -62) + Math.random() * 30, vx: -12 - Math.random() * 20, vy: -14 - Math.random() * 24, l: 1, d: .7, r: .8 + Math.random() * 1.5, c: '255,170,80', g: -10 }); }
      const fast = bump(q, 11.2, 11.6, 12.6, 13.2); if (Math.random() < dt * (12 + fast * 60)) { const p = P[Math.random() * N | 0]; bits.push({ x: p.x, y: p.y, vx: -p.dx * 12 + (Math.random() - .5) * 14, vy: -p.dy * 12 + (Math.random() - .5) * 14, l: 1, d: .8, r: .7 + Math.random() * 1.4, c: '170,225,255', g: 12 }); }
    }
    g.globalCompositeOperation = add; bits = bits.filter(b => (b.l -= dt * b.d) > 0);
    for (const b of bits) { b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; glow(b.x, b.y, b.r * 4, b.c, b.l * .7); g.fillStyle = `rgba(255,250,235,${b.l * (day ? .7 : .9)})`; g.beginPath(); g.arc(b.x, b.y, b.r * .5, 0, 7); g.fill(); }
  };
  const loop = ms => { const t = ms / 1000, dt = Math.min(.05, t - last); last = t; clock += dt; draw(clock + 20, dt, clock); raf = requestAnimationFrame(loop); };
  const sync = () => { cancelAnimationFrame(raf); if (on && !calm.matches && !document.hidden) { last = performance.now() / 1000; raf = requestAnimationFrame(loop); } else { bits = []; draw(clock + 20, 0, calm.matches && !clock ? 6 : clock); } };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; sync(); }).observe(art);
  document.addEventListener('visibilitychange', sync); calm.addEventListener('change', sync); new ResizeObserver(sync).observe(canvas); new MutationObserver(sync).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  if (location.hash === '#s') window.sceneStep = (t, dt, q) => { cancelAnimationFrame(raf); draw(t, dt, q); }; // từng khung, để kiểm tra
}
