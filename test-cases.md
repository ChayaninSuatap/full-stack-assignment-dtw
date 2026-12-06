# Test Cases — Free Concert Tickets

What the system must do, written for QA and as the base for every automated test.
**Keep in sync with the code:** when behavior changes, update this file and the tests that use the case IDs.

## How to use

- Each feature has **Must handle** (rules) and a table: **ID · Scenario · User action · Expected outcome**. Only cases the system really must handle are listed.
- `(API)` = call the backend directly (curl / Postman, cookies on). Other rows use the web app.
- Automated tests start their title with the case ID, e.g. `it('RES-03 full concert → 409', ...)`, so `grep RES-03` finds the test.
- A rule shared by many features is checked once: wrong role → 403 in §6 (GRD-01), deleted concert (list, reserve, history) in §12 (DEL-03).
- Backend unit tests are **required** for: CON-, LIST-, RES-, CAN-, DEL-, HIS-, AUD- (API rows) and GRD- (see `constraints.md` §9).

### Test data (seed)

| Account | Password | Role |
|---|---|---|
| admin@example.com | Admin@1234 | ADMIN |
| user1@example.com (Sara Somchai) | User@1234 | USER |
| user2@example.com (Tom Thongdee) | User@1234 | USER |

Seed concerts: Bangkok Jazz Night (100), Indie Rock Live (50), Symphony in the Park (500), **Acoustic Sessions (2 seats — use for "full" tests)**. "user3" = any newly registered user.

### Error format

Every API error: `{ statusCode, message, error }`. Validation errors: `message` is a list.

---

## 1. Setup & infrastructure

**Must handle**
- Whole system starts with one command (`docker compose up --build`).
- DB schema comes from migrations only. Seed runs on every start without duplicating data.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| INF-01 | Clean start | `cp .env.example .env` → `docker compose up --build` | Postgres, backend, frontend all up. http://localhost:3000 opens landing page. All 3 seed accounts log in |
| INF-02 | Restart keeps data | `docker compose restart backend` | Seed skips existing users / concerts. No duplicate rows |
| INF-03 | Health check | `GET /health` | 200 `{ "status": "ok" }` |
| INF-04 | Deep link on static frontend | Open http://localhost:3000/admin/history directly (Docker build) | Page loads (no nginx 404) |

---

## 2. Landing page

**Must handle**
- `/` is the entry point ("Select Access Level"): User card, Administrator card (blue), link to create an account.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| LND-01 | Pick User | `/` → **Enter Workspace** | `/login`, button says **Login as User**, "Create an account" link shown |
| LND-02 | Pick Admin | `/` → **Enter Portal** | `/login`, button says **Login as Administrator**, no "Create an account" link |
| LND-03 | New user | `/` → **Create a user account** | `/register` |

---

## 3. Register

**Must handle**
- Sign-up always creates a `USER`. Nobody can register as `ADMIN`.
- Name 1–100 chars, valid email ≤ 255, password 8–72 chars. Email is trimmed + lower-cased and must be unique.
- Success logs the user in right away.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| REG-01 | Valid sign-up | Fill all fields correctly → **Create an account** | Toast "Account created. Welcome, {name}!" → `/user`. Role = USER |
| REG-02 | Empty form | Submit empty | Under fields: "Name is required", "Email is required", "Password must be at least 8 characters". No API call |
| REG-03 | Invalid values | Email `abc`, password `1234567`, Confirm ≠ password | Under each field: "Invalid email address", "Password must be at least 8 characters", "Passwords do not match" |
| REG-04 | Email taken | Register `user1@example.com` | 409. Toast + under email: "Email is already registered" |
| REG-05 | Try to be admin (API) | `POST /auth/register` with `"role": "ADMIN"` | 400 (unknown field rejected). No user created |

---

## 4. Login

