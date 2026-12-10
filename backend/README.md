# Event Ticket Booking System — Backend

## Overview

The Event Ticket Booking System backend is a REST API built with Node.js, Express.js and MongoDB. It supports user authentication, event management, ticket booking, booking cancellation and admin-only operations.

## Technology Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Vitest
- Supertest
- MongoDB Memory Server

## Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based authorization for admin routes.

### Event Management
- View all events.
- Search events by title, description and venue.
- Filter events by category.
- View event details.
- Admin-only event creation, updating and deletion.
- Admin-only seat addition.

### Ticket Booking
- Authenticated users can book tickets.
- Ticket counts must be positive integers.
- Prevents booking past events.
- Checks seat availability before booking.
- Stores the ticket price at booking time.
- Users can view their own bookings.
- Users can cancel their own bookings before the event starts.
- Cancelled bookings restore available seats.

## Project Structure

```text
backend/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookingController.js
│   │   └── eventController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── roleMiddleware.js
│   ├── models/
│   │   ├── Booking.js
│   │   ├── Event.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookingRoutes.js
│   │   └── eventRoutes.js
│   ├── app.js
│   └── server.js
├── tests/
│   └── server.test.js
├── .env.example
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd event-ticket-booking-system/backend
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the backend folder using `.env.example` as a template.

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
PORT=5000
FRONTEND_URL=http://localhost:5173
```

Do not commit `.env` to GitHub. It contains private configuration and credentials.

### 4. Start the development server

```bash
npm run dev
```

### 5. Start the production server

```bash
npm start
```

The backend runs on:

```text
http://localhost:5000
```

## API Documentation

The detailed endpoint documentation is available in:

`docs/API.md`

Base URL:

```text
http://localhost:5000/api
```

## Running Tests

Run the automated test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

### Test Results

The backend test suite contains 49 automated tests covering:

- Health check and malformed JSON handling.
- User registration and login.
- Authentication and authorization.
- Event APIs.
- Admin add-seats API.
- Event model validation.
- Booking and cancellation APIs.

**Latest recorded result: 49 tests passed.**

## Security and Validation

- Passwords are stored as bcrypt hashes.
- Protected endpoints require a valid JWT.
- Admin endpoints use role-based authorization.
- Registration and booking inputs are validated.
- Event codes are unique.
- Search input is escaped before being used in regular expressions.
- JSON request bodies have a size limit.
- CORS is configured using the frontend URL environment variable.

## AI Usage

AI tools were used as development assistance during this project for:

- Understanding requirements and breaking them into smaller tasks.
- Planning and implementing backend APIs.
- Writing and improving automated tests.
- Debugging errors and improving validation.
- Reviewing code and preparing documentation.

All generated and suggested code was reviewed and tested during development. The final implementation and project decisions were checked against the assessment requirements.

The complete AI conversation history used during development should be preserved in the `prompts/` directory as required by the assessment. Do not replace the original conversation history with summaries.

## License

This project was developed as part of an assessment task.