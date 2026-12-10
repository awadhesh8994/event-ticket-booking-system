
import Event from '../models/Event.js';

// Get all events and search events
export const getEvents = async (req, res) => {
  try {
    const { search, category } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { venue: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      filter.category = {
        $regex: category,
        $options: 'i'
      };
    }

    const events = await Event.find(filter).sort({ date: 1 });

    res.status(200).json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch events'
    });
  }
};

// Get a single event
export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.status(200).json({
      success: true,
      event
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Invalid event ID'
    });
  }
};

// Create a new event
export const createEvent = async (req, res) => {
  try {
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

    const existingEvent = await Event.findOne({
      eventCode: eventCode?.trim().toUpperCase()
    });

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
      eventCode,
      date,
      venue,
      price,
      totalSeats,
      availableSeats: totalSeats,
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      event
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Failed to create event'
    });
  }
};

// Update an event
export const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    const allowedFields = [
      'title',
      'description',
      'category',
      'eventCode',
      'date',
      'venue',
      'price',
      'totalSeats'
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field];
      }
    });

    await event.save();

    res.status(200).json({
      success: true,
      event
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Failed to update event'
    });
  }
};

// Delete an event
export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Failed to delete event'
    });
  }
};
