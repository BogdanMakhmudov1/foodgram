// === ЖДЕМ ЗАГРУЗКИ СТРАНИЦЫ ===
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.cat-btn').forEach(button => {
    button.addEventListener('click', () => {
      const category = button.dataset.cat;
      window.location.href =
        `category.html?cat=${category}&no_intro=1`;
    });
  });

  loadPopular();
});

function getUserId() {
  try {
    const session = JSON.parse(
      localStorage.getItem('recipe_session') || 'null'
    );

    return session ? session.id : null;
  } catch (error) {
    return null;
  }
}

function isSaved(recipeId) {
  const userId = getUserId();

  if (!userId) return false;

  let allSaved = {};

  try {
    allSaved = JSON.parse(
      localStorage.getItem('saved_recipes') || '{}'
    );
  } catch (error) {
    allSaved = {};
  }

  if (Array.isArray(allSaved)) {
    allSaved = {};
  }

  const userSaved = allSaved[userId] || [];

  return userSaved.includes(recipeId);
}

function toggleFavorite(recipeId, button, event) {
  event.preventDefault();
  event.stopPropagation();

  const userId = getUserId();

  if (!userId) {
    alert('Войдите в аккаунт!');
    return;
  }

  let allSaved = {};

  try {
    allSaved = JSON.parse(
      localStorage.getItem('saved_recipes') || '{}'
    );
  } catch (error) {
    allSaved = {};
  }

  if (Array.isArray(allSaved)) {
    allSaved = {};
  }

  let userSaved = allSaved[userId] || [];

  if (userSaved.includes(recipeId)) {
    userSaved = userSaved.filter(id => id !== recipeId);
    button.classList.remove('active');
  } else {
    userSaved.push(recipeId);
    button.classList.add('active');
  }

  allSaved[userId] = userSaved;

  localStorage.setItem(
    'saved_recipes',
    JSON.stringify(allSaved)
  );
}

function isLiked(recipeId) {
  const userId = getUserId();

  if (!userId) return false;

  let allLiked = {};

  try {
    allLiked = JSON.parse(
      localStorage.getItem('liked_recipes') || '{}'
    );
  } catch (error) {
    allLiked = {};
  }

  if (Array.isArray(allLiked)) {
    allLiked = {};
  }

  const userLiked = allLiked[userId] || [];

  return userLiked.includes(recipeId);
}

function toggleLike(recipeId, button, event) {
  event.preventDefault();
  event.stopPropagation();

  const userId = getUserId();

  if (!userId) {
    alert('Войдите в аккаунт!');
    return;
  }

  let allLiked = {};

  try {
    allLiked = JSON.parse(
      localStorage.getItem('liked_recipes') || '{}'
    );
  } catch (error) {
    allLiked = {};
  }

  if (Array.isArray(allLiked)) {
    allLiked = {};
  }

  let userLiked = allLiked[userId] || [];

  if (userLiked.includes(recipeId)) {
    userLiked = userLiked.filter(id => id !== recipeId);
    button.classList.remove('active');
  } else {
    userLiked.push(recipeId);
    button.classList.add('active');
  }

  allLiked[userId] = userLiked;

  localStorage.setItem(
    'liked_recipes',
    JSON.stringify(allLiked)
  );
}

function getAuthorName(recipe) {
  const author = recipe.author;

  if (!author) {
    return 'Неизвестный автор';
  }

  if (typeof author.username === 'string') {
    return author.username;
  }

  if (author.username && typeof author.username === 'object') {
    return author.username.username || 'Неизвестный автор';
  }

  return 'Неизвестный автор';
}

function getAuthorAvatar(recipe) {
  const author = recipe.author;

  if (author && author.avatar) {
    return author.avatar;
  }

  return 'https://via.placeholder.com/30/cccccc/ffffff?text=U';
}

// === ЗАГРУЗКА РЕЦЕПТОВ ===
function loadPopular() {
  const container = document.getElementById('popularCards');

  if (!container) return;

  let recipes = [];

  try {
    recipes = JSON.parse(
      localStorage.getItem('recipe_recipes') || '[]'
    );
  } catch (error) {
    recipes = [];
  }

  if (recipes.length === 0) {
    container.innerHTML =
      '<p>Пока нет рецептов. Создайте первый!</p>';
    return;
  }

  const latestRecipes = recipes.slice(-6).reverse();

  container.innerHTML = latestRecipes.map(recipe => {
    const activeFavorite = isSaved(recipe.id) ? 'active' : '';
    const activeLike = isLiked(recipe.id) ? 'active' : '';

    const authorName = getAuthorName(recipe);
    const authorAvatar = getAuthorAvatar(recipe);

    return `
      <a
        href="recipe.html?id=${recipe.id}&no_intro=1"
        style="text-decoration: none; color: inherit; display: block;"
      >
        <div class="card">
          <img
            src="${recipe.image || 'https://via.placeholder.com/400x300?text=Recipe'}"
            alt="${recipe.title}"
          >

          <div class="card-body">
            <div class="card-header">
              <h3>${recipe.title}</h3>

              <div class="card-actions">
                <button
                  class="like-btn ${activeLike}"
                  onclick="toggleLike(${recipe.id}, this, event)"
                >
                  ❤
                </button>

                <button
                  class="fav-btn ${activeFavorite}"
                  onclick="toggleFavorite(${recipe.id}, this, event)"
                >
                  ★
                </button>
              </div>
            </div>

            <div class="card-author">
              <img src="${authorAvatar}" alt="author">
              <span>${authorName}</span>
            </div>

            <p>${recipe.description || ''}</p>
          </div>
        </div>
      </a>
    `;
  }).join('');
}
