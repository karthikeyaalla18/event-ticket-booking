# Stubs: Event Ticket Booking System

A full-stack app for booking event tickets, built for the Incubyte TDD kata. Users can sign up, browse and search upcoming events, book tickets and cancel their bookings. Admins can add, edit and delete events and add seats.

![Events page](docs/screenshots/events-booked.jpg)

## Tech stack

| Part | Tools |
|---|---|
| Backend | Node.js, TypeScript, Express 5 |
| Database | SQLite (file database, using Node's built-in `node:sqlite`) |
| Auth | JWT tokens, passwords hashed with bcrypt |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router |
| Tests | Vitest, Supertest (API), Testing Library (React) |

## Project structure

```
backend/
  src/
    db/            database setup and transaction helper
    repositories/  all SQL for events and bookings
    services/      business rules (auth, events, bookings)
    routes/        Express routes, kept thin
    middleware/    JWT check and admin check
    errors.ts      AppError with an HTTP status
    app.ts         builds the app (tests pass in an in-memory DB)
    server.ts      starts the server
    seed.ts        creates the admin and sample events
  tests/           API tests, written before the code
frontend/
  src/
    components/    EventCard, BookingItem, Layout, Toast (+ tests)
    pages/         Login/Register, Events, My bookings, Admin
    api.ts         fetch wrapper that adds the token
docs/              screenshots and test report
prompts/           AI chat history
```

## Running it locally

You need Node.js 22.5 or newer (Node 24 recommended) because the backend uses the built-in `node:sqlite`.

**1. Backend**

```bash
cd backend
npm install
cp .env.example .env      # then set JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD
npm run seed              # creates the admin user and some sample events
npm run dev               # API on http://localhost:4000
```

**2. Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev               # app on http://localhost:5173
```

Vite forwards `/api` calls to the backend, so open http://localhost:5173, log in with the admin email and password from `.env`, or create a normal user from the sign-up page.

### Environment variables (backend/.env)

| Name | What it is |
|---|---|
| `PORT` | API port, default 4000 |
| `DB_PATH` | SQLite file, default `data.db` |
| `JWT_SECRET` | secret used to sign tokens |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | admin account created by `npm run seed` |

There is no public way to sign up as an admin. The seed script is the only way to make one.

## API

All routes except register and login need `Authorization: Bearer <token>`.

| Method | Route | Who | What it does |
|---|---|---|---|
| POST | `/api/auth/register` | anyone | create an account, returns token |
| POST | `/api/auth/login` | anyone | log in, returns token |
| GET | `/api/events` | user | upcoming events, soonest first |
| GET | `/api/events/search` | user | filter by `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| POST | `/api/events` | admin | add an event |
| PUT | `/api/events/:id` | admin | update an event |
| DELETE | `/api/events/:id` | admin | delete an event |
| POST | `/api/events/:id/book` | user | book tickets, body `{ "tickets": 2 }` |
| POST | `/api/events/:id/add-seats` | admin | add seats, body `{ "seats": 50 }` |
| GET | `/api/bookings/me` | user | my bookings with event details |
| POST | `/api/bookings/:id/cancel` | owner | cancel my booking |

Errors always come back as `{ "error": "message" }` with a fitting status (400, 401, 403, 404, 409).

## Business rules and where they are tested

- **Unique event code**: adding or updating with a code that exists gives 409. (`events.test.ts`)
- **Ticket count**: must be a whole number from 1 up to the seats left. Anything else gives 400 and seats do not change. (`bookings.test.ts`)
- **No past events**: an event that has started cannot be booked.
- **Booking record**: stores user, event, tickets, total price (price at booking time x tickets), booked time and status. Changing the event price later does not change old bookings.
- **Cancellation**: only the owner, only before the event starts, and only once. Seats go back to the event.
- Booking, adding seats and cancelling each run inside one database transaction, so the seat count cannot go wrong halfway.

## Tests

```bash
cd backend && npm test              # 48 API tests
cd backend && npm run test:coverage # with coverage
cd frontend && npm test             # 8 component tests
```

Latest results are in [docs/test-report.md](docs/test-report.md). Backend coverage is about 96% of statements and 100% of functions.

The work followed Red-Green-Refactor. In the git log you can see a `test:` commit with failing tests, then a `feat:` commit that makes them pass, then `refactor:` commits where the code was cleaned up.

## Screenshots

| Login | Events (after booking the last seats) |
|---|---|
| ![Login](docs/screenshots/login.jpg) | ![Events](docs/screenshots/events-booked.jpg) |

| My bookings | Admin |
|---|---|
| ![My bookings](docs/screenshots/my-bookings.jpg) | ![Admin](docs/screenshots/admin.jpg) |

## My AI Usage

**Tool used:** Claude Code (Anthropic's coding assistant in the terminal), model Claude Opus 5.5.

**How it was used:**

- Reading the assessment brief and planning the order of work (auth, events, bookings, frontend).
- Writing the failing tests first for each feature, then the code to make them pass, in small commits.
- Setting up the project tooling (TypeScript, Vitest, Vite, Tailwind).
- Building the React pages and components and the ticket-stub style design.
- Running the app in the browser to check booking, sold out, my bookings and admin pages, and taking the screenshots.
- Writing this README and the test report.

Every commit made with AI help has the `Co-authored-by: Claude` trailer, which is all of them. The complete chat history is in the [prompts/](prompts/) folder.

**Reflection:**

<!-- TODO (Karthikeya): write 3-4 lines in your own words about how using AI changed the way you worked, and what you had to check yourself. -->
