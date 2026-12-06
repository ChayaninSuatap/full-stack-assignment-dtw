# Test Cases — Free Concert Tickets

What the system must do, written for QA and as the base for every automated test.
**Keep in sync with the code:** when behavior changes, update this file and the tests that use the case IDs.

## How to use

- Each feature has **Must handle** (rules) and a table: **ID · Scenario · User action · Expected outcome**.
- `API` = call the backend directly (curl / Postman, cookies on). `UI` = use the web app.
- Automated tests start their title with the case ID, e.g. `it('RES-03 full concert → 409', ...)`, so `grep RES-03` finds the test.
- Backend unit tests are **required** for: CON-, LIST-, RES-, CAN-, DEL-, HIS-, AUD- (API rows) and GRD- (see `constraints.md` §9).

### Test data (seed)

| Account | Password | Role |
|---|---|---|
| admin@example.com | Admin@1234 | ADMIN |
| user1@example.com (Sara Somchai) | User@1234 | USER |
| user2@example.com (Tom Thongdee) | User@1234 | USER |

Seed concerts: Bangkok Jazz Night (100), Indie Rock Live (50), Symphony in the Park (500), **Acoustic Sessions (2 seats — use for "full" tests)**.

### Error format

Every API error: `{ statusCode, message, error }`. Validation errors: `message` is a list.

---

## 1. Setup & infrastructure

**Must handle**
- Whole system starts with one command (`docker compose up --build`).
- DB schema comes from migrations only. Seed runs on every start without duplicating data.
- Backend refuses to start with bad config.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| INF-01 | Clean start | `cp .env.example .env` → `docker compose up --build` | Postgres, backend, frontend all up. http://localhost:3000 opens landing page |
| INF-02 | Seed accounts work | Log in with each seed account | All 3 log in |
| INF-03 | Restart keeps data | `docker compose restart backend` | Seed skips existing users / concerts. No duplicate rows |
| INF-04 | Reset data | `docker compose down -v` → up again | Fresh DB with seed data only |
| INF-05 | Health check | `GET /health` | 200 `{ "status": "ok" }` |
| INF-06 | Missing .env value | Remove `JWT_SECRET` from `.env` → `docker compose up` | Compose stops with "set it in .env" |
| INF-07 | Weak / same secrets | `JWT_SECRET` < 32 chars, or `JWT_REFRESH_SECRET` = `JWT_SECRET` | Backend does not boot, shows which variable is wrong |
| INF-08 | Production without secure cookie | `NODE_ENV=production`, `COOKIE_SECURE=false` | Backend does not boot: "COOKIE_SECURE must be true in production" |
| INF-09 | Deep link on static frontend | Open http://localhost:3000/admin/history directly (Docker build) | Page loads (no nginx 404) |

---

## 2. Landing page

**Must handle**
- `/` is the entry point: pick User or Administrator, or create an account.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| LND-01 | Open app | Go to `/` | "Select Access Level" with User card and Administrator card (blue) |
| LND-02 | Pick User | Click **Enter Workspace** | `/login`, button says **Login as User**, "Create an account" link shown |
| LND-03 | Pick Admin | Click **Enter Portal** | `/login`, button says **Login as Administrator**, no "Create an account" link |
| LND-04 | New user | Click **Create a user account** | `/register` |

---

## 3. Register

**Must handle**
- Sign-up always creates a `USER`. Nobody can register as `ADMIN`.
- Name 1–100 chars, valid email ≤ 255, password 8–72 chars. Email is trimmed + lower-cased.
- Email must be unique (case-insensitive).
- Success logs the user in right away.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| REG-01 | Valid sign-up | Fill all fields correctly → **Create an account** | Toast "Account created. Welcome, {name}!" → `/user`. Role = USER |
| REG-02 | Empty form | Submit empty | Under fields: "Name is required", "Email is required", "Password must be at least 8 characters". No API call |
| REG-03 | Bad email | Email `abc` | "Invalid email address" |
| REG-04 | Short password | Password `1234567` | "Password must be at least 8 characters" |
| REG-05 | Long password | 73-char password | "Password must be at most 72 characters" |
| REG-06 | Passwords differ | Confirm ≠ password | "Passwords do not match" under Confirm Password |
| REG-07 | Email taken | Register `user1@example.com` | 409. Toast + under email: "Email is already registered" |
| REG-08 | Email taken, other case | Register `  User1@Example.COM ` | 409 "Email is already registered" |
| REG-09 | Try to be admin (API) | `POST /auth/register` with `"role": "ADMIN"` | 400 (unknown field rejected). No user created |
| REG-10 | Unknown field (API) | Body has extra key `foo` | 400 |
| REG-11 | Name only spaces (API) | `"name": "   "` | 400 "Name is required" |
| REG-12 | Double click | Click submit twice fast | Button disabled while pending. One account only |
| REG-13 | Link to login | Click **Login** | `/login` with **Login as User** |

