// js/auth.js

const USERS_KEY = 'recipe_users';
const SESSION_KEY = 'recipe_session';

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch (error) {
    return null;
  }
}

function setSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function hashPassword(password) {
  let hash = 0;

  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }

  return 'h' + Math.abs(hash).toString(36);
}

function normalizeSession(session) {
  if (!session) return null;

  let username = session.username;

  if (username && typeof username === 'object') {
    username = username.username || '';
  }

  if (!username && session.user && session.user.username) {
    username = session.user.username;
  }

  const normalized = {
    id: session.id,
    username: username || 'Пользователь',
    email: session.email || '',
    phone: session.phone || '',
    birthdate: session.birthdate || '',
    avatar: session.avatar || '',
    avatarBorder: session.avatarBorder || '#e67700'
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(normalized));

  return normalized;
}

// === РЕГИСТРАЦИЯ ===
const registerForm = document.getElementById('registerForm');

if (registerForm) {
  registerForm.addEventListener('submit', event => {
    event.preventDefault();

    const username = registerForm.username.value.trim();
    const email = registerForm.email.value.trim().toLowerCase();
    const password = registerForm.password.value;
    const message = document.getElementById('msg');

    if (!username || !email || password.length < 6) {
      message.textContent = 'Заполните все поля. Пароль должен быть не короче 6 символов.';
      message.style.color = '#d32f2f';
      return;
    }

    const users = getUsers();

    if (users.some(user => user.email === email)) {
      message.textContent = 'Email уже занят.';
      message.style.color = '#d32f2f';
      return;
    }

    const newUser = {
      id: Date.now(),
      username,
      email,
      password_hash: hashPassword(password),
      phone: '',
      birthdate: '',
      avatar: '',
      avatarBorder: '#e67700'
    };

    users.push(newUser);
    saveUsers(users);

    setSession({
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      phone: newUser.phone,
      birthdate: newUser.birthdate,
      avatar: newUser.avatar,
      avatarBorder: newUser.avatarBorder
    });

    message.textContent = 'Регистрация успешна! Переходим на главную...';
    message.style.color = '#2e7d32';

    setTimeout(() => {
      window.location.href = 'index.html';
    }, 900);
  });
}

// === ВХОД ===
const loginForm = document.getElementById('loginForm');

if (loginForm) {
  loginForm.addEventListener('submit', event => {
    event.preventDefault();

    const email = loginForm.email.value.trim().toLowerCase();
    const password = loginForm.password.value;
    const message = document.getElementById('msg');

    const users = getUsers();
    const user = users.find(item => item.email === email);

    if (!user || user.password_hash !== hashPassword(password)) {
      message.textContent = 'Неверный email или пароль.';
      message.style.color = '#d32f2f';
      return;
    }

    setSession({
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone || '',
      birthdate: user.birthdate || '',
      avatar: user.avatar || '',
      avatarBorder: user.avatarBorder || '#e67700'
    });

    message.textContent = 'Вход выполнен! Перенаправление...';
    message.style.color = '#2e7d32';

    setTimeout(() => {
      window.location.replace('index.html');
    }, 500);
  });
}

// === ШАПКА ===
function checkAuth() {
  const userMenu = document.getElementById('userMenu');
  const authBlock = document.getElementById('authBlock');
  const userButton = document.getElementById('userMenuBtn');

  const session = normalizeSession(getSession());

  if (!session) {
    if (userMenu) userMenu.style.display = 'none';
    if (authBlock) authBlock.style.display = 'inline';
    return;
  }

  if (userMenu) userMenu.style.display = 'flex';
  if (authBlock) authBlock.style.display = 'none';

  const avatarHTML = session.avatar
    ? `<img src="${session.avatar}" alt="avatar">`
    : `<span style="font-size: 1.2rem;">👤</span>`;

  if (userButton) {
    userButton.innerHTML = `
      ${avatarHTML}
      <span id="userName">${session.username}</span>
      <span class="arrow">▼</span>
    `;
  }
}

checkAuth();

// === МЕНЮ, ВЫХОД И ПОИСК ===
document.addEventListener('DOMContentLoaded', () => {
  const userMenu = document.getElementById('userMenu');
  const userButton = document.getElementById('userMenuBtn');
  const logoutButton = document.getElementById('logoutBtn');

  if (userButton) {
    userButton.addEventListener('click', event => {
      event.stopPropagation();
      userMenu.classList.toggle('open');
    });
  }

  document.addEventListener('click', event => {
    if (userMenu && !userMenu.contains(event.target)) {
      userMenu.classList.remove('open');
    }
  });

  if (logoutButton) {
    logoutButton.addEventListener('click', event => {
      event.preventDefault();
      clearSession();
      window.location.replace('index.html');
    });
  }

  const searchButton = document.getElementById('searchToggle');
  const searchInput = document.getElementById('searchInput');
  const suggestions = document.getElementById('searchSuggestions');

  if (searchButton && searchInput && suggestions) {
    searchButton.addEventListener('click', event => {
      event.stopPropagation();
      searchInput.classList.toggle('open');

      if (searchInput.classList.contains('open')) {
        searchInput.focus();
      } else {
        suggestions.classList.remove('open');
      }
    });

    searchInput.addEventListener('input', () => {
      const query = searchInput.value.trim().toLowerCase();

      if (query.length < 2) {
        suggestions.classList.remove('open');
        suggestions.innerHTML = '';
        return;
      }

      let recipes = [];

      try {
        recipes = JSON.parse(
          localStorage.getItem('recipe_recipes') || '[]'
        );
      } catch (error) {
        recipes = [];
      }

      const matches = recipes.filter(recipe =>
        recipe.title.toLowerCase().includes(query)
      );

      if (matches.length === 0) {
        suggestions.innerHTML =
          '<div class="empty">Ничего не найдено</div>';
      } else {
        suggestions.innerHTML = matches.map(r => `
          <a href="recipe.html?id=${r.id}&no_intro=1" class="search-suggestion-item">
            <img src="${r.image || 'https://placehold.co/40x40/eeeeee/999999?text=No+Img'}" alt="${r.title}">
            <span>${r.title}</span>
          </a>
        `).join('');
      }

      suggestions.classList.add('open');
    });

    searchInput.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();

        const firstLink = suggestions.querySelector('a');

        if (firstLink) {
          window.location.href = firstLink.href;
        }
      }
    });

    document.addEventListener('click', event => {
      if (
        !searchInput.contains(event.target) &&
        event.target !== searchButton &&
        !searchButton.contains(event.target)
      ) {
        searchInput.classList.remove('open');
        suggestions.classList.remove('open');
      }
    });
  }
});
