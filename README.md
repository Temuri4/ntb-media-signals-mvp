# Pulse Archive Core

Архив аналитических карточек на базе KANON v1.1.

## Быстрый старт

```bash
# Установка зависимостей
npm install

# Валидация данных
npm run validate

# Запуск dev-сервера
npm run dev

# Сборка
npm run build
```

## Настройка

Создайте файл `.env.local`:

```env
ADMIN_PASSWORD=your-secure-password
```

## Структура проекта

```
data/
  items/              # JSON-файлы карточек
    2026-01-14_0001.json
    ...
  dictionaries/
    rubrics.json      # Справочник рубрик
    tags.json         # Справочник тегов

app/
  page.tsx            # Главная
  item/[id]/page.tsx  # Карточка
  rubric/[slug]/      # Рубрика
  tag/[tag]/          # Тег
  search/             # Поиск
  admin/              # Админка

lib/
  types.ts            # TypeScript типы
  items.ts            # Работа с данными
  validation.ts       # Валидация + DoD
```

## Добавление карточек

### Через админку

1. Перейдите на `/admin`
2. Введите пароль (ADMIN_PASSWORD)
3. Нажмите "Новая карточка"
4. Заполните форму, следя за Definition of Done
5. Сохраните как CANDIDATE или ARCHIVE

### Вручную (JSON)

Создайте файл `data/items/YYYY-MM-DD_XXXX.json`:

```json
{
  "id": "2026-01-14_0001",
  "title": "Заголовок карточки",
  "summary": [
    "Первая строка содержания.",
    "Вторая строка.",
    "Третья строка."
  ],
  "status": "ARCHIVE",
  "rubric": "transport",
  "tags": ["signal", "railway", "logistics"],
  "date_publish": "2026-01-14",
  "created_at": "2026-01-14T10:00:00Z",
  "updated_at": "2026-01-14T10:00:00Z",
  "sources": [
    {
      "title": "Название источника",
      "url": "https://example.com/article",
      "accessed_at": "2026-01-14",
      "source_type": "media",
      "is_primary": true
    }
  ],
  "visibility": "public"
}
```

## ID генерация

Формат: `YYYY-MM-DD_XXXX`

- `YYYY-MM-DD` — дата публикации
- `XXXX` — порядковый номер за день (0001, 0002, ...)

ID генерируется автоматически при создании через админку.

## KANON v1.1 правила

### ARCHIVE требования

- **summary**: 3-7 строк (string[])
- **tags**: 3-10 тегов
  - Ровно 1 type-тег (signal, doc, case, visual, retro)
  - 1-2 topic-тега
- **sources**: минимум 1, один is_primary=true

### Supersedes (замена)

Если новая карточка заменяет старую:

```json
"relations": [
  { "type": "supersedes", "target_id": "2026-01-13_0001" }
]
```

Старая карточка автоматически покажет "Заменена более новой версией".

## Валидация

```bash
npm run validate
```

Проверяет:
- Все JSON-файлы парсятся
- Обязательные поля присутствуют
- Рубрики существуют в справочнике
- ARCHIVE соответствует правилам KANON v1.1

## CI

GitHub Actions запускается на push/PR:

1. `npm ci`
2. `npm run validate`
3. `npm run build`

## Telegram интеграция

В админке доступны кнопки:
- **Copy Item URL** — копирует URL карточки
- **Copy Telegram Update** — копирует текст:
  `"Update: карточка в архиве → https://<domain>/item/<id>"`

## Деплой

Рекомендуется pm2 + nginx:

```bash
npm run build
pm2 start npm --name "pulse-archive" -- start
```

## Лицензия

MIT