---

## 4. Login

**Must handle**
- Wrong email and wrong password give the **same** message (don't reveal which emails exist).
- Tokens go in httpOnly cookies, never in the response body.
- Access token payload has `sub`, `email`, `role`.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| LOG-01 | User login | user1 + correct password | Toast "Welcome back, Sara Somchai" → `/user` |
| LOG-02 | Admin login | admin + correct password | → `/admin` |
| LOG-03 | Wrong password | user1 + wrong password | 401. Toast "Invalid email or password" |
| LOG-04 | Unknown email | `nobody@example.com` | 401. Same toast "Invalid email or password" |
| LOG-05 | Empty form | Submit empty | "Email is required", "Password is required". No API call |
| LOG-06 | Email case | `USER1@EXAMPLE.COM` + correct password | Logs in |
| LOG-07 | Cookies (API) | Log in, check response | Body = `{ user }` only. Cookies `access_token` and `refresh_token` (path `/auth`), both httpOnly, SameSite=Lax |
| LOG-08 | Token has role | Decode `access_token` | Payload has `sub`, `email`, `role` |
| LOG-09 | Login with any portal | Pick Administrator, log in as user1 | Logs in, goes to `/user` (role decides home) |
| LOG-10 | Backend down | Stop backend → submit login | Toast "Cannot reach the server. Check your connection and try again." |

---

## 5. Session, logout & switch role

**Must handle**
- Access token 15 min, refresh token 7 days. Expired access token renews silently.
- If renew fails: go to `/login`, toast once, then return to the same page after login.
- Logout revokes all refresh tokens of that user.
- Switch role = logout + open login for the other portal.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| SES-01 | Who am I | `GET /auth/me` with cookie | 200 user (`id`, `email`, `name`, `role`) |
| SES-02 | Not logged in | `GET /auth/me` without cookie | 401 "Not logged in" |
| SES-03 | Silent renew | Delete only `access_token` cookie → reload page / click action | Request works. New cookies set. No error shown |
| SES-04 | Session over during action | On `/user`, delete both cookies → click **Reserve** | Goes to `/login`, toast "Your session has expired. Please log in again." (once). After login → back to `/user` |
| SES-04b | Session over on reload | On `/user/history`, delete both cookies → reload | Goes to `/login` (no toast). After login → back to `/user/history` |
| SES-05 | Refresh without cookie (API) | `POST /auth/refresh` no cookie | 401 "Session expired, please log in again". Cookies cleared |
| SES-06 | Logout | Click **Logout** | `/login`. Cookies gone. Back button does not show private data |
| SES-07 | Old refresh token after logout (API) | Save refresh cookie → logout → `POST /auth/refresh` with saved cookie | 401 |
| SES-08 | Logout when already logged out (API) | `POST /auth/logout` no cookie | 204 |
| SES-09 | Switch to Admin | As user, click **Switch to Admin** | Logged out → `/login` with **Login as Administrator** |
| SES-10 | Switch to User | As admin, click **Switch to User** | Logged out → `/login` with **Login as User** |
| SES-11 | Other tab | Tab A and B logged in. Logout in A → focus B | B goes to `/login` |
| SES-12 | Login in other tab | Tab B on `/login`. Log in on tab A → focus B | B goes to home |
| SES-13 | Expired refresh token (API) | `POST /auth/refresh` with a refresh token past its 7 days | 401 "Session expired, please log in again". Cookies cleared |
| SES-14 | Wrong token in refresh cookie (API) | Put the access token (or junk) in `refresh_token` → refresh / logout | Refresh 401. Logout 204 but revokes nothing |
| SES-15 | Account deleted (API) | Delete the user row → `POST /auth/refresh` / `GET /auth/me` | Refresh 401 "Session expired, please log in again". Me 401 "User no longer exists" |

---

## 6. Authorization (backend guards)

**Must handle**
- No / bad / expired token → 401. Wrong role → 403 "You do not have permission to access this resource".
- USER cannot call ADMIN endpoints. ADMIN cannot call USER endpoints.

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
| GRD-01 | Role matrix | Call every endpoint above as guest / USER / ADMIN | Status matches the table |
| GRD-02 | No cookie | Protected endpoint, no cookie | 401 "Not logged in" |
| GRD-03 | Fake token | Edit `access_token` value | 401 "Invalid or expired access token" |
| GRD-04 | Token signed with other secret | Make JWT with wrong secret, `role: ADMIN` | 401 |
| GRD-05 | Route without `@Roles` | Any logged-in role on `GET /concerts` | Allowed |
| GRD-06 | Expired access token | Call with an `access_token` past its 15 min | 401 "Invalid or expired access token" |
| GRD-07 | Valid token | Call with a valid `access_token` | Request runs as the user in the token (`id`, `email`, `role`) |

Automated: `concert-tickets-backend/test/routes.ts` is this table in code — add a new endpoint to both.

---

## 7. Frontend route guard

**Must handle**
- Pages show only to the right role. Wrong role → own home. Guest → login, then back.
- `/login`, `/register` only for guests.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| RTE-01 | Guest opens admin page | Logged out → open `/admin/history` | `/login`. Log in as admin → `/admin/history` |
| RTE-02 | Guest saved page, other role logs in | Logged out → open `/admin/history` → log in as user1 | `/user` (not admin page) |
| RTE-03 | USER opens admin page | As user1 open `/admin` | Redirect `/user` |
| RTE-04 | ADMIN opens user page | As admin open `/user/history` | Redirect `/admin` |
| RTE-05 | Logged in opens login | As user1 open `/login` or `/register` | Redirect `/user` |
| RTE-06 | Sidebar | Check sidebar for each role | ADMIN: Home, History, Switch to User, Logout. USER: Home, History, Switch to Admin, Logout. Current page highlighted |

---

## 8. Admin — create concert

**Must handle**
- Fields: Name (1–100), Description (1–1000), Total seats (whole number 1–100000). Text trimmed.
- Unknown fields rejected. Duplicate names allowed.
- Client shows field errors before calling API. Server checks again.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| CON-01 | Valid create | Tab **Create** → name, seats 50, description → **Save** | Toast "Create successfully". Back to **Overview**. New concert on top. Stats "Total of seats" +50 |
| CON-02 | Empty form | **Save** with nothing filled | "Concert name is required", "Total seats is required and must be a number", "Description is required" |
| CON-03 | Only spaces | Name `"   "` | "Concert name is required" |
| CON-04 | Seats 0 / negative | Seats `0` or `-1` | "Total seats must be at least 1" |
| CON-05 | Seats decimal | Seats `1.5` | "Total seats must be a whole number" |
| CON-06 | Seats too big | Seats `100001` | "Total seats must be at most 100000" |
| CON-07 | Name too long | 101 chars | "Concert name must be at most 100 characters" |
| CON-08 | Description too long | 1001 chars | "Description must be at most 1000 characters" |
| CON-09 | Seats as text (API) | `"totalSeats": "abc"` or `"10"` | 400 "Total seats is required and must be a number" |
| CON-10 | Missing field (API) | No `description` | 400 "Description is required" |
| CON-11 | Unknown field (API) | Extra key `price` | 400 |
| CON-12 | Trim (API) | Name `"  Jazz  "` | 201, saved as `"Jazz"` |
| CON-13 | Same name twice | Create two concerts with same name | Both created |
| CON-14 | Double click Save | Click **Save** twice fast | Button disabled + spinner. One concert only |
| CON-15 | USER tries (API) | USER `POST /admin/concerts` | 403 |

---

## 9. Concert list (discovery)

**Must handle**
- Show all concerts that are not deleted, **including full ones**, newest first.
- Card: name, description, total seats. Seats left is **not** shown.
- USER sees **Reserve** or **Cancel** (based on own reservation). ADMIN sees **Delete**.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| LIST-01 | User sees list | user1 → `/user` | All concerts, newest first. Each has **Reserve** or **Cancel** |
| LIST-02 | Full concert still listed | Fill Acoustic Sessions (2 seats) → user3 opens `/user` | Acoustic Sessions shown with **Reserve** |
| LIST-03 | Deleted concert hidden | Admin deletes a concert → reload list | Not in list (USER or ADMIN) |
| LIST-04 | My reservation flag | user1 reserves Jazz. user2 opens list | user1 sees **Cancel** on Jazz. user2 sees **Reserve** |
| LIST-05 | Admin sees list | admin → `/admin` Overview | Same concerts, each with **Delete**, no Reserve |
| LIST-06 | Empty | No concerts exist | "No concerts yet." |
| LIST-07 | Load fails | Stop backend → open page | Inline "Could not load concerts: Cannot reach the server…" |
| LIST-08 | API shape | `GET /concerts` | Each item: `id`, `name`, `description`, `totalSeats`, `createdAt`, `isReservedByMe` |

---

## 10. Reserve seat

**Must handle**
- **1 seat per user per concert.** Cannot reserve when full. Concert must exist and not be deleted.
- Every reserve writes a `RESERVE` log.
- Can reserve again after cancel.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| RES-01 | Reserve | user1 clicks **Reserve** on Jazz | 201. Toast "Reserve successfully". Button becomes **Cancel**. History shows "Reserve" |
| RES-02 | Reserve twice (API) | user1 reserves Jazz again | 409 "You have already reserved this concert" |
| RES-03 | **Full concert** | user1 + user2 reserve Acoustic Sessions → user3 clicks **Reserve** | 409. Toast "Concert is full". No log written |
| RES-04 | Last seat | 1 seat left → user reserves | 201. Next user → 409 "Concert is full" |
| RES-05 | Concert not found (API) | Random valid UUID | 404 "Concert not found" |
| RES-06 | Concert deleted | Admin deletes Jazz (other browser) while user's page is open, no refocus → user clicks **Reserve** | 404. Toast "Concert not found" |
| RES-07 | Bad id (API) | `/concerts/abc/reservations` | 400 |
| RES-08 | Reserve after cancel | Reserve → Cancel → Reserve same concert | 201. History: Reserve, Cancel, Reserve |
| RES-09 | Cancelled seat frees space | Acoustic full → user1 cancels → user3 reserves | 201 |
| RES-10 | Double click | Click **Reserve** twice fast | Button disabled while pending. One reservation |
| RES-11 | ADMIN tries (API) | ADMIN `POST /concerts/:id/reservations` | 403 |

---

## 11. Cancel reservation

**Must handle**
- Only the user's own **active** reservation can be cancelled. Confirm before cancel.
- Every cancel writes a `CANCEL` log. Seat goes back.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| CAN-01 | Confirm dialog | Click **Cancel** on reserved concert | Dialog "Are you sure to cancel?" + concert name, buttons **No** / **Yes, Cancel** |
| CAN-02 | Close dialog | Click **No** | Dialog closes. Still reserved |
| CAN-03 | Cancel | Click **Yes, Cancel** | 204. Toast "Cancel successfully". Button becomes **Reserve**. History shows "Cancel". Admin stats Cancel +1, Reserve −1 |
| CAN-04 | Nothing to cancel (API) | `DELETE /concerts/:id/reservations` with no active reservation | 404 "Reservation not found" |
| CAN-05 | Cancel twice (API) | Cancel same concert 2 times | 1st 204, 2nd 404 "Reservation not found". Only 1 CANCEL log |
| CAN-06 | Other user's seat | user1 reserved. user2 calls cancel on same concert | 404. user1 still reserved |
| CAN-07 | Bad id (API) | `/concerts/abc/reservations` | 400 |
| CAN-08 | ADMIN tries (API) | ADMIN `DELETE /concerts/:id/reservations` | 403 |

---

## 12. Admin — delete concert

**Must handle**
- Soft delete: hidden from list, cannot be reserved, but history keeps its name.
- Confirm before delete. Delete twice → 404.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| DEL-01 | Confirm dialog | Click **Delete** on a card | Dialog "Are you sure to delete?" + concert name, buttons **Cancel** / **Yes, Delete** |
| DEL-02 | Close dialog | Click **Cancel** | Nothing deleted |
| DEL-03 | Delete | Click **Yes, Delete** | 204. Toast "Delete successfully". Card gone. Stats update |
| DEL-04 | Delete twice (API) | Delete same concert 2 times | 1st 204, 2nd 404 "Concert not found" |
| DEL-05 | Not found (API) | Random valid UUID | 404 "Concert not found" |
| DEL-06 | Bad id (API) | `/admin/concerts/abc` | 400 |
| DEL-07 | After delete | Delete a concert that has reservations | Gone for users. Reserve → 404. User history + admin history still show its name |
| DEL-08 | Stats after delete | Delete concert with 50 seats and 2 active reservations | Total of seats −50, Reserve −2, Cancel unchanged |
| DEL-09 | USER tries (API) | USER `DELETE /admin/concerts/:id` | 403 |

---

## 13. User — personal history

**Must handle**
- User sees **only own** reserve / cancel log, newest first, including deleted concerts.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| HIS-01 | View history | user1 → **History** | Table: Date time, Concert name, Action. Newest first |
| HIS-02 | Private | user1 and user2 both reserve → each opens History | Each sees only own rows |
| HIS-03 | Both actions | Reserve then cancel | Two rows: "Cancel" (top), "Reserve" |
| HIS-04 | Deleted concert | Admin deletes a concert user reserved | Row still shows concert name |
| HIS-05 | Date format | Check a row | `dd/mm/yyyy HH:mm:ss` local time, e.g. `12/09/2024 15:00:00` |
| HIS-06 | Empty | New user opens History | "No reservations yet." |
| HIS-07 | ADMIN tries (API) | ADMIN `GET /me/reservations` | 403 |

---

## 14. Admin — audit trail

**Must handle**
- Admin sees every user's reserve / cancel log, newest first, including deleted concerts.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| AUD-01 | View all | admin → **History** | Table: Date time, Username, Concert name, Action. Rows from all users, newest first |
| AUD-02 | Username | Check rows | Shows user's name (e.g. "Sara Somchai"), not email |
| AUD-03 | Deleted concert | After delete | Rows still show concert name |
| AUD-04 | Empty | No reservations ever | "No reservations yet." |
| AUD-05 | USER tries (API) | USER `GET /admin/reservations` | 403 |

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
| STA-03 | After create | Create 30-seat concert | Total +30 without reload |
| STA-04 | After user action | User reserves / cancels in other tab → admin refocuses tab | Reserve / Cancel numbers update |
| STA-05 | USER tries (API) | USER `GET /admin/stats` | 403 |

---

## 16. Concurrency (no over-booking)

**Must handle**
- Many requests at the same time never book more than total seats.
- Same user at the same time never gets 2 seats. DB unique index blocks it too.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| CCY-01 | Rush on few seats | 20 users reserve a 5-seat concert at the same time | Exactly 5 × 201, 15 × 409 "Concert is full". 5 active rows, 5 RESERVE logs |
| CCY-02 | Rush on last seats | 100 users vs 10 seats | Exactly 10 × 201 |
| CCY-03 | Same user spam | 1 user sends 10 reserve requests at once | 1 × 201, 9 × 409. 1 active row |
| CCY-04 | Cancel spam | 1 user sends 5 cancel requests at once | 1 × 204, 4 × 404. 1 CANCEL log |
| CCY-05 | DB guard | Insert 2nd ACTIVE row for same user + concert in SQL | DB rejects (unique index) |

---

## 17. Errors shown to user

**Must handle**
- No silent errors. Form field errors inline. Server / network errors as toast. Load errors inline on the page.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| ERR-01 | Any failed action | Trigger 4xx on reserve / cancel / delete / create | Toast with server message |
| ERR-02 | Network down on action | Stop backend → click any action | Toast "Cannot reach the server. Check your connection and try again." |
| ERR-03 | Network down on page | Stop backend → open History | Inline "Could not load history: …" |

---

## 18. Responsive & look

**Must handle**
- Works at mobile (375px), tablet (768px), desktop (1440px). Light theme only.

| ID | Scenario | User action | Expected outcome |
|---|---|---|---|
| UI-01 | Mobile nav | 375px → tap menu icon | Sidebar opens as drawer from left. Tapping a link closes it |
| UI-02 | Tablet / desktop nav | ≥ 640px | Sidebar fixed on the left |
| UI-03 | All pages fit | Check every page at 375 / 768 / 1440 | No horizontal scroll, no cut text. Stats stay 3 boxes in a row. Tables fit |
| UI-04 | Landing cards | 375px | Cards stacked. ≥ 640px side by side |
| UI-05 | Dark OS setting | Set OS / browser to dark mode | App stays light |
| UI-06 | Keyboard | Tab through forms, dialogs | Focus visible. Dialog closes with Esc |

---

## Known limits (not bugs)

- Safari may not keep Secure cookies on `http://localhost` in the Docker setup → use Chrome / Edge / Firefox.
- Active reservations on a deleted concert are not cancelled automatically (hidden from list, kept for history).
- No pagination on lists / history.
