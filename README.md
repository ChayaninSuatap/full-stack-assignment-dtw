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
