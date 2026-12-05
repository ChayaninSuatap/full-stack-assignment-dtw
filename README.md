# Free Concert Tickets

ระบบจองที่นั่งคอนเสิร์ตฟรี — **Admin** สร้าง/ลบคอนเสิร์ตและดูประวัติการจอง, **User** จอง/ยกเลิกที่นั่ง

| ส่วน | เทคโนโลยี | โฟลเดอร์ |
|---|---|---|
| Backend | NestJS (RESTful API) | [`concert-tickets-backend/`](concert-tickets-backend) |
| Frontend | Next.js (App Router, static export = pure SPA) + Tailwind CSS | [`concert-tickets-frontend/`](concert-tickets-frontend) |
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

ครั้งแรกให้ทำข้อ 1–3 ด้านล่างก่อน (DB, `.env`, `npm install`, migration, seed) และติดตั้ง `concurrently` ที่ root:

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

```bash
npm run seed   # สร้าง test accounts (ดู "Test accounts") — รันซ้ำได้ ไม่สร้างซ้ำ
```

Env ทั้งหมดถูก validate ตอน start (Zod) — ขาดตัวไหนแอปจะไม่ขึ้นและบอกชื่อตัวแปร

| ตัวแปร | ตัวอย่าง | ใช้ทำอะไร |
|---|---|---|
| `PORT` | `3001` | port ของ API |
| `DATABASE_URL` | `postgres://postgres:postgres@localhost:5432/concert_tickets` | ต่อ Postgres |
| `JWT_SECRET` | `openssl rand -hex 32` | เซ็น access token แบบ HS256 (≥ 32 ตัวอักษร) |
| `JWT_EXPIRES_IN` | `15m` | อายุ access token (ตัวเลข + `s`/`m`/`h`/`d`) — สั้น ๆ เพราะ refresh token ต่อให้ |
| `JWT_REFRESH_SECRET` | `openssl rand -hex 32` | เซ็น refresh token (≥ 32 ตัวอักษร, **ต้องไม่ซ้ำ** `JWT_SECRET`) |
| `JWT_REFRESH_EXPIRES_IN` | `7d` | อายุ refresh token = ไม่ได้ใช้งานนานเท่านี้แล้วต้อง login ใหม่ |
| `COOKIE_SECURE` | `false` | ส่ง auth cookie เฉพาะ HTTPS (`true` ใน production ที่เป็น HTTPS) |
| `CORS_ORIGIN` | `http://localhost:3000` | origin ของ frontend (คั่นด้วย `,` ได้หลายอัน) — browser เรียก API ตรงพร้อม cookie จึงต้องระบุ origin |

| คำสั่ง | ใช้ทำอะไร |
|---|---|
| `npm run start:dev` | dev + watch mode |
| `npm run build` แล้ว `npm run start:prod` | build แล้วรันแบบ production |
| `npm run lint` | lint ด้วย oxlint |
| `npm run migration:run` | build แล้วรัน migration ที่ค้าง |
| `npm run migration:revert` | ย้อน migration ล่าสุด |
| `npm run migration:show` | ดูสถานะ migration |
| `npm run migration:generate -- src/database/migrations/<Name>` | สร้าง migration จาก entity ที่เปลี่ยน |
| `npm run seed` | build แล้วสร้าง test accounts (ข้าม email ที่มีอยู่แล้ว) |

> Migration CLI รันกับโค้ดที่ build แล้ว (`dist/database/data-source.js`) — ทุกคำสั่ง `migration:*` จึง build ให้ก่อนเสมอ ไม่ใช้ `synchronize`

Error ทุกตัวตอบรูปแบบเดียวกัน: `{ "statusCode": 404, "message": "...", "error": "Not Found" }` (validation error → `message` เป็น array)

#### API endpoints

ทุก route ต้องมี auth cookie (`access_token`) ที่ได้จาก login / register ยกเว้นที่ระบุว่า Public

| Method | Path | Role | คำอธิบาย |
|---|---|---|---|
| `GET` | `/health` | Public | health check |
| `POST` | `/auth/register` | Public | สมัคร + login ให้เลย (set cookie) — สร้าง role `USER` เสมอ · email ซ้ำ → `409` |
| `POST` | `/auth/login` | Public | set auth cookie + คืน `{ user }` · ผิด → `401` |
| `POST` | `/auth/refresh` | Public | ใช้ `refresh_token` cookie ออก access + refresh token ใหม่ + คืน `{ user }` · หมดอายุ / ถูก logout ไปแล้ว → `401` และลบ cookie |
| `POST` | `/auth/logout` | Public | ยกเลิก refresh token ทุกตัวของ user + ลบ cookie ทั้งคู่ (`204`) |
| `GET` | `/auth/me` | ADMIN, USER | ข้อมูล user ที่ login อยู่ |

#### Auth

- JWT (HS256) payload: `{ sub, email, role }` — `role` ใช้เช็คสิทธิ์
- **NestJS เป็นคน set / ลบ cookie เอง** (`HttpOnly`, `SameSite=Lax`, `Secure` ตาม `COOKIE_SECURE`, `maxAge` = อายุ token แปลงด้วย `ms`) — JWT ไม่อยู่ใน response body และ JavaScript ฝั่ง browser อ่านไม่ได้
  - `access_token` (path `/`, อายุ `JWT_EXPIRES_IN` = 15 นาที) — ส่งไปทุก request
  - `refresh_token` (path `/auth`, อายุ `JWT_REFRESH_EXPIRES_IN` = 7 วัน) — ส่งไปเฉพาะ `/auth/*` · เซ็นด้วย secret แยก ใช้แทน access token ไม่ได้ (และกลับกัน)
