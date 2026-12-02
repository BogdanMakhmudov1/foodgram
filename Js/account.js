document.addEventListener('DOMContentLoaded', () => {
  const session = getSession();

  if (!session) {
    window.location.href = 'login.html';
    return;
  }

  showAccountName(session);
  loadMyRecipes(session);
  loadStatistics(session);
  setupTabs();
});

function getSession() {
  try {
    return JSON.parse(
      localStorage.getItem('recipe_session') || 'null'
    );
  } catch (error) {
    return null;
  }
}

function getRecipes() {
  try {
    return JSON.parse(
      localStorage.getItem('recipe_recipes') || '[]'
    );
  } catch (error) {
    return [];
  }
}

function getSavedRecipes() {
  try {
    return JSON.parse(
      localStorage.getItem('saved_recipes') || '{}'
    );
  } catch (error) {
    return {};
  }
}

function showAccountName(session) {
  const accountName = document.getElementById('accountName');

  if (!accountName) return;

  accountName.textContent = session.username || 'Пользователь';
}

function loadMyRecipes(session) {
  const container = document.getElementById('myRecipes');

  if (!container) return;

  const recipes = getRecipes();

  const myRecipes = recipes.filter(recipe => {
    return String(recipe.author?.id) === String(session.id);
  });

  if (myRecipes.length === 0) {
    container.innerHTML =
      '<p>У вас пока нет созданных рецептов.</p>';
    return;
  }

  container.innerHTML = myRecipes.map(recipe => `
    <a
      href="recipe.html?id=${recipe.id}&no_intro=1"
      class="card"
      style="text-decoration: none; color: inherit;"
    >
      <img
        src="${recipe.image || 'https://via.placeholder.com/400x300?text=Recipe'}"
        alt="${recipe.title}"
      >

      <div class="card-body">
        <h3>${recipe.title}</h3>
        <p>${recipe.description || ''}</p>
      </div>
    </a>
  `).join('');
}

function loadStatistics(session) {
  const totalElement = document.getElementById('statTotal');
  const savedElement = document.getElementById('statSaved');

  const recipes = getRecipes();

  const myRecipes = recipes.filter(recipe => {
    return String(recipe.author?.id) === String(session.id);
  });

  const allSaved = getSavedRecipes();
  const userSaved = allSaved[session.id] || [];

  if (totalElement) {
    totalElement.textContent = myRecipes.length;
  }

  if (savedElement) {
    savedElement.textContent = userSaved.length;
  }
}

function setupTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const selectedTab = button.dataset.tab;

      tabButtons.forEach(item => {
        item.classList.remove('active');
      });

      button.classList.add('active');

      document.querySelectorAll('.tab-content').forEach(block => {
        block.style.display = 'none';
      });

      const activeBlock = document.getElementById(`tab-${selectedTab}`);

      if (activeBlock) {
        activeBlock.style.display = 'block';
      }
    });
  });
}
