# Hotel Booking Application

A full-stack hotel booking system. Guests search for rooms by date, book them and manage their stays. Administrators manage rooms and bookings from a dashboard.

**Live demo:** https://luminous-haven.vercel.app. Sign in as guest `guest@demo.com` / `Guest12345` or admin `admin@demo.com` / `Admin12345`. The API runs on Render's free plan and sleeps when idle, so the first request can take about a minute. The sample data resets whenever the API restarts.

**Stack:** React 18, Vite, React Bootstrap, Spring Boot 3.3, Spring Security (JWT), Spring Data JPA, MySQL (H2 for tests and the demo)

## Screenshots

![Home page with the availability search](docs/screenshots/home.png)

| Search results | Guest profile |
|---|---|
| ![Rooms available for the chosen dates](docs/screenshots/rooms.png) | ![A guest's upcoming and past bookings](docs/screenshots/profile.png) |

| Admin dashboard | Admin bookings |
|---|---|
| ![Occupancy, revenue and next arrivals](docs/screenshots/admin-dashboard.png) | ![All bookings with status, search and date filters](docs/screenshots/admin-bookings.png) |

![Admin room inventory](docs/screenshots/admin-rooms.png)

## Features

**Guests**
- Register and log in
- Search for rooms available on given dates, filter by type and sort by price
- Book a room and see the nights and total price before confirming
- See upcoming and past stays, cancel an upcoming booking, and look up a booking by confirmation code

**Administrators**
- Dashboard with occupancy today, upcoming stays, booked revenue and next arrivals
- Add, edit and delete rooms, with photos
- Search and filter every booking by guest, status and dates, and cancel bookings

## How it works

```text
React (Vite) --REST + JWT--> Spring Boot --JPA--> MySQL
```

- **No double bookings.** A booking locks the room's row (`SELECT … FOR UPDATE`) and then checks for overlapping stays in the same transaction. Stays are half-open date ranges, so one guest can check out on the day the next one checks in. A test runs 6 simultaneous requests for the same room and dates and expects exactly 1 to succeed.
- **Access control.** Browsing rooms is public. Booking needs an account. Guests can only see and cancel their own bookings, and only before check-in. Admin endpoints need `ROLE_ADMIN`.
- **Consistent errors.** Every error returns the same JSON shape, with field-level messages for validation errors:

  ```json
  { "status": 400, "error": "Bad Request", "message": "Validation failed", "path": "/bookings/room/1/booking",
    "fieldErrors": { "checkOutDate": "must not be null" } }
  ```

- **Indexed queries.** Bookings are indexed on `(room_id, check_in, check_out)` and on guest email, and confirmation codes are unique.

## Run the demo (no database needed)

The `demo` profile uses an in-memory database and seeds 11 rooms, 6 bookings and two accounts. You need Java 17+ and Node.js 18+.

```bash
cd backend/HotelBookingApplication
./mvnw spring-boot:run -Dspring-boot.run.profiles=demo
```

```bash
cd frontend/Hotel-booking-application
npm install
npm run dev
```

Open http://localhost:5173 and log in as:

| Role | Email | Password |
|---|---|---|
| Guest | `guest@demo.com` | `Guest12345` |
| Admin | `admin@demo.com` | `Admin12345` |

The demo data is reset every time the backend restarts.

## Run with MySQL

1. Create a database:

   ```sql
   CREATE DATABASE hotelbooking;
   ```

2. Set the environment variables listed in [`.env.example`](.env.example). `DB_PASSWORD` and `JWT_SECRET` are required; the rest have defaults.

   | Variable | Purpose |
   |---|---|
   | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Database connection |
   | `JWT_SECRET` | Base64 key of at least 32 bytes, e.g. from `openssl rand -base64 48` |
   | `JWT_EXPIRATION_MS` | Token lifetime (default 1 hour) |
   | `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins (default `http://localhost:5173`) |
   | `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Creates the first admin account on startup if both are set |
   | `VITE_API_BASE_URL` | Backend URL used by the frontend (default `http://localhost:8080`) |

3. Start the backend with `./mvnw spring-boot:run`, then the frontend as above. The roles `ROLE_USER` and `ROLE_ADMIN` are created automatically.

**Upgrading an existing database:** the `room.is_booked` column is no longer used. Drop it so it doesn't block inserts:

```sql
ALTER TABLE room DROP COLUMN is_booked;
```

## Deploy for free (demo data)

The backend runs on [Render](https://render.com) and the frontend on [Vercel](https://vercel.com), both on free plans. The demo profile uses an in-memory database, so the sample data resets whenever the server restarts. Render's free plan sleeps after 15 minutes without traffic, so the first request after that takes about a minute.

1. **Backend on Render:** choose **New → Blueprint** and pick this repository. Render reads `render.yaml`, builds `backend/HotelBookingApplication/Dockerfile` and generates a random `JWT_SECRET`. Leave `CORS_ALLOWED_ORIGINS` empty for now and copy the service URL, for example `https://luminous-haven-api.onrender.com`.
2. **Frontend on Vercel:** import the repository, set **Root Directory** to `frontend/Hotel-booking-application`, and add the environment variable `VITE_API_BASE_URL` set to the Render URL. Deploy and copy the site URL.
3. **Connect them:** in Render, set `CORS_ALLOWED_ORIGINS` to the Vercel URL (no trailing slash) and save. Render restarts the service.

## Tests

```bash
cd backend/HotelBookingApplication
./mvnw test
```

The tests run against H2 and cover authentication and roles, users reading each other's data, validation errors, overlapping and back-to-back bookings, price calculation, cancellation rules and concurrent bookings.

```bash
cd frontend/Hotel-booking-application
npm run lint
npm run build
```

## API

All endpoints except `/auth/**` and `GET /rooms/**` need an `Authorization: Bearer <token>` header.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register-user` | Public | Create an account (201) |
| POST | `/auth/login` | Public | Log in and get a token |
| GET | `/rooms/all-rooms` | Public | List rooms |
| GET | `/rooms/available-rooms?checkInDate=&checkOutDate=&roomType=` | Public | Rooms free for those dates (`roomType` optional) |
| GET | `/rooms/room/{roomId}` | Public | Get one room |
| GET | `/rooms/room/types` | Public | List room types |
| POST | `/rooms/add/new-room` | Admin | Add a room, multipart with optional `photo` (201) |
| PUT | `/rooms/update/{roomId}` | Admin | Update a room |
| DELETE | `/rooms/delete/room/{roomId}` | Admin | Delete a room (204) |
| POST | `/bookings/room/{roomId}/booking` | Signed in | Book a room (201, or 400 if the dates are taken) |
| GET | `/bookings/confirmation/{code}` | Owner or admin | Find a booking (404 for other people's codes) |
| GET | `/bookings/user/{email}/bookings` | Owner or admin | List a user's bookings |
| DELETE | `/bookings/booking/{bookingId}/delete` | Owner or admin | Cancel a booking (204) |
| GET | `/bookings/all-bookings` | Admin | List all bookings |
| GET | `/users/all` | Admin | List users |
| GET | `/users/{email}` | Owner or admin | Get a user |
| DELETE | `/users/delete/{email}` | Owner or admin | Delete an account (204) |
| `*` | `/roles/**` | Admin | Create, delete, assign and remove roles |

## Project structure

```text
backend/HotelBookingApplication/
  config/        role, admin and demo data seeding
  controller/    REST endpoints
  exception/     error types and the global error handler
  model/         JPA entities
  repository/    queries, including the overlap check and row lock
  request/       validated request bodies
  response/      response DTOs
  security/      JWT, CORS and access rules
  service/       business logic
frontend/Hotel-booking-application/src/
  api/           HTTP client and API calls
  auth/          login state and route guards
  components/    layout, room and shared UI
  pages/         guest pages and admin/ pages
  styles/        theme
```

## Roadmap

- **System design:** database migrations with Flyway, Redis caching and distributed locks, idempotency keys for bookings, an event queue with an outbox for notifications, rate limiting, pagination, OpenAPI docs, metrics with Prometheus and Grafana, Docker Compose, CI and load tests
- **Product:** richer room details, online payments, reviews, email confirmations and booking analytics
- **Machine learning:** a separate Python service for room recommendations, dynamic pricing, demand forecasting and review sentiment

## Author

Abhinav Jha, M.Tech CSE, NIT Silchar · [GitHub](https://github.com/supabhinav)
