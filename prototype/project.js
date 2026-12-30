import './theme.js';
import { $, calm, charms, flows, once } from './motion.js';
import { RELICS } from './relics.js';
charms(RELICS);
flows('.map svg');
once($('.route'), .6, e => e.classList.add('play'));
once($('.race'), .4, e => e.classList.add('play'));
for (const b of $('.again')) { const sync = () => { b.hidden = calm.matches; }; sync(); calm.addEventListener('change', sync); b.addEventListener('click', () => { const f = b.closest('.race'); f.classList.remove('play'); f.getBoundingClientRect(); f.classList.add('play'); }); }
// Tranh ở danh sách bài viết dùng chung màn diễn với đầu bài
const mini = document.querySelector('.scene-mini'); if (mini) import('./scene.js').then(m => m.scene(mini, calm)).catch(() => {});
// Sơ yếu lý lịch: chữ hiện sẵn; bút kéo nét mực dưới tên (tự chạy như các món khác), xong thì con dấu đóng xuống
const seal = document.querySelector('.photo .charm');
if (seal && !calm.matches) { const stamp = seal.firstElementChild; stamp.dataset.wait = '1'; const press = () => { if (!stamp.dataset.wait) return; if (calm.matches) { delete stamp.dataset.wait; seal.redraw?.(); } else seal.cast ? seal.cast() : setTimeout(press, 200); }; setTimeout(press, 2700); calm.addEventListener('change', press); }
