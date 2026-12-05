from django.shortcuts import render, get_object_or_404, redirect
from django.http import JsonResponse
from django.contrib.auth.decorators import login_required
from django.core.files.base import ContentFile
from .models import Recipe, Ingredient, RecipeIngredient
from django.db.models import Q
import json


def index(request):
    recipes = Recipe.objects.all().order_by('-created_at')[:12]
    return render(request, 'index.html', {'recipes': recipes})


def recipe_detail(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)
    is_liked = request.user.is_authenticated and request.user in recipe.likes.all()
    is_saved = request.user.is_authenticated and request.user in recipe.saved_by.all()
    return render(request, 'recipe.html', {
        'recipe': recipe,
        'is_liked': is_liked,
        'is_saved': is_saved,
    })


def category_view(request, cat):
    recipes = Recipe.objects.filter(category=cat).order_by('-created_at')
    return render(request, 'category.html', {'recipes': recipes, 'cat': cat})


@login_required
def create_recipe(request):
    if request.method == 'POST':
        recipe = Recipe.objects.create(
            title=request.POST.get('title'),
            category=request.POST.get('category'),
            description=request.POST.get('description', ''),
            steps=request.POST.get('steps'),
            author=request.user
        )
        if request.FILES.get('image'):
            recipe.image = request.FILES['image']
            recipe.save()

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

@login_required
@login_required
def edit_recipe(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)
    if recipe.author != request.user:
        return redirect('recipe_detail', pk=pk)

    if request.method == 'POST':
        recipe.title = request.POST.get('title')
        recipe.category = request.POST.get('category')
        recipe.description = request.POST.get('description', '')
        recipe.steps = request.POST.get('steps')

        if request.FILES.get('image'):
            recipe.image = request.FILES['image']
        recipe.save()

        # Пересохраняем ингредиенты
        recipe.ingredients.all().delete()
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

    return render(request, 'edit.html', {'recipe': recipe})

@login_required
def delete_recipe(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)
    if recipe.author == request.user:
        recipe.delete()
    return redirect('index')


@login_required
def toggle_like(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)
    if request.user in recipe.likes.all():
        recipe.likes.remove(request.user)
        liked = False
    else:
        recipe.likes.add(request.user)
        liked = True
    return JsonResponse({'liked': liked})


@login_required
def toggle_save(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)
    if request.user in recipe.saved_by.all():
        recipe.saved_by.remove(request.user)
        saved = False
    else:
        recipe.saved_by.add(request.user)
        saved = True
    return JsonResponse({'saved': saved})


@login_required
def saved_recipes(request):
    recipes = request.user.saved_recipes.all().order_by('-created_at')
    return render(request, 'saved.html', {'recipes': recipes})


@login_required
def liked_recipes(request):
    recipes = request.user.liked_recipes.all().order_by('-created_at')
    return render(request, 'liked.html', {'recipes': recipes})


def search_page(request):
    q = request.GET.get('q', '').strip()
    recipes = []
    if q:
        recipes = Recipe.objects.filter(
            Q(title__icontains=q) | Q(description__icontains=q)
        )
    return render(request, 'search.html', {'recipes': recipes, 'q': q})


def api_search_ingredients(request):
    query = request.GET.get('q', '').lower()
    if query:
        ingredients = Ingredient.objects.filter(name__startswith=query)[:10]
    else:
        ingredients = Ingredient.objects.all()[:50]
    data = [{'name': i.name, 'units': i.units, 'type': i.type} for i in ingredients]
    return JsonResponse(data, safe=False)

def api_search_recipes(request):
    q = request.GET.get('q', '').strip()
    if not q:
        return JsonResponse([], safe=False)
    recipes = Recipe.objects.filter(title__icontains=q)[:10]
    data = [{'id': r.id, 'title': r.title, 'description': r.description, 'image': r.image.url if r.image else ''} for r in recipes]
    return JsonResponse(data, safe=False)