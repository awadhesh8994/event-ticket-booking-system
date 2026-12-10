
import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterAll,
  afterEach
} from 'vitest';

import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../src/app.js';
import User from '../src/models/User.js';
import Event from '../src/models/Event.js';
import Booking from '../src/models/Booking.js';

let mongoServer;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret-key';

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Event.deleteMany({}),
    Booking.deleteMany({})
  ]);
});

afterAll(async () => {
  await mongoose.connection.close();
  await mongoServer.stop();
});

const TEST_USER_ID = '123456789012345678901234';
const OTHER_USER_ID = '111111111111111111111111';

const createToken = (role = 'user', id = TEST_USER_ID) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '1d'
  });

const eventData = {
  title: 'Music Concert',
  description: 'Live music concert',
  category: 'Music',
  eventCode: 'EVT001',
  date: '2027-06-15T18:00:00.000Z',
  venue: 'Lucknow Stadium',
  price: 500,
  totalSeats: 100,
  availableSeats: 100
};

const createTestEvent = async (overrides = {}) => {
  const admin = await User.create({
    name: 'Admin User',
    email: 'booking-admin@example.com',
    password: 'hashedpassword',
    role: 'admin'
  });

  return Event.create({
    ...eventData,
    eventCode: 'BOOK001',
    createdBy: admin._id,
    ...overrides
  });
};

const createBooking = (event, overrides = {}) =>
  Booking.create({
    user: TEST_USER_ID,
    event: event._id,
    ticketCount: 2,
    pricePerTicket: 500,
    totalPrice: 1000,
    ...overrides
  });

// HEALTH CHECK API

describe('Health Check API', () => {
  it('returns the API running message', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: 'Event Ticket Booking API is running'
    });
  });

  it('returns a clean 400 response for malformed JSON', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email":');

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Invalid JSON request body');
  });
});

// USER REGISTRATION API

describe('User Registration API', () => {
  it('registers a new user and does not expose the password', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Test@123'
      });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe('test@example.com');
    expect(response.body.user.password).toBeUndefined();
  });

  it('normalizes email to lowercase', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'TEST@EXAMPLE.COM',
        password: 'Test@123'
      });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe('test@example.com');
  });

  it('rejects duplicate email addresses', async () => {
    const payload = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'Test@123'
    };

    await request(app).post('/api/auth/register').send(payload);

    const response = await request(app)
      .post('/api/auth/register')
      .send(payload);

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
  });

  it('rejects missing or invalid registration fields', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: '',
        email: 'not-an-email',
        password: '123'
      });

    expect(response.status).toBe(400);
  });

  it('stores the password as a bcrypt hash', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Hash User',
      email: 'hash@example.com',
      password: 'Test@123'
    });

    const user = await User.findOne({
      email: 'hash@example.com'
    });

    expect(user.password).not.toBe('Test@123');
    expect(user.password).toMatch(/^\$2[aby]\$/);
  });
});

// USER LOGIN API

describe('User Login API', () => {
  beforeEach(async () => {
    await User.create({
      name: 'Login User',
      email: 'login@example.com',
      password: await bcrypt.hash('Test@123', 4),
      role: 'user'
    });
  });

  it('logs in with correct credentials and returns a JWT', async () => {
    await User.deleteMany({});

    await request(app).post('/api/auth/register').send({
      name: 'Login User',
      email: 'login@example.com',
      password: 'Test@123'
    });

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'LOGIN@example.com',
        password: 'Test@123'
      });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.password).toBeUndefined();
  });

  it('rejects an incorrect password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@example.com',
        password: 'Wrong@123'
      });

    expect(response.status).toBe(401);
  });

  it('rejects an unknown email', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'unknown@example.com',
        password: 'Test@123'
      });

    expect(response.status).toBe(401);
  });

  it('rejects malformed login input', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: '',
        password: ''
      });

    expect(response.status).toBe(400);
  });
});

// AUTHENTICATION AND AUTHORIZATION

describe('Authentication and Authorization', () => {
  it('rejects protected requests without a token', async () => {
    const response = await request(app)
      .post('/api/events')
      .send(eventData);

    expect(response.status).toBe(401);
  });

  it('rejects invalid tokens', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', 'Bearer invalid-token')
      .send(eventData);

    expect(response.status).toBe(401);
  });

  it('rejects a token with an invalid user ID', async () => {
    const token = jwt.sign(
      { id: 'not-a-valid-id', role: 'admin' },
      process.env.JWT_SECRET
    );

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(eventData);

    expect(response.status).toBe(401);
  });

  it('rejects normal users from admin routes', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${createToken('user')}`)
      .send(eventData);

    expect(response.status).toBe(403);
  });

  it('allows admins to create events', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${createToken('admin')}`)
      .send(eventData);

    expect(response.status).toBe(201);
    expect(response.body.event.title).toBe('Music Concert');
  });
});

