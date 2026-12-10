
import express from 'express';
import authRoutes from './routes/authRoutes.js';

const app = express();

app.use(express.json());

// Health check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Event Ticket Booking API is running'
  });
});

// Authentication routes
app.use('/api/auth', authRoutes);

export default app;
