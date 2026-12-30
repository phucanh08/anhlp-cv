import './theme.js';
import { $, calm, charms, flows, once } from './motion.js';

const root = document.documentElement;

// Mục lục: gập lại trên màn hình hẹp, đánh dấu mục đang đọc
const toc = document.querySelector('.toc'), narrow = matchMedia('(max-width:63.99rem),(hover:none)');
const fold = () => { toc.open = !narrow.matches; }; fold(); narrow.addEventListener('change', fold);
toc.addEventListener('click', e => { if (narrow.matches && e.target.closest('a')) toc.open = false; });
document.addEventListener('click', e => { if (narrow.matches && toc.open && !toc.contains(e.target)) toc.open = false; });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && narrow.matches && toc.open) { toc.open = false; toc.firstElementChild.focus(); } });
// Lần đầu tới thân bài, mục lục mở vài giây cho người đọc biết nó ở đó
new IntersectionObserver(([e], io) => { if (e.isIntersecting || narrow.matches || scrollY < 200) return; io.disconnect(); toc.classList.add('peek'); setTimeout(() => toc.classList.remove('peek'), 2600); }).observe(document.querySelector('.title h1'));
const links = $('a', toc), heads = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
let queued = false;
const mark = () => { queued = false; let k = -1; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .35) k = i; }); if (innerHeight + scrollY > root.scrollHeight - 4) k = heads.length - 1; links.forEach((a, i) => { a.classList.toggle('past', i < k); a.classList.toggle('now', i === k); if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true }); mark();

charms();

// Bảng số: thanh dài ra khi cuộn tới
const bars = $('table:has(.bar)'); bars.forEach(t => t.classList.add('wait')); once(bars, .4, t => t.classList.remove('wait'));

flows('.prose figure svg');

// Ánh sáng trong tranh đầu bài
import('./scene.js').then(m => m.scene(document.querySelector('.scene .art'), calm)).catch(() => {});
