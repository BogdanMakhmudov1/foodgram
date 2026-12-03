// js/edit.js

document.addEventListener('DOMContentLoaded', async () => {
  await window.loadIngredients();

  const params   = new URLSearchParams(location.search);
  const recipeId = Number(params.get('id'));
  const recipes  = JSON.parse(localStorage.getItem('recipe_recipes') || '[]');
  const recipe   = recipes.find(r => r.id === recipeId);

  if (!recipe) {
    alert('Рецепт не найден');
    window.location.href = 'index.html';
    return;
  }

  const form = document.getElementById('recipeForm');
  if (!form) return;

  // Заполняем основные поля
  form.title.value       = recipe.title || '';
  form.category.value    = recipe.category || '';
  form.description.value = recipe.description || '';
  form.steps.value       = recipe.steps || '';

  // ==== ИНГРЕДИЕНТЫ: автокомплит ====
  const row        = document.getElementById('ingredientRow');
  const nameInput  = row?.querySelector('.ing-name');
  const amountInp  = row?.querySelector('.ing-amount');
  const unitSelect = row?.querySelector('.ing-unit');
  const suggBox    = row?.querySelector('.ing-suggestions');
  const addBtn     = row?.querySelector('.ing-add-btn');
  const listEl     = document.getElementById('ingredientsList');

  let selectedIng = null;

  function fillUnits(units) {
    unitSelect.innerHTML = units
      .map(u => `<option value="${u}">${u}</option>`)
      .join('');
    unitSelect.selectedIndex = 0;
  }

  if (row && nameInput && suggBox) {
    window.setupIngredientAutocomplete(nameInput, suggBox, (found) => {
      selectedIng = found;
      fillUnits(found.units);
    });

    nameInput.addEventListener('input', () => { selectedIng = null; });
  }

  if (addBtn) {
    addBtn.addEventListener('click', async () => {
      const name   = nameInput.value.trim();
      const amount = parseFloat(amountInp.value);

      if (!name)   { alert('Введите название ингредиента'); return; }
      if (!amount || amount <= 0) { alert('Введите количество больше 0'); return; }

      let ing = selectedIng;
      if (!ing) {
        const all = await window.getAllIngredients();
        const existing = all.find(i => i.name.toLowerCase() === name.toLowerCase());
        if (existing) {
          ing = existing;
        } else {
          const units = window.guessUnits(name);
          ing = {
            name: name.toLowerCase(),
            units,
            type: units.includes('л') ? 'liquid' : 'solid'
          };
          window.saveCustomIngredient(ing);
        }
      }

      if (!unitSelect.options.length) fillUnits(ing.units);
      const unit = unitSelect.value || ing.units[0];

      const li = document.createElement('li');
      li.dataset.name   = ing.name;
      li.dataset.amount = amount;
      li.dataset.unit   = unit;
      li.innerHTML = `
        <span>${ing.name} — ${amount} ${unit}</span>
        <button type="button" class="ing-remove">✕</button>
      `;
      li.querySelector('.ing-remove').addEventListener('click', () => li.remove());
      listEl.appendChild(li);

      nameInput.value = '';
      amountInp.value = '';
      unitSelect.innerHTML = '';
      selectedIng = null;
      nameInput.focus();
    });
  }

  // Загружаем существующие ингредиенты
  const allIng = await window.getAllIngredients();
  (recipe.ingredients || []).forEach(ing => {
    const found = allIng.find(i => i.name.toLowerCase() === ing.name.toLowerCase());
    const units = found ? found.units : window.guessUnits(ing.name);
    const unit  = ing.unit || units[0];

    const li = document.createElement('li');
    li.dataset.name   = ing.name;
    li.dataset.amount = ing.amount;
    li.dataset.unit   = unit;
    li.innerHTML = `
      <span>${ing.name} — ${ing.amount} ${unit}</span>
      <button type="button" class="ing-remove">✕</button>
    `;
    li.querySelector('.ing-remove').addEventListener('click', () => li.remove());
    listEl.appendChild(li);
  });

  // Сохранение изменений
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const ingredients = Array.from(listEl.children).map(li => ({
      name:   li.dataset.name,
      amount: parseFloat(li.dataset.amount),
      unit:   li.dataset.unit
    }));

    if (ingredients.length === 0) {
      alert('Добавьте хотя бы один ингредиент');
      return;
    }

    function saveRecipe(imageData) {
      recipe.title       = form.title.value.trim();
      recipe.category    = form.category.value;
      recipe.description = form.description.value.trim();
      recipe.steps       = form.steps.value.trim();
      recipe.ingredients = ingredients;
      
      // Если была загружена новая картинка — заменяем, иначе оставляем старую
      if (imageData !== null) {
        recipe.image = imageData;
      }

      const idx = recipes.findIndex(r => r.id === recipeId);
      recipes[idx] = recipe;
      localStorage.setItem('recipe_recipes', JSON.stringify(recipes));
      window.location.href = 'recipe.html?id=' + recipeId + '&no_intro=1';
    }

    const imageFile = document.getElementById('imageFile');
    if (imageFile && imageFile.files && imageFile.files.length > 0) {
      const reader = new FileReader();
      reader.onload = () => saveRecipe(reader.result);
      reader.onerror = () => {
        alert('Ошибка при загрузке картинки');
        saveRecipe(null); // оставляем старую картинку
      };
      reader.readAsDataURL(imageFile.files[0]);
    } else {
      // Картинка не выбрана — оставляем старую
      saveRecipe(null);
    }
  });
});
