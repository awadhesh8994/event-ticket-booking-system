# Evently - Event Ticket Booking System

A full-stack event ticket booking application built using the MERN stack. Users can explore upcoming events, search and filter events, book tickets, and manage their bookings. Administrators can create, update, delete events, and add available seats.

## Features

### User Features
- User registration and login.
- JWT-based authentication.
- Browse upcoming events.
- Search events by keyword.
- Filter events by category.
- View event details, venue, date, price, and seat availability.
- Book multiple tickets.
- View personal bookings.
- Cancel bookings.
- Automatically restore available seats when a booking is cancelled.

### Admin Features
- Protected admin dashboard.
- Create new events.
- Edit existing events.
- Delete events.
- Add seats to existing events.
- Role-based access control.

### Security and Validation
- Password hashing using bcrypt.
- JWT authentication.
- Admin-only event management operations.
- Booking validation.
- Prevention of bookings when seats are insufficient.
- Prevention of invalid or repeated booking cancellations.
- Atomic seat updates to help prevent overbooking.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS, CSS3 |
| Routing | React Router |
| HTTP Client | Axios |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token, bcryptjs |
| Testing | Vitest, Supertest, MongoDB Memory Server |

## Project Structure

```text
event-ticket-booking-system/
â”‚
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ tests/
â”‚   â”œâ”€â”€ .env.example
â”‚   â”œâ”€â”€ package.json
â”‚   â””â”€â”€ README.md
â”‚
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ public/
â”‚   â”œâ”€â”€ package.json
â”‚   â””â”€â”€ README.md
â”‚
â”œâ”€â”€ prompts/
â”‚   â””â”€â”€ AI conversation records
â”‚
â”œâ”€â”€ screenshots/
â”‚   â””â”€â”€ Application screenshots
â”‚
â””â”€â”€ README.md
```

*The structure above shows the main project areas. The exact contents of `src` may vary.*

## Prerequisites

Install the following before running the application:

- Node.js 20 or later.
- npm.
- MongoDB local installation or a MongoDB Atlas connection.
- Git.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd event-ticket-booking-system
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory. You can copy `.env.example` and update the values:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
PORT=5000
```

Start the backend development server:

```bash
npm run dev
```

The backend API will run at:

`http://localhost:5000`

Health check:

`http://localhost:5000/api/health`

### 3. Frontend Setup

Open a second terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the application in your browser:

`http://localhost:5173`

## Running Tests

Backend automated tests use Vitest, Supertest, and MongoDB Memory Server.

From the backend directory:

```bash
npm test
```

To run tests in watch mode:

```bash
npm run test:watch
```

The test suite covers backend functionality, including authentication, event management, booking validation, seat availability, and cancellation behaviour.

### Test Report

Record the result of your final test run here before submission.

| Test Item | Result |
|---|---|
| Backend automated tests | 49 tests passed in the previously reported run |
| Frontend TypeScript check | `npx tsc -b` completed without errors in the previously reported run |
| Frontend production build | Run `npm run build` and record the result |
| Manual application testing | Record your final verification |

*Update this report if your final test run produces different results.*

## API Documentation

All API endpoints are served from:

`http://localhost:5000/api`

Protected endpoints require a JWT in the request header:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a user |
| POST | `/auth/login` | Public | Log in a user |

### Events

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/events` | Public | Get all events |
| GET | `/events/:id` | Public | Get an event by ID |
| POST | `/events` | Admin | Create an event |
| PUT | `/events/:id` | Admin | Update an event |
| PATCH | `/events/:id/seats` | Admin | Add seats to an event |
| DELETE | `/events/:id` | Admin | Delete an event |

The event listing supports search and category filtering.

Example:

```http
GET /api/events?search=music&category=Music
```

Example event creation request:

```json
{
  "title": "Live Music Night",
  "description": "An evening of live music.",
  "category": "Music",
  "eventCode": "MUSIC001",
  "date": "2027-02-15T18:00:00.000Z",
  "venue": "Lucknow",
  "price": 500,
  "totalSeats": 100
}
```

Example add-seats request:

```json
{
  "seatsToAdd": 25
}
```

### Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/bookings` | Authenticated | Create a booking |
| GET | `/bookings/my` | Authenticated | Get the logged-in user's bookings |
| PATCH | `/bookings/:id/cancel` | Authenticated | Cancel a booking |

Example booking request:

```json
{
  "eventId": "YOUR_EVENT_ID",
  "ticketCount": 2
}
```

## Application Screenshots

Add screenshots of the working application to the `screenshots/` folder.

Recommended screenshots:

1. Homepage displaying available events.
2. Event search and category filters.
3. Registration and login pages.
4. Ticket booking interface.
5. My Bookings page.
6. Booking cancellation result.
7. Admin dashboard.
8. Admin event creation and editing.
9. Add seats functionality.

Insert the screenshots below once they are available:

### Homepage

<!-- Add homepage screenshot here -->

### User Bookings

<!-- Add My Bookings screenshot here -->

### Admin Dashboard

<!-- Add admin dashboard screenshot here -->

## My AI Usage

ChatGPT was used as an AI assistance tool during the development of this project.

### How AI Was Used

- Understanding the assessment requirements and breaking the work into manageable development tasks.
- Discussing backend architecture and REST API implementation.
- Getting explanations of authentication, authorization, event management, and booking logic.
- Reviewing and debugging code when errors occurred.
- Understanding TypeScript compiler errors and resolving frontend integration issues.
- Improving frontend components, navigation, and responsive layouts.
- Discussing test cases and debugging backend test failures.
- Preparing and improving project documentation.

### How I Used and Reviewed AI Suggestions

AI-generated suggestions were treated as assistance, not as automatically verified solutions. I reviewed the proposed changes, applied them to the project, ran the application, executed tests, and checked the resulting behaviour.

I also used terminal commands and browser testing to identify problems and verify fixes. Where an implementation did not work as expected, I shared the error or observed behaviour and worked through the correction.

### Reflection

Using AI helped me understand unfamiliar implementation details, troubleshoot errors more efficiently, and organize the development process. It also reinforced the importance of testing code rather than assuming that generated suggestions are correct.

The final project was reviewed and tested through the development environment. I remain responsible for understanding the implementation and verifying the submitted work.

## AI Conversation Records

The `prompts/` directory is intended to contain the relevant AI conversation records required by the assessment.

Keep the original exported or saved conversation records unedited. Do not replace the original conversations with summaries. Remove credentials, tokens, passwords, or other sensitive information before submission where necessary.

## Future Improvements

- Add payment gateway integration.
- Add email booking confirmations.
- Add event image uploads.
- Add pagination for large event lists.
- Improve automated frontend testing.
- Add deployment and production monitoring.

## Author

Developed as an Event Ticket Booking System project using React, TypeScript, Node.js, Express, and MongoDB.
