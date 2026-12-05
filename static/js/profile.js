{% extends 'base.html' %}
{% load static %}

{% block title %}Профиль — Foodgram{% endblock %}

{% block content %}
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css">
<script src="https://cdn.jsdelivr.net/npm/flatpickr"></script>
<script src="https://npmcdn.com/flatpickr/dist/l10n/ru.js"></script>

<h1 class="title">Мой профиль</h1>

<div id="viewMode" class="auth-form">
  {% if profile.avatar %}
    <img src="{{ profile.avatar.url }}" id="viewAvatar" class="profile-avatar" data-border="{{ profile.avatar_border|default:'#e67700' }}">
  {% else %}
    <img src="https://via.placeholder.com/150?text=User" id="viewAvatar" class="profile-avatar" data-border="{{ profile.avatar_border|default:'#e67700' }}">
  {% endif %}

  <h2>{{ user.username }}</h2>
  <p>Email: {{ user.email }}</p>
  <p>Телефон: {{ profile.phone|default:'Не указан' }}</p>
  <p>Дата рождения: {{ profile.birthdate|date:"d.m.Y"|default:'Не указана' }}</p>

  <button type="button" id="editBtn" class="cat-btn" style="margin-top:20px;">✏️ Редактировать профиль</button>
</div>

<form id="editMode" class="auth-form" method="post" enctype="multipart/form-data" style="display:none; margin-top:20px;">
  {% csrf_token %}
  <label class="custom-file-upload">
    <input type="file" name="avatar" accept="image/*" onchange="updateFileName(this, 'avatarNameDisplay')">
    <div class="file-upload-text"><span>👤</span> Загрузить аватарку</div>
    <div class="file-name" id="avatarNameDisplay">Файл не выбран</div>
  </label>

  <label style="display:block; margin-top:10px; font-size:0.9rem;">Цвет рамки:</label>
  <select name="avatar_border">
    <option value="#e67700" {% if profile.avatar_border == '#e67700' %}selected{% endif %}>Оранжевая</option>
    <option value="#22d3ee" {% if profile.avatar_border == '#22d3ee' %}selected{% endif %}>Бирюзовая</option>
    <option value="#333333" {% if profile.avatar_border == '#333333' %}selected{% endif %}>Тёмная</option>
    <option value="#d32f2f" {% if profile.avatar_border == '#d32f2f' %}selected{% endif %}>Красная</option>
  </select>

  <input type="text" name="username" value="{{ user.username }}" placeholder="Имя" required>
  <input type="email" name="email" value="{{ user.email }}" placeholder="Email" required>
  <input type="tel" name="phone" id="phoneInput" value="{{ profile.phone|default:'' }}" placeholder="+7 (999) 000-00-00" maxlength="18">

  <div class="birthdate-wrapper">
    <label for="id_birthdate">Дата рождения:</label>
    <div class="birthdate-field">
      <input type="text" name="birthdate" id="id_birthdate" value="{{ profile.birthdate|date:'d.m.Y' }}" placeholder="ДД.ММ.ГГГГ" autocomplete="off" style="border: 2px solid var(--border); border-radius: 10px; padding: 12px; width: 100%;">
      <button type="button" id="calendarBtn" class="birthdate-calendar-btn">📅</button>
    </div>
  </div>

  <div style="display: flex; gap: 10px; margin-top: 15px;">
    <button type="button" id="cancelBtn" class="cat-btn" style="background:#666;">Отмена</button>
    <button type="submit" class="cat-btn">Сохранить</button>
  </div>
</form>

<h2>Рецепты автора</h2>
<div class="cards cards--my">
  {% for recipe in recipes %}
  <a href="{% url 'recipe_detail' recipe.id %}?no_intro=1" class="card" style="text-decoration:none; color:inherit;">
    {% if recipe.image %}
      <img src="{{ recipe.image.url }}" alt="{{ recipe.title }}">
    {% else %}
      <img src="https://via.placeholder.com/400x300?text=Recipe" alt="{{ recipe.title }}">
    {% endif %}
    <div class="card-body">
      <h3>{{ recipe.title }}</h3>
      <p>{{ recipe.description }}</p>
    </div>
  </a>
  {% empty %}
  <p class="empty-recipes">Пока нет рецептов.</p>
  {% endfor %}
</div>

<script>
  document.addEventListener('DOMContentLoaded', () => {
    const av = document.getElementById('viewAvatar');
    if (av && av.dataset.border) {
      av.style.border = `4px solid ${av.dataset.border}`;
    }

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

    const calendarInput = document.getElementById('id_birthdate');
    const calendarBtn = document.getElementById('calendarBtn');
    if (calendarInput && typeof flatpickr !== 'undefined') {
      const fp = flatpickr(calendarInput, {
        locale: 'ru',
        dateFormat: 'd.m.Y',
        maxDate: 'today',
        allowInput: true,
      });
      if (calendarBtn) calendarBtn.addEventListener('click', () => fp.open());

      calendarInput.addEventListener('input', function() {
        let val = this.value.replace(/\D/g, '');
        if (val.length > 8) val = val.slice(0, 8);
        if (val.length >= 5) this.value = val.slice(0, 2) + '.' + val.slice(2, 4) + '.' + val.slice(4);
        else if (val.length >= 3) this.value = val.slice(0, 2) + '.' + val.slice(2);
        else this.value = val;
      });
    }

    const phoneInput = document.getElementById('phoneInput');
    if (phoneInput) {
      phoneInput.addEventListener('input', function() {
        let val = this.value.replace(/[^\d+]/g, ''); 
        if (val.startsWith('+')) val = '+' + val.slice(1).replace(/\+/g, '');
        else val = val.replace(/\+/g, '');
        this.value = val;
      });
    }
  });

  function updateFileName(input, displayId) {
    const display = document.getElementById(displayId);
    display.textContent = input.files.length ? input.files[0].name : 'Файл не выбран';
  }
</script>
{% endblock %}