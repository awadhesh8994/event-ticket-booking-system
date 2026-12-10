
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
    const user = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'hashedpassword',
      role: 'admin'
    });

    await Event.create({
      ...eventData,
      createdBy: user._id
    });

    const response = await request(app)
      .get('/api/events?search=Music');

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(1);
    expect(response.body.events[0].title).toBe('Music Concert');
  });

  it('should get a single event by ID', async () => {
    const user = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'hashedpassword',
      role: 'admin'
    });

    const event = await Event.create({
      ...eventData,
      createdBy: user._id
    });

    const response = await request(app)
      .get(`/api/events/${event._id}`);

    expect(response.status).toBe(200);
    expect(response.body.event.title).toBe('Music Concert');
  });

  it('should update an event as admin', async () => {
    const user = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'hashedpassword',
      role: 'admin'
    });

    const event = await Event.create({
      ...eventData,
      createdBy: user._id
    });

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
    const user = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'hashedpassword',
      role: 'admin'
    });

    const event = await Event.create({
      ...eventData,
      createdBy: user._id
    });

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
    const user = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'hashedpassword',
      role: 'admin'
    });

    const event = await Event.create({
      ...eventData,
      createdBy: user._id
    });

    expect(event.title).toBe('Music Concert');
    expect(event.eventCode).toBe('EVT001');
    expect(event.totalSeats).toBe(100);
    expect(event.availableSeats).toBe(100);
    expect(event.createdBy.toString()).toBe(user._id.toString());
  });
});
