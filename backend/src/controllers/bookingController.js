import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Create a new booking (POST /api/events/:id/book, body: { "tickets": 2 })
export const createBooking = async (req, res) => {
  const eventId = req.params.id;
  const ticketCount = req.body.tickets;

  if (!isValidId(eventId)) {
    return res.status(400).json({
      success: false,
      message: 'A valid event ID is required'
    });
  }

  if (!Number.isInteger(ticketCount) || ticketCount < 1) {
    return res.status(400).json({
      success: false,
      message: 'tickets must be a whole number of at least 1'
    });
  }

  try {
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (event.date <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book tickets for past events'
      });
    }

    // Atomic seat reservation prevents two requests booking the same seats.
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        availableSeats: { $gte: ticketCount },
        date: { $gt: new Date() }
      },
      { $inc: { availableSeats: -ticketCount } },
      { returnDocument: 'after' }
    );

    if (!updatedEvent) {
      return res.status(400).json({
        success: false,
        message: 'Not enough seats available'
      });
    }

    try {
      const booking = await Booking.create({
        user: req.user.id,
        event: eventId,
        ticketCount,
        pricePerTicket: event.price,
        totalPrice: event.price * ticketCount
      });

      return res.status(201).json({
        success: true,
        message: 'Tickets booked successfully',
        booking
      });
    } catch (error) {
      // Roll back the reserved seats if the booking record cannot be saved.
      await Event.findByIdAndUpdate(eventId, {
        $inc: { availableSeats: ticketCount }
      });
      throw error;
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Booking failed'
    });
  }
};

// Get bookings of the logged-in user
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('event', 'title eventCode date venue')
      .sort({ bookingDate: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings'
    });
  }
};

// Cancel a booking
export const cancelBooking = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid booking ID'
    });
  }

  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled'
      });
    }

    const event = await Event.findById(booking.event);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (event.date <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel booking after event has started'
      });
    }

    // Only one concurrent cancellation can change booked -> cancelled.
    const cancelledBooking = await Booking.findOneAndUpdate(
      {
        _id: booking._id,
        user: req.user.id,
        status: 'confirmed'
      },
      { $set: { status: 'cancelled' } },
      { returnDocument: 'after' }
    );

    if (!cancelledBooking) {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled'
      });
    }

    const restoredEvent = await Event.findOneAndUpdate(
      {
        _id: booking.event,
        $expr: {
          $lte: [
            { $add: ['$availableSeats', booking.ticketCount] },
            '$totalSeats'
          ]
        }
      },
      { $inc: { availableSeats: booking.ticketCount } },
      { returnDocument: 'after' }
    );

    if (!restoredEvent) {
      // Revert booking status if seat restoration did not succeed.
      await Booking.findOneAndUpdate(
        { _id: booking._id, status: 'cancelled' },
        { $set: { status: 'confirmed' } }
      );
      return res.status(409).json({
        success: false,
        message: 'Could not restore event seats; cancellation was not completed'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      booking: cancelledBooking
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Cancellation failed'
    });
  }
};
