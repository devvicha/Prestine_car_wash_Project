/**
 * Booking Routes
 */

import express from 'express';
import {
  createBooking,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
  deleteBooking,
  getBookingStatistics
} from '../controllers/bookingController.js';

const router = express.Router();

// POST /api/bookings - Create new booking
router.post('/', createBooking);

// GET /api/bookings - Get all bookings (with optional filters)
router.get('/', getAllBookings);

// GET /api/bookings/stats - Get booking statistics
router.get('/stats', getBookingStatistics);

// GET /api/bookings/:id - Get booking by ID
router.get('/:id', getBookingById);

// PATCH /api/bookings/:id/status - Update booking status
router.patch('/:id/status', updateBookingStatus);

// DELETE /api/bookings/:id - Delete booking
router.delete('/:id', deleteBooking);

export default router;
