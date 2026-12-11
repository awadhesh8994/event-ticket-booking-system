# Evently Frontend

The frontend of Evently is a responsive event ticket booking application built using React, TypeScript, Vite, and Tailwind CSS.

## Technologies Used

- React 19
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React
- React Toastify

## Features

- User registration and login.
- JWT-based authentication integration.
- Browse and explore upcoming events.
- Search events and filter by category.
- Select ticket quantities and book events.
- View and cancel personal bookings.
- Admin dashboard for event management.
- Create, update, and delete events.
- Add seats to existing events.
- Responsive navigation and layouts.
- Toast notifications for user feedback.

## Setup Instructions

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file and configure the backend API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the development server:

```bash
npm run dev
```

Build the application:

```bash
npm run build
```

## Project Structure

```text
frontend/
├── public/
├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── package.json
└── vite.config.ts
```

## AI Usage

### My AI Usage

Claude was used as an AI assistance tool during frontend development.

AI assistance included:

- Understanding frontend requirements and planning the React application structure.
- Discussing component organization and routing.
- Developing and improving UI components.
- Implementing authentication-related frontend functionality.
- Improving event browsing, search, filtering, and booking interfaces.
- Debugging TypeScript and React errors.
- Improving responsive layouts, navigation, and notification interfaces.

All AI-generated suggestions were reviewed and tested during development. The final implementation was checked in the application.

### Reflection

Using ChatGPT helped me understand React and TypeScript implementation details, troubleshoot errors, and improve the user interface. It also helped me work through frontend tasks incrementally.

I learned that AI suggestions should not be accepted blindly. They need to be understood, reviewed, and tested to ensure that the application behaves correctly.

The final responsibility for the frontend implementation and verification remains mine.