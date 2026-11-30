# Notes API — REST API для системы заметок

## Описание проекта

Notes API — серверное REST API-приложение для создания, хранения и управления заметками.

Пользователи могут регистрироваться, авторизоваться, создавать заметки, редактировать и удалять их, а также распределять заметки по категориям.

В приложении реализована система авторизации с использованием JWT и разграничение прав доступа по ролям.

## Используемые технологии

- **Node.js** — серверная платформа.
- **Express.js** — создание REST API.
- **PostgreSQL** — реляционная база данных.
- **Prisma ORM** — взаимодействие с базой данных.
- **JWT (jsonwebtoken)** — авторизация пользователей.
- **Argon2** — хеширование паролей.
- **Zod** — проверка входящих данных.

## Структура проекта

```text
notes-api/
├── generated/
│   └── prisma/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   └── prisma.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── notes.controller.js
│   │   └── categories.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   └── error.middleware.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── notes.routes.js
│   │   └── categories.routes.js
│   ├── services/
│   │   ├── notes.service.js
│   │   └── categories.service.js
│   ├── validators/
│   │   └── auth.validator.js
│   └── server.js
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Установка и запуск

### 1. Требования

Для запуска проекта необходимы:

- Node.js версии 22 или выше.
- PostgreSQL.
- npm.

### 2. Клонирование проекта

```bash
git clone YOUR_REPOSITORY_URL
cd notes-api
```

### 3. Установка зависимостей

```bash
npm install
```

### 4. Настройка переменных окружения

Создать файл `.env` в корне проекта.

Пример содержимого:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/notes_db"
JWT_SECRET="your_secret_key_here"
```

Вместо `YOUR_PASSWORD` необходимо указать пароль пользователя PostgreSQL.

`JWT_SECRET` должен содержать собственный секретный ключ.

### 5. Создание базы данных

В PostgreSQL необходимо создать базу данных с названием:

```text
notes_db
```

### 6. Применение миграций

```bash
npm run db:generate
npm run db:migrate
```

### 7. Запуск приложения

Режим разработки:

```bash
npm run dev
```

Обычный запуск:

```bash
npm start
```

Сервер запускается на:

```text
http://localhost:3000
```

## Модели базы данных

В проекте используются три основные сущности:

- **User** — пользователи системы.
- **Note** — заметки пользователей.
- **Category** — категории заметок.

### Связи между сущностями

- Один пользователь может иметь много заметок.
- Один пользователь может создавать много категорий.
- Одна категория может содержать много заметок.
- Заметка может не иметь категории.

### ER-диаграмма

```mermaid
erDiagram
    User ||--o{ Note : creates
    User ||--o{ Category : owns
    Category o|--o{ Note : contains

    User {
        int id PK
        string name
        string email UK
        string passwordHash
        Role role
        datetime createdAt
    }

    Note {
        int id PK
        string title
        string content
        datetime createdAt
        datetime updatedAt
        int userId FK
        int categoryId FK
    }

    Category {
        int id PK
        string name
        int userId FK
    }
```

## API Endpoints

Все запросы и ответы используют формат JSON.

### 1. Авторизация

| Метод | Маршрут | Описание |
|---|---|---|
| POST | `/api/auth/register` | Регистрация пользователя |
| POST | `/api/auth/login` | Авторизация пользователя |
| GET | `/api/auth/me` | Информация об авторизации |
| GET | `/api/auth/admin` | Проверка доступа администратора |

#### Регистрация

`POST /api/auth/register`

Пример запроса:

```json
{
  "name": "Ruslan",
  "email": "ruslan@test.com",
  "password": "Test123456"
}
```

Успешный ответ: `201 Created`.

#### Авторизация

`POST /api/auth/login`

Пример запроса:

```json
{
  "email": "ruslan@test.com",
  "password": "Test123456"
}
```

Успешный ответ: `200 OK`.

В ответе возвращается JWT-токен.

Для защищённых маршрутов необходимо передавать заголовок:

```text
Authorization: Bearer YOUR_TOKEN
```

### 2. Заметки

| Метод | Маршрут | Описание |
|---|---|---|
| GET | `/api/notes` | Получить все свои заметки |
| GET | `/api/notes/:id` | Получить заметку по ID |
| POST | `/api/notes` | Создать заметку |
| PATCH | `/api/notes/:id` | Изменить заметку |
| DELETE | `/api/notes/:id` | Удалить заметку |

Все маршруты заметок требуют авторизации.

Пример создания заметки:

`POST /api/notes`

```json
{
  "title": "Изучение Node.js",
  "content": "Изучаю Express, Prisma и PostgreSQL",
  "categoryId": 1
}
```

Успешный ответ: `201 Created`.

### 3. Категории

| Метод | Маршрут | Описание |
|---|---|---|
| GET | `/api/categories` | Получить список категорий |
| GET | `/api/categories/:id` | Получить категорию с заметками |
| POST | `/api/categories` | Создать категорию |

Все маршруты категорий требуют авторизации.

Пример создания категории:

`POST /api/categories`

```json
{
  "name": "Работа"
}
```

Успешный ответ: `201 Created`.

## Авторизация и безопасность

В проекте реализованы:

- Регистрация и авторизация пользователей.
- Хеширование паролей с помощью Argon2.
- Создание JWT-токенов со сроком действия 1 час.
- Проверка JWT через middleware `requireAuth`.
- Проверка ролей через middleware `requireRole`.
- Разграничение прав пользователей и администраторов.
- Проверка принадлежности заметок конкретному пользователю.
- Валидация входящих данных с помощью Zod.
- Централизованная обработка ошибок.

Пароли пользователей хранятся в виде хешей. Секретные данные не возвращаются в ответах API.

## HTTP-статусы

| Код | Значение |
|---|---|
| 200 | Успешный запрос |
| 201 | Ресурс успешно создан |
| 400 | Ошибка проверки данных |
| 401 | Требуется авторизация |
| 403 | Недостаточно прав |
| 404 | Ресурс не найден |
| 409 | Конфликт данных |
| 500 | Внутренняя ошибка сервера |

## Проверка API

Для проверки запросов можно использовать Thunder Client или Postman.

Проверены следующие сценарии:

- Регистрация нового пользователя.
- Авторизация с правильными