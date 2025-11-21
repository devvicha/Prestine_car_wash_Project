/**
 * Booking Service - Business Logic Layer
 */

import Booking from '../models/Booking.js';
import { validateBooking } from '../config/knowledge-base.js';

// In-memory storage (replace with database in production)
const bookings = new Map();

class BookingService {
  /**
   * Create a new booking
   */
  static async createBooking(bookingData) {
    // Validate booking data
    const validation = validateBooking(bookingData);
    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    // Create booking instance
    const booking = new Booking(bookingData);

    // Store booking
    bookings.set(booking.id, booking);

    console.log(`✅ Booking created: ${booking.id} for ${booking.customer_name}`);

    return booking.toJSON();
  }

  /**
   * Get all bookings
   */
  static async getAllBookings(filters = {}) {
    let results = Array.from(bookings.values());

    // Apply filters
    if (filters.status) {
      results = results.filter(b => b.status === filters.status);
    }

    if (filters.date) {
      results = results.filter(b => b.preferred_date === filters.date);
    }

    if (filters.customer_phone) {
      results = results.filter(b => b.customer_phone === filters.customer_phone);
    }

    // Sort by creation date (newest first)
    results.sort((a, b) => b.created_at - a.created_at);

    return results.map(b => b.toJSON());
  }

  /**
   * Get booking by ID
   */
  static async getBookingById(id) {
    const booking = bookings.get(id);
    if (!booking) {
      throw new Error(`Booking not found: ${id}`);
    }
    return booking.toJSON();
  }

  /**
   * Update booking status
   */
  static async updateBookingStatus(id, status) {
    const booking = bookings.get(id);
    if (!booking) {
      throw new Error(`Booking not found: ${id}`);
    }

    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status: ${status}`);
    }

    booking.status = status;
    booking.updated_at = new Date();

    console.log(`📝 Booking ${id} status updated to: ${status}`);

    return booking.toJSON();
  }

  /**
   * Delete booking
   */
  static async deleteBooking(id) {
    const booking = bookings.get(id);
    if (!booking) {
      throw new Error(`Booking not found: ${id}`);
    }

    bookings.delete(id);
    console.log(`🗑️  Booking deleted: ${id}`);

    return { success: true, id };
  }

  /**
   * Get statistics
   */
  static async getStatistics() {
    const allBookings = Array.from(bookings.values());

    return {
      total: allBookings.length,
      pending: allBookings.filter(b => b.status === 'pending').length,
      confirmed: allBookings.filter(b => b.status === 'confirmed').length,
      completed: allBookings.filter(b => b.status === 'completed').length,
      cancelled: allBookings.filter(b => b.status === 'cancelled').length,
      totalRevenue: allBookings
        .filter(b => b.status !== 'cancelled')
        .reduce((sum, b) => sum + b.total_price, 0)
    };
  }

  /**
   * Clear all bookings (for testing/cache refresh)
   */
  static async clearAllBookings() {
    const count = bookings.size;
    bookings.clear();
    console.log(`🧹 Cleared ${count} bookings from cache`);
    return { success: true, cleared: count };
  }
}

export default BookingService;
