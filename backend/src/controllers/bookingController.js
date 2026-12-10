
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';

// Create a new booking
export const createBooking = async (req, res) => {
  try {
    const { eventId, ticketCount } = req.body;

    if (
      !eventId ||
      !Number.isInteger(ticketCount) ||
      ticketCount < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid event ID and ticket count are required'
      });
    }

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (new Date(event.date) <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book tickets for past events'
      });
    }

    // Atomically reduce available seats
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        availableSeats: { $gte: ticketCount },
        date: { $gt: new Date() }
      },
      {
        $inc: { availableSeats: -ticketCount }
      },
      {
        new: true
      }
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
      // Restore seats if booking creation fails
      await Event.findByIdAndUpdate(eventId, {
        $inc: { availableSeats: ticketCount }
      });

      throw error;
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Booking failed'
    });
  }
};

// Get bookings of the logged-in user
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user.id
    })
      .populate('event', 'title eventCode date venue')
      .sort({ bookingDate: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings'
    });
  }
};

// Cancel a booking
export const cancelBooking = async (req, res) => {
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

    if (booking.status === 'cancelled') {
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

    if (new Date(event.date) <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel booking after event has started'
      });
    }

    // Update only if the booking is still active
    const cancelledBooking = await Booking.findOneAndUpdate(
      {
        _id: booking._id,
        user: req.user.id,
        status: 'booked'
      },
      {
        $set: { status: 'cancelled' }
      },
      {
        new: true
      }
    );

    if (!cancelledBooking) {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled'
      });
    }

    await Event.findByIdAndUpdate(booking.event, {
      $inc: { availableSeats: booking.ticketCount }
    });

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      booking: cancelledBooking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Cancellation failed'
    });
  }
};
