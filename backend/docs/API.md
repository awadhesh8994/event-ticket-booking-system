# Event Ticket Booking System — API Documentation

## Base URL

```text
http://localhost:5000/api
```

All request and response bodies use JSON.

For protected endpoints, include this header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## 1. Health Check

### Check API Status

`GET /health`

Authentication: Not required.

Successful response — `200 OK`

```json
{
  "success": true,
  "message": "Event Ticket Booking API is running"
}
```

## 2. Authentication APIs

### Register User

`POST /auth/register`

Authentication: Not required.

Request body:

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "Test@123"
}
```

Successful response — `201 Created`

```json
{
  "success": true,
  "user": {
    "id": "USER_ID",
    "name": "Test User",
    "email": "test@example.com",
    "role": "user"
  }
}
```

Possible errors:
- `400 Bad Request` — Missing or invalid registration fields.
- `409 Conflict` — User already exists.
- `500 Internal Server Error` — Registration failed.

Passwords must contain at least six characters. New registrations receive the `user` role by default.

### Login User

`POST /auth/login`

Authentication: Not required.

Request body:

```json
{
  "email": "test@example.com",
  "password": "Test@123"
}
```

Successful response — `200 OK`

```json
{
  "success": true,
  "token": "JWT_TOKEN",
  "user": {
    "id": "USER_ID",
    "name": "Test User",
    "email": "test@example.com",
    "role": "user"
  }
}
```

Possible errors:
- `400 Bad Request` — Invalid login input.
- `401 Unauthorized` — Invalid email or password.
- `500 Internal Server Error` — Login failed.

The JWT expires after one day.

## 3. Event APIs

### Get All Events

`GET /events`

Authentication: Not required.

Successful response — `200 OK`

```json
{
  "success": true,
  "count": 1,
  "events": []
}
```

### Search Events

`GET /events?search=music`

Authentication: Not required.

Search checks event title, description and venue.

### Filter Events by Category

`GET /events?category=music`

Authentication: Not required.

### Get Event by ID

`GET /events/:id`

Authentication: Not required.

Possible errors:
- `400 Bad Request` — Invalid event ID.
- `404 Not Found` — Event not found.

### Create Event

`POST /events`

Authentication: Admin only.

Request body:

```json
{
  "title": "Music Concert",
  "description": "Live music event",
  "category": "Music",
  "eventCode": "MUSIC001",
  "date": "2027-05-20T18:00:00.000Z",
  "venue": "Lucknow",
  "price": 500,
  "totalSeats": 100
}
```

Successful response — `201 Created`

```json
{
  "success": true,
  "event": {}
}
```

Available seats are initially set equal to total seats.

Possible errors:
- `400 Bad Request` — Invalid event details.
- `401 Unauthorized` — Missing or invalid token.
- `403 Forbidden` — User is not an admin.
- `409 Conflict` — Event code already exists.

### Update Event

`PUT /events/:id`

Authentication: Admin only.

Only these event fields can be updated:
- title
- description
- category
- eventCode
- date
- venue
- price

Example request body:

```json
{
  "title": "Updated Music Concert",
  "price": 600
}
```

Seat totals cannot be changed through this endpoint. Use the add-seats endpoint instead.

Possible errors:
- `400 Bad Request` — Invalid event ID or update data.
- `401 Unauthorized` — Missing or invalid token.
- `403 Forbidden` — User is not an admin.
- `404 Not Found` — Event not found.
- `409 Conflict` — Event code already exists.

### Add Seats to Event

`PATCH /events/:id/seats`

Authentication: Admin only.

Request body:

```json
{
  "seatsToAdd": 20
}
```

Successful response — `200 OK`

```json
{
  "success": true,
  "message": "Seats added successfully",
  "event": {}
}
```

Both total seats and available seats increase by the supplied number.

The number of seats must be a positive integer.

Possible errors:
- `400 Bad Request` — Invalid event ID or seat count.
- `401 Unauthorized` — Missing or invalid token.
- `403 Forbidden` — User is not an admin.
- `404 Not Found` — Event not found.

### Delete Event

`DELETE /events/:id`

Authentication: Admin only.

Successful response — `200 OK`

```json
{
  "success": true,
  "message": "Event deleted successfully"
}
```

Possible errors:
- `400 Bad Request` — Invalid event ID.
- `401 Unauthorized` — Missing or invalid token.
- `403 Forbidden` — User is not an admin.
- `404 Not Found` — Event not found.

## 4. Booking APIs

All booking endpoints require authentication.

### Create Booking

`POST /bookings`

Authentication: Required.

Request body:

```json
{
  "eventId": "EVENT_ID",
  "ticketCount": 2
}
```

Successful response — `201 Created`

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "booking": {}
}
```

Booking rules:
- Ticket count must be a positive integer.
- The event must exist and must not have started.
- Sufficient seats must be available.
- The booking stores the ticket price at the time of booking.
- Available seats are reduced when the booking succeeds.

Possible errors:
- `400 Bad Request` — Invalid event ID, ticket count, event date or insufficient seats.
- `401 Unauthorized` — Missing or invalid token.
- `404 Not Found` — Event not found.
- `500 Internal Server Error` — Booking failed.

### Get My Bookings

`GET /bookings/my`

Authentication: Required.

Successful response — `200 OK`

```json
{
  "success": true,
  "count": 1,
  "bookings": []
}
```

Returns bookings belonging to the authenticated user, with event details populated.

### Cancel Booking

`PATCH /bookings/:id/cancel`

Authentication: Required.

Successful response — `200 OK`

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "booking": {}
}
```

Cancellation rules:
- A user can cancel only their own booking.
- A booking can only be cancelled once.
- Cancellation is not allowed after the event has started.
- Available seats are restored after successful cancellation.

Possible errors:
- `400 Bad Request` — Invalid booking ID, already cancelled booking or event already started.
- `401 Unauthorized` — Missing or invalid token.
- `404 Not Found` — Booking or event not found.
- `409 Conflict` — Seat restoration failed.
- `500 Internal Server Error` — Cancellation failed.

## 5. HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required or invalid |
| 403 | Permission denied |
| 404 | Resource not found |
| 409 | Conflict |
| 500 | Internal server error |

## 6. Authorization Summary

| Endpoint group | Access |
|---|---|
| Health check | Public |
| Registration and login | Public |
| View and search events | Public |
| Create, update and delete events | Admin |
| Add event seats | Admin |
| Create booking | Authenticated user |
| View own bookings | Authenticated user |
| Cancel own booking | Authenticated user |