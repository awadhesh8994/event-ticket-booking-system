
import express from 'express';

const app = express();

// Middleware to read JSON data
app.use(express.json());

// Health check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Event Ticket Booking API is running'
  });
});

export default app;
