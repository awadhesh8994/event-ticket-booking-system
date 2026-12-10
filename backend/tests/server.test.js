
import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
  afterEach
} from 'vitest';

import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../src/app.js';
import User from '../src/models/User.js';
import Event from '../src/models/Event.js';
import Booking from '../src/models/Booking.js';

let mongoServer;

// Database setup
beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret-key';

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

// Clear database after every test
afterEach(async () => {
  await User.deleteMany({});
  await Event.deleteMany({});
  await Booking.deleteMany({});
});

// Close database connection
afterAll(async () => {
  await mongoose.connection.close();
  await mongoServer.stop();
});

// Helper function to create JWT token
const createToken = (role = 'user') => {
  return jwt.sign(
    {
      id: '123456789012345678901234',
      role
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
};

// Common event test data
const eventData = {
  title: 'Music Concert',
  description: 'Live music concert',
  category: 'Music',
  eventCode: 'EVT001',
  date: '2027-06-15',
  venue: 'Lucknow Stadium',
  price: 500,
  totalSeats: 100,
  availableSeats: 100
};

// Helper function to create an event
const createTestEvent = async (overrides = {}) => {
  const user = await User.create({
    name: 'Admin User',
    email: 'booking-admin@example.com',
    password: 'hashedpassword',
    role: 'admin'
  });

  return Event.create({
    ...eventData,
    eventCode: 'BOOK001',
    createdBy: user._id,
    ...overrides
  });
};

// Health Check API Tests
describe('Health Check API', () => {
  it('should return API running message', async () => {
    const response = await request(app)
      .get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      'Event Ticket Booking API is running'
    );
  });
});

// User Registration API Tests
describe('User Registration API', () => {
  it('should register a new user successfully', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Test@123'
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.user.name).toBe('Test User');
    expect(response.body.user.email).toBe('test@example.com');
    expect(response.body.user.password).toBeUndefined();
  });

  it('should not register a user with an existing email', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Test@123'
      });

    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Another User',
        email: 'test@example.com',
        password: 'Another@123'
      });

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
  });

  it('should store password as a hash', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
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

// User Login API Tests
describe('User Login API', () => {
  it('should login an existing user successfully', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Login User',
        email: 'login@example.com',
        password: 'Test@123'
      });

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@example.com',
        password: 'Test@123'
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.email).toBe('login@example.com');
    expect(response.body.user.password).toBeUndefined();
  });

  it('should not login with an incorrect password', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Login User',
        email: 'login@example.com',
        password: 'Test@123'
      });

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@example.com',
        password: 'Wrong@123'
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it('should not login with an unregistered email', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'unknown@example.com',
        password: 'Test@123'
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
});

// JWT Authentication Middleware Tests
describe('JWT Authentication Middleware', () => {
  it('should reject requests without a token', async () => {
    const response = await request(app)
      .post('/api/events')
      .send(eventData);

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it('should reject requests with an invalid token', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', 'Bearer invalid-token')
      .send(eventData);

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
});

// Role Based Authorization Tests
describe('Role Based Authorization', () => {
  it('should allow admin to create an event', async () => {
    const token = createToken('admin');

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(eventData);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.event.title).toBe('Music Concert');
  });

  it('should reject normal users from creating events', async () => {
    const token = createToken('user');

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(eventData);

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });
});

// Event API Tests
describe('Event APIs', () => {
  it('should get all events', async () => {
    const response = await request(app)
      .get('/api/events');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBe(0);
  });

  it('should search events by title', async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .get('/api/events?search=Music');

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(1);
    expect(response.body.events[0].title).toBe(event.title);
  });

  it('should get a single event by ID', async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .get(`/api/events/${event._id}`);

    expect(response.status).toBe(200);
    expect(response.body.event.title).toBe('Music Concert');
  });

  it('should update an event as admin', async () => {
    const event = await createTestEvent();
    const token = createToken('admin');

    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Updated Music Concert'
      });

    expect(response.status).toBe(200);
    expect(response.body.event.title).toBe(
      'Updated Music Concert'
    );
  });

  it('should delete an event as admin', async () => {
    const event = await createTestEvent();
    const token = createToken('admin');

    const response = await request(app)
      .delete(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    const deletedEvent = await Event.findById(event._id);
    expect(deletedEvent).toBeNull();
  });
});

// Event Model Tests
describe('Event Model', () => {
  it('should create an event with valid data', async () => {
    const event = await createTestEvent();

    expect(event.title).toBe('Music Concert');
    expect(event.eventCode).toBe('BOOK001');
    expect(event.totalSeats).toBe(100);
    expect(event.availableSeats).toBe(100);
  });
});

// Booking API Tests
describe('Booking APIs', () => {
  it('should create a booking successfully', async () => {
    const event = await createTestEvent();
    const token = createToken('user');

    const response = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        eventId: event._id,
        ticketCount: 2
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.booking.ticketCount).toBe(2);
    expect(response.body.booking.totalPrice).toBe(1000);

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.availableSeats).toBe(98);
  });

  it('should reject invalid ticket count', async () => {
    const event = await createTestEvent();
    const token = createToken('user');

    const response = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        eventId: event._id,
        ticketCount: 0
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it('should reject booking when seats are insufficient', async () => {
    const event = await createTestEvent({
      totalSeats: 2,
      availableSeats: 2
    });

    const token = createToken('user');

    const response = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        eventId: event._id,
        ticketCount: 5
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it('should get bookings of the logged-in user', async () => {
    const event = await createTestEvent();
    const token = createToken('user');

    await Booking.create({
      user: '123456789012345678901234',
      event: event._id,
      ticketCount: 2,
      pricePerTicket: 500,
      totalPrice: 1000
    });

    const response = await request(app)
      .get('/api/bookings/my')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(1);
    expect(response.body.bookings[0].ticketCount).toBe(2);
  });

  it('should cancel own booking and restore seats', async () => {
    const event = await createTestEvent({
      availableSeats: 98
    });

    const booking = await Booking.create({
      user: '123456789012345678901234',
      event: event._id,
      ticketCount: 2,
      pricePerTicket: 500,
      totalPrice: 1000
    });

    const token = createToken('user');

    const response = await request(app)
      .patch(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe('cancelled');

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.availableSeats).toBe(100);
  });

  it('should not allow cancellation of another user booking', async () => {
    const event = await createTestEvent();

    const booking = await Booking.create({
      user: '111111111111111111111111',
      event: event._id,
      ticketCount: 2,
      pricePerTicket: 500,
      totalPrice: 1000
    });

    const token = createToken('user');

    const response = await request(app)
      .patch(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });
});
