/**
 * Booking Model
 * In-memory storage (can be replaced with database)
 */

class Booking {
  constructor(data) {
    this.id = data.id || this.generateId();
    this.customer_name = data.customer_name;
    this.customer_phone = data.customer_phone;
    this.service_address = data.service_address;
    this.preferred_date = data.preferred_date;
    this.preferred_time = data.preferred_time;
    this.package_type = data.package_type;
    this.service_name = data.service_name;
    this.vehicle_type = data.vehicle_type;
    this.total_price = data.total_price;
    this.status = data.status || 'pending'; // pending, confirmed, completed, cancelled
    this.created_at = new Date();
    this.updated_at = new Date();
  }

  generateId() {
    return `BK${Date.now()}${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
  }

  toJSON() {
    return {
      id: this.id,
      customer_name: this.customer_name,
      customer_phone: this.customer_phone,
      service_address: this.service_address,
      preferred_date: this.preferred_date,
      preferred_time: this.preferred_time,
      package_type: this.package_type,
      service_name: this.service_name,
      vehicle_type: this.vehicle_type,
      total_price: this.total_price,
      status: this.status,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}

export default Booking;
