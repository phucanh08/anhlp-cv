// Dùng chung cho trang bài viết và trang dự án: nút dừng chuyển động, món đồ diễn khi cuộn tới, tia phép chạy trong sơ đồ
import { MAKE } from './items.js';
export const $ = (s, p = document) => [...p.querySelectorAll(s)];
const root = document.documentElement; root.classList.add('js');
// Đứng yên khi hệ điều hành yêu cầu hoặc khi bấm nút dừng; lựa chọn dùng chung với trang chủ
const less = matchMedia('(prefers-reduced-motion: reduce)'), still = document.querySelector('.still');
export const calm = new EventTarget();
let paused = false; try { paused = localStorage.getItem('still') === '1'; } catch {}
Object.defineProperty(calm, 'matches', { get: () => less.matches || paused });
const show = () => { root.classList.toggle('paused', paused); if (!still) return; still.hidden = less.matches; still.textContent = paused ? 'Bật chuyển động' : 'Dừng chuyển động'; still.setAttribute('aria-pressed', paused); }; show();
still?.addEventListener('click', () => { paused = !paused; try { localStorage.setItem('still', paused ? '1' : '0'); } catch {} show(); calm.dispatchEvent(new Event('change')); });
less.addEventListener('change', () => { show(); calm.dispatchEvent(new Event('change')); });
export const once = (els, at, f) => { const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); f(e.target); } }), { threshold: at }); els.forEach(e => io.observe(e)); };

// Món đồ đầu mục: diễn một lượt khi cuộn tới, rê chuột hoặc chạm thì diễn lại; ra khỏi màn hình thì nghỉ
export const charms = (make = MAKE) => { for (const el of $('.charm')) {
  let m = null, on = false, raf = 0, f = 0, played = false;
  // data-once: diễn xong thì đứng yên hẳn, gọi lại mới chạy tiếp
  const once = 'once' in el.dataset; let until = 0;
  const loop = ms => { if (f++ % 2 === 0) m.draw(ms); if (once && until && ms > until) return; raf = requestAnimationFrame(loop); };
  const sync = () => { cancelAnimationFrame(raf); if (m && on && !calm.matches && !document.hidden) raf = requestAnimationFrame(loop); };
  const wake = () => { if (!once) return; until = performance.now() + 6500; sync(); };
  new IntersectionObserver(async ([e]) => {
    on = e.isIntersecting;
    if (on && !m) { try { m = await make[el.dataset.charm](el.firstElementChild); } catch { return; } m.draw(performance.now()); el.cast = () => { delete el.firstElementChild.dataset.wait; wake(); m.call(); }; el.redraw = () => m.draw(performance.now()); }
    sync(); if (e.intersectionRatio > .7 && m && !played && !el.firstElementChild.dataset.wait && !calm.matches) { played = true; wake(); setTimeout(() => m.call(), 250); }
  }, { threshold: [0, .75], rootMargin: '0px 0px -8% 0px' }).observe(el);
  for (const n of ['pointerenter', 'click']) el.addEventListener(n, () => { if (!m || calm.matches) return; wake(); m.call(); });
  document.addEventListener('visibilitychange', sync); calm.addEventListener('change', sync);
} };

// Sơ đồ: mỗi bước gồm các đường chạy cùng lúc; tia tới đâu ô đó sáng lên
export const FLOW = {
  sd1: 'H-M|M-C M-X|C-X|H-C H-X|C-E X-E',
  sd2: 'H-UI|UI-D|D-M D-K|M-Q M-W|Q-L|L-R|R-P W-P|P-C P-X|UI-C UI-X|C-A X-A|A-M',
  sd3: 'A-B|B-C|C-D|D-C|C-D|D-E|E-F|A-F|F-G|G-H|H-E|E-F|F-G|G-I|I-J|J-K',
  chip: 'D-Q|Q-N Q-R|R-N',
  sd4: 'U-H|H-C H-T H-W|C-X T-X W-X|X-F|F-G|G-H',
};
const NS = 'http://www.w3.org/2000/svg', make = (n, c, p) => { const e = document.createElementNS(NS, n); e.setAttribute('class', c); p.append(e); return e; };
export const flows = selector => { for (const svg of $(selector)) {
  const flow = FLOW[svg.querySelector('marker')?.id]; if (!flow) continue;
  const node = k => svg.querySelector(`[data-node="${k}"]`), edge = {};
  $('.e', svg).forEach(p => { const [a, b] = p.dataset.edge.split(/\s+\S+\s+/); edge[`${a}-${b}`] = p; });
  const steps = flow.split('|').map(s => s.split(' '));
  const light = (n, ms) => { n?.classList.add('lit'); clearTimeout(n?.off); if (n) n.off = setTimeout(() => n.classList.remove('lit'), ms); };
  let run = 0;
  const travel = (key, id) => new Promise(done => {
    const p = edge[key], L = p.getTotalLength(), T = Math.min(950, 260 + L * 2.1), d = p.getAttribute('d'), parts = [make('path', 'beam wide', svg), make('path', 'beam thin', svg)], tip = make('circle', 'tip', svg);
    parts.forEach(b => b.setAttribute('d', d)); tip.setAttribute('r', 3.6); let t0;
    const step = ms => {
      t0 ??= ms; const k = Math.min(1, (ms - t0) / T), e = k * k * (3 - 2 * k), head = e * L, tail = Math.max(0, head - Math.min(70, L * .7)), q = p.getPointAtLength(head);
      parts.forEach(b => b.setAttribute('stroke-dasharray', `0 ${tail} ${head - tail} ${L}`)); tip.setAttribute('cx', q.x); tip.setAttribute('cy', q.y);
      if (k < 1 && id === run) return requestAnimationFrame(step);
      parts.forEach(b => b.remove()); tip.remove(); if (id === run) light(node(key.split('-')[1]), 1100); done();
    };
    requestAnimationFrame(step);
  });
  const play = async () => { const id = ++run; light(node(steps[0][0].split('-')[0]), 900); await new Promise(r => setTimeout(r, 350)); for (const s of steps) { if (id !== run) return; await Promise.all(s.map(k => travel(k, id))); await new Promise(r => setTimeout(r, 130)); } };
  const b = document.createElement('button'); b.type = 'button'; b.className = 'replay'; b.textContent = 'Cho tia phép chạy lại'; b.addEventListener('click', play);
  const sync = () => { b.hidden = calm.matches; }; sync(); calm.addEventListener('change', sync); svg.closest('figure').append(b);
  once([svg], Math.min(.45, innerHeight * .5 / svg.getBoundingClientRect().height), () => calm.matches || play());
} };
