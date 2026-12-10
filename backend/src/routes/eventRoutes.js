import express from 'express';
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  addEventSeats,
  deleteEvent
} from '../controllers/eventController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getEvents);
router.get('/:id', getEventById);

// Admin-only routes
router.post('/', authMiddleware, authorizeRoles('admin'), createEvent);
router.put('/:id', authMiddleware, authorizeRoles('admin'), updateEvent);
router.patch(
  '/:id/seats',
  authMiddleware,
  authorizeRoles('admin'),
  addEventSeats
);
router.delete('/:id', authMiddleware, authorizeRoles('admin'), deleteEvent);

export default router;
