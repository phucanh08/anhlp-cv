import { makeCore } from './core.js';
import { makeCloth } from './cloth.js';
import { MAKE, LENGTH } from './items.js';
import './theme.js';
(() => {
  const root = document.documentElement, $ = (s, p = document) => [...p.querySelectorAll(s)];
  root.classList.add('js');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // Gọi agent: nút và món đồ dùng chung một trạng thái
  const stage = document.querySelector('.stage'), spell = document.querySelector('.spell'), buttons = $('.roles button');
  // Công cụ có phần chuyển động thật tự đăng ký vào đây theo vai trò
  const live = {};
  const busy = {}; // món nào đang được gọi thì vẽ đủ khung hình, món chờ vẽ cách khung cho nhẹ
  $('.item').forEach(el => MAKE[el.dataset.role](el.querySelector('canvas')).then(m => { live[el.dataset.role] = m; m.draw(performance.now()); }).catch(() => {}));
  // Tia phép bay từ quả cầu; chạm món nào thì món đó mới bắt đầu diễn
  let ribbon = null, over = null, burst = 0;
  const HIT = .6; // giây từ lúc rời quả cầu tới lúc chạm
  const cast = (role, again) => {
    if (ribbon?.role === role && !ribbon.hit) return; // tia đang bay tới món này rồi
    if (!again && busy[role] - 1500 > performance.now()) return; // rê chuột lại khi đang diễn thì để diễn nốt
    ribbon = { role, el: stage.querySelector(`.item[data-role="${role}"]`), t: 0, hit: false }; burst = 1;
  };
  const call = (role, again) => {
    $('[data-role]').forEach(e => e.classList.toggle('on', e.dataset.role === role));
    const line = document.createElement('span');
    line.textContent = buttons.find(b => b.dataset.role === role).dataset.say;
    spell.replaceChildren(line);
    cast(role, again);
  };
  $('.item, .roles button').forEach(e => {
    e.addEventListener('click', () => call(e.dataset.role, true));
    e.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') { over = e.dataset.role; call(over); } });
    e.addEventListener('pointerleave', () => { over = null; });
  });

  // Ổ khoá trong câu thần chú vừa mở thì quả cầu loé theo
  document.querySelector('.cry .hole').addEventListener('animationstart', () => { burst = 1.9; });

  // ---- Khối phép: ảnh nhân vật đứng yên, chỉ lớp phép chuyển động ----
  const pointer = { x: 0, y: 0 }, now = { x: 0, y: 0 };
  const hero = document.querySelector('.hero');
  const wide = (x, y) => [(x * 2048 + 176) / 2400, (y * 2048 + 352) / 2400]; // toạ độ tranh gốc sang khung đã nới
  const CORE = wide(.314, .458);
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = stage.getBoundingClientRect(), k = v => Math.max(-1, Math.min(1, v));
    pointer.x = k((e.clientX - r.left) / r.width * 2 - 1); pointer.y = k((e.clientY - r.top) / r.height * 2 - 1);
  });

  // Canvas 2D: dải năng lượng từ tinh thể tới món đồ, và tàn lửa
  const bolts = stage.querySelector('.bolts'), ctx = bolts.getContext('2d');
  let W = 0;
  const sparks = Array.from({ length: 12 }, () => ({ x: Math.random(), y: Math.random(), v: .015 + Math.random() * .035, s: .6 + Math.random() * 1.5, k: Math.random() * 6 }));
  const centre = el => { const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [(r.left + r.width / 2 - s.left) / s.width, (r.top + r.height / 2 - s.top) / s.height]; };
  const mix = (a, b, k) => a + (b - a) * k;
  // Đường bay: rời tinh thể, vòng một cung rồi tới món đồ
  const path = (to, side, s) => {
    const dx = to[0] - CORE[0], dy = to[1] - CORE[1], u = 1 - s;
    const a = [CORE[0] + dx * .15 - dy * side * .7, CORE[1] + dy * .15 + dx * side * .7], b = [CORE[0] + dx * .8 + dy * side * .35, CORE[1] + dy * .8 - dx * side * .35];
    return [0, 1].map(i => u * u * u * CORE[i] + 3 * u * u * s * a[i] + 3 * u * s * s * b[i] + s * s * s * to[i]);
  };
  const drawRibbon = (to, side, head, tail, width, fade) => {
    const N = 44, P = [];
    for (let i = 0; i <= N; i++) { const q = path(to, side, mix(tail, head, i / N)); P.push([(q[0] + .12) / 1.24 * W, (q[1] + .12) / 1.24 * W]); }
    if (head - tail > .01) { strands(P, width * W * .3, fade, ribbon.t); spark(...P[N], width * W * 2.6, fade); }
  };
  const px = ([x, y]) => [(x + .12) / 1.24 * W, (y + .12) / 1.24 * W];
  const glow = (p, r, c, o) => {
    const [x, y] = px(p), R = r * W, g = ctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, `rgba(${c},${o})`); g.addColorStop(.35, `rgba(${c},${o * .38})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2);
  };
  // Tinh thể tám mặt, tô phẳng theo hướng sáng
  const V = [[0, -1.5, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, 1.5, 0]];
  const F = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1], [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]];
  const SHADES = [[24, 92, 176], [39, 125, 232], [70, 180, 240], [130, 226, 250], [226, 251, 255]];
  const crystal = (c, size, spin, tilt, lean, alpha) => {
    const P = V.map(([x, y, z]) => {
      const x1 = x * Math.cos(spin) + z * Math.sin(spin), z1 = z * Math.cos(spin) - x * Math.sin(spin);
      const y2 = y * Math.cos(tilt) - z1 * Math.sin(tilt), z2 = z1 * Math.cos(tilt) + y * Math.sin(tilt);
      const k = 1 / (1 - z2 * .1);
      return [(x1 * Math.cos(lean) - y2 * Math.sin(lean)) * k, (x1 * Math.sin(lean) + y2 * Math.cos(lean)) * k, z2];
    });
    const faces = F.map(f => {
      const [a, b, d] = f.map(i => P[i]), u = [0, 1, 2].map(i => b[i] - a[i]), v = [0, 1, 2].map(i => d[i] - a[i]);
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const mid = [0, 1, 2].map(i => a[i] + b[i] + d[i]), l = Math.hypot(...n) * (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] < 0 ? -1 : 1);
      n = n.map(q => q / l);
      return { p: [a, b, d], front: n[2] > 0, light: Math.max(0, Math.min(1, .5 + n[0] * -.38 + n[1] * -.42 + n[2] * .22)) };
    }).sort((a, b) => a.front - b.front);
    for (const f of faces) {
      const s = SHADES[Math.min(4, f.light * 5 | 0)];
      ctx.beginPath(); f.p.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](c[0] + x * size, c[1] + y * size)); ctx.closePath();
      ctx.fillStyle = `rgba(${s},${alpha * (f.front ? .86 : .9)})`; ctx.fill();
      ctx.lineJoin = 'round'; ctx.lineWidth = size * (f.front ? .035 : .02); ctx.strokeStyle = `rgba(215,248,255,${alpha * (f.front ? .85 : .3)})`; ctx.stroke();
    }
  };
  const core = makeCore();
  // Bó sợi năng lượng dọc theo một đường điểm: quầng mờ, ba sợi mảnh đan nhau, đầu sáng gắt
  const strands = (P, width, fade, t, seen = () => true) => {
    const N = P.length - 1, day = root.dataset.theme === 'light';
    ctx.save(); ctx.lineCap = 'butt'; ctx.globalCompositeOperation = day ? 'source-over' : 'lighter';
    const nrm = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    const hue = k => k < .55 ? [88 - k * 60, 70 + k * 130, 235] : [55 + (k - .55) * 330, 141 + (k - .55) * 230, 245];
    for (const [amp, lw, al, ph] of [[0, 5.5, day ? .1 : .055, 0], [0, 2.4, .2, 0], [.8, .5, .85, 0], [.95, .36, .6, 2.1], [.6, .3, .5, 4.2]]) for (let i = 0; i < N; i++) {
      if (!seen(P[i])) continue;
      const k = i / N, e = Math.pow(k, 1.2) * (k > .93 ? (1 - k) / .07 : 1), off = j => { const a = amp * width * Math.sin(j / N * 13 + ph - t * 5) * (1 - (j / N) ** 3); return [P[j][0] + nrm[j][0] * a, P[j][1] + nrm[j][1] * a]; };
      const a = off(i), b = off(i + 1); ctx.lineWidth = Math.max(.5, width * lw * (.25 + .75 * e));
      ctx.strokeStyle = `rgba(${hue(k).map(Math.round)},${al * e * fade})`; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
    }
    ctx.restore();
  };
  const spark = (x, y, r, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(235,250,255,${a})`); g.addColorStop(.18, `rgba(130,205,255,${a * .7})`); g.addColorStop(1, 'rgba(50,130,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  // Dải phép quay quanh tinh thể; nửa sau vẽ trước, nửa trước vẽ đè lên
  const RINGS = [{ r: .128, lean: .42, flat: .3, speed: 1.15, len: 3.1, w: .0026, at: 0 }, { r: .118, lean: -.5, flat: .34, speed: -1.5, len: 2.3, w: .0019, at: 2.4 }];
  const ring = (c, o, t, front, power) => {
    const N = 60, dir = Math.sign(o.speed), head = o.at + t * o.speed, pt = i => {
      const a = head - dir * o.len * (1 - i / N), r = o.r * W * (1 + .16 * Math.sin(a * 2 + o.at)) * (.86 + .14 * power), x = Math.cos(a) * r, y = Math.sin(a) * r * o.flat;
      return [c[0] + x * Math.cos(o.lean) - y * Math.sin(o.lean), c[1] + x * Math.sin(o.lean) + y * Math.cos(o.lean), Math.sin(a)];
    };
    const P = Array.from({ length: N + 1 }, (_, i) => pt(i));
    strands(P, o.w * W, (front ? 1 : .55) * power, t, p => p[2] > 0 === front);
    const e = P[N]; if (e[2] > 0 === front) spark(e[0], e[1], o.w * W * 6, .9);
  };
  const MOTES = Array.from({ length: 16 }, (_, i) => ({ a: i * 2.4, r: .05 + (i * 37 % 10) / 110, h: ((i * 53) % 10 - 5) / 62, s: .0022 + (i % 4) * .0011, v: .3 + (i % 5) * .12 }));
  const drawBolts = (t, dt) => {
    const s = Math.round(bolts.clientWidth * Math.min(devicePixelRatio, 1.5));
    if (W !== s) bolts.width = bolts.height = W = s;
    ctx.clearRect(0, 0, W, W);
    burst = Math.max(0, burst - dt * 1.4);
    // Khối phép nhích theo con trỏ trong phạm vi lòng bàn tay
    const at = [CORE[0] + now.x * .012, CORE[1] + now.y * .009 + Math.sin(t * 1.3) * .007], c = px(at), beat = .5 + .5 * Math.sin(t * 1.9);
    ctx.globalCompositeOperation = 'lighter';
    glow(at, .2 + burst * .06, '30,120,225', .3 + beat * .08 + burst * .25);
    glow([CORE[0] - .02, CORE[1] + .085], .11, '80,185,240', .13 + beat * .05 + burst * .12); // ánh sáng hắt xuống lòng bàn tay
const day = root.dataset.theme === 'light', bump = (a, b) => { const k = (t % 16 - a) / (b - a); return k > 0 && k < 1 ? Math.sin(k * Math.PI) ** 2 : 0; };
    if (!day) [[.697, .568], [.746, .459], [.748, .527]].forEach((p, i) => { if (Math.floor(t / 16) % 3 === i) glow(p, .03, '255,150,70', .3 * bump(12, 15.5)); });
    // màn hình laptop hắt sáng lên áo, rồi một tia lóe chạy dọc mép nắp máy
    const lap = .5 + .5 * Math.sin(t * 1.25), typing = .12 * Math.max(0, Math.sin(t * 9) * Math.sin(t * 3.7)) * bump(6, 11);
    glow([.664, .69], .085, '70,190,255', (day ? .07 : .15) * (.35 + .65 * lap) + typing); glow([.735, .655], .075, '90,205,255', (day ? .03 : .09) * lap + typing * .5);
    const gl = (t % 16 - 9) / 1.3; if (gl > 0 && gl < 1) { const A = px([.699, .746]), B = px([.783, .578]), a = Math.sin(gl * Math.PI) * (day ? .6 : 1), at = k => [mix(A[0], B[0], k), mix(A[1], B[1], k)], [x, y] = at(gl), g0 = at(Math.max(0, gl - .22)), g1 = at(Math.min(1, gl + .06)), gr = ctx.createLinearGradient(...g0, ...g1); gr.addColorStop(0, 'rgba(120,215,255,0)'); gr.addColorStop(.8, `rgba(225,248,255,${a})`); gr.addColorStop(1, 'rgba(120,215,255,0)'); ctx.lineWidth = W * .0026; ctx.strokeStyle = gr; ctx.beginPath(); ctx.moveTo(...g0); ctx.lineTo(...g1); ctx.stroke(); spark(x, y, W * .016, a * .9); }
    ctx.globalCompositeOperation = 'source-over';
    RINGS.forEach(o => ring(c, o, t, false, 1 + burst));
    const motes = front => { ctx.globalCompositeOperation = root.dataset.theme === 'light' ? 'source-over' : 'lighter'; for (const f of MOTES) { const a = f.a + t * f.v, z = Math.sin(a); if (z > 0 === front) spark(c[0] + Math.cos(a) * f.r * W, c[1] + (f.h + z * .02) * W, f.s * W * (2.4 + z * .8), .5 + .35 * Math.sin(t * 2.3 + f.a)); } ctx.globalCompositeOperation = 'source-over'; };
    motes(false);
    const size = .214 * W * (1 + burst * .03), gem = core?.(size, t, burst, now, root.dataset.theme === 'light', 4);
    if (gem) ctx.drawImage(gem, c[0] - size / 2, c[1] - size / 2, size, size);
    else crystal(c, .042 * W, t * .75, .14, .26, .96); // máy không có WebGL
    motes(true);
    RINGS.forEach(o => ring(c, o, t, true, 1 + burst));
    if (ribbon) {
      ribbon.t += dt;
      const to = centre(ribbon.el), side = to[0] > CORE[0] ? 1 : -1, T = ribbon.t, e = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
      if (T >= HIT && !ribbon.hit) { ribbon.hit = true; live[ribbon.role]?.call(); busy[ribbon.role] = performance.now() + LENGTH[ribbon.role] * 1000 + 1500; }
      const flash = T < HIT ? 0 : Math.max(0, 1 - (T - HIT) / .55) ** 2; // loé sáng sau món đồ đúng lúc tia chạm
      if (flash) { ctx.globalCompositeOperation = day ? 'source-over' : 'lighter'; spark(...px(to), W * (.105 - flash * .03), flash * .8); ctx.globalCompositeOperation = 'source-over'; }
      if (T < 2.6) drawRibbon(to, side, e(T / .9), e((T - .55) / 1.2), .0085, 1 - Math.max(0, T - 1.5) / 1.1);
      if (T < 2.6) drawRibbon(to, side * .55, e((T - .15) / .95), e((T - .65) / 1.2), .004, .8 * (1 - Math.max(0, T - 1.5) / 1.1));
    }
    for (const f of sparks) {
      f.y -= f.v * dt; if (f.y < 0) { f.y = 1; f.x = Math.random(); }
      const x = (f.x + Math.sin(t * .5 + f.k) * .02) * W, y = f.y * W, o = Math.sin(f.y * 3.14) * (.28 + .22 * Math.sin(t * 2 + f.k));
      ctx.fillStyle = `rgba(${f.k < 2.4 ? '230,150,90' : '130,170,215'},${Math.max(0, o)})`;
      ctx.save(); ctx.translate(x, y); ctx.rotate(.7 + f.k); ctx.fillRect(0, 0, f.s * W / 620, f.s * W / 900); ctx.restore();
    }
  };

  // Gió: mỗi 14 giây một cơn, giữa hai cơn vải chỉ lay rất khẽ
  const clothEl = stage.querySelector('.cloth'), cloth = makeCloth(clothEl), scene = { night: stage.querySelector('.night'), day: stage.querySelector('.day img:last-child') };
  const gust = t => { const k = ((t % 14) + 14) % 14 / 9; return .32 + .68 * (k < 1 ? Math.sin(k * Math.PI) ** 1.5 : 0); };
  const wind = t => { const day = root.dataset.theme === 'light'; clothEl.classList.toggle('ready', !!cloth?.(t, day, day ? scene.day : scene.night, gust)); };

  // Một vòng lặp duy nhất, dừng khi đầu trang ra khỏi màn hình hoặc người xem tắt chuyển động
  let running = false, seen = false, last = 0, turn = 0, touched = false;
  const order = buttons.map(b => b.dataset.role);
  const tick = ms => {
    if (!running) return;
    const t = ms / 1000, dt = Math.min(.05, t - last); last = t;
    now.x += (pointer.x - now.x) * .07; now.y += (pointer.y - now.y) * .07;
    stage.style.setProperty('--px', now.x.toFixed(3)); stage.style.setProperty('--py', now.y.toFixed(3));
    wind(t); drawBolts(t, dt); tick.f = (tick.f ?? 0) + 1; order.forEach((k, i) => { if (live[k] && (busy[k] > ms || (tick.f + i) % 2 === 0)) { live[k].lean(now.x); live[k].draw(ms, busy[k] > ms); } });
    if (!touched && (tick.n ?? -1) < order.length - 1 && t > turn) { if (turn) call(order[(tick.n = (tick.n ?? -1) + 1) % order.length], true); turn = t + (tick.n >= 0 ? LENGTH[order[tick.n]] + HIT + .4 : 3.6); }
    if (over && ribbon?.hit && busy[over] < ms) cast(over); // còn giữ chuột thì diễn xong lại có tia mới
    requestAnimationFrame(tick);
  };
  const still = document.querySelector('.still'); let paused = false;
  try { paused = localStorage.getItem('still') === '1'; } catch {}
  const label2 = () => { still.textContent = paused ? 'Bật chuyển động' : 'Dừng chuyển động'; still.setAttribute('aria-pressed', paused); root.classList.toggle('paused', paused); };
  label2(); still.hidden = calm.matches;
  still.addEventListener('click', () => { paused = !paused; try { localStorage.setItem('still', paused ? '1' : '0'); } catch {} label2(); sync(); });
  const sync = () => {
    const go = seen && !calm.matches && !document.hidden && !paused;
    if (go && !running) { running = true; last = performance.now() / 1000; requestAnimationFrame(tick); }
    if (!go) { running = false; if (calm.matches) drawBolts(2.2, 0); } // tắt chuyển động: vẫn vẽ một hình tĩnh
  };
  $('.item, .roles button').forEach(e => ['click', 'pointerenter', 'focus'].forEach(n => e.addEventListener(n, () => touched = true)));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }).observe(stage);
  calm.addEventListener('change', sync); document.addEventListener('visibilitychange', sync);
  new ResizeObserver(() => running || drawBolts(2.2, 0)).observe(bolts);

  // Hàng báu vật cuối trang: lần lượt diễn một lượt khi cuộn tới, rê chuột vào món nào món đó diễn lại
  const relics = $('.relic'), shown = []; let footOn = false, footSeen = false;
  const foot = ms => { if (!footOn) return; shown.forEach((m, i) => m && (foot.f + i) % 2 === 0 && m.draw(ms)); foot.f++; requestAnimationFrame(foot); }; foot.f = 0;
  new IntersectionObserver(([e]) => {
    footSeen = e.isIntersecting; if (footSeen && !shown.length) relics.forEach((el, i) => MAKE[el.dataset.relic](el.firstElementChild).then(m => { shown[i] = m; m.draw(performance.now()); if (!calm.matches && !paused) setTimeout(() => m.call(), 500 + i * 380); el.addEventListener('pointerenter', () => m.call()); }).catch(() => {}));
    footSync();
  }, { rootMargin: '80px' }).observe(document.querySelector('.relics'));
  const footSync = () => { const go = footSeen && !calm.matches && !paused && !document.hidden; if (go && !footOn) { footOn = true; requestAnimationFrame(foot); } if (!go) footOn = false; };
  still.addEventListener('click', footSync); document.addEventListener('visibilitychange', footSync); calm.addEventListener('change', footSync);

  // Hình minh họa chạy khi cuộn tới
  $('.diagram .e').forEach((e, i) => e.style.setProperty('--n', i));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('play'); io.unobserve(e.target); }
  }), { threshold: .4 });
  $('[data-play]').forEach(e => io.observe(e));
  document.querySelector('.again').addEventListener('click', e => {
    const f = e.target.closest('.race'); f.classList.remove('play'); f.getBoundingClientRect(); f.classList.add('play');
  });
})();
