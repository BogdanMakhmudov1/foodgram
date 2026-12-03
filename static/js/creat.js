// js/create.js

document.addEventListener('DOMContentLoaded', async () => {
  // Загружаем ингредиенты через Django API
  let allIngredients = [];
  try {
    const res = await fetch('/api/ingredients/search/?q=');
    allIngredients = await res.json();
  } catch (e) {
    console.error('Ошибка загрузки ингредиентов', e);
  }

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

  // Автокомплит
  if (row && nameInput && suggBox) {
    nameInput.addEventListener('input', async () => {
      const q = nameInput.value.trim().toLowerCase();
      if (!q) {
        suggBox.innerHTML = '';
        suggBox.classList.remove('open');
        return;
      }

      try {
        const res = await fetch(`/api/ingredients/search/?q=${encodeURIComponent(q)}`);
        const matches = await res.json();

        if (matches.length === 0) {
          suggBox.innerHTML = `<div class="sugg-new">Новый ингредиент: «${q}»</div>`;
        } else {
          suggBox.innerHTML = matches.map(m =>
            `<div class="sugg-item" data-name="${m.name}">${m.name}</div>`
          ).join('');
        }
        suggBox.classList.add('open');

        suggBox.querySelectorAll('.sugg-item').forEach(el => {
          el.addEventListener('mousedown', (e) => {
            e.preventDefault();
            const found = matches.find(m => m.name === el.dataset.name);
            if (!found) return;
            nameInput.value = found.name;
            selectedIng = found;
            fillUnits(found.units);
            suggBox.classList.remove('open');
          });
        });
      } catch (err) {
        console.error(err);
      }
    });

    nameInput.addEventListener('input', () => { selectedIng = null; });
  }

  // Добавление ингредиента в список
  if (addBtn) {
    addBtn.addEventListener('click', async () => {
      const name   = nameInput.value.trim();
      const amount = parseFloat(amountInp.value);

      if (!name)   { alert('Введите название ингредиента'); return; }
      if (!amount || amount <= 0) { alert('Введите количество больше 0'); return; }

      let ing = selectedIng;

      // Если ингредиент не выбран из списка — ищем точное совпадение
      if (!ing) {
        try {
          const res = await fetch(`/api/ingredients/search/?q=${encodeURIComponent(name)}`);
          const matches = await res.json();
          ing = matches.find(i => i.name.toLowerCase() === name.toLowerCase());
        } catch (err) {
          console.error(err);
        }
      }

      if (!ing) {
        alert('Такого ингредиента нет в базе. Выберите из подсказок.');
        return;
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

  // Отправка формы на Django
  const form = document.getElementById('recipeForm');
  if (!form) return;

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

    const formData = new FormData();
    formData.append('title', form.title.value.trim());
    formData.append('category', form.category.value);
    formData.append('description', form.description.value.trim());
    formData.append('steps', form.steps.value.trim());
    formData.append('ingredients', JSON.stringify(ingredients));

    // Картинка
    const imageFile = document.getElementById('imageFile');
    if (imageFile && imageFile.files.length > 0) {
      formData.append('image', imageFile.files[0]);  // отправляем как файл, а не base64
      sendToServer(formData);
    } else {
      sendToServer(formData);
    }
  });
});

// Вспомогательная функция для CSRF-токена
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

// Отправка на сервер
function sendToServer(formData) {
  fetch('/create/', {
    method: 'POST',
    headers: {
      'X-CSRFToken': getCookie('csrftoken')
    },
    body: formData
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Ошибка сервера: ' + response.status);
      }
      return response.json();
    })
    .then(data => {
      if (data.status === 'ok') {
        window.location.href = '/recipe/' + data.id + '/?no_intro=1';
      } else {
        alert('Ошибка: ' + (data.error || 'неизвестная ошибка'));
      }
    })
    .catch(error => {
      console.error(error);
      alert('Ошибка при сохранении: ' + error.message);
    });
}