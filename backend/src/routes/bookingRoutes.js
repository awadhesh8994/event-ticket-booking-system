
import express from 'express';

import {
  createBooking,
  getMyBookings,
  cancelBooking
} from '../controllers/bookingController.js';

import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All booking routes require login
router.use(authMiddleware);

router.post('/', createBooking);

router.get('/my', getMyBookings);

router.patch('/:id/cancel', cancelBooking);

export default router;
