import mongoose from 'mongoose';
import Event from '../models/Event.js';

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Get all events and search events
export const getEvents = async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (typeof search === 'string' && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      filter.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
        { venue: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    if (typeof category === 'string' && category.trim()) {
      filter.category = {
        $regex: escapeRegex(category.trim()),
        $options: 'i'
      };
    }

    const events = await Event.find(filter).sort({ date: 1 });
    return res.status(200).json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch events'
    });
  }
};

// Get a single event
export const getEventById = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid event ID'
    });
  }

  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    return res.status(200).json({ success: true, event });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch event'
    });
  }
};

// Create a new event
export const createEvent = async (req, res) => {
  const {
    title,
    description,
    category,
    eventCode,
    date,
    venue,
    price,
    totalSeats
  } = req.body;

  if (
    !title?.trim?.() ||
    !description?.trim?.() ||
    !category?.trim?.() ||
    !eventCode?.trim?.() ||
    !venue?.trim?.() ||
    !date ||
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isInteger(totalSeats) ||
    totalSeats < 1 ||
    Number.isNaN(new Date(date).getTime())
  ) {
    return res.status(400).json({
      success: false,
      message: 'Please provide valid event details'
    });
  }

  try {
    const normalizedCode = eventCode.trim().toUpperCase();
    const existingEvent = await Event.findOne({ eventCode: normalizedCode });

    if (existingEvent) {
      return res.status(409).json({
        success: false,
        message: 'Event code already exists'
      });
    }

    const event = await Event.create({
      title,
      description,
      category,
      eventCode: normalizedCode,
      date,
      venue,
      price,
      totalSeats,
      availableSeats: totalSeats,
      createdBy: req.user.id
    });

    return res.status(201).json({ success: true, event });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Event code already exists'
      });
    }
    return res.status(400).json({
      success: false,
      message: 'Failed to create event'
    });
  }
};

// Update event details. Seat capacity is changed only through the add-seats API.
export const updateEvent = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid event ID'
    });
  }

  const allowedFields = [
    'title',
    'description',
    'category',
    'eventCode',
    'date',
    'venue',
    'price'
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No valid event fields provided for update'
    });
  }

  if (
    ('title' in updates && (typeof updates.title !== 'string' || !updates.title.trim())) ||
    ('description' in updates && (typeof updates.description !== 'string' || !updates.description.trim())) ||
    ('category' in updates && (typeof updates.category !== 'string' || !updates.category.trim())) ||
    ('venue' in updates && (typeof updates.venue !== 'string' || !updates.venue.trim())) ||
    ('eventCode' in updates && (typeof updates.eventCode !== 'string' || !updates.eventCode.trim())) ||
    ('price' in updates && (!Number.isFinite(updates.price) || updates.price < 0)) ||
    ('date' in updates && Number.isNaN(new Date(updates.date).getTime()))
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid event update data'
    });
  }

  try {
    if (updates.eventCode) {
      updates.eventCode = updates.eventCode.trim().toUpperCase();
      const duplicate = await Event.findOne({
        eventCode: updates.eventCode,
        _id: { $ne: req.params.id }
      });
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: 'Event code already exists'
        });
      }
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    return res.status(200).json({ success: true, event });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Event code already exists'
      });
    }
    return res.status(400).json({
      success: false,
      message: 'Failed to update event'
    });
  }
};

// Add seats to an event (admin only; route enforces role)
export const addEventSeats = async (req, res) => {
  const { seatsToAdd } = req.body;

  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid event ID'
    });
  }

  if (!Number.isInteger(seatsToAdd) || seatsToAdd < 1) {
    return res.status(400).json({
      success: false,
      message: 'seatsToAdd must be a positive integer'
    });
  }

  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      {
        $inc: {
          totalSeats: seatsToAdd,
          availableSeats: seatsToAdd
        }
      },
      { returnDocument: 'after', runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Seats added successfully',
      event
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Failed to add seats'
    });
  }
};

// Delete an event
export const deleteEvent = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid event ID'
    });
  }

  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to delete event'
    });
  }
};
