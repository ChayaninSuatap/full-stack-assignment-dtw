# Free Concert Tickets

ระบบจองที่นั่งคอนเสิร์ตฟรี — **Admin** สร้าง / ลบคอนเสิร์ตและดูประวัติการจอง · **User** จอง / ยกเลิกที่นั่ง

## Setup instructions

### A. รันด้วย Docker

**1. สร้างไฟล์ `.env`**

```bash
cp .env.example .env
```

**2. ปรับค่า (ถ้าต้องการ)** — แก้ใน `.env`

| ตัวแปร          | ส่วน                                         | ค่าเริ่มต้น  |
| --------------- | -------------------------------------------- | ------------ |
| `FRONTEND_PORT` | Frontend                                     | `3000`       |
| `BACKEND_PORT`  | Backend (API)                                | `3001`       |
| `POSTGRES_PORT` | Database                                     | `5433`       |
| `NODE_ENV`      | Backend (API)                                | `production` |
| `COOKIE_SECURE` | Backend (API) — ใส่ flag `Secure` ให้ cookie | `true`       |

เปลี่ยน `BACKEND_PORT` หลัง build ไปแล้ว ต้องรัน `docker compose up --build` ใหม่ (URL ของ API ถูกฝังใน frontend ตอน build)

> [!WARNING]
> **Safari** ไม่เก็บ cookie ที่มี flag `Secure` บน `http://localhost` → login แล้วจะเด้งกลับหน้า login (Chrome / Edge / Firefox ใช้ได้ปกติ)
> ถ้าใช้ http://localhost บน Safari ให้ตั้ง `NODE_ENV=development` และ `COOKIE_SECURE=false`

**3. รัน**

ครั้งแรก (build image):

```bash
docker compose up --build
```

ครั้งถัด ๆ ไป:

```bash
docker compose up
```

**4. เข้าใช้งาน** (port ตามค่าใน `.env`)

- Frontend: http://localhost:3000
- Backend (API): http://localhost:3001

**5. Users เริ่มต้น**

| Role  | Email               | Password     |
| ----- | ------------------- | ------------ |
| ADMIN | `admin@example.com` | `Admin@1234` |
| USER  | `user1@example.com` | `User@1234`  |
| USER  | `user2@example.com` | `User@1234`  |

### B. รันบน local (ไม่ใช้ Docker)

**1. ติดตั้ง** Node.js 22+ และ local PostgreSQL

**2. สร้าง database**

```bash
createdb concert_tickets
```

**3. Copy ไฟล์ env** — จาก root ของ repo

Frontend:

```bash
cp concert-tickets-frontend/.env.example concert-tickets-frontend/.env.local
```

Backend:

```bash
cp concert-tickets-backend/.env.example concert-tickets-backend/.env
```

**4. ปรับค่าให้ตรงกับเครื่อง (ถ้าต้องการ)**

Postgres — แก้ใน `concert-tickets-backend/.env`

| ตัวแปร              | ค่าเริ่มต้น                                                        | ใช้ทำอะไร                                                                                  |
| ------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `DATABASE_URL`      | `postgres://postgres:postgres@localhost:5432/concert_tickets`      | ที่อยู่ Postgres ที่ backend ใช้ (`postgres://<user>:<password>@<host>:<port>/<database>`) |
| `TEST_DATABASE_URL` | `postgres://postgres:postgres@localhost:5432/concert_tickets_test` | Postgres สำหรับรัน test — ชื่อ database ต้องลงท้าย `_test` (ถูกล้างทุกรอบ)                 |

ถ้าอยากเปลี่ยน port ของ frontend (ค่าเริ่มต้น `3000`) ต้องแก้ 2 ที่:

- `CORS_ORIGIN` ใน `concert-tickets-backend/.env` → `http://localhost:<port ใหม่>`
- คำสั่งรัน frontend (ข้อ 7)

ถ้าอยากเปลี่ยน port ของ backend (ค่าเริ่มต้น `3001`) ต้องแก้ 2 ที่:

- `PORT` ใน `concert-tickets-backend/.env`
- `NEXT_PUBLIC_API_URL` ใน `concert-tickets-frontend/.env.local` → `http://localhost:<port ใหม่>`

**5. ติดตั้ง dependency** — จาก root ของ repo ครั้งเดียว ได้ทั้ง frontend และ backend

```bash
npm install
```

**6. Backend — สร้างตาราง + seed**

```bash
cd concert-tickets-backend
```

```bash
npm run migration:run
```

```bash
npm run seed
```

```bash
cd ..
```

