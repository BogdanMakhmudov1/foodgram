document.addEventListener('DOMContentLoaded', () => {
  // 1. Цвет рамки аватарки
  const av = document.getElementById('viewAvatar');
  if (av && av.dataset.border) {
    av.style.border = `4px solid ${av.dataset.border}`;
  }

  // 2. Переключение форм и скрытие рецептов
  const editBtn = document.getElementById('editBtn');
  const editMode = document.getElementById('editMode');
  const viewMode = document.getElementById('viewMode');
  const cancelBtn = document.getElementById('cancelBtn');
  const authorRecipesSection = document.getElementById('authorRecipesSection'); // Ищем блок с рецептами

  if (editBtn) {
    editBtn.addEventListener('click', () => {
      viewMode.style.display = 'none';       // Скрываем просмотр профиля
      editMode.style.display = 'block';      // Показываем форму редактирования
      
      if (authorRecipesSection) {
        authorRecipesSection.style.display = 'none'; // СКРЫВАЕМ РЕЦЕПТЫ
      } else {
        console.warn('Внимание: Элемент authorRecipesSection не найден в HTML!');
      }
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      editMode.style.display = 'none';       // Скрываем форму
      viewMode.style.display = 'block';      // Показываем просмотр профиля
      
      if (authorRecipesSection) {
        authorRecipesSection.style.display = 'block'; // ВОЗВРАЩАЕМ РЕЦЕПТЫ
      }
    });
  }

  // 3. Проверка даты и блокировка кнопки
  const dateInput = document.getElementById('id_birthdate');
  const saveBtn = document.querySelector('#editMode button[type="submit"]');

  function isValidDate(dateString) {
    if (!/^(0[1-9]|[12]\d|3[01])\.(0[1-9]|1[0-2])\.\d{4}$/.test(dateString)) return false;
    const parts = dateString.split('.');
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);
    const daysInMonth = new Date(year, month, 0).getDate();
    if (day > daysInMonth) return false;
    return true;
  }

  if (dateInput && saveBtn) {
    dateInput.addEventListener('input', function() {
      let val = this.value.replace(/\D/g, '');
      if (val.length > 8) val = val.slice(0, 8);
      if (val.length >= 5) this.value = val.slice(0, 2) + '.' + val.slice(2, 4) + '.' + val.slice(4);
      else if (val.length >= 3) this.value = val.slice(0, 2) + '.' + val.slice(2);
      else this.value = val;

      const currentVal = this.value;
      if (currentVal.length === 10) {
        if (isValidDate(currentVal)) {
          saveBtn.disabled = false; 
          this.style.borderColor = ''; 
        } else {
          saveBtn.disabled = true; 
          this.style.borderColor = 'red'; 
        }
      } else {
        saveBtn.disabled = true; 
        this.style.borderColor = '';
      }
    });

    if (dateInput.value.length === 10) {
        if(!isValidDate(dateInput.value)) {
            saveBtn.disabled = true;
            dateInput.style.borderColor = 'red';
        }
    }
  }

  // 4. Телефон
  const phoneInput = document.getElementById('phoneInput');
  if (phoneInput) {
    phoneInput.addEventListener('input', function() {
      let val = this.value.replace(/[^\d+]/g, ''); 
      if (val.startsWith('+')) val = '+' + val.slice(1).replace(/\+/g, '');
      else val = val.replace(/\+/g, '');
      this.value = val;
    });
  }

  window.updateFileName = function(input, displayId) {
    const display = document.getElementById(displayId);
    display.textContent = input.files.length ? input.files[0].name : 'Файл не выбран';
  };
});