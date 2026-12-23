# Hotel Booking Application

A full-stack hotel booking system. Guests can search for rooms, book them and manage their bookings. Administrators manage rooms and see every booking.

**Stack:** React, Vite, Bootstrap, Spring Boot 3, Spring Security with JWT, Spring Data JPA, MySQL

## Features

**Guests**
- Register and log in
- Browse rooms, filter by type, and search for available rooms by date
- Book a room and look up a booking by confirmation code
- See booking history and cancel bookings

**Administrators**
- Add, edit and delete rooms, with photos
- View all bookings
- Manage user roles

## Architecture

```text
React (Vite) --REST + JWT--> Spring Boot --JPA--> MySQL
```

## Run it locally

You need Java 17, Node.js and MySQL.

**1. Create the database**

```sql
CREATE DATABASE hotelbooking;
```

**2. Configure the backend**

In `backend/HotelBookingApplication/src/main/resources/application.properties`, set your own values for:

```properties
spring.datasource.username=your_username
spring.datasource.password=your_password
auth.token.jwtSecret=your_base64_secret
```

Don't commit real credentials.

**3. Start the backend**

```bash
cd backend/HotelBookingApplication
./mvnw spring-boot:run          # Windows: .\mvnw.cmd spring-boot:run
```

It runs on http://localhost:8080 and creates the tables on first start. Registration expects a role named `ROLE_USER` to exist in the database, so add it before creating the first account.

**4. Start the frontend**

```bash
cd frontend/Hotel-booking-application
npm install
npm run dev                     # http://localhost:5173
```

## API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register-user` | Create an account |
| POST | `/auth/login` | Log in and get a token |
| GET | `/rooms/all-rooms` | List rooms |
| GET | `/rooms/available-rooms` | Find rooms available for given dates |
| GET | `/rooms/room/{roomId}` | Get one room |
| GET | `/rooms/room/types` | List room types |
| POST | `/rooms/add/new-room` | Add a room (admin) |
| PUT | `/rooms/update/{roomId}` | Update a room (admin) |
| DELETE | `/rooms/delete/room/{roomId}` | Delete a room (admin) |
| POST | `/bookings/room/{roomId}/booking` | Book a room |
| GET | `/bookings/confirmation/{confirmationCode}` | Find a booking |
| GET | `/bookings/user/{email}/bookings` | List a user's bookings |
| DELETE | `/bookings/booking/{bookingId}/delete` | Cancel a booking |
| GET | `/bookings/all-bookings` | List all bookings (admin) |

There are also endpoints for users (`/users`) and roles (`/roles`).

## Project structure

```text
backend/HotelBookingApplication/        Spring Boot API
frontend/Hotel-booking-application/     React app
```

## Possible next steps

- Online payments
- Email confirmations
- Booking statistics for administrators

## Author

Abhinav Jha, M.Tech CSE, NIT Silchar · [GitHub](https://github.com/supabhinav)
