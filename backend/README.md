# Campaign Management REST API

Express + PostgreSQL API for campaign management with JWT auth.

## Features
- `POST /auth/login` for JWT authentication
- Protected campaign endpoints with bearer token
- Full CRUD campaign endpoints
- Soft delete (`deleted_at`) on delete
- Input validation with descriptive errors
- Rate limiting: 100 requests/minute per IP
- OpenAPI spec: `openapi.yaml`

## Setup
1. Copy env file:
   - `cp .env.example .env`
2. Create PostgreSQL database and run schema:
   - `psql -d campaign_db -f schema.sql`
3. Install dependencies:
   - `npm install`
4. Start API:
   - `npm run dev`

## Default login user
- email: `admin@agency.com`
- password: `password`

## Endpoints
- `POST /auth/login`
- `GET /campaigns`
- `POST /campaigns`
- `GET /campaigns/:id`
- `PUT /campaigns/:id`
- `DELETE /campaigns/:id` (soft delete)

## Example auth header
`Authorization: Bearer <access_token>`
