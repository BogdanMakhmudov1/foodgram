(function () {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('themeToggle');
    if (!btn) return;
    
    updateIcon(btn, document.documentElement.getAttribute('data-theme'));
    
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      updateIcon(btn, next);
    });
  });

  function updateIcon(btn, theme) {
    const icon = btn.querySelector('.theme-icon');
    if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    btn.title = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';
  }

  // Удаление заставки
  if (new URLSearchParams(window.location.search).get('no_intro')) {
    document.addEventListener('DOMContentLoaded', () => {
      const intro = document.getElementById('introScreen');
      if (intro) intro.remove();
    });
  } else {
    window.addEventListener('load', () => {
      const intro = document.getElementById('introScreen');
      if (intro) {
        setTimeout(() => {
          intro.classList.add('hidden');
          setTimeout(() => intro.remove(), 400);
        }, 1500);
      }
    });
  }
})();