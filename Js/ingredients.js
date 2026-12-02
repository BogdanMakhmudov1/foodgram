// js/ingredients.js — загрузка, кэш, поиск, пользовательские ингредиенты
const INGREDIENTS_JSON_URL = 'data/ingredients.json';
const CUSTOM_KEY = 'recipe_custom_ingredients';

let INGREDIENTS_CACHE = null;

async function loadIngredients() {
  if (INGREDIENTS_CACHE) return INGREDIENTS_CACHE;
  try {
    const res = await fetch(INGREDIENTS_JSON_URL);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    INGREDIENTS_CACHE = await res.json();
  } catch (e) {
    console.error('Не удалось загрузить ingredients.json:', e);
    INGREDIENTS_CACHE = [];
  }
  return INGREDIENTS_CACHE;
}

function getCustomIngredients() {
  try { return JSON.parse(localStorage.getItem(CUSTOM_KEY)) || []; }
  catch { return []; }
}

function saveCustomIngredient(ing) {
  const list = getCustomIngredients();
  if (!list.some(i => i.name.toLowerCase() === ing.name.toLowerCase())) {
    list.push(ing);
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
  }
}

async function getAllIngredients() {
  const base   = await loadIngredients();
  const custom = getCustomIngredients();
  const map = new Map();
  [...base, ...custom].forEach(i => map.set(i.name.toLowerCase(), i));
  return Array.from(map.values());
}

// Поиск: НАЧИНАЕТСЯ с введённых букв, сортировка по алфавиту
async function searchIngredients(query, limit = 10) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const all = await getAllIngredients();
  return all
    .filter(i => i.name.startsWith(q))
    .sort((a, b) => a.name.localeCompare(b.name, 'ru'))
    .slice(0, limit);
}

async function findIngredientByName(name) {
  const all = await getAllIngredients();
  return all.find(i => i.name.toLowerCase() === name.trim().toLowerCase()) || null;
}

// Автоопределение единиц для нового ингредиента
function guessUnits(name) {
  const LIQUIDS = [
    'молоко','вода','сок','масло','уксус','вино','бульон','сироп','сливки',
    'кефир','йогурт','соус','ликер','ром','коньяк','пиво','квас','компот','морс',
    'нектар','настойка','спирт','водка','джин','виски','айран','ряженка'
  ];
  const lower = name.toLowerCase();
  return LIQUIDS.some(l => lower.includes(l)) ? ['мл', 'л'] : ['г', 'кг', 'мг'];
}

// ============================================================
// Универсальная настройка автокомплита для поля ввода
// ============================================================
window.setupIngredientAutocomplete = function (inputEl, suggBox, onPick) {
  inputEl.addEventListener('input', async () => {
    const q = inputEl.value;
    if (!q.trim()) {
      suggBox.innerHTML = '';
      suggBox.classList.remove('open');
      return;
    }

    const matches = await window.searchIngredients(q);

    if (matches.length === 0) {
      suggBox.innerHTML = `<div class="sugg-new">Новый ингредиент: «${q}» — единицы определим автоматически</div>`;
      suggBox.classList.add('open');
      return;
    }

    suggBox.innerHTML = matches
      .map(m => `<div class="sugg-item" data-name="${m.name}">${m.name}</div>`)
      .join('');
    suggBox.classList.add('open');

    suggBox.querySelectorAll('.sugg-item').forEach(el => {
      el.addEventListener('mousedown', (e) => {
        e.preventDefault(); // чтобы input не терял фокус раньше времени
        const found = matches.find(m => m.name === el.dataset.name);
        if (!found) return;
        inputEl.value = found.name;
        suggBox.innerHTML = '';
        suggBox.classList.remove('open');
        if (typeof onPick === 'function') onPick(found);
      });
    });
  });

  // Скрытие при клике вне
  document.addEventListener('click', (e) => {
    if (!inputEl.contains(e.target) && !suggBox.contains(e.target)) {
      suggBox.classList.remove('open');
    }
  });
};

window.loadIngredients      = loadIngredients;
window.getAllIngredients    = getAllIngredients;
window.searchIngredients    = searchIngredients;
window.findIngredientByName = findIngredientByName;
window.guessUnits           = guessUnits;
window.saveCustomIngredient = saveCustomIngredient;