// EVENT APIs

describe('Event APIs', () => {
  it('returns an empty event list', async () => {
    const response = await request(app).get('/api/events');

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(0);
  });

  it('searches events by title', async () => {
    await createTestEvent();

    const response = await request(app)
      .get('/api/events?search=Music');

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(1);
  });

  it('treats search input as text rather than a regex expression', async () => {
    await createTestEvent();

    const response = await request(app)
      .get('/api/events?search=.*');

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(0);
  });

  it('filters events by category', async () => {
    await createTestEvent();

    const response = await request(app)
      .get('/api/events?category=music');

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(1);
  });

  it('gets an event by ID', async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .get(`/api/events/${event._id}`);

    expect(response.status).toBe(200);
    expect(response.body.event.eventCode).toBe('BOOK001');
  });

  it('returns 400 for an invalid event ID', async () => {
    const response = await request(app)
      .get('/api/events/not-an-id');

    expect(response.status).toBe(400);
  });

  it('returns 404 for a valid but unknown event ID', async () => {
    const missingId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .get(`/api/events/${missingId}`);

    expect(response.status).toBe(404);
  });

  it('updates event details as an admin', async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${createToken('admin')}`)
      .send({ title: 'Updated Concert' });

    expect(response.status).toBe(200);
    expect(response.body.event.title).toBe('Updated Concert');
  });

  it('does not allow generic event update to change seat totals', async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${createToken('admin')}`)
      .send({ totalSeats: 999 });

    expect(response.status).toBe(400);

    const unchanged = await Event.findById(event._id);
    expect(unchanged.totalSeats).toBe(100);
  });

  it('rejects duplicate event codes', async () => {
    await createTestEvent();

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${createToken('admin')}`)
      .send({
        ...eventData,
        eventCode: 'BOOK001'
      });

    expect(response.status).toBe(409);
  });

  it('deletes an event as an admin', async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .delete(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${createToken('admin')}`);

    expect(response.status).toBe(200);
    expect(await Event.findById(event._id)).toBeNull();
  });
});

// ADMIN ADD SEATS API

describe('Admin Add Seats API', () => {
  it('adds seats and updates total and available seats', async () => {
    const event = await createTestEvent({
      totalSeats: 100,
      availableSeats: 80
    });

    const response = await request(app)
      .patch(`/api/events/${event._id}/seats`)
      .set('Authorization', `Bearer ${createToken('admin')}`)
      .send({ seatsToAdd: 20 });

    expect(response.status).toBe(200);
    expect(response.body.event.totalSeats).toBe(120);
    expect(response.body.event.availableSeats).toBe(100);
  });

  it('rejects add-seats requests from normal users', async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .patch(`/api/events/${event._id}/seats`)
      .set('Authorization', `Bearer ${createToken('user')}`)
      .send({ seatsToAdd: 10 });

    expect(response.status).toBe(403);
  });

  it('rejects zero, negative, decimal and string seat values', async () => {
    const event = await createTestEvent();

    for (const seatsToAdd of [0, -1, 1.5, '5']) {
      const response = await request(app)
        .patch(`/api/events/${event._id}/seats`)
        .set('Authorization', `Bearer ${createToken('admin')}`)
        .send({ seatsToAdd });

      expect(response.status).toBe(400);
    }
  });

  it('returns 400 for an invalid event ID', async () => {
    const response = await request(app)
      .patch('/api/events/invalid/seats')
      .set('Authorization', `Bearer ${createToken('admin')}`)
      .send({ seatsToAdd: 5 });

    expect(response.status).toBe(400);
  });

  it('returns 404 when the event does not exist', async () => {
    const id = new mongoose.Types.ObjectId();

    const response = await request(app)
      .patch(`/api/events/${id}/seats`)
      .set('Authorization', `Bearer ${createToken('admin')}`)
      .send({ seatsToAdd: 5 });

    expect(response.status).toBe(404);
  });
});

// EVENT MODEL VALIDATION

describe('Event Model Validation', () => {
  it('creates an event with valid data', async () => {
    const event = await createTestEvent();

    expect(event.totalSeats).toBe(100);
    expect(event.availableSeats).toBe(100);
  });

  it('rejects available seats greater than total seats', async () => {
    await expect(
      createTestEvent({
        totalSeats: 5,
        availableSeats: 6
      })
    ).rejects.toThrow();
  });

  it('rejects non-integer seat counts', async () => {
    await expect(
      createTestEvent({
        totalSeats: 5.5,
        availableSeats: 5
      })
    ).rejects.toThrow();
  });
});