**7. รันทั้งสองฝั่งพร้อมกัน** — จาก root ของ repo

```bash
npm run dev
```

ถ้าเปลี่ยน port ของ frontend ให้รันแยกทีละฝั่งแทน `npm run dev` — backend ที่ root:

```bash
npm run dev:be
```

frontend อีก terminal ใน `concert-tickets-frontend/` (แทน `3100` ด้วย port ที่ต้องการ):

```bash
npm run dev -- -p 3100
```

**8. เข้าใช้งาน** (port ตามที่ตั้งในข้อ 4)

- Frontend: http://localhost:3000
- Backend (API): http://localhost:3001

**9. Users เริ่มต้น** — สร้างจาก `npm run seed` ในข้อ 6

| Role  | Email               | Password     |
| ----- | ------------------- | ------------ |
| ADMIN | `admin@example.com` | `Admin@1234` |
| USER  | `user1@example.com` | `User@1234`  |
| USER  | `user2@example.com` | `User@1234`  |

## Test execution commands

Test ของ backend ใช้ Vitest แบ่งเป็น 2 ชุด:

- **`unit`** (`*.spec.ts`) — mock ไม่ต้องต่อฐานข้อมูล
- **`db`** (`*.db-spec.ts`) — รันกับ PostgreSQL จริงผ่าน `TEST_DATABASE_URL` (ชื่อ database ต้องลงท้าย `_test` เพราะจะถูกล้างและรัน migration ใหม่ทุกรอบ)

**เตรียมฐานข้อมูลสำหรับ `db` tests (ทำครั้งแรกครั้งเดียว):**

```bash
createdb concert_tickets_test
```

ตั้งค่า `TEST_DATABASE_URL` ใน `concert-tickets-backend/.env` ให้ตรงกับเครื่อง

**รันทั้งหมด (`unit` + `db`)** — จาก root ของ repo:

```bash
npm test
```

## Architecture overview

### ภาพรวมระบบ

โปรเจกต์จัดเป็น monorepo แยก 2 แอปหลักทำงานร่วมกับ PostgreSQL:

```text
Browser (Next.js Static SPA / Nginx)
   │  HTTP + httpOnly Cookies (credentials: "include")
   ▼
NestJS REST API (Global Guards + Zod Validation Pipe)
   │  TypeORM (Migrations + Transactions + Row Locking)
   ▼
PostgreSQL 17
```

- **`concert-tickets-frontend/`** — Next.js App Router ที่ build เป็น static SPA (`output: "export"`) ไม่มี Node.js server ฝั่งหน้าบ้าน (ใน Docker เสิร์ฟไฟล์ `out/` ด้วย Nginx) และยิง API ไปที่ NestJS โดยตรง
- **`concert-tickets-backend/`** — NestJS RESTful API เชื่อม PostgreSQL ผ่าน TypeORM (จัดการ schema ด้วย migrations เท่านั้น ไม่ใช้ `synchronize: true`)

> [!NOTE]
> **ข้อควรรู้ตอน deploy:** frontend และ API ต้องอยู่ภายใต้ site เดียวกัน (domain หลักเดียวกัน เช่น `app.example.com` กับ `api.example.com`) เพราะ auth cookie ตั้ง `SameSite=Lax` · ตั้ง `CORS_ORIGIN` ให้ตรงกับ URL ของ frontend และเนื่องจาก `NEXT_PUBLIC_API_URL` ถูกฝังในไฟล์ตอน build จึงต้อง build frontend แยกตาม environment

### การยืนยันตัวตน

ระบบใช้ **JWT เก็บใน httpOnly cookie** ที่ NestJS เป็นคน set และล้างเอง โดยแบ่งเป็น 2 token:

| Cookie | อายุเริ่มต้น | ใช้ทำอะไร |
| ------ | ----------- | --------- |
| `access_token` | `15m` | แนบไปตรวจสิทธิ์ทุก API request (เซ็นด้วย `JWT_SECRET`) |
| `refresh_token` | `7d` | ใช้ต่ออายุ session ที่ `POST /auth/refresh` เท่านั้น (เซ็นด้วย `JWT_REFRESH_SECRET`) |

Cookie ทั้งสองตัวตั้ง `HttpOnly`, `SameSite=Lax` และ `Secure` (บังคับ `true` เมื่อ `NODE_ENV=production`)

**การทำงานแต่ละขั้นตอน:**

