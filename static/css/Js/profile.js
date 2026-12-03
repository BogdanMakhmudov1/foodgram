// js/profile.js

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);

  const session = getSession();
  const users = getUsers();
  const recipes = getRecipes();

  // БАГФИКС: Приводим к строке для надежного сравнения (баг 17)
  const profileUserId = params.get('id') || (session ? session.id : null);

  if (!profileUserId) {
    showToast('Войдите в аккаунт', 'error');
    setTimeout(() => { window.location.href = 'login.html'; }, 1200);
    return;
  }

  // БАГФИКС: Сравниваем ID строго как строки
  const profileUser = users.find(user => String(user.id) === String(profileUserId));

  if (!profileUser) {
    showToast('Пользователь не найден', 'error');
    setTimeout(() => { window.location.href = 'index.html'; }, 1200);
    return;
  }

  const isOwner = isOwnProfile(profileUser.id, session);

  showProfile(profileUser, recipes);
  setupProfileTitle(profileUser, isOwner);
  setupEditButton(isOwner);
  setupProfileForm(profileUser, isOwner);
});

function getSession() {
  try { return JSON.parse(localStorage.getItem('recipe_session') || 'null'); } catch { return null; }
}
function getUsers() {
  try { return JSON.parse(localStorage.getItem('recipe_users') || '[]'); } catch { return []; }
}
function getRecipes() {
  try { return JSON.parse(localStorage.getItem('recipe_recipes') || '[]'); } catch { return []; }
}
function isOwnProfile(profileUserId, session) {
  if (!session || !session.id) return false;
  return String(session.id) === String(profileUserId);
}

function showProfile(profileUser, recipes) {
  const avatar = document.getElementById('viewAvatar');
  const username = document.getElementById('viewUsername');
  const email = document.getElementById('viewEmail');
  const phone = document.getElementById('viewPhone');
  const birthdate = document.getElementById('viewBirthdate');
  const authorRecipes = document.getElementById('authorRecipes');

  if (avatar) {
    avatar.src = profileUser.avatar || 'https://via.placeholder.com/150?text=User';
    avatar.style.border = `4px solid ${profileUser.avatarBorder || '#e67700'}`;
  }

  if (username) username.textContent = profileUser.username;
  if (email)   email.textContent = profileUser.email || 'Не указан';
  if (phone)   phone.textContent = profileUser.phone || 'Не указан';
  if (birthdate) birthdate.textContent = profileUser.birthdate || 'Не указана';

  if (authorRecipes) {
    const recipesOfAuthor = recipes.filter(recipe => String(recipe.author?.id) === String(profileUser.id));

    if (recipesOfAuthor.length === 0) {
      authorRecipes.innerHTML = '<p>У этого пользователя пока нет рецептов.</p>';
      return;
    }

    const session = getSession();
    const isOwn = session && String(session.id) === String(profileUser.id);
    authorRecipes.className = isOwn ? 'cards' : 'cards cards--my';

    authorRecipes.innerHTML = recipesOfAuthor.map(recipe => `
      <a href="recipe.html?id=${recipe.id}&no_intro=1" class="card" style="text-decoration: none; color: inherit;">
        <img src="${recipe.image || 'https://via.placeholder.com/400x300?text=Recipe'}" alt="${recipe.title}">
        <div class="card-body">
          <h3>${recipe.title}</h3>
          <p>${recipe.description || ''}</p>
        </div>
      </a>
    `).join('');
  }
}

function setupProfileTitle(profileUser, isOwner) {
  const title = document.getElementById('profileTitle');
  if (!title) return;
  title.textContent = isOwner ? 'Мой профиль' : `Профиль: ${profileUser.username}`;
}

function setupEditButton(isOwner) {
  const editButton = document.getElementById('editBtn');
  const viewMode = document.getElementById('viewMode');
  const editMode = document.getElementById('editMode');
  const recipesTitle = document.getElementById('authorRecipesTitle');
  const recipesBlock = document.getElementById('authorRecipes');

  if (!isOwner) {
    if (editButton) editButton.style.display = 'none';
    if (editMode)   editMode.style.display = 'none';
    return;
  }

  if (!editButton) return;

  editButton.addEventListener('click', () => {
    if (viewMode) viewMode.style.display = 'none';
    if (editMode) editMode.style.display = 'block';
    if (recipesTitle) recipesTitle.style.display = 'none';
    if (recipesBlock) recipesBlock.style.display = 'none';

    fillProfileForm();
    setupBirthdateCalendar();
  });
}

