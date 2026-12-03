from django.db import models
from django.contrib.auth.models import User

class Ingredient(models.Model):
    name = models.CharField(max_length=200, unique=True, verbose_name="Название")
    units = models.JSONField(default=list, verbose_name="Единицы измерения")
    type = models.CharField(max_length=20, default='solid', verbose_name="Тип")

    def __str__(self):
        return self.name

class Recipe(models.Model):
    CATEGORY_CHOICES = [
        ('desserts', 'Десерты'), ('drinks', 'Напитки'),
        ('hot', 'Горячие блюда'), ('soups', 'Супы'),
        ('salads', 'Салаты'), ('bakery', 'Выпечка'),
        ('snacks', 'Закуски'), ('breakfast', 'Завтраки'),
    ]

    title = models.CharField(max_length=300, verbose_name="Название")
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    description = models.TextField(blank=True)
    steps = models.TextField(verbose_name="Шаги")
    image = models.ImageField(upload_to='recipes/', blank=True, null=True)
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='recipes')
    created_at = models.DateTimeField(auto_now_add=True)
    
    likes = models.ManyToManyField(User, related_name='liked_recipes', blank=True)
    saved_by = models.ManyToManyField(User, related_name='saved_recipes', blank=True)

    def __str__(self):
        return self.title

class RecipeIngredient(models.Model):
    recipe = models.ForeignKey(Recipe, on_delete=models.CASCADE, related_name='ingredients')
    ingredient = models.ForeignKey(Ingredient, on_delete=models.CASCADE)
    amount = models.FloatField()
    unit = models.CharField(max_length=20)