**Must handle**
- Wrong email and wrong password give the **same** message (don't reveal which emails exist).
- Tokens go in httpOnly cookies, never in the response body. Access token payload has `sub`, `email`, `role`.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| LOG-01 | Log in | user1 (typed `USER1@EXAMPLE.COM`) or admin + correct password | user1: toast "Welcome back, Sara Somchai" → `/user`. admin → `/admin` |
| LOG-02 | Wrong credentials | user1 + wrong password, or unknown email `nobody@example.com` | 401. Same toast "Invalid email or password" |
| LOG-03 | Empty form | Submit empty | "Email is required", "Password is required". No API call |
| LOG-04 | Tokens (API) | Log in, check response, decode `access_token` | Body = `{ user }` only. Cookies `access_token` and `refresh_token` (path `/auth`), both httpOnly, SameSite=Lax. Payload has `sub`, `email`, `role` |

---

## 5. Session, logout & switch role

**Must handle**
- Access token 15 min, refresh token 7 days. Expired access token renews silently.
- If renew fails: go to `/login`, toast once, then return to the same page after login.
- Logout revokes all refresh tokens of that user. Switch role = logout + open login for the other portal.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| SES-01 | Who am I (API) | `GET /auth/me` with cookie | 200 user (`id`, `email`, `name`, `role`) |
| SES-02 | Silent renew | Delete only `access_token` cookie → reload page / click action | Request works. New cookies set. No error shown |
| SES-03 | Session over during action | On `/user`, delete both cookies → click **Reserve** | Goes to `/login`, toast "Your session has expired. Please log in again." (once). After login → back to `/user` |
| SES-04 | Logout | Click **Logout** | `/login`. Cookies gone. Back button does not show private data |
| SES-05 | Old refresh token (API) | `POST /auth/refresh` with a refresh cookie saved before logout, or past its 7 days | 401 "Session expired, please log in again". Cookies cleared |
| SES-06 | Switch role | As user click **Switch to Admin** / as admin click **Switch to User** | Logged out → `/login` with **Login as Administrator** / **Login as User** |

---

## 6. Authorization (backend guards)

**Must handle**
- Every endpoint needs a valid access token except the public ones.
- Wrong role → 403: USER cannot call ADMIN endpoints, ADMIN cannot call USER endpoints.

| Endpoint | Guest | USER | ADMIN |
|---|---|---|---|
| `POST /auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `GET /health` | ✅ | ✅ | ✅ |
| `GET /auth/me` | 401 | ✅ | ✅ |
| `GET /concerts` | 401 | ✅ | ✅ |
| `POST /concerts/:id/reservations` | 401 | ✅ | 403 |
| `DELETE /concerts/:id/reservations` | 401 | ✅ | 403 |
| `GET /me/reservations` | 401 | ✅ | 403 |
| `POST /admin/concerts` | 401 | 403 | ✅ |
| `DELETE /admin/concerts/:id` | 401 | 403 | ✅ |
| `GET /admin/reservations` | 401 | 403 | ✅ |
| `GET /admin/stats` | 401 | 403 | ✅ |

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| GRD-01 | Role matrix | Call every endpoint above as guest (no cookie) / USER / ADMIN | Status matches the table. 401 "Not logged in". 403 "You do not have permission to access this resource" |
| GRD-02 | Bad token | `access_token` edited, signed with another secret (e.g. `role: ADMIN`), or past its 15 min | 401 "Invalid or expired access token" |
| GRD-03 | Valid token | Call with a valid `access_token` | Request runs as the user in the token (`id`, `email`, `role`) |

Automated: `concert-tickets-backend/test/routes.ts` is this table in code — add a new endpoint to both.

---

## 7. Frontend route guard

**Must handle**
- Pages show only to the right role. Wrong role → own home. Guest → login, then back.
- `/login`, `/register` only for guests.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| RTE-01 | Guest opens private page | Logged out → open `/admin/history` | `/login`. Log in as admin → `/admin/history` |
| RTE-02 | Wrong role | user1 opens `/admin`. admin opens `/user/history` | Each goes to own home: `/user`, `/admin` |
| RTE-03 | Logged in opens login | user1 opens `/login` or `/register` | Redirect `/user` |
| RTE-04 | Sidebar | Check sidebar for each role | ADMIN: Home, History, Switch to User, Logout. USER: Home, History, Switch to Admin, Logout. Current page highlighted |

---

## 8. Admin — create concert

**Must handle**
- Fields: Name (1–100), Description (1–1000), Total seats (whole number 1–100000). Unknown fields rejected.
- Client shows field errors before calling API. Server checks again.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| CON-01 | Valid create | Tab **Create** → name, seats 50, description → **Save** | Toast "Create successfully". Back to **Overview**. New concert on top. Stats "Total of seats" +50 without reload |
| CON-02 | Empty form | **Save** with nothing filled | "Concert name is required", "Total seats is required and must be a number", "Description is required" |
| CON-03 | Bad seat number | Seats `0` or `-1`, `1.5`, `100001` | "Total seats must be at least 1", "Total seats must be a whole number", "Total seats must be at most 100000" |
| CON-04 | Text too long | Name 101 chars, description 1001 chars | "Concert name must be at most 100 characters", "Description must be at most 1000 characters" |
| CON-05 | Bad body (API) | `"totalSeats": "abc"` or `"10"`, or extra key `price` | 400. Seats as text: "Total seats is required and must be a number" |

---

## 9. Concert list (discovery)

**Must handle**
- Show all concerts that are not deleted, **including full ones**, newest first.
- Card: name, description, total seats. Seats left is **not** shown.
- USER sees **Reserve** or **Cancel** (based on own reservation). ADMIN sees **Delete**.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| LIST-01 | See list | user1 → `/user`. admin → `/admin` Overview | All concerts, newest first. USER: **Reserve** or **Cancel** on each. ADMIN: **Delete** on each |
| LIST-02 | Full concert still listed | Fill Acoustic Sessions (2 seats) → user3 opens `/user` | Acoustic Sessions shown with **Reserve** |
| LIST-03 | My reservation flag | user1 reserves Jazz. user2 opens list | user1 sees **Cancel** on Jazz. user2 sees **Reserve** |
| LIST-04 | Empty | No concerts exist | "No concerts yet." |
| LIST-05 | API shape | `GET /concerts` | Each item: `id`, `name`, `description`, `totalSeats`, `createdAt`, `isReservedByMe` |

---

## 10. Reserve seat

**Must handle**
- **1 seat per user per concert.** Cannot reserve when full. Concert must exist and not be deleted.
- Every reserve writes a `RESERVE` log. Can reserve again after cancel.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| RES-01 | Reserve | user1 clicks **Reserve** on Jazz | 201. Toast "Reserve successfully". Button becomes **Cancel**. History shows "Reserve" |
| RES-02 | Reserve twice (API) | user1 reserves Jazz again | 409 "You have already reserved this concert" |
| RES-03 | **Full concert** | user1 + user2 reserve Acoustic Sessions → user3 clicks **Reserve** | 409. Toast "Concert is full". No log written |
| RES-04 | Concert not found (API) | Random valid UUID | 404 "Concert not found" |
| RES-05 | Bad id (API) | `/concerts/abc/reservations` (same check on every `:id` route) | 400 |
| RES-06 | Reserve after cancel | Reserve → Cancel → Reserve same concert | 201. History: Reserve, Cancel, Reserve |
| RES-07 | Cancelled seat frees space | Acoustic full → user1 cancels → user3 reserves | 201 |

---

## 11. Cancel reservation

**Must handle**
- Only the user's own **active** reservation can be cancelled. Confirm before cancel.
- Every cancel writes a `CANCEL` log. Seat goes back.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| CAN-01 | Cancel | **Cancel** on a reserved concert → dialog "Are you sure to cancel?" + concert name (**No** / **Yes, Cancel**) → **Yes, Cancel** | 204. Toast "Cancel successfully". Button becomes **Reserve**. History shows "Cancel". Admin stats Cancel +1, Reserve −1 |
| CAN-02 | Nothing to cancel (API) | `DELETE /concerts/:id/reservations` with no active reservation (never reserved, or already cancelled) | 404 "Reservation not found" |
| CAN-03 | Other user's seat (API) | user1 reserved. user2 cancels the same concert | 404. user1 still reserved |

---

## 12. Admin — delete concert

**Must handle**
- Soft delete: hidden from list, cannot be reserved, but history keeps its name. Confirm before delete.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| DEL-01 | Delete | **Delete** on a card → dialog "Are you sure to delete?" + concert name (**Cancel** / **Yes, Delete**) → **Yes, Delete** | 204. Toast "Delete successfully". Card gone. Stats update |
| DEL-02 | Not found (API) | Delete same concert 2 times, or a random valid UUID | 2nd delete / random id → 404 "Concert not found" |
| DEL-03 | After delete | Delete a concert user1 reserved | Gone from the list (USER + ADMIN). Reserve → 404 "Concert not found". User + admin history still show its name |

---

## 13. User — personal history

**Must handle**
- User sees **only own** reserve / cancel log, newest first, including deleted concerts.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| HIS-01 | View history | user1 reserves then cancels → **History** | Table: Date time, Concert name, Action. Newest first: "Cancel" on top, then "Reserve" |
| HIS-02 | Private | user1 and user2 both reserve → each opens History | Each sees only own rows |
| HIS-03 | Date format | Check a row (admin History too) | `dd/mm/yyyy HH:mm:ss` local time, e.g. `12/09/2024 15:00:00` |
| HIS-04 | Empty | New user opens History | "No reservations yet." |

---

## 14. Admin — audit trail

**Must handle**
- Admin sees every user's reserve / cancel log, newest first, including deleted concerts.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| AUD-01 | View all | admin → **History** | Table: Date time, Username, Concert name, Action. Rows from all users, newest first. Username = user's name (e.g. "Sara Somchai"), not email |
| AUD-02 | Empty | No reservations ever | "No reservations yet." |

---

## 15. Admin — summary stats

**Must handle**
- **Total of seats** = sum of seats of concerts not deleted.
- **Reserve** = active reservations on concerts not deleted.
- **Cancel** = all CANCEL logs ever.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| STA-01 | Show boxes | admin → `/admin` | 3 boxes above tabs: Total of seats (blue), Reserve (green), Cancel (red) |
| STA-02 | Numbers right | Compare with DB | Match the rules above |

---

## 16. Concurrency (no over-booking)

**Must handle**
- Many requests at the same time never book more than total seats.
- Same user at the same time never gets 2 seats. DB unique index blocks it too.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| CCY-01 | Rush on few seats | 20 users reserve a 5-seat concert at the same time | Exactly 5 × 201, 15 × 409 "Concert is full". 5 active rows, 5 RESERVE logs |
| CCY-02 | Same user spam | 1 user sends 10 reserve requests at once | 1 × 201, 9 × 409. 1 active row |
| CCY-03 | DB guard | Insert 2nd ACTIVE row for same user + concert in SQL | DB rejects (unique index) |

---

## 17. Errors shown to user

**Must handle**
- No silent errors. Form field errors inline. Server / network errors on an action as toast (server message, e.g. RES-03). Load errors inline on the page.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| ERR-01 | Network down on action | Stop backend → click any action | Toast "Cannot reach the server. Check your connection and try again." |
| ERR-02 | Network down on page | Stop backend → open History | Inline "Could not load history: …" |

---

## 18. Responsive & look

**Must handle**
- Works at mobile (375px), tablet (768px), desktop (1440px). Light theme only.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| UI-01 | Navigation | 375px → tap menu icon. ≥ 640px | Mobile: sidebar opens as drawer from left, tapping a link closes it. ≥ 640px: sidebar fixed on the left |
| UI-02 | All pages fit | Check every page at 375 / 768 / 1440 | No horizontal scroll, no cut text. Stats stay 3 boxes in a row. Tables fit. Landing cards stacked at 375px, side by side ≥ 640px |

---

## Known limits (not bugs)

- Safari may not keep Secure cookies on `http://localhost` in the Docker setup → use Chrome / Edge / Firefox.
- Active reservations on a deleted concert are not cancelled automatically (hidden from list, kept for history).
- No pagination on lists / history.
