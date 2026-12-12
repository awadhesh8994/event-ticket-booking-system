import express from 'express';
import {
  getEvents,
  searchEvents,
  getEventById,
  createEvent,
  updateEvent,
  addEventSeats,
  deleteEvent
} from '../controllers/eventController.js';
import { createBooking } from '../controllers/bookingController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Protected routes (any logged-in user)
// NOTE: /search must be declared before /:id
router.get('/', authMiddleware, getEvents);
router.get('/search', authMiddleware, searchEvents);
router.get('/:id', authMiddleware, getEventById);
router.post('/:id/book', authMiddleware, createBooking);

// Admin-only routes
router.post('/', authMiddleware, authorizeRoles('admin'), createEvent);
router.put('/:id', authMiddleware, authorizeRoles('admin'), updateEvent);
router.post(
  '/:id/add-seats',
  authMiddleware,
  authorizeRoles('admin'),
  addEventSeats
);
router.delete('/:id', authMiddleware, authorizeRoles('admin'), deleteEvent);

export default router;
