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

      // Обработка выбора из базы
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

      // Обработка выбора НОВОГО ингредиента
      suggBox.querySelectorAll('.sugg-new').forEach(el => {
        el.addEventListener('mousedown', (e) => {
          e.preventDefault();
          const newName = el.dataset.name;
          nameInput.value = newName;
          selectedIng = { name: newName }; // Заглушка, чтобы прошел валидатор
          unitSelect.innerHTML = `<option value="г">г</option><option value="мл">мл</option><option value="шт">шт</option>`;
          suggBox.classList.remove('open');
        });
      });
    } catch (err) {
      console.error(err);
    }
  });

  document.addEventListener('click', (e) => {
    if (!row.contains(e.target)) suggBox.classList.remove('open');
  });

  addBtn.addEventListener('click', () => {
    const amount = parseFloat(amountInput.value);
    if (!nameInput.value || !amount || amount <= 0) {
      alert('Введите ингредиент и количество');
      return;
    }
    if (!selectedIng) {
      alert('Выберите ингредиент из выпадающего списка (или нажмите на "Новый ингредиент")');
      return;
    }

    const li = document.createElement('li');
    li.dataset.name = nameInput.value; // Берем имя из инпута
    li.dataset.amount = amount;
    li.dataset.unit = unitSelect.value;
    li.innerHTML = `
      <span>${nameInput.value} — ${amount} ${unitSelect.value}</span>
      <button type="button" class="ing-remove">✕</button>
    `;
    li.querySelector('.ing-remove').addEventListener('click', () => li.remove());
    listEl.appendChild(li);

    nameInput.value = '';
    amountInput.value = '';
    selectedIng = null;
    unitSelect.innerHTML = '';
  });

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