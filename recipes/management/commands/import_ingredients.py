import json
from pathlib import Path
from django.core.management.base import BaseCommand
from recipes.models import Ingredient

class Command(BaseCommand):
    help = 'Импорт ингредиентов из data/ingredients.json'

    def handle(self, *args, **options):
        json_path = Path('data/ingredients.json')
        if not json_path.exists():
            self.stdout.write(self.style.ERROR('Файл data/ingredients.json не найден'))
            return

        with open(json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)

        created = 0
        for item in data:
            obj, was_created = Ingredient.objects.get_or_create(
                name=item['name'].lower(),
                defaults={'units': item.get('units', []), 'type': item.get('type', 'solid')}
            )
            if was_created:
                created += 1

        self.stdout.write(self.style.SUCCESS(f'Импортировано {created} ингредиентов'))