1. **Login / Register** — `POST /auth/login` และ `POST /auth/register` ออก `access_token` + `refresh_token` เป็น cookie และคืนข้อมูล user
2. **ตรวจสิทธิ์ทุก request (Global Guards)** — ทำงาน 2 ชั้นตามลำดับ:
   - `JwtAuthGuard` ตรวจ `access_token` จาก cookie (ไม่มีหรือหมดอายุ → `401`, ข้ามเฉพาะ route ที่มี `@Public()`)
   - `RolesGuard` ตรวจ `role` จาก JWT payload เทียบกับ `@Roles()` (role ไม่ตรง → `403`, แยก endpoint ของ `ADMIN` และ `USER` ออกจากกัน)
3. **ต่ออายุอัตโนมัติ (Auto-refresh)** — เมื่อ frontend (`src/lib/api.ts`) เรียก API นอก `/auth/*` แล้วได้ `401` จะยิง `POST /auth/refresh` ให้อัตโนมัติ 1 ครั้ง (หากมีหลาย request 401 พร้อมกันจะใช้ promise เดียวกันไม่ยิงซ้อน) เพื่อออก cookie ชุดใหม่แล้วยิง request เดิมซ้ำ หาก refresh ไม่ผ่านจะจำ path เดิมไว้แล้วพาไป `/login`
4. **Logout และเพิกถอน token** — `POST /auth/logout` เพิ่ม `users.token_version` ในฐานข้อมูลและล้าง cookie ทั้งสองตัว ทำให้ `refresh_token` เก่าทั้งหมดที่ `ver` ไม่ตรงใช้ไม่ได้ทันที (ข้อจำกัด: `access_token` เดิมจะยังใช้ได้จนกว่าจะหมดอายุ เพราะตรวจแบบ stateless)
5. **เช็กสถานะฝั่งหน้าบ้าน** — Frontend ใช้ `GET /auth/me` เพื่อรู้ว่าใคร login อยู่

### โครงสร้างโปรเจกต์

```text
.
├── docker-compose.yml              # Docker Compose
├── concert-tickets-frontend/       # Next.js
│   └── src/
│       ├── app/
│       │   ├── (landing)/          # หน้าแรก
│       │   ├── (guest)/            # หน้า login, register
│       │   ├── admin/              # หน้า Admin (จัดการคอนเสิร์ต, ประวัติ)
│       │   └── user/               # หน้า User (จองที่นั่ง, ประวัติ)
│       ├── components/             # component ที่ใช้ร่วมกัน
│       ├── services/               # การเรียก API ที่ใช้ร่วมกัน
│       ├── lib/                    # API client, form schema, store
│       └── types/                  # types ของข้อมูลจาก API
└── concert-tickets-backend/        # NestJS
    └── src/
        ├── auth/                   # การยืนยันตัวตนและสิทธิ์ (JWT, Guards)
        ├── users/                  # ข้อมูลผู้ใช้
        ├── concerts/               # ข้อมูลคอนเสิร์ต
        ├── reservations/           # การจอง, ประวัติ, สถิติ
        ├── config/                 # การตั้งค่า env
        └── database/               # migrations และ seed
```

## Libraries used

### Frontend

| Library | ใช้ทำอะไร |
| ------- | --------- |
| `next`, `react` | Framework หลัก (App Router, static export) |
| `@tanstack/react-query` | เรียกและ cache ข้อมูลจาก API |
| `react-hook-form`, `@hookform/resolvers` | จัดการฟอร์ม |
| `zod` | Validate ฟอร์มฝั่ง client ให้ตรงกับ backend |
| `nanostores`, `@nanostores/persistent`, `@nanostores/react` | global states |
| `tailwindcss`, `shadcn` (`radix-ui`, `class-variance-authority`, `cn`) | Styling และ UI components พื้นฐาน |
| `lucide-react` | Icons |
| `sonner` | Toast แจ้งเตือน |

### Backend

| Library | ใช้ทำอะไร |
| ------- | --------- |
| `@nestjs/core`, `@nestjs/common`, `@nestjs/config`, `@nestjs/platform-express` | Framework สำหรับ REST API, Guards และ env config |
| `typeorm`, `@nestjs/typeorm`, `pg` | ORM เชื่อม PostgreSQL และ migrations |
| `@nestjs/jwt`, `cookie-parser`, `ms` | สร้าง/ตรวจ JWT และจัดการ httpOnly cookie |
| `bcryptjs` | Hash และตรวจสอบรหัสผ่าน |
| `zod` | Validate request body (`StandardSchemaValidationPipe`) และ env |
| `vitest`, `@vitest/coverage-v8`, `supertest` | รัน test และเก็บ coverage |
