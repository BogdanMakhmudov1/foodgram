document.addEventListener('DOMContentLoaded', () => {
  const userBtn = document.getElementById('userMenuBtn');
  const userMenu = document.getElementById('userMenu');
  
  if (userBtn && userMenu) {
    userBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      userMenu.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!userMenu.contains(e.target)) userMenu.classList.remove('open');
    });
  }

  const searchBtn = document.getElementById('searchToggle');
  const searchInput = document.getElementById('searchInput');
  const suggestions = document.getElementById('searchSuggestions');

  if (searchBtn && searchInput) {
    searchBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      searchInput.classList.toggle('open');
      if (searchInput.classList.contains('open')) searchInput.focus();
      else if (suggestions) suggestions.classList.remove('open');
    });
  }

  if (searchInput && suggestions) {
    searchInput.addEventListener('input', async () => {
      const q = searchInput.value.trim();
      if (q.length < 2) {
        suggestions.classList.remove('open');
        return;
      }
      try {
        const res = await fetch(`/api/search/?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        suggestions.innerHTML = data.length
          ? data.map(r => `
              <a href="/recipe/${r.id}/?no_intro=1" class="search-suggestion-item">
                <img src="${r.image || 'https://via.placeholder.com/40'}" alt="">
                <span>${r.title}</span>
              </a>`).join('')
          : '<div class="empty">Ничего не найдено</div>';
        suggestions.classList.add('open');
      } catch (err) { console.error(err); }
    });
  }

  // Плавный переход без заставки
  document.querySelectorAll('.categories a.cat-btn').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#')) return;
      e.preventDefault();
      
      document.body.style.transition = 'opacity 0.5s ease';
      document.body.style.opacity = '0';
      
      setTimeout(() => { window.location.href = href; }, 500);
    });
  });
});

function getCookie(name) {
  let value = null;
  if (document.cookie) {
    const parts = document.cookie.split(';');
    for (let i = 0; i < parts.length; i++) {
      const c = parts[i].trim();
      if (c.startsWith(name + '=')) {
        value = decodeURIComponent(c.slice(name.length + 1));
        break;
      }
    }
  }
  return value;
}