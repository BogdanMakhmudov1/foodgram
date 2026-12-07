document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('recipeForm');
  if (!form) return;

  // Получаем ID рецепта из URL (например, из /edit/1/ достанет 1)
  const pathParts = window.location.pathname.split('/').filter(Boolean);
  const recipeId = pathParts[pathParts.length - 1]; 

  const row = document.getElementById('ingredientRow');
  const nameInput = row.querySelector('.ing-name');
  const amountInput = row.querySelector('.ing-amount');
  const unitSelect = row.querySelector('.ing-unit');
  const suggBox = row.querySelector('.ing-suggestions');
  const addBtn = row.querySelector('.ing-add-btn');
  const listEl = document.getElementById('ingredientsList');

  let selectedIng = null;

  // Подгружаем кнопки удаления для УЖЕ СУЩЕСТВУЮЩИХ ингредиентов (из БД)
  listEl.querySelectorAll('.ing-remove').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.target.closest('li').remove();
    });
  });

  // Поиск ингредиентов
  nameInput.addEventListener('input', async () => {
    const q = nameInput.value.trim();
    if (q.length < 1) {
      suggBox.classList.remove('open');
      return;
    }

    try {
      const res = await fetch(`/api/ingredients/search/?q=${encodeURIComponent(q)}`);
      const data = await res.json();

      if (data.length === 0) {
        suggBox.innerHTML = `<div class="sugg-new" data-name="${q}">Новый ингредиент: ${q}</div>`;
      } else {
        suggBox.innerHTML = data.map(m => 
          `<div class="sugg-item" data-name="${m.name}">${m.name}</div>`
        ).join('');
      }
      suggBox.classList.add('open');

      // Клик по существующему ингредиенту
      suggBox.querySelectorAll('.sugg-item').forEach(el => {
        el.addEventListener('mousedown', (e) => {
          e.preventDefault(); 
          const found = data.find(m => m.name === el.dataset.name);
          if (found) {
            nameInput.value = found.name;
            selectedIng = found;
            const units = found.units || ['г', 'мл', 'шт'];
            unitSelect.innerHTML = units.map(u => `<option value="${u}">${u}</option>`).join('');
            suggBox.classList.remove('open');
          }
        });
      });

      // Клик по НОВОМУ ингредиенту (которого нет в базе)
      suggBox.querySelectorAll('.sugg-new').forEach(el => {
        el.addEventListener('mousedown', (e) => {
          e.preventDefault();
          const newName = el.dataset.name;
          nameInput.value = newName;
          selectedIng = { name: newName }; // Заглушка для валидации
          unitSelect.innerHTML = `<option value="г">г</option><option value="мл">мл</option><option value="шт">шт</option>`;
          suggBox.classList.remove('open');
        });
      });
    } catch (err) {
      console.error(err);
    }
  });

  // Закрытие при клике вне
  document.addEventListener('click', (e) => {
    if (!row.contains(e.target)) suggBox.classList.remove('open');
  });

  // Добавление ингредиента в список (визуально в <ul>)
  addBtn.addEventListener('click', () => {
    const amount = parseFloat(amountInput.value);
    if (!nameInput.value || !amount || amount <= 0) {
      alert('Введите ингредиент и количество');
      return;
    }
    if (!selectedIng) {
      alert('Выберите ингредиент из выпадающего списка');
      return;
    }

    const li = document.createElement('li');
    li.dataset.name = nameInput.value;
    li.dataset.amount = amount;
    li.dataset.unit = unitSelect.value;
    li.innerHTML = `
      <span>${nameInput.value} — ${amount} ${unitSelect.value}</span>
      <button type="button" class="ing-remove">✕</button>
    `;
    li.querySelector('.ing-remove').addEventListener('click', () => li.remove());
    listEl.appendChild(li);

    // Очистка полей
    nameInput.value = '';
    amountInput.value = '';
    selectedIng = null;
    unitSelect.innerHTML = '';
  });

  // СОХРАНЕНИЕ РЕЦЕПТА
  form.addEventListener('submit', (e) => {
    e.preventDefault(); // Блокируем стандартную отправку (чтобы не было белого экрана с JSON)
    
    // Собираем все ингредиенты из списка <ul>
    const ingredients = Array.from(listEl.children).map(li => ({
      name: li.dataset.name,
      amount: parseFloat(li.dataset.amount),
      unit: li.dataset.unit,
    }));

    if (ingredients.length === 0) {
      alert('Добавьте хотя бы один ингредиент');
      return;
    }

    const formData = new FormData(form);
    formData.append('ingredients', JSON.stringify(ingredients));

    // Отправляем POST запрос на /edit/<id>/
    fetch(`/edit/${recipeId}/`, {
      method: 'POST',
      headers: { 'X-CSRFToken': getCookie('csrftoken') },
      body: formData,
    })
      .then(r => r.json())
      .then(data => {
        if (data.status === 'ok') {
          window.location.href = '/'; // ПЕРЕКИДЫВАЕМ НА ГЛАВНУЮ
        } else {
          alert('Ошибка: ' + (data.error || 'неизвестная'));
        }
      })
      .catch(err => {
        console.error(err);
        alert('Ошибка при сохранении');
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