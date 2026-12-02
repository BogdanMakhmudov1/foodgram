document.addEventListener('DOMContentLoaded', () => {
  const container =
    document.getElementById('myRecipes') ||
    document.getElementById('savedCards');

  if (!container) return;

  const session = getSession();

  if (!session) {
    container.innerHTML =
      '<p>Войдите в аккаунт, чтобы увидеть свои рецепты.</p>';
    return;
  }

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
