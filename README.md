# Free Concert Tickets

ระบบจองที่นั่งคอนเสิร์ตฟรี — **Admin** สร้าง/ลบคอนเสิร์ตและดูประวัติการจอง, **User** จอง/ยกเลิกที่นั่ง

| ส่วน | เทคโนโลยี | โฟลเดอร์ |
|---|---|---|
| Backend | NestJS (RESTful API) | [`concert-tickets-backend/`](concert-tickets-backend) |
| Frontend | Next.js (App Router) + Tailwind CSS | [`concert-tickets-frontend/`](concert-tickets-frontend) |
| Database | PostgreSQL + TypeORM (migrations) | — |

---

## Prerequisites

- **Node.js 22+** (ขั้นต่ำ 20.9) และ npm
- **PostgreSQL** (สำหรับรันแบบ local) หรือ **Docker + Docker Compose**

---

## Quick start (Docker)

> 🚧 ยังไม่พร้อม — จะเพิ่ม `docker-compose.yml` + `Dockerfile` ใน Phase 4

```bash
docker compose up --build
```

---

## รันแบบ local (development)

ทั้งสองฝั่ง default ใช้ port `3000` → รัน **backend ที่ 3001** และ **frontend ที่ 3000**

### Quick start (local) — รันทีเดียวทั้งคู่

ครั้งแรกให้ทำข้อ 1–3 ด้านล่างก่อน (DB, `.env`, `npm install`, migration) และติดตั้ง `concurrently` ที่ root:

```bash
npm install
```

จากนั้นรันที่ root ของ repo:

```bash
npm run dev
```

รัน backend (watch) + frontend พร้อมกันในหน้าต่างเดียว log มี prefix `[be]` / `[fe]` · `Ctrl+C` ครั้งเดียวปิดทั้งคู่ · ถ้าตัวใดตัวหนึ่งพัง อีกตัวจะปิดตาม

| คำสั่ง (root) | ใช้ทำอะไร |
|---|---|
| `npm run dev` | รัน backend + frontend |
| `npm run dev:be` / `npm run dev:fe` | รันทีละฝั่ง |
| `npm test` | unit tests ของ backend |
| `npm run lint` | lint ทั้งสองฝั่ง |

ด้านล่างคือขั้นตอนเตรียมเครื่องครั้งแรก และวิธีรันแยกทีละฝั่ง

### 1. Database

ใช้ PostgreSQL บนเครื่อง (เช่น Homebrew: `brew services start postgresql`)

```bash
createdb concert_tickets
createdb concert_tickets_test
```

### 2. Backend — http://localhost:3001

```bash
cd concert-tickets-backend
npm install
```

```bash
cp .env.example .env   # แก้ DATABASE_URL ให้ตรง user/password ของ Postgres บนเครื่อง
```

```bash
npm run migration:run
```

```bash
npm run start:dev
```

<!-- TODO: เมื่อมี seed แล้ว เพิ่ม `npm run seed` -->

Env ทั้งหมดถูก validate ตอน start (Zod) — ขาดตัวไหนแอปจะไม่ขึ้นและบอกชื่อตัวแปร

| ตัวแปร | ตัวอย่าง | ใช้ทำอะไร |
|---|---|---|
| `PORT` | `3001` | port ของ API |
| `DATABASE_URL` | `postgres://postgres:postgres@localhost:5432/concert_tickets` | ต่อ Postgres |
| `JWT_SECRET` | `openssl rand -hex 32` | เซ็น JWT (≥ 16 ตัวอักษร) |
| `JWT_EXPIRES_IN` | `1d` | อายุ token |
| `CORS_ORIGIN` | `http://localhost:3000` | origin ของ frontend (คั่นด้วย `,` ได้หลายอัน) |

| คำสั่ง | ใช้ทำอะไร |
|---|---|
| `npm run start:dev` | dev + watch mode |
| `npm run build` แล้ว `npm run start:prod` | build แล้วรันแบบ production |
| `npm run lint` | lint ด้วย oxlint |
| `npm run migration:run` | build แล้วรัน migration ที่ค้าง |
| `npm run migration:revert` | ย้อน migration ล่าสุด |
| `npm run migration:show` | ดูสถานะ migration |
| `npm run migration:generate -- src/database/migrations/<Name>` | สร้าง migration จาก entity ที่เปลี่ยน |

> Migration CLI รันกับโค้ดที่ build แล้ว (`dist/database/data-source.js`) — ทุกคำสั่ง `migration:*` จึง build ให้ก่อนเสมอ ไม่ใช้ `synchronize`

Error ทุกตัวตอบรูปแบบเดียวกัน: `{ "statusCode": 404, "message": "...", "error": "Not Found" }` (validation error → `message` เป็น array)

### 3. Frontend — http://localhost:3000

เปิด terminal ใหม่:

```bash
cd concert-tickets-frontend
npm install
```

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:3001
```

```bash
npm run dev
```

| คำสั่ง | ใช้ทำอะไร |
|---|---|
| `npm run dev` | dev server |
| `npm run build` แล้ว `npm run start` | build แล้วรันแบบ production |
| `npm run lint` | lint ด้วย ESLint |

---

## Tests (backend)

```bash
cd concert-tickets-backend
```

```bash
npm test
```

| คำสั่ง | ใช้ทำอะไร |
|---|---|
| `npm test` | unit tests (Vitest) |
| `npm run test:e2e` | e2e tests (ต้องเปิด Postgres + มี `.env`) |
| `npm run test:cov` | unit tests + coverage |

---

## Test accounts

> 🚧 จะเพิ่มหลังทำ seed script (admin 1 คน + user 2 คน)
