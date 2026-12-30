// Nút đổi nền sáng, tối: dùng chung cho mọi trang
const root = document.documentElement, toggle = document.querySelector('[data-theme-toggle]');
const label = () => toggle.textContent = root.dataset.theme === 'light' ? 'Nền tối' : 'Nền sáng';
label();
toggle.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  label();
});
