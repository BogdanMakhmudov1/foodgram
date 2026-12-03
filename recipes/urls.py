from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('recipe/<int:pk>/', views.recipe_detail, name='recipe_detail'),
    path('category/<str:cat>/', views.category_view, name='category'),
    path('create/', views.create_recipe, name='create_recipe'),
    path('api/ingredients/search/', views.api_search_ingredients, name='api_ingredients'),
]