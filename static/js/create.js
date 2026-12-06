document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('recipeForm');
  if (!form) return;

  const row = document.getElementById('ingredientRow');
  const nameInput = row.querySelector('.ing-name');
  const amountInput = row.querySelector('.ing-amount');
  const unitSelect = row.querySelector('.ing-unit');
  const suggBox = row.querySelector('.ing-suggestions');
  const addBtn = row.querySelector('.ing-add-btn');
  const listEl = document.getElementById('ingredientsList');

  let selectedIng = null;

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
        suggBox.innerHTML = `<div class="sugg-new">Новый ингредиент: ${q}</div>`;
      } else {
        suggBox.innerHTML = data.map(m => 
          `<div class="sugg-item" data-name="${m.name}">${m.name}</div>`
        ).join('');
      }
      suggBox.classList.add('open');

      suggBox.querySelectorAll('.sugg-item').forEach(el => {
        el.addEventListener('mousedown', (e) => {
          e.preventDefault(); // Чтобы инпут не терял фокус
          const found = data.find(m => m.name === el.dataset.name);
          if (found) {
            nameInput.value = found.name;
            selectedIng = found;
            unitSelect.innerHTML = found.units.map(u => `<option value="${u}">${u}</option>`).join('');
            suggBox.classList.remove('open');
          }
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

  // Добавление в список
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
    li.dataset.name = selectedIng.name;
    li.dataset.amount = amount;
    li.dataset.unit = unitSelect.value;
    li.innerHTML = `
      <span>${selectedIng.name} — ${amount} ${unitSelect.value}</span>
      <button type="button" class="ing-remove">✕</button>
    `;
    li.querySelector('.ing-remove').addEventListener('click', () => li.remove());
    listEl.appendChild(li);

    nameInput.value = '';
    amountInput.value = '';
    selectedIng = null;
    unitSelect.innerHTML = '';
  });

  // Сохранение рецепта
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ingredients = Array.from(listEl.children).map(li => ({
      name: li.dataset.name,
      amount: parseFloat(li.dataset.amount),
      unit: li.dataset.unit,
    }));

    if (ingredients.length === 0) {
      alert('Добавьте ингредиенты');
      return;
    }

    const formData = new FormData(form);
    formData.append('ingredients', JSON.stringify(ingredients));

    fetch('/create/', {
      method: 'POST',
      headers: { 'X-CSRFToken': getCookie('csrftoken') },
      body: formData,
    })
      .then(r => r.json())
      .then(data => {
        if (data.status === 'ok') {
          window.location.href = `/recipe/${data.id}/?no_intro=1`;
        } else {
          alert('Ошибка: ' + (data.error || 'неизвестная'));
        }
      })
      .catch(err => alert('Ошибка при сохранении'));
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