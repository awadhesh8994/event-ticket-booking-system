import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    eventCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    date: {
      type: Date,
      required: true,
      validate: {
        validator: (value) => !Number.isNaN(new Date(value).getTime()),
        message: 'Event date must be valid'
      }
    },
    venue: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    totalSeats: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: 'Total seats must be an integer'
      }
    },
    availableSeats: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Available seats must be an integer'
      }
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

eventSchema.pre('validate', function validateSeatCapacity() {
  if (this.availableSeats > this.totalSeats) {
    this.invalidate(
      'availableSeats',
      'Available seats cannot exceed total seats'
    );
  }
});

const Event = mongoose.model('Event', eventSchema);

export default Event;