- **Refresh token แบบ stateless + `users.token_version`**: refresh token มี payload `{ sub, ver }` · `/auth/refresh` โหลด user จาก DB ใหม่ (role เปลี่ยน / user ถูกลบ มีผลทันที) และเช็คว่า `ver` ตรงกับ `token_version` · logout บวก `token_version` +1 → refresh token ทุกตัวของ user นั้นใช้ไม่ได้ทันที (ทุกอุปกรณ์) · access token ที่ออกไปแล้วใช้ได้ต่ออีกไม่เกิน 15 นาที
  - เลือกแบบนี้แทนตาราง refresh token + rotation: ไม่ต้องมีตารางใหม่ (แค่ 1 column) และไม่มีปัญหา race เมื่อหลาย request refresh พร้อมกัน · แลกกับ: revoke ได้ทั้ง user ไม่ใช่ราย device และไม่มี reuse detection
- กัน CSRF: `SameSite=Lax` (cookie ไม่ไปกับ POST จากเว็บอื่น) + CORS อนุญาตเฉพาะ `CORS_ORIGIN` + body เป็น JSON (ต้อง preflight)
- Guard เป็น **global** ทั้งคู่ (secure by default): `JwtAuthGuard` อ่าน token จาก `req.cookies` (`cookie-parser`) (ไม่มี / ผิด / หมดอายุ → `401`, เปิดเฉพาะ route ที่ติด `@Public()`) → `RolesGuard` (`@Roles(...)` ไม่ตรง → `403`)
- Password hash ด้วย bcryptjs · login ที่ไม่มี email ยังเทียบกับ dummy hash เพื่อไม่ให้เวลาตอบบอกได้ว่า email ไหนมีในระบบ
- ADMIN สร้างได้จาก seed เท่านั้น — `/auth/register` ปฏิเสธ field `role` (`400`)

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
| `npm run build` | build เป็นไฟล์ static ใน `out/` (เปิดด้วย static server อะไรก็ได้ เช่น `npx serve out`) — ไม่มี Node server, `npm run start` ใช้ไม่ได้ |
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

สร้างด้วย `npm run seed` (ใน `concert-tickets-backend/`)

| Role | Email | Password |
|---|---|---|
| ADMIN | `admin@example.com` | `Admin@1234` |
| USER | `user1@example.com` | `User@1234` |
| USER | `user2@example.com` | `User@1234` |

### Frontend (SPA) + auth flow

- Next.js build แบบ `output: "export"` → เป็น **SPA ล้วน** (ไฟล์ static) ไม่มี server-side code ใน Next — API ฝั่ง server มีแค่ NestJS
- Browser เรียก NestJS ตรง (`NEXT_PUBLIC_API_URL`) ด้วย `credentials: "include"` → cookie ไปเอง
- Login / register → NestJS ตอบ `Set-Cookie` · logout → NestJS ยกเลิก refresh token + ลบ cookie แล้วโหลดหน้า `/login` ใหม่ (ล้างทุก store)
- **Access token หมดอายุ** → `api()` ได้ `401` → เรียก `POST /auth/refresh` ครั้งเดียว (request ที่ 401 พร้อมกันใช้ refresh ร่วมกัน) → ยิง request เดิมซ้ำ 1 ครั้ง · refresh ไม่ผ่าน (เกิน 7 วัน / ถูก logout) → จำหน้าเดิม + flag expired ใน localStorage (`$login`) แล้วโหลดหน้าใหม่ไป `/login` (หน้า login toast "session expired" ครั้งเดียว) · path `/auth/*` ที่ได้ 401 แค่ throw `ApiError` (= ยังไม่ login)
- Error จาก API → toast ข้อความจาก server · validation ใต้ field ทำด้วย Zod ฝั่ง client (schema เดียวกับ backend) ก่อนยิง request
- สถานะ login เก็บใน **nanostores** (`$auth` ใน `src/lib/stores/auth-store.ts`) ไม่ใช้ React Context — ถาม `GET /auth/me` ครั้งเดียวตอนมี component แรกอ่าน `$auth` เพื่อรู้ว่าใครอยู่ (frontend อ่าน token เองไม่ได้) · หน้าที่ไม่ต้องรู้ว่าใคร login (เช่นหน้าแรก) จึงไม่เรียก API เลย
- Route guard ฝั่ง client: `/admin/*` เฉพาะ ADMIN, `/user/*` เฉพาะ USER (ไม่ login → `/login` แล้วกลับมาหน้าเดิมหลัง login, ผิด role → หน้าของตัวเอง) · state ชั่วคราวของหน้า login (`next`, `expired`, `portal`) อยู่ใน localStorage (`$login`) ไม่ใช่ใน URL และถูกลบเมื่อ login / register สำเร็จ — guard แค่เลือกว่าจะโชว์อะไร การตรวจสิทธิ์จริงอยู่ที่ NestJS ทุก request
