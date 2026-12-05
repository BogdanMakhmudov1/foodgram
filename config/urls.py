from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.contrib.auth import views as auth_views
from recipes import views as recipe_views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', recipe_views.index, name='index'),
    path('category/<str:cat>/', recipe_views.category_view, name='category'),
    path('recipe/<int:pk>/', recipe_views.recipe_detail, name='recipe_detail'),
    path('create/', recipe_views.create_recipe, name='create_recipe'),
    path('edit/<int:pk>/', recipe_views.edit_recipe, name='edit_recipe'),
    path('recipe/<int:pk>/delete/', recipe_views.delete_recipe, name='delete_recipe'),
    path('recipe/<int:pk>/like/', recipe_views.toggle_like, name='toggle_like'),
    path('recipe/<int:pk>/save/', recipe_views.toggle_save, name='toggle_save'),
    path('saved/', recipe_views.saved_recipes, name='saved'),
    path('liked/', recipe_views.liked_recipes, name='liked'),
    path('search/', recipe_views.search_page, name='search_page'),
    path('api/ingredients/search/', recipe_views.api_search_ingredients, name='api_ingredients'),
    path('api/search/', recipe_views.api_search_recipes, name='api_search'),

    path('login/', auth_views.LoginView.as_view(template_name='login.html'), name='login'),
    path('logout/', auth_views.LogoutView.as_view(), name='logout'),
    path('register/', include('accounts.urls')),
    path('', include('accounts.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)