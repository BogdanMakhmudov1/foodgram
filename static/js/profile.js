document.addEventListener('DOMContentLoaded', () => {
  // 1. Цвет рамки аватарки
  const av = document.getElementById('viewAvatar');
  if (av && av.dataset.border) {
    av.style.border = `4px solid ${av.dataset.border}`;
  }

  // 2. Переключение форм
  const editBtn = document.getElementById('editBtn');
  const editMode = document.getElementById('editMode');
  const viewMode = document.getElementById('viewMode');
  const cancelBtn = document.getElementById('cancelBtn');

  if (editBtn) editBtn.addEventListener('click', () => {
    viewMode.style.display = 'none';
    editMode.style.display = 'block';
  });

  if (cancelBtn) cancelBtn.addEventListener('click', () => {
    editMode.style.display = 'none';
    viewMode.style.display = 'block';
  });

  // 3. Проверка даты и блокировка кнопки
  const dateInput = document.getElementById('id_birthdate');
  const saveBtn = document.querySelector('#editMode button[type="submit"]');

  function isValidDate(dateString) {
    // Проверка формата ДД.ММ.ГГГГ
    if (!/^(0[1-9]|[12]\d|3[01])\.(0[1-9]|1[0-2])\.\d{4}$/.test(dateString)) return false;
    
    const parts = dateString.split('.');
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);
    
    // Проверка, существует ли такой день в месяце
    const daysInMonth = new Date(year, month, 0).getDate();
    if (day > daysInMonth) return false;
    
    return true;
  }

  if (dateInput && saveBtn) {
    // Проверяем при каждом вводе
    dateInput.addEventListener('input', function() {
      // Маска для ввода (только цифры и точки)
      let val = this.value.replace(/\D/g, '');
      if (val.length > 8) val = val.slice(0, 8);
      if (val.length >= 5) this.value = val.slice(0, 2) + '.' + val.slice(2, 4) + '.' + val.slice(4);
      else if (val.length >= 3) this.value = val.slice(0, 2) + '.' + val.slice(2);
      else this.value = val;

      // Проверка и блокировка кнопки
      const currentVal = this.value;
      if (currentVal.length === 10) {
        if (isValidDate(currentVal)) {
          saveBtn.disabled = false; // Разблокируем
          this.style.borderColor = ''; // Убираем красную рамку
        } else {
          saveBtn.disabled = true; // Блокируем
          this.style.borderColor = 'red'; // Красная рамка
        }
      } else {
        saveBtn.disabled = true; // Если дата не дописана — блокируем
        this.style.borderColor = '';
      }
    });

    // Первичная проверка при загрузке страницы (если дата уже была)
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