from django.shortcuts import render, redirect
from django.contrib.auth.models import User
from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from .models import Profile
from recipes.models import Recipe


def register_view(request):
    if request.method == 'POST':
        username = request.POST.get('username')
        email = request.POST.get('email')
        password = request.POST.get('password')

        if User.objects.filter(username=username).exists():
            return render(request, 'register.html', {'error': 'Имя занято'})

        user = User.objects.create_user(username=username, email=email, password=password)
        Profile.objects.create(user=user)
        login(request, user)
        return redirect('index')

    return render(request, 'register.html')


@login_required
def profile_view(request):
    profile, _ = Profile.objects.get_or_create(user=request.user)
    # Только рецепты ТЕКУЩЕГО пользователя!
    recipes = request.user.recipes.all().order_by('-created_at') 

    if request.method == 'POST':
        request.user.username = request.POST.get('username', request.user.username)
        request.user.email = request.POST.get('email', request.user.email)
        request.user.save()

        profile.phone = request.POST.get('phone', '')
        profile.avatar_border = request.POST.get('avatar_border', '#e67700')
        
        birthdate = request.POST.get('birthdate', '')
        if birthdate:
            from datetime import datetime
            try:
                profile.birthdate = datetime.strptime(birthdate, '%d.%m.%Y').date()
            except ValueError:
                pass # Если неверная дата, не сохраняем
                
        if request.FILES.get('avatar'):
            profile.avatar = request.FILES['avatar']
        
        profile.save()
        return redirect('profile')

    return render(request, 'profile.html', {'profile': profile, 'recipes': recipes})

@login_required
def account_view(request):
    recipes = request.user.recipes.all().order_by('-created_at')
    saved_count = request.user.saved_recipes.count()
    return render(request, 'acaunt.html', {'recipes': recipes, 'saved_count': saved_count})