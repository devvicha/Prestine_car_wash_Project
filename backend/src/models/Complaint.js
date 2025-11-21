/**
 * Complaint Model
 * In-memory storage (can be replaced with database)
 */

class Complaint {
  constructor(data) {
    this.id = data.id || this.generateId();
    this.complaint_number = data.complaint_number || this.generateComplaintNumber();
    this.complaint_details = data.complaint_details;
    this.customer_contact = data.customer_contact;
    this.status = data.status || 'open'; // open, in_progress, resolved, closed
    this.created_at = new Date();
    this.updated_at = new Date();
  }

  generateId() {
    return `CP${Date.now()}${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
  }

  generateComplaintNumber() {
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `COMP-${timestamp}-${random}`;
  }

  toJSON() {
    return {
      id: this.id,
      complaint_number: this.complaint_number,
      complaint_details: this.complaint_details,
      customer_contact: this.customer_contact,
      status: this.status,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}

export default Complaint;