function fillProfileForm() {
  const session = getSession();
  if (!session) return;
  const users = getUsers();
  const currentUser = users.find(user => String(user.id) === String(session.id));

  if (!currentUser) return;

  const usernameInput  = document.getElementById('profUsername');
  const emailInput     = document.getElementById('profEmail');
  const phoneInput     = document.getElementById('profPhone');
  const birthdateInput = document.getElementById('profBirthdate');
  const borderSelect   = document.getElementById('avatarBorderColor');

  if (usernameInput)  usernameInput.value  = currentUser.username || '';
  if (emailInput)     emailInput.value     = currentUser.email || '';
  if (phoneInput)     phoneInput.value     = currentUser.phone || '';
  
  if (birthdateInput) {
    birthdateInput.value = currentUser.birthdate || '';
    birthdateInput.classList.remove('error');
  }

  if (borderSelect) {
    borderSelect.value = currentUser.avatarBorder || '#e67700';
  }
}

function setupProfileForm(profileUser, isOwner) {
  const form = document.getElementById('editMode');
  const cancelButton = document.getElementById('cancelBtn');

  if (!form) return;
  if (!isOwner) { form.style.display = 'none'; return; }

  if (cancelButton) cancelButton.addEventListener('click', () => returnToViewMode());

  form.addEventListener('submit', event => {
    event.preventDefault();

    const session = getSession();
    if (!isOwnProfile(profileUser.id, session)) {
      showToast('Вы не можете редактировать чужой профиль', 'error');
      return;
    }

    const users = getUsers();
    const currentUser = users.find(user => String(user.id) === String(session.id));
    if (!currentUser) { showToast('Пользователь не найден', 'error'); return; }

    const usernameInput  = document.getElementById('profUsername');
    const emailInput     = document.getElementById('profEmail');
    const phoneInput     = document.getElementById('profPhone');
    const birthdateInput = document.getElementById('profBirthdate');
    const borderSelect   = document.getElementById('avatarBorderColor');
    const avatarFile     = document.getElementById('avatarFile');

    const birthdateValue = birthdateInput.value.trim();
    
    // БАГФИКС: Если дата неверная — блокируем сохранение
    if (birthdateValue && !isValidDate(birthdateValue)) {
      birthdateInput.classList.add('error');
      showToast('Ошибка: такой даты не существует (проверьте день и месяц).', 'error');
      birthdateInput.focus();
      return; 
    }
    birthdateInput.classList.remove('error');

    currentUser.username  = usernameInput.value.trim();
    currentUser.email     = emailInput.value.trim();
    currentUser.phone     = phoneInput.value.trim();
    currentUser.birthdate = birthdateValue; 
    
    if (borderSelect) {
      currentUser.avatarBorder = borderSelect.value;
    }

    const recipes = getRecipes();
    recipes.forEach(recipe => {
      if (recipe.author && String(recipe.author.id) === String(currentUser.id)) {
        recipe.author.username = currentUser.username;
      }
    });

    function saveProfile(newAvatar) {
      if (newAvatar) currentUser.avatar = newAvatar;

      try {
        localStorage.setItem('recipe_users', JSON.stringify(users));
        localStorage.setItem('recipe_recipes', JSON.stringify(recipes));
      } catch (error) {
        showToast('Не хватает места в браузере. Выберите фото меньшего размера.', 'error');
        return;
      }

      const updatedSession = {
        ...session,
        username: currentUser.username,
        avatar: currentUser.avatar || '',
        avatarBorder: currentUser.avatarBorder || '#e67700'
      };

      localStorage.setItem('recipe_session', JSON.stringify(updatedSession));
      showToast('Профиль успешно обновлён', 'success');
      returnToViewMode();
    }

    if (avatarFile && avatarFile.files.length > 0) {
      const reader = new FileReader();
      reader.onload = () => saveProfile(reader.result);
      reader.onerror = () => showToast('Не удалось загрузить изображение', 'error');
      reader.readAsDataURL(avatarFile.files[0]);
    } else {
      saveProfile('');
    }
  });
}

