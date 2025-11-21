/**
 * State Controller - Cache and State Management
 */

import BookingService from '../services/BookingService.js';
import ComplaintService from '../services/ComplaintService.js';
import { broadcastToClients } from '../utils/websocket.js';

export const getState = async (req, res) => {
  try {
    const [bookings, complaints, bookingStats, complaintStats] = await Promise.all([
      BookingService.getAllBookings(),
      ComplaintService.getAllComplaints(),
      BookingService.getStatistics(),
      ComplaintService.getStatistics()
    ]);

    res.status(200).json({
      success: true,
      data: {
        bookings: {
          items: bookings,
          stats: bookingStats
        },
        complaints: {
          items: complaints,
          stats: complaintStats
        },
        timestamp: new Date(),
        server_status: 'running'
      }
    });
  } catch (error) {
    console.error('Error fetching state:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const refreshState = async (req, res) => {
  try {
    console.log('🔄 Refreshing state and clearing cache...');

    // Clear all cached data
    await BookingService.clearAllBookings();
    await ComplaintService.clearAllComplaints();

    // Broadcast refresh to all connected clients
    broadcastToClients({
      type: 'state_refreshed',
      data: {
        timestamp: new Date(),
        message: 'State refreshed and cache cleared'
      }
    });

    res.status(200).json({
      success: true,
      message: 'State refreshed and cache cleared successfully',
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error refreshing state:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const healthCheck = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend server is running',
    timestamp: new Date(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
};
