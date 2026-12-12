
import express from 'express';

import {
  getMyBookings,
  cancelBooking
} from '../controllers/bookingController.js';

import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All booking routes require login
router.use(authMiddleware);

// GET /api/bookings/me
router.get('/me', getMyBookings);

// POST /api/bookings/:id/cancel
router.post('/:id/cancel', cancelBooking);

export default router;