function returnToViewMode() {
  const viewMode = document.getElementById('viewMode');
  const editMode = document.getElementById('editMode');
  const recipesTitle = document.getElementById('authorRecipesTitle');
  const recipesBlock = document.getElementById('authorRecipes');

  if (editMode)     editMode.style.display = 'none';
  if (viewMode)     viewMode.style.display = 'block';
  if (recipesTitle) recipesTitle.style.display = 'block';
  if (recipesBlock) recipesBlock.style.display = 'grid';

  const session = getSession();
  if (!session) return;
  
  const users = getUsers();
  const currentUser = users.find(u => String(u.id) === String(session.id));
  if (!currentUser) return;

  const viewUsername  = document.getElementById('viewUsername');
  const viewEmail     = document.getElementById('viewEmail');
  const viewPhone     = document.getElementById('viewPhone');
  const viewBirthdate = document.getElementById('viewBirthdate');
  const viewAvatar    = document.getElementById('viewAvatar');

  if (viewUsername)  viewUsername.textContent  = currentUser.username || '';
  if (viewEmail)     viewEmail.textContent     = currentUser.email    || 'Не указан';
  if (viewPhone)     viewPhone.textContent     = currentUser.phone    || 'Не указан';
  if (viewBirthdate) viewBirthdate.textContent = currentUser.birthdate || 'Не указана';

  if (viewAvatar) {
    viewAvatar.src = currentUser.avatar || 'https://via.placeholder.com/150?text=User';
    viewAvatar.style.border = `4px solid ${currentUser.avatarBorder || '#e67700'}`;
  }

  const userNameSpan = document.getElementById('userName');
  if (userNameSpan) userNameSpan.textContent = currentUser.username || '';
}

// Строгая проверка даты
function isValidDate(dateString) {
  if (!/^(0[1-9]|[12]\d|3[01])\.(0[1-9]|1[0-2])\.\d{4}$/.test(dateString)) return false;
  
  const [day, month, year] = dateString.split('.').map(Number);
  const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  
  const daysInMonth = [
    31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31
  ];

  if (day < 1 || day > daysInMonth[month - 1]) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const inputDate = new Date(year, month - 1, day);
  if (inputDate > today) return false;
  
  return true;
}

function setupBirthdateCalendar() {
  const input = document.getElementById('profBirthdate');
  const calendarButton = document.getElementById('birthdateCalendarBtn');

  if (!input || !calendarButton || typeof flatpickr === 'undefined') {
    return;
  }

  // Создаём скрытое поле только для календаря.
  // Оно не связано с ручным вводом пользователя.
  const calendarInput = document.createElement('input');
  calendarInput.type = 'text';
  calendarInput.style.display = 'none';

  input.parentNode.appendChild(calendarInput);

  const datepicker = flatpickr(calendarInput, {
    locale: 'ru',
    dateFormat: 'd.m.Y',
    maxDate: 'today',
    disableMobile: true,
    positionElement: input,
    onChange: function (selectedDates, selectedDate) {
      if (!selectedDate) {
        return;
      }
      input.value = selectedDate;
      input.classList.remove('error');
    }
  });

  calendarButton.addEventListener('click', event => {
    event.preventDefault();
    event.stopPropagation();

    datepicker.open();
  });

  // Ручной ввод проверяем только нашей функцией
  input.addEventListener('input', () => {
    let value = input.value.replace(/\D/g, '');

    if (value.length > 8) {
      value = value.slice(0, 8);
    }

    if (value.length >= 5) {
      input.value =
        value.slice(0, 2) + '.' +
        value.slice(2, 4) + '.' +
        value.slice(4);
    } else if (value.length >= 3) {
      input.value =
        value.slice(0, 2) + '.' +
        value.slice(2);
    } else {
      input.value = value;
    }
  });

  input.addEventListener('blur', () => {
    const value = input.value.trim();

    if (!value) {
      input.classList.remove('error');
      return;
    }

    if (!isValidDate(value)) {
      input.classList.add('error');
      showToast('Ошибка: такая дата не существует.', 'error');
      input.focus();
    } else {
      input.classList.remove('error');
    }
  });
}

function showToast(message, type = 'success', duration = 2000) {
  return new Promise(resolve => {
    const toast = document.getElementById('toast');
    if (!toast) { resolve(); return; }
    const icons = { success: '✓', error: '!' };
    toast.innerHTML = `
      <div class="toast-message toast-${type}">
        <div class="toast-icon">${icons[type] || '✓'}</div>
        <span>${message}</span>
      </div>
    `;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(resolve, 320);
    }, duration);
  });
}