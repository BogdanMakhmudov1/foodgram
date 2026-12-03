from django.shortcuts import render, get_object_or_404, redirect
from django.http import JsonResponse
from django.contrib.auth.decorators import login_required
from django.core.files.base import ContentFile
from .models import Recipe, Ingredient, RecipeIngredient
import base64
import json

def index(request):
    recipes = Recipe.objects.all().order_by('-created_at')[:12]
    return render(request, 'index.html', {'recipes': recipes})

def recipe_detail(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)
    return render(request, 'recipe.html', {'recipe': recipe})

def category_view(request, cat):
    recipes = Recipe.objects.filter(category=cat).order_by('-created_at')
    return render(request, 'category.html', {'recipes': recipes, 'cat': cat})

@login_required
def create_recipe(request):
    if request.method == 'POST':
        title = request.POST.get('title')
        category = request.POST.get('category')
        description = request.POST.get('description', '')
        steps = request.POST.get('steps')

        recipe = Recipe.objects.create(
            title=title,
            category=category,
            description=description,
            steps=steps,
            author=request.user
        )

        # Картинка приходит как файл
        if request.FILES.get('image'):
            recipe.image = request.FILES['image']
            recipe.save()

        # Ингредиенты
        ingredients_json = request.POST.get('ingredients')
        if ingredients_json:
            import json
            for item in json.loads(ingredients_json):
                ing, _ = Ingredient.objects.get_or_create(name=item['name'])
                RecipeIngredient.objects.create(
                    recipe=recipe,
                    ingredient=ing,
                    amount=item['amount'],
                    unit=item['unit']
                )

        return JsonResponse({'status': 'ok', 'id': recipe.id})

    return render(request, 'create.html')

# API для автокомплита (замена localIngredients)
def api_search_ingredients(request):
    query = request.GET.get('q', '').lower()
    if query:
        ingredients = Ingredient.objects.filter(name__startswith=query)[:10]
    else:
        ingredients = Ingredient.objects.all()[:50]   # первая загрузка
    data = [{'name': i.name, 'units': i.units, 'type': i.type} for i in ingredients]
    return JsonResponse(data, safe=False)