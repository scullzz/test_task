# Test Task API (NestJS + Prisma + MySQL + MinIO)

Проект оставлен на NestJS структуре и упрощен под требования тестового.

## Что внутри

- NestJS REST API
- Prisma + MySQL
- MinIO для файлов
- JWT access token (10 минут) + refresh token
- CORS для любого домена

## Эндпоинты

- `POST /signup` — регистрация (`id`, `password`)
- `POST /signin` — вход (`id`, `password`)
- `POST /signin/new_token` — обновление пары токенов (`refreshToken`)
- `GET /info` — вернуть id пользователя (Bearer access token)
- `GET /logout` — выход с текущего устройства (Bearer access token)

Файлы (Bearer access token):

- `POST /file/upload` (`multipart/form-data`, поле `file`)
- `GET /file/list?list_size=10&page=1`
- `GET /file/:id`
- `GET /file/download/:id`
- `PUT /file/update/:id` (`multipart/form-data`, поле `file`)
- `DELETE /file/delete/:id`

## Поведение токенов

- Access token живет 10 минут.
- Refresh token используется для ротации на `/signin/new_token`.
- `logout` инвалидирует только текущую сессию/устройство.
- Сессии на других устройствах продолжают работать.

## Быстрый запуск через Docker

1. Скопировать env:
   - `cp .env.example .env`
2. Поднять сервисы:
   - `docker compose up --build`
3. API:
   - `http://localhost:5001`
4. MinIO Console:
   - `http://localhost:9001` (`minioadmin` / `minioadmin`)

## Локальный запуск

1. Поднять MySQL и MinIO
2. `cp .env.example .env`
3. Убедиться, что используется Node 20+
4. `npm install`
5. `npm run prisma:generate`
6. `npx prisma db push`
7. `npm run start:dev`
