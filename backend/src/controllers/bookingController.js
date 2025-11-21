/**
 * Booking Controller - HTTP Request Handlers
 */

import BookingService from '../services/BookingService.js';
import { broadcastToClients } from '../utils/websocket.js';

export const createBooking = async (req, res) => {
  try {
    const booking = await BookingService.createBooking(req.body);

    // Broadcast new booking to all connected clients
    broadcastToClients({
      type: 'booking_created',
      data: booking
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      date: req.query.date,
      customer_phone: req.query.customer_phone
    };

    const bookings = await BookingService.getAllBookings(filters);

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getBookingById = async (req, res) => {
  try {
    const booking = await BookingService.getBookingById(req.params.id);

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await BookingService.updateBookingStatus(req.params.id, status);

    // Broadcast status update to all connected clients
    broadcastToClients({
      type: 'booking_updated',
      data: booking
    });

    res.status(200).json({
      success: true,
      message: 'Booking status updated',
      data: booking
    });
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const deleteBooking = async (req, res) => {
  try {
    const result = await BookingService.deleteBooking(req.params.id);

    // Broadcast deletion to all connected clients
    broadcastToClients({
      type: 'booking_deleted',
      data: { id: req.params.id }
    });

    res.status(200).json({
      success: true,
      message: 'Booking deleted successfully',
      data: result
    });
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
};

export const getBookingStatistics = async (req, res) => {
  try {
    const stats = await BookingService.getStatistics();

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
