document.addEventListener('DOMContentLoaded', () => {
  // === МЕНЮ ПОЛЬЗОВАТЕЛЯ ===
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

  // === ПОИСК В ШАПКЕ ===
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
              <a href="/recipe/${r.id}/" class="search-suggestion-item">
                <img src="${r.image || 'https://via.placeholder.com/40'}" alt="">
                <span>${r.title}</span>
              </a>`).join('')
          : '<div class="empty">Ничего не найдено</div>';
        suggestions.classList.add('open');
      } catch (err) { console.error(err); }
    });
  }

  // === ФУНКЦИЯ ДЛЯ CSRF-ТОКЕНА ===
  function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
      const cookies = document.cookie.split(';');
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i].trim();
        if (cookie.substring(0, name.length + 1) === (name + '=')) {
          cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
          break;
        }
      }
    }
    return cookieValue;
  }

  // === ОБРАБОТКА ЛАЙКОВ ===
  document.querySelectorAll('.like-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const recipeId = btn.dataset.id;
      try {
        const res = await fetch(`/recipe/${recipeId}/like/`, {
          method: 'POST',
          headers: { 'X-CSRFToken': getCookie('csrftoken') }
        });
        
        // Если пользователь не авторизован, Django перекинет на логин (вернет HTML)
        if (res.redirected) {
          window.location.href = res.url;
          return;
        }

        const data = await res.json();
        if (data.liked) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      } catch (err) { console.error(err); }
    });
  });

  // === ОБРАБОТКА ИЗБРАННОГО ===
  document.querySelectorAll('.fav-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const recipeId = btn.dataset.id;
      try {
        const res = await fetch(`/recipe/${recipeId}/save/`, {
          method: 'POST',
          headers: { 'X-CSRFToken': getCookie('csrftoken') }
        });
        
        if (res.redirected) {
          window.location.href = res.url;
          return;
        }

        const data = await res.json();
        if (data.saved) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      } catch (err) { console.error(err); }
    });
  });
});