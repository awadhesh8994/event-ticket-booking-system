# Event Ticket Booking System — Backend

A REST API built with Node.js, Express and MongoDB for event discovery, user authentication, ticket booking and booking cancellation.

## Requirements

- Node.js 20 or later
- MongoDB local instance or MongoDB Atlas
- npm

## Setup

1. Open the `backend` directory in a terminal.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and provide your own values:

   ```env
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=use_a_long_random_secret
   PORT=5000
   ```

4. Start the API:

   ```bash
   npm run dev
   ```

The API runs at `http://localhost:5000`.

## Tests

Run the complete automated test suite:

```bash
npm test
```

Tests use Vitest, Supertest and MongoDB Memory Server. They do not require a running MongoDB server.

## API response convention

Successful and failed responses include a boolean `success` field and a descriptive `message` where appropriate. Protected routes require:

```http
Authorization: Bearer <JWT>
```

## Endpoints

### Health

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/health` | Public |

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |

Register body:

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "password123"
}
```

Login body:

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Events

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/events` | Public |
| GET | `/api/events/:id` | Public |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| PATCH | `/api/events/:id/seats` | Admin |
| DELETE | `/api/events/:id` | Admin |

Event listing supports optional `search` and `category` query parameters.

Create event body:

```json
{
  "title": "Music Concert",
  "description": "Live music",
  "category": "Music",
  "eventCode": "MUSIC001",
  "date": "2027-06-15T18:00:00.000Z",
  "venue": "City Stadium",
  "price": 500,
  "totalSeats": 100
}
```

Add seats body:

```json
{
  "seatsToAdd": 25
}
```

Adding seats increases both `totalSeats` and `availableSeats`. Seat counts must be positive integers. Generic event updates cannot change `totalSeats`; use the dedicated add-seats endpoint.

### Bookings

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/bookings` | Authenticated user |
| GET | `/api/bookings/my` | Authenticated user |
| PATCH | `/api/bookings/:id/cancel` | Booking owner |

Create booking body:

```json
{
  "eventId": "valid_mongodb_object_id",
  "ticketCount": 2
}
```

Booking rules:

- Ticket count must be a positive integer.
- The event must exist and must not have started.
- Sufficient seats must be available.
- The booking stores the ticket price at booking time.
- A user can view only their own bookings.
- Only the booking owner can cancel it.
- Cancellation is allowed only before the event starts.
- Cancelling a booking restores the reserved seats.
- A booking cannot be cancelled twice.

## Security and validation notes

- Passwords are hashed with bcrypt.
- JWTs expire after one day.
- Admin event-management routes require a valid JWT with the `admin` role.
- MongoDB IDs and request fields are validated before database operations.
- Event search input is escaped before being used as a regular expression.
- Seat reservation and cancellation state changes use conditional database updates to reduce race-condition risks.
- Keep `.env` private. Never commit database credentials or JWT secrets.

## Project structure

```text
backend/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── app.js
│   └── server.js
├── tests/
│   └── server.test.js
├── .env                 
├── .env.example
└── package.json
```
