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

ถ้าเปลี่ยน `BACKEND_PORT` หลัง build ไปแล้ว ต้องรัน `docker compose up --build` ใหม่ (URL ของ API ถูกฝังใน frontend ตอน build)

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
- Database (PostgreSQL): `postgres://postgres:postgres@localhost:5433/concert_tickets`

**5. Users เริ่มต้น**

| Role  | Email               | Password     |
| ----- | ------------------- | ------------ |
| ADMIN | `admin@example.com` | `Admin@1234` |
| USER  | `user1@example.com` | `User@1234`  |
| USER  | `user2@example.com` | `User@1234`  |

### B. รันบน local (ไม่ใช้ Docker)

**1. ติดตั้ง** Node.js 22+ และ local PostgreSQL

**2. สร้าง database**

ถ้าติดตั้ง PostgreSQL ผ่าน Homebrew ให้สร้าง role `postgres` ก่อน (Homebrew ไม่สร้างให้):

```bash
createuser -s postgres
```

แล้วสร้าง database:

```bash
createdb -U postgres concert_tickets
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
createdb -U postgres concert_tickets_test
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

| Cookie          | อายุเริ่มต้น | ใช้ทำอะไร                                                                            |
| --------------- | ------------ | ------------------------------------------------------------------------------------ |
| `access_token`  | `15m`        | แนบไปตรวจสิทธิ์ทุก API request (เซ็นด้วย `JWT_SECRET`)                               |
| `refresh_token` | `7d`         | ใช้ต่ออายุ session ที่ `POST /auth/refresh` เท่านั้น (เซ็นด้วย `JWT_REFRESH_SECRET`) |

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

| Library                                                                | ใช้ทำอะไร                                   |
| ---------------------------------------------------------------------- | ------------------------------------------- |
| `next`, `react`                                                        | Framework หลัก (App Router, static export)  |
| `@tanstack/react-query`                                                | เรียกและ cache ข้อมูลจาก API                |
| `react-hook-form`, `@hookform/resolvers`                               | จัดการฟอร์ม                                 |
| `zod`                                                                  | Validate ฟอร์มฝั่ง client ให้ตรงกับ backend |
| `nanostores`, `@nanostores/persistent`, `@nanostores/react`            | global states                               |
| `tailwindcss`, `shadcn` (`radix-ui`, `class-variance-authority`, `cn`) | Styling และ UI components พื้นฐาน           |
| `lucide-react`                                                         | Icons                                       |
| `sonner`                                                               | Toast แจ้งเตือน                             |

### Backend

| Library                                                                        | ใช้ทำอะไร                                                      |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| `@nestjs/core`, `@nestjs/common`, `@nestjs/config`, `@nestjs/platform-express` | Framework สำหรับ REST API, Guards และ env config               |
| `typeorm`, `@nestjs/typeorm`, `pg`                                             | ORM เชื่อม PostgreSQL และ migrations                           |
| `@nestjs/jwt`, `cookie-parser`, `ms`                                           | สร้าง/ตรวจ JWT และจัดการ httpOnly cookie                       |
| `bcryptjs`                                                                     | Hash และตรวจสอบรหัสผ่าน                                        |
| `zod`                                                                          | Validate request body (`StandardSchemaValidationPipe`) และ env |
| `vitest`, `@vitest/coverage-v8`, `supertest`                                   | รัน test และเก็บ coverage                                      |

## Bonus 1: Performance Optimization

เมื่อข้อมูลโตขึ้นและมี traffic สูง จุดที่รับโหลดหนักสุดคือ query ที่ดึงข้อมูลจำนวนมาก ได้แก่ **รายการคอนเสิร์ต** (`GET /concerts`), **ประวัติของ User** (`GET /me/reservations`) และ **Audit trail ของ Admin** (`GET /admin/reservations`) แนวทางรับมือแบ่งเป็น 3 ส่วน:

**1. Pagination / Infinite load (ยังไม่ได้ทำ)**

- เปลี่ยน `GET /concerts`, `GET /me/reservations` และ `GET /admin/reservations` จากการดึงทั้งหมดเป็น **cursor-based pagination** (อิง `created_at` + `id`) หรือ **infinite load** ฝั่งหน้าบ้าน เพื่อคุมขนาด response และหลีกเลี่ยงปัญหา `OFFSET` ช้าลงเมื่อข้อมูลลึกขึ้น

**2. Indexing (ใส่ครบทุกขาใน migration แล้ว)**

_เห็นผลชัด (ลด full scan / sort บนตารางที่โตเร็วหรือถูกเรียกบ่อย):_

| ตาราง              | คอลัมน์ / เงื่อนไข                                     | รองรับ Query                                                                                            | Index                                  |
| ------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `reservations`     | `(concert_id) WHERE status = 'ACTIVE'`                 | เช็กว่าคอนเสิร์ตเต็มหรือยังตอนจอง (`POST /concerts/:id/reservations`) และนับยอดจองใน `GET /admin/stats` | `IDX_reservations_concert_active`      |
| `reservations`     | `UNIQUE (user_id, concert_id) WHERE status = 'ACTIVE'` | สถานะการจองของ user ใน `GET /concerts`, กันจองซ้ำ และยกเลิก (`DELETE /concerts/:id/reservations`)       | `UQ_reservations_user_concert_active`  |
| `reservation_logs` | `(user_id, created_at)`                                | ประวัติของตัวเอง (`GET /me/reservations`) ไม่ต้องสแกนและ sort ตาราง log ที่โตเรื่อย ๆ                   | `IDX_reservation_logs_user_created_at` |
| `reservation_logs` | `(created_at)`                                         | Audit trail ทั้งหมด (`GET /admin/reservations`) อ่านเรียงตามเวลาได้ทันทีเมื่อใช้คู่กับ pagination       | `IDX_reservation_logs_created_at`      |
| `users`            | `UNIQUE (email)`                                       | Login (`POST /auth/login`) และกันอีเมลซ้ำ                                                               | `UQ_users_email`                       |

_ใส่ไว้ช่วยเสริม (ช่วยลดงานเฉพาะจุด แต่ไม่ใช่คอขวดหลัก):_

| ตาราง              | คอลัมน์ / เงื่อนไข                      | รองรับ Query                                                                                                      | Index                            |
| ------------------ | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `reservation_logs` | `(action) WHERE action = 'CANCEL'`      | นับยอดยกเลิกใน `GET /admin/stats` แบบ index-only scan (เรียกเฉพาะหน้า Admin)                                      | `IDX_reservation_logs_cancel`    |
| `concerts`         | `(created_at) WHERE deleted_at IS NULL` | รายการคอนเสิร์ต (`GET /concerts`) และผลรวมที่นั่ง (`GET /admin/stats`) — ตารางนี้มักมีจำนวนแถวน้อยกว่าตารางจองมาก | `IDX_concerts_active_created_at` |

**3. CDN**

- ปัจจุบัน Nginx (`concert-tickets-frontend/nginx.conf`) ตั้ง cache ให้ไฟล์ build ที่มี hash (`/_next/static/`) ไว้แล้ว 1 ปี (`Cache-Control: public, immutable`) ช่วยลดการโหลดซ้ำจากฝั่ง browser ไปส่วนหนึ่ง
- เนื่องจาก frontend build เป็น static files (`out/`) อยู่แล้ว เมื่อ traffic สูงขึ้นสามารถวาง **CDN** (เช่น Cloudflare / CloudFront) ข้างหน้าเพื่อกระจายไฟล์ HTML/JS/CSS ไปเสิร์ฟใกล้ผู้ใช้และลดโหลดที่ origin server ได้ทันที

## Bonus 2: Concurrency Control

กรณี 1,000 users กดจอง 10 ที่นั่งสุดท้ายใน millisecond เดียวกัน ระบบปัจจุบันป้องกัน race condition และ over-booking ไว้แล้วใน `ReservationsService.reserve` (`concert-tickets-backend/src/reservations/reservations.service.ts`) และมี concurrency test บน PostgreSQL จริง (`reservations.service.db-spec.ts`):

**สิ่งที่ทำไว้แล้วในระบบ:**

1. **Transaction + Pessimistic Row Lock (`SELECT ... FOR UPDATE`)**:
   1. ล็อกเฉพาะแถวคอนเสิร์ตนั้น (`pessimistic_write`) ทำให้ request ที่จองคอนเสิร์ตเดียวกันเข้าคิวทีละตัว (ไม่กระทบคอนเสิร์ตอื่น)
   2. เช็กว่า user จองคอนเสิร์ตนี้ไปแล้วหรือยัง (มีแล้วตอบ `409 Conflict`)
   3. นับแถว `ACTIVE` เทียบกับ `total_seats` (ไม่ได้บันทึกจำนวนการจองแยกไว้ใน DB ถ้าอยากรู้จะ scan จากตาราง `reservations` แทน · เต็มแล้วตอบ `409 Conflict`)
   4. บันทึกการจองและ log `RESERVE` — จึงจองได้พอดี 10 ที่ ที่เหลือตอบ `409 Conflict`
2. **Partial Unique Index ระดับ DB (`UQ_reservations_user_concert_active`)** — บังคับ `UNIQUE (user_id, concert_id) WHERE status = 'ACTIVE'` เป็นเกราะระดับฐานข้อมูล กัน user เดียวยิงซ้ำพร้อมกันได้เกิน 1 ที่ และยังรองรับการยกเลิกแล้วจองใหม่
3. **Conditional Update ตอนยกเลิก** — `UPDATE reservations SET status = 'CANCELLED' WHERE user_id = $1 AND concert_id = $2 AND status = 'ACTIVE'` เช็กจำนวนแถวที่ถูกอัปเดต (`affected`) กันการกดยกเลิกซ้ำแล้วเขียน log เบิ้ล

**แนวทางต่อยอดเมื่อ traffic สูงมาก (ลดคอขวด DB connection):**

- แม้ `FOR UPDATE` จะกัน over-booking ได้ 100% แต่ถ้า 1,000 requests มาพร้อมกันในคอนเสิร์ตเดียว จะมีหลาย connection รอ lock พร้อมกันจน DB connection pool เต็มได้
- **Message Queue ด้านหน้า:** ส่งคำขอจองเข้า Queue (เช่น BullMQ / Kafka) แล้วให้ worker ทยอยประมวลผลลง PostgreSQL แทนการให้ทุก request ชน DB พร้อมกัน เพื่อคุมจำนวน connection และไม่ให้ระบบล่มตอนคนแห่จองพร้อมกัน
