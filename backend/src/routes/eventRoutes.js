
import express from 'express';

import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
} from '../controllers/eventController.js';

import { authMiddleware } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getEvents);
router.get('/:id', getEventById);

// Admin-only routes
router.post(
  '/',
  authMiddleware,
  authorizeRoles('admin'),
  createEvent
);

router.put(
  '/:id',
  authMiddleware,
  authorizeRoles('admin'),
  updateEvent
);

router.delete(
  '/:id',
  authMiddleware,
  authorizeRoles('admin'),
  deleteEvent
);

export default router;
