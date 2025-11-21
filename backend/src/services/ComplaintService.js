/**
 * Complaint Service - Business Logic Layer
 */

import Complaint from '../models/Complaint.js';

// In-memory storage (replace with database in production)
const complaints = new Map();

class ComplaintService {
  /**
   * Create a new complaint
   */
  static async createComplaint(complaintData) {
    // Validate complaint data
    if (!complaintData.complaint_details) {
      throw new Error('Complaint details are required');
    }

    if (!complaintData.customer_contact) {
      throw new Error('Customer contact is required');
    }

    // Create complaint instance
    const complaint = new Complaint(complaintData);

    // Store complaint
    complaints.set(complaint.id, complaint);

    console.log(`📋 Complaint logged: ${complaint.complaint_number}`);

    return complaint.toJSON();
  }

  /**
   * Get all complaints
   */
  static async getAllComplaints(filters = {}) {
    let results = Array.from(complaints.values());

    // Apply filters
    if (filters.status) {
      results = results.filter(c => c.status === filters.status);
    }

    if (filters.customer_contact) {
      results = results.filter(c => c.customer_contact.includes(filters.customer_contact));
    }

    // Sort by creation date (newest first)
    results.sort((a, b) => b.created_at - a.created_at);

    return results.map(c => c.toJSON());
  }

  /**
   * Get complaint by ID
   */
  static async getComplaintById(id) {
    const complaint = complaints.get(id);
    if (!complaint) {
      throw new Error(`Complaint not found: ${id}`);
    }
    return complaint.toJSON();
  }

  /**
   * Get complaint by complaint number
   */
  static async getComplaintByNumber(complaintNumber) {
    const complaint = Array.from(complaints.values())
      .find(c => c.complaint_number === complaintNumber);

    if (!complaint) {
      throw new Error(`Complaint not found: ${complaintNumber}`);
    }

    return complaint.toJSON();
  }

  /**
   * Update complaint status
   */
  static async updateComplaintStatus(id, status) {
    const complaint = complaints.get(id);
    if (!complaint) {
      throw new Error(`Complaint not found: ${id}`);
    }

    const validStatuses = ['open', 'in_progress', 'resolved', 'closed'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status: ${status}`);
    }

    complaint.status = status;
    complaint.updated_at = new Date();

    console.log(`📝 Complaint ${complaint.complaint_number} status updated to: ${status}`);

    return complaint.toJSON();
  }

  /**
   * Get statistics
   */
  static async getStatistics() {
    const allComplaints = Array.from(complaints.values());

    return {
      total: allComplaints.length,
      open: allComplaints.filter(c => c.status === 'open').length,
      in_progress: allComplaints.filter(c => c.status === 'in_progress').length,
      resolved: allComplaints.filter(c => c.status === 'resolved').length,
      closed: allComplaints.filter(c => c.status === 'closed').length
    };
  }

  /**
   * Clear all complaints (for testing/cache refresh)
   */
  static async clearAllComplaints() {
    const count = complaints.size;
    complaints.clear();
    console.log(`🧹 Cleared ${count} complaints from cache`);
    return { success: true, cleared: count };
  }
}

export default ComplaintService;
