/* Bình thuốc: thủy tinh và kim loại là tranh vẽ, chất lỏng là mô phỏng nhỏ trên canvas.
   Toạ độ theo khung 1024. gọi call() để diễn lại: đỏ -> giọt thuốc thử rơi -> loang sang xanh. */
const FAIL = { deep: [46, 6, 14], mid: [150, 24, 36], hot: [255, 122, 92] };
const PASS = { deep: [3, 40, 54], mid: [14, 138, 142], hot: [150, 255, 232] };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), rgba = (c, a) => `rgba(${c.map(v => v | 0)},${a})`;
const ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

export function makeFlask(canvas, { glass, front, stopper, geo }) {
  const g = canvas.getContext('2d'), G = geo;
  let start = -99, tilt = 0, spin = 0, last = 0, lean = 0;
  const bubbles = Array.from({ length: 26 }, (_, i) => ({ x: Math.sin(i * 12.9) * .8, p: (i * .618) % 1, r: 3 + (i * 7 % 10) * .95, v: .1 + (i * 3 % 7) * .022, w: i * 1.7 }));
  const motes = Array.from({ length: 60 }, (_, i) => ({ x: Math.sin(i * 78.2) , y: (i * .377) % 1, k: i * 2.3, r: 1 + i % 3 * .7 }));
  const half = y => { const d = (y - G.cy) / G.ry; return G.rx * Math.sqrt(Math.max(0, 1 - d * d)); };

  const body = (pal, y0, a, t) => {           // thân chất lỏng một màu
    const lg = g.createLinearGradient(0, y0 - 40, 0, G.bottom);
    lg.addColorStop(0, rgba(mix(pal.mid, pal.hot, .28), a)); lg.addColorStop(.3, rgba(pal.mid, a)); lg.addColorStop(.78, rgba(pal.deep, a)); lg.addColorStop(1, rgba(mix(pal.deep, pal.mid, .55), a));
    g.fillStyle = lg; g.fillRect(G.cx - G.rx, y0 - 130, G.rx * 2, G.bottom - y0 + 170);
  };
  const front_ = (y0, w, t, amp) => {         // mép trước của mặt nước, có sóng
    g.beginPath();
    for (let i = 0; i <= 48; i++) { const u = i / 24 - 1, x = u * w, y = y0 - 7 + Math.sqrt(1 - Math.min(1, u * u)) * G.lip + x * tilt + Math.sin(u * 7 + t * 2.6) * amp + Math.sin(u * 13 - t * 3.7) * amp * .5; i ? g.lineTo(G.cx + x, y) : g.moveTo(G.cx + x, y); }
  };

  const draw = (ms, active) => {
    const t = ms / 1000, dt = Math.max(0, Math.min(.05, t - last)); last = t;
    const q = t - start, running = q < 7;
    // Con lắc lò xo: chất lỏng sánh khi bị khuấy, tắt dần
    const push = running && q > 1.5 && q < 1.75 ? 5 : 0;
    spin += (-tilt * 46 - spin * 2.1 + push + Math.sin(t * 1.1) * .22 + lean * 1.6) * dt; tilt += spin * dt;
    const toFail = running ? ease(q / .7) : 0, spread = running ? ease((q - 1.55) / 2) : 1, fail = running && q < 4.2;
    const burst = running ? Math.max(0, 1 - Math.abs(q - 3.7) / .9) : 0, amp = 2.2 + (running ? Math.max(0, 1 - Math.abs(q - 2) / 1.6) * 7 : 0);
    const y0 = G.level + Math.sin(t * .8) * 2, w = half(y0) - 2;
    const pal = fail ? { deep: mix(PASS.deep, FAIL.deep, toFail), mid: mix(PASS.mid, FAIL.mid, toFail), hot: mix(PASS.hot, FAIL.hot, toFail) } : PASS;
    const vis = spread > .5 || !fail ? PASS : pal;

    g.setTransform(canvas.width / 1024, 0, 0, canvas.height / 1024, 0, 0); g.clearRect(0, 0, 1024, 1024);
    g.drawImage(glass, 0, 0, 1024, 1024);
    g.save();
    g.beginPath(); g.ellipse(G.cx, G.cy, G.rx, G.ry, 0, 0, 7); g.clip();

    // thân
    g.save(); front_(y0, w, t, amp); g.lineTo(G.cx + G.rx + 5, G.bottom + 60); g.lineTo(G.cx - G.rx - 5, G.bottom + 60); g.closePath(); g.clip();
    body(pal, y0, .93, t);
    if (fail && spread > 0) {                 // màu mới loang ra từ chỗ giọt thuốc rơi
      const R = 40 + spread * 520, c = [G.cx + Math.sin(t * 2) * 14 * (1 - spread), y0 + 40 + spread * 90];
      for (const [ox, oy, k] of [[0, 0, 1], [-70, 60, .72], [80, 40, .66], [-20, 150, .6], [40, 120, .5]]) {
        const s = spread * 1.1, x = c[0] + ox * s * 1.5, y = c[1] + oy * s * 1.4 + Math.sin(t * 3 + ox) * 8, rg = g.createRadialGradient(x, y, 0, x, y, R * k);
        rg.addColorStop(0, rgba(mix(PASS.mid, PASS.hot, .35), .95)); rg.addColorStop(.55, rgba(PASS.mid, .8)); rg.addColorStop(1, rgba(PASS.mid, 0));
        g.fillStyle = rg; g.fillRect(x - R, y - R, R * 2, R * 2);
      }
    }
    // khối: tâm sáng, rìa tối như thủy tinh dày
    g.globalCompositeOperation = 'lighter';
    const core = g.createRadialGradient(G.cx, y0 + 70, 0, G.cx, y0 + 70, 230);
    core.addColorStop(0, rgba(vis.hot, .3 + .06 * Math.sin(t * 1.7) + burst * .4)); core.addColorStop(1, rgba(vis.mid, 0)); g.fillStyle = core; g.fillRect(0, y0 - 100, 1024, 500);
    const ca = g.createRadialGradient(G.cx, G.bottom - 6, 0, G.cx, G.bottom - 6, 210);
    ca.addColorStop(0, rgba(vis.hot, .5)); ca.addColorStop(.4, rgba(vis.mid, .3)); ca.addColorStop(1, rgba(vis.mid, 0));
    g.save(); g.translate(0, G.bottom * .72); g.scale(1, .28); g.fillStyle = ca; g.fillRect(0, 0, 1024, 2000); g.restore();
    for (const m of motes) { const y = y0 + 40 + ((m.y - t * .02) % 1 + 1) % 1 * (G.bottom - y0 - 50), x = G.cx + m.x * half(y) * .86 + Math.sin(t * .7 + m.k) * 7; g.fillStyle = rgba(vis.hot, .2 + .25 * Math.sin(t * 2 + m.k)); g.beginPath(); g.arc(x, y, m.r * 1.5, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'source-over';
    const ed = g.createRadialGradient(G.cx, G.cy, G.rx * .62, G.cx, G.cy, G.rx * 1.02);
    ed.addColorStop(0, 'rgba(2,6,16,0)'); ed.addColorStop(1, 'rgba(2,6,16,.72)'); g.fillStyle = ed; g.fillRect(0, 0, 1024, 1024);
    // bọt
    const rate = active || running ? 1.7 : .75;
    for (const b of bubbles) {
      b.p += b.v * dt * rate; if (b.p > 1) b.p = 0;
      const y = G.bottom - 24 - b.p * (G.bottom - 24 - y0 - G.lip * .3), x = G.cx + b.x * half(y) * .74 + Math.sin(t * 2.4 + b.w) * 9, r = b.r * (.55 + b.p * .75), a = Math.min(1, b.p * 8, (1 - b.p) * 14);
      g.fillStyle = rgba(vis.hot, .13 * a); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.lineWidth = 1.8; g.strokeStyle = rgba(mix(vis.hot, [255, 255, 255], .3), .75 * a); g.beginPath(); g.arc(x, y, r, .5, 3.4); g.stroke();
      g.fillStyle = `rgba(255,255,255,${.9 * a})`; g.beginPath(); g.arc(x - r * .35, y - r * .4, r * .22, 0, 7); g.fill();
    }
    g.restore();

    // mặt nước hình elip, nghiêng theo tilt
    g.save(); g.translate(G.cx, y0); g.rotate(Math.atan(tilt));
    const top = g.createLinearGradient(0, -G.lip, 0, G.lip);
    top.addColorStop(0, rgba(mix(vis.mid, vis.deep, .45), .95)); top.addColorStop(1, rgba(mix(vis.mid, vis.hot, .45), .95));
    g.fillStyle = top; g.beginPath(); g.ellipse(0, 0, w, G.lip, 0, 0, 7); g.fill();
    if (fail && spread > 0) { const R = w * (.15 + spread * 1.5), tg = g.createRadialGradient(0, 0, 0, 0, 0, R); tg.addColorStop(0, rgba(mix(PASS.mid, PASS.hot, .4), 1)); tg.addColorStop(.6, rgba(mix(PASS.mid, PASS.hot, .2), .95)); tg.addColorStop(1, rgba(PASS.mid, 0)); g.save(); g.clip(); g.scale(1, G.lip / w * 1.3); g.fillStyle = tg; g.fillRect(-w, -w * 2, w * 2, w * 4); g.restore(); }
    g.globalCompositeOperation = 'lighter';
    const sg = g.createRadialGradient(0, 0, 0, 0, 0, w * .6); sg.addColorStop(0, rgba(vis.hot, .55 + burst * .4)); sg.addColorStop(1, rgba(vis.hot, 0));
    g.save(); g.scale(1, G.lip / w * 1.1); g.fillStyle = sg; g.fillRect(-w, -w, w * 2, w * 2); g.restore();
    for (let i = 0; i < 3; i++) { const k = ((t * .28 + i / 3) % 1), rr = running && q > 1.5 && q < 4 ? 1 : .35; g.lineWidth = 3 * (1 - k); g.strokeStyle = rgba(vis.hot, (1 - k) * .6 * rr); g.beginPath(); g.ellipse(0, 0, w * k * .95, G.lip * k * .95, 0, 0, 7); g.stroke(); }
    g.lineWidth = 4; g.strokeStyle = rgba(vis.hot, .85); g.beginPath(); g.ellipse(0, 0, w, G.lip, 0, .08, 3.06); g.stroke();
    g.lineWidth = 2; g.strokeStyle = rgba(vis.hot, .4); g.beginPath(); g.ellipse(0, 0, w, G.lip, 0, 3.2, 6.2); g.stroke();
    g.restore();

    // giọt thuốc thử và bắn toé
    if (running && q > .95 && q < 1.55) { const k = (q - .95) / .6, y = G.neck + (y0 - G.neck) * k * k; g.fillStyle = rgba(PASS.hot, 1); g.beginPath(); g.moveTo(G.cx, y - 30 - k * 22); g.quadraticCurveTo(G.cx + 15, y - 4, G.cx, y + 12); g.quadraticCurveTo(G.cx - 15, y - 4, G.cx, y - 30 - k * 22); g.fill(); }
    if (running && q > 1.55 && q < 2.4) for (let i = 0; i < 11; i++) { const k = (q - 1.55) / .85, a = -Math.PI * (.14 + .72 * i / 10), v = 120 + i * 37 % 90, x = G.cx + Math.cos(a) * v * k * 1.3, y = y0 + Math.sin(a) * v * k * 1.9 + 260 * k * k; g.fillStyle = rgba(PASS.hot, 1 - k); g.beginPath(); g.arc(x, y, 7 * (1 - k * .6), 0, 7); g.fill(); }
    // hơi bốc lên trong bình
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { const k = (t * .13 + i / 7) % 1, x = G.cx + Math.sin(k * 5 + i * 2.1 + t * .4) * 46 * (1 - k * .3), y = y0 - 10 - k * (y0 - G.neck - 30), r = 26 + 44 * k, sm = g.createRadialGradient(x, y, 0, x, y, r); sm.addColorStop(0, rgba(vis.hot, .12 * Math.sin(k * 3.14))); sm.addColorStop(1, rgba(vis.hot, 0)); g.fillStyle = sm; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.restore();

    // lớp kính trước: chỉ có vệt sáng, đè lên chất lỏng
    g.globalCompositeOperation = 'source-over'; g.drawImage(front, 0, 0, 1024, 1024);
    if (stopper) { const hop = running && q > .55 && q < 2.1 ? Math.sin(ease((q - .55) / 1.55) * Math.PI) * 26 : Math.max(0, burst) * 5 * Math.abs(Math.sin(t * 24)); if (hop > 1) { const cg = g.createLinearGradient(G.cx - 55, 0, G.cx + 55, 0); cg.addColorStop(0, '#1c1210'); cg.addColorStop(.35, '#6b4a2c'); cg.addColorStop(.55, '#3a261a'); cg.addColorStop(1, '#120b0a'); g.fillStyle = cg; g.beginPath(); g.moveTo(G.cx - 56, 204 - hop); g.lineTo(G.cx + 56, 204 - hop); g.lineTo(G.cx + 50, 217); g.quadraticCurveTo(G.cx, 224, G.cx - 50, 217); g.fill(); }
      g.drawImage(stopper, 0, -hop, 1024, 1024); }
    canvas.parentElement.style.setProperty('--glow', (.5 + burst * .5).toFixed(2));
    canvas.parentElement.style.setProperty('--tone', `rgb(${mix(vis.mid, vis.hot, .4).map(v => v | 0)})`);
  };
  return { draw, call() { start = last; }, lean(v) { lean = v; } };
}
