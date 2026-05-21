# Track Flow

Веб-приложение для каталога музыки: жанры, исполнители, треки с загрузкой аудио и персональные плейлисты. Состоит из REST API на Django и одностраничного клиента на Angular.

---

## Возможности

- каталог жанров (чтение доступно всем, создание и правка — после входа);
- исполнители и треки с загрузкой аудиофайла (только для авторизованных пользователей);
- плейлисты с выбором треков и флагом публичности;
- регистрация и вход через JWT (access / refresh), выход с инвалидацией refresh-токена;
- админ-панель Django для управления данными.

---

## Технологии

| Компонент | Инструменты |
|-----------|-------------|
| Backend | Python, Django 4, Django REST Framework |
| Auth | djangorestframework-simplejwt (JWT, blacklist) |
| Database | SQLite |
| Frontend | Angular 16, TypeScript, Bootstrap 5 |
| Прочее | django-cors-headers, RxJS |

---

## Требования

- **Python** 3.10 или новее  
- **Node.js** 18 или 20 (LTS), npm  

Рекомендуется создавать виртуальное окружение Python локально (`python3 -m venv .venv`), а не переносить чужой каталог `venv`.

---

## Установка и запуск API

В корне репозитория:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

- База URL API: `http://127.0.0.1:8000/api/`  
- Админка: `http://127.0.0.1:8000/admin/` (пользователь: `python manage.py createsuperuser`)

Проверка работоспособности: `GET http://127.0.0.1:8000/api/health/` — ответ `{"status":"ok"}`.

Переменная окружения **`DJANGO_SECRET_KEY`** задаёт секретный ключ Django; если не задана, используется значение для разработки из настроек.

---

## Установка и запуск клиента

```bash
cd frontend
npm install
npm start
```

Приложение открывается по адресу `http://localhost:4200`. Адрес API настраивается в `frontend/src/environments/environment.ts` (для production — `environment.prod.ts`).

Одновременно должны быть запущены Django (порт **8000**) и Angular dev server (порт **4200**).

---

## REST API

Все пути ниже относительно префикса `/api/`. Для защищённых методов в заголовке: `Authorization: Bearer <access_token>`.

| Метод | Путь | Назначение |
|-------|------|------------|
| `GET` | `health/` | Проверка доступности сервиса |
| `POST` | `register/` | Регистрация: `username`, `email`, `password` (JSON) |
| `POST` | `login/` | Выдача токенов: `username`, `password` (JSON) |
| `POST` | `login/refresh/` | Новый access: `refresh` (JSON) |
| `POST` | `logout/` | Отзыв refresh: `refresh_token` (JSON), нужен Bearer access |
| `GET`, `POST` | `genres/` | Список / создание жанра |
| `GET`, `PUT`, `DELETE` | `genres/<id>/` | Один жанр |
| `GET`, `POST` | `artists/` | Список / создание исполнителя |
| `GET`, `POST` | `tracks/` | Список / создание трека (`multipart`: поля + файл `audio_file`) |
| `GET`, `POST` | `playlists/` | Свои плейлисты / создание (JSON: в т.ч. `track_ids`) |

Создание трека: `multipart/form-data` — как минимум `title`, `artist_id`, файл `audio_file`; при необходимости `genre_id`, `duration`, `release_date`.

---

## Тесты

```bash
source .venv/bin/activate
python manage.py test api
```

---

## Структура репозитория

```
track_flow/          конфигурация Django, маршруты, при DEBUG — раздача медиа
api/                 приложение API: модели, сериализаторы, представления
frontend/            Angular-приложение
manage.py
requirements.txt
```