// BOOKING APIs

describe('Booking APIs', () => {
  it('creates a booking and reduces available seats', async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${createToken()}`)
      .send({
        eventId: event._id,
        ticketCount: 2
      });

    expect(response.status).toBe(201);
    expect(response.body.booking.ticketCount).toBe(2);
    expect(response.body.booking.totalPrice).toBe(1000);

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.availableSeats).toBe(98);
  });

  it('rejects booking without authentication', async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .post('/api/bookings')
      .send({
        eventId: event._id,
        ticketCount: 1
      });

    expect(response.status).toBe(401);
  });

  it('rejects a missing or malformed event ID', async () => {
    const response = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${createToken()}`)
      .send({
        eventId: 'bad-id',
        ticketCount: 1
      });

    expect(response.status).toBe(400);
  });

  it('returns 404 when the event does not exist', async () => {
    const id = new mongoose.Types.ObjectId();

    const response = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${createToken()}`)
      .send({
        eventId: id,
        ticketCount: 1
      });

    expect(response.status).toBe(404);
  });

  it('rejects zero, negative, decimal and string ticket counts', async () => {
    const event = await createTestEvent();

    for (const ticketCount of [0, -1, 1.5, '2']) {
      const response = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${createToken()}`)
        .send({
          eventId: event._id,
          ticketCount
        });

      expect(response.status).toBe(400);
    }
  });

  it('rejects booking for an event that has already started', async () => {
    const event = await createTestEvent({
      date: '2025-01-01T00:00:00.000Z'
    });

    const response = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${createToken()}`)
      .send({
        eventId: event._id,
        ticketCount: 1
      });

    expect(response.status).toBe(400);
  });

  it('rejects booking when there are insufficient seats', async () => {
    const event = await createTestEvent({
      totalSeats: 2,
      availableSeats: 2
    });

    const response = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${createToken()}`)
      .send({
        eventId: event._id,
        ticketCount: 3
      });

    expect(response.status).toBe(400);
    expect(
      (await Event.findById(event._id)).availableSeats
    ).toBe(2);
  });

  it('stores the event price snapshot at booking time', async () => {
    const event = await createTestEvent({ price: 650 });

    const response = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${createToken()}`)
      .send({
        eventId: event._id,
        ticketCount: 2
      });

    expect(response.status).toBe(201);
    expect(response.body.booking.pricePerTicket).toBe(650);
    expect(response.body.booking.totalPrice).toBe(1300);
  });

  it('returns only the logged-in user bookings', async () => {
    const event = await createTestEvent();

    await createBooking(event);
    await createBooking(event, {
      user: OTHER_USER_ID
    });

    const response = await request(app)
      .get('/api/bookings/my')
      .set('Authorization', `Bearer ${createToken()}`);

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(1);
    expect(response.body.bookings[0].ticketCount).toBe(2);
  });

  it('cancels the owner booking and restores seats', async () => {
    const event = await createTestEvent({
      availableSeats: 98
    });

    const booking = await createBooking(event);

    const response = await request(app)
      .patch(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${createToken()}`);

    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe('cancelled');

    expect(
      (await Event.findById(event._id)).availableSeats
    ).toBe(100);
  });

  it('does not allow cancellation of another user booking', async () => {
    const event = await createTestEvent();

    const booking = await createBooking(event, {
      user: OTHER_USER_ID
    });

    const response = await request(app)
      .patch(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${createToken()}`);

    expect(response.status).toBe(404);
  });

  it('rejects a second cancellation', async () => {
    const event = await createTestEvent({
      availableSeats: 98
    });

    const booking = await createBooking(event);
    const token = createToken();

    const first = await request(app)
      .patch(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    const second = await request(app)
      .patch(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(first.status).toBe(200);
    expect(second.status).toBe(400);

    expect(
      (await Event.findById(event._id)).availableSeats
    ).toBe(100);
  });

  it('rejects cancellation after the event has started', async () => {
    const event = await createTestEvent({
      date: '2025-01-01T00:00:00.000Z',
      availableSeats: 98
    });

    const booking = await createBooking(event);

    const response = await request(app)
      .patch(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${createToken()}`);

    expect(response.status).toBe(400);

    expect(
      (await Booking.findById(booking._id)).status
    ).toBe('booked');
  });

  it('returns 400 for an invalid booking ID', async () => {
    const response = await request(app)
      .patch('/api/bookings/not-an-id/cancel')
      .set('Authorization', `Bearer ${createToken()}`);

    expect(response.status).toBe(400);
  });
});
