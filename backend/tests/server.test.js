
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
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../src/app.js';
import User from '../src/models/User.js';

let mongoServer;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret-key';

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.close();
  await mongoServer.stop();
});

describe('Health Check API', () => {
  it('should return API running message', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      'Event Ticket Booking API is running'
    );
  });
});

